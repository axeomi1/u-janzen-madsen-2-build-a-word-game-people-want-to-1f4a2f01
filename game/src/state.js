// WORDCHAIN rules engine: pure state, no DOM. A game is a chain of words where each
// word starts with the last letter of the one before it. A cursed letter is banned,
// a gold letter pays double, the clock shrinks as the chain grows, and a streak
// raises the combo multiplier. Wrong words and timeouts cost lives.
import {
  BEST_KEY, CURSE_POOL, GOLD_POOL, LONG_WORD_LENGTH, MAX_WORD_LENGTH,
  MIN_WORD_LENGTH, SEED_WORDS, START_LIVES, WORDS_PER_LEVEL,
  comboMultiplier, scoreWord, timeForLinks,
} from './config.js';
import { isKnownWord, usesLetter } from './words.js';

/** Pick one item from `pool`, never `avoid`. */
function drawLetter(pool, random, avoid) {
  const choices = pool.filter((letter) => letter !== avoid);
  return choices[Math.floor(random() * choices.length)];
}

/** A fresh game: seed word dealt, curse and gold drawn, clock set. */
export function createGame(random) {
  const seed = SEED_WORDS[Math.floor(random() * SEED_WORDS.length)];
  const state = {
    screen: 'title',
    random,
    chain: [{ word: seed, points: 0, gold: false, seed: true }],
    used: new Set([seed.toLowerCase()]),
    score: 0,
    streak: 0,
    lives: START_LIVES,
    level: 1,
    cursed: '',
    gold: '',
    timeMax: timeForLinks(0),
    timeLeft: timeForLinks(0),
    feedback: 'Type a word and press Enter.',
    feedbackKind: 'info',
    best: readBest(),
    longest: seed,
    over: false,
  };
  state.cursed = drawLetter(CURSE_POOL, random, requiredLetter(state));
  state.gold = drawLetter(GOLD_POOL, random, state.cursed);
  return state;
}

export function requiredLetter(state) {
  const last = state.chain[state.chain.length - 1];
  return last.word.slice(-1);
}

export function readBest() {
  try {
    return Number.parseInt(window.localStorage.getItem(BEST_KEY) ?? '0', 10) || 0;
  } catch {
    return 0;
  }
}

function saveBest(value) {
  try {
    window.localStorage.setItem(BEST_KEY, String(value));
  } catch {
    // Private windows: the best score lasts this visit only.
  }
}

/** Start (or restart) a run: fresh chain, full lives, clock reset. */
export function startRun(state) {
  const fresh = createGame(state.random);
  Object.assign(state, fresh, { screen: 'play' });
  state.feedback = `Seed word: ${state.chain[0].word} — your word must start with “${requiredLetter(state)}”.`;
  state.feedbackKind = 'info';
  return state;
}

/** A new level every WORDS_PER_LEVEL links: fresh curse and gold, clock tightens. */
function maybeLevelUp(state) {
  const links = state.chain.length - 1;
  const level = Math.floor(links / WORDS_PER_LEVEL) + 1;
  if (level === state.level) return null;
  state.level = level;
  const need = requiredLetter(state);
  state.cursed = drawLetter(CURSE_POOL, state.random, need);
  state.gold = drawLetter(GOLD_POOL, state.random, state.cursed);
  return `LEVEL ${level}! New curse: “${state.cursed}” banned · new gold: “${state.gold}” pays ×2.`;
}

/** Judge one typed word. Returns true when it joins the chain. */
export function submitWord(state, raw) {
  const word = (raw ?? '').trim().toUpperCase();
  const need = requiredLetter(state);
  const fail = (message) => {
    state.lives -= 1;
    state.streak = 0;
    state.feedback = message;
    state.feedbackKind = 'bad';
    if (state.lives <= 0) endRun(state);
    return false;
  };

  if (word.length < MIN_WORD_LENGTH) return fail(`✗ Too short — words need ${MIN_WORD_LENGTH}+ letters. −1 life.`);
  if (word.length > MAX_WORD_LENGTH) return fail(`✗ Too long — at most ${MAX_WORD_LENGTH} letters. −1 life.`);
  if (!/^[A-Z]+$/.test(word)) return fail('✗ Letters only — no numbers or symbols. −1 life.');
  if (word[0] !== need) return fail(`✗ Must start with “${need}” — “${word}” starts with “${word[0]}”. −1 life.`);
  if (usesLetter(word, state.cursed)) return fail(`✗ Cursed letter “${state.cursed}”! No word may use it this level. −1 life.`);
  if (state.used.has(word.toLowerCase())) return fail(`✗ “${word}” is already in the chain — use a fresh word. −1 life.`);
  if (!isKnownWord(word.toLowerCase())) return fail(`✗ “${word}” isn’t in the wordbook — try another word. −1 life.`);

  const hasGold = usesLetter(word, state.gold);
  const streak = state.streak + 1;
  const { points, longBonus, multiplier } = scoreWord(word, streak, hasGold);
  state.streak = streak;
  state.score += points;
  state.used.add(word.toLowerCase());
  state.chain.push({ word, points, gold: hasGold, seed: false });
  if (word.length > state.longest.length) state.longest = word;
  state.timeMax = timeForLinks(state.chain.length - 1);
  state.timeLeft = state.timeMax;

  const bits = [`✓ ${word} +${points}`];
  if (longBonus > 0) bits.push(`LONG WORD +${longBonus}`);
  if (hasGold) bits.push('GOLD ×2');
  if (multiplier > 1) bits.push(`combo ×${multiplier}`);
  state.feedback = bits.join(' · ');
  state.feedbackKind = 'good';
  const levelNote = maybeLevelUp(state);
  if (levelNote) state.feedback += ` — ${levelNote}`;
  if (state.score > state.best) {
    state.best = state.score;
    saveBest(state.best);
  }
  return true;
}

/** One clock tick (seconds). A timeout costs a life and resets the clock. */
export function tickClock(state, seconds) {
  if (state.screen !== 'play' || state.over) return;
  state.timeLeft -= seconds;
  if (state.timeLeft > 0) return;
  state.lives -= 1;
  state.streak = 0;
  if (state.lives <= 0) {
    state.timeLeft = 0;
    endRun(state);
    return;
  }
  state.timeLeft = state.timeMax;
  state.feedback = `⏰ Time! The word needed “${requiredLetter(state)}”. −1 life.`;
  state.feedbackKind = 'bad';
}

/** Close the run: record the best score and show the end screen. */
export function endRun(state) {
  state.over = true;
  state.screen = 'over';
  if (state.score > state.best) {
    state.best = state.score;
    saveBest(state.best);
  }
  state.feedback = `Chain broken at ${state.chain.length - 1} words. Final score ${state.score}.`;
  state.feedbackKind = 'info';
}

/** A short, human-readable summary of the run for the end screen. */
export function runSummary(state) {
  return state.chain.map((entry) => entry.word).join(' → ');
}

/** Exported for tests: the multiplier a streak earns right now. */
export { comboMultiplier };
