
import Vector2 from "../physics/Vector2.js";
import { getDifficultyProfile } from "./DifficultyProfile.js";
import TargetSelector from "./TargetSelector.js";
import DecisionPlanner from "./DecisionPlanner.js";
import CombatTactics from "./CombatTactics.js";
import DodgePlanner from "./DodgePlanner.js";

export class AIController {
  constructor(options = {}) {
    this.difficulty = options.difficulty ?? "pro";
    this.profile = getDifficultyProfile(this.difficulty);

    this.targetSelector = new TargetSelector();
    this.decisionPlanner = new DecisionPlanner(this.profile);
    this.combatTactics = new CombatTactics(this.profile);
    this.dodgePlanner = new DodgePlanner(this.profile);

    this.enabled = true;
    this.player = null;
    this.world = null;
    this.target = null;

    this.reactionTimer = 0;
    this.lastDecision = "idle";

    this.commands = this.createEmptyCommands();
  }

  createEmptyCommands() {
    return {
      moveX: 0,
      moveY: 0,
      attack: false,
      dodge: false,
      parry: false,
      pause: false,
      interact: false
    };
  }

  setWorld(world) {
    this.world = world;
  }

  setPlayer(player) {
    this.player = player;
  }

  setDifficulty(difficulty) {
    this.difficulty = difficulty;
    this.profile = getDifficultyProfile(difficulty);

    this.decisionPlanner = new DecisionPlanner(this.profile);
    this.combatTactics = new CombatTactics(this.profile);
    this.dodgePlanner = new DodgePlanner(this.profile);

    this.targetSelector.clear();
    this.target = null;
  }

  getEnemies(snapshot = null) {
    if (snapshot?.enemies && Array.isArray(snapshot.enemies)) {
      return snapshot.enemies;
    }

    if (this.world?.enemies instanceof Map) {
      return [...this.world.enemies.values()];
    }

    if (Array.isArray(this.world?.enemies)) {
      return this.world.enemies;
    }

    if (Array.isArray(this.world?.entities)) {
      return this.world.entities.filter(
        entity => entity.type === "enemy"
      );
    }

    return [];
  }

  getPlayer(snapshot = null) {
    if (snapshot?.player) return snapshot.player;
    if (this.player) return this.player;

    return this.world?.player ?? null;
  }

  getCanAttack(player) {
    if (!player) return false;

    if (player.canAttack === false) return false;
    if (player.attackCooldown > 0) return false;
    if (player.isAttacking === true) return false;

    return true;
  }

  update(delta, snapshot = null) {
    if (!this.enabled) {
      this.commands = this.createEmptyCommands();
      return this.commands;
    }

    if (!Number.isFinite(delta) || delta <= 0) {
      return this.commands;
    }

    const safeDelta = Math.min(delta, 0.1);

    this.reactionTimer -= safeDelta;

    this.combatTactics.updateTimers(safeDelta);
    this.dodgePlanner.update(safeDelta);

    const player = this.getPlayer(snapshot);

    if (!player || player.active === false) {
      this.target = null;
      this.commands = this.createEmptyCommands();
      return this.commands;
    }

    const enemies = this.getEnemies(snapshot);

    this.target = this.targetSelector.update(
      safeDelta,
      player,
      enemies
    );

    const dodge = this.dodgePlanner.execute(
      player,
      enemies
    );

    const threatNearby = enemies.some(enemy => {
      if (!enemy || enemy.active === false) return false;

      return Vector2.distance(
        player.position,
        enemy.position
      ) <= this.profile.dodgeDistance;
    });

    const decision = this.decisionPlanner.update(
      safeDelta,
      {
        player,
        target: this.target,
        threatNearby,
        shouldDodge: Boolean(dodge),
        canAttack: this.getCanAttack(player),
        comboAvailable: this.combatTactics.getComboAvailable()
      }
    );

    this.lastDecision = decision;

    let movement = Vector2.zero();

    if (decision === "dodge" && dodge) {
      movement = dodge.direction;
    } else if (this.target) {
      movement = this.combatTactics.getDirection(
        player,
        this.target,
        decision
      );
    }

    movement.limit(1);

    const attack = this.combatTactics.getAttackCommand(
      decision,
      this.target
    );

    this.commands = {
      moveX: movement.x,
      moveY: movement.y,
      attack,
      dodge: Boolean(dodge),
      parry: false,
      pause: false,
      interact: false
    };

    return { ...this.commands };
  }

  getCommands(delta, snapshot = null) {
    return this.update(delta, snapshot);
  }

  setEnabled(enabled) {
    this.enabled = Boolean(enabled);

    if (!this.enabled) {
      this.commands = this.createEmptyCommands();
    }
  }

  reset() {
    this.targetSelector.clear();
    this.decisionPlanner.reset();
    this.combatTactics.reset();
    this.dodgePlanner.reset();

    this.target = null;
    this.reactionTimer = 0;
    this.lastDecision = "idle";
    this.commands = this.createEmptyCommands();
  }

  getDebugInfo() {
    return {
      enabled: this.enabled,
      difficulty: this.difficulty,
      decision: this.lastDecision,
      targetId: this.target?.id ?? null,
      commands: { ...this.commands }
    };
  }
}

export default AIController;
