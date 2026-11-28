import { BaseSimulation } from '../BaseSimulation.js';
import { Mutex } from '../Mutex.js';
import { Semaphore } from '../Semaphore.js';

export class SleepingBarberSimulation extends BaseSimulation {
  constructor(onStateChange = null, numChairs = 3) {
    super(onStateChange);
    this.numChairs = numChairs;
    this.cutDuration = 3000;
    this.customersSem = new Semaphore(0, 'customers');
    this.barberSem = new Semaphore(0, 'barber');
    this.seatsMutex = new Mutex('seats_mutex');
    this._initState();
  }

  _initState() {
    this.customersSem.reset(0);
    this.barberSem.reset(0);
    this.seatsMutex.reset();
    this.waitingRoom = [];
    this.currentCustomer = null;
    this.barberState = 'SLEEPING';
    this.customerCounter = 1;
    this.servedCount = 0;
    this.rejectedCount = 0;
    this.logs = [];
    this._snapshot = null;
  }

  reset() {
    this.clearTimers();
    this._initState();
    this.addLog('Barbería reiniciada. El barbero volvió a dormir.', 'info');
    this.emit();
  }

  setCutDuration(seconds) {
    if (Number.isFinite(seconds)) {
      this.cutDuration = Math.max(0.5, seconds) * 1000;
    }
    this.emit();
  }

  customerArrives(syncEnabled = true) {
    const customer = { id: `Cliente #${this.customerCounter++}` };
    this.addLog(`[${customer.id}] Llegó a la barbería.`, 'info');

    if (!syncEnabled) {
      const displaced = this.currentCustomer;
      this.currentCustomer = customer;
      const wasCutting = this.barberState === 'CUTTING';
      this.barberState = 'CUTTING';
      this.addLog(
        displaced
          ? `⚠️ Carrera de datos: [${customer.id}] desplazó a [${displaced.id}] de la silla sin mutex.`
          : `⚠️ Sin sincronización: [${customer.id}] ocupó la silla directamente.`,
        'error'
      );
      this.emit();
      if (!wasCutting) {
        this._startCuttingHair(false);
      }
      return true;
    }

    // Sección crítica protegida por seatsMutex
    this.seatsMutex.tryLock(customer.id);

    if (this.barberState === 'SLEEPING' && this.waitingRoom.length === 0) {
      this.customersSem.signal();
      this.customersSem.tryWait(); // El barbero consume la señal inmediatamente
      this.barberSem.signal();
      this.barberSem.tryWait();
      this.barberState = 'CUTTING';
      this.currentCustomer = customer;
      this.seatsMutex.unlock(customer.id);

      this.addLog(
        `[${customer.id}] Despertó al barbero (signal customers) y se sentó en la silla.`,
        'success'
      );
      this.emit();
      this._startCuttingHair(true);
      return true;
    }

    if (this.waitingRoom.length < this.numChairs) {
      this.waitingRoom.push(customer);
      this.customersSem.signal();
      this.seatsMutex.unlock(customer.id);

      this.addLog(
        `[${customer.id}] Se sentó en sala de espera (${this.waitingRoom.length}/${this.numChairs}).`,
        'info'
      );
      this.emit();
      return true;
    }

    this.rejectedCount++;
    this.seatsMutex.unlock(customer.id);
    this.addLog(
      `🚪 [${customer.id}] Sala de espera llena (${this.numChairs}/${this.numChairs}). Se retiró.`,
      'warning'
    );
    this.emit();
    return false;
  }

  _startCuttingHair(usedSync) {
    this.schedule(() => {
      if (!this.currentCustomer) return;

      const finishedCustomer = this.currentCustomer;
      this.servedCount++;
      this.addLog(`✨ [${finishedCustomer.id}] Terminó su corte de pelo y se retiró.`, 'success');
      this.currentCustomer = null;

      if (usedSync && this.waitingRoom.length > 0) {
        this.customersSem.tryWait();
        const nextCustomer = this.waitingRoom.shift();
        this.currentCustomer = nextCustomer;
        this.barberState = 'CUTTING';
        this.addLog(
          `[Barbero] Atendiendo al siguiente de la cola FIFO: [${nextCustomer.id}].`,
          'info'
        );
        this.emit();
        this._startCuttingHair(true);
      } else {
        this.barberState = 'SLEEPING';
        this.addLog('💤 [Barbero] Sala vacía. Volvió a dormirse esperando señal.', 'info');
        this.emit();
      }
    }, this.cutDuration);
  }

  stepAuto(syncEnabled = true) {
    return this.customerArrives(syncEnabled);
  }

  getState() {
    const waitingRoom = this.waitingRoom.map((c) => ({ ...c }));
    const threads = [
      { id: 'Barbero', state: this.barberState === 'CUTTING' ? 'RUNNING' : 'SLEEPING' },
      ...(this.currentCustomer ? [{ id: this.currentCustomer.id, state: 'RUNNING' }] : []),
      ...waitingRoom.map((c) => ({ id: c.id, state: 'BLOCKED_CHAIR' })),
    ];

    return {
      barberState: this.barberState,
      currentCustomer: this.currentCustomer ? { ...this.currentCustomer } : null,
      waitingRoom,
      numChairs: this.numChairs,
      cutDuration: this.cutDuration / 1000,
      customersSemValue: this.customersSem.getValue(),
      barberSemValue: this.barberSem.getValue(),
      servedCount: this.servedCount,
      rejectedCount: this.rejectedCount,
      threads,
      logs: this.logs.map((l) => ({ ...l })),
    };
  }
}
