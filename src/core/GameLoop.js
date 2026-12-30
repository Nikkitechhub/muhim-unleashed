export class GameLoop {
  constructor({
    update,
    render,
    fixedStep = 1 / 60,
    maxDelta = 0.1,
    maxSubSteps = 5
  }) {
    if (typeof update !== "function") {
      throw new TypeError("GameLoop requires an update function.");
    }

    if (typeof render !== "function") {
      throw new TypeError("GameLoop requires a render function.");
    }

    this.updateCallback = update;
    this.renderCallback = render;

    this.fixedStep = fixedStep;
    this.maxDelta = maxDelta;
    this.maxSubSteps = maxSubSteps;

    this.running = false;
    this.frameHandle = null;

    this.previousTime = 0;
    this.accumulator = 0;

    this.totalFrames = 0;
    this.totalUpdates = 0;

    this.boundFrame = timestamp => {
      this.frame(timestamp);
    };
  }

  start() {
    if (this.running) {
      return;
    }

    this.running = true;
    this.previousTime = 0;
    this.accumulator = 0;

    this.frameHandle = requestAnimationFrame(
      this.boundFrame
    );
  }

  stop() {
    this.running = false;

    if (this.frameHandle !== null) {
      cancelAnimationFrame(this.frameHandle);
      this.frameHandle = null;
    }

    this.accumulator = 0;
  }

  frame(timestamp) {
    if (!this.running) {
      return;
    }

    if (this.previousTime === 0) {
      this.previousTime = timestamp;
    }

    let delta = (timestamp - this.previousTime) / 1000;

    this.previousTime = timestamp;

    delta = Math.min(
      Math.max(delta, 0),
      this.maxDelta
    );

    this.accumulator += delta;

    let subSteps = 0;

    while (
      this.accumulator >= this.fixedStep &&
      subSteps < this.maxSubSteps
    ) {
      this.updateCallback(this.fixedStep);

      this.accumulator -= this.fixedStep;

      subSteps++;
      this.totalUpdates++;
    }

    if (subSteps === this.maxSubSteps) {
      this.accumulator = 0;
    }

    const interpolation =
      this.accumulator / this.fixedStep;

    this.renderCallback(interpolation);

    this.totalFrames++;

    this.frameHandle = requestAnimationFrame(
      this.boundFrame
    );
  }

  getStats() {
    return {
      running: this.running,
      frames: this.totalFrames,
      updates: this.totalUpdates,
      accumulator: this.accumulator
    };
  }

  resetStats() {
    this.totalFrames = 0;
    this.totalUpdates = 0;
  }

  destroy() {
    this.stop();

    this.updateCallback = null;
    this.renderCallback = null;
  }
}
