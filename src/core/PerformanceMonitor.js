export class PerformanceMonitor {
  constructor({
    sampleSize = 60,
    clock = () => performance.now()
  } = {}) {
    this.sampleSize = sampleSize;
    this.clock = clock;

    this.samples = [];

    this.fps = 0;
    this.frameTime = 0;
    this.minimumFPS = Infinity;
    this.maximumFPS = 0;

    this.lastSampleTime = this.clock();
    this.frameCounter = 0;
    this.totalFrames = 0;
  }

  update(delta) {
    if (!Number.isFinite(delta) || delta < 0) {
      return;
    }

    this.frameCounter++;
    this.totalFrames++;

    this.frameTime = delta * 1000;

    const currentTime = this.clock();

    const elapsed = currentTime - this.lastSampleTime;

    if (elapsed >= 1000) {
      const measuredFPS =
        (this.frameCounter * 1000) / elapsed;

      this.fps = measuredFPS;

      this.samples.push(measuredFPS);

      if (this.samples.length > this.sampleSize) {
        this.samples.shift();
      }

      this.minimumFPS = Math.min(
        this.minimumFPS,
        measuredFPS
      );

      this.maximumFPS = Math.max(
        this.maximumFPS,
        measuredFPS
      );

      this.frameCounter = 0;
      this.lastSampleTime = currentTime;
    }
  }

  getAverageFPS() {
    if (this.samples.length === 0) {
      return 0;
    }

    const total = this.samples.reduce(
      (sum, value) => sum + value,
      0
    );

    return total / this.samples.length;
  }

  getStats() {
    return {
      fps: this.fps,
      averageFPS: this.getAverageFPS(),
      minimumFPS:
        this.minimumFPS === Infinity
          ? 0
          : this.minimumFPS,
      maximumFPS: this.maximumFPS,
      frameTime: this.frameTime,
      totalFrames: this.totalFrames
    };
  }

  reset() {
    this.samples.length = 0;

    this.fps = 0;
    this.frameTime = 0;

    this.minimumFPS = Infinity;
    this.maximumFPS = 0;

    this.lastSampleTime = this.clock();

    this.frameCounter = 0;
    this.totalFrames = 0;
  }
}
