import { ALLOCATION_POLICIES, selectCandidateIndex } from './allocationPolicies.js';

export const MEMORY_MODES = {
  FIXED: 'FIXED',
  DYNAMIC: 'DYNAMIC',
};

export const FIXED_QUEUE_MODES = {
  PER_PARTITION: 'PER_PARTITION',
  GLOBAL: 'GLOBAL',
};

export const SCHEDULING_POLICIES = {
  FCFS: 'FCFS',
  SPN: 'SPN',
  PRIORIDAD_NP: 'PRIORIDAD_NP',
  SRT: 'SRT',
  RR: 'RR',
};

function round2(val) {
  return Number(val.toFixed(2));
}

function formatTime(ticks, timeStep) {
  const raw = ticks * timeStep;
  const decimals = timeStep < 1 ? Math.max(1, String(timeStep).split('.')[1]?.length || 1) : 0;
  return decimals > 0 ? Number(raw.toFixed(decimals)) : Math.round(raw);
}

function compareBySchedulingPolicy(a, b, policy) {
  switch (policy) {
    case SCHEDULING_POLICIES.SPN:
      return a.durationTicks - b.durationTicks || a.arrivalTick - b.arrivalTick || a.order - b.order;
    case SCHEDULING_POLICIES.SRT:
      return a.remainingTicks - b.remainingTicks || a.arrivalTick - b.arrivalTick || a.order - b.order;
    case SCHEDULING_POLICIES.PRIORIDAD_NP:
      return a.priority - b.priority || a.arrivalTick - b.arrivalTick || a.order - b.order;
    case SCHEDULING_POLICIES.FCFS:
    case SCHEDULING_POLICIES.RR:
    default:
      return a.queueEnteredAt - b.queueEnteredAt || a.arrivalTick - b.arrivalTick || a.order - b.order;
  }
}

function coalesceFreeBlocks(blocks) {
  const merged = [];
  for (const block of blocks) {
    if (block.size <= 0) continue;
    const prev = merged[merged.length - 1];
    if (prev && prev.type === 'FREE' && block.type === 'FREE') {
      prev.size += block.size;
    } else {
      merged.push({ ...block });
    }
  }
  return merged;
}

function buildMetrics(
  totalMemory,
  osSize,
  occupiedUserK,
  internalFragK,
  totalFreeK,
  hasExternalFrag,
  waitingCount,
  residentCount = 0
) {
  const occupiedK = osSize + occupiedUserK;
  const externalFragK = hasExternalFrag ? totalFreeK : 0;
  const freeK = hasExternalFrag ? 0 : totalFreeK;
  const userMemoryTotal = Math.max(0, totalMemory - osSize);

  const pct = (k) => (totalMemory > 0 ? round2((k / totalMemory) * 100) : 0);
  const userPct = (k) => (userMemoryTotal > 0 ? round2((k / userMemoryTotal) * 100) : 0);

  return {
    totalMemory,
    userMemoryTotal,
    occupiedK: round2(occupiedK),
    occupiedPct: pct(occupiedK),
    userOccupiedK: round2(occupiedUserK),
    userOccupiedPct: userPct(occupiedUserK),
    freeK: round2(freeK),
    freePct: pct(freeK),
    internalFragK: round2(internalFragK),
    internalFragPct: pct(internalFragK),
    externalFragK: round2(externalFragK),
    externalFragPct: pct(externalFragK),
    residentCount,
    cpuBusy: residentCount > 0,
    waitingCount,
  };
}

/**
 * Ejecuta una simulación determinista de gestión de memoria (particiones fijas o dinámicas).
 */
export function runMemorySimulation(jobs, config = {}) {
  const {
    mode = MEMORY_MODES.FIXED,
    fixedQueueMode = FIXED_QUEUE_MODES.PER_PARTITION,
    allocationPolicy = ALLOCATION_POLICIES.WORST_FIT,
    schedulingPolicy = SCHEDULING_POLICIES.FCFS,
    quantum = 2,
    osSize = 10,
    partitions = [4, 10, 16],
    userMemory = 30,
    timeStep = 0.1,
  } = config;

  const safeOs = Math.max(0, Number(osSize) || 0);
  const safeTimeStep = Number(timeStep) > 0 ? Number(timeStep) : 0.1;
  const safeQuantum = Math.max(1, Math.floor(Number(quantum) || 1));

  const validPartitions = (partitions || [])
    .map((s) => Number(s))
    .filter((s) => Number.isFinite(s) && s > 0);

  const effectiveUserMemory =
    mode === MEMORY_MODES.FIXED
      ? validPartitions.reduce((acc, s) => acc + s, 0)
      : Math.max(1, Number(userMemory) || 30);

  const totalMemory = safeOs + effectiveUserMemory;

  if (!Array.isArray(jobs) || jobs.length === 0 || effectiveUserMemory <= 0) {
    return {
      totalMemory,
      osSize: safeOs,
      partitions: mode === MEMORY_MODES.FIXED ? validPartitions : [],
      timeStep: safeTimeStep,
      timeline: [],
      results: [],
      averages: {
        avgTurnaround: 0,
        avgWait: 0,
        avgOccupiedPct: 0,
        avgUserOccupiedPct: 0,
        peakOccupiedPct: 0,
        avgFreePct: 0,
        avgInternalFragPct: 0,
        avgExternalFragPct: 0,
        cpuUtilizationPct: 0,
        throughput: 0,
        acceptanceRatePct: 0,
        completedCount: 0,
        rejectedCount: 0,
      },
    };
  }

  const normalizedJobs = jobs
    .filter((j) => j && j.id && Number(j.memory) > 0 && Number(j.duration) > 0)
    .map((j, idx) => {
      const arrivalTick = Math.max(0, Math.round((Number(j.arrival) || 0) / safeTimeStep));
      const durationTicks = Math.max(1, Math.round(Number(j.duration) / safeTimeStep));
      return {
        id: String(j.id).trim().toUpperCase(),
        memory: Number(j.memory),
        arrival: Number(j.arrival) || 0,
        duration: Number(j.duration),
        priority: Number(j.priority) || 1,
        color: j.color || '#3b82f6',
        order: idx,
        arrivalTick,
        durationTicks,
        remainingTicks: durationTicks,
        queueEnteredAt: arrivalTick,
        startTick: null,
        endTick: null,
        partitionLabel: null,
        quantumUsed: 0,
        rejected: false,
      };
    });

  const timeline = [];
  const results = [];
  const MAX_TICKS = 2000;

  if (mode === MEMORY_MODES.FIXED) {
    // Construir particiones fijas con dirección inicial
    let cursor = safeOs;
    const partStates = validPartitions.map((size, idx) => {
      const part = {
        index: idx,
        label: `P-${idx + 1} (${size}K)`,
        start: cursor,
        size,
        resident: null,
        queue: [],
      };
      cursor += size;
      return part;
    });

    const maxPartitionSize = Math.max(...validPartitions);
    const pending = [...normalizedJobs].sort((a, b) => a.arrivalTick - b.arrivalTick || a.order - b.order);
    const globalQueue = [];
    let nextFitPartIndex = 0;

    let tick = 0;

    const hasActiveWork = () =>
      pending.length > 0 ||
      globalQueue.length > 0 ||
      partStates.some((p) => p.resident !== null || p.queue.length > 0);

    while (hasActiveWork() && tick < MAX_TICKS) {
      const events = [];

      // 1. Liberar procesos que finalizaron al inicio de este tick
      for (const part of partStates) {
        if (part.resident && part.resident.remainingTicks === 0) {
          const done = part.resident;
          done.endTick = tick;
          results.push(done);
          events.push(`${done.id} liberó ${part.label}`);
          part.resident = null;
        }
      }

      // 2. Ingreso de trabajos que llegan en este tick
      while (pending.length > 0 && pending[0].arrivalTick <= tick) {
        const job = pending.shift();
        if (job.memory > maxPartitionSize) {
          job.rejected = true;
          results.push(job);
          events.push(`${job.id} (${job.memory}K) rechazado: excede partición máxima (${maxPartitionSize}K)`);
          continue;
        }

        if (fixedQueueMode === FIXED_QUEUE_MODES.PER_PARTITION) {
          const allCandidates = partStates.map((p) => ({ index: p.index, size: p.size }));
          const chosenIdx = selectCandidateIndex(
            allCandidates,
            job.memory,
            allocationPolicy,
            nextFitPartIndex
          );
          if (chosenIdx === -1) {
            job.rejected = true;
            results.push(job);
          } else {
            job.queueEnteredAt = tick;
            partStates[chosenIdx].queue.push(job);
            nextFitPartIndex = (chosenIdx + 1) % partStates.length;
          }
        } else {
          job.queueEnteredAt = tick;
          globalQueue.push(job);
        }
      }

      // 3. Asignación y planificación por partición o cola global
      if (fixedQueueMode === FIXED_QUEUE_MODES.PER_PARTITION) {
        for (const part of partStates) {
          // Soporte expulsivo (SRT / RR) dentro de la cola de la partición
          if (part.resident && part.queue.length > 0) {
            if (schedulingPolicy === SCHEDULING_POLICIES.RR && part.resident.quantumUsed >= safeQuantum) {
              const preempted = part.resident;
              preempted.quantumUsed = 0;
              preempted.queueEnteredAt = tick;
              part.queue.push(preempted);
              part.resident = null;
              events.push(`${preempted.id} rotado por Quantum en ${part.label}`);
            } else if (schedulingPolicy === SCHEDULING_POLICIES.SRT) {
              part.queue.sort((a, b) => compareBySchedulingPolicy(a, b, SCHEDULING_POLICIES.SRT));
              if (part.queue[0].remainingTicks < part.resident.remainingTicks) {
                const preempted = part.resident;
                preempted.queueEnteredAt = tick;
                part.queue.push(preempted);
                part.resident = null;
                events.push(`${part.queue[0].id} expulsó a ${preempted.id} en ${part.label}`);
              }
            }
          }

          if (part.resident === null && part.queue.length > 0) {
            part.queue.sort((a, b) => compareBySchedulingPolicy(a, b, schedulingPolicy));
            const next = part.queue.shift();
            if (next.startTick === null) next.startTick = tick;
            next.partitionLabel = part.label;
            next.quantumUsed = 0;
            part.resident = next;
            events.push(`${next.id} (${next.memory}K) asignado a ${part.label}`);
          }
        }
      } else {
        // GLOBAL queue multiprogramming
        globalQueue.sort((a, b) => compareBySchedulingPolicy(a, b, schedulingPolicy));
        const stillWaiting = [];
        for (const job of globalQueue) {
          const freeCandidates = partStates
            .filter((p) => p.resident === null)
            .map((p) => ({ index: p.index, size: p.size }));
          const chosenIdx = selectCandidateIndex(
            freeCandidates,
            job.memory,
            allocationPolicy,
            nextFitPartIndex
          );
          if (chosenIdx !== -1) {
            const part = partStates[chosenIdx];
            if (job.startTick === null) job.startTick = tick;
            job.partitionLabel = part.label;
            part.resident = job;
            nextFitPartIndex = (chosenIdx + 1) % partStates.length;
            events.push(`${job.id} (${job.memory}K) asignado a ${part.label}`);
          } else {
            stillWaiting.push(job);
          }
        }
        globalQueue.length = 0;
        globalQueue.push(...stillWaiting);
      }

      // Si ya no hay nada activo ni por llegar después de liberar, terminar sin registrar tick vacío extra
      if (!hasActiveWork()) break;

      // 4. Construir snapshot de bloques e indicadores para este instante
      let occupiedUserK = 0;
      let internalFragK = 0;
      let totalFreeK = 0;
      let maxFreePartitionK = 0;

      for (const part of partStates) {
        if (part.resident) {
          occupiedUserK += part.resident.memory;
          internalFragK += part.size - part.resident.memory;
        } else {
          totalFreeK += part.size;
          if (part.size > maxFreePartitionK) maxFreePartitionK = part.size;
        }
      }

      const waitingJobs =
        fixedQueueMode === FIXED_QUEUE_MODES.PER_PARTITION
          ? partStates.flatMap((p) => p.queue)
          : globalQueue;

      const hasExternalFrag =
        fixedQueueMode === FIXED_QUEUE_MODES.GLOBAL &&
        totalFreeK > 0 &&
        waitingJobs.some((w) => w.memory <= totalFreeK && w.memory > maxFreePartitionK);

      const blocks = [];
      if (safeOs > 0) {
        blocks.push({
          start: 0,
          size: safeOs,
          type: 'OS',
          label: 'S.O.',
        });
      }

      for (const part of partStates) {
        if (part.resident) {
          blocks.push({
            start: part.start,
            size: part.resident.memory,
            type: 'PROCESS',
            processId: part.resident.id,
            color: part.resident.color,
            partitionIndex: part.index,
            partitionSize: part.size,
            label: part.resident.id,
          });
          const fi = part.size - part.resident.memory;
          if (fi > 0) {
            blocks.push({
              start: part.start + part.resident.memory,
              size: fi,
              type: 'INTERNAL_FRAG',
              partitionIndex: part.index,
              partitionSize: part.size,
              label: `${fi}K F.I.`,
            });
          }
        } else {
          blocks.push({
            start: part.start,
            size: part.size,
            type: hasExternalFrag ? 'EXTERNAL_FRAG' : 'FREE',
            partitionIndex: part.index,
            partitionSize: part.size,
            label: hasExternalFrag ? `${part.size}K F.E.` : `${part.size}K Libre`,
          });
        }
      }

      const residentCount = partStates.filter((p) => p.resident !== null).length;

      const metrics = buildMetrics(
        totalMemory,
        safeOs,
        occupiedUserK,
        internalFragK,
        totalFreeK,
        hasExternalFrag,
        waitingJobs.length,
        residentCount
      );

      timeline.push({
        tick: tick + 1,
        timeLabel: formatTime(tick + 1, safeTimeStep),
        blocks,
        metrics,
        waitingIds: waitingJobs.map((w) => w.id),
        events,
      });

      // 5. Avanzar 1 unidad de estancia a los residentes
      for (const part of partStates) {
        if (part.resident) {
          part.resident.remainingTicks -= 1;
          part.resident.quantumUsed += 1;
        }
      }

      tick++;
    }
  } else {
    // MODO PARTICIONES DINÁMICAS (Variables con split y coalescing)
    let blocks = [
      ...(safeOs > 0 ? [{ start: 0, size: safeOs, type: 'OS', label: 'S.O.' }] : []),
      { start: safeOs, size: effectiveUserMemory, type: 'FREE' },
    ];

    const pending = [...normalizedJobs].sort((a, b) => a.arrivalTick - b.arrivalTick || a.order - b.order);
    const waitingQueue = [];
    const residentMap = new Map();
    let nextFitAddress = safeOs;

    let tick = 0;

    const hasActiveWork = () =>
      pending.length > 0 || waitingQueue.length > 0 || residentMap.size > 0;

    while (hasActiveWork() && tick < MAX_TICKS) {
      const events = [];

      // 1. Liberar procesos terminados y fusionar huecos libres adyacentes (coalescing)
      let freedAny = false;
      for (const [procId, job] of residentMap.entries()) {
        if (job.remainingTicks === 0) {
          job.endTick = tick;
          results.push(job);
          residentMap.delete(procId);
          blocks = blocks.map((b) =>
            b.type === 'PROCESS' && b.processId === procId
              ? { start: b.start, size: b.size, type: 'FREE' }
              : b
          );
          events.push(`${procId} (${job.memory}K) liberó memoria`);
          freedAny = true;
        }
      }
      if (freedAny) {
        blocks = coalesceFreeBlocks(blocks);
      }

      // 2. Ingresar trabajos que llegan en este tick
      while (pending.length > 0 && pending[0].arrivalTick <= tick) {
        const job = pending.shift();
        if (job.memory > effectiveUserMemory) {
          job.rejected = true;
          results.push(job);
          events.push(`${job.id} (${job.memory}K) rechazado: excede memoria libre total (${effectiveUserMemory}K)`);
          continue;
        }
        job.queueEnteredAt = tick;
        waitingQueue.push(job);
      }

      // 3. Asignar trabajos de la cola según política de planificación y política de ajuste
      waitingQueue.sort((a, b) => compareBySchedulingPolicy(a, b, schedulingPolicy));
      const stillWaiting = [];

      for (const job of waitingQueue) {
        const freeCandidates = blocks
          .map((b, idx) =>
            b.type === 'FREE' ? { index: idx, size: b.size, position: b.start } : null
          )
          .filter(Boolean);

        const chosenIdx = selectCandidateIndex(
          freeCandidates,
          job.memory,
          allocationPolicy,
          nextFitAddress
        );
        if (chosenIdx !== -1) {
          const hole = blocks[chosenIdx];
          const allocatedBlock = {
            start: hole.start,
            size: job.memory,
            type: 'PROCESS',
            processId: job.id,
            color: job.color,
            label: job.id,
          };
          const remainder = hole.size - job.memory;
          const replacement =
            remainder > 0
              ? [allocatedBlock, { start: hole.start + job.memory, size: remainder, type: 'FREE' }]
              : [allocatedBlock];

          blocks.splice(chosenIdx, 1, ...replacement);
          nextFitAddress = hole.start + job.memory;
          if (nextFitAddress >= totalMemory) {
            nextFitAddress = safeOs;
          }
          if (job.startTick === null) job.startTick = tick;
          job.partitionLabel = `${hole.start}K–${hole.start + job.memory}K`;
          residentMap.set(job.id, job);
          events.push(`${job.id} (${job.memory}K) asignado en [${hole.start}K..${hole.start + job.memory}K]`);
        } else {
          stillWaiting.push(job);
        }
      }
      waitingQueue.length = 0;
      waitingQueue.push(...stillWaiting);

      if (!hasActiveWork()) break;

      // 4. Calcular métricas e identificar Fragmentación Externa (F.E.)
      let occupiedUserK = 0;
      let totalFreeK = 0;
      let maxFreeHoleK = 0;

      for (const b of blocks) {
        if (b.type === 'PROCESS') {
          occupiedUserK += b.size;
        } else if (b.type === 'FREE') {
          totalFreeK += b.size;
          if (b.size > maxFreeHoleK) maxFreeHoleK = b.size;
        }
      }

      const hasExternalFrag =
        totalFreeK > 0 &&
        waitingQueue.some((w) => w.memory <= totalFreeK && w.memory > maxFreeHoleK);

      const snapshotBlocks = blocks.map((b) => {
        if (b.type === 'FREE') {
          return {
            ...b,
            type: hasExternalFrag ? 'EXTERNAL_FRAG' : 'FREE',
            label: hasExternalFrag ? `${b.size}K F.E.` : `${b.size}K Libre`,
          };
        }
        return { ...b };
      });

      const metrics = buildMetrics(
        totalMemory,
        safeOs,
        occupiedUserK,
        0,
        totalFreeK,
        hasExternalFrag,
        waitingQueue.length,
        residentMap.size
      );

      timeline.push({
        tick: tick + 1,
        timeLabel: formatTime(tick + 1, safeTimeStep),
        blocks: snapshotBlocks,
        metrics,
        waitingIds: waitingQueue.map((w) => w.id),
        events,
      });

      // 5. Avanzar estancia
      for (const job of residentMap.values()) {
        job.remainingTicks -= 1;
      }

      tick++;
    }
  }

  // Formatear resultados por proceso
  const formattedResults = results
    .map((r) => {
      if (r.rejected) {
        return {
          id: r.id,
          memory: r.memory,
          arrival: r.arrival,
          duration: r.duration,
          priority: r.priority,
          color: r.color,
          partitionLabel: 'Sin espacio',
          startTime: null,
          endTime: null,
          waitTime: null,
          turnaroundTime: null,
          rejected: true,
        };
      }
      const startTime = formatTime(r.startTick, safeTimeStep);
      const endTime = formatTime(r.endTick, safeTimeStep);
      const turnaroundTime = formatTime(r.endTick - r.arrivalTick, safeTimeStep);
      const waitTime = formatTime(r.endTick - r.arrivalTick - r.durationTicks, safeTimeStep);
      return {
        id: r.id,
        memory: r.memory,
        arrival: r.arrival,
        duration: r.duration,
        priority: r.priority,
        color: r.color,
        partitionLabel: r.partitionLabel,
        startTime,
        endTime,
        waitTime,
        turnaroundTime,
        rejected: false,
      };
    })
    .sort((a, b) => a.id.localeCompare(b.id, undefined, { numeric: true }));

  const completed = formattedResults.filter((r) => !r.rejected);
  const avgTurnaround =
    completed.length > 0
      ? round2(completed.reduce((acc, r) => acc + r.turnaroundTime, 0) / completed.length)
      : 0;
  const avgWait =
    completed.length > 0
      ? round2(completed.reduce((acc, r) => acc + r.waitTime, 0) / completed.length)
      : 0;

  const avgOf = (key) =>
    timeline.length > 0
      ? round2(timeline.reduce((acc, step) => acc + step.metrics[key], 0) / timeline.length)
      : 0;

  const peakOccupiedPct =
    timeline.length > 0
      ? round2(Math.max(...timeline.map((step) => step.metrics.occupiedPct)))
      : 0;

  const cpuBusyTicks = timeline.filter((step) => step.metrics.cpuBusy).length;
  const cpuUtilizationPct =
    timeline.length > 0 ? round2((cpuBusyTicks / timeline.length) * 100) : 0;

  const totalSimTime = timeline.length * safeTimeStep;
  const throughput = totalSimTime > 0 ? round2(completed.length / totalSimTime) : 0;
  const acceptanceRatePct =
    formattedResults.length > 0
      ? round2((completed.length / formattedResults.length) * 100)
      : 0;

  return {
    totalMemory,
    osSize: safeOs,
    partitions: mode === MEMORY_MODES.FIXED ? validPartitions : [],
    timeStep: safeTimeStep,
    timeline,
    results: formattedResults,
    averages: {
      avgTurnaround,
      avgWait,
      avgOccupiedPct: avgOf('occupiedPct'),
      avgUserOccupiedPct: avgOf('userOccupiedPct'),
      peakOccupiedPct,
      avgFreePct: avgOf('freePct'),
      avgInternalFragPct: avgOf('internalFragPct'),
      avgExternalFragPct: avgOf('externalFragPct'),
      cpuUtilizationPct,
      throughput,
      acceptanceRatePct,
      completedCount: completed.length,
      rejectedCount: formattedResults.length - completed.length,
    },
  };
}
