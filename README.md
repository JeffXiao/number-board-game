# 数学十字谜 (Math Crosswords)

A crossword-style arithmetic puzzle game. Fill the grid with numbers so every horizontal and vertical equation holds.

Live site: https://jeffxiao.github.io/number-board-game/

Open `index.html` in a browser to play — no build step, no server needed.

## How to play

- Tap a blank cell, then tap a number tile from the bank below — or drag a tile into a cell.
- Every equation must hold: e.g. 3 + 5 = 8, 12 + 23 = 35.
- Multiplication and addition are commutative (5 × 7 and 7 × 5 both count); division swaps divisor and quotient (18 ÷ 9 = 2 and 18 ÷ 2 = 9 both count).
- A wrong number stays in its cell, marked red — tap the cell to take it back, or drag a tile onto it to replace it. An equation is only flagged wrong once it is filled and its numbers don't match.
- 5 mistakes ends the round.

## Features

- Four difficulties: easy, medium, hard, expert (up to 11×11, numbers up to 150)
- Sort the number bank, undo one step at a time, reset the round, pause, hints
- Timer, a sound toggle for the casino-style placement sound and win jingle
- A fresh random puzzle every time you open it

## Run locally

No build step, no dependencies, nothing to install — the game is plain HTML, CSS and classic scripts.

```sh
cd number-board-game
python3 -m http.server 8000
```

Then open http://localhost:8000/ in a browser. Any static server works; Python 3 ships with macOS, so there is nothing extra to install. If port 8000 is already taken, use any free port, e.g. `python3 -m http.server 8124`, and open http://localhost:8124/ instead.

Opening the file directly also works — double-click `index.html` (or `open index.html` on a Mac) — because the scripts are classic scripts with no build step and no local fetches. The server route is still the one to use for debugging: DevTools maps the files cleanly and the page has a real origin.

Two local-run gotchas:

- The Daily puzzle for a date is seeded from the date plus the site host, so the board dealt for today on `localhost` is different from the one on `jeffxiao.github.io` — same date, same board only on the same site.
- Language choice, registered names and finished Daily dates live in `localStorage` under the page's origin, so progress on `localhost` is separate from progress on the live site.

Quick syntax check after editing a module (needs Node.js):

```sh
for f in js/*.js; do node --check "$f"; done
```

### Run the unit tests

There is no test runner to install — the suite lives in `js/tests.js` and runs in the page:

1. Serve the game as above and open http://localhost:8000/#/tests — the suite runs automatically and the summary line reports the count.
2. Press **Run again** to re-run the whole suite in place.
3. There is deliberately no link to the tests from the landing page — the `#/tests` route is the only way in.

Verified 2026-12-05 against this copy, served locally: **176 of 176 tests passed**.

## Debug

### In Chrome DevTools

1. Serve the game and open http://localhost:8000/ in Chrome.
2. Open DevTools with F12 (Windows/Linux) or Cmd+Option+I (Mac), or right-click the page and pick **Inspect**.
3. **Sources** tab: the game files are under `localhost:8000/js/` — classic scripts loaded in dependency order (`config.js` → `i18n.js` → `ops.js` → `puzzle.js` → `solver.js` → `daily.js` → `player.js` → `audio.js` → `state.js` → `drag.js` → `view.js` → `main.js` → `calendar.js` → `tests.js` → `nav.js`). Click a file, then a line number to set a breakpoint — for a move, break in `placeTile` in `js/state.js`; for generation, break in `generate` in `js/puzzle.js`.
4. **Console** tab: the game exposes everything on the global `MC` object, so you can poke at the logic live:
   - `MC.CONFIG` — the frozen config (caps, limits, storage keys; `MAX_MISTAKES` is 5).
   - `MC.runUnitTests()` — runs the whole suite and returns an array of `{ suite, name, pass, error }` results; pass a suite name to run one suite, e.g. `MC.runUnitTests("Solver")` (verified: 6 of 6 passed).
   - `MC.Puzzle.generate(...)`, `MC.Solver.findSolution(...)`, `MC.createGame({...})` — drive the generator, solver and a fresh game object directly from the console.
   - Note: the live game on screen is a closure inside `main.js` and is not on `window.MC` — to inspect live round state, break in `js/state.js` or `js/view.js` and read the Scope panel, rather than reaching for a global.
5. **Network** tab: the only external request the game makes is the Baloo 2 font from Google Fonts. If that request fails (offline, or a sandbox proxy), the game still works on a fallback font — a failed font fetch is not a game error.
6. **Application** tab → Local Storage: the keys to inspect are `math-crossword-lang`, `math-crossword-daily-done`, and the player registry. Stored values are untrusted input — the game validates them at the boundary — so a hand-edited value degrades to a safe default rather than breaking the game; clearing them resets language, Daily progress and registration on that origin.

### Debugging the logic without the page

The same `MC.runUnitTests()` entry point is what the `#/tests` view calls, so a failing suite can be reproduced from the console without clicking through the game: run one suite by name, read the `error` field on the failing entry, and set a breakpoint in the module it points at. All test fixtures use obviously fake data (e.g. `math-crossword-player-test` as the scratch registry key), never a real name — and the tests never register a real name or mark a real Daily date done.
