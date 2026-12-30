export const BalanceConfig = Object.freeze({
  arena: {
    width: 960,
    height: 540
  },

  player: {
    maxHealth: 100,
    movementSpeed: 230,
    radius: 17,
    attackCooldown: 0.28,
    dodgeCooldown: 0.8,
    dodgeInvulnerability: 0.2
  },

  combat: {
    projectileSpeed: 520,
    projectileDamage: 25,
    projectileRadius: 5,
    projectileLifetime: 0.9
  },

  enemy: {
    health: 50,
    radius: 14,
    baseSpeed: 65,
    speedPerWave: 3,
    contactDamage: 8,
    contactCooldown: 0.8
  },

  waves: {
    initialEnemies: 3,
    enemiesPerWave: 2,
    maximumEnemies: 16,
    initialSpawnDelay: 1.2,
    minimumSpawnDelay: 0.35
  },

  difficulty: {
    easy: {
      enemySpeedMultiplier: 0.8,
      enemyDamageMultiplier: 0.8
    },

    pro: {
      enemySpeedMultiplier: 1,
      enemyDamageMultiplier: 1
    },

    godlike: {
      enemySpeedMultiplier: 1.2,
      enemyDamageMultiplier: 1.2
    }
  },

  scoring: {
    enemyElimination: 100
  }
});
