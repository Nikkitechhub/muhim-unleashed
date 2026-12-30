import "../styles/main.css";

import { GameApp } from "./game/GameApp.js";

const canvas = document.getElementById("gameCanvas");

const requiredElements = [
  "gameOverlay",
  "startGameBtn",
  "pauseOverlay",
  "resumeGameBtn",
  "manualModeBtn",
  "autoModeBtn",
  "difficultySelect",
  "modeDescription",
  "aiStatus",
  "healthValue",
  "healthBar",
  "scoreValue",
  "eliminationValue",
  "waveValue",
  "fpsValue",
  "gameStatus",
  "systemStatus",
  "modeValue",
  "pauseGameBtn",
  "restartGameBtn"
];

function validateInterface() {
  if (!(canvas instanceof HTMLCanvasElement)) {
    throw new Error("Game canvas was not found.");
  }

  const missing = requiredElements.filter(
    id => !document.getElementById(id)
  );

  if (missing.length > 0) {
    throw new Error(
      `Missing interface elements: ${missing.join(", ")}`
    );
  }
}

function showFatalError(error) {
  console.error("[Mayhem Unleashed]", error);

  const status = document.getElementById("systemStatus");

  if (status) {
    status.textContent = "SYSTEM ERROR";
    status.classList.add("error");
  }

  const overlay = document.getElementById("gameOverlay");

  if (overlay) {
    overlay.classList.remove("hidden");
    overlay.innerHTML = `
      <div class="overlay-content">
        <div class="overlay-kicker">INITIALIZATION FAILED</div>
        <h2>GAME ERROR</h2>
        <p>The game could not initialize. Check the browser console.</p>
      </div>
    `;
  }
}

function initializeGame() {
  try {
    validateInterface();

    const app = new GameApp({
      canvas,
      document,
      window
    });

    app.initialize();

    window.mayhemGame = app;

    document.getElementById("systemStatus").textContent =
      "SYSTEM ONLINE";

    return app;
  } catch (error) {
    showFatalError(error);
    return null;
  }
}

if (document.readyState === "loading") {
  document.addEventListener(
    "DOMContentLoaded",
    initializeGame,
    { once: true }
  );
} else {
  initializeGame();
}
