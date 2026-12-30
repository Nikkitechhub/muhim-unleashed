export class EventBus {
  constructor() {
    this.listeners = new Map();
  }

  on(eventName, callback) {
    if (typeof callback !== "function") {
      throw new TypeError("Event callback must be a function.");
    }

    if (!this.listeners.has(eventName)) {
      this.listeners.set(eventName, new Set());
    }

    this.listeners.get(eventName).add(callback);

    return () => this.off(eventName, callback);
  }

  once(eventName, callback) {
    const unsubscribe = this.on(eventName, (...args) => {
      unsubscribe();
      callback(...args);
    });

    return unsubscribe;
  }

  off(eventName, callback) {
    const callbacks = this.listeners.get(eventName);

    if (!callbacks) {
      return false;
    }

    const removed = callbacks.delete(callback);

    if (callbacks.size === 0) {
      this.listeners.delete(eventName);
    }

    return removed;
  }

  emit(eventName, ...args) {
    const callbacks = this.listeners.get(eventName);

    if (!callbacks) {
      return 0;
    }

    let executed = 0;

    for (const callback of [...callbacks]) {
      callback(...args);
      executed++;
    }

    return executed;
  }

  clear(eventName) {
    if (eventName !== undefined) {
      this.listeners.delete(eventName);
      return;
    }

    this.listeners.clear();
  }

  listenerCount(eventName) {
    return this.listeners.get(eventName)?.size ?? 0;
  }
}
