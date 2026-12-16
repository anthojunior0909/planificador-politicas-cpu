import { describe, it, expect } from 'vitest';
import { ALLOCATION_POLICIES, selectCandidateIndex } from './allocationPolicies.js';
import {
  runMemorySimulation,
  MEMORY_MODES,
  FIXED_QUEUE_MODES,
  SCHEDULING_POLICIES,
} from './memoryEngine.js';
import { TALLER_PDF_PRESET, DYNAMIC_EXT_FRAG_PRESET } from './presets.js';
import { parseMemoryJobsFile } from '../parsers/memoryFileParser.js';

describe('allocationPolicies', () => {
  const candidates = [
    { index: 0, size: 10 },
    { index: 1, size: 4 },
    { index: 2, size: 16 },
    { index: 3, size: 8 },
  ];

  it('selects FIRST_FIT, BEST_FIT, and WORST_FIT accurately', () => {
    expect(selectCandidateIndex(candidates, 6, ALLOCATION_POLICIES.FIRST_FIT)).toBe(0);
    expect(selectCandidateIndex(candidates, 6, ALLOCATION_POLICIES.BEST_FIT)).toBe(3);
    expect(selectCandidateIndex(candidates, 6, ALLOCATION_POLICIES.WORST_FIT)).toBe(2);
    expect(selectCandidateIndex(candidates, 20, ALLOCATION_POLICIES.WORST_FIT)).toBe(-1);
  });

  it('selects NEXT_FIT from cursor and wraps around circularly', () => {
    // Cursor en 0 -> elige índice 0 (size 10 >= 6)
    expect(selectCandidateIndex(candidates, 6, ALLOCATION_POLICIES.NEXT_FIT, 0)).toBe(0);
    // Cursor en 1 -> índice 1 (size 4) no cabe, avanza al índice 2 (size 16 >= 6)
    expect(selectCandidateIndex(candidates, 6, ALLOCATION_POLICIES.NEXT_FIT, 1)).toBe(2);
    // Cursor en 3 -> elige índice 3 (size 8 >= 6)
    expect(selectCandidateIndex(candidates, 6, ALLOCATION_POLICIES.NEXT_FIT, 3)).toBe(3);
    // Cursor más allá de los elegibles -> wrap-around al índice 0
    expect(selectCandidateIndex(candidates, 12, ALLOCATION_POLICIES.NEXT_FIT, 3)).toBe(2);
  });
});

describe('runMemorySimulation', () => {
  it('reproduces the exact Taller PDF scenario (SO 10K, Fixed 4/10/16K, FCFS + Worst Fit)', () => {
    const sim = runMemorySimulation(TALLER_PDF_PRESET.jobs, TALLER_PDF_PRESET.config);

    expect(sim.totalMemory).toBe(40);
    // 0.3 + 0.1 + 0.5 + 0.4 + 0.8 + 0.2 = 2.3s => 23 ticks de 0.1s
    expect(sim.timeline).toHaveLength(23);

    // Instante 1 (P1 = 4K en partición 16K) -> Ocupado 14K (35%), Libre 14K (35%), F.I. 12K (30%)
    expect(sim.timeline[0].metrics).toMatchObject({
      occupiedK: 14,
      occupiedPct: 35,
      freeK: 14,
      freePct: 35,
      internalFragK: 12,
      internalFragPct: 30,
      externalFragK: 0,
      externalFragPct: 0,
    });

    // Instante 22 (t = 2.2s, P6 = 12K en partición 16K) -> exacto al cuadro del PDF!
    expect(sim.timeline[21].metrics).toMatchObject({
      occupiedK: 22,
      occupiedPct: 55,
      freeK: 14,
      freePct: 35,
      internalFragK: 4,
      internalFragPct: 10,
      externalFragK: 0,
      externalFragPct: 0,
    });

    // Invariante de conservación de memoria (100% en cada instante)
    for (const step of sim.timeline) {
      const sumK =
        step.metrics.occupiedK +
        step.metrics.freeK +
        step.metrics.internalFragK +
        step.metrics.externalFragK;
      expect(sumK).toBe(40);
    }

    expect(sim.averages.completedCount).toBe(6);
    expect(sim.averages.rejectedCount).toBe(0);
    expect(sim.averages.avgTurnaround).toBeGreaterThan(0);
    expect(sim.averages.cpuUtilizationPct).toBe(100);
    expect(sim.averages.peakOccupiedPct).toBe(62.5); // P4 (15K) + SO (10K) = 25K / 40K
    expect(sim.averages.acceptanceRatePct).toBe(100);
  });

  it('detects External Fragmentation and performs coalescing in Dynamic Partitions', () => {
    const sim = runMemorySimulation(
      DYNAMIC_EXT_FRAG_PRESET.jobs,
      DYNAMIC_EXT_FRAG_PRESET.config
    );

    // En t=0..1: J1(10K), J2(10K), J3(10K) llenan los 30K de usuario (40K total = 100%)
    expect(sim.timeline[0].metrics.occupiedPct).toBe(100);
    expect(sim.timeline[0].metrics.internalFragK).toBe(0);

    // En t=2 (index 2): J1 y J3 salen -> dos huecos separados de 10K (20K libre total),
    // llega J4 (15K) y NO cabe contiguo => Fragmentación Externa = 20K (50%)!
    expect(sim.timeline[2].metrics).toMatchObject({
      occupiedK: 20,
      occupiedPct: 50,
      freeK: 0,
      freePct: 0,
      internalFragK: 0,
      externalFragK: 20,
      externalFragPct: 50,
    });

    // Al terminar J2 en t=5, los huecos se fusionan (coalescing) a 30K y J4 (15K) entra!
    const j4 = sim.results.find((r) => r.id === 'J4');
    expect(j4.rejected).toBe(false);
    expect(j4.startTime).toBe(5);
    expect(j4.endTime).toBe(8);
  });

  it('respects SPN and Priority scheduling policies and marks oversized jobs as rejected', () => {
    const jobs = [
      { id: 'P1', memory: 8, arrival: 0, duration: 5, priority: 3 },
      { id: 'P2', memory: 8, arrival: 0, duration: 2, priority: 1 },
      { id: 'HUGE', memory: 50, arrival: 0, duration: 1, priority: 1 },
    ];

    const sim = runMemorySimulation(jobs, {
      mode: MEMORY_MODES.FIXED,
      fixedQueueMode: FIXED_QUEUE_MODES.PER_PARTITION,
      allocationPolicy: ALLOCATION_POLICIES.WORST_FIT,
      schedulingPolicy: SCHEDULING_POLICIES.SPN,
      osSize: 10,
      partitions: [16],
      timeStep: 1,
    });

    expect(sim.results.find((r) => r.id === 'HUGE').rejected).toBe(true);
    // SPN: P2 (duration 2) runs before P1 (duration 5)
    expect(sim.results.find((r) => r.id === 'P2').startTime).toBe(0);
    expect(sim.results.find((r) => r.id === 'P1').startTime).toBe(2);
  });

  it('implements NEXT_FIT circular pointer in Dynamic Partitions (differs from FIRST_FIT)', () => {
    // SO = 10K, Usuario = 30K (direcciones 10K..40K)
    // J1 (10K, t=0, d=1) -> [10K..20K], cursor=20
    // J2 (10K, t=0, d=4) -> [20K..30K], cursor=30
    // En t=1: J1 libera [10K..20K], llega J3 (8K) -> NEXT_FIT continúa en 30K => [30K..38K], cursor=38
    // En t=2: llega J4 (8K) -> [38K..40K] es muy pequeño (2K), hace wrap-around => [10K..18K]
    const jobs = [
      { id: 'J1', memory: 10, arrival: 0, duration: 1, priority: 1 },
      { id: 'J2', memory: 10, arrival: 0, duration: 4, priority: 1 },
      { id: 'J3', memory: 8, arrival: 1, duration: 2, priority: 1 },
      { id: 'J4', memory: 8, arrival: 2, duration: 2, priority: 1 },
    ];
    const baseConfig = {
      mode: MEMORY_MODES.DYNAMIC,
      schedulingPolicy: SCHEDULING_POLICIES.FCFS,
      osSize: 10,
      userMemory: 30,
      timeStep: 1,
    };

    const nextFitSim = runMemorySimulation(jobs, {
      ...baseConfig,
      allocationPolicy: ALLOCATION_POLICIES.NEXT_FIT,
    });
    const firstFitSim = runMemorySimulation(jobs, {
      ...baseConfig,
      allocationPolicy: ALLOCATION_POLICIES.FIRST_FIT,
    });

    expect(firstFitSim.results.find((r) => r.id === 'J3').partitionLabel).toBe('10K–18K');
    expect(nextFitSim.results.find((r) => r.id === 'J3').partitionLabel).toBe('30K–38K');
    expect(nextFitSim.results.find((r) => r.id === 'J4').partitionLabel).toBe('10K–18K');
  });

  it('rotates partition pointer with NEXT_FIT in Fixed Partitions', () => {
    const jobs = [
      { id: 'P1', memory: 4, arrival: 0, duration: 1, priority: 1 },
      { id: 'P2', memory: 4, arrival: 0, duration: 1, priority: 1 },
      { id: 'P3', memory: 4, arrival: 0, duration: 1, priority: 1 },
    ];
    const sim = runMemorySimulation(jobs, {
      mode: MEMORY_MODES.FIXED,
      fixedQueueMode: FIXED_QUEUE_MODES.PER_PARTITION,
      allocationPolicy: ALLOCATION_POLICIES.NEXT_FIT,
      schedulingPolicy: SCHEDULING_POLICIES.FCFS,
      osSize: 10,
      partitions: [8, 8, 8],
      timeStep: 1,
    });

    expect(sim.results.find((r) => r.id === 'P1').partitionLabel).toBe('P-1 (8K)');
    expect(sim.results.find((r) => r.id === 'P2').partitionLabel).toBe('P-2 (8K)');
    expect(sim.results.find((r) => r.id === 'P3').partitionLabel).toBe('P-3 (8K)');
  });
});

describe('parseMemoryJobsFile', () => {
  it('parses .txt/.csv files with K/s suffixes, comments, headers, and optional columns', () => {
    const csv = `
      # Trabajos del taller
      ID, Memoria, Estancia, Llegada, Prioridad
      1, 4k, 0.3s
      2; 2K; 0.1; 0.2; 3
      P3 7KB 0.5 0
    `;
    const jobs = parseMemoryJobsFile(csv);
    expect(jobs).toHaveLength(3);
    expect(jobs[0]).toMatchObject({ id: 'P1', memory: 4, duration: 0.3, arrival: 0, priority: 1 });
    expect(jobs[1]).toMatchObject({ id: 'P2', memory: 2, duration: 0.1, arrival: 0.2, priority: 3 });
    expect(jobs[2]).toMatchObject({ id: 'P3', memory: 7, duration: 0.5, arrival: 0, priority: 1 });
  });

  it('throws an error when file has no valid jobs', () => {
    expect(() => parseMemoryJobsFile('# solo comentarios\nID, Memoria, Estancia')).toThrow();
  });
});
