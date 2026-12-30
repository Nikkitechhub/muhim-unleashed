export default class ParrySystem {
  constructor(eventBus, config = {}) {
    this.eventBus = eventBus;

    this.window = config.window ?? 0.2;
    this.cooldown = config.cooldown ?? 0.8;

    this.states = new Map();
  }

  register(entityId) {
    this.states.set(entityId, {
      active: false,
      timer: 0,
      cooldown: 0
    });
  }

  update(delta) {
    for (const state of this.states.values()) {
      state.cooldown = Math.max(
        0,
        state.cooldown - delta
      );

      if (state.active) {
        state.timer -= delta;

        if (state.timer <= 0) {
          state.active = false;
        }
      }
    }
  }

  activate(entityId) {
    const state = this.states.get(entityId);

    if (!state || state.cooldown > 0) {
      return false;
    }

    state.active = true;
    state.timer = this.window;
    state.cooldown = this.cooldown;

    this.eventBus?.emit?.("parry:started", {
      entityId
    });

    return true;
  }

  isActive(entityId) {
    const state = this.states.get(entityId);

    return Boolean(state?.active);
  }

  deactivate(entityId) {
    const state = this.states.get(entityId);

    if (!state) return false;

    state.active = false;
    state.timer = 0;

    return true;
  }

  unregister(entityId) {
    return this.states.delete(entityId);
  }

  reset() {
    for (const state of this.states.values()) {
      state.active = false;
      state.timer = 0;
      state.cooldown = 0;
    }
  }

  destroy() {
    this.reset();
    this.states.clear();
  }
}
