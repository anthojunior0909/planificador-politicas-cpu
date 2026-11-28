import { Node } from './Node.js';

export class Queue {
  constructor() {
    this.front = null;
    this.rear = null;
    this.size = 0;
  }

  enqueue(value) {
    const newNode = new Node(value);
    if (this.isEmpty()) {
      this.front = newNode;
      this.rear = newNode;
    } else {
      this.rear.next = newNode;
      this.rear = newNode;
    }
    this.size++;
  }

  dequeue() {
    if (this.isEmpty()) return null;
    const removedValue = this.front.value;
    this.front = this.front.next;
    if (this.front === null) {
      this.rear = null;
    }
    this.size--;
    return removedValue;
  }

  peek() {
    return this.isEmpty() ? null : this.front.value;
  }

  isEmpty() {
    return this.size === 0;
  }

  clear() {
    this.front = null;
    this.rear = null;
    this.size = 0;
  }

  contains(valueOrPredicate) {
    const isFn = typeof valueOrPredicate === 'function';
    let current = this.front;
    while (current !== null) {
      if (isFn ? valueOrPredicate(current.value) : current.value === valueOrPredicate) {
        return true;
      }
      current = current.next;
    }
    return false;
  }

  remove(valueOrPredicate) {
    if (this.isEmpty()) return null;
    const isFn = typeof valueOrPredicate === 'function';
    let prev = null;
    let current = this.front;

    while (current !== null) {
      const matched = isFn ? valueOrPredicate(current.value) : current.value === valueOrPredicate;
      if (matched) {
        if (prev === null) {
          this.front = current.next;
        } else {
          prev.next = current.next;
        }
        if (current === this.rear) {
          this.rear = prev;
        }
        this.size--;
        return current.value;
      }
      prev = current;
      current = current.next;
    }
    return null;
  }

  toArray() {
    const items = [];
    let current = this.front;
    while (current !== null) {
      items.push(current.value);
      current = current.next;
    }
    return items;
  }

  toArrayOfIds() {
    const ids = [];
    let current = this.front;
    while (current !== null) {
      ids.push(
        current.value && typeof current.value === 'object' && 'id' in current.value
          ? current.value.id
          : current.value
      );
      current = current.next;
    }
    return ids;
  }
}
