export class GameStateMachine {
  constructor(initialState = "boot") {
    this.current = initialState;
    this.previous = null;

    this.transitions = {
      boot: ["menu"],
      menu: ["playing"],
      playing: ["paused", "wave-complete", "game-over", "menu"],
      paused: ["playing", "menu"],
      "wave-complete": ["playing", "game-over", "menu"],
      "game-over": ["menu", "playing"]
    };

    this.history = [
      {
        state: initialState,
        timestamp: Date.now()
      }
    ];

    this.maxHistory = 50;
    this.listeners = new Set();
  }

  canTransition(nextState) {
    const allowed = this.transitions[this.current];

    return Boolean(allowed?.includes(nextState));
  }

  transition(nextState) {
    if (!this.canTransition(nextState)) {
      throw new Error(
        `Invalid game transition: ${this.current} -> ${nextState}`
      );
    }

    const previous = this.current;

    this.previous = previous;
    this.current = nextState;

    this.history.push({
      state: nextState,
      previous,
      timestamp: Date.now()
    });

    if (this.history.length > this.maxHistory) {
      this.history.shift();
    }

    for (const listener of [...this.listeners]) {
      listener({
        previous,
        current: nextState,
        timestamp: Date.now()
      });
    }

    return nextState;
  }

  is(state) {
    return this.current === state;
  }

  subscribe(callback) {
    if (typeof callback !== "function") {
      throw new TypeError("State listener must be a function.");
    }

    this.listeners.add(callback);

    return () => {
      this.listeners.delete(callback);
    };
  }

  getHistory() {
    return this.history.map(entry => ({ ...entry }));
  }

  reset(initialState = "boot") {
    this.current = initialState;
    this.previous = null;

    this.history = [
      {
        state: initialState,
        timestamp: Date.now()
      }
    ];

    for (const listener of [...this.listeners]) {
      listener({
        previous: null,
        current: initialState,
        timestamp: Date.now()
      });
    }
  }
}
