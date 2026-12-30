
import Vector2 from "../physics/Vector2.js";

export class DodgePlanner {
  constructor(profile) {
    this.profile = profile;
    this.cooldown = 0;
    this.lastDirection = new Vector2(1, 0);
  }

  update(delta) {
    if (!Number.isFinite(delta) || delta < 0) return;

    this.cooldown = Math.max(0, this.cooldown - delta);
  }

  shouldDodge(player, enemies) {
    if (!player?.position || !Array.isArray(enemies)) {
      return false;
    }

    if (this.cooldown > 0) return false;

    for (const enemy of enemies) {
      if (!enemy || enemy.active === false) continue;
      if (!enemy.position) continue;

      const distance = Vector2.distance(
        player.position,
        enemy.position
      );

      if (distance <= this.profile.dodgeDistance) {
        if (Math.random() <= this.profile.dodgeChance) {
          return true;
        }
      }
    }

    return false;
  }

  calculateDirection(player, enemies) {
    const playerPosition = Vector2.from(player.position);
    const away = Vector2.zero();

    for (const enemy of enemies) {
      if (!enemy || enemy.active === false) continue;

      const difference = Vector2.subtract(
        playerPosition,
        Vector2.from(enemy.position)
      );

      const distance = difference.length();

      if (distance <= 0.0001) continue;
      if (distance > this.profile.dodgeDistance * 1.5) continue;

      difference.normalize().divide(distance);
      away.add(difference);
    }

    if (away.isZero()) {
      away.copy(this.lastDirection.perpendicular());
    }

    away.normalize();

    this.lastDirection.copy(away);

    return away;
  }

  execute(player, enemies) {
    if (!this.shouldDodge(player, enemies)) {
      return null;
    }

    this.cooldown = 0.75;

    const direction = this.calculateDirection(
      player,
      enemies
    );

    return {
      direction,
      dodge: true
    };
  }

  reset() {
    this.cooldown = 0;
    this.lastDirection.set(1, 0);
  }
}

export default DodgePlanner;
