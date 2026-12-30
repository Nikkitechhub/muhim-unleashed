export default class HealthComponent {
  constructor(maxHealth = 100) {
    this.maxHealth = maxHealth;
    this.currentHealth = maxHealth;

    this.alive = true;
    this.invulnerable = false;

    this.regeneration = 0;
    this.regenerationDelay = 0;
    this.regenerationTimer = 0;
  }

  takeDamage(amount) {
    if (!this.alive || this.invulnerable) {
      return false;
    }

    const damage = Math.max(
      0,
      Number(amount) || 0
    );

    this.currentHealth = Math.max(
      0,
      this.currentHealth - damage
    );

    this.regenerationTimer = 0;

    if (this.currentHealth <= 0) {
      this.alive = false;
    }

    return true;
  }

  heal(amount) {
    if (!this.alive) return false;

    const healing = Math.max(
      0,
      Number(amount) || 0
    );

    this.currentHealth = Math.min(
      this.maxHealth,
      this.currentHealth + healing
    );

    return true;
  }

  update(delta) {
    if (!this.alive || this.regeneration <= 0) {
      return;
    }

    this.regenerationTimer += delta;

    if (
      this.regenerationTimer >=
      this.regenerationDelay
    ) {
      this.heal(this.regeneration * delta);
    }
  }

  setInvulnerable(value) {
    this.invulnerable = Boolean(value);
  }

  setRegeneration(amount, delay = 0) {
    this.regeneration = Math.max(0, amount);
    this.regenerationDelay = Math.max(0, delay);
  }

  getPercentage() {
    return this.currentHealth / this.maxHealth;
  }

  isAlive() {
    return this.alive;
  }

  reset() {
    this.currentHealth = this.maxHealth;
    this.alive = true;
    this.invulnerable = false;
    this.regenerationTimer = 0;
  }
}
