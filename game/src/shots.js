// WORDCHAIN screenshot scenes behind ?shot=start|play|combo|end.
// Each scene plays the real rules forward from a fresh game with a fixed seed, so
// the frame is what a short game really looks like and the same seed always gives
// the same frame. The curse stays S and the gold stays G in every scene, and the
// scripted chains never use S, so no scripted word is ever rejected.
import { createGame, startRun, submitWord } from './state.js';

/** Tiny deterministic random source: the same seed, the same game. */
export function mulberry32(seed) {
  let a = seed >>> 0;
  return () => {
    a |= 0;
    a = (a + 0x6d2b79f5) | 0;
    let t = Math.imul(a ^ (a >>> 15), 1 | a);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

const PLAY_CHAIN = ['TIGER', 'RIVER', 'ROCKET', 'TULIP'];
const COMBO_CHAIN = ['ELEPHANT', 'TRAIN', 'NIGHT', 'TIGER', 'RIVER', 'ROCKET', 'TULIP', 'PIANO', 'ORANGE', 'EAGLE', 'ENGINE'];
const END_CHAIN = [...COMBO_CHAIN];

/** Fix the curse and gold after every link: level-ups redraw them, scenes do not. */
function pinCurseGold(state) {
  state.cursed = 'S';
  state.gold = 'G';
}

/** Deal the seed word `seed`, then play `words` through the real submit rules. */
function playChain(state, seed, words) {
  state.chain = [{ word: seed, points: 0, gold: false, seed: true }];
  state.used = new Set([seed.toLowerCase()]);
  state.longest = seed;
  pinCurseGold(state);
  for (const word of words) {
    const ok = submitWord(state, word);
    if (!ok) throw new Error(`shot chain broke at ${word}: ${state.feedback}`);
    pinCurseGold(state);
  }
  return state;
}

/**
 * Set `state` to the named scene (start, play, combo or end; any other name is
 * start) and return the screen to show. The play scene is a 4-word chain, the
 * combo scene a 12-word chain ending on a gold-letter word, the end scene that
 * same chain with no lives left.
 */
export function stageShot(name, state) {
  const game = createGame(mulberry32(7));
  Object.assign(state, game);
  if (name !== 'play' && name !== 'combo' && name !== 'end') {
    state.chain = [{ word: 'COMET', points: 0, gold: false, seed: true }];
    state.used = new Set(['comet']);
    state.longest = 'COMET';
    pinCurseGold(state);
    state.screen = 'title';
    state.feedback = 'Type a word and press Enter.';
    state.feedbackKind = 'info';
    return state;
  }
  startRun(state);
  if (name === 'play') {
    playChain(state, 'COMET', PLAY_CHAIN);
    state.timeLeft = 14;
    state.timeMax = 21;
  } else if (name === 'combo') {
    playChain(state, 'APPLE', COMBO_CHAIN);
    state.timeLeft = 11;
    state.timeMax = 14;
  } else {
    playChain(state, 'APPLE', END_CHAIN);
    state.lives = 0;
    state.over = true;
    state.screen = 'over';
    state.timeLeft = 0;
    state.best = Math.max(state.best, state.score);
    state.feedback = `Chain broken at ${state.chain.length - 1} words. Final score ${state.score}.`;
    state.feedbackKind = 'info';
  }
  return state;
}
