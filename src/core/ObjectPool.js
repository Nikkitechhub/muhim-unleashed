export class ObjectPool {
  constructor({
    create,
    reset = null,
    initialSize = 0,
    maxSize = 1000
  }) {
    if (typeof create !== "function") {
      throw new TypeError("ObjectPool requires a create function.");
    }

    this.createObject = create;
    this.resetObject = reset;

    this.maxSize = maxSize;

    this.available = [];
    this.active = new Set();

    this.created = 0;
    this.reused = 0;

    this.preallocate(initialSize);
  }

  preallocate(count) {
    const amount = Math.max(
      0,
      Math.min(count, this.maxSize)
    );

    while (this.available.length < amount) {
      this.available.push(this.createNew());
    }
  }

  createNew() {
    const object = this.createObject();

    if (
      object === null ||
      typeof object !== "object"
    ) {
      throw new TypeError(
        "Pool factory must return an object."
      );
    }

    this.created++;

    return object;
  }

  acquire(data = null) {
    let object;

    if (this.available.length > 0) {
      object = this.available.pop();
      this.reused++;
    } else if (this.created < this.maxSize) {
      object = this.createNew();
    } else {
      return null;
    }

    if (this.resetObject) {
      this.resetObject(object, data);
    } else if (data && typeof data === "object") {
      Object.assign(object, data);
    }

    this.active.add(object);

    return object;
  }

  release(object) {
    if (!this.active.has(object)) {
      return false;
    }

    this.active.delete(object);

    if (this.available.length < this.maxSize) {
      this.available.push(object);
    }

    return true;
  }

  releaseAll() {
    for (const object of this.active) {
      if (this.available.length < this.maxSize) {
        this.available.push(object);
      }
    }

    this.active.clear();
  }

  forEach(callback) {
    for (const object of this.active) {
      callback(object);
    }
  }

  getStats() {
    return {
      created: this.created,
      reused: this.reused,
      active: this.active.size,
      available: this.available.length,
      capacity: this.maxSize
    };
  }

  clear() {
    this.available.length = 0;
    this.active.clear();
    this.created = 0;
    this.reused = 0;
  }
}
