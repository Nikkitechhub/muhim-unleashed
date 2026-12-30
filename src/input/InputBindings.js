export class InputBindings {
  constructor() {
    this.defaults = {
      moveUp: ["KeyW", "ArrowUp"],
      moveDown: ["KeyS", "ArrowDown"],
      moveLeft: ["KeyA", "ArrowLeft"],
      moveRight: ["KeyD", "ArrowRight"],
      attack: ["Mouse0", "Space"],
      dodge: ["ShiftLeft"],
      pause: ["Escape"],
      interact: ["KeyE"]
    };

    this.bindings = this.cloneBindings(this.defaults);
    this.load();
  }

  cloneBindings(source) {
    return Object.fromEntries(
      Object.entries(source).map(([action, keys]) => [
        action,
        [...keys]
      ])
    );
  }

  get(action) {
    return [...(this.bindings[action] ?? [])];
  }

  has(action, code) {
    return this.bindings[action]?.includes(code) ?? false;
  }

  set(action, codes) {
    if (!Array.isArray(codes)) {
      throw new TypeError("Bindings must be an array.");
    }

    this.bindings[action] = [
      ...new Set(codes.filter(code => typeof code === "string"))
    ];

    this.save();
  }

  add(action, code) {
    if (!this.bindings[action]) {
      this.bindings[action] = [];
    }

    if (!this.bindings[action].includes(code)) {
      this.bindings[action].push(code);
    }

    this.save();
  }

  remove(action, code) {
    if (!this.bindings[action]) {
      return;
    }

    this.bindings[action] =
      this.bindings[action].filter(value => value !== code);

    this.save();
  }

  getActionForCode(code) {
    for (const [action, codes] of Object.entries(this.bindings)) {
      if (codes.includes(code)) {
        return action;
      }
    }

    return null;
  }

  reset() {
    this.bindings = this.cloneBindings(this.defaults);
    this.save();
  }

  save() {
    try {
      localStorage.setItem(
        "mayhem-input-bindings",
        JSON.stringify(this.bindings)
      );

      return true;
    } catch {
      return false;
    }
  }

  load() {
    try {
      const stored = localStorage.getItem(
        "mayhem-input-bindings"
      );

      if (!stored) {
        return false;
      }

      const parsed = JSON.parse(stored);

      if (!parsed || typeof parsed !== "object") {
        return false;
      }

      for (const [action, codes] of Object.entries(parsed)) {
        if (
          Array.isArray(codes) &&
          codes.every(code => typeof code === "string")
        ) {
          this.bindings[action] = [...new Set(codes)];
        }
      }

      return true;
    } catch {
      return false;
    }
  }

  export() {
    return JSON.stringify(this.bindings, null, 2);
  }

  import(json) {
    const parsed = JSON.parse(json);

    if (!parsed || typeof parsed !== "object") {
      throw new TypeError("Invalid binding configuration.");
    }

    for (const [action, codes] of Object.entries(parsed)) {
      if (
        Array.isArray(codes) &&
        codes.every(code => typeof code === "string")
      ) {
        this.bindings[action] = [...new Set(codes)];
      }
    }

    this.save();
  }
}
