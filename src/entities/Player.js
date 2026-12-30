import Entity from "./Entity.js";
import HealthComponent from "./HealthComponent.js";

export default class Player extends Entity {
  constructor(options = {}) {
    super({
      ...options,
      type: "player",
      color: options.color ?? "#38bdf8",
      width: options.width ?? 38,
      height: options.height ?? 38
    });

    this.healthComponent = new HealthComponent(
      options.maxHealth ?? 100
    );

    this.maxEnergy = options.maxEnergy ?? 100;
    this.energy = this.maxEnergy;

    this.energyRegeneration = 12;

    this.score = 0;
    this.kills = 0;

    this.combo = 0;
    this.lastAttackTime = 0;

    this.invulnerabilityTimer = 0;
    this.invulnerabilityDuration = 0.5;

    this.dashCooldown = 0;
    this.dashDuration = 0;

    this.facing = 0;
  }

  update(delta) {
    if (!this.active) return;

    super.update(delta);

    this.healthComponent.update(delta);

    this.energy = Math.min(
      this.maxEnergy,
      this.energy + this.energyRegeneration * delta
    );

    this.invulnerabilityTimer = Math.max(
      0,
      this.invulnerabilityTimer - delta
    );

    this.dashCooldown = Math.max(
      0,
      this.dashCooldown - delta
    );

    this.dashDuration = Math.max(
      0,
      this.dashDuration - delta
    );
  }

  takeDamage(amount) {
    if (this.invulnerabilityTimer > 0) {
      return false;
    }

    const result = this.healthComponent.takeDamage(amount);

    if (result) {
      this.invulnerabilityTimer =
        this.invulnerabilityDuration;
    }

    return result;
  }

  heal(amount) {
    return this.healthComponent.heal(amount);
  }

  spendEnergy(amount) {
    if (this.energy < amount) {
      return false;
    }

    this.energy -= amount;

    return true;
  }

  dash(direction) {
    if (this.dashCooldown > 0) {
      return false;
    }

    if (!this.spendEnergy(20)) {
      return false;
    }

    this.velocity.set(
      direction.x * 450,
      direction.y * 450
    );

    this.dashDuration = 0.18;
    this.dashCooldown = 1;

    return true;
  }

  addScore(amount) {
    this.score += Math.max(0, amount);
  }

  registerKill() {
    this.kills++;
    this.addScore(100);
  }

  getHealth() {
    return this.healthComponent.currentHealth;
  }

  isAlive() {
    return this.healthComponent.isAlive();
  }

  reset() {
    this.healthComponent.reset();

    this.energy = this.maxEnergy;
    this.score = 0;
    this.kills = 0;

    this.combo = 0;
    this.velocity.set(0, 0);

    this.invulnerabilityTimer = 0;
    this.dashCooldown = 0;
    this.dashDuration = 0;

    this.active = true;
    this.destroyed = false;
  }

  render(ctx) {
    if (!this.visible) return;

    super.render(ctx);

    const healthWidth = 44;
    const healthHeight = 5;

    ctx.fillStyle = "#333333";

    ctx.fillRect(
      this.position.x - healthWidth / 2,
      this.position.y - 30,
      healthWidth,
      healthHeight
    );

    ctx.fillStyle = "#22c55e";

    ctx.fillRect(
      this.position.x - healthWidth / 2,
      this.position.y - 30,
      healthWidth * this.healthComponent.getPercentage(),
      healthHeight
    );
  }
}
