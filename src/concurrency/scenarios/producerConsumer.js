import { BaseSimulation } from '../BaseSimulation.js';
import { Mutex } from '../Mutex.js';
import { Semaphore } from '../Semaphore.js';

export class ProducerConsumerSimulation extends BaseSimulation {
  constructor(onStateChange = null, bufferSize = 5) {
    super(onStateChange);
    this.bufferSize = bufferSize;
    this.produceDuration = 1000;
    this.consumeDuration = 1000;
    this.empty = new Semaphore(bufferSize, 'empty');
    this.full = new Semaphore(0, 'full');
    this.mutex = new Mutex('buffer_mutex');
    this._initState();
  }

  _initState() {
    this.buffer = new Array(this.bufferSize).fill(null);
    this.in = 0;
    this.out = 0;
    this.empty.reset(this.bufferSize);
    this.full.reset(0);
    this.mutex.reset();
    this.producers = [
      { id: 'P1', state: 'READY' },
      { id: 'P2', state: 'READY' },
    ];
    this.consumers = [
      { id: 'C1', state: 'READY' },
      { id: 'C2', state: 'READY' },
    ];
    this.itemCounter = 1;
    this.producedTotal = 0;
    this.consumedTotal = 0;
    this.logs = [];
    this._snapshot = null;
  }

  reset() {
    this.clearTimers();
    this._initState();
    this.addLog('Simulación Productor-Consumidor reiniciada.', 'info');
    this.emit();
  }

  setDurations(produceSec, consumeSec) {
    if (Number.isFinite(produceSec)) {
      this.produceDuration = Math.max(0.5, produceSec) * 1000;
    }
    if (Number.isFinite(consumeSec)) {
      this.consumeDuration = Math.max(0.5, consumeSec) * 1000;
    }
    this.emit();
  }

  getEmptyCount() {
    return this.buffer.filter((slot) => slot === null).length;
  }

  getFullCount() {
    return this.buffer.filter((slot) => slot !== null).length;
  }

  produceItem(producerId, syncEnabled = true) {
    const producer = this.producers.find((p) => p.id === producerId);
    if (!producer) return false;
    if (producer.state === 'RUNNING' || producer.state.startsWith('BLOCKED')) {
      return false;
    }

    if (syncEnabled) {
      const gotSlot = this.empty.wait(producerId);
      if (!gotSlot) {
        producer.state = 'BLOCKED_EMPTY';
        this.addLog(
          `[${producerId}] Buffer lleno (${this.getFullCount()}/${this.bufferSize}). Bloqueado en semáforo 'empty'.`,
          'warning'
        );
        this.emit();
        return false;
      }

      const gotMutex = this.mutex.lock(producerId);
      if (!gotMutex) {
        producer.state = 'BLOCKED_MUTEX';
        this.addLog(
          `[${producerId}] Sección crítica ocupada por ${this.mutex.getOwner()}. En cola FIFO del Mutex.`,
          'warning'
        );
        this.emit();
        return false;
      }
    } else if (this.buffer[this.in] !== null) {
      this.addLog(
        `⚠️ Carrera de datos: ${producerId} sobrescribió ${this.buffer[this.in]} en ranura [${this.in}].`,
        'error'
      );
    }

    this._startProduction(producerId, syncEnabled);
    return true;
  }

  _startProduction(producerId, usedSync) {
    const item = `Item #${this.itemCounter++}`;
    const slotIndex = this.in;
    this.buffer[slotIndex] = item;
    this.in = (this.in + 1) % this.bufferSize;
    this.producedTotal++;

    this._setThreadState(producerId, 'RUNNING');
    this.addLog(
      `[${producerId}] Produciendo ${item} en ranura [${slotIndex}] (${(this.produceDuration / 1000).toFixed(1)}s).`,
      'success'
    );
    this.emit();

    this.schedule(() => {
      this._setThreadState(producerId, 'READY');
      if (usedSync) {
        this._finishCriticalSection(producerId, 'PRODUCE');
      } else {
        this.emit();
      }
    }, this.produceDuration);
  }

  consumeItem(consumerId, syncEnabled = true) {
    const consumer = this.consumers.find((c) => c.id === consumerId);
    if (!consumer) return false;
    if (consumer.state === 'RUNNING' || consumer.state.startsWith('BLOCKED')) {
      return false;
    }

    if (syncEnabled) {
      const gotItem = this.full.wait(consumerId);
      if (!gotItem) {
        consumer.state = 'BLOCKED_FULL';
        this.addLog(
          `[${consumerId}] Buffer vacío (0/${this.bufferSize}). Bloqueado en semáforo 'full'.`,
          'warning'
        );
        this.emit();
        return false;
      }

      const gotMutex = this.mutex.lock(consumerId);
      if (!gotMutex) {
        consumer.state = 'BLOCKED_MUTEX';
        this.addLog(
          `[${consumerId}] Sección crítica ocupada por ${this.mutex.getOwner()}. En cola FIFO del Mutex.`,
          'warning'
        );
        this.emit();
        return false;
      }
    } else if (this.buffer[this.out] === null) {
      this.addLog(
        `⚠️ Carrera de datos: ${consumerId} leyó una ranura vacía [${this.out}].`,
        'error'
      );
      this.emit();
      return false;
    }

    this._startConsumption(consumerId, syncEnabled);
    return true;
  }

  _startConsumption(consumerId, usedSync) {
    const slotIndex = this.out;
    const item = this.buffer[slotIndex];
    this.buffer[slotIndex] = null;
    this.out = (this.out + 1) % this.bufferSize;
    this.consumedTotal++;

    this._setThreadState(consumerId, 'RUNNING');
    this.addLog(
      `[${consumerId}] Consumiendo ${item ?? 'Ranura vacía'} de [${slotIndex}] (${(this.consumeDuration / 1000).toFixed(1)}s).`,
      'info'
    );
    this.emit();

    this.schedule(() => {
      this._setThreadState(consumerId, 'READY');
      if (usedSync) {
        this._finishCriticalSection(consumerId, 'CONSUME');
      } else {
        this.emit();
      }
    }, this.consumeDuration);
  }

  _finishCriticalSection(threadId, operation) {
    const nextMutexOwner = this.mutex.unlock(threadId);

    // Señalizar el semáforo opuesto tras liberar la sección crítica
    const wokenBySem = operation === 'PRODUCE' ? this.full.signal() : this.empty.signal();
    if (wokenBySem) {
      this.addLog(
        `[Semáforo ${operation === 'PRODUCE' ? 'full' : 'empty'}] Despertó a ${wokenBySem}.`,
        'info'
      );
      const gotMutex = this.mutex.lock(wokenBySem);
      if (gotMutex) {
        this._dispatchThread(wokenBySem, true);
      } else {
        this._setThreadState(wokenBySem, 'BLOCKED_MUTEX');
      }
    }

    if (nextMutexOwner) {
      this.addLog(`[Mutex] Cerrojo transferido automáticamente a ${nextMutexOwner}.`, 'info');
      this._dispatchThread(nextMutexOwner, true);
      return;
    }

    this.emit();
  }

  _dispatchThread(threadId, usedSync) {
    if (threadId.startsWith('P')) {
      this._startProduction(threadId, usedSync);
    } else if (threadId.startsWith('C')) {
      this._startConsumption(threadId, usedSync);
    }
  }

  _setThreadState(id, state) {
    const p = this.producers.find((x) => x.id === id);
    if (p) p.state = state;
    const c = this.consumers.find((x) => x.id === id);
    if (c) c.state = state;
  }

  stepAuto(syncEnabled = true) {
    const readyProducers = this.producers.filter((p) => p.state === 'READY');
    const readyConsumers = this.consumers.filter((c) => c.state === 'READY');
    const fullCount = this.getFullCount();

    const preferProduce =
      fullCount === 0 || (fullCount < this.bufferSize && Math.random() < 0.55);

    if (preferProduce && readyProducers.length > 0) {
      return this.produceItem(readyProducers[0].id, syncEnabled);
    }
    if (readyConsumers.length > 0) {
      return this.consumeItem(readyConsumers[0].id, syncEnabled);
    }
    if (readyProducers.length > 0) {
      return this.produceItem(readyProducers[0].id, syncEnabled);
    }
    return false;
  }

  getState() {
    const producers = this.producers.map((p) => ({ ...p }));
    const consumers = this.consumers.map((c) => ({ ...c }));
    return {
      buffer: [...this.buffer],
      inPointer: this.in,
      outPointer: this.out,
      count: this.getFullCount(),
      emptyValue: Math.max(0, this.empty.getValue()),
      fullValue: Math.max(0, this.full.getValue()),
      emptyRaw: this.empty.getValue(),
      fullRaw: this.full.getValue(),
      isMutexLocked: this.mutex.isLocked(),
      mutexOwner: this.mutex.getOwner(),
      mutexQueue: this.mutex.getWaitingQueue(),
      produceDuration: this.produceDuration / 1000,
      consumeDuration: this.consumeDuration / 1000,
      producedTotal: this.producedTotal,
      consumedTotal: this.consumedTotal,
      producers,
      consumers,
      threads: [...producers, ...consumers],
      logs: this.logs.map((l) => ({ ...l })),
    };
  }
}
