export class InputModeRouter {
  constructor({
    manualProvider,
    autoProvider = null
  }) {
    this.manualProvider = manualProvider;
    this.autoProvider = autoProvider;

    this.mode = "manual";

    this.lastCommands = this.emptyCommands();

    this.enabled = true;
    this.switchCount = 0;
  }

  emptyCommands() {
    return {
      moveX: 0,
      moveY: 0,
      aimX: 480,
      aimY: 270,
      attack: false,
      dodge: false,
      pause: false,
      interact: false
    };
  }

  setMode(mode) {
    if (mode !== "manual" && mode !== "auto") {
      throw new Error(`Unsupported input mode: ${mode}`);
    }

    if (mode === this.mode) {
      return false;
    }

    this.mode = mode;
    this.switchCount++;

    this.lastCommands = this.emptyCommands();

    return true;
  }

  setManualProvider(provider) {
    this.manualProvider = provider;
  }

  setAutoProvider(provider) {
    this.autoProvider = provider;
  }

  setEnabled(enabled) {
    this.enabled = Boolean(enabled);
  }

  getActiveProvider() {
    return this.mode === "manual"
      ? this.manualProvider
      : this.autoProvider;
  }

  getCommands(delta, worldSnapshot) {
    if (!this.enabled) {
      return this.emptyCommands();
    }

    const provider = this.getActiveProvider();

    if (!provider) {
      return this.emptyCommands();
    }

    let commands;

    if (typeof provider.getCommands === "function") {
      commands = provider.getCommands(
        delta,
        worldSnapshot
      );
    } else if (typeof provider.update === "function") {
      commands = provider.update(
        delta,
        worldSnapshot
      );
    } else {
      return this.emptyCommands();
    }

    if (!commands || typeof commands !== "object") {
      return this.emptyCommands();
    }

    const result = {
      ...this.emptyCommands(),
      ...commands
    };

    result.moveX = Number(result.moveX) || 0;
    result.moveY = Number(result.moveY) || 0;

    const magnitude = Math.hypot(
      result.moveX,
      result.moveY
    );

    if (magnitude > 1) {
      result.moveX /= magnitude;
      result.moveY /= magnitude;
    }

    result.attack = Boolean(result.attack);
    result.dodge = Boolean(result.dodge);
    result.pause = Boolean(result.pause);
    result.interact = Boolean(result.interact);

    this.lastCommands = result;

    return {
      ...result
    };
  }

  getSnapshot() {
    return {
      mode: this.mode,
      enabled: this.enabled,
      switchCount: this.switchCount,
      lastCommands: {
        ...this.lastCommands
      }
    };
  }

  reset() {
    this.mode = "manual";
    this.enabled = true;
    this.switchCount = 0;
    this.lastCommands = this.emptyCommands();
  }
}
