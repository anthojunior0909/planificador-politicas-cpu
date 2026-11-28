import { BaseSimulation } from '../BaseSimulation.js';
import { Mutex } from '../Mutex.js';

export class DiningPhilosophersSimulation extends BaseSimulation {
  constructor(onStateChange = null) {
    super(onStateChange);
    this.eatDuration = 3000;
    this.chopstickMutexes = Array.from({ length: 5 }, (_, i) => new Mutex(`Cubierto_${i}`));
    this._initState();
  }

  _initState() {
    this.chopstickMutexes.forEach((m) => m.reset());
    this.isDeadlocked = false;
    this.philosophers = [
      { id: 0, name: 'Filósofo 0', state: 'THINKING', meals: 0 },
      { id: 1, name: 'Filósofo 1', state: 'THINKING', meals: 0 },
      { id: 2, name: 'Filósofo 2', state: 'THINKING', meals: 0 },
      { id: 3, name: 'Filósofo 3', state: 'THINKING', meals: 0 },
      { id: 4, name: 'Filósofo 4', state: 'THINKING', meals: 0 },
    ];
    this.logs = [];
    this._snapshot = null;
  }

  reset() {
    this.clearTimers();
    this._initState();
    this.addLog('Mesa de filósofos reiniciada. Todos los cubiertos están libres.', 'info');
    this.emit();
  }

  setEatDuration(seconds) {
    if (Number.isFinite(seconds)) {
      this.eatDuration = Math.max(0.5, seconds) * 1000;
    }
    this.emit();
  }

  _getChopstickIndices(id) {
    return {
      left: (id + 4) % 5,
      right: id,
    };
  }

  takeChopsticks(id, syncEnabled = true) {
    const p = this.philosophers[id];
    if (!p) return false;

    if (p.state === 'EATING') {
      this.releaseChopsticks(id);
      return true;
    }

    if (p.state === 'BLOCKED') {
      this.addLog(
        `[${p.name}] Está BLOQUEADO esperando cubiertos.${this.isDeadlocked ? ' Usa Reiniciar para romper el Deadlock.' : ''}`,
        'warning'
      );
      this.emit();
      return false;
    }

    const { left, right } = this._getChopstickIndices(id);
    const ownerTag = `F${id}`;

    if (!syncEnabled) {
      this.chopstickMutexes[left].locked = true;
      this.chopstickMutexes[left].owner = ownerTag;
      this.chopstickMutexes[right].locked = true;
      this.chopstickMutexes[right].owner = ownerTag;
      p.state = 'EATING';
      p.meals++;
      this.addLog(
        `⚠️ Carrera de Datos: [${p.name}] arrebató cubiertos ${left} y ${right} sin exclusión mutua.`,
        'error'
      );
      this.emit();

      this.schedule(() => {
        if (p.state === 'EATING') {
          this.releaseChopsticks(id);
        }
      }, this.eatDuration);
      return true;
    }

    // Orden asimétrico (pares: izq->der, impares: der->izq) + reserva atómica
    const first = id % 2 === 0 ? left : right;
    const second = id % 2 === 0 ? right : left;

    const firstFree = !this.chopstickMutexes[first].isLocked();
    const secondFree = !this.chopstickMutexes[second].isLocked();

    if (firstFree && secondFree) {
      this.chopstickMutexes[first].tryLock(ownerTag);
      this.chopstickMutexes[second].tryLock(ownerTag);
      p.state = 'EATING';
      p.meals++;
      this.addLog(
        `[${p.name}] Adquirió cubiertos ${left} (izq) y ${right} (der). Comiendo (${(this.eatDuration / 1000).toFixed(1)}s).`,
        'success'
      );
      this.emit();

      this.schedule(() => {
        if (p.state === 'EATING') {
          this.releaseChopsticks(id);
        }
      }, this.eatDuration);
      return true;
    }

    p.state = 'BLOCKED';
    const busyIdx = !firstFree ? first : second;
    this.addLog(
      `[${p.name}] Bloqueado: el cubierto ${busyIdx} está ocupado por ${this.chopstickMutexes[busyIdx].getOwner()}.`,
      'warning'
    );
    this.emit();
    return false;
  }

  releaseChopsticks(id) {
    const p = this.philosophers[id];
    if (!p) return;

    const { left, right } = this._getChopstickIndices(id);
    const ownerTag = `F${id}`;

    this.chopstickMutexes[left].unlock(ownerTag);
    this.chopstickMutexes[right].unlock(ownerTag);

    p.state = 'THINKING';
    this.addLog(`[${p.name}] Liberó cubiertos ${left} y ${right} y volvió a pensar.`, 'info');
    this.emit();

    const leftNeighbor = (id + 4) % 5;
    const rightNeighbor = (id + 1) % 5;

    if (this.philosophers[leftNeighbor].state === 'BLOCKED') {
      this._retryNeighbor(leftNeighbor);
    }
    if (this.philosophers[rightNeighbor].state === 'BLOCKED') {
      this._retryNeighbor(rightNeighbor);
    }
  }

  _retryNeighbor(id) {
    const p = this.philosophers[id];
    const { left, right } = this._getChopstickIndices(id);

    if (!this.chopstickMutexes[left].isLocked() && !this.chopstickMutexes[right].isLocked()) {
      p.state = 'THINKING';
      this.takeChopsticks(id, true);
    }
  }

  forceDeadlock() {
    this.clearTimers();
    this.isDeadlocked = true;
    for (let i = 0; i < 5; i++) {
      this.chopstickMutexes[i].reset();
      this.chopstickMutexes[i].tryLock(`F${i}`);
      this.philosophers[i].state = 'BLOCKED';
    }
    this.addLog(
      '🚨 DEADLOCK: Todos los filósofos tomaron 1 cubierto simultáneamente (espera circular). Ninguno puede comer.',
      'error'
    );
    this.emit();
  }

  stepAuto(syncEnabled = true) {
    if (this.isDeadlocked) return false;
    const thinking = this.philosophers.filter((p) => p.state === 'THINKING');
    if (thinking.length === 0) return false;
    const pick = thinking[Math.floor(Math.random() * thinking.length)];
    return this.takeChopsticks(pick.id, syncEnabled);
  }

  getState() {
    const philosophers = this.philosophers.map((p) => ({ ...p }));
    return {
      chopsticks: this.chopstickMutexes.map((m) => m.isLocked()),
      chopstickOwners: this.chopstickMutexes.map((m) => m.getOwner()),
      isDeadlocked: this.isDeadlocked,
      eatDuration: this.eatDuration / 1000,
      philosophers,
      threads: philosophers.map((p) => ({ id: `F${p.id}`, state: p.state })),
      logs: this.logs.map((l) => ({ ...l })),
    };
  }
}
