import { describe, it, expect } from 'vitest';
import { runFCFS } from './fcfs.js';
import { runSPN } from './spn.js';
import { runSRT } from './srt.js';
import { runRoundRobin } from './roundRobin.js';
import { runPriorityNP } from './priorityNP.js';
import { parseProcessFile } from '../parsers/fileParser.js';

const sampleProcesses = [
  { id: 'A', tll: 0, servicio: 4, prioridad: 2 },
  { id: 'B', tll: 1, servicio: 2, prioridad: 1 },
  { id: 'C', tll: 2, servicio: 1, prioridad: 3 },
];

describe('CPU Scheduling Algorithms', () => {
  it('returns empty results safely when given no processes', () => {
    for (const fn of [runFCFS, runSPN, runSRT, runRoundRobin, runPriorityNP]) {
      const res = fn([]);
      expect(res.history).toEqual([]);
      expect(res.results).toEqual([]);
      expect(res.averages.totalProcesses).toBe(0);
    }
  });

  it('computes FCFS metrics and CPU utilization accurately', () => {
    const { results, averages, history } = runFCFS(sampleProcesses);
    expect(history).toHaveLength(7);
    expect(results.map((r) => [r.id, r.ti, r.tf, r.waitTime, r.turnaroundTime])).toEqual([
      ['A', 0, 4, 0, 4],
      ['B', 4, 6, 3, 5],
      ['C', 6, 7, 4, 5],
    ]);
    expect(averages.cpuUtilization).toBe(100);
    expect(averages.totalProcesses).toBe(3);
  });

  it('computes SPN non-preemptive order correctly', () => {
    const { results } = runSPN(sampleProcesses);
    // A runs 0..4, then C (servicio 1) runs 4..5, then B (servicio 2) runs 5..7
    expect(results.find((r) => r.id === 'C').ti).toBe(4);
    expect(results.find((r) => r.id === 'B').ti).toBe(5);
  });

  it('computes SRT preemptive order and wait time correctly', () => {
    const { results } = runSRT(sampleProcesses);
    // t=0: A (rem 4->3), t=1: B arrives (rem 2 < 3) preempts A, t=2: C arrives (rem 1 == B rem 1, B wins by tll)
    const procA = results.find((r) => r.id === 'A');
    const procB = results.find((r) => r.id === 'B');
    const procC = results.find((r) => r.id === 'C');
    expect(procB.tf).toBe(3);
    expect(procC.tf).toBe(4);
    expect(procA.tf).toBe(7);
    expect(procA.waitTime).toBe(3);
  });

  it('computes Round Robin with quantum=2 correctly', () => {
    const { results, averages } = runRoundRobin(sampleProcesses, 2);
    expect(results).toHaveLength(3);
    expect(averages.cpuUtilization).toBe(100);
    expect(results.find((r) => r.id === 'B').tf).toBe(4);
  });

  it('computes Priority Non-Preemptive order correctly', () => {
    const { results } = runPriorityNP(sampleProcesses);
    // A starts at 0..4, then B (prio 1) before C (prio 3)
    expect(results.find((r) => r.id === 'B').ti).toBe(4);
    expect(results.find((r) => r.id === 'C').ti).toBe(6);
  });

  it('accounts for idle CPU gaps in cpuUtilization', () => {
    const gapped = [
      { id: 'P1', tll: 0, servicio: 2 },
      { id: 'P2', tll: 4, servicio: 2 },
    ];
    const { averages, history } = runFCFS(gapped);
    expect(history).toHaveLength(6);
    expect(averages.cpuUtilization).toBe(66.67);
  });
});

describe('fileParser', () => {
  it('parses CSV/TXT content ignoring comments and headers', () => {
    const content = `
      # Comentario
      ID, TLL, Servicio, Prioridad
      A, 0, 5, 2
      B; 1; 3
    `;
    const parsed = parseProcessFile(content);
    expect(parsed).toHaveLength(2);
    expect(parsed[0]).toMatchObject({ id: 'A', tll: 0, servicio: 5, prioridad: 2 });
    expect(parsed[1]).toMatchObject({ id: 'B', tll: 1, servicio: 3, prioridad: 1 });
  });

  it('throws on empty or invalid content', () => {
    expect(() => parseProcessFile('# only comments')).toThrow();
  });
});
