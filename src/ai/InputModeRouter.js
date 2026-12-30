
export class InputModeRouter {
  constructor(manualProvider, autoProvider = null) {
    this.manualProvider = manualProvider;
    this.autoProvider = autoProvider;

    this.mode = "manual";
    this.lastCommands = this.createEmptyCommands();
  }

  createEmptyCommands() {
    return {
      moveX: 0,
      moveY: 0,
      attack: false,
      dodge: false,
      parry: false,
      pause: false,
      interact: false
    };
  }

  setAutoProvider(provider) {
    this.autoProvider = provider ?? null;

    if (this.autoProvider?.setEnabled) {
      this.autoProvider.setEnabled(this.mode === "auto");
    }

    return this.autoProvider;
  }

  setManualProvider(provider) {
    this.manualProvider = provider ?? null;
  }

  setMode(mode) {
    if (mode !== "manual" && mode !== "auto") {
      throw new Error(`Invalid input mode: ${mode}`);
    }

    if (mode === "auto" && !this.autoProvider) {
      return false;
    }

    if (this.mode === mode) return true;

    this.mode = mode;

    this.autoProvider?.setEnabled?.(mode === "auto");

    this.lastCommands = this.createEmptyCommands();

    return true;
  }

  toggleMode() {
    return this.setMode(
      this.mode === "manual" ? "auto" : "manual"
    );
  }

  getMode() {
    return this.mode;
  }

  normalizeCommands(commands) {
    const result = this.createEmptyCommands();

    if (!commands || typeof commands !== "object") {
      return result;
    }

    result.moveX = Number.isFinite(commands.moveX)
      ? Math.max(-1, Math.min(1, commands.moveX))
      : 0;

    result.moveY = Number.isFinite(commands.moveY)
      ? Math.max(-1, Math.min(1, commands.moveY))
      : 0;

    result.attack = Boolean(commands.attack);
    result.dodge = Boolean(commands.dodge);
    result.parry = Boolean(commands.parry);
    result.pause = Boolean(commands.pause);
    result.interact = Boolean(commands.interact);

    return result;
  }

  getCommands(delta, snapshot = null) {
    let commands = null;

    if (this.mode === "auto") {
      if (this.autoProvider?.getCommands) {
        commands = this.autoProvider.getCommands(
          delta,
          snapshot
        );
      } else if (this.autoProvider?.update) {
        commands = this.autoProvider.update(
          delta,
          snapshot
        );
      }
    } else if (this.manualProvider?.getCommands) {
      commands = this.manualProvider.getCommands();
    }

    this.lastCommands = this.normalizeCommands(commands);

    return { ...this.lastCommands };
  }

  reset() {
    this.autoProvider?.reset?.();
    this.lastCommands = this.createEmptyCommands();
    this.mode = "manual";
    this.autoProvider?.setEnabled?.(false);
  }
}

export default InputModeRouter;
