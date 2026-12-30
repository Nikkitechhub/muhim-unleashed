export default class EntityManager {
  constructor(eventBus = null) {
    this.eventBus = eventBus;

    this.entities = new Map();
    this.pendingAdd = [];
    this.pendingRemove = [];

    this.updating = false;
  }

  add(entity) {
    if (!entity || !entity.id) {
      return false;
    }

    if (this.updating) {
      this.pendingAdd.push(entity);
      return true;
    }

    if (this.entities.has(entity.id)) {
      return false;
    }

    this.entities.set(entity.id, entity);

    this.eventBus?.emit?.("entity:added", {
      entity
    });

    return true;
  }

  remove(id) {
    if (this.updating) {
      this.pendingRemove.push(id);
      return true;
    }

    const entity = this.entities.get(id);

    if (!entity) return false;

    entity.destroy?.();

    this.entities.delete(id);

    this.eventBus?.emit?.("entity:removed", {
      entity
    });

    return true;
  }

  get(id) {
    return this.entities.get(id) ?? null;
  }

  getAll() {
    return [...this.entities.values()];
  }

  getByType(type) {
    return this.getAll().filter(
      entity => entity.type === type
    );
  }

  getActive() {
    return this.getAll().filter(
      entity => entity.active && !entity.destroyed
    );
  }

  update(delta) {
    this.updating = true;

    for (const entity of this.entities.values()) {
      if (entity.active) {
        entity.update?.(delta);
      }
    }

    this.updating = false;

    this.flushQueues();
  }

  render(ctx) {
    for (const entity of this.entities.values()) {
      if (entity.visible && entity.active) {
        entity.render?.(ctx);
      }
    }
  }

  flushQueues() {
    const removals = [...this.pendingRemove];
    const additions = [...this.pendingAdd];

    this.pendingRemove.length = 0;
    this.pendingAdd.length = 0;

    for (const id of removals) {
      this.remove(id);
    }

    for (const entity of additions) {
      this.add(entity);
    }
  }

  clear() {
    for (const entity of this.entities.values()) {
      entity.destroy?.();
    }

    this.entities.clear();

    this.pendingAdd.length = 0;
    this.pendingRemove.length = 0;
  }

  count() {
    return this.entities.size;
  }

  destroy() {
    this.clear();
    this.eventBus = null;
  }
}
