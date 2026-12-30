import { InputBindings } from "./InputBindings.js";
import { KeyboardInput } from "./KeyboardInput.js";
import { MouseInput } from "./MouseInput.js";
import { TouchInput } from "./TouchInput.js";
import { GamepadInput } from "./GamepadInput.js";

export class InputManager {
  constructor({
    canvas,
    document = window.document,
    window: browserWindow = window
  }) {
    this.canvas = canvas;
    this.document = document;
    this.window = browserWindow;

    this.bindings = new InputBindings();

    this.keyboard = new KeyboardInput({
      target: browserWindow,
      bindings: this.bindings
    });

    this.mouse = new MouseInput({
      canvas,
      target: browserWindow
    });

    this.touch = new TouchInput({
      canvas
    });

    this.gamepad = new GamepadInput();

    this.enabled = true;
    this.initialized = false;

    this.lastCommands = this.emptyCommands();

    this.handleWindowBlur = () => {
      this.clear();
    };
  }

  emptyCommands() {
    return {
      moveX: 0,
      moveY: 0,
      aimX: this.canvas.width / 2,
      aimY: this.canvas.height / 2,
      attack: false,
      dodge: false,
      pause: false,
      interact: false
    };
  }

  initialize() {
    if (this.initialized) {
      return;
    }

    this.keyboard.initialize();
    this.mouse.initialize();
    this.touch.initialize();
    this.gamepad.initialize();

    this.window.addEventListener(
      "blur",
      this.handleWindowBlur
    );

    this.initialized = true;
  }

  getCommands() {
    if (!this.enabled) {
      return this.emptyCommands();
    }

    const keyboardMovement = this.keyboard.getMovement();
    const touchMovement = this.touch.getMovement();

    const gamepadState = this.gamepad.update();

    const movement = this.resolveMovement(
      keyboardMovement,
      touchMovement,
      gamepadState
    );

    const mousePosition = this.mouse.getPosition();

    let aimX = mousePosition.x;
    let aimY = mousePosition.y;

    if (
      gamepadState.aimX !== 0 ||
      gamepadState.aimY !== 0
    ) {
      const centerX = this.canvas.width / 2;
      const centerY = this.canvas.height / 2;

      aimX = centerX + gamepadState.aimX * 200;
      aimY = centerY + gamepadState.aimY * 200;
    }

    const commands = {
      moveX: movement.x,
      moveY: movement.y,

      aimX,
      aimY,

      attack:
        this.keyboard.isActionDown("attack") ||
        this.mouse.isDown(0) ||
        this.touch.isAttackPressed() ||
        gamepadState.attack,

      dodge:
        this.keyboard.isActionDown("dodge") ||
        this.touch.isDodgePressed() ||
        gamepadState.dodge,

      pause:
        this.keyboard.wasActionPressed("pause") ||
        gamepadState.pause,

      interact:
        this.keyboard.isActionDown("interact")
    };

    this.lastCommands = commands;

    this.keyboard.endFrame();
    this.mouse.endFrame();
    this.touch.endFrame();

    return {
      ...commands
    };
  }

  resolveMovement(keyboard, touch, gamepad) {
    const sources = [
      keyboard,
      touch,
      {
        x: gamepad.moveX,
        y: gamepad.moveY
      }
    ];

    let result = {
      x: 0,
      y: 0
    };

    for (const source of sources) {
      if (Math.hypot(source.x, source.y) > 0) {
        result = {
          x: source.x,
          y: source.y
        };
      }
    }

    const magnitude = Math.hypot(
      result.x,
      result.y
    );

    if (magnitude > 1) {
      result.x /= magnitude;
      result.y /= magnitude;
    }

    return result;
  }

  setEnabled(enabled) {
    this.enabled = Boolean(enabled);

    this.keyboard.setEnabled(enabled);
    this.mouse.setEnabled(enabled);
    this.touch.setEnabled(enabled);
    this.gamepad.setEnabled(enabled);

    if (!enabled) {
      this.lastCommands = this.emptyCommands();
    }
  }

  clear() {
    this.keyboard.clear();

    this.mouse.buttons.clear();
    this.mouse.justPressed.clear();
    this.mouse.justReleased.clear();

    this.touch.setEnabled(false);
    this.touch.setEnabled(this.enabled);

    this.gamepad.clear();

    this.lastCommands = this.emptyCommands();
  }

  getBindings() {
    return this.bindings;
  }

  destroy() {
    if (!this.initialized) {
      return;
    }

    this.keyboard.destroy();
    this.mouse.destroy();
    this.touch.destroy();
    this.gamepad.destroy();

    this.window.removeEventListener(
      "blur",
      this.handleWindowBlur
    );

    this.initialized = false;
    this.enabled = false;
  }
}
