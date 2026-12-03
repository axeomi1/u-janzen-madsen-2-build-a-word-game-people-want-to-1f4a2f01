// WORDCHAIN renderer: paints the state into the page's DOM, nothing else.
// Every value is written as text, so a word a player types can never inject markup.
import { comboMultiplier } from './config.js';
import { requiredLetter } from './state.js';

const $ = (id) => document.getElementById(id);
const KEY_ROWS = ['QWERTYUIOP', 'ASDFGHJKL', 'ZXCVBNM'];

/** Build the on-screen keyboard once; keys call `onKey(letter)`. */
export function buildKeyboard(onKey) {
  const board = $('keyboard');
  board.innerHTML = '';
  for (const row of KEY_ROWS) {
    const rowEl = document.createElement('div');
    rowEl.className = 'kb-row';
    for (const letter of row) {
      const key = document.createElement('button');
      key.type = 'button';
      key.className = 'kb-key';
      key.textContent = letter;
      key.dataset.letter = letter;
      key.addEventListener('click', () => onKey(letter));
      rowEl.appendChild(key);
    }
    board.appendChild(rowEl);
  }
  const util = document.createElement('div');
  util.className = 'kb-row';
  const back = document.createElement('button');
  back.type = 'button';
  back.className = 'kb-key wide';
  back.textContent = '⌫ DELETE';
  back.addEventListener('click', () => onKey('⌫'));
  const enter = document.createElement('button');
  enter.type = 'button';
  enter.className = 'kb-key wide';
  enter.textContent = '⏎ ENTER';
  enter.addEventListener('click', () => onKey('⏎'));
  util.append(back, enter);
  board.appendChild(util);
}

/** Paint the whole HUD, chain, prompt and feedback from `state`. */
export function renderAll(state) {
  $('hud-score').textContent = String(state.score);
  const mult = comboMultiplier(state.streak);
  const combo = $('hud-combo');
  combo.textContent = `×${mult}`;
  combo.classList.toggle('combo-hot', mult > 1);
  $('hud-level').textContent = String(state.level);
  $('hud-lives').textContent = '♥'.repeat(Math.max(0, state.lives)) + '♡'.repeat(Math.max(0, 3 - state.lives));
  $('hud-best').textContent = String(state.best);
  $('title-best').textContent = String(state.best);

  const pct = state.timeMax > 0 ? Math.max(0, (state.timeLeft / state.timeMax) * 100) : 0;
  const bar = $('timer-bar');
  bar.style.width = `${pct}%`;
  bar.classList.toggle('low', state.timeLeft <= 5);
  $('timer-text').textContent = state.screen === 'play' ? `${Math.ceil(Math.max(0, state.timeLeft))}s left — beat the clock!` : '—';

  $('cursed-letter').textContent = state.cursed || '–';
  $('gold-letter').textContent = state.gold || '–';
  $('next-letter').textContent = state.screen === 'play' ? requiredLetter(state) : '?';
  $('chain-count').textContent = `chain: ${state.chain.length - 1} word${state.chain.length - 1 === 1 ? '' : 's'} · level ${state.level}`;

  const chainEl = $('chain');
  chainEl.innerHTML = '';
  if (state.chain.length === 0) {
    const empty = document.createElement('span');
    empty.className = 'chain-empty';
    empty.textContent = 'No words yet — start the chain!';
    chainEl.appendChild(empty);
  }
  state.chain.forEach((entry, index) => {
    if (index > 0) {
      const arrow = document.createElement('span');
      arrow.className = 'chain-arrow';
      arrow.textContent = '→';
      chainEl.appendChild(arrow);
    }
    const chip = document.createElement('span');
    chip.className = 'chain-word' + (entry.gold ? ' gold-hit' : '') + (index === state.chain.length - 1 && !entry.seed ? ' latest' : '');
    const head = document.createTextNode(entry.word.slice(0, -1));
    const tail = document.createElement('span');
    tail.className = 'tail';
    tail.textContent = entry.word.slice(-1);
    chip.append(head, tail);
    if (entry.points > 0) {
      const pts = document.createElement('span');
      pts.textContent = ` +${entry.points}`;
      pts.style.cssText = 'font-size:12px;color:#ffd23f;';
      chip.appendChild(pts);
    }
    chainEl.appendChild(chip);
  });

  const feedback = $('feedback');
  feedback.textContent = state.feedback;
  feedback.className = state.feedbackKind;

  const history = $('history-list');
  history.innerHTML = '';
  for (let i = 1; i < state.chain.length; i += 1) {
    const entry = state.chain[i];
    const item = document.createElement('li');
    item.textContent = `${entry.word} `;
    const pts = document.createElement('span');
    pts.className = 'pts';
    pts.textContent = `+${entry.points}${entry.gold ? ' ★' : ''}`;
    item.appendChild(pts);
    history.appendChild(item);
  }

  // Curse and gold colour the keyboard: banned keys struck through, gold keys lit.
  for (const key of document.querySelectorAll('.kb-key[data-letter]')) {
    key.classList.toggle('cursed-key', key.dataset.letter === state.cursed);
    key.classList.toggle('gold-key', key.dataset.letter === state.gold);
  }

  $('title-screen').classList.toggle('hidden', state.screen !== 'title');
  $('over-screen').classList.toggle('hidden', state.screen !== 'over');
  $('pause-screen').classList.toggle('hidden', state.screen !== 'paused');
  if (state.screen === 'over') {
    $('final-score').textContent = String(state.score);
    $('final-chain').textContent = String(state.chain.length - 1);
    $('final-longest').textContent = state.longest;
    $('final-best').textContent = String(state.best);
    $('final-words').textContent = state.chain.map((entry) => entry.word).join(' → ');
  }
}

/** Announce a screen change for screen readers. */
export function announce(message) {
  $('status').textContent = message;
}
