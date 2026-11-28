import { describe, it, expect } from 'vitest';
import { Mutex } from './Mutex.js';
import { Semaphore } from './Semaphore.js';

describe('Mutex', () => {
  it('enforces mutual exclusion, prevents duplicate queue entries, and transfers FIFO', () => {
    const mutex = new Mutex('test_mutex');

    expect(mutex.lock('T1')).toBe(true);
    expect(mutex.isLocked()).toBe(true);
    expect(mutex.getOwner()).toBe('T1');

    expect(mutex.lock('T2')).toBe(false);
    expect(mutex.lock('T2')).toBe(false); // no duplicates
    expect(mutex.lock('T3')).toBe(false);
    expect(mutex.getWaitingQueue()).toEqual(['T2', 'T3']);

    // Wrong owner cannot unlock
    expect(mutex.unlock('T2')).toBeNull();
    expect(mutex.getOwner()).toBe('T1');

    // Valid owner unlocks and transfers to T2
    expect(mutex.unlock('T1')).toBe('T2');
    expect(mutex.getOwner()).toBe('T2');
    expect(mutex.unlock('T2')).toBe('T3');
    expect(mutex.unlock('T3')).toBeNull();
    expect(mutex.isLocked()).toBe(false);
  });
});

describe('Semaphore', () => {
  it('supports blocking wait/signal and non-blocking tryWait without corruption', () => {
    const sem = new Semaphore(1, 'test_sem');

    expect(sem.tryWait()).toBe(true);
    expect(sem.getValue()).toBe(0);
    // Repeated tryWait must not push value negative
    expect(sem.tryWait()).toBe(false);
    expect(sem.getValue()).toBe(0);

    // Blocking wait enqueues thread
    expect(sem.wait('T1')).toBe(false);
    expect(sem.wait('T1')).toBe(false); // no duplicate
    expect(sem.getValue()).toBe(-1);
    expect(sem.getWaitingQueue()).toEqual(['T1']);

    expect(sem.signal()).toBe('T1');
    expect(sem.getValue()).toBe(0);
    expect(sem.signal()).toBeNull();
    expect(sem.getValue()).toBe(1);
  });
});
