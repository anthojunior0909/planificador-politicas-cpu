import { describe, it, expect, vi, beforeEach, afterEach } from 'vitest';
import { ProducerConsumerSimulation } from './producerConsumer.js';
import { ReadersWritersSimulation } from './readersWriters.js';
import { DiningPhilosophersSimulation } from './diningPhilosophers.js';
import { SleepingBarberSimulation } from './sleepingBarber.js';
import { CigaretteSmokersSimulation } from './cigaretteSmokers.js';

describe('Concurrency Scenarios (Deterministic Fake Timers)', () => {
  beforeEach(() => {
    vi.useFakeTimers();
  });

  afterEach(() => {
    vi.useRealTimers();
  });

  describe('ProducerConsumerSimulation', () => {
    it('respects mutex FIFO transfer and buffer semaphores without corruption', () => {
      const sim = new ProducerConsumerSimulation(null, 2);

      // P1 acquires slot 1 and mutex
      expect(sim.produceItem('P1', true)).toBe(true);
      // P2 acquires slot 2, waits on mutex
      expect(sim.produceItem('P2', true)).toBe(false);
      expect(sim.getSnapshot().producers.find((p) => p.id === 'P2').state).toBe('BLOCKED_MUTEX');

      // Advance 1s -> P1 finishes, transfers mutex to P2 automatically
      vi.advanceTimersByTime(1000);
      expect(sim.getSnapshot().producers.find((p) => p.id === 'P2').state).toBe('RUNNING');
      expect(sim.getSnapshot().count).toBe(2);

      // Advance 1s -> P2 finishes, mutex is now free
      vi.advanceTimersByTime(1000);
      expect(sim.getSnapshot().isMutexLocked).toBe(false);
      expect(sim.getSnapshot().emptyValue).toBe(0);
      expect(sim.getSnapshot().fullValue).toBe(2);

      // Next producer blocks on empty semaphore
      expect(sim.produceItem('P1', true)).toBe(false);
      expect(sim.getSnapshot().producers.find((p) => p.id === 'P1').state).toBe('BLOCKED_EMPTY');

      // Consumer consumes -> frees slot and wakes blocked P1
      expect(sim.consumeItem('C1', true)).toBe(true);
      vi.advanceTimersByTime(1000);
      expect(sim.getSnapshot().producers.find((p) => p.id === 'P1').state).toBe('RUNNING');

      sim.dispose();
    });

    it('cancels pending timers on dispose()', () => {
      const listener = vi.fn();
      const sim = new ProducerConsumerSimulation();
      sim.subscribe(listener);

      sim.produceItem('P1', true);
      listener.mockClear();

      sim.dispose();
      vi.advanceTimersByTime(5000);
      expect(listener).not.toHaveBeenCalled();
    });
  });

  describe('ReadersWritersSimulation', () => {
    it('preserves custom write value for blocked writers and wakes consecutive readers in parallel', () => {
      const sim = new ReadersWritersSimulation();

      // R1 and R2 read concurrently
      expect(sim.startRead('R1', true)).toBe(true);
      expect(sim.startRead('R2', true)).toBe(true);
      expect(sim.getSnapshot().readCount).toBe(2);

      // W1 tries to write with custom text -> blocked in FIFO queue
      expect(sim.startWrite('W1', 'Dato Secreto', true)).toBe(false);
      expect(sim.getSnapshot().writers.find((w) => w.id === 'W1').state).toBe('BLOCKED_DB');

      // Readers finish -> W1 wakes up and writes its saved custom value!
      vi.advanceTimersByTime(2500);
      expect(sim.getSnapshot().writers.find((w) => w.id === 'W1').state).toBe('WRITING');
      expect(sim.getSnapshot().databaseValue).toBe('Dato Secreto');

      // While W1 writes, R1 and R2 both queue up
      expect(sim.startRead('R1', true)).toBe(false);
      expect(sim.startRead('R2', true)).toBe(false);

      // W1 finishes -> BOTH R1 and R2 wake up concurrently!
      vi.advanceTimersByTime(3000);
      expect(sim.getSnapshot().readCount).toBe(2);
      expect(sim.getSnapshot().readers.find((r) => r.id === 'R1').state).toBe('READING');
      expect(sim.getSnapshot().readers.find((r) => r.id === 'R2').state).toBe('READING');

      sim.dispose();
    });
  });

  describe('DiningPhilosophersSimulation', () => {
    it('enforces chopstick exclusion, supports deadlock simulation and clean reset recovery', () => {
      const sim = new DiningPhilosophersSimulation();

      expect(sim.takeChopsticks(0, true)).toBe(true);
      // Neighbor 1 shares chopstick 0 -> blocked
      expect(sim.takeChopsticks(1, true)).toBe(false);
      expect(sim.getSnapshot().philosophers[1].state).toBe('BLOCKED');

      // Force deadlock
      sim.forceDeadlock();
      expect(sim.getSnapshot().isDeadlocked).toBe(true);
      expect(sim.getSnapshot().philosophers.every((p) => p.state === 'BLOCKED')).toBe(true);

      // Reset recovers cleanly
      sim.reset();
      expect(sim.getSnapshot().isDeadlocked).toBe(false);
      expect(sim.getSnapshot().chopsticks.every((c) => c === false)).toBe(true);
      expect(sim.getSnapshot().philosophers.every((p) => p.state === 'THINKING')).toBe(true);

      sim.dispose();
    });
  });

  describe('SleepingBarberSimulation', () => {
    it('wakes barber, queues customers up to capacity, rejects overflow, and serves FIFO', () => {
      const sim = new SleepingBarberSimulation(null, 2);

      // First customer wakes barber
      expect(sim.customerArrives(true)).toBe(true);
      expect(sim.getSnapshot().barberState).toBe('CUTTING');
      expect(sim.getSnapshot().currentCustomer.id).toBe('Cliente #1');

      // Next 2 sit in waiting room
      expect(sim.customerArrives(true)).toBe(true);
      expect(sim.customerArrives(true)).toBe(true);
      expect(sim.getSnapshot().waitingRoom).toHaveLength(2);
      expect(sim.getSnapshot().customersSemValue).toBe(2);

      // 4th customer rejected
      expect(sim.customerArrives(true)).toBe(false);
      expect(sim.getSnapshot().rejectedCount).toBe(1);

      // Advance 3 cuts (9s) -> all 3 served and barber sleeps again
      vi.advanceTimersByTime(9000);
      expect(sim.getSnapshot().servedCount).toBe(3);
      expect(sim.getSnapshot().barberState).toBe('SLEEPING');
      expect(sim.getSnapshot().waitingRoom).toHaveLength(0);

      sim.dispose();
    });
  });

  describe('CigaretteSmokersSimulation', () => {
    it('does not corrupt agentSem on repeated clicks and notifies subscribers when smoking finishes', () => {
      const listener = vi.fn();
      const sim = new CigaretteSmokersSimulation();
      sim.subscribe(listener);

      // Agent places ingredients missing 'tobacco' (Papel + Fósforos)
      expect(sim.agentPlacesIngredients(true, 'tobacco')).toBe(true);
      expect(sim.getSnapshot().agentSemValue).toBe(0);

      // Repeated agent clicks while waiting MUST NOT push agentSem negative
      expect(sim.agentPlacesIngredients(true)).toBe(false);
      expect(sim.agentPlacesIngredients(true)).toBe(false);
      expect(sim.getSnapshot().agentSemValue).toBe(0);

      // Wrong smoker cannot smoke
      expect(sim.smokerSmokes(1, true)).toBe(false);
      // Tobacco smoker (index 0) smokes!
      expect(sim.smokerSmokes(0, true)).toBe(true);
      expect(sim.getSnapshot().smokers[0].state).toBe('SMOKING');

      listener.mockClear();
      // When smoking finishes, subscriber MUST be notified and agentSem restored to 1
      vi.advanceTimersByTime(2500);
      expect(listener).toHaveBeenCalled();
      expect(sim.getSnapshot().smokers[0].state).toBe('WAITING');
      expect(sim.getSnapshot().agentSemValue).toBe(1);
      expect(sim.getSnapshot().roundsCompleted).toBe(1);

      sim.dispose();
    });
  });
});
