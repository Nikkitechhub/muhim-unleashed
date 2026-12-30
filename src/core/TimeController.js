export class TimeController {
  constructor({
    timeScale = 1,
    minimumScale = 0,
    maximumScale = 3
  } = {}) {
    this.timeScale = timeScale;
    this.minimumScale = minimumScale;
    this.maximumScale = maximumScale;

    this.paused = false;
    this.elapsed = 0;
    this.realElapsed = 0;

    this.effects = new Map();
    this.nextEffectId = 1;
  }

  setScale(scale) {
    if (!Number.isFinite(scale)) {
      throw new TypeError("Time scale must be a finite number.");
    }

    this.timeScale = Math.max(
      this.minimumScale,
      Math.min(this.maximumScale, scale)
    );
  }

  pause() {
    this.paused = true;
  }

  resume() {
    this.paused = false;
  }

  togglePause() {
    this.paused = !this.paused;
    return this.paused;
  }

  update(realDelta) {
    if (!Number.isFinite(realDelta) || realDelta < 0) {
      return 0;
    }

    this.realElapsed += realDelta;

    this.updateEffects(realDelta);

    if (this.paused) {
      return 0;
    }

    const scaledDelta = realDelta * this.timeScale;

    this.elapsed += scaledDelta;

    return scaledDelta;
  }

  addScaleEffect(scale, duration) {
    const id = this.nextEffectId++;

    this.effects.set(id, {
      scale,
      remaining: duration
    });

    this.recalculateScale();

    return id;
  }

  removeScaleEffect(id) {
    const removed = this.effects.delete(id);

    this.recalculateScale();

    return removed;
  }

  updateEffects(delta) {
    for (const [id, effect] of this.effects) {
      effect.remaining -= delta;

      if (effect.remaining <= 0) {
        this.effects.delete(id);
      }
    }

    this.recalculateScale();
  }

  recalculateScale() {
    let scale = 1;

    for (const effect of this.effects.values()) {
      scale *= effect.scale;
    }

    this.timeScale = Math.max(
      this.minimumScale,
      Math.min(this.maximumScale, scale)
    );
  }

  reset() {
    this.paused = false;
    this.elapsed = 0;
    this.realElapsed = 0;
    this.effects.clear();
    this.timeScale = 1;
  }

  getSnapshot() {
    return {
      timeScale: this.timeScale,
      paused: this.paused,
      elapsed: this.elapsed,
      realElapsed: this.realElapsed,
      activeEffects: this.effects.size
    };
  }
}
