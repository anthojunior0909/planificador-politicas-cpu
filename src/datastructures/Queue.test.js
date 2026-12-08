import { describe, it, expect } from 'vitest';
import { Queue } from './Queue.js';
import { PriorityQueue } from './PriorityQueue.js';

describe('Queue', () => {
  it('enqueues and dequeues elements in FIFO order', () => {
    const q = new Queue();
    expect(q.isEmpty()).toBe(true);

    q.enqueue('T1');
    q.enqueue('T2');
    q.enqueue('T3');

    expect(q.size).toBe(3);
    expect(q.peek()).toBe('T1');
    expect(q.contains('T2')).toBe(true);
    expect(q.toArray()).toEqual(['T1', 'T2', 'T3']);
    expect(q.toArrayOfIds()).toEqual(['T1', 'T2', 'T3']);

    expect(q.dequeue()).toBe('T1');
    expect(q.remove('T3')).toBe('T3');
    expect(q.toArray()).toEqual(['T2']);

    q.clear();
    expect(q.isEmpty()).toBe(true);
  });

  it('extracts ids from process objects in toArrayOfIds', () => {
    const q = new Queue();
    q.enqueue({ id: 'P1' });
    q.enqueue({ id: 'P2' });
    expect(q.toArrayOfIds()).toEqual(['P1', 'P2']);
  });
});

describe('PriorityQueue', () => {
  it('orders elements according to comparator', () => {
    const pq = new PriorityQueue((a, b) => a.priority - b.priority);
    pq.enqueue({ id: 'P3', priority: 3 });
    pq.enqueue({ id: 'P1', priority: 1 });
    pq.enqueue({ id: 'P2', priority: 2 });

    expect(pq.toArrayOfIds()).toEqual(['P1', 'P2', 'P3']);
    expect(pq.dequeue().id).toBe('P1');
    expect(pq.dequeue().id).toBe('P2');
    expect(pq.dequeue().id).toBe('P3');
    expect(pq.isEmpty()).toBe(true);
  });
});
