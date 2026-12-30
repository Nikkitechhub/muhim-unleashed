
import Vector2 from "../physics/Vector2.js";

export class TargetSelector {
  constructor(options = {}) {
    this.options = {
      maxTargetDistance: 900,
      distanceWeight: 0.55,
      healthWeight: 0.15,
      threatWeight: 0.3,
      ...options
    };

    this.currentTarget = null;
    this.refreshTimer = 0;
  }

  isValidTarget(target, player) {
    if (!target || target === player) return false;
    if (target.active === false) return false;
    if (target.alive === false) return false;
    if (target.health !== undefined && target.health <= 0) {
      return false;
    }

    if (!target.position || !player?.position) {
      return false;
    }

    if (target.targetable === false) return false;

    if (
      target.team !== undefined &&
      player.team !== undefined &&
      target.team === player.team
    ) {
      return false;
    }

    return true;
  }

  calculateThreat(target, player) {
    const targetPosition = Vector2.from(target.position);
    const playerPosition = Vector2.from(player.position);

    const distance = targetPosition.distanceTo(playerPosition);
    const distanceScore = Math.max(
      0,
      1 - distance / this.options.maxTargetDistance
    );

    const maxHealth = Math.max(
      1,
      target.maxHealth ?? target.health ?? 1
    );

    const health = Math.max(0, target.health ?? maxHealth);
    const healthScore = 1 - health / maxHealth;

    const attackScore = Math.min(
      1,
      Math.max(0, target.threat ?? target.damage ?? 0) / 100
    );

    const score =
      distanceScore * this.options.distanceWeight +
      healthScore * this.options.healthWeight +
      attackScore * this.options.threatWeight;

    return {
      score,
      distance,
      distanceScore,
      healthScore,
      attackScore
    };
  }

  select(player, targets, preferredTarget = null) {
    if (!player?.position || !Array.isArray(targets)) {
      this.currentTarget = null;
      return null;
    }

    if (
      preferredTarget &&
      this.isValidTarget(preferredTarget, player)
    ) {
      this.currentTarget = preferredTarget;
      return preferredTarget;
    }

    let bestTarget = null;
    let bestScore = -Infinity;

    for (const target of targets) {
      if (!this.isValidTarget(target, player)) continue;

      const threat = this.calculateThreat(target, player);

      if (threat.distance > this.options.maxTargetDistance) {
        continue;
      }

      if (threat.score > bestScore) {
        bestScore = threat.score;
        bestTarget = target;
      }
    }

    this.currentTarget = bestTarget;
    return bestTarget;
  }

  update(delta, player, targets, preferredTarget = null) {
    if (!Number.isFinite(delta) || delta < 0) {
      return this.currentTarget;
    }

    this.refreshTimer -= delta;

    if (this.refreshTimer > 0 && this.currentTarget) {
      if (this.isValidTarget(this.currentTarget, player)) {
        return this.currentTarget;
      }
    }

    this.refreshTimer = 0.25;

    return this.select(player, targets, preferredTarget);
  }

  clear() {
    this.currentTarget = null;
    this.refreshTimer = 0;
  }
}

export default TargetSelector;
