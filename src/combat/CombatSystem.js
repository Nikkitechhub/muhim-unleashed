export default class CombatSystem {
  constructor(eventBus, config = {}) {
    this.eventBus = eventBus;

    this.config = {
      attackCooldown: 0.35,
      comboWindow: 0.8,
      parryWindow: 0.2,
      maxCombo: 10,
      ...config
    };

    this.entities = new Map();
    this.activeAttacks = [];
    this.pendingDamage = [];

    this.time = 0;
    this.enabled = true;
  }

  registerEntity(entity) {
    if (!entity || !entity.id) {
      return false;
    }

    this.entities.set(entity.id, {
      entity,
      cooldown: 0,
      combo: 0,
      lastAttack: 0,
      lastHit: 0,
      stunned: false,
      parrying: false
    });

    return true;
  }

  unregisterEntity(id) {
    return this.entities.delete(id);
  }

  getEntity(id) {
    return this.entities.get(id) || null;
  }

  update(delta) {
    if (!this.enabled) return;

    this.time += delta;

    this.updateCooldowns(delta);
    this.updateAttacks(delta);
    this.processDamage();
    this.cleanupAttacks();
  }

  updateCooldowns(delta) {
    for (const state of this.entities.values()) {
      state.cooldown = Math.max(
        0,
        state.cooldown - delta
      );

      if (
        this.time - state.lastAttack >
        this.config.comboWindow
      ) {
        state.combo = 0;
      }
    }
  }

  attack(attackerId, targetId, options = {}) {
    if (!this.enabled) return false;

    const attacker = this.getEntity(attackerId);
    const target = this.getEntity(targetId);

    if (!attacker || !target) return false;
    if (attacker.cooldown > 0) return false;
    if (attacker.stunned) return false;

    const damage = Math.max(
      0,
      Number(options.damage ?? 10)
    );

    attacker.cooldown =
      this.config.attackCooldown;

    attacker.combo = Math.min(
      attacker.combo + 1,
      this.config.maxCombo
    );

    attacker.lastAttack = this.time;

    this.activeAttacks.push({
      attackerId,
      targetId,
      damage,
      createdAt: this.time,
      duration: options.duration ?? 0.15,
      processed: false
    });

    this.eventBus?.emit?.("combat:attack", {
      attackerId,
      targetId,
      damage,
      combo: attacker.combo
    });

    return true;
  }

  updateAttacks() {
    for (const attack of this.activeAttacks) {
      if (attack.processed) continue;

      const target = this.getEntity(
        attack.targetId
      );

      if (!target) {
        attack.processed = true;
        continue;
      }

      if (target.parrying) {
        attack.processed = true;

        this.eventBus?.emit?.(
          "combat:parried",
          {
            attackerId: attack.attackerId,
            targetId: attack.targetId
          }
        );

        continue;
      }

      this.pendingDamage.push({
        targetId: attack.targetId,
        attackerId: attack.attackerId,
        amount: attack.damage
      });

      attack.processed = true;
    }
  }

  processDamage() {
    for (const hit of this.pendingDamage) {
      const target = this.getEntity(hit.targetId);

      if (!target) continue;

      const entity = target.entity;

      if (typeof entity.takeDamage === "function") {
        entity.takeDamage(hit.amount);
      } else if (typeof entity.health === "number") {
        entity.health = Math.max(
          0,
          entity.health - hit.amount
        );
      }

      target.lastHit = this.time;

      this.eventBus?.emit?.("combat:damage", hit);
    }

    this.pendingDamage.length = 0;
  }

  cleanupAttacks() {
    this.activeAttacks = this.activeAttacks.filter(
      attack =>
        this.time - attack.createdAt <
        attack.duration
    );
  }

  setParrying(entityId, active) {
    const state = this.getEntity(entityId);

    if (!state) return false;

    state.parrying = Boolean(active);

    return true;
  }

  setStunned(entityId, active) {
    const state = this.getEntity(entityId);

    if (!state) return false;

    state.stunned = Boolean(active);

    return true;
  }

  reset() {
    this.activeAttacks.length = 0;
    this.pendingDamage.length = 0;

    for (const state of this.entities.values()) {
      state.cooldown = 0;
      state.combo = 0;
      state.stunned = false;
      state.parrying = false;
    }
  }

  destroy() {
    this.reset();
    this.entities.clear();
    this.enabled = false;
  }
}
