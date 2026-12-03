// WORDCHAIN boot and the one loop: input is read on events, the clock ticks once a
// second, and the renderer paints the state after every change. The game moves
// between four screens: title, play, paused and game over.
//
// ?shot=start|play|combo|end stages that scene instead of running the loop, paints
// it twice and sets window.__shotReady for a screenshot. window.__game exposes the
// live state for testing: start, submit a word, read the score.
import { BEST_KEY } from './config.js';
import { createGame, startRun, submitWord, tickClock } from './state.js';
import { announce, buildKeyboard, renderAll } from './render.js';
import { createInput } from './input.js';
import { mulberry32, stageShot } from './shots.js';

const params = new URLSearchParams(window.location.search);
const shot = params.get('shot');
const seedParam = Number.parseInt(params.get('seed') ?? '', 10);
const seed = Number.isInteger(seedParam) ? seedParam : Math.floor(Math.random() * 4294967296);

const inputEl = document.getElementById('word-input');
const state = createGame(mulberry32(seed));

function runShot(name) {
  buildKeyboard(() => {});
  stageShot(name, state);
  renderAll(state);
  let painted = 0;
  function paint() {
    renderAll(state);
    painted += 1;
    if (painted < 2) requestAnimationFrame(paint);
    else window.__shotReady = true;
  }
  requestAnimationFrame(paint);
}

function runGame() {
  let lastTick = performance.now();

  const input = createInput({
    input: inputEl,
    onSubmit: (word) => {
      if (state.screen !== 'play') return;
      submitWord(state, word);
      announce(state.feedback);
      renderAll(state);
      if (state.screen === 'play') inputEl.focus();
    },
    onPause: () => {
      if (state.screen === 'play') {
        state.screen = 'paused';
        announce('Paused.');
      } else if (state.screen === 'paused') {
        state.screen = 'play';
        lastTick = performance.now();
        announce('Playing.');
      }
      renderAll(state);
    },
  });

  buildKeyboard((key) => {
    if (state.screen !== 'play') return;
    input.pressKey(key);
    renderAll(state);
  });

  document.getElementById('start-btn').addEventListener('click', () => {
    startRun(state);
    announce(state.feedback);
    renderAll(state);
    inputEl.focus();
  });
  document.getElementById('again-btn').addEventListener('click', () => {
    startRun(state);
    announce(state.feedback);
    renderAll(state);
    inputEl.focus();
  });
  document.getElementById('resume-btn').addEventListener('click', () => {
    state.screen = 'play';
    lastTick = performance.now();
    announce('Playing.');
    renderAll(state);
    inputEl.focus();
  });
  document.getElementById('submit-btn').addEventListener('click', () => {
    if (state.screen !== 'play') return;
    input.submit();
    renderAll(state);
  });
  document.getElementById('clear-btn').addEventListener('click', () => {
    input.clear();
    renderAll(state);
  });

  // The clock: one-second ticks; leaving the tab pauses a running game.
  function frame(now) {
    requestAnimationFrame(frame);
    if (state.screen !== 'play') {
      lastTick = now;
      return;
    }
    const elapsed = (now - lastTick) / 1000;
    if (elapsed >= 1) {
      const whole = Math.floor(elapsed);
      lastTick = now - ((elapsed - whole) * 1000);
      tickClock(state, whole);
      if (state.screen === 'over') announce(state.feedback);
      renderAll(state);
    }
  }

  document.addEventListener('visibilitychange', () => {
    if (document.hidden && state.screen === 'play') {
      state.screen = 'paused';
      announce('Paused.');
      renderAll(state);
    }
  });

  // Testing hook: the live state and its rules, read-only except through submit.
  window.__game = {
    state,
    start: () => { startRun(state); renderAll(state); },
    submit: (word) => { const ok = submitWord(state, word); renderAll(state); return ok; },
    tick: (seconds) => { tickClock(state, seconds); renderAll(state); },
    bestKey: BEST_KEY,
  };

  announce('WORDCHAIN. Press Start or click START CHAINING to play.');
  renderAll(state);
  requestAnimationFrame(frame);
}

if (shot) runShot(shot);
else runGame();
