import { Queue } from '../datastructures/Queue.js';

export class Mutex {
  constructor(name = 'mutex') {
    this.name = name;
    this.locked = false;
    this.owner = null;
    this.waitingQueue = new Queue();
  }

  lock(threadId) {
    if (!this.locked) {
      this.locked = true;
      this.owner = threadId;
      return true;
    }
    if (this.owner === threadId) {
      return true;
    }
    if (!this.waitingQueue.contains(threadId)) {
      this.waitingQueue.enqueue(threadId);
    }
    return false;
  }

  tryLock(threadId) {
    if (!this.locked) {
      this.locked = true;
      this.owner = threadId;
      return true;
    }
    return false;
  }

  unlock(expectedOwner = null) {
    if (!this.locked) return null;
    if (expectedOwner !== null && this.owner !== expectedOwner) {
      return null;
    }

    if (!this.waitingQueue.isEmpty()) {
      this.owner = this.waitingQueue.dequeue();
      return this.owner;
    }

    this.locked = false;
    this.owner = null;
    return null;
  }

  isLocked() {
    return this.locked;
  }

  getOwner() {
    return this.owner;
  }

  getWaitingQueue() {
    return this.waitingQueue.toArray();
  }

  reset() {
    this.locked = false;
    this.owner = null;
    this.waitingQueue.clear();
  }

  getSnapshot() {
    return {
      name: this.name,
      locked: this.locked,
      owner: this.owner,
      waitingQueue: this.getWaitingQueue(),
    };
  }
}
