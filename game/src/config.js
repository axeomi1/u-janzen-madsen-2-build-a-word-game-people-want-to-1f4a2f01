// WORDCHAIN tuning: one small file, every number the rules use.
export const START_LIVES = 3;
export const MIN_WORD_LENGTH = 3;
export const MAX_WORD_LENGTH = 14;
export const START_TIME = 25;
export const MIN_TIME = 9;
export const TIME_STEP_PER_LINK = 1;
export const WORDS_PER_LEVEL = 5;
export const LONG_WORD_LENGTH = 7;
export const LONG_WORD_BONUS = 30;
export const GOLD_MULTIPLIER = 2;
export const MAX_COMBO_MULTIPLIER = 4;
export const BEST_KEY = 'wordchain-best-score';

/** Letters the curse may pick: common enough to sting, never the letter the chain needs. */
export const CURSE_POOL = ['A', 'S', 'T', 'R', 'N', 'L', 'D', 'M', 'P', 'C', 'H', 'B', 'G', 'F', 'W', 'Y', 'U', 'K'];
/** Letters gold may pick: worth hunting for, never the cursed one. */
export const GOLD_POOL = ['G', 'B', 'P', 'M', 'W', 'Y', 'F', 'C', 'H', 'D', 'V', 'J', 'K'];
/** Seed words open a game: varied last letters so no two games start alike. */
export const SEED_WORDS = ['COMET', 'APPLE', 'RIVER', 'GUITAR', 'PLANET', 'ORANGE', 'TIGER', 'CANDLE', 'ROCKET', 'JUNGLE', 'BANANA', 'SILVER'];

/** Combo multiplier from a streak: +1 every 3 chained words, capped. */
export function comboMultiplier(streak) {
  return Math.min(1 + Math.floor(streak / 3), MAX_COMBO_MULTIPLIER);
}

/** Seconds on the clock for a chain of `links` words. */
export function timeForLinks(links) {
  return Math.max(MIN_TIME, START_TIME - links * TIME_STEP_PER_LINK);
}

/** Points for a word: length × 10, +30 for long words, ×2 for gold, ×combo. */
export function scoreWord(word, streak, hasGold) {
  let points = word.length * 10;
  const longBonus = word.length >= LONG_WORD_LENGTH ? LONG_WORD_BONUS : 0;
  points += longBonus;
  if (hasGold) points *= GOLD_MULTIPLIER;
  points *= comboMultiplier(streak);
  return { points, longBonus, multiplier: comboMultiplier(streak) };
}
