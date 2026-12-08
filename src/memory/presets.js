import { ALLOCATION_POLICIES } from './allocationPolicies.js';
import { MEMORY_MODES, FIXED_QUEUE_MODES, SCHEDULING_POLICIES } from './memoryEngine.js';

export const TALLER_PDF_PRESET = {
  name: 'Taller PDF (Fijas 4K / 10K / 16K)',
  config: {
    mode: MEMORY_MODES.FIXED,
    fixedQueueMode: FIXED_QUEUE_MODES.PER_PARTITION,
    allocationPolicy: ALLOCATION_POLICIES.WORST_FIT,
    schedulingPolicy: SCHEDULING_POLICIES.FCFS,
    quantum: 2,
    osSize: 10,
    partitions: [4, 10, 16],
    userMemory: 30,
    timeStep: 0.1,
  },
  jobs: [
    { id: 'P1', memory: 4, arrival: 0, duration: 0.3, priority: 1, color: '#f59e0b' },
    { id: 'P2', memory: 2, arrival: 0, duration: 0.1, priority: 2, color: '#22c55e' },
    { id: 'P3', memory: 7, arrival: 0, duration: 0.5, priority: 3, color: '#06b6d4' },
    { id: 'P4', memory: 15, arrival: 0, duration: 0.4, priority: 1, color: '#84cc16' },
    { id: 'P5', memory: 8, arrival: 0, duration: 0.8, priority: 2, color: '#ef4444' },
    { id: 'P6', memory: 12, arrival: 0, duration: 0.2, priority: 3, color: '#eab308' },
  ],
};

export const FIXED_MULTIPROG_PRESET = {
  name: 'Fijas Multiprogramadas (Cola Global)',
  config: {
    mode: MEMORY_MODES.FIXED,
    fixedQueueMode: FIXED_QUEUE_MODES.GLOBAL,
    allocationPolicy: ALLOCATION_POLICIES.BEST_FIT,
    schedulingPolicy: SCHEDULING_POLICIES.FCFS,
    quantum: 2,
    osSize: 10,
    partitions: [4, 10, 16],
    userMemory: 30,
    timeStep: 0.1,
  },
  jobs: [
    { id: 'P1', memory: 4, arrival: 0, duration: 0.3, priority: 1, color: '#f59e0b' },
    { id: 'P2', memory: 8, arrival: 0, duration: 0.4, priority: 2, color: '#22c55e' },
    { id: 'P3', memory: 12, arrival: 0, duration: 0.5, priority: 3, color: '#06b6d4' },
    { id: 'P4', memory: 3, arrival: 0.2, duration: 0.3, priority: 1, color: '#8b5cf6' },
    { id: 'P5', memory: 14, arrival: 0.3, duration: 0.4, priority: 2, color: '#ef4444' },
  ],
};

export const DYNAMIC_EXT_FRAG_PRESET = {
  name: 'Dinámicas (Fragmentación Externa)',
  config: {
    mode: MEMORY_MODES.DYNAMIC,
    fixedQueueMode: FIXED_QUEUE_MODES.GLOBAL,
    allocationPolicy: ALLOCATION_POLICIES.FIRST_FIT,
    schedulingPolicy: SCHEDULING_POLICIES.FCFS,
    quantum: 2,
    osSize: 10,
    partitions: [4, 10, 16],
    userMemory: 30,
    timeStep: 1,
  },
  jobs: [
    { id: 'J1', memory: 10, arrival: 0, duration: 2, priority: 1, color: '#3b82f6' },
    { id: 'J2', memory: 10, arrival: 0, duration: 5, priority: 2, color: '#10b981' },
    { id: 'J3', memory: 10, arrival: 0, duration: 2, priority: 3, color: '#f59e0b' },
    { id: 'J4', memory: 15, arrival: 2, duration: 3, priority: 1, color: '#ef4444' },
  ],
};
