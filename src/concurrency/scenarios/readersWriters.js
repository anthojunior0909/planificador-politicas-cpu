import { BaseSimulation } from '../BaseSimulation.js';
import { Mutex } from '../Mutex.js';

export class ReadersWritersSimulation extends BaseSimulation {
  constructor(onStateChange = null) {
    super(onStateChange);
    this.readCountMutex = new Mutex('read_count_mutex');
    this.dbMutex = new Mutex('db_mutex');
    this.readDuration = 2500;
    this.writeDuration = 3000;
    this._initState();
  }

  _initState() {
    this.readCount = 0;
    this.readCountMutex.reset();
    this.dbMutex.reset();
    this.pendingWrites = new Map();
    this.readers = [
      { id: 'R1', state: 'READY' },
      { id: 'R2', state: 'READY' },
      { id: 'R3', state: 'READY' },
    ];
    this.writers = [
      { id: 'W1', state: 'READY' },
      { id: 'W2', state: 'READY' },
    ];
    this.databaseValue = 'Dato Inicial DB';
    this.writeVersion = 1;
    this.logs = [];
    this._snapshot = null;
  }

  reset() {
    this.clearTimers();
    this._initState();
    this.addLog('Simulación Lectores-Escritores reiniciada.', 'info');
    this.emit();
  }

  setDurations(readSec, writeSec) {
    if (Number.isFinite(readSec)) {
      this.readDuration = Math.max(0.5, readSec) * 1000;
    }
    if (Number.isFinite(writeSec)) {
      this.writeDuration = Math.max(0.5, writeSec) * 1000;
    }
    this.emit();
  }

  startRead(readerId, syncEnabled = true) {
    const reader = this.readers.find((r) => r.id === readerId);
    if (!reader) return false;

    if (reader.state.startsWith('BLOCKED') || reader.state === 'READING') {
      this.addLog(`[${readerId}] Ya está leyendo o esperando acceso a la BD.`, 'warning');
      this.emit();
      return false;
    }

    if (syncEnabled) {
      if (this.readCount === 0) {
        const gotDb = this.dbMutex.lock(readerId);
        if (!gotDb) {
          reader.state = 'BLOCKED_DB';
          this.addLog(
            `[${readerId}] BD bloqueada por ${this.dbMutex.getOwner()}. En cola FIFO esperando lectura.`,
            'warning'
          );
          this.emit();
          return false;
        }
      }
      this.readCount++;
    } else if (this.writers.some((w) => w.state === 'WRITING')) {
      this.addLog(
        `⚠️ Carrera de datos: [${readerId}] leyó la BD mientras un escritor la modificaba.`,
        'error'
      );
    }

    this._executeRead(readerId, syncEnabled);
    return true;
  }

  _executeRead(readerId, usedSync) {
    this._setThreadState(readerId, 'READING');
    this.addLog(`[${readerId}] Leyendo BD: "${this.databaseValue}"`, 'info');
    this.emit();

    this.schedule(() => {
      this.stopRead(readerId, usedSync);
    }, this.readDuration);
  }

  stopRead(readerId, usedSync = true) {
    this._setThreadState(readerId, 'READY');
    this.addLog(`[${readerId}] Finalizó su lectura.`, 'info');

    if (usedSync) {
      this.readCount = Math.max(0, this.readCount - 1);
      if (this.readCount === 0) {
        const wokenThreadId = this.dbMutex.unlock();
        if (wokenThreadId) {
          this.addLog(
            `[BD] Liberada por el último lector. Despertando a ${wokenThreadId}.`,
            'success'
          );
          this._resumeWokenThread(wokenThreadId, true);
          return;
        }
      }
    }

    this.emit();
  }

  startWrite(writerId, customValue = null, syncEnabled = true) {
    const writer = this.writers.find((w) => w.id === writerId);
    if (!writer) return false;

    if (writer.state.startsWith('BLOCKED') || writer.state === 'WRITING') {
      this.addLog(`[${writerId}] Ya está escribiendo o esperando acceso a la BD.`, 'warning');
      this.emit();
      return false;
    }

    const sanitizedValue =
      typeof customValue === 'string' && customValue.trim() !== '' ? customValue.trim() : null;

    if (syncEnabled) {
      const gotDb = this.dbMutex.lock(writerId);
      if (!gotDb) {
        if (sanitizedValue) {
          this.pendingWrites.set(writerId, sanitizedValue);
        }
        writer.state = 'BLOCKED_DB';
        this.addLog(
          `[${writerId}] BD ocupada. Escritor bloqueado en cola FIFO${sanitizedValue ? ` (dato guardado: "${sanitizedValue}")` : ''}.`,
          'warning'
        );
        this.emit();
        return false;
      }
    } else if (
      this.readCount > 0 ||
      this.writers.some((w) => w.state === 'WRITING')
    ) {
      this.addLog(
        `⚠️ Carrera de datos: [${writerId}] escribió sin exclusión mutua con otros hilos activos.`,
        'error'
      );
    }

    this._executeWrite(writerId, sanitizedValue, syncEnabled);
    return true;
  }

  _executeWrite(writerId, customValue, usedSync) {
    this._setThreadState(writerId, 'WRITING');
    this.writeVersion++;
    const newValue =
      customValue && customValue.trim() !== ''
        ? customValue.trim()
        : `Registro v${this.writeVersion} por ${writerId}`;

    this.databaseValue = newValue;
    this.addLog(`[${writerId}] Escribiendo en BD: "${newValue}"`, 'success');
    this.emit();

    this.schedule(() => {
      this.stopWrite(writerId, usedSync);
    }, this.writeDuration);
  }

  stopWrite(writerId, usedSync = true) {
    this._setThreadState(writerId, 'READY');
    this.addLog(`[${writerId}] Finalizó su escritura.`, 'info');

    if (usedSync) {
      const wokenThreadId = this.dbMutex.unlock(writerId);
      if (wokenThreadId) {
        this.addLog(`[BD] Liberada por ${writerId}. Despertando a ${wokenThreadId}.`, 'success');
        this._resumeWokenThread(wokenThreadId, true);
        return;
      }
    }

    this.emit();
  }

  _resumeWokenThread(threadId, usedSync) {
    const isReader = this.readers.some((r) => r.id === threadId);
    if (isReader) {
      this.readCount++;
      this._executeRead(threadId, usedSync);

      // Si hay más lectores consecutivos al frente de la cola, despertarlos en paralelo
      while (!this.dbMutex.waitingQueue.isEmpty()) {
        const nextQueued = this.dbMutex.waitingQueue.peek();
        if (this.readers.some((r) => r.id === nextQueued)) {
          this.dbMutex.waitingQueue.dequeue();
          this.readCount++;
          this.addLog(`[BD] Lector ${nextQueued} ingresa en paralelo.`, 'info');
          this._executeRead(nextQueued, usedSync);
        } else {
          break;
        }
      }
    } else {
      const savedValue = this.pendingWrites.get(threadId) ?? null;
      this.pendingWrites.delete(threadId);
      this._executeWrite(threadId, savedValue, usedSync);
    }
  }

  _setThreadState(id, state) {
    const r = this.readers.find((x) => x.id === id);
    if (r) r.state = state;
    const w = this.writers.find((x) => x.id === id);
    if (w) w.state = state;
  }

  stepAuto(syncEnabled = true) {
    const readyReaders = this.readers.filter((r) => r.state === 'READY');
    const readyWriters = this.writers.filter((w) => w.state === 'READY');

    if (readyReaders.length > 0 && (readyWriters.length === 0 || Math.random() < 0.65)) {
      const pick = readyReaders[Math.floor(Math.random() * readyReaders.length)];
      return this.startRead(pick.id, syncEnabled);
    }
    if (readyWriters.length > 0) {
      const pick = readyWriters[Math.floor(Math.random() * readyWriters.length)];
      return this.startWrite(pick.id, null, syncEnabled);
    }
    return false;
  }

  getState() {
    const readers = this.readers.map((r) => ({ ...r }));
    const writers = this.writers.map((w) => ({ ...w }));
    return {
      readCount: this.readCount,
      databaseValue: this.databaseValue,
      isDbLocked: this.dbMutex.isLocked(),
      dbOwner: this.dbMutex.getOwner(),
      waitingQueue: this.dbMutex.getWaitingQueue(),
      readDuration: this.readDuration / 1000,
      writeDuration: this.writeDuration / 1000,
      readers,
      writers,
      threads: [...readers, ...writers],
      logs: this.logs.map((l) => ({ ...l })),
    };
  }
}
