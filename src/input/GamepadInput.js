export class GamepadInput {
  constructor({
    deadZone = 0.18,
    attackButton = 0,
    dodgeButton = 1,
    pauseButton = 9
  } = {}) {
    this.deadZone = deadZone;

    this.attackButton = attackButton;
    this.dodgeButton = dodgeButton;
    this.pauseButton = pauseButton;

    this.gamepadIndex = null;
    this.connected = false;
    this.enabled = true;

    this.previousButtons = new Map();

    this.state = {
      moveX: 0,
      moveY: 0,
      aimX: 0,
      aimY: 0,
      attack: false,
      dodge: false,
      pause: false
    };

    this.justPressed = {
      attack: false,
      dodge: false,
      pause: false
    };

    this.handleConnected = this.handleConnected.bind(this);
    this.handleDisconnected = this.handleDisconnected.bind(this);
  }

  initialize() {
    window.addEventListener(
      "gamepadconnected",
      this.handleConnected
    );

    window.addEventListener(
      "gamepaddisconnected",
      this.handleDisconnected
    );

    this.detectGamepad();
  }

  handleConnected(event) {
    this.gamepadIndex = event.gamepad.index;
    this.connected = true;
  }

  handleDisconnected(event) {
    if (event.gamepad.index === this.gamepadIndex) {
      this.gamepadIndex = null;
      this.connected = false;
      this.clear();
    }
  }

  detectGamepad() {
    if (!navigator.getGamepads) {
      return null;
    }

    const gamepads = navigator.getGamepads();

    for (const gamepad of gamepads) {
      if (gamepad && gamepad.connected) {
        this.gamepadIndex = gamepad.index;
        this.connected = true;
        return gamepad;
      }
    }

    return null;
  }

  applyDeadZone(value) {
    if (Math.abs(value) < this.deadZone) {
      return 0;
    }

    const sign = Math.sign(value);

    return sign *
      ((Math.abs(value) - this.deadZone) / (1 - this.deadZone));
  }

  buttonDown(gamepad, index) {
    return Boolean(gamepad.buttons[index]?.pressed);
  }

  buttonJustPressed(gamepad, index) {
    const current = this.buttonDown(gamepad, index);
    const previous = this.previousButtons.get(index) ?? false;

    return current && !previous;
  }

  update() {
    this.justPressed.attack = false;
    this.justPressed.dodge = false;
    this.justPressed.pause = false;

    if (!this.enabled || !navigator.getGamepads) {
      this.clear();
      return this.getState();
    }

    let gamepad = null;

    if (this.gamepadIndex !== null) {
      gamepad = navigator.getGamepads()[this.gamepadIndex];
    }

    if (!gamepad || !gamepad.connected) {
      gamepad = this.detectGamepad();
    }

    if (!gamepad) {
      this.clear();
      return this.getState();
    }

    this.connected = true;

    const moveX = this.applyDeadZone(
      gamepad.axes[0] ?? 0
    );

    const moveY = this.applyDeadZone(
      gamepad.axes[1] ?? 0
    );

    const aimX = this.applyDeadZone(
      gamepad.axes[2] ?? 0
    );

    const aimY = this.applyDeadZone(
      gamepad.axes[3] ?? 0
    );

    this.state.moveX = moveX;
    this.state.moveY = moveY;

    this.state.aimX = aimX;
    this.state.aimY = aimY;

    this.state.attack = this.buttonDown(
      gamepad,
      this.attackButton
    );

    this.state.dodge = this.buttonDown(
      gamepad,
      this.dodgeButton
    );

    this.state.pause = this.buttonDown(
      gamepad,
      this.pauseButton
    );

    this.justPressed.attack = this.buttonJustPressed(
      gamepad,
      this.attackButton
    );

    this.justPressed.dodge = this.buttonJustPressed(
      gamepad,
      this.dodgeButton
    );

    this.justPressed.pause = this.buttonJustPressed(
      gamepad,
      this.pauseButton
    );

    for (const index of [
      this.attackButton,
      this.dodgeButton,
      this.pauseButton
    ]) {
      this.previousButtons.set(
        index,
        this.buttonDown(gamepad, index)
      );
    }

    return this.getState();
  }

  getState() {
    return {
      ...this.state
    };
  }

  wasPressed(action) {
    return Boolean(this.justPressed[action]);
  }

  setEnabled(enabled) {
    this.enabled = Boolean(enabled);

    if (!this.enabled) {
      this.clear();
    }
  }

  clear() {
    this.state = {
      moveX: 0,
      moveY: 0,
      aimX: 0,
      aimY: 0,
      attack: false,
      dodge: false,
      pause: false
    };

    this.justPressed = {
      attack: false,
      dodge: false,
      pause: false
    };

    this.previousButtons.clear();
  }

  destroy() {
    window.removeEventListener(
      "gamepadconnected",
      this.handleConnected
    );

    window.removeEventListener(
      "gamepaddisconnected",
      this.handleDisconnected
    );

    this.clear();

    this.connected = false;
    this.gamepadIndex = null;
  }
}
