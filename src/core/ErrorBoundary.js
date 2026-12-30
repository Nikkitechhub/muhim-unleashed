export class ErrorBoundary {
  constructor({
    onError = null,
    maxErrors = 50
  } = {}) {
    this.onError = onError;
    this.maxErrors = maxErrors;

    this.errors = [];
    this.errorCount = 0;
    this.destroyed = false;
  }

  run(callback, fallback = undefined) {
    if (this.destroyed) {
      return fallback;
    }

    try {
      return callback();
    } catch (error) {
      this.capture(error);

      return fallback;
    }
  }

  async runAsync(callback, fallback = undefined) {
    if (this.destroyed) {
      return fallback;
    }

    try {
      return await callback();
    } catch (error) {
      this.capture(error);

      return fallback;
    }
  }

  capture(error, context = "application") {
    const record = {
      message: error?.message ?? String(error),
      name: error?.name ?? "Error",
      context,
      timestamp: Date.now()
    };

    this.errorCount++;

    this.errors.push(record);

    if (this.errors.length > this.maxErrors) {
      this.errors.shift();
    }

    if (typeof this.onError === "function") {
      this.onError(record);
    }

    return record;
  }

  getErrors() {
    return this.errors.map(error => ({ ...error }));
  }

  clear() {
    this.errors.length = 0;
    this.errorCount = 0;
  }

  destroy() {
    this.clear();
    this.onError = null;
    this.destroyed = true;
  }
}
