export class TouchInput {
  constructor({
    canvas,
    deadZone = 0.15,
    joystickRadius = 65
  }) {
    this.canvas = canvas;

    this.deadZone = deadZone;
    this.joystickRadius = joystickRadius;

    this.pointers = new Map();

    this.joystick = {
      active: false,
      pointerId: null,
      originX: 0,
      originY: 0,
      x: 0,
      y: 0,
      moveX: 0,
      moveY: 0
    };

    this.attackPressed = false;
    this.dodgePressed = false;

    this.attackJustPressed = false;
    this.dodgeJustPressed = false;

    this.enabled = true;
    this.destroyed = false;

    this.handlePointerDown = this.handlePointerDown.bind(this);
    this.handlePointerMove = this.handlePointerMove.bind(this);
    this.handlePointerUp = this.handlePointerUp.bind(this);
    this.handleCancel = this.handleCancel.bind(this);
    this.handleContextMenu = event => event.preventDefault();
  }

  initialize() {
    this.canvas.style.touchAction = "none";

    this.canvas.addEventListener(
      "pointerdown",
      this.handlePointerDown
    );

    this.canvas.addEventListener(
      "pointermove",
      this.handlePointerMove
    );

    this.canvas.addEventListener(
      "pointerup",
      this.handlePointerUp
    );

    this.canvas.addEventListener(
      "pointercancel",
      this.handleCancel
    );

    this.canvas.addEventListener(
      "contextmenu",
      this.handleContextMenu
    );
  }

  getCanvasPosition(event) {
    const rect = this.canvas.getBoundingClientRect();

    return {
      x: (event.clientX - rect.left) *
        (this.canvas.width / rect.width),

      y: (event.clientY - rect.top) *
        (this.canvas.height / rect.height)
    };
  }

  handlePointerDown(event) {
    if (!this.enabled || event.pointerType !== "touch") {
      return;
    }

    event.preventDefault();

    const position = this.getCanvasPosition(event);

    this.pointers.set(event.pointerId, position);

    if (
      position.x < this.canvas.width * 0.55 &&
      !this.joystick.active
    ) {
      this.startJoystick(event.pointerId, position);
    } else {
      this.handleActionArea(position);
    }

    try {
      this.canvas.setPointerCapture(event.pointerId);
    } catch {
      // Pointer capture is optional.
    }
  }

  startJoystick(pointerId, position) {
    this.joystick.active = true;
    this.joystick.pointerId = pointerId;

    this.joystick.originX = position.x;
    this.joystick.originY = position.y;

    this.joystick.x = position.x;
    this.joystick.y = position.y;

    this.joystick.moveX = 0;
    this.joystick.moveY = 0;
  }

  handleActionArea(position) {
    const relativeX = position.x / this.canvas.width;
    const relativeY = position.y / this.canvas.height;

    if (relativeY > 0.5 && relativeX > 0.65) {
      this.attackJustPressed = true;
      this.attackPressed = true;
    } else {
      this.dodgeJustPressed = true;
      this.dodgePressed = true;
    }
  }

  handlePointerMove(event) {
    if (!this.enabled || !this.pointers.has(event.pointerId)) {
      return;
    }

    const position = this.getCanvasPosition(event);

    this.pointers.set(event.pointerId, position);

    if (this.joystick.pointerId === event.pointerId) {
      this.updateJoystick(position);
    }
  }

  updateJoystick(position) {
    const joystick = this.joystick;

    const dx = position.x - joystick.originX;
    const dy = position.y - joystick.originY;

    const distance = Math.hypot(dx, dy);

    const limitedDistance = Math.min(
      distance,
      this.joystickRadius
    );

    const angle = Math.atan2(dy, dx);

    joystick.x =
      joystick.originX + Math.cos(angle) * limitedDistance;

    joystick.y =
      joystick.originY + Math.sin(angle) * limitedDistance;

    let normalized = limitedDistance / this.joystickRadius;

    if (normalized < this.deadZone) {
      joystick.moveX = 0;
      joystick.moveY = 0;
      return;
    }

    normalized =
      (normalized - this.deadZone) / (1 - this.deadZone);

    joystick.moveX = Math.cos(angle) * normalized;
    joystick.moveY = Math.sin(angle) * normalized;
  }

  handlePointerUp(event) {
    this.releasePointer(event.pointerId);
  }

  handleCancel(event) {
    this.releasePointer(event.pointerId);
  }

  releasePointer(pointerId) {
    this.pointers.delete(pointerId);

    if (this.joystick.pointerId === pointerId) {
      this.joystick.active = false;
      this.joystick.pointerId = null;

      this.joystick.moveX = 0;
      this.joystick.moveY = 0;
    }

    if (this.pointers.size === 0) {
      this.attackPressed = false;
      this.dodgePressed = false;
    }
  }

  getMovement() {
    return {
      x: this.joystick.moveX,
      y: this.joystick.moveY
    };
  }

  isAttackPressed() {
    return this.attackPressed;
  }

  isDodgePressed() {
    return this.dodgePressed;
  }

  wasAttackPressed() {
    return this.attackJustPressed;
  }

  wasDodgePressed() {
    return this.dodgeJustPressed;
  }

  endFrame() {
    this.attackJustPressed = false;
    this.dodgeJustPressed = false;
  }

  setEnabled(enabled) {
    this.enabled = Boolean(enabled);

    if (!this.enabled) {
      this.pointers.clear();

      this.joystick.active = false;
      this.joystick.pointerId = null;
      this.joystick.moveX = 0;
      this.joystick.moveY = 0;

      this.attackPressed = false;
      this.dodgePressed = false;
    }
  }

  destroy() {
    if (this.destroyed) {
      return;
    }

    this.canvas.removeEventListener(
      "pointerdown",
      this.handlePointerDown
    );

    this.canvas.removeEventListener(
      "pointermove",
      this.handlePointerMove
    );

    this.canvas.removeEventListener(
      "pointerup",
      this.handlePointerUp
    );

    this.canvas.removeEventListener(
      "pointercancel",
      this.handleCancel
    );

    this.canvas.removeEventListener(
      "contextmenu",
      this.handleContextMenu
    );

    this.pointers.clear();

    this.destroyed = true;
  }
}
