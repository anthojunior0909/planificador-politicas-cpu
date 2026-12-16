import { describe, it, expect } from 'vitest';
import {
  calculateAverages,
  calculateLiveCpuMetrics,
  countContextSwitches,
} from './metrics.js';
import { buildCsvString } from './exportCsv.js';

describe('CPU Telemetry Metrics', () => {
  const history = [
    { time: 0, cpu: 'A', queue: ['B'] },
    { time: 1, cpu: 'A', queue: ['B'] },
    { time: 2, cpu: 'B', queue: [] },
    { time: 3, cpu: null, queue: [] },
    { time: 4, cpu: 'C', queue: [] },
  ];

  const results = [
    { id: 'A', tll: 0, servicio: 2, ti: 0, tf: 2, waitTime: 0, turnaroundTime: 2, responseTime: 0 },
    { id: 'B', tll: 0, servicio: 1, ti: 2, tf: 3, waitTime: 2, turnaroundTime: 3, responseTime: 2 },
    { id: 'C', tll: 4, servicio: 1, ti: 4, tf: 5, waitTime: 0, turnaroundTime: 1, responseTime: 0 },
  ];

  it('counts context switches accurately across idle gaps', () => {
    expect(countContextSwitches(history)).toBe(2); // A -> B, B -> C
  });

  it('computes live CPU utilization metrics incrementally', () => {
    const live = calculateLiveCpuMetrics(history.slice(0, 4));
    expect(live).toMatchObject({
      cpuUtilization: 75,
      cpuIdlePct: 25,
      busyTime: 3,
      totalTime: 4,
      currentCpu: null,
      readyQueueSize: 0,
      contextSwitches: 1,
    });
  });

  it('computes global averages including throughput, response time, and normalized TR', () => {
    const avg = calculateAverages(results, history);
    expect(avg).toMatchObject({
      cpuUtilization: 80,
      cpuIdlePct: 20,
      busyTime: 4,
      totalTime: 5,
      throughput: 0.6,
      avgResponseTime: 0.67,
      contextSwitches: 2,
      avgNormalizedTR: 1.67,
      totalProcesses: 3,
    });
  });
});

describe('exportCsv', () => {
  it('escapes commas and double quotes properly in CSV output', () => {
    const csv = buildCsvString(['ID', 'Nota'], [
      ['P1', 'Normal'],
      ['P2', 'Valor, con "comillas"'],
    ]);
    expect(csv).toBe('ID,Nota\r\nP1,Normal\r\nP2,"Valor, con ""comillas"""');
  });
});
