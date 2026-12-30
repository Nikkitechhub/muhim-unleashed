import { EventBus } from "../core/EventBus.js";
import { GameStateMachine } from "../core/GameStateMachine.js";
import { GameLoop } from "../core/GameLoop.js";
import { PerformanceMonitor } from "../core/PerformanceMonitor.js";

import { ArenaWorld } from "./ArenaWorld.js";
import { InputManager } from "../input/InputManager.js";
import { InputModeRouter } from "../input/InputModeRouter.js";

export class GameApp {
  constructor({ canvas, document, window }) {
    this.canvas = canvas;
    this.document = document;
    this.window = window;

    this.context = canvas.getContext("2d", {
      alpha: false
    });

    if (!this.context) {
      throw new Error("Canvas 2D rendering is unavailable.");
    }

    this.events = new EventBus();

    this.state = new GameStateMachine("boot");

    this.performance = new PerformanceMonitor();

    this.world = new ArenaWorld({
      canvas,
      context: this.context,
      events: this.events
    });

    this.input = new InputManager({
      canvas,
      document,
      window
    });

    this.modeRouter = new InputModeRouter({
      manualProvider: this.input
    });

    this.loop = new GameLoop({
      update: delta => this.update(delta),
      render: interpolation => this.render(interpolation)
    });

    this.initialized = false;
    this.started = false;
    this.destroyed = false;

    this.bindInterface();
  }

  initialize() {
    if (this.initialized) {
      return;
    }

    this.world.initialize();
    this.input.initialize();

    this.state.transition("menu");

    this.initialized = true;

    this.updateHUD();
    this.render(0);
  }

  bindInterface() {
    this.onClick("startGameBtn", () => {
      this.start();
    });

    this.onClick("resumeGameBtn", () => {
      this.resume();
    });

    this.onClick("pauseGameBtn", () => {
      this.pause();
    });

    this.onClick("restartGameBtn", () => {
      this.restart();
    });

    this.onClick("manualModeBtn", () => {
      this.setMode("manual");
    });

    this.onClick("autoModeBtn", () => {
      this.setMode("auto");
    });

    const difficulty = this.document.getElementById(
      "difficultySelect"
    );

    difficulty.addEventListener("change", () => {
      this.world.setDifficulty(difficulty.value);
      this.updateHUD();
    });

    this.events.on("score-changed", () => this.updateHUD());
    this.events.on("health-changed", () => this.updateHUD());
    this.events.on("wave-changed", () => this.updateHUD());
    this.events.on("elimination", () => this.updateHUD());
  }

  onClick(id, callback) {
    const element = this.document.getElementById(id);

    element.addEventListener("click", callback);
  }

  start() {
    if (!this.initialized || this.destroyed) {
      return;
    }

    if (this.state.current === "game-over") {
      this.world.reset();
      this.state.transition("playing");
    } else if (this.state.current === "menu") {
      this.world.reset();
      this.state.transition("playing");
    } else if (this.state.current === "paused") {
      this.resume();
      return;
    }

    this.started = true;

    this.hide("gameOverlay");
    this.hide("pauseOverlay");

    this.loop.start();

    this.updateHUD();
  }

  pause() {
    if (this.state.current !== "playing") {
      return;
    }

    this.state.transition("paused");

    this.loop.stop();

    this.show("pauseOverlay");

    this.updateHUD();
    this.render(0);
  }

  resume() {
    if (this.state.current !== "paused") {
      return;
    }

    this.state.transition("playing");

    this.hide("pauseOverlay");

    this.loop.start();

    this.updateHUD();
  }

  restart() {
    if (!this.initialized) {
      return;
    }

    this.loop.stop();

    this.world.reset();

    if (this.state.current !== "playing") {
      this.state.transition("playing");
    }

    this.started = true;

    this.hide("gameOverlay");
    this.hide("pauseOverlay");

    this.loop.start();

    this.updateHUD();
    this.render(0);
  }

  setMode(mode) {
    if (mode !== "manual" && mode !== "auto") {
      return;
    }

    this.modeRouter.setMode(mode);
    this.world.setMode(mode);

    const manualButton = this.document.getElementById(
      "manualModeBtn"
    );

    const autoButton = this.document.getElementById(
      "autoModeBtn"
    );

    manualButton.classList.toggle(
      "active",
      mode === "manual"
    );

    autoButton.classList.toggle(
      "active",
      mode === "auto"
    );

    this.document.getElementById("modeDescription").textContent =
      mode === "manual"
        ? "Manual control enabled. You control the player."
        : "AI Autopilot enabled. The controller manages the player.";

    this.updateHUD();
  }

  update(delta) {
    if (this.state.current !== "playing") {
      return;
    }

    const commands = this.modeRouter.getCommands(
      delta,
      this.world.getSnapshot()
    );

    this.world.update(delta, commands);

    this.performance.update(delta);

    if (this.world.isGameOver()) {
      this.handleGameOver();
    }

    this.updateHUD();
  }

  render(interpolation) {
    this.world.render(interpolation);

    const fps = Math.round(this.performance.fps);

    this.document.getElementById("fpsValue").textContent =
      String(fps);
  }

  handleGameOver() {
    if (this.state.current !== "playing") {
      return;
    }

    this.state.transition("game-over");

    this.loop.stop();

    const overlay = this.document.getElementById("gameOverlay");

    overlay.innerHTML = `
      <div class="overlay-content">
        <div class="overlay-kicker">SESSION COMPLETE</div>
        <h2>GAME OVER</h2>
        <p>Your arena session has ended.</p>
        <button id="startGameBtn" class="primary-button" type="button">
          PLAY AGAIN
        </button>
      </div>
    `;

    overlay.classList.remove("hidden");

    this.onClick("startGameBtn", () => {
      this.restart();
    });
  }

  updateHUD() {
    const stats = this.world.getStats();

    this.setText("healthValue", Math.ceil(stats.health));
    this.setText("scoreValue", stats.score);
    this.setText("eliminationValue", stats.eliminations);
    this.setText("waveValue", stats.wave);

    this.setText(
      "modeValue",
      this.modeRouter.mode.toUpperCase()
    );

    this.setText(
      "gameStatus",
      this.state.current.toUpperCase()
    );

    this.setText(
      "aiStatus",
      this.modeRouter.mode === "auto" ? "ACTIVE" : "INACTIVE"
    );

    const healthBar = this.document.getElementById("healthBar");

    healthBar.style.width = `${Math.max(
      0,
      Math.min(100, stats.health)
    )}%`;
  }

  setText(id, value) {
    const element = this.document.getElementById(id);

    if (element) {
      element.textContent = String(value);
    }
  }

  show(id) {
    this.document.getElementById(id).classList.remove("hidden");
  }

  hide(id) {
    this.document.getElementById(id).classList.add("hidden");
  }

  destroy() {
    if (this.destroyed) {
      return;
    }

    this.loop.stop();
    this.input.destroy();
    this.world.destroy();

    this.destroyed = true;
    this.initialized = false;
  }
}

import AIController from "../ai/AIController.js";
