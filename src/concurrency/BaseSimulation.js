export class BaseSimulation {
  constructor(onStateChange = null) {
    this.onStateChange = onStateChange;
    this._listeners = new Set();
    this._timers = new Set();
    this._disposed = false;
    this._logSeq = 1;
    this.logs = [];
    this._snapshot = null;
  }

  subscribe = (listener) => {
    this._listeners.add(listener);
    return () => {
      this._listeners.delete(listener);
    };
  };

  getSnapshot = () => {
    if (this._snapshot === null) {
      this._snapshot = this.getState();
    }
    return this._snapshot;
  };

  emit() {
    if (this._disposed) return;
    this._snapshot = this.getState();
    if (this.onStateChange) {
      this.onStateChange(this._snapshot);
    }
    this._listeners.forEach((listener) => listener());
  }

  schedule(callback, delayMs) {
    if (this._disposed) return null;
    const id = setTimeout(() => {
      this._timers.delete(id);
      if (!this._disposed) {
        callback();
      }
    }, delayMs);
    this._timers.add(id);
    return id;
  }

  clearTimers() {
    this._timers.forEach((id) => clearTimeout(id));
    this._timers.clear();
  }

  dispose() {
    this._disposed = true;
    this.clearTimers();
    this._listeners.clear();
    this.onStateChange = null;
  }

  addLog(msg, level = 'info') {
    const time = new Date().toLocaleTimeString('es-PE', { hour12: false });
    this.logs.unshift({
      id: this._logSeq++,
      time,
      level,
      msg,
    });
    if (this.logs.length > 30) {
      this.logs.pop();
    }
  }

  getState() {
    return { logs: this.logs.map((l) => ({ ...l })) };
  }

  stepAuto() {
    return false;
  }

  reset() {
    this.clearTimers();
    this.logs = [];
    this.emit();
  }
}
