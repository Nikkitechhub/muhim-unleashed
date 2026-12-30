export class KeyboardInput {
  constructor({
    target = window,
    bindings
  } = {}) {
    this.target = target;
    this.bindings = bindings;

    this.pressed = new Set();
    this.justPressed = new Set();
    this.justReleased = new Set();

    this.enabled = true;
    this.destroyed = false;

    this.handleKeyDown = this.handleKeyDown.bind(this);
    this.handleKeyUp = this.handleKeyUp.bind(this);
    this.handleBlur = this.handleBlur.bind(this);
  }

  initialize() {
    this.target.addEventListener(
      "keydown",
      this.handleKeyDown
    );

    this.target.addEventListener(
      "keyup",
      this.handleKeyUp
    );

    this.target.addEventListener(
      "blur",
      this.handleBlur
    );
  }

  handleKeyDown(event) {
    if (!this.enabled) {
      return;
    }

    const code = event.code;

    if (!this.pressed.has(code)) {
      this.justPressed.add(code);
    }

    this.pressed.add(code);

    if (
      this.isGameControl(code) &&
      !this.isTextInput(event.target)
    ) {
      event.preventDefault();
    }
  }

  handleKeyUp(event) {
    const code = event.code;

    if (this.pressed.has(code)) {
      this.justReleased.add(code);
    }

    this.pressed.delete(code);
  }

  handleBlur() {
    this.clear();
  }

  isTextInput(target) {
    if (!target || !target.tagName) {
      return false;
    }

    return [
      "INPUT",
      "TEXTAREA",
      "SELECT"
    ].includes(target.tagName) ||
      target.isContentEditable;
  }

  isGameControl(code) {
    if (!this.bindings) {
      return false;
    }

    return Object.values(this.bindings.bindings).some(
      codes => codes.includes(code)
    );
  }

  isDown(code) {
    return this.pressed.has(code);
  }

  wasPressed(code) {
    return this.justPressed.has(code);
  }

  wasReleased(code) {
    return this.justReleased.has(code);
  }

  isActionDown(action) {
    if (!this.bindings) {
      return false;
    }

    return this.bindings.get(action).some(
      code => this.isDown(code)
    );
  }

  wasActionPressed(action) {
    if (!this.bindings) {
      return false;
    }

    return this.bindings.get(action).some(
      code => this.wasPressed(code)
    );
  }

  getMovement() {
    const left = this.isActionDown("moveLeft");
    const right = this.isActionDown("moveRight");
    const up = this.isActionDown("moveUp");
    const down = this.isActionDown("moveDown");

    return {
      x: Number(right) - Number(left),
      y: Number(down) - Number(up)
    };
  }

  setEnabled(enabled) {
    this.enabled = Boolean(enabled);

    if (!this.enabled) {
      this.clear();
    }
  }

  clear() {
    this.pressed.clear();
    this.justPressed.clear();
    this.justReleased.clear();
  }

  endFrame() {
    this.justPressed.clear();
    this.justReleased.clear();
  }

  destroy() {
    if (this.destroyed) {
      return;
    }

    this.target.removeEventListener(
      "keydown",
      this.handleKeyDown
    );

    this.target.removeEventListener(
      "keyup",
      this.handleKeyUp
    );

    this.target.removeEventListener(
      "blur",
      this.handleBlur
    );

    this.clear();

    this.destroyed = true;
  }
}
