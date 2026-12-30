import Enemy from "./Enemy.js";

export default class EnemySpawner {
  constructor(world, config = {}) {
    this.world = world;

    this.config = {
      initialCount: 3,
      spawnInterval: 2,
      maxEnemies: 12,
      enemyHealth: 50,
      enemySpeed: 90,
      ...config
    };

    this.spawnTimer = 0;
    this.spawnedCount = 0;
    this.enabled = true;
  }

  update(delta) {
    if (!this.enabled) return;

    this.spawnTimer += delta;

    if (
      this.spawnTimer >= this.config.spawnInterval &&
      this.getEnemyCount() < this.config.maxEnemies
    ) {
      this.spawnTimer = 0;
      this.spawn();
    }
  }

  spawn() {
    if (!this.world) return null;

    if (
      this.getEnemyCount() >=
      this.config.maxEnemies
    ) {
      return null;
    }

    const bounds = this.getWorldBounds();

    const side = Math.floor(Math.random() * 4);

    let x = bounds.width / 2;
    let y = bounds.height / 2;

    if (side === 0) {
      x = 30;
      y = Math.random() * bounds.height;
    } else if (side === 1) {
      x = bounds.width - 30;
      y = Math.random() * bounds.height;
    } else if (side === 2) {
      x = Math.random() * bounds.width;
      y = 30;
    } else {
      x = Math.random() * bounds.width;
      y = bounds.height - 30;
    }

    const enemy = new Enemy({
      x,
      y,
      maxHealth: this.config.enemyHealth,
      speed: this.config.enemySpeed
    });

    if (typeof this.world.addEnemy === "function") {
      this.world.addEnemy(enemy);
    } else if (Array.isArray(this.world.enemies)) {
      this.world.enemies.push(enemy);
    } else if (this.world.enemies instanceof Map) {
      this.world.enemies.set(enemy.id, enemy);
    } else {
      return null;
    }

    this.spawnedCount++;

    return enemy;
  }

  getEnemyCount() {
    const enemies = this.world?.enemies;

    if (Array.isArray(enemies)) {
      return enemies.filter(e => e.active && e.isAlive()).length;
    }

    if (enemies instanceof Map) {
      return [...enemies.values()].filter(
        e => e.active && e.isAlive()
      ).length;
    }

    return 0;
  }

  getWorldBounds() {
    return {
      width: this.world.width ??
        this.world.canvas?.width ??
        800,

      height: this.world.height ??
        this.world.canvas?.height ??
        600
    };
  }

  setEnabled(value) {
    this.enabled = Boolean(value);
  }

  reset() {
    this.spawnTimer = 0;
    this.spawnedCount = 0;
  }

  destroy() {
    this.enabled = false;
    this.reset();
    this.world = null;
  }
}
