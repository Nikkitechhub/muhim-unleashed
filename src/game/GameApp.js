import ArenaWorld from "./ArenaWorld.js";
import AIController from "../ai/AIController.js";
import InputModeRouter from "../input/InputModeRouter.js";
import InputManager from "../input/InputManager.js";
import EventBus from "../core/EventBus.js";

export default class GameApp {
  constructor(canvas) {
    if (!canvas) {
      throw new Error("Game canvas is required");
    }

    this.canvas = canvas;
    this.ctx = canvas.getContext("2d");

    if (!this.ctx) {
      throw new Error("Canvas 2D context unavailable");
    }

    this.running = false;
    this.paused = false;
    this.destroyed = false;

    this.lastTime = 0;
    this.deltaTime = 0;
    this.elapsedTime = 0;
    this.frameCount = 0;
    this.fps = 0;
    this.fpsTimer = 0;

    this.controlMode = "manual";
    this.difficulty = "pro";

    this.eventBus = new EventBus();

    this.world = new ArenaWorld(canvas);

    this.inputManager = new InputManager();

    this.modeRouter = new InputModeRouter(
      this.inputManager
    );

    this.aiController = new AIController({
      difficulty: this.difficulty
    });

    this.aiController.setWorld(this.world);

    this.modeRouter.setAutoProvider(
      this.aiController
    );

    this.aiController.setEnabled(false);

    this.boundLoop = this.loop.bind(this);
    this.boundResize = this.resize.bind(this);

    this.resize();
    this.bindEvents();
  }

  // =====================================
  // INITIALIZATION
  // =====================================

  initialize() {
    if (this.destroyed) {
      throw new Error("GameApp has been destroyed");
    }

    this.eventBus.emit("game:initialized");

    return this;
  }

  bindEvents() {
    window.addEventListener(
      "resize",
      this.boundResize
    );

    window.addEventListener(
      "blur",
      () => {
        if (this.running) {
          this.eventBus.emit("game:windowBlur");
        }
      }
    );
  }

  // =====================================
  // CANVAS
  // =====================================

  resize() {
    if (!this.canvas || this.destroyed) {
      return;
    }

    const width = window.innerWidth;
    const height = window.innerHeight;

    this.canvas.width = width;
    this.canvas.height = height;

    this.canvas.style.width = `${width}px`;
    this.canvas.style.height = `${height}px`;

    this.eventBus.emit("game:resized", {
      width,
      height
    });
  }

  clearCanvas() {
    this.ctx.clearRect(
      0,
      0,
      this.canvas.width,
      this.canvas.height
    );
  }

  // =====================================
  // GAME LOOP
  // =====================================

  start() {
    if (this.destroyed || this.running) {
      return false;
    }

    this.running = true;
    this.paused = false;
    this.lastTime = performance.now();

    this.eventBus.emit("game:started");

    requestAnimationFrame(this.boundLoop);

    return true;
  }

  stop() {
    if (!this.running) {
      return false;
    }

    this.running = false;

    this.eventBus.emit("game:stopped");

    return true;
  }

  loop(timestamp) {
    if (!this.running || this.destroyed) {
      return;
    }

    let delta = (timestamp - this.lastTime) / 1000;

    this.lastTime = timestamp;

    delta = Math.min(delta, 0.05);

    this.deltaTime = delta;

    if (!this.paused) {
      this.update(delta);
      this.render();
    }

    this.updateFPS(delta);

    requestAnimationFrame(this.boundLoop);
  }

  update(delta) {
    this.elapsedTime += delta;

    this.frameCount++;

    this.updateInput(delta);

    this.updateWorld(delta);

    this.updateAI(delta);

    this.updateGameEvents(delta);
  }

  // =====================================
  // INPUT
  // =====================================

  updateInput(delta) {
    if (!this.inputManager) {
      return;
    }

    this.inputManager.update?.(delta);
  }

  getInputCommands(delta) {
    const snapshot = this.getWorldSnapshot();

    return this.modeRouter.getCommands(
      delta,
      snapshot
    );
  }

  // =====================================
  // WORLD
  // =====================================

  getWorldSnapshot() {
    if (typeof this.world.getSnapshot === "function") {
      return this.world.getSnapshot();
    }

    return {
      player: this.world.player || null,
      enemies: this.world.enemies || []
    };
  }

  updateWorld(delta) {
    const commands = this.getInputCommands(delta);

    if (commands) {
      this.applyCommands(commands);
    }

    if (typeof this.world.update === "function") {
      this.world.update(delta);
    }
  }

  applyCommands(commands) {
    if (typeof this.world.handleCommands === "function") {
      this.world.handleCommands(commands);
      return;
    }

    if (typeof this.world.applyCommands === "function") {
      this.world.applyCommands(commands);
    }
  }

  // =====================================
  // AI
  // =====================================

  updateAI(delta) {
    if (!this.aiController) {
      return;
    }

    if (this.controlMode !== "auto") {
      return;
    }

    this.aiController.update?.(
      delta,
      this.getWorldSnapshot()
    );
  }

  setControlMode(mode) {
    if (mode !== "manual" && mode !== "auto") {
      return false;
    }

    const changed = this.modeRouter.setMode(mode);

    if (!changed) {
      return false;
    }

    this.controlMode = mode;

    this.aiController.setEnabled(
      mode === "auto"
    );

    this.eventBus.emit(
      "control:modeChanged",
      {
        mode,
        difficulty: this.difficulty
      }
    );

    return true;
  }

  getControlMode() {
    return this.controlMode;
  }

  setAIDifficulty(difficulty) {
    const valid = [
      "easy",
      "pro",
      "godlike"
    ];

    if (!valid.includes(difficulty)) {
      return false;
    }

    this.aiController.setDifficulty(difficulty);

    this.difficulty = difficulty;

    this.eventBus.emit(
      "ai:difficultyChanged",
      {
        difficulty
      }
    );

    return true;
  }

  getAIDifficulty() {
    return this.difficulty;
  }

  enableAI() {
    return this.setControlMode("auto");
  }

  disableAI() {
    return this.setControlMode("manual");
  }

  // =====================================
  // GAME EVENTS
  // =====================================

  updateGameEvents(delta) {
    this.eventBus.emit("game:update", {
      delta,
      elapsedTime: this.elapsedTime,
      frame: this.frameCount
    });
  }

  on(event, callback) {
    return this.eventBus.on(event, callback);
  }

  emit(event, data = {}) {
    this.eventBus.emit(event, data);
  }

  // =====================================
  // PAUSE AND RESUME
  // =====================================

  pause() {
    if (this.paused || !this.running) {
      return false;
    }

    this.paused = true;

    this.eventBus.emit("game:paused");

    return true;
  }

  resume() {
    if (!this.paused || !this.running) {
      return false;
    }

    this.paused = false;

    this.lastTime = performance.now();

    this.eventBus.emit("game:resumed");

    return true;
  }

  togglePause() {
    if (this.paused) {
      return this.resume();
    }

    return this.pause();
  }

  isPaused() {
    return this.paused;
  }

  // =====================================
  // RESTART
  // =====================================

  restart() {
    if (this.destroyed) {
      return false;
    }

    this.paused = false;

    if (typeof this.world.restart === "function") {
      this.world.restart();
    }

    this.elapsedTime = 0;
    this.frameCount = 0;

    this.lastTime = performance.now();

    this.eventBus.emit("game:restarted");

    return true;
  }

  // =====================================
  // RENDERING
  // =====================================

  render() {
    this.clearCanvas();

    this.renderWorld();

    this.renderDebugInfo();
  }

  renderWorld() {
    if (typeof this.world.render === "function") {
      this.world.render(this.ctx);
    }

    if (typeof this.world.draw === "function") {
      this.world.draw(this.ctx);
    }
  }

  renderDebugInfo() {
    if (!this.debugEnabled) {
      return;
    }

    this.ctx.save();

    this.ctx.fillStyle = "#ffffff";

    this.ctx.font = "12px monospace";

    this.ctx.fillText(
      `FPS: ${this.fps}`,
      12,
      20
    );

    this.ctx.fillText(
      `Mode: ${this.controlMode}`,
      12,
      38
    );

    this.ctx.fillText(
      `AI: ${this.difficulty}`,
      12,
      56
    );

    this.ctx.restore();
  }

  // =====================================
  // PERFORMANCE
  // =====================================

  updateFPS(delta) {
    this.fpsTimer += delta;

    if (this.fpsTimer >= 1) {
      this.fps = Math.round(
        this.frameCount / Math.max(this.elapsedTime, 1)
      );

      this.fpsTimer = 0;

      this.eventBus.emit("game:fps", {
        fps: this.fps
      });
    }
  }

  getFPS() {
    return this.fps;
  }

  getElapsedTime() {
    return this.elapsedTime;
  }

  // =====================================
  // DEBUG
  // =====================================

  enableDebug() {
    this.debugEnabled = true;
  }

  disableDebug() {
    this.debugEnabled = false;
  }

  toggleDebug() {
    this.debugEnabled = !this.debugEnabled;

    return this.debugEnabled;
  }

  getDebugInfo() {
    return {
      running: this.running,
      paused: this.paused,
      fps: this.fps,
      frameCount: this.frameCount,
      elapsedTime: this.elapsedTime,
      controlMode: this.controlMode,
      difficulty: this.difficulty
    };
  }

  // =====================================
  // CLEANUP
  // =====================================

  destroy() {
    if (this.destroyed) {
      return;
    }

    this.stop();

    window.removeEventListener(
      "resize",
      this.boundResize
    );

    this.inputManager.destroy?.();

    this.world.destroy?.();

    this.destroyed = true;

    this.eventBus.emit("game:destroyed");
  }
}
