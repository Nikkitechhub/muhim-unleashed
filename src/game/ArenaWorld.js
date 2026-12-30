import { BalanceConfig } from "../data/BalanceConfig.js";

export class ArenaWorld {
  constructor({ canvas, context, events }) {
    this.canvas = canvas;
    this.context = context;
    this.events = events;

    this.width = canvas.width;
    this.height = canvas.height;

    this.mode = "manual";
    this.difficulty = "pro";

    this.player = null;
    this.enemies = [];
    this.projectiles = [];
    this.particles = [];

    this.score = 0;
    this.eliminations = 0;
    this.wave = 1;

    this.spawnTimer = 0;
    this.gameOver = false;

    this.initialized = false;
  }

  initialize() {
    if (this.initialized) {
      return;
    }

    this.reset();

    this.initialized = true;
  }

  reset() {
    this.player = {
      x: this.width / 2,
      y: this.height / 2,
      radius: 17,
      speed: 230,
      health: 100,
      maxHealth: 100,
      angle: 0,
      attackCooldown: 0,
      dodgeCooldown: 0,
      invulnerability: 0
    };

    this.enemies = [];
    this.projectiles = [];
    this.particles = [];

    this.score = 0;
    this.eliminations = 0;
    this.wave = 1;

    this.spawnTimer = 0.5;
    this.gameOver = false;

    this.events.emit("health-changed", 100);
    this.events.emit("score-changed", 0);
    this.events.emit("wave-changed", 1);
  }

  setMode(mode) {
    this.mode = mode;
  }

  setDifficulty(difficulty) {
    if (["easy", "pro", "godlike"].includes(difficulty)) {
      this.difficulty = difficulty;
    }
  }

  update(delta, commands = {}) {
    if (this.gameOver || !this.player) {
      return;
    }

    this.updatePlayer(delta, commands);
    this.updateSpawning(delta);
    this.updateEnemies(delta);
    this.updateProjectiles(delta);
    this.updateParticles(delta);

    this.checkWaveProgress();
  }

  updatePlayer(delta, commands) {
    const player = this.player;

    player.attackCooldown = Math.max(
      0,
      player.attackCooldown - delta
    );

    player.dodgeCooldown = Math.max(
      0,
      player.dodgeCooldown - delta
    );

    player.invulnerability = Math.max(
      0,
      player.invulnerability - delta
    );

    const moveX = Number(commands.moveX) || 0;
    const moveY = Number(commands.moveY) || 0;

    const magnitude = Math.hypot(moveX, moveY);

    if (magnitude > 0) {
      const normalizedX = moveX / Math.max(1, magnitude);
      const normalizedY = moveY / Math.max(1, magnitude);

      player.x += normalizedX * player.speed * delta;
      player.y += normalizedY * player.speed * delta;
    }

    if (
      Number.isFinite(commands.aimX) &&
      Number.isFinite(commands.aimY)
    ) {
      player.angle = Math.atan2(
        commands.aimY - player.y,
        commands.aimX - player.x
      );
    }

    player.x = Math.max(
      player.radius,
      Math.min(this.width - player.radius, player.x)
    );

    player.y = Math.max(
      player.radius,
      Math.min(this.height - player.radius, player.y)
    );

    if (commands.dodge && player.dodgeCooldown <= 0) {
      player.dodgeCooldown = 0.8;
      player.invulnerability = 0.2;
    }

    if (commands.attack) {
      this.attack();
    }
  }

  attack() {
    const player = this.player;

    if (player.attackCooldown > 0) {
      return;
    }

    player.attackCooldown = 0.28;

    const speed = 520;

    this.projectiles.push({
      x: player.x + Math.cos(player.angle) * 22,
      y: player.y + Math.sin(player.angle) * 22,
      vx: Math.cos(player.angle) * speed,
      vy: Math.sin(player.angle) * speed,
      radius: 5,
      life: 0.9,
      damage: 25
    });
  }

  updateSpawning(delta) {
    this.spawnTimer -= delta;

    if (this.spawnTimer > 0) {
      return;
    }

    const maxEnemies = Math.min(
      3 + this.wave * 2,
      16
    );

    if (this.enemies.length < maxEnemies) {
      this.spawnEnemy();
    }

    this.spawnTimer = Math.max(
      0.35,
      1.2 - this.wave * 0.045
    );
  }

  spawnEnemy() {
    const side = Math.floor(Math.random() * 4);

    let x;
    let y;

    if (side === 0) {
      x = Math.random() * this.width;
      y = 15;
    } else if (side === 1) {
      x = this.width - 15;
      y = Math.random() * this.height;
    } else if (side === 2) {
      x = Math.random() * this.width;
      y = this.height - 15;
    } else {
      x = 15;
      y = Math.random() * this.height;
    }

    const difficultyMultiplier = {
      easy: 0.8,
      pro: 1,
      godlike: 1.2
    }[this.difficulty];

    this.enemies.push({
      x,
      y,
      radius: 14,
      speed: (65 + this.wave * 3) * difficultyMultiplier,
      health: 50,
      maxHealth: 50,
      attackCooldown: 0
    });
  }

  updateEnemies(delta) {
    const player = this.player;

    for (const enemy of this.enemies) {
      const dx = player.x - enemy.x;
      const dy = player.y - enemy.y;

      const distance = Math.hypot(dx, dy) || 1;

      const directionX = dx / distance;
      const directionY = dy / distance;

      enemy.x += directionX * enemy.speed * delta;
      enemy.y += directionY * enemy.speed * delta;

      enemy.attackCooldown = Math.max(
        0,
        enemy.attackCooldown - delta
      );

      if (
        distance < enemy.radius + player.radius + 3 &&
        enemy.attackCooldown <= 0
      ) {
        enemy.attackCooldown = 0.8;
        this.damagePlayer(8);
      }
    }
  }

  updateProjectiles(delta) {
    for (const projectile of this.projectiles) {
      projectile.x += projectile.vx * delta;
      projectile.y += projectile.vy * delta;
      projectile.life -= delta;

      for (const enemy of this.enemies) {
        if (enemy.health <= 0) {
          continue;
        }

        const distance = Math.hypot(
          enemy.x - projectile.x,
          enemy.y - projectile.y
        );

        if (distance < enemy.radius + projectile.radius) {
          enemy.health -= projectile.damage;
          projectile.life = 0;

          if (enemy.health <= 0) {
            this.score += 100;
            this.eliminations += 1;

            this.events.emit("score-changed", this.score);
            this.events.emit("elimination", this.eliminations);
          }

          break;
        }
      }
    }

    this.projectiles = this.projectiles.filter(
      projectile =>
        projectile.life > 0 &&
        projectile.x >= 0 &&
        projectile.x <= this.width &&
        projectile.y >= 0 &&
        projectile.y <= this.height
    );

    this.enemies = this.enemies.filter(
      enemy => enemy.health > 0
    );
  }

  updateParticles(delta) {
    for (const particle of this.particles) {
      particle.x += particle.vx * delta;
      particle.y += particle.vy * delta;
      particle.life -= delta;
    }

    this.particles = this.particles.filter(
      particle => particle.life > 0
    );
  }

  damagePlayer(amount) {
    if (this.player.invulnerability > 0) {
      return;
    }

    this.player.health = Math.max(
      0,
      this.player.health - amount
    );

    this.events.emit(
      "health-changed",
      this.player.health
    );

    if (this.player.health <= 0) {
      this.gameOver = true;
    }
  }

  checkWaveProgress() {
    if (
      this.enemies.length === 0 &&
      this.spawnTimer > 0.4
    ) {
      this.wave += 1;

      this.events.emit("wave-changed", this.wave);
    }
  }

  getSnapshot() {
    return {
      player: { ...this.player },
      enemies: this.enemies.map(enemy => ({ ...enemy })),
      wave: this.wave,
      score: this.score
    };
  }

  getStats() {
    return {
      health: this.player?.health ?? 0,
      score: this.score,
      eliminations: this.eliminations,
      wave: this.wave
    };
  }

  isGameOver() {
    return this.gameOver;
  }

  render() {
    const ctx = this.context;

    ctx.clearRect(0, 0, this.width, this.height);

    this.drawBackground(ctx);
    this.drawArenaGrid(ctx);
    this.drawProjectiles(ctx);
    this.drawEnemies(ctx);
    this.drawPlayer(ctx);
    this.drawParticles(ctx);
  }

  drawBackground(ctx) {
    ctx.fillStyle = "#090d17";
    ctx.fillRect(0, 0, this.width, this.height);
  }

  drawArenaGrid(ctx) {
    ctx.save();

    ctx.strokeStyle = "rgba(75, 105, 150, 0.13)";
    ctx.lineWidth = 1;

    const spacing = 40;

    for (let x = 0; x <= this.width; x += spacing) {
      ctx.beginPath();
      ctx.moveTo(x, 0);
      ctx.lineTo(x, this.height);
      ctx.stroke();
    }

    for (let y = 0; y <= this.height; y += spacing) {
      ctx.beginPath();
      ctx.moveTo(0, y);
      ctx.lineTo(this.width, y);
      ctx.stroke();
    }

    ctx.restore();
  }

  drawPlayer(ctx) {
    const player = this.player;

    ctx.save();

    ctx.translate(player.x, player.y);
    ctx.rotate(player.angle);

    ctx.fillStyle = "#39d9ff";
    ctx.shadowColor = "#39d9ff";
    ctx.shadowBlur = 18;

    ctx.beginPath();
    ctx.arc(0, 0, player.radius, 0, Math.PI * 2);
    ctx.fill();

    ctx.shadowBlur = 0;

    ctx.fillStyle = "#ffffff";
    ctx.fillRect(8, -3, 17, 6);

    ctx.restore();
  }

  drawEnemies(ctx) {
    for (const enemy of this.enemies) {
      ctx.save();

      ctx.fillStyle = "#ff526f";
      ctx.shadowColor = "#ff526f";
      ctx.shadowBlur = 12;

      ctx.beginPath();
      ctx.arc(
        enemy.x,
        enemy.y,
        enemy.radius,
        0,
        Math.PI * 2
      );

      ctx.fill();

      ctx.restore();
    }
  }

  drawProjectiles(ctx) {
    ctx.save();

    ctx.fillStyle = "#ffe66d";
    ctx.shadowColor = "#ffe66d";
    ctx.shadowBlur = 10;

    for (const projectile of this.projectiles) {
      ctx.beginPath();

      ctx.arc(
        projectile.x,
        projectile.y,
        projectile.radius,
        0,
        Math.PI * 2
      );

      ctx.fill();
    }

    ctx.restore();
  }

  drawParticles(ctx) {
    for (const particle of this.particles) {
      ctx.globalAlpha = Math.max(0, particle.life);
      ctx.fillStyle = "#ffffff";

      ctx.fillRect(
        particle.x,
        particle.y,
        3,
        3
      );
    }

    ctx.globalAlpha = 1;
  }

  destroy() {
    this.enemies = [];
    this.projectiles = [];
    this.particles = [];

    this.initialized = false;
  }
}
