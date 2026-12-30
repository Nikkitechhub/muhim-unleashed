export class MouseInput {
  constructor({
    canvas,
    target = window
  }) {
    this.canvas = canvas;
    this.target = target;

    this.x = 0;
    this.y = 0;

    this.buttons = new Set();
    this.justPressed = new Set();
    this.justReleased = new Set();

    this.wheelDelta = 0;

    this.enabled = true;
    this.destroyed = false;

    this.handleMove = this.handleMove.bind(this);
    this.handleDown = this.handleDown.bind(this);
    this.handleUp = this.handleUp.bind(this);
    this.handleWheel = this.handleWheel.bind(this);
    this.handleContextMenu = this.handleContextMenu.bind(this);
  }

  initialize() {
    this.canvas.addEventListener(
      "pointermove",
      this.handleMove
    );

    this.canvas.addEventListener(
      "pointerdown",
      this.handleDown
    );

    this.target.addEventListener(
      "pointerup",
      this.handleUp
    );

    this.canvas.addEventListener(
      "wheel",
      this.handleWheel,
      { passive: false }
    );

    this.canvas.addEventListener(
      "contextmenu",
      this.handleContextMenu
    );
  }

  updatePosition(event) {
    const rect = this.canvas.getBoundingClientRect();

    const scaleX = this.canvas.width / rect.width;
    const scaleY = this.canvas.height / rect.height;

    this.x = (event.clientX - rect.left) * scaleX;
    this.y = (event.clientY - rect.top) * scaleY;
  }

  handleMove(event) {
    if (!this.enabled) {
      return;
    }

    this.updatePosition(event);
  }

  handleDown(event) {
    if (!this.enabled) {
      return;
    }

    this.updatePosition(event);

    const button = event.button;

    if (!this.buttons.has(button)) {
      this.justPressed.add(button);
    }

    this.buttons.add(button);

    if (this.canvas.setPointerCapture) {
      try {
        this.canvas.setPointerCapture(event.pointerId);
      } catch {
        // Pointer capture may be unavailable.
      }
    }
  }

  handleUp(event) {
    const button = event.button;

    if (this.buttons.has(button)) {
      this.justReleased.add(button);
    }

    this.buttons.delete(button);
  }

  handleWheel(event) {
    if (!this.enabled) {
      return;
    }

    event.preventDefault();

    this.wheelDelta += Math.sign(event.deltaY);
  }

  handleContextMenu(event) {
    event.preventDefault();
  }

  isDown(button = 0) {
    return this.buttons.has(button);
  }

  wasPressed(button = 0) {
    return this.justPressed.has(button);
  }

  wasReleased(button = 0) {
    return this.justReleased.has(button);
  }

  getPosition() {
    return {
      x: this.x,
      y: this.y
    };
  }

  setEnabled(enabled) {
    this.enabled = Boolean(enabled);

    if (!this.enabled) {
      this.buttons.clear();
      this.justPressed.clear();
      this.justReleased.clear();
    }
  }

  endFrame() {
    this.justPressed.clear();
    this.justReleased.clear();
    this.wheelDelta = 0;
  }

  destroy() {
    if (this.destroyed) {
      return;
    }

    this.canvas.removeEventListener(
      "pointermove",
      this.handleMove
    );

    this.canvas.removeEventListener(
      "pointerdown",
      this.handleDown
    );

    this.target.removeEventListener(
      "pointerup",
      this.handleUp
    );

    this.canvas.removeEventListener(
      "wheel",
      this.handleWheel
    );

    this.canvas.removeEventListener(
      "contextmenu",
      this.handleContextMenu
    );

    this.buttons.clear();

    this.destroyed = true;
  }
}
