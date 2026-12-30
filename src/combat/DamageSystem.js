export default class DamageSystem {
  constructor(eventBus) {
    this.eventBus = eventBus;
    this.modifiers = new Map();
  }

  registerModifier(name, callback) {
    if (typeof callback !== "function") {
      return false;
    }

    this.modifiers.set(name, callback);

    return true;
  }

  calculate(baseDamage, attacker, target) {
    let damage = Math.max(
      0,
      Number(baseDamage) || 0
    );

    for (const modifier of this.modifiers.values()) {
      damage = modifier(
        damage,
        attacker,
        target
      );
    }

    return Math.max(0, damage);
  }

  apply(target, amount, attacker = null) {
    if (!target) return false;

    const damage = this.calculate(
      amount,
      attacker,
      target
    );

    if (typeof target.takeDamage === "function") {
      target.takeDamage(damage);
    } else if (typeof target.health === "number") {
      target.health = Math.max(
        0,
        target.health - damage
      );
    } else {
      return false;
    }

    this.eventBus?.emit?.("damage:applied", {
      target,
      attacker,
      amount: damage
    });

    return true;
  }

  removeModifier(name) {
    return this.modifiers.delete(name);
  }

  clearModifiers() {
    this.modifiers.clear();
  }

  destroy() {
    this.clearModifiers();
  }
}
