
export const DIFFICULTY_PROFILES = Object.freeze({
  easy: {
    name: "Easy",
    reactionDelay: 0.32,
    targetRefreshInterval: 0.65,
    dodgeDistance: 105,
    dodgeChance: 0.48,
    attackRange: 95,
    preferredDistance: 115,
    aggression: 0.48,
    predictionStrength: 0.2,
    comboChance: 0.3,
    parryChance: 0.2,
    movementPrecision: 0.68
  },

  pro: {
    name: "Pro",
    reactionDelay: 0.14,
    targetRefreshInterval: 0.3,
    dodgeDistance: 135,
    dodgeChance: 0.78,
    attackRange: 115,
    preferredDistance: 105,
    aggression: 0.76,
    predictionStrength: 0.65,
    comboChance: 0.68,
    parryChance: 0.52,
    movementPrecision: 0.88
  },

  godlike: {
    name: "Godlike",
    reactionDelay: 0.045,
    targetRefreshInterval: 0.12,
    dodgeDistance: 165,
    dodgeChance: 0.96,
    attackRange: 130,
    preferredDistance: 100,
    aggression: 0.92,
    predictionStrength: 0.95,
    comboChance: 0.88,
    parryChance: 0.8,
    movementPrecision: 1
  }
});

export function getDifficultyProfile(difficulty = "pro") {
  const key = String(difficulty).toLowerCase();

  return DIFFICULTY_PROFILES[key] ??
    DIFFICULTY_PROFILES.pro;
}

export default DIFFICULTY_PROFILES;
