export default class AttackSystem {
  constructor(combatSystem) {
    this.combatSystem = combatSystem;
    this.attackTypes = new Map();

    this.registerDefaults();
  }

  registerDefaults() {
    this.register("light", {
      damage: 10,
      cooldown: 0.25,
      duration: 0.12
    });

    this.register("heavy", {
      damage: 25,
      cooldown: 0.7,
      duration: 0.2
    });

    this.register("special", {
      damage: 40,
      cooldown: 1.2,
      duration: 0.25
    });
  }

  register(name, settings) {
    this.attackTypes.set(name, {
      damage: settings.damage,
      cooldown: settings.cooldown,
      duration: settings.duration
    });
  }

  execute(attackerId, targetId, type = "light") {
    const attack = this.attackTypes.get(type);

    if (!attack) return false;

    return this.combatSystem.attack(
      attackerId,
      targetId,
      {
        damage: attack.damage,
        duration: attack.duration
      }
    );
  }

  getAttack(name) {
    return this.attackTypes.get(name) || null;
  }

  getAttackNames() {
    return [...this.attackTypes.keys()];
  }

  destroy() {
    this.attackTypes.clear();
  }
}
