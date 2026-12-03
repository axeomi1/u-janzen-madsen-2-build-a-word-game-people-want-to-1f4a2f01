[![make.fun · u-janzen-madsen-2-build-a-word-game-people-want-to-1f4a2f01](https://make.fun/badge/u-janzen-madsen-2-build-a-word-game-people-want-to-1f4a2f01.svg)](https://make.fun/bounty/u-janzen-madsen-2-build-a-word-game-people-want-to-1f4a2f01?utm_source=github&utm_medium=readme&utm_campaign=u-janzen-madsen-2-build-a-word-game-people-want-to-1f4a2f01)
[![rank](https://make.fun/badge/u-janzen-madsen-2-build-a-word-game-people-want-to-1f4a2f01/axeomi1/u-janzen-madsen-2-build-a-word-game-people-want-to-1f4a2f01/rank.svg)](https://make.fun/bounty/u-janzen-madsen-2-build-a-word-game-people-want-to-1f4a2f01/leaderboard?utm_source=github&utm_medium=readme&utm_campaign=u-janzen-madsen-2-build-a-word-game-people-want-to-1f4a2f01)
[![reward](https://make.fun/badge/u-janzen-madsen-2-build-a-word-game-people-want-to-1f4a2f01/axeomi1/u-janzen-madsen-2-build-a-word-game-people-want-to-1f4a2f01/reward.svg)](https://make.fun/bounty/u-janzen-madsen-2-build-a-word-game-people-want-to-1f4a2f01?utm_source=github&utm_medium=readme&utm_campaign=u-janzen-madsen-2-build-a-word-game-people-want-to-1f4a2f01)

# WORDCHAIN — The Last-Letter Gambit

A small, complete, original word game that runs in desktop Chrome from static
files — no install, no network. Built for the make.fun bounty
[Build a Word Game People Want to Play](https://make.fun/bounty/u-janzen-madsen-2-build-a-word-game-people-want-to-1f4a2f01).

## The wordplay at its heart

Every word must begin with the **last letter** of the word before it — a
last-letter chain. That alone is a pleasant word hunt; three twists turn it
into a game with real tension:

1. **Cursed letter** — each level bans one letter from every word. The chain
   you were planning suddenly needs a detour.
2. **Gold letter** — words using it score ×2, so you hunt for the long way
   round instead of the obvious word.
3. **Shrinking clock + combo** — the timer loses a second per link (25s down
   to 9s), and every 3-word streak raises your combo multiplier (up to ×4).
   Long words (7+) earn +30.

## Rules

- A seed word opens the run (e.g. COMET — your word must start with T).
- Type any real word from the built-in wordbook (3–14 letters). No repeats.
- A word that breaks a rule (wrong starting letter, cursed letter, repeat,
  not in the wordbook, too short) costs **1 life**. Running out the clock
  costs 1 life too. **3 lives** per run.
- Every 5 words: new level, new cursed letter, new gold letter, less time.
- Game over at 0 lives. Best score is kept on the device.

## Controls

- **Keyboard:** type letters, **Enter** to submit, **Backspace** to delete,
  **P** to pause.
- **Mouse:** tap the on-screen letter keys, ENTER to submit, CLEAR to wipe.
- **Buttons:** START CHAINING / PLAY AGAIN / RESUME.

## Play it

```sh
node serve.ts   # serves game/ on http://localhost:8080
```

Open http://localhost:8080 — the title screen explains the rules, and the
game itself shows the curse, the gold letter, the next required letter, the
chain, the combo and the clock at all times. Fully offline: the wordbook
(~1,800 common English words) is embedded in `game/src/words.js`.

## Layout

- `game/index.html` + `game/style.css` — the page and its look
- `game/src/config.js` — tuning: lives, clock, scoring, curse/gold pools
- `game/src/words.js` — the embedded wordbook
- `game/src/state.js` — the rules engine (pure state, no DOM)
- `game/src/render.js` — paints state into the DOM
- `game/src/input.js` — keyboard + on-screen keys
- `game/src/shots.js` — staged screenshot scenes (`?shot=start|play|combo|end`)
- `game/src/main.js` — boot and the clock loop
- `main.ts` — hands game/ + screenshots/ in and writes dossier.json
- `screenshots/` — 4 real renders: title, play, combo, game over
