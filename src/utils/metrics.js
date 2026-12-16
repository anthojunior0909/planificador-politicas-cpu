function round2(value) {
  return Number(value.toFixed(2));
}

export function calculateNonPreemptiveMetrics(ti, tll, tf) {
  return {
    waitTime: ti - tll,
    turnaroundTime: tf - tll,
    responseTime: ti - tll,
  };
}

export function calculatePreemptiveMetrics(ti, tll, te, tf) {
  return {
    waitTime: ti - tll + te,
    turnaroundTime: tf - tll,
    responseTime: ti - tll,
  };
}

export function countContextSwitches(history) {
  if (!Array.isArray(history) || history.length < 2) return 0;
  let switches = 0;
  let lastProcess = null;

  for (const step of history) {
    if (step.cpu !== null) {
      if (lastProcess !== null && step.cpu !== lastProcess) {
        switches++;
      }
      lastProcess = step.cpu;
    }
  }
  return switches;
}

export function calculateLiveCpuMetrics(historySlice) {
  if (!Array.isArray(historySlice) || historySlice.length === 0) {
    return {
      cpuUtilization: 0,
      cpuIdlePct: 100,
      busyTime: 0,
      totalTime: 0,
      currentCpu: null,
      readyQueueSize: 0,
      contextSwitches: 0,
    };
  }

  const totalTime = historySlice.length;
  const busyTime = historySlice.filter((step) => step.cpu !== null).length;
  const cpuUtilization = round2((busyTime / totalTime) * 100);
  const cpuIdlePct = round2(100 - cpuUtilization);
  const lastStep = historySlice[historySlice.length - 1];

  return {
    cpuUtilization,
    cpuIdlePct,
    busyTime,
    totalTime,
    currentCpu: lastStep.cpu ?? null,
    readyQueueSize: Array.isArray(lastStep.queue) ? lastStep.queue.length : 0,
    contextSwitches: countContextSwitches(historySlice),
  };
}

export function calculateAverages(results, history) {
  if (!results || results.length === 0) {
    return {
      avgTR: 0,
      avgTE: 0,
      avgResponseTime: 0,
      avgNormalizedTR: 0,
      cpuUtilization: 0,
      cpuIdlePct: 0,
      busyTime: 0,
      totalTime: 0,
      throughput: 0,
      contextSwitches: 0,
      totalProcesses: 0,
    };
  }

  const totalTR = results.reduce((acc, p) => acc + p.turnaroundTime, 0);
  const totalTE = results.reduce((acc, p) => acc + p.waitTime, 0);
  const totalResponse = results.reduce((acc, p) => acc + (p.responseTime ?? p.ti - p.tll), 0);
  const totalNormalizedTR = results.reduce(
    (acc, p) => acc + (p.servicio > 0 ? p.turnaroundTime / p.servicio : 0),
    0
  );

  const totalTime =
    Array.isArray(history) && history.length > 0
      ? history.length
      : Math.max(...results.map((p) => p.tf));

  const busyTime =
    Array.isArray(history) && history.length > 0
      ? history.filter((step) => step.cpu !== null).length
      : results.reduce((acc, p) => acc + p.servicio, 0);

  const cpuUtilization = totalTime > 0 ? round2((busyTime / totalTime) * 100) : 0;
  const cpuIdlePct = round2(Math.max(0, 100 - cpuUtilization));
  const throughput = totalTime > 0 ? round2(results.length / totalTime) : 0;
  const contextSwitches = countContextSwitches(history);

  return {
    avgTR: round2(totalTR / results.length),
    avgTE: round2(totalTE / results.length),
    avgResponseTime: round2(totalResponse / results.length),
    avgNormalizedTR: round2(totalNormalizedTR / results.length),
    cpuUtilization,
    cpuIdlePct,
    busyTime,
    totalTime,
    throughput,
    contextSwitches,
    totalProcesses: results.length,
  };
}
