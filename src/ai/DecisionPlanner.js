
import Vector2 from "../physics/Vector2.js";

export class DecisionPlanner {
  constructor(profile) {
    this.profile = profile;
    this.currentDecision = "idle";
    this.decisionTimer = 0;
  }

  getDistance(player, target) {
    return Vector2.distance(
      player.position,
      target.position
    );
  }

  update(delta, context) {
    if (!Number.isFinite(delta) || delta < 0) {
      return this.currentDecision;
    }

    const {
      player,
      target,
      threatNearby = false,
      shouldDodge = false,
      canAttack = true,
      comboAvailable = false
    } = context;

    if (!player || player.active === false) {
      this.currentDecision = "idle";
      return this.currentDecision;
    }

    if (player.health !== undefined && player.health <= 0) {
      this.currentDecision = "idle";
      return this.currentDecision;
    }

    this.decisionTimer -= delta;

    if (shouldDodge && threatNearby) {
      this.currentDecision = "dodge";
      return this.currentDecision;
    }

    if (!target || target.active === false) {
      this.currentDecision = "search";
      return this.currentDecision;
    }

    const distance = this.getDistance(player, target);

    if (distance > this.profile.attackRange) {
      this.currentDecision = "approach";
      return this.currentDecision;
    }

    if (distance < this.profile.preferredDistance * 0.55) {
      this.currentDecision = "retreat";
      return this.currentDecision;
    }

    if (
      comboAvailable &&
      Math.random() < this.profile.comboChance
    ) {
      this.currentDecision = "combo";
      return this.currentDecision;
    }

    if (canAttack && Math.random() < this.profile.aggression) {
      this.currentDecision = "attack";
      return this.currentDecision;
    }

    if (distance < this.profile.preferredDistance) {
      this.currentDecision = "strafe";
      return this.currentDecision;
    }

    this.currentDecision = "approach";

    return this.currentDecision;
  }

  reset() {
    this.currentDecision = "idle";
    this.decisionTimer = 0;
  }
}

export default DecisionPlanner;
