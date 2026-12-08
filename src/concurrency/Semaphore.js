import { Queue } from '../datastructures/Queue.js';

export class Semaphore {
  constructor(initialValue = 1, name = 'semaphore') {
    this.name = name;
    this.initialValue = initialValue;
    this.value = initialValue;
    this.waitingQueue = new Queue();
  }

  /**
   * Operación Wait / P bloqueante clásica.
   * Si value < 0 tras decrementar, encola el hilo (sin duplicados) y retorna false.
   */
  wait(threadId) {
    if (this.waitingQueue.contains(threadId)) {
      return false;
    }
    this.value--;
    if (this.value < 0) {
      this.waitingQueue.enqueue(threadId);
      return false;
    }
    return true;
  }

  /**
   * Intenta adquirir sin bloquear ni decrementar por debajo de 0.
   * Útil cuando un hilo solo consulta disponibilidad sin encolarse.
   */
  tryWait() {
    if (this.value > 0) {
      this.value--;
      return true;
    }
    return false;
  }

  /**
   * Operación Signal / V.
   * Incrementa el contador y despierta al primer hilo en cola si había bloqueados.
   */
  signal() {
    this.value++;
    if (this.value <= 0 && !this.waitingQueue.isEmpty()) {
      return this.waitingQueue.dequeue();
    }
    return null;
  }

  getValue() {
    return this.value;
  }

  getWaitingQueue() {
    return this.waitingQueue.toArray();
  }

  reset(nextInitialValue = this.initialValue) {
    this.initialValue = nextInitialValue;
    this.value = nextInitialValue;
    this.waitingQueue.clear();
  }

  getSnapshot() {
    return {
      name: this.name,
      value: this.value,
      waitingQueue: this.getWaitingQueue(),
    };
  }
}
