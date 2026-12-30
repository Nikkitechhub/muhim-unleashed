
import Vector2 from "../physics/Vector2.js";

export class CombatTactics {
  constructor(profile) {
    this.profile = profile;
    this.strafeDirection = 1;
    this.strafeTimer = 0;
    this.attackCooldown = 0;
    this.comboTimer = 0;
    this.comboStep = 0;
  }

  updateTimers(delta) {
    this.attackCooldown = Math.max(
      0,
      this.attackCooldown - delta
    );

    this.comboTimer = Math.max(
      0,
      this.comboTimer - delta
    );

    this.strafeTimer -= delta;

    if (this.strafeTimer <= 0) {
      this.strafeDirection *= -1;
      this.strafeTimer = 1.1;
    }
  }

  getDirection(player, target, decision) {
    if (!player?.position || !target?.position) {
      return Vector2.zero();
    }

    const difference = Vector2.subtract(
      target.position,
      player.position
    );

    const distance = difference.length();

    if (distance <= 0.0001) {
      return Vector2.zero();
    }

    const forward = difference.clone().normalize();
    const sideways = forward.perpendicular()
      .multiply(this.strafeDirection);

    switch (decision) {
      case "approach":
        return forward;

      case "retreat":
        return forward.negate();

      case "strafe":
        return sideways;

      case "attack":
      case "combo":
        return distance > this.profile.preferredDistance
          ? forward
          : sideways;

      case "dodge":
        return sideways;

      default:
        return Vector2.zero();
    }
  }

  getAttackCommand(decision, target) {
    if (!target || this.attackCooldown > 0) {
      return false;
    }

    if (decision !== "attack" && decision !== "combo") {
      return false;
    }

    this.attackCooldown = 0.38;

    if (decision === "combo") {
      this.comboStep = (this.comboStep + 1) % 3;
      this.comboTimer = 0.8;
    } else {
      this.comboStep = 0;
    }

    return true;
  }

  getComboAvailable() {
    return this.comboTimer > 0;
  }

  reset() {
    this.strafeDirection = 1;
    this.strafeTimer = 0;
    this.attackCooldown = 0;
    this.comboTimer = 0;
    this.comboStep = 0;
  }
}

export default CombatTactics;
