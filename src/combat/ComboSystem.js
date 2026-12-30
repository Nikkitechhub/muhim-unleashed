export default class ComboSystem {
  constructor(config = {}) {
    this.maxCombo = config.maxCombo ?? 10;
    this.comboWindow = config.comboWindow ?? 1;

    this.combo = 0;
    this.lastActionTime = 0;
    this.multiplier = 1;
  }

  update(delta) {
    if (this.combo <= 0) return;

    this.lastActionTime -= delta;

    if (this.lastActionTime <= 0) {
      this.reset();
    }
  }

  registerHit() {
    this.combo = Math.min(
      this.combo + 1,
      this.maxCombo
    );

    this.lastActionTime = this.comboWindow;

    this.multiplier = 1 + this.combo * 0.1;

    return {
      combo: this.combo,
      multiplier: this.multiplier
    };
  }

  getCombo() {
    return this.combo;
  }

  getMultiplier() {
    return this.multiplier;
  }

  reset() {
    this.combo = 0;
    this.multiplier = 1;
    this.lastActionTime = 0;
  }
}
