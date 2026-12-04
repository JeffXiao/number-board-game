/* 数学十字谜 — unit tests.
   A tiny dependency-free harness plus the suites for the most
   recent rule changes:

   1. Calendar bold dates — today and every earlier date render
      bold (the "past" class); future dates keep regular weight.
      The tests call the real predicate the renderer uses
      (MC.Calendar.isPastOrTodayOn, exposed by calendar.js) and
      also check the rendered month grid cell by cell — the grid
      the real renderCalendar produces: in the page that is the
      live #calGrid; in a headless run with no DOM to render
      into, a minimal element fixture (below) stands in for the
      document so renderCalendar still renders for real and the
      test inspects its actual output. The stylesheet check
      reads the .cal-day.past rule through the CSSOM in the
      page, and headlessly parses the very stylesheet text
      calendar.js injects into the page (MC.Calendar.dayCssText)
      — the same source either way, never a copy.

   2. Cumulative mistakes — a counted mistake is never un-counted
      by taking a tile back or by undo; mistakes add up to 5/5,
      the round is then lost and cannot be undone back into play,
      and "Try again" (restartSame) restarts the SAME arrangement
      at 0/5. The tests drive the real state owner (MC.createGame)
      on a fixed one-equation board — 7 × □ = □ with tiles 8, 50
      and 56 — replaying the reported scenario: 7 × 8 = 50 counts
      1/5, and taking the 50 back must leave the counter at 1/5.

   3. Daily completion — once a Daily round is won, the end
      overlay offers a Continue button (back to the calendar)
      and the top-left back arrow is removed. Both are driven by
      the one verdict the view reads, game.isDailyWin(), so the
      tests pin that verdict on the real state owner: true only
      for a won round that carries a daily key — never for a
      practice win, a daily loss, or a round still in play — and
      check the Continue button itself in the page's markup.

   4. Landing page — no Unit tests link — the landing page
      (viewMain) carries no link or button to the tests and no
      "Unit tests" text at all, while the suite itself still
      exists: the #/tests view (viewTests) stays in the page,
      outside the landing view, and MC.runUnitTests /
      MC.showTests still run it via the #/tests route.

   5. Registration gate — playing requires a registered name:
      while MC.Player has no name, the gate main.js exposes
      (MC.RegistrationGate) blocks entry, a tap on the Daily or
      Practice card opens the register popup instead of
      navigating and leaves the tapped mode waiting as the
      pending destination, and cancelling the popup drops that
      destination. Once a name is registered the gate lets
      every tap straight through. The tests branch on the
      device's actual registry state and pin the correct
      behaviour for that state, so they pass whether or not a
      name is already saved on the device running them — and
      they never register a name themselves.

   6. Continue to the previous unpracticed date — after a
      Daily round is completed, Continue sends the player back
      to the calendar landed on the previous date that has not
      been practiced yet: the nearest earlier unfinished day,
      computed by the Daily module's walk
      (MC.Daily.previousUnfinishedBefore, the pure core the
      real previousUnfinishedKey judges with) and shown by the
      calendar when main.js names it through
      MC.setCalendarTarget — that date's month on show, the
      date itself highlighted ("suggested") and tappable. The
      walk tests pin the day arithmetic against fixed finished
      sets; the calendar test drives the real target plumbing
      and hands the calendar back to a plain opening afterwards
      (whose own landing suite 8 pins).

   7. Chosen date kept and highlighted — the date the player
      chooses on the calendar (a tap on a day cell, which calls
      the same chooseDate MC.setCalendarChosen wraps) is kept
      by calendar.js (MC.Calendar.chosenKey) and highlighted
      ("chosen") whenever its month is on show: stepping to the
      previous month and back with the calendar's own buttons
      never drops it, and reopening the calendar lands back on
      the chosen date's month instead of resetting to the
      current month. The tests drive the real plumbing through
      MC.setCalendarChosen / MC.showCalendar and the real
      prev/next buttons, and clear the choice afterwards so the
      plain opening the other suites rely on is restored.

   8. Daily button highlights the next date to play — tapping
      Daily (a plain calendar opening: no Continue target
      named, no chosen date kept) must itself point at the one
      next date to play: today itself while today is not done,
      and only once today is done the nearest earlier
      unfinished day (MC.Daily.nextDateToPlay). showCalendar
      lands on its month and rings its cell ("suggested"),
      tappable. The tests derive the expectation from the real
      finished set, so they pin the wiring for whatever state
      the device is in; they also pin the landing order around
      it — a still-playable chosen date keeps its landing, and
      a Continue target still wins over the automatic
      suggestion.

   9. One highlighted date — the calendar never highlights two
      dates at once (the player's report: on the November 2026
      calendar the 28th showed framed as today and the 26th was
      ringed as the previous unpracticed day, both at once).
      The pure choice (MC.Daily.nextDateToPlayFrom) is pinned
      against fixed finished sets: today unfinished names
      today; today finished names the nearest earlier
      unfinished day; everything finished leaves nothing. And
      on a plain opening the rendered month carries exactly
      one highlighted cell — the suggested one — while today
      carries no frame of its own: its "today" style no longer
      draws a border, and the frame (ring and accent border)
      lives on the suggested/chosen rule alone.

   10. Security — untrusted input — the boundaries the
      security audit verified (and the fixes it ordered) are
      pinned so they cannot silently regress: a hostile player
      name renders as text and never as markup, the duplicate
      check and registration agree on overlong names, a bogus
      cell key placed at the state owner does nothing, a total
      puzzle-generation failure starts no round (and a single
      failure is retried into a started round), and the
      already-safe validators keep rejecting bad dates,
      languages and difficulties. All fixture data is obviously
      fake — never a real name or address.

   11. Puzzle generation — seeded generation is deterministic
      (same seed, same board; seed 0 included), deals the right
      board size and equation count on all four difficulties,
      obeys the one-given rule on every seeded puzzle (no
      result cell is ever a given, at most one given per
      equation, and a given is always an operand), shows two
      fewer givens than the largest valid set at every
      difficulty (Dec 1, 2026: the game felt too easy — at
      least two equations always start with no prefilled
      number), keeps every
      answer inside the difficulty's range with every equation
      holding, and uses only the difficulty's operations (hard
      and expert use all four). buildBoard's contract is pinned
      too (row-major blank keys, one tile per blank, the tile
      values are exactly the blank answers, tile ids unique
      with id === orig), an unknown difficulty generates
      nothing, fresh unseeded puzzles are valid, and generated
      boards are solvable by the real solver.

   12. State actions — the play actions of the state owner on
      suite 2's fixed board: replacing a filled cell frees the
      old tile, dropping a cell on the bank returns its tile
      and selects the cell, moveOrSwap moves (carrying the
      tile index) and swaps and is a no-op for a same-cell,
      empty-source, given-target or paused move, undo restores
      tiles / hints / red marks / selection (never mistakes)
      and reopens a won round, pause blocks input and resumes
      without resetting mistakes, the reset confirmation
      blocks input while open, changes nothing when cancelled
      and clears the round keeping the same answers when
      confirmed, sorting toggles both ways without a history
      entry, hints fill one correct cell (and undoing a hint
      restores the hint count), an uncompletable board answers
      a hint with the right toast and no hint spent, formatTime
      is pinned at its boundaries, and placeTile ignores used
      tiles and advances to the first blank when nothing is
      selected.

   13. Daily keys and site-seeded deals — date keys round-trip
      through keyForDate/dateForKey (leap day and year
      boundaries included), dateForKey rejects every malformed
      or nonexistent key, future/playable/done verdicts behave
      at today, and a Daily board is fixed by the date AND the
      site (Dec 1, 2026, at the player's request): the seed
      mixes the date key with the serving host, so dealing the
      same date twice through the real state owner — even from
      two separate game instances, as two visits would — deals
      the identical board, a different date deals a different
      board, the same date dealt for a different (fake) site
      deals a different board, and an invalid key seeds
      nothing. Practice deals stay random. No test here marks
      a real date done: markDone is only ever called with
      invalid keys, which it must refuse quietly.

   14. Registration (pure) — the registry factory on a
      scratch storage key ("math-crossword-player-test"),
      removed after every test so the player's real names are
      never touched: adding, the case/space-insensitive
      duplicate check (with the pinned exception that inner
      double spaces are NOT ignored), empty and overlong
      names (sliced to the limit, and an overlong re-typing
      of a registered name is a duplicate), trimming, list()
      returning a copy, independent registries per key,
      persistence across instances, and tampered storage —
      a mixed-type JSON array keeps only its real names, a
      bare plain name still counts as one registration, and
      JSON-shaped corruption ("{{{" or a bare 42) registers
      nobody.

   15. i18n — the two language tables carry exactly the same
      keys with the same kinds of values (functions stay
      functions, strings stay strings, the weekday table has
      seven entries in both), an unknown code is refused
      without moving the language, switching to Chinese
      translates the title and menu and switching back
      restores them, every key translates to a defined value,
      and the choice persists to its localStorage key (the
      original language is always restored afterwards).

   16. Operations table — the one op table behind generation,
      judging and the solver: holds() true and false cases per
      operation, the display symbols, commutativity of + and
      ×, the divisor/quotient swap for ÷, division by zero
      never holding, neededValue for every position of every
      operation (including the impossible ones), fill()
      agreeing/disagreeing/bounds/no-known-values behaviour,
      and the shared utilities (randomInt edges, shuffle
      preserving the multiset without mutating its input,
      divisorsIn, factorPairOf, cellKey).

   17. Solver — findSolution on suite 2's fixed board: an
      empty board solves to the one completion, a placed
      operand is respected, a wrong result makes the board
      unsolvable unless that cell is ignored (ignoreKeys),
      the exhausted flag stays false on quick solves, real
      generated boards solve with every equation holding, and
      a fully filled wrong board has no solution.

   18. Calendar rendering — the rendered month itself:
      stepping with the real prev/next buttons moves the
      title month (across a year boundary, and forward past
      the current month), the grid is always whole weeks of
      28–42 cells, finished and future days are disabled
      buttons carrying their date key while playable days are
      enabled buttons carrying theirs, spill-over days are
      plain spans marked "outside", the weekday headers
      follow the language, and a finished date the player
      chose keeps its "chosen" ring (that last check branches
      on the device actually having a finished date).

   19. Nav routes — the pure hash-route lookup (MC.Nav.
      routeForHash): the four real routes resolve to their
      views and everything else — unknown paths, extra path
      segments, different case — falls back to the menu. The
      navigation itself is deliberately NOT exercised: calling
      showView from a test would hide the tests view mid-run.

   20. Difficulty memory — Daily and Practice remember their
      own last difficulty: saving one mode leaves the other
      alone, a bogus difficulty is ignored, a saved choice
      survives a fresh read from storage, and with the storage
      key removed both modes fall back to the configured
      defaults. Every test records the device's real choices
      first and restores them afterwards.

   21. Audio — the sound switch: toggle() flips the state
      and returns the new one (twice returns to the start),
      and the chip and win sounds never throw — with sound
      off, or where no AudioContext exists at all. The
      original on/off state is restored after every test.

   22. Daily card goes straight to today's game — tapping
      the menu's Daily card deals today's puzzle directly
      while today is still unfinished, and opens the calendar
      only once today is finished (Dec 4, 2026, at the
      player's request — the same rule the Sudoku game
      follows). The choice is main.js's MC.DailyCard.
      destination, in the registration gate's destination
      shape; the tests derive the expectation from the
      device's real finished set, so they pin the choice in
      whatever state the device is in. The card click itself
      is deliberately NOT exercised on a registered device:
      following it would navigate the tests view away mid-run
      (the unregistered click, which the gate blocks safely,
      is pinned in suite 5).

   The suites run in the page: open #/tests directly — there
   is no link to it on the landing page. MC.runUnitTests is
   also exposed so the same suites can be driven headlessly;
   pass a suite name to run only that suite. */
(function (global) {
  "use strict";
  const MC = global.MC || (global.MC = {});

  /* ================= tiny harness ================= */
  const tests = [];
  function test(suite, name, fn) { tests.push({ suite: suite, name: name, fn: fn }); }
  function fail(message) { throw new Error(message); }
  function assertTrue(value, message) { if (value !== true) fail(message || ("expected true, got " + value)); }
  function assertFalse(value, message) { if (value !== false) fail(message || ("expected false, got " + value)); }
  function assertEqual(actual, expected, message) {
    if (actual !== expected) fail((message || "values differ") + " — expected " + expected + ", got " + actual);
  }
  function assertDeepEqual(actual, expected, message) {
    let a = JSON.stringify(actual), e = JSON.stringify(expected);
    if (a !== e) fail((message || "values differ") + " — expected " + e + ", got " + a);
  }

  function runUnitTests(onlySuite) {
    let results = [];
    tests.forEach(function (entry) {
      if (onlySuite && entry.suite !== onlySuite) return;
      try {
        entry.fn();
        results.push({ suite: entry.suite, name: entry.name, pass: true, error: null });
      } catch (error) {
        results.push({ suite: entry.suite, name: entry.name, pass: false, error: String(error && error.message ? error.message : error) });
      }
    });
    return results;
  }

  /* ================= headless DOM fixture =================
     In the page, the calendar tests use the real document. In a
     headless run whose document stub has no calendar elements
     at all, there is nothing for the real renderCalendar to
     render into — so the tests install this minimal element
     fixture as the document's element factory and id registry,
     and renderCalendar builds its grid out of these elements
     exactly as it builds it out of real ones. The fixture only
     models the DOM surface calendar.js touches (children,
     className/classList, dataset, attributes, textContent);
     every rendering decision stays in calendar.js, and the
     grid test below inspects the fixture grid the same way it
     inspects the live one. In the page the fixture never
     installs: #calGrid already exists there. */
  function FakeElement(tag) {
    let self = this;
    this.tagName = String(tag || "div").toUpperCase();
    this.children = [];
    this.dataset = {};
    this.attributes = {};
    this.disabled = false;
    this.type = "";
    this._classes = new Set();
    this._text = "";
    this.classList = {
      add: function () { for (let i = 0; i < arguments.length; i++) self._classes.add(arguments[i]); },
      remove: function (name) { self._classes.delete(name); },
      contains: function (name) { return self._classes.has(name); },
      toggle: function (name, force) {
        let want = force === undefined ? !self._classes.has(name) : !!force;
        if (want) self._classes.add(name); else self._classes.delete(name);
        return want;
      }
    };
    Object.defineProperty(this, "className", {
      get: function () { return Array.from(self._classes).join(" "); },
      set: function (value) {
        self._classes = new Set(String(value || "").split(/\s+/).filter(Boolean));
      }
    });
    Object.defineProperty(this, "textContent", {
      get: function () { return self._text; },
      set: function (value) {
        self._text = value == null ? "" : String(value);
        if (self._text === "") self.children.length = 0;
      }
    });
  }
  FakeElement.prototype.appendChild = function (child) { this.children.push(child); return child; };
  FakeElement.prototype.setAttribute = function (name, value) { this.attributes[name] = String(value); };
  FakeElement.prototype.getAttribute = function (name) {
    return Object.prototype.hasOwnProperty.call(this.attributes, name) ? this.attributes[name] : null;
  };
  FakeElement.prototype.addEventListener = function () {};

  let domFixtureInstalled = false;
  function installDomFixture() {
    if (domFixtureInstalled) return;
    domFixtureInstalled = true;
    let byId = {
      calTitle: new FakeElement("h2"),
      calGrid: new FakeElement("div")
    };
    let originalGetElementById = document.getElementById;
    document.getElementById = function (id) {
      if (Object.prototype.hasOwnProperty.call(byId, id)) return byId[id];
      return originalGetElementById ? originalGetElementById.call(document, id) : null;
    };
    document.createElement = function (tag) { return new FakeElement(tag); };
  }
  if (typeof document !== "undefined" && document.getElementById && !document.getElementById("calGrid")) {
    installDomFixture();
  }

  /* a tiny brace-aware CSS rule reader, for the headless
     stylesheet check: it parses the actual stylesheet text
     (MC.Calendar.dayCssText — the text calendar.js injects
     into the page) into selector/body pairs, recursing into
     @media blocks */
  function parseCssRules(cssText) {
    let text = String(cssText).replace(/\/\*[\s\S]*?\*\//g, "");
    let rules = [];
    let i = 0;
    while (i < text.length) {
      let open = text.indexOf("{", i);
      if (open === -1) break;
      let selector = text.slice(i, open).trim();
      let depth = 1, j = open + 1;
      while (j < text.length && depth > 0) {
        if (text[j] === "{") depth++;
        else if (text[j] === "}") depth--;
        j++;
      }
      let body = text.slice(open + 1, j - 1);
      if (selector.charAt(0) === "@") rules = rules.concat(parseCssRules(body));
      else if (selector) rules.push({ selector: selector.replace(/\s+/g, " "), body: body });
      i = j;
    }
    return rules;
  }
  function cssFontWeight(body) {
    let match = /font-weight\s*:\s*([^;]+)/.exec(body);
    return match ? match[1].trim() : "";
  }

  /* ================= suite 1: calendar bold dates ================= */
  const CAL = "Calendar bold dates";
  /* a pinned "today": Saturday 28 November 2026, mid-afternoon —
     the time of day must not change any verdict */
  const PINNED_TODAY = new Date(2026, 10, 28, 15, 30);

  test(CAL, "yesterday counts as past (bold)", function () {
    assertTrue(MC.Calendar.isPastOrTodayOn(new Date(2026, 10, 27), PINNED_TODAY));
  });
  test(CAL, "today counts as past at both ends of the day (bold)", function () {
    assertTrue(MC.Calendar.isPastOrTodayOn(new Date(2026, 10, 28, 0, 0), PINNED_TODAY), "start of today");
    assertTrue(MC.Calendar.isPastOrTodayOn(new Date(2026, 10, 28, 23, 59), PINNED_TODAY), "end of today");
  });
  test(CAL, "tomorrow is future (not bold)", function () {
    assertFalse(MC.Calendar.isPastOrTodayOn(new Date(2026, 10, 29, 0, 1), PINNED_TODAY));
  });
  test(CAL, "an earlier month is past and a later month is future", function () {
    assertTrue(MC.Calendar.isPastOrTodayOn(new Date(2026, 9, 31), PINNED_TODAY), "Oct 31");
    assertFalse(MC.Calendar.isPastOrTodayOn(new Date(2026, 11, 1), PINNED_TODAY), "Dec 1");
  });
  test(CAL, "the rule holds across a year boundary", function () {
    let newYear = new Date(2027, 0, 1, 9, 0);
    assertTrue(MC.Calendar.isPastOrTodayOn(new Date(2026, 11, 31), newYear), "Dec 31 2026 vs Jan 1 2027");
    assertTrue(MC.Calendar.isPastOrTodayOn(new Date(2027, 0, 1), newYear), "Jan 1 itself");
    assertFalse(MC.Calendar.isPastOrTodayOn(new Date(2027, 0, 2), newYear), "Jan 2 2027");
  });
  test(CAL, "every cell of the rendered month carries 'past' exactly when its date is today or earlier", function () {
    MC.showCalendar(); /* freshly rendered, on whatever month the opening lands */
    let grid = document.getElementById("calGrid");
    let title = document.getElementById("calTitle");
    assertTrue(!!grid && !!title, "calendar grid and title exist");
    let now = new Date();
    /* the month on show, read back from the rendered title:
       an opening may land on the previous unpracticed date's
       month rather than the current one */
    let shown = null;
    for (let offset = -14; offset <= 2 && !shown; offset++) {
      let candidate = new Date(now.getFullYear(), now.getMonth() + offset, 1);
      if (title.textContent === candidate.toLocaleDateString(MC.i18n.translate("locale") || "en-US",
        { month: "long", year: "numeric" })) shown = candidate;
    }
    assertTrue(!!shown, "the title names a month near today (" + title.textContent + ")");
    let first = new Date(shown.getFullYear(), shown.getMonth(), 1);
    let cursor = new Date(shown.getFullYear(), shown.getMonth(), 1 - first.getDay());
    assertTrue(grid.children.length > 0, "grid has cells");
    for (let i = 0; i < grid.children.length; i++) {
      let date = new Date(cursor.getFullYear(), cursor.getMonth(), cursor.getDate());
      let expected = MC.Calendar.isPastOrTodayOn(date, now);
      assertEqual(grid.children[i].classList.contains("past"), expected,
        "cell " + i + " (" + date.toDateString() + ") past class");
      cursor.setDate(cursor.getDate() + 1);
    }
  });
  test(CAL, "the stylesheet bolds .cal-day.past and does not bold future days", function () {
    let pastWeight = null, futureWeight = null;
    /* in the page: read the live stylesheets through the CSSOM —
       the day-cell rules are the <style> calendar.js injected */
    for (let s = 0; s < document.styleSheets.length; s++) {
      let rules;
      try { rules = document.styleSheets[s].cssRules; } catch (error) { continue; }
      if (!rules) continue;
      for (let r = 0; r < rules.length; r++) {
        if (rules[r].selectorText === ".cal-day.past") pastWeight = rules[r].style.fontWeight;
        if (rules[r].selectorText === "button.cal-day.done, button.cal-day.future" ||
            rules[r].selectorText === ".cal-day.future") futureWeight = rules[r].style.fontWeight;
      }
    }
    if (pastWeight === null && MC.Calendar && typeof MC.Calendar.dayCssText === "string") {
      /* headless: no CSSOM exists to read, so parse the very
         stylesheet text calendar.js injects into the page —
         the same source, checked the same way */
      let rules = parseCssRules(MC.Calendar.dayCssText);
      for (let r = 0; r < rules.length; r++) {
        if (rules[r].selector === ".cal-day.past") pastWeight = cssFontWeight(rules[r].body);
        if (rules[r].selector === "button.cal-day.done, button.cal-day.future" ||
            rules[r].selector === ".cal-day.future") futureWeight = cssFontWeight(rules[r].body);
      }
    }
    assertTrue(pastWeight === "700" || pastWeight === "bold", ".cal-day.past is bold (found: " + pastWeight + ")");
    assertTrue(futureWeight !== "700" && futureWeight !== "bold", "future days are not bolded (found: " + futureWeight + ")");
  });

  /* ================= suite 2: cumulative mistakes ================= */
  const MIS = "Cumulative mistakes";
  const KEY_A = "0,2";   /* the □ in 7 × □ */
  const KEY_RES = "0,4"; /* the □ after = */

  /* one fixed equation, 7 × □ = □, with the screenshot's tiles:
     8 (correct operand), 50 (the wrong result), 56 (the correct
     result). buildBoard returns a fresh board on every call, the
     way the real Puzzle module does. */
  function makeTestGame(onDailyWin) {
    let eq = {
      dir: "H", r: 0, c: 0, op: "*",
      cells: [{ r: 0, c: 0 }, { r: 0, c: 1 }, { r: 0, c: 2 }, { r: 0, c: 3 }, { r: 0, c: 4 }],
      pa: { r: 0, c: 0 }, pb: { r: 0, c: 2 }, pres: { r: 0, c: 4 }
    };
    let puzzleStub = {
      generate: function () { return { values: { "0,0": 7, "0,2": 8, "0,4": 56 }, eqs: [eq], blanks: { "0,2": true, "0,4": true } }; },
      buildBoard: function () {
        return {
          cellMap: {
            "0,0": { type: "num", answer: 7, blank: false, filled: false, value: null, tileIdx: null },
            "0,1": { type: "op", symbol: "×" },
            "0,2": { type: "num", answer: 8, blank: true, filled: false, value: null, tileIdx: null },
            "0,3": { type: "eq", symbol: "=" },
            "0,4": { type: "num", answer: 56, blank: true, filled: false, value: null, tileIdx: null }
          },
          rows: 1, cols: 5, maxDigits: 2,
          blankKeys: [KEY_A, KEY_RES],
          tiles: [
            { id: 0, value: 8, used: false, orig: 0 },
            { id: 1, value: 50, used: false, orig: 1 },
            { id: 2, value: 56, used: false, orig: 2 }
          ]
        };
      }
    };
    let game = MC.createGame({
      puzzle: puzzleStub,
      solver: MC.Solver,
      audio: { playChip: function () {}, playWin: function () {} },
      translate: MC.i18n.translate,
      onDailyWin: onDailyWin || null
    });
    game.setListener(function () {});
    game.newGame("medium");
    return game;
  }
  function place(game, value, key) {
    let tiles = game.state().tiles;
    for (let i = 0; i < tiles.length; i++) {
      if (!tiles[i].used && tiles[i].value === value) { game.placeTileAt(i, key); return; }
    }
    fail("no unused tile with value " + value);
  }
  function mistakesOf(game) { return game.state().mistakes; }
  /* the reported scenario: 7 × 8 = 50 — one completed, wrong equation */
  function makeOneMistake(game) {
    place(game, 8, KEY_A);
    place(game, 50, KEY_RES);
  }

  test(MIS, "an incomplete equation counts no mistake", function () {
    let game = makeTestGame();
    place(game, 50, KEY_RES); /* a lone result: nothing to judge yet */
    assertEqual(mistakesOf(game), 0);
    assertFalse(game.isOver(), "round still running");
  });
  test(MIS, "completing 7 × 8 = 50 counts exactly one mistake", function () {
    let game = makeTestGame();
    place(game, 8, KEY_A);
    assertEqual(mistakesOf(game), 0, "still incomplete before the result lands");
    place(game, 50, KEY_RES);
    assertEqual(mistakesOf(game), 1);
    assertFalse(game.isOver(), "round continues at 1/5");
  });
  test(MIS, "taking the wrong tile back keeps the count at 1/5", function () {
    let game = makeTestGame();
    makeOneMistake(game);
    game.takeBack(KEY_RES);
    assertEqual(game.state().cellMap[KEY_RES].filled, false, "the 50 is back in the bank");
    assertEqual(mistakesOf(game), 1, "the mistake stays counted");
  });
  test(MIS, "undoing the wrong placement keeps the count at 1/5", function () {
    let game = makeTestGame();
    makeOneMistake(game);
    game.undo();
    assertEqual(game.state().cellMap[KEY_RES].filled, false, "undo removed the 50");
    assertEqual(mistakesOf(game), 1, "undo never rewinds the mistake count");
  });
  test(MIS, "mistakes accumulate across take-backs: 1/5, 2/5, 3/5, 4/5, 5/5", function () {
    let game = makeTestGame();
    makeOneMistake(game);
    assertEqual(mistakesOf(game), 1);
    game.takeBack(KEY_RES);
    place(game, 50, KEY_RES);
    assertEqual(mistakesOf(game), 2, "breaking the same equation again counts again");
    game.takeBack(KEY_RES);
    assertEqual(mistakesOf(game), 2, "the second take-back keeps 2/5 too");
    place(game, 50, KEY_RES);
    assertEqual(mistakesOf(game), 3);
    assertFalse(game.isOver(), "the round survives 3/5 — the old limit no longer ends it");
    game.takeBack(KEY_RES);
    place(game, 50, KEY_RES);
    assertEqual(mistakesOf(game), 4);
    assertFalse(game.isOver(), "the round is still alive at 4/5");
    game.takeBack(KEY_RES);
    assertEqual(mistakesOf(game), 4, "the fourth take-back keeps 4/5 too");
    place(game, 50, KEY_RES);
    assertEqual(mistakesOf(game), 5);
  });
  test(MIS, "at 5/5 the round is lost and undo cannot step back into play", function () {
    let game = makeTestGame();
    makeOneMistake(game);
    for (let i = 0; i < 4; i++) { game.takeBack(KEY_RES); place(game, 50, KEY_RES); }
    assertEqual(mistakesOf(game), 5);
    assertTrue(game.isOver(), "round is over");
    assertEqual(game.endKind(), "lose");
    assertFalse(game.canUndo(), "undo is disabled on a lost round");
    game.undo();
    assertTrue(game.isOver(), "undo leaves the lost round lost");
    assertEqual(mistakesOf(game), 5, "count stays at 5/5");
  });
  test(MIS, "Try again restarts the same arrangement at 0/5", function () {
    let game = makeTestGame();
    let answersBefore = {};
    Object.keys(game.state().cellMap).forEach(function (k) {
      let cell = game.state().cellMap[k];
      if (cell.type === "num") answersBefore[k] = cell.answer;
    });
    let tilesBefore = game.state().tiles.map(function (t) { return t.value; }).sort(function (a, b) { return a - b; });
    makeOneMistake(game);
    for (let i = 0; i < 4; i++) { game.takeBack(KEY_RES); place(game, 50, KEY_RES); }
    assertEqual(mistakesOf(game), 5, "round lost at 5/5 before restarting");
    assertEqual(game.endKind(), "lose", "round lost before restarting");
    game.restartSame();
    assertEqual(mistakesOf(game), 0, "counter back to 0/5");
    assertFalse(game.isOver(), "round running again");
    assertEqual(game.endKind(), null);
    assertEqual(game.filledCount(), 0, "board cleared");
    assertTrue(game.state().tiles.every(function (t) { return !t.used; }), "every tile back in the bank");
    let answersAfter = {};
    Object.keys(game.state().cellMap).forEach(function (k) {
      let cell = game.state().cellMap[k];
      if (cell.type === "num") answersAfter[k] = cell.answer;
    });
    assertDeepEqual(answersAfter, answersBefore, "same board arrangement");
    assertDeepEqual(game.state().tiles.map(function (t) { return t.value; }).sort(function (a, b) { return a - b; }),
      tilesBefore, "same tiles");
    assertDeepEqual(game.state().blankKeys, [KEY_A, KEY_RES], "same blanks");
  });
  test(MIS, "after a mistake, solving correctly still wins and the mistake stays on the score", function () {
    let game = makeTestGame();
    makeOneMistake(game);
    game.takeBack(KEY_RES);
    place(game, 56, KEY_RES); /* 7 × 8 = 56 */
    assertTrue(game.isOver(), "round finished");
    assertEqual(game.endKind(), "win");
    assertEqual(mistakesOf(game), 1, "the earlier mistake is still counted");
  });
  test(MIS, "a fully correct board counts no mistake and wins", function () {
    let game = makeTestGame();
    place(game, 8, KEY_A);
    place(game, 56, KEY_RES);
    assertEqual(mistakesOf(game), 0);
    assertEqual(game.endKind(), "win");
  });

  /* ================= suite 3: daily completion =================
     Once a Daily round is won, the end overlay offers a Continue
     button (back to the calendar) and the top-left back arrow is
     removed. view.js drives both off the state owner's one
     verdict, game.isDailyWin(), so these tests pin that verdict
     on the real state owner — the same fixed 7 × □ = □ board,
     dealt as a Daily round for a pinned date — plus the button
     in the page's own markup. */
  const DAY = "Daily completion";
  const DAILY_KEY = "2026-11-28"; /* the pinned date, a Saturday */

  /* makeTestGame's fixed board, re-dealt as the pinned date's
     Daily round (the stub deals the same fixed board on every
     call — a real Daily deal's date-and-site determinism is
     pinned with the real generator in suite 13),
     with a recording onDailyWin so the tests can see the date
     being marked done */
  function makeDailyTestGame() {
    let wonKeys = [];
    let game = makeTestGame(function (key) { wonKeys.push(key); });
    game.newGame("medium", DAILY_KEY);
    return { game: game, wonKeys: wonKeys };
  }
  function solveBoard(game) {
    place(game, 8, KEY_A);
    place(game, 56, KEY_RES); /* 7 × 8 = 56 */
  }

  test(DAY, "a daily round still in play is not a completed daily", function () {
    let daily = makeDailyTestGame();
    assertEqual(daily.game.dailyKey(), DAILY_KEY, "the round carries the date's key");
    assertFalse(daily.game.isDailyWin(), "nothing played yet");
    place(daily.game, 8, KEY_A);
    assertFalse(daily.game.isDailyWin(), "half solved is not completed");
    assertFalse(daily.game.isOver(), "round still running");
  });
  test(DAY, "winning the daily round completes the day: isDailyWin, and the date is marked done", function () {
    let daily = makeDailyTestGame();
    solveBoard(daily.game);
    assertTrue(daily.game.isOver(), "round finished");
    assertEqual(daily.game.endKind(), "win");
    assertTrue(daily.game.isDailyWin(), "a won daily round is a completed daily");
    assertDeepEqual(daily.wonKeys, [DAILY_KEY], "the win was reported for the date");
  });
  test(DAY, "winning a practice round is not a completed daily (no Continue, arrow stays)", function () {
    let game = makeTestGame(); /* no daily key: a Main practice round */
    solveBoard(game);
    assertEqual(game.endKind(), "win");
    assertFalse(game.isDailyWin(), "a practice win carries no daily key");
  });
  test(DAY, "losing the daily round at 5/5 is not a completion (no Continue)", function () {
    let daily = makeDailyTestGame();
    makeOneMistake(daily.game);
    for (let i = 0; i < 4; i++) { daily.game.takeBack(KEY_RES); place(daily.game, 50, KEY_RES); }
    assertEqual(mistakesOf(daily.game), 5, "round lost at 5/5");
    assertEqual(daily.game.endKind(), "lose");
    assertFalse(daily.game.isDailyWin(), "a lost daily is not completed — Try again, not Continue");
    assertDeepEqual(daily.wonKeys, [], "the date was not marked done");
  });
  test(DAY, "the end overlay carries a Continue button, labelled in the current language", function () {
    let expected = { en: "Continue", zh: "继续" }[MC.i18n.language()];
    assertEqual(MC.i18n.translate("continueBtn"), expected, "the Continue label is translated");
    let btn = document.getElementById("continueBtn");
    if (!btn) return; /* headless stub without the game markup: the label check above still ran */
    assertTrue(!!btn.closest("#endOverlay"), "the button sits in the end overlay");
    /* its visibility follows isDailyWin (pinned by the tests
       above): shown on a completed daily, hidden otherwise —
       including in the delivered markup, where no round has
       been won yet */
    assertEqual(btn.classList.contains("hidden"), !liveGameIsDailyWin(),
      "the button is visible exactly when a completed daily is on screen");
  });
  /* whether the page's own live game currently shows a completed
     daily — the tests cannot ask main.js's game instance, so
     this reads the same outward signs the player sees: the end
     overlay on show with the win title up. In a fresh page (and
     in the headless stub) it is simply false. */
  function liveGameIsDailyWin() {
    let overlay = document.getElementById("endOverlay");
    let title = document.getElementById("endTitle");
    if (!overlay || !title || !overlay.classList || !overlay.classList.contains("show")) return false;
    return title.textContent === MC.i18n.translate("winTitle") &&
      !!document.getElementById("gameBackLink") &&
      document.getElementById("gameBackLink").classList.contains("hidden");
  }

  /* ================= suite 4: landing page — no Unit tests link =================
     The landing page must not offer the tests: no link, no
     button, no "Unit tests" wording inside viewMain. The suite
     itself is not removed — viewTests stays in the page outside
     the landing view, and the #/tests route still runs it via
     MC.showTests / MC.runUnitTests. In a headless stub with no
     landing markup the DOM checks skip (as the other suites'
     markup checks do); the existence checks still run. */
  const LAND = "Landing page — no Unit tests link";

  test(LAND, "the landing page has no Unit tests link or button", function () {
    assertTrue(document.getElementById("testsLink") === null, "no #testsLink element anywhere");
    let main = document.getElementById("viewMain");
    if (!main || typeof main.querySelectorAll !== "function") return; /* headless stub: no landing markup to inspect */
    let controls = main.querySelectorAll("a, button");
    for (let i = 0; i < controls.length; i++) {
      let href = controls[i].getAttribute ? (controls[i].getAttribute("href") || "") : "";
      assertTrue(href.indexOf("/tests") === -1 && href !== "#/tests",
        "landing control " + i + " does not link to the tests (href: " + href + ")");
      let text = (controls[i].textContent || "").trim().toLowerCase();
      assertTrue(text.indexOf("unit tests") === -1 && text.indexOf("unit test") === -1,
        "landing control " + i + " is not labelled as unit tests");
    }
    assertTrue(main.querySelectorAll(".tests-link").length === 0, "no .tests-link element on the landing page");
  });
  test(LAND, "the landing page shows no 'Unit tests' text at all", function () {
    let main = document.getElementById("viewMain");
    if (!main || typeof main.textContent !== "string") return; /* headless stub */
    assertTrue(main.textContent.toLowerCase().indexOf("unit tests") === -1,
      "the landing view's text contains no 'Unit tests'");
  });
  test(LAND, "the test suite itself still exists outside the landing page", function () {
    let view = document.getElementById("viewTests");
    if (!view) return; /* headless stub without the tests markup: the runner checks below still ran */
    let main = document.getElementById("viewMain");
    assertTrue(!!document.getElementById("testsList"), "the tests view still has its results list");
    assertTrue(!!document.getElementById("testsRunBtn"), "the tests view still has its Run again button");
    if (main && typeof main.contains === "function") {
      assertFalse(main.contains(view), "the tests view is not inside the landing view");
    }
  });
  test(LAND, "the suite still runs via the #/tests route helpers", function () {
    assertEqual(typeof MC.runUnitTests, "function", "MC.runUnitTests still exists");
    assertEqual(typeof MC.showTests, "function", "MC.showTests (called by nav.js for #/tests) still exists");
    /* run a different suite by name: filtered out of this suite,
       so this cannot recurse, and it proves the runner still works */
    let sample = MC.runUnitTests(CAL);
    assertTrue(Array.isArray(sample) && sample.length > 0, "the runner still returns results for another suite");
  });

  /* ================= suite 5: registration gate =================
     Playing requires a name registered on this device: while
     none is saved, tapping Daily or Practice pops up Register
     instead of entering the mode, and the tapped mode waits as
     the pending destination until a name is saved (cancel
     drops it). The gate is MC.RegistrationGate in main.js; the
     cards' click handlers and nav.js both go through it. */
  const REG = "Registration gate";

  function gate() { return MC.RegistrationGate; }
  function registerOverlayEl() { return document.getElementById("registerOverlay"); }
  function menuCard(href) {
    return typeof document.querySelector === "function" ? document.querySelector('.menu-card[href="' + href + '"]') : null;
  }
  function cancelPopup() {
    let cancel = document.getElementById("registerCancelBtn");
    if (cancel && typeof cancel.click === "function") cancel.click();
  }

  test(REG, "the gate exists and its verdict matches the registry", function () {
    assertTrue(!!gate(), "MC.RegistrationGate is exposed by main.js");
    assertEqual(typeof gate().requireRegistration, "function", "the gate can be asked");
    assertEqual(gate().isRegistered(), MC.Player.list().length > 0,
      "isRegistered is true exactly when a name is registered on this device");
  });
  test(REG, "a registered player is never blocked and no popup opens", function () {
    if (!gate().isRegistered()) return; /* the unregistered branch is pinned by the tests below */
    assertFalse(gate().requireRegistration({ type: "calendar" }), "Daily is not blocked");
    assertFalse(gate().requireRegistration({ type: "practice" }), "Practice is not blocked");
    let overlay = registerOverlayEl();
    if (overlay) assertFalse(overlay.classList.contains("show"), "the register popup stayed closed");
    assertEqual(gate().pendingDestination(), null, "no destination is left waiting");
  });
  test(REG, "an unregistered tap on Daily opens Register instead of entering", function () {
    if (gate().isRegistered()) return; /* registered devices take the branch above */
    let card = menuCard("#/calendar");
    let overlay = registerOverlayEl();
    if (!card || !overlay || typeof card.click !== "function") return; /* headless stub: no menu markup */
    /* the tap's destination is the Daily card's own choice
       (suite 22 pins it): today's game while today is
       unfinished, the calendar once today is done — either
       way it waits behind the popup, and the tap itself
       navigates nowhere */
    let expected = MC.DailyCard.destination();
    card.click();
    assertTrue(overlay.classList.contains("show"), "the register popup opened");
    assertTrue(global.location.hash !== "#/calendar", "the tap did not navigate to the calendar");
    assertTrue(global.location.hash !== "#/game", "the tap did not navigate to the game");
    let pending = gate().pendingDestination();
    assertTrue(!!pending && pending.type === expected.type, "the Daily tap's destination waits as the pending destination");
    if (expected.type === "daily") {
      assertEqual(pending.key, expected.key, "today's date waits with the destination");
    }
    cancelPopup();
    assertFalse(overlay.classList.contains("show"), "cancel closes the popup");
    assertEqual(gate().pendingDestination(), null, "cancel drops the waiting destination");
  });
  test(REG, "an unregistered tap on Practice opens Register instead of the game", function () {
    if (gate().isRegistered()) return;
    let card = menuCard("#/game");
    let overlay = registerOverlayEl();
    if (!card || !overlay || typeof card.click !== "function") return; /* headless stub */
    card.click();
    assertTrue(overlay.classList.contains("show"), "the register popup opened");
    assertTrue(global.location.hash !== "#/game", "the tap did not navigate to the game");
    let pending = gate().pendingDestination();
    assertTrue(!!pending && pending.type === "practice", "Practice waits as the pending destination");
    cancelPopup();
    assertFalse(overlay.classList.contains("show"), "cancel closes the popup");
    assertEqual(gate().pendingDestination(), null, "cancel drops the waiting destination");
  });
  test(REG, "an empty name cannot pass the gate: the popup stays open on the error", function () {
    if (gate().isRegistered()) return;
    let card = menuCard("#/game");
    let overlay = registerOverlayEl();
    let form = document.getElementById("registerForm");
    let input = document.getElementById("playerNameInput");
    let error = document.getElementById("registerError");
    if (!card || !overlay || !form || !input || !error || typeof card.click !== "function") return; /* headless stub */
    card.click();
    assertTrue(overlay.classList.contains("show"), "the register popup opened");
    input.value = "";
    if (typeof form.requestSubmit === "function") form.requestSubmit();
    else if (typeof form.dispatchEvent === "function") form.dispatchEvent(new Event("submit", { cancelable: true }));
    else { cancelPopup(); return; }
    assertTrue(overlay.classList.contains("show"), "the popup stays open — no name, no game");
    assertFalse(error.classList.contains("hidden"), "the empty-name error shows inside the popup");
    assertEqual(error.textContent, MC.i18n.translate("registerEmpty"), "the error is the empty-name message");
    let pending = gate().pendingDestination();
    assertTrue(!!pending && pending.type === "practice", "the destination still waits behind the popup");
    cancelPopup();
  });
  test(REG, "the gate call behind a Daily date tap blocks and holds the date", function () {
    if (gate().isRegistered()) return;
    /* MC.playDaily and nav.js enter a mode through exactly
       this call; the test drives the call itself rather than
       MC.playDaily, whose trip back to the menu would navigate
       the tests view away mid-run */
    let overlay = registerOverlayEl();
    if (!overlay) return; /* headless stub: no register markup */
    assertTrue(gate().requireRegistration({ type: "daily", key: "2026-11-28" }),
      "the gate blocked the entry");
    assertTrue(overlay.classList.contains("show"), "the register popup opened");
    let pending = gate().pendingDestination();
    assertTrue(!!pending && pending.type === "daily" && pending.key === "2026-11-28",
      "the tapped date waits as the pending destination");
    cancelPopup();
    assertEqual(gate().pendingDestination(), null, "cancel drops the waiting date");
  });

  /* ================= suite 6: Continue to previous unpracticed date =================
     After a Daily round is completed, Continue takes the
     player back to the calendar landed on the previous date
     that has not been practiced yet — the nearest earlier
     unfinished day — so they can tap it next. The walk is
     MC.Daily.previousUnfinishedBefore (the pure core of
     previousUnfinishedKey, which the Continue handler in
     main.js calls with the completed date's key); the landing
     is calendar.js consuming the target main.js names through
     MC.setCalendarTarget. */
  const CONT = "Continue to previous unpracticed date";

  /* a finished-set predicate over a fixed list of date keys,
     so the walk is pinned without touching the device's real
     finished dates */
  function doneSetPredicate(keys) {
    let set = {};
    keys.forEach(function (k) { set[k] = true; });
    return function (key) { return !!set[key]; };
  }
  function previousUnfinished(fromKey, doneKeys) {
    return MC.Daily.previousUnfinishedBefore(fromKey, doneSetPredicate(doneKeys));
  }

  test(CONT, "the day before a completed date is next when it is unpracticed", function () {
    assertEqual(previousUnfinished("2026-11-28", ["2026-11-28"]), "2026-11-27");
    assertEqual(previousUnfinished("2026-11-28", []), "2026-11-27",
      "the finished set is not even consulted for the first step back");
  });
  test(CONT, "finished days are skipped over, however many there are", function () {
    assertEqual(previousUnfinished("2026-11-28", ["2026-11-27"]), "2026-11-26");
    assertEqual(previousUnfinished("2026-11-28", ["2026-11-27", "2026-11-26", "2026-11-25"]), "2026-11-24");
  });
  test(CONT, "the walk crosses a month boundary", function () {
    assertEqual(previousUnfinished("2026-11-01", []), "2026-10-31");
    assertEqual(previousUnfinished("2026-11-01", ["2026-10-31", "2026-10-30"]), "2026-10-29");
    assertEqual(previousUnfinished("2026-03-01", []), "2026-02-28", "into a non-leap February");
    assertEqual(previousUnfinished("2028-03-01", []), "2028-02-29", "into a leap February");
  });
  test(CONT, "the walk crosses a year boundary", function () {
    assertEqual(previousUnfinished("2027-01-01", []), "2026-12-31");
    assertEqual(previousUnfinished("2027-01-01", ["2026-12-31"]), "2026-12-30");
  });
  test(CONT, "the result is always a real date earlier than the completed one", function () {
    let cases = [
      { from: "2026-11-28", done: [] },
      { from: "2026-11-28", done: ["2026-11-27", "2026-11-26"] },
      { from: "2026-01-01", done: ["2025-12-31"] },
      { from: "2026-06-15", done: ["2026-06-14", "2026-06-13", "2026-06-12", "2026-06-11"] }
    ];
    cases.forEach(function (c) {
      let result = previousUnfinished(c.from, c.done);
      assertTrue(typeof result === "string" && result < c.from,
        "result " + result + " is an earlier key than " + c.from);
      assertTrue(!!MC.Daily.dateForKey(result), "result " + result + " is a real date");
      assertTrue(c.done.indexOf(result) === -1, "result " + result + " is not a finished date");
    });
  });
  test(CONT, "when every earlier day in range is finished there is nothing to point at", function () {
    let allDone = function () { return true; };
    assertEqual(MC.Daily.previousUnfinishedBefore("2026-11-28", allDone), null,
      "a fully practiced look-back span yields no target (Continue then opens the current month)");
  });
  test(CONT, "a key that is not a real date has no previous unpracticed date", function () {
    assertEqual(previousUnfinished("not-a-date", []), null);
    assertEqual(previousUnfinished("2026-02-30", []), null, "February 30th does not exist");
    assertEqual(previousUnfinished("", []), null);
  });
  test(CONT, "the real previousUnfinishedKey never names the completed date or a finished one", function () {
    /* judged against the device's real finished set, whatever
       it holds: the verdicts that must hold for any state */
    let key = MC.Daily.previousUnfinishedKey(MC.Daily.todayKey());
    if (key === null) return; /* a full year of finished days: nothing to check */
    assertTrue(key < MC.Daily.todayKey(), "the target is earlier than today");
    assertFalse(MC.Daily.isDone(key), "the target is not a finished date");
    assertTrue(MC.Daily.isPlayable(key), "the target can actually be played");
  });
  test(CONT, "the calendar opens on the target's month with the target date highlighted", function () {
    assertEqual(typeof MC.setCalendarTarget, "function", "the calendar accepts a target date");
    /* a fixed target in the month before the current one, so
       the landing month provably differs from a plain opening */
    let now = new Date();
    let targetDate = new Date(now.getFullYear(), now.getMonth() - 1, 15);
    let targetKey = MC.Daily.keyForDate(targetDate);
    MC.setCalendarTarget(targetKey);
    MC.showCalendar();
    assertEqual(MC.Calendar.suggestedKey(), targetKey, "the target date is the suggested one");
    let title = document.getElementById("calTitle");
    let grid = document.getElementById("calGrid");
    assertTrue(!!title && !!grid, "calendar title and grid exist");
    let expectedTitle = targetDate.toLocaleDateString(MC.i18n.translate("locale") || "en-US",
      { month: "long", year: "numeric" });
    assertEqual(title.textContent, expectedTitle, "the calendar landed on the target's month");
    /* the target's own cell: a playable button carries the
       suggested highlight; if this device has that date
       finished already, its cell is a disabled one instead and
       only the month landing above applies */
    let targetCell = null;
    for (let i = 0; i < grid.children.length; i++) {
      if (grid.children[i].dataset && grid.children[i].dataset.date === targetKey) targetCell = grid.children[i];
    }
    if (targetCell) {
      assertTrue(targetCell.classList.contains("suggested"), "the target cell is highlighted for the next tap");
      assertTrue(targetCell.classList.contains("playable"), "the target cell is tappable");
    }
    /* a plain opening afterwards replaces the Continue target
       with its own suggestion: the next date to play, which
       the Daily button relies on (suite 8 pins that behaviour
       in full) */
    MC.setCalendarChosen(null);
    MC.showCalendar();
    let plainSuggestion = MC.Daily.nextDateToPlay();
    assertEqual(MC.Calendar.suggestedKey(), plainSuggestion,
      "a plain opening suggests the next date to play itself");
    if (plainSuggestion) {
      assertEqual(title.textContent, monthTitleOf(MC.Daily.dateForKey(plainSuggestion)),
        "the plain opening lands on its suggestion's month");
    } else {
      let currentTitle = new Date(now.getFullYear(), now.getMonth(), 1).toLocaleDateString(
        MC.i18n.translate("locale") || "en-US", { month: "long", year: "numeric" });
      assertEqual(title.textContent, currentTitle,
        "with nothing left unpracticed, a plain opening lands on the current month");
    }
  });

  /* ================= suite 7: chosen date kept and highlighted =================
     After the player clicks the calendar's previous button (or
     steps around the months at all), the date he chose must be
     kept and highlighted: calendar.js remembers the tapped date
     (chooseDate, also exposed as MC.setCalendarChosen), rings
     its cell with the "chosen" class on every render of its
     month, and lands reopenings on that month. */
  const KEEP = "Chosen date kept and highlighted";

  /* a fixed chosen date in the month before the current one, so
     its landing month provably differs from a plain opening —
     the same device suite 6 uses for its Continue target */
  function chosenFixture() {
    let now = new Date();
    let date = new Date(now.getFullYear(), now.getMonth() - 1, 15);
    return { now: now, date: date, key: MC.Daily.keyForDate(date) };
  }
  function monthTitleOf(date) {
    return new Date(date.getFullYear(), date.getMonth(), 1).toLocaleDateString(
      MC.i18n.translate("locale") || "en-US", { month: "long", year: "numeric" });
  }
  function cellForKey(grid, key) {
    for (let i = 0; i < grid.children.length; i++) {
      if (grid.children[i].dataset && grid.children[i].dataset.date === key) return grid.children[i];
    }
    return null;
  }
  /* leave the calendar as the other suites expect it: no chosen
     date, current month on show */
  function restorePlainCalendar() {
    MC.setCalendarChosen(null);
    MC.showCalendar();
  }

  test(KEEP, "choosing a date keeps it; a non-date is ignored and null clears it", function () {
    let f = chosenFixture();
    assertEqual(typeof MC.setCalendarChosen, "function", "the calendar accepts a chosen date");
    MC.setCalendarChosen(f.key);
    assertEqual(MC.Calendar.chosenKey(), f.key, "the chosen date is kept");
    MC.setCalendarChosen("not-a-date");
    assertEqual(MC.Calendar.chosenKey(), f.key, "a key that is not a real date changes nothing");
    MC.setCalendarChosen("2026-02-30");
    assertEqual(MC.Calendar.chosenKey(), f.key, "February 30th changes nothing either");
    MC.setCalendarChosen(null);
    assertEqual(MC.Calendar.chosenKey(), null, "null clears the choice");
    restorePlainCalendar();
  });
  test(KEEP, "the calendar opens on the chosen date's month with the date highlighted", function () {
    let f = chosenFixture();
    MC.setCalendarChosen(f.key);
    MC.showCalendar();
    let title = document.getElementById("calTitle");
    let grid = document.getElementById("calGrid");
    assertTrue(!!title && !!grid, "calendar title and grid exist");
    assertEqual(title.textContent, monthTitleOf(f.date), "the opening landed on the chosen date's month");
    let cell = cellForKey(grid, f.key);
    assertTrue(!!cell, "the chosen date's cell is on show");
    if (cell) assertTrue(cell.classList.contains("chosen"), "the chosen date is highlighted");
    restorePlainCalendar();
    /* with the choice cleared, the landing is the plain
       opening's again: the automatic suggestion's month when
       one exists (suite 8), else the current month */
    let suggestion = MC.Daily.nextDateToPlay();
    let expectedTitle = suggestion ? monthTitleOf(MC.Daily.dateForKey(suggestion)) : monthTitleOf(f.now);
    assertEqual(title.textContent, expectedTitle, "clearing the choice ends the chosen landing");
  });
  test(KEEP, "clicking the previous button and coming back keeps the chosen date highlighted", function () {
    let f = chosenFixture();
    MC.setCalendarChosen(f.key);
    MC.showCalendar(); /* lands on the chosen date's month (the month before the current one) */
    let prev = document.getElementById("calPrevBtn");
    let next = document.getElementById("calNextBtn");
    let title = document.getElementById("calTitle");
    let grid = document.getElementById("calGrid");
    if (!prev || !next || typeof prev.click !== "function" || typeof next.click !== "function") {
      /* headless stub without the real nav buttons: the kept
         state itself is still pinned, the stepping is not */
      assertEqual(MC.Calendar.chosenKey(), f.key, "the chosen date is kept");
      restorePlainCalendar();
      return;
    }
    prev.click(); /* the previous button: one month further back */
    let furtherBack = new Date(f.date.getFullYear(), f.date.getMonth() - 1, 1);
    assertEqual(title.textContent, monthTitleOf(furtherBack), "the previous button stepped the month back");
    assertEqual(MC.Calendar.chosenKey(), f.key, "the chosen date survives the previous button");
    next.click(); /* and back to the chosen date's month */
    assertEqual(title.textContent, monthTitleOf(f.date), "stepping back lands on the chosen month again");
    let cell = cellForKey(grid, f.key);
    assertTrue(!!cell && cell.classList.contains("chosen"),
      "the chosen date is still highlighted after the round trip");
    restorePlainCalendar();
  });
  test(KEEP, "reopening the calendar keeps the chosen date instead of resetting to the current month", function () {
    let f = chosenFixture();
    MC.setCalendarChosen(f.key);
    MC.showCalendar();
    MC.showCalendar(); /* a second, plain opening — no new choice, no Continue target */
    let title = document.getElementById("calTitle");
    let grid = document.getElementById("calGrid");
    assertTrue(!!title && !!grid, "calendar title and grid exist");
    assertEqual(title.textContent, monthTitleOf(f.date), "the reopening still lands on the chosen month");
    let cell = cellForKey(grid, f.key);
    assertTrue(!!cell && cell.classList.contains("chosen"), "the chosen date is still highlighted");
    restorePlainCalendar();
  });
  test(KEEP, "the stylesheet rings .cal-day.chosen like the suggested date", function () {
    let chosenBody = null;
    let rules = parseCssRules(MC.Calendar.dayCssText);
    for (let r = 0; r < rules.length; r++) {
      if (rules[r].selector.indexOf(".cal-day.chosen") !== -1) chosenBody = rules[r].body;
    }
    assertTrue(chosenBody !== null, "a .cal-day.chosen rule exists in the calendar's own stylesheet");
    assertTrue(chosenBody !== null && /outline\s*:/.test(chosenBody), "the chosen date is ringed with an outline");
  });

  /* ================= suite 8: Daily button highlights the next date to play =================
     A plain calendar opening (nav.js calls MC.showCalendar,
     nothing names a target) — where the menu's Daily card
     lands once today is finished, an unfinished today going
     straight to its game instead (suite 22) — must itself
     highlight the one next date to play — today itself while
     today is not done, and only once today is done the
     nearest earlier unfinished day — on that date's month,
     ringed and tappable. The expectation is derived from the
     device's real finished set through the same choice the
     calendar uses (MC.Daily.nextDateToPlay), so the tests pin
     the wiring in whatever state the device is in. */
  const AUTO = "Daily button highlights the next date to play";

  function plainSuggestion() {
    return MC.Daily.nextDateToPlay();
  }

  test(AUTO, "a plain opening highlights the next date to play", function () {
    MC.setCalendarChosen(null); /* a plain Daily-card opening: no choice kept */
    MC.showCalendar();
    let expected = plainSuggestion();
    assertEqual(MC.Calendar.suggestedKey(), expected,
      "the opening suggests the next date to play");
    if (expected === null) return; /* today and every earlier day in range are done on this device */
    assertFalse(MC.Daily.isDone(expected), "the suggested date is not done");
    assertTrue(MC.Daily.isPlayable(expected), "the suggested date can actually be played");
    if (MC.Daily.isDone(MC.Daily.todayKey())) {
      assertTrue(expected < MC.Daily.todayKey(),
        "today is done, so the suggested date is an earlier one");
    } else {
      assertEqual(expected, MC.Daily.todayKey(),
        "today is not done, so today itself is the suggested date");
    }
  });
  test(AUTO, "the opening lands on that date's month with its cell ringed and tappable", function () {
    MC.setCalendarChosen(null);
    MC.showCalendar();
    let expected = plainSuggestion();
    let title = document.getElementById("calTitle");
    let grid = document.getElementById("calGrid");
    assertTrue(!!title && !!grid, "calendar title and grid exist");
    if (expected === null) {
      assertEqual(title.textContent, monthTitleOf(new Date()),
        "with nothing to suggest, the current month opens");
      return;
    }
    assertEqual(title.textContent, monthTitleOf(MC.Daily.dateForKey(expected)),
      "the calendar landed on the suggested date's month");
    let cell = cellForKey(grid, expected);
    assertTrue(!!cell, "the suggested date's cell is on show");
    if (cell) {
      assertTrue(cell.classList.contains("suggested"), "the cell is highlighted for the next tap");
      assertTrue(cell.classList.contains("playable"), "the cell is tappable");
    }
  });
  test(AUTO, "when the suggestion is an earlier day, every day between it and today is done", function () {
    let expected = plainSuggestion();
    if (expected === null || expected === MC.Daily.todayKey()) return;
    /* today is done and the suggestion is the nearest earlier
       unfinished day: every day in between must be finished,
       or the choice would have stopped there instead */
    let day = MC.Daily.dateForKey(expected);
    day.setDate(day.getDate() + 1);
    while (MC.Daily.keyForDate(day) < MC.Daily.todayKey()) {
      let key = MC.Daily.keyForDate(day);
      assertTrue(MC.Daily.isDone(key), "the nearer day " + key + " is finished, so it is skipped");
      day.setDate(day.getDate() + 1);
    }
  });
  test(AUTO, "a chosen date that can still be played keeps the landing (the suggestion steps aside)", function () {
    let f = chosenFixture(); /* the 15th of last month */
    if (!MC.Daily.isPlayable(f.key)) { restorePlainCalendar(); return; } /* finished here: suite 7 covers the kept choice */
    MC.setCalendarChosen(f.key);
    MC.showCalendar();
    assertEqual(MC.Calendar.chosenKey(), f.key, "the choice is kept");
    let title = document.getElementById("calTitle");
    assertTrue(!!title, "calendar title exists");
    assertEqual(title.textContent, monthTitleOf(f.date), "the opening lands on the chosen date's month");
    assertEqual(MC.Calendar.suggestedKey(), null, "no automatic suggestion overrides the kept choice");
    restorePlainCalendar();
  });
  test(AUTO, "a Continue target still wins over the automatic suggestion", function () {
    MC.setCalendarChosen(null);
    /* a fixed target in the month before the current one, so
       it provably differs from the automatic suggestion
       whenever that suggestion sits in the current month */
    let now = new Date();
    let targetDate = new Date(now.getFullYear(), now.getMonth() - 1, 15);
    let targetKey = MC.Daily.keyForDate(targetDate);
    MC.setCalendarTarget(targetKey);
    MC.showCalendar();
    assertEqual(MC.Calendar.suggestedKey(), targetKey, "Continue's target is the suggested date on show");
    let title = document.getElementById("calTitle");
    assertTrue(!!title, "calendar title exists");
    assertEqual(title.textContent, monthTitleOf(targetDate), "the opening lands on the target's month");
    MC.setCalendarChosen(null);
    MC.showCalendar(); /* leave the calendar on its plain opening */
  });

  /* ================= suite 9: one highlighted date =================
     The calendar never highlights two dates at once (the
     player's report: on the November 2026 calendar the 28th
     showed framed as today while the 26th was ringed as the
     previous unpracticed day). Exactly one date is pointed
     at — today while today is unfinished, otherwise the
     nearest earlier unfinished day — and the frame (ring and
     accent border) belongs to that date alone: today's own
     style no longer draws a border, so a pointed-at earlier
     day never competes with a framed today. */
  const ONE = "One highlighted date";

  /* the next-date-to-play choice over a fixed finished set
     (its pure core reads today itself, so the expectations
     are stated against the real today) */
  function nextToPlay(doneKeys) {
    return MC.Daily.nextDateToPlayFrom(doneSetPredicate(doneKeys));
  }

  test(ONE, "while today is not finished, today itself is the date to play", function () {
    let todayK = MC.Daily.todayKey();
    assertEqual(nextToPlay([]), todayK, "nothing finished: today is next");
    assertEqual(nextToPlay(["2020-01-01"]), todayK,
      "an old finished day does not move the pointer off today");
  });
  test(ONE, "once today is finished, the nearest earlier unfinished day is next", function () {
    let todayK = MC.Daily.todayKey();
    let yesterday = MC.Daily.dateForKey(todayK);
    yesterday.setDate(yesterday.getDate() - 1);
    let yesterdayK = MC.Daily.keyForDate(yesterday);
    assertEqual(nextToPlay([todayK]), yesterdayK,
      "today finished: yesterday is next when it is unpracticed");
    let result = nextToPlay([todayK, yesterdayK]);
    assertTrue(typeof result === "string" && result < yesterdayK,
      "a finished yesterday is skipped for an earlier day");
    assertTrue(!!MC.Daily.dateForKey(result), "the skipped-to date is a real date");
  });
  test(ONE, "when today and every earlier day in range are finished there is no date to play", function () {
    let allDone = function () { return true; };
    assertEqual(MC.Daily.nextDateToPlayFrom(allDone), null,
      "nothing left to point at");
  });
  test(ONE, "a plain opening highlights exactly one cell: the next date to play", function () {
    MC.setCalendarChosen(null);
    MC.showCalendar();
    let grid = document.getElementById("calGrid");
    assertTrue(!!grid, "calendar grid exists");
    let highlighted = [];
    for (let i = 0; i < grid.children.length; i++) {
      let cell = grid.children[i];
      if (cell.classList.contains("suggested") || cell.classList.contains("chosen")) {
        highlighted.push(cell.dataset ? cell.dataset.date : null);
      }
    }
    let expected = MC.Daily.nextDateToPlay();
    if (expected === null) {
      assertEqual(highlighted.length, 0, "nothing is highlighted when no date is left to play");
      return;
    }
    /* the pointed-at date's month is on show, so its cell is
       in this grid — the one framed cell, and no other */
    assertEqual(highlighted.length, 1, "exactly one date is highlighted, not two");
    assertEqual(highlighted[0], expected, "the highlighted date is the next date to play");
  });
  test(ONE, "today carries no frame of its own: the accent border lives on the pointed-at date", function () {
    let todayBody = null, pointedBody = null;
    let rules = parseCssRules(MC.Calendar.dayCssText);
    for (let r = 0; r < rules.length; r++) {
      if (rules[r].selector === ".cal-day.today") todayBody = rules[r].body;
      if (rules[r].selector.indexOf(".cal-day.suggested") !== -1) pointedBody = rules[r].body;
    }
    assertTrue(todayBody !== null, "a .cal-day.today rule exists in the calendar's own stylesheet");
    assertFalse(/border\s*:/.test(todayBody || ""), "today's own style draws no border");
    assertTrue(pointedBody !== null && /border\s*:/.test(pointedBody),
      "the suggested date's rule draws the accent border");
    assertTrue(pointedBody !== null && /outline\s*:/.test(pointedBody),
      "the suggested date keeps its ring");
  });

  /* ================= suite 10: security — untrusted input =================
     Everything the player types, everything localStorage hands
     back, and every key or route arriving from outside the state
     owner is untrusted. The audit found those boundaries already
     validated (date keys, language, difficulty) and ordered four
     fixes; these tests pin both halves — the fixes above as
     regression tests, the safe boundaries as they stand — using
     only obviously fake fixture data. No test in this suite ever
     registers a name on the real registry: the hostile-name test
     swaps in a stub, and the duplicate tests use a scratch
     registry on its own storage key. */
  const SEC = "Security — untrusted input";

  test(SEC, "a hostile registered name renders as text, never as markup", function () {
    assertEqual(typeof MC.refreshRegister, "function", "the register renderer is exposed");
    let list = document.getElementById("playerList");
    if (!list) return; /* headless stub without the landing markup: nothing to render into */
    let realPlayer = MC.Player;
    try {
      /* a stub registry whose one "name" is an HTML injection
         attempt: if the renderer ever used innerHTML for names,
         this would create an img element with a live onerror */
      MC.Player = { list: function () { return ["<img src=x onerror=alert(1)>"]; } };
      MC.refreshRegister();
      assertTrue(list.textContent.indexOf("<img") !== -1,
        "the hostile name is shown as the literal text the player typed");
      if (typeof list.querySelectorAll === "function") {
        assertEqual(list.querySelectorAll("img").length, 0,
          "no img element was created inside the names list");
      }
    } finally {
      /* hand the real registry back and re-render, so the button
         and the list show the device's real state again */
      MC.Player = realPlayer;
      MC.refreshRegister();
    }
  });
  test(SEC, "isTaken and add agree on overlong names", function () {
    assertEqual(typeof MC.createPlayerRegistry, "function", "the registry factory is exposed");
    /* a scratch registry on its own key: the player's real
       registered names are never touched by this test */
    let testKey = "math-crossword-player-test-security";
    try { global.localStorage.removeItem(testKey); } catch (error) { /* storage unavailable */ }
    let scratch = MC.createPlayerRegistry(testKey);
    try {
      assertEqual(scratch.add("Test User"), "Test User", "the fake name registers on the scratch registry");
      /* trailing padding is trimmed away before the length limit
         applies, so this overlong input IS the registered name:
         both checks must say so */
      let padded = "Test User" + " ".repeat(40);
      assertTrue(scratch.isTaken(padded), "isTaken trims the padded name back to the registered one");
      assertEqual(scratch.add(padded), null, "add refuses the padded duplicate too");
      /* the slicing case the fix is for: a registered name at the
         full 24-character limit, typed again with extra characters
         past the limit. add() cleans (trims and slices) before it
         checks, so it would save exactly the registered name —
         isTaken must clean the same way or it answers false for a
         name add() would refuse, and the two checks disagree. */
      let longName = "Test User With Long Name";
      assertEqual(longName.length, MC.CONFIG.PLAYER_NAME_MAX_LENGTH, "the fixture name sits exactly at the limit");
      assertEqual(scratch.add(longName), longName, "the at-limit name registers");
      let overlong = longName + "x".repeat(40);
      assertTrue(scratch.isTaken(overlong),
        "isTaken sees the sliced value add would save, not the raw overlong string");
      assertEqual(scratch.add(overlong), null, "add refuses the overlong duplicate isTaken reported");
      /* and a genuinely different overlong name is not swept up
         by the cleaning: its first 24 characters are nobody's
         registered name */
      assertFalse(scratch.isTaken("Completely Different Name" + "y".repeat(40)),
        "a genuinely different overlong name is not reported taken");
    } finally {
      try { global.localStorage.removeItem(testKey); } catch (error) { /* storage unavailable */ }
    }
  });
  test(SEC, "placeTileAt with a bogus cell key does nothing and throws nothing", function () {
    let game = makeTestGame(); /* the fixed one-equation board from suite 2 */
    let tileIndex = -1;
    game.state().tiles.forEach(function (tile, index) { if (!tile.used && tileIndex === -1) tileIndex = index; });
    assertTrue(tileIndex !== -1, "an unused tile exists to place");
    let mistakesBefore = mistakesOf(game);
    let threw = false;
    try { game.placeTileAt(tileIndex, "9,9"); } catch (error) { threw = true; }
    assertFalse(threw, "a key naming no cell on the board must not throw");
    assertEqual(game.filledCount(), 0, "nothing was placed");
    assertTrue(game.state().tiles.every(function (tile) { return !tile.used; }), "no tile was used up");
    assertEqual(mistakesOf(game), mistakesBefore, "the mistake count is unchanged");
  });

  /* a game whose puzzle module is a stub around a caller-supplied
     generate(), on the same fixed board makeTestGame deals */
  function fixedSecurityEq() {
    return {
      dir: "H", r: 0, c: 0, op: "*",
      cells: [{ r: 0, c: 0 }, { r: 0, c: 1 }, { r: 0, c: 2 }, { r: 0, c: 3 }, { r: 0, c: 4 }],
      pa: { r: 0, c: 0 }, pb: { r: 0, c: 2 }, pres: { r: 0, c: 4 }
    };
  }
  function fixedSecurityPuzzle() {
    return { values: { "0,0": 7, "0,2": 8, "0,4": 56 }, eqs: [fixedSecurityEq()], blanks: { "0,2": true, "0,4": true } };
  }
  function fixedSecurityBoard() {
    return {
      cellMap: {
        "0,0": { type: "num", answer: 7, blank: false, filled: false, value: null, tileIdx: null },
        "0,1": { type: "op", symbol: "×" },
        "0,2": { type: "num", answer: 8, blank: true, filled: false, value: null, tileIdx: null },
        "0,3": { type: "eq", symbol: "=" },
        "0,4": { type: "num", answer: 56, blank: true, filled: false, value: null, tileIdx: null }
      },
      rows: 1, cols: 5, maxDigits: 2,
      blankKeys: [KEY_A, KEY_RES],
      tiles: [
        { id: 0, value: 8, used: false, orig: 0 },
        { id: 1, value: 50, used: false, orig: 1 },
        { id: 2, value: 56, used: false, orig: 2 }
      ]
    };
  }
  function makeGenerationGame(generate) {
    let game = MC.createGame({
      puzzle: { generate: generate, buildBoard: function () { return fixedSecurityBoard(); } },
      solver: MC.Solver,
      audio: { playChip: function () {}, playWin: function () {} },
      translate: MC.i18n.translate,
      onDailyWin: null
    });
    game.setListener(function () {});
    return game;
  }

  test(SEC, "newGame survives a total generation failure and starts nothing", function () {
    let game = makeGenerationGame(function () { return null; });
    assertFalse(game.hasState(), "no round exists before newGame");
    let threw = false;
    try { game.newGame("medium"); } catch (error) { threw = true; }
    assertFalse(threw, "a generation failure must not throw out of newGame");
    assertFalse(game.hasState(), "nothing was started — the failed deal leaves no half-built round");
  });
  test(SEC, "newGame retries generation once and starts when the retry succeeds", function () {
    let calls = 0;
    let game = makeGenerationGame(function () {
      calls++;
      return calls === 1 ? null : fixedSecurityPuzzle();
    });
    game.newGame("medium");
    assertEqual(calls, 2, "generation was attempted, failed once, and retried exactly once");
    assertTrue(game.hasState(), "the round started on the retry's puzzle");
    assertFalse(game.isOver(), "the started round is in play");
  });
  test(SEC, "Daily.dateForKey rejects keys that are not real, zero-padded dates", function () {
    ["2026-02-30", "2026-13-01", "not-a-date", "", "2026-1-5"].forEach(function (key) {
      assertEqual(MC.Daily.dateForKey(key), null, "dateForKey(" + JSON.stringify(key) + ") is null");
    });
  });
  test(SEC, "a Daily seed is bound to the site: the date alone cannot fix a board across sites", function () {
    /* a Daily board is fixed by date AND site (Dec 1, 2026):
       the seed mixes the date key with the serving host, so a
       key a player stores or types pins nothing on its own —
       the same key seeds a different board on a different
       site, and a key that is not a real date seeds nothing
       at all, so hostile stored data cannot deal a chosen
       board or make generation run from an unchecked value */
    assertTrue(MC.Daily.seedFor("2026-11-28", "site-one.example") !== MC.Daily.seedFor("2026-11-28", "site-two.example"),
      "the same date seeds differently on two different sites");
    assertEqual(MC.Daily.seedForKey("not-a-date"), null,
      "an invalid key seeds nothing");
    assertEqual(MC.Daily.seedForKey("2026-02-30"), null,
      "a nonexistent date seeds nothing");
  });
  test(SEC, "an unknown language code is refused and the language is unchanged", function () {
    let before = MC.i18n.language();
    assertFalse(MC.i18n.setLanguage("xx"), "setLanguage refuses a code outside the language table");
    assertEqual(MC.i18n.language(), before, "the current language did not move");
  });
  test(SEC, "an unknown difficulty generates no puzzle", function () {
    assertEqual(MC.Puzzle.generate("bogus-difficulty"), null,
      "generate returns null for a difficulty outside the table instead of dealing something");
  });

  /* ================= suite 11: puzzle generation =================
     The generator's contract, pinned on seeded puzzles so the
     expectations are exact and repeatable: determinism, board
     sizes and equation counts per difficulty, the one-given
     rule (see puzzle.js — a result is never prefilled, at most
     one given per equation, and a given is always an operand),
     answer ranges, the per-difficulty operation sets, the
     buildBoard model the state owner plays on, and solvability
     by the real solver. Counts stay bounded (ten seeded
     puzzles per difficulty at most) so the suite stays fast. */
  const GEN = "Puzzle generation";
  const GEN_DIFFS = ["easy", "medium", "hard", "expert"];
  const GEN_SIZE = { easy: [7, 7], medium: [9, 9], hard: [9, 9], expert: [11, 11] };
  const GEN_EQS = { easy: 7, medium: 9, hard: 13, expert: 20 };
  const GEN_MAX = { easy: 30, medium: 99, hard: 99, expert: 150 };
  /* the seeds the generation probes were verified against:
     ten consecutive seeds per difficulty for the rule sweeps */
  const GEN_SEEDS = [1001, 1002, 1003, 1004, 1005, 1006, 1007, 1008, 1009, 1010];

  function keyOfPos(pos) { return pos.r + "," + pos.c; }
  /* the keys of one puzzle that are prefilled (givens): every
     number cell that is not a blank */
  function givenKeysOf(puzzle) {
    return Object.keys(puzzle.values).filter(function (k) { return !puzzle.blanks[k]; });
  }
  function resultKeySetOf(puzzle) {
    let set = {};
    puzzle.eqs.forEach(function (eq) { set[keyOfPos(eq.pres)] = true; });
    return set;
  }

  test(GEN, "the same seed deals the identical puzzle twice", function () {
    let first = MC.Puzzle.generate("medium", 12345);
    let second = MC.Puzzle.generate("medium", 12345);
    assertTrue(!!first && !!second, "both seeded generations produced a puzzle");
    assertDeepEqual(second.values, first.values, "same values");
    assertDeepEqual(second.eqs, first.eqs, "same equations");
    assertDeepEqual(second.blanks, first.blanks, "same blanks");
  });
  test(GEN, "different seeds deal different boards", function () {
    let first = MC.Puzzle.generate("medium", 12345);
    let other = MC.Puzzle.generate("medium", 98765);
    assertTrue(!!first && !!other, "both seeded generations produced a puzzle");
    assertTrue(JSON.stringify(first) !== JSON.stringify(other),
      "seed 98765 does not deal seed 12345's board");
  });
  test(GEN, "seeded generation deals the right board size and equation count on every difficulty", function () {
    GEN_DIFFS.forEach(function (difficulty) {
      let puzzle = MC.Puzzle.generate(difficulty, 777);
      assertTrue(!!puzzle, difficulty + " generated a puzzle");
      assertEqual(puzzle.eqs.length, GEN_EQS[difficulty], difficulty + " equation count");
      let board = MC.Puzzle.buildBoard(puzzle);
      assertEqual(board.rows, GEN_SIZE[difficulty][0], difficulty + " board rows");
      assertEqual(board.cols, GEN_SIZE[difficulty][1], difficulty + " board cols");
    });
  });
  test(GEN, "the one-given rule holds on ten seeded puzzles per difficulty", function () {
    GEN_DIFFS.forEach(function (difficulty) {
      GEN_SEEDS.forEach(function (seed) {
        let puzzle = MC.Puzzle.generate(difficulty, seed);
        assertTrue(!!puzzle, difficulty + " seed " + seed + " generated");
        let resultKeys = resultKeySetOf(puzzle);
        /* no result cell of ANY equation is ever a given: a
           cell that is one equation's result stays blank even
           when it is another equation's operand */
        givenKeysOf(puzzle).forEach(function (k) {
          assertFalse(!!resultKeys[k], difficulty + " seed " + seed + ": result cell " + k + " is not given");
        });
        puzzle.eqs.forEach(function (eq, index) {
          let givens = [eq.pa, eq.pb, eq.pres].filter(function (pos) { return !puzzle.blanks[keyOfPos(pos)]; });
          assertTrue(givens.length <= 1,
            difficulty + " seed " + seed + " equation " + index + " has at most one given (found " + givens.length + ")");
          givens.forEach(function (pos) {
            assertTrue(keyOfPos(pos) !== keyOfPos(eq.pres),
              difficulty + " seed " + seed + " equation " + index + ": the given is an operand, not the result");
          });
        });
      });
    });
  });
  test(GEN, "two givens are held back at every difficulty: at least two equations start with no prefilled number", function () {
    /* Dec 1, 2026: the player found the game too easy, so
       generation holds back CONFIG.GIVENS_REDUCTION (2) of the
       givens it found. WHY "at least two equations with no
       given" is the exact observable of that: the found givens
       cover disjoint equation sets (the one-given rule — no
       equation ever has two), so each held-back given leaves
       its equation(s) with no prefilled number at all, and two
       held-back givens therefore leave at least two equations
       bare. Before the reduction, the best-of-many search
       could cover every equation on some boards. */
    assertEqual(MC.CONFIG.GIVENS_REDUCTION, 2, "the configured reduction is two displayed numbers");
    GEN_DIFFS.forEach(function (difficulty) {
      GEN_SEEDS.forEach(function (seed) {
        let puzzle = MC.Puzzle.generate(difficulty, seed);
        assertTrue(!!puzzle, difficulty + " seed " + seed + " generated");
        let bare = 0;
        puzzle.eqs.forEach(function (eq) {
          let givens = [eq.pa, eq.pb, eq.pres].filter(function (pos) { return !puzzle.blanks[keyOfPos(pos)]; });
          if (givens.length === 0) bare++;
        });
        assertTrue(bare >= MC.CONFIG.GIVENS_REDUCTION,
          difficulty + " seed " + seed + ": at least two equations have no given (found " + bare + ")");
      });
    });
  });
  test(GEN, "the held-back numbers are blanks like any other: one tile each, and the board still solves", function () {
    /* the two numbers no longer displayed are not lost — they
       are ordinary blanks, so the bank carries one tile per
       blank (buildBoard's contract, re-checked here on the
       reduced boards) and the real solver still completes
       every reduced board */
    GEN_DIFFS.forEach(function (difficulty) {
      let puzzle = MC.Puzzle.generate(difficulty, 777);
      assertTrue(!!puzzle, difficulty + " generated");
      let board = MC.Puzzle.buildBoard(puzzle);
      assertEqual(board.tiles.length, board.blankKeys.length,
        difficulty + ": one tile per blank, held-back numbers included");
      let solution = MC.Solver.findSolution({ cellMap: board.cellMap, eqs: puzzle.eqs, tiles: board.tiles });
      assertTrue(!!solution, difficulty + ": the reduced board still has a solution");
    });
  });
  test(GEN, "every answer is in range and every equation holds on ten seeded puzzles per difficulty", function () {
    GEN_DIFFS.forEach(function (difficulty) {
      GEN_SEEDS.forEach(function (seed) {
        let puzzle = MC.Puzzle.generate(difficulty, seed);
        assertTrue(!!puzzle, difficulty + " seed " + seed + " generated");
        Object.keys(puzzle.values).forEach(function (k) {
          let value = puzzle.values[k];
          assertTrue(value >= 1 && value <= GEN_MAX[difficulty],
            difficulty + " seed " + seed + ": answer " + value + " at " + k + " is within 1.." + GEN_MAX[difficulty]);
        });
        puzzle.eqs.forEach(function (eq, index) {
          assertTrue(MC.Ops.holds(eq.op,
            puzzle.values[keyOfPos(eq.pa)], puzzle.values[keyOfPos(eq.pb)], puzzle.values[keyOfPos(eq.pres)]),
            difficulty + " seed " + seed + " equation " + index + " holds");
        });
      });
    });
  });
  test(GEN, "each difficulty uses only its own operations, and hard and expert use all four", function () {
    let allowed = {
      easy: ["+", "-"],
      medium: ["+", "-", "*"],
      hard: ["+", "-", "*", "/"],
      expert: ["+", "-", "*", "/"]
    };
    GEN_DIFFS.forEach(function (difficulty) {
      let seen = {};
      GEN_SEEDS.forEach(function (seed) {
        let puzzle = MC.Puzzle.generate(difficulty, seed);
        assertTrue(!!puzzle, difficulty + " seed " + seed + " generated");
        puzzle.eqs.forEach(function (eq) {
          assertTrue(allowed[difficulty].indexOf(eq.op) !== -1,
            difficulty + " never uses " + eq.op);
          seen[eq.op] = true;
        });
      });
      /* across ten puzzles every allowed operation actually
         shows up — for easy and medium that pins the set
         exactly, and for hard and expert it pins "all four
         operations and no others" */
      assertDeepEqual(Object.keys(seen).sort(), allowed[difficulty].slice().sort(),
        difficulty + " uses exactly its operation set across ten puzzles");
    });
  });
  test(GEN, "buildBoard deals sorted blank keys and one tile per blank answer", function () {
    let puzzle = MC.Puzzle.generate("medium", 4242);
    let board = MC.Puzzle.buildBoard(puzzle);
    /* blank keys sorted row-major: by row, then by column */
    let sorted = board.blankKeys.slice().sort(function (x, y) {
      let a = x.split(",").map(Number), b = y.split(",").map(Number);
      return a[0] - b[0] || a[1] - b[1];
    });
    assertDeepEqual(board.blankKeys, sorted, "blankKeys are in row-major order");
    assertEqual(board.tiles.length, board.blankKeys.length, "one tile per blank");
    /* the tile values are exactly the blank cells' answers,
       as a multiset (the bank is shuffled, so order is free) */
    let tileValues = board.tiles.map(function (t) { return t.value; }).sort(function (a, b) { return a - b; });
    let blankAnswers = board.blankKeys.map(function (k) { return board.cellMap[k].answer; }).sort(function (a, b) { return a - b; });
    assertDeepEqual(tileValues, blankAnswers, "tile values match the blank answers");
    /* tile ids are unique and each tile's id is its original
       bank position, so undo snapshots can name tiles stably */
    let ids = {};
    board.tiles.forEach(function (tile) {
      assertEqual(tile.id, tile.orig, "tile id equals its original position");
      assertFalse(!!ids[tile.id], "tile id " + tile.id + " is unique");
      ids[tile.id] = true;
    });
  });
  test(GEN, "an unknown difficulty generates no puzzle, and seed 0 is deterministic", function () {
    assertEqual(MC.Puzzle.generate("bogus-difficulty"), null, "unknown difficulty returns null");
    assertEqual(MC.Puzzle.generate("bogus-difficulty", 42), null, "unknown difficulty returns null even seeded");
    let first = MC.Puzzle.generate("medium", 0);
    let second = MC.Puzzle.generate("medium", 0);
    assertTrue(!!first, "seed 0 generates a puzzle (0 is a real seed, not 'no seed')");
    assertDeepEqual(second, first, "seed 0 deals the same puzzle twice");
  });
  test(GEN, "fresh unseeded generation deals a valid puzzle on every difficulty", function () {
    GEN_DIFFS.forEach(function (difficulty) {
      for (let i = 0; i < 5; i++) {
        let puzzle = MC.Puzzle.generate(difficulty);
        assertTrue(!!puzzle, difficulty + " fresh puzzle " + i + " generated");
        assertEqual(puzzle.eqs.length, GEN_EQS[difficulty], difficulty + " fresh equation count");
        puzzle.eqs.forEach(function (eq, index) {
          assertTrue(MC.Ops.holds(eq.op,
            puzzle.values[keyOfPos(eq.pa)], puzzle.values[keyOfPos(eq.pb)], puzzle.values[keyOfPos(eq.pres)]),
            difficulty + " fresh equation " + index + " holds");
          /* zero prefilled results: the answer cell of every
             equation is a blank the player must fill */
          assertTrue(!!puzzle.blanks[keyOfPos(eq.pres)],
            difficulty + " fresh equation " + index + ": the result is not prefilled");
        });
      }
    });
  });
  test(GEN, "generated boards are solvable by the real solver", function () {
    let plan = [["easy", 3], ["medium", 3], ["hard", 3], ["expert", 2]];
    plan.forEach(function (entry) {
      let difficulty = entry[0];
      for (let i = 0; i < entry[1]; i++) {
        let puzzle = MC.Puzzle.generate(difficulty, 555 + i);
        assertTrue(!!puzzle, difficulty + " puzzle generated");
        let board = MC.Puzzle.buildBoard(puzzle);
        let solution = MC.Solver.findSolution({ cellMap: board.cellMap, eqs: puzzle.eqs, tiles: board.tiles });
        assertTrue(!!solution, difficulty + " seeded puzzle " + i + " has a solution");
        if (solution) {
          puzzle.eqs.forEach(function (eq, index) {
            assertTrue(MC.Ops.holds(eq.op,
              solution[keyOfPos(eq.pa)], solution[keyOfPos(eq.pb)], solution[keyOfPos(eq.pres)]),
              difficulty + " solution satisfies equation " + index);
          });
        }
      }
    });
  });

  /* ================= suite 12: state actions =================
     The state owner's play actions, driven on suite 2's fixed
     board (7 × □ = □, tiles 8 / 50 / 56) through makeTestGame
     and place(). Two expectations deserve a note up front,
     because the board's arithmetic decides them:
       - A hint on a board whose only placement is the wrong 50
         in the result cell answers with the hintStuck toast,
         not hintWrong: the equation through that cell is still
         incomplete (its operand is empty), and an incomplete
         equation is never judged or marked red — there are no
         red numbers to fix, the placements simply cannot fit
         together. hintWrong is pinned separately below, on a
         two-equation board where a completed wrong equation
         really has marked its cells red.
       - On the one-equation board a completed wrong equation
         fills the whole board, so a hint then has no empty
         cell to fill and is a silent no-op (also pinned). */
  const ACT = "State actions";

  function tileIndexOf(game, value) {
    let tiles = game.state().tiles;
    for (let i = 0; i < tiles.length; i++) if (tiles[i].value === value) return i;
    return -1;
  }
  /* run one hint on a game and hand back the effects it
     reported through a recording listener */
  function hintEffects(game) {
    let seen = [];
    game.setListener(function (effects) { seen.push(effects); });
    game.useHint();
    return seen;
  }
  function lastToast(effectsList) {
    for (let i = effectsList.length - 1; i >= 0; i--) {
      if (effectsList[i] && effectsList[i].toast) return effectsList[i].toast;
    }
    return null;
  }

  test(ACT, "placing onto a filled cell replaces it and frees the old tile", function () {
    let game = makeTestGame();
    place(game, 8, KEY_A);
    place(game, 56, KEY_A); /* drag a new tile onto the filled cell */
    assertEqual(game.state().cellMap[KEY_A].value, 56, "the new number is in place");
    assertFalse(game.state().tiles[tileIndexOf(game, 8)].used, "the replaced 8 is back in the bank");
    assertTrue(game.state().tiles[tileIndexOf(game, 56)].used, "the 56 tile is used");
    assertEqual(game.filledCount(), 1, "still exactly one filled cell");
  });
  test(ACT, "dropping a filled cell on the bank returns its tile and selects the cell", function () {
    let game = makeTestGame();
    place(game, 8, KEY_A);
    game.takeBack(KEY_A); /* the exported takeBack IS dropCellOnBank */
    assertEqual(game.filledCount(), 0, "the cell is empty again");
    assertFalse(game.state().tiles[tileIndexOf(game, 8)].used, "the tile is back in the bank");
    assertEqual(game.state().selected, KEY_A, "the emptied cell is selected for the next tile");
  });
  test(ACT, "moveOrSwap moves a number into a blank cell, carrying its tile", function () {
    let game = makeTestGame();
    place(game, 8, KEY_A);
    let carriedTile = game.state().cellMap[KEY_A].tileIdx;
    game.moveOrSwap(KEY_A, KEY_RES);
    assertFalse(game.state().cellMap[KEY_A].filled, "the source cell is emptied");
    assertEqual(game.state().cellMap[KEY_RES].value, 8, "the number moved");
    assertEqual(game.state().cellMap[KEY_RES].tileIdx, carriedTile, "the tile index travels with the number");
    assertTrue(game.state().tiles[carriedTile].used, "the tile stays used after the move");
  });
  test(ACT, "moveOrSwap swaps the numbers of two filled cells", function () {
    let game = makeTestGame();
    place(game, 8, KEY_A);
    place(game, 50, KEY_RES);
    game.moveOrSwap(KEY_A, KEY_RES);
    assertEqual(game.state().cellMap[KEY_A].value, 50, "the 50 moved into the operand cell");
    assertEqual(game.state().cellMap[KEY_RES].value, 8, "the 8 moved into the result cell");
    assertEqual(game.filledCount(), 2, "both cells stay filled");
  });
  test(ACT, "moveOrSwap onto the same cell is a no-op", function () {
    let game = makeTestGame();
    place(game, 8, KEY_A);
    game.moveOrSwap(KEY_A, KEY_A);
    assertEqual(game.state().cellMap[KEY_A].value, 8, "the number stayed put");
    assertEqual(game.filledCount(), 1);
  });
  test(ACT, "moveOrSwap from an empty cell is a no-op", function () {
    let game = makeTestGame();
    place(game, 8, KEY_A);
    game.moveOrSwap(KEY_RES, KEY_A); /* the result cell holds nothing to move */
    assertEqual(game.state().cellMap[KEY_A].value, 8, "the filled cell is untouched");
    assertFalse(game.state().cellMap[KEY_RES].filled, "the empty cell stays empty");
  });
  test(ACT, "moveOrSwap onto a given (non-blank) cell is a no-op", function () {
    let game = makeTestGame();
    place(game, 8, KEY_A);
    game.moveOrSwap(KEY_A, "0,0"); /* the given 7 is not a blank cell */
    assertEqual(game.state().cellMap[KEY_A].value, 8, "the number stayed in its cell");
    assertFalse(game.state().cellMap["0,0"].filled, "the given cell was not overwritten");
    assertEqual(game.state().cellMap["0,0"].answer, 7, "the given is still 7");
  });
  test(ACT, "moveOrSwap while paused is a no-op", function () {
    let game = makeTestGame();
    place(game, 8, KEY_A);
    game.togglePause();
    game.moveOrSwap(KEY_A, KEY_RES);
    assertEqual(game.state().cellMap[KEY_A].value, 8, "nothing moved while paused");
    assertFalse(game.state().cellMap[KEY_RES].filled, "the target stayed empty");
    game.resume();
    assertFalse(game.isPaused(), "the game resumed for the rest of the test");
  });
  test(ACT, "undo restores tile use, the hint count, the red marks and the selection", function () {
    let game = makeTestGame();
    game.tapCell(KEY_A); /* select the operand cell */
    game.useHint();      /* fills it with the correct 8, hints = 1 */
    assertEqual(game.state().hints, 1, "the hint was spent");
    assertEqual(game.state().selected, KEY_RES, "the selection advanced after the hint");
    game.undo();
    assertEqual(game.state().hints, 0, "undo restores the hint count");
    assertFalse(game.state().cellMap[KEY_A].filled, "undo empties the hinted cell");
    assertFalse(game.state().tiles[tileIndexOf(game, 8)].used, "undo frees the hint's tile");
    assertEqual(game.state().selected, KEY_A, "undo restores the selection from before the hint");
    assertDeepEqual(game.state().badKeys, {}, "no stale red-flag record survives the undo");
    /* and the computed red marks: a completed wrong equation
       marks its cells wrong; undoing its last placement
       un-marks them again */
    let wrong = makeTestGame();
    makeOneMistake(wrong);
    assertTrue(Object.keys(wrong.wrongKeys()).length > 0, "the wrong equation's cells are marked");
    wrong.undo();
    assertDeepEqual(wrong.wrongKeys(), {}, "undoing the placement clears the red marks");
  });
  test(ACT, "undo with an empty history is a no-op", function () {
    let game = makeTestGame();
    assertFalse(game.canUndo(), "nothing to undo on a fresh board");
    game.undo();
    assertEqual(game.filledCount(), 0, "the board is untouched");
    assertEqual(game.state().hints, 0, "the hint count is untouched");
    assertFalse(game.isOver(), "the round is still in play");
  });
  test(ACT, "undo after a win reopens the round", function () {
    let game = makeTestGame();
    place(game, 8, KEY_A);
    place(game, 56, KEY_RES); /* 7 × 8 = 56: the round is won */
    assertTrue(game.isOver(), "the round is over");
    assertEqual(game.endKind(), "win");
    assertTrue(game.canUndo(), "a won round can still be undone (only a lost one cannot)");
    game.undo();
    assertFalse(game.isOver(), "undo reopened the round");
    assertEqual(game.endKind(), null, "the win verdict is cleared");
    assertFalse(game.state().cellMap[KEY_RES].filled, "the winning placement was removed");
    assertEqual(game.filledCount(), 1, "the earlier placement stays");
  });
  test(ACT, "pause blocks taps and placements, and resuming keeps the mistake count", function () {
    let blocked = makeTestGame();
    blocked.togglePause();
    assertTrue(blocked.isPaused(), "the game is paused");
    blocked.tapCell(KEY_A);
    assertEqual(blocked.state().selected, null, "tapping a cell selects nothing while paused");
    blocked.placeTileAt(tileIndexOf(blocked, 8), KEY_A);
    assertEqual(blocked.filledCount(), 0, "placing a tile does nothing while paused");
    blocked.resume();
    assertFalse(blocked.isPaused(), "resume unpauses");
    blocked.tapCell(KEY_A);
    assertEqual(blocked.state().selected, KEY_A, "input works again after resume");
    /* a round with a mistake keeps it across a pause: pausing
       is not a way to shed counted mistakes */
    let game = makeTestGame();
    makeOneMistake(game);
    assertEqual(mistakesOf(game), 1, "one mistake before pausing");
    game.togglePause();
    game.resume();
    assertEqual(mistakesOf(game), 1, "the mistake survives pause and resume");
    assertEqual(game.filledCount(), 2, "the board survives pause and resume too");
  });
  test(ACT, "opening the reset confirmation blocks input, and closing it changes nothing", function () {
    let game = makeTestGame();
    makeOneMistake(game); /* two placements, one mistake */
    game.openConfirm();
    assertTrue(game.isConfirmOpen(), "the confirmation is open");
    assertTrue(game.isInputBlocked(), "input is blocked while it is open");
    game.placeTileAt(tileIndexOf(game, 56), KEY_RES);
    game.tapCell(KEY_A);
    assertEqual(game.filledCount(), 2, "no placement or take-back got through");
    game.closeConfirm();
    assertFalse(game.isConfirmOpen(), "the confirmation closed");
    assertEqual(game.filledCount(), 2, "the board is exactly as it was");
    assertEqual(mistakesOf(game), 1, "the mistake count is exactly as it was");
    assertEqual(game.state().hints, 0, "the hint count is exactly as it was");
    assertEqual(game.state().cellMap[KEY_RES].value, 50, "the placed numbers are untouched");
  });
  test(ACT, "confirming a reset clears the round but keeps the same answers", function () {
    let game = makeTestGame();
    makeOneMistake(game); /* placements on the board, 1 mistake */
    let answersBefore = {};
    Object.keys(game.state().cellMap).forEach(function (k) {
      let cell = game.state().cellMap[k];
      if (cell.type === "num") answersBefore[k] = cell.answer;
    });
    game.openConfirm();
    game.confirmReset();
    assertFalse(game.isConfirmOpen(), "the confirmation closed");
    assertEqual(game.filledCount(), 0, "the board is cleared");
    assertEqual(mistakesOf(game), 0, "mistakes start over");
    assertEqual(game.state().hints, 0, "hints start over");
    assertTrue(game.state().tiles.every(function (t) { return !t.used; }), "every tile is back in the bank");
    let answersAfter = {};
    Object.keys(game.state().cellMap).forEach(function (k) {
      let cell = game.state().cellMap[k];
      if (cell.type === "num") answersAfter[k] = cell.answer;
    });
    assertDeepEqual(answersAfter, answersBefore, "the same puzzle arrangement, reset");
    assertFalse(game.isOver(), "the round is in play again");
  });
  test(ACT, "sorting toggles ascending and back to the original order, with no history entry", function () {
    let game = makeTestGame();
    let originalOrder = game.state().tiles.map(function (t) { return t.value; });
    game.toggleSort();
    assertTrue(game.isSorted(), "the bank reports itself sorted");
    let ascending = originalOrder.slice().sort(function (a, b) { return a - b; });
    assertDeepEqual(game.state().tiles.map(function (t) { return t.value; }), ascending,
      "the tiles are in ascending order");
    assertFalse(game.canUndo(), "sorting is not a move: no undo step was created");
    game.toggleSort();
    assertFalse(game.isSorted(), "the second toggle restores the original order");
    assertDeepEqual(game.state().tiles.map(function (t) { return t.value; }), originalOrder,
      "the tiles are back in their original order");
    assertFalse(game.canUndo(), "still no history entry after sorting back");
  });
  test(ACT, "a hint fills exactly one correct cell and counts one hint", function () {
    let game = makeTestGame();
    game.useHint();
    assertEqual(game.state().hints, 1, "one hint spent");
    assertEqual(game.filledCount(), 1, "exactly one cell was filled");
    assertEqual(game.state().cellMap[KEY_A].value, game.state().cellMap[KEY_A].answer,
      "the hinted cell holds its correct answer");
  });
  test(ACT, "undoing a hint restores the hint count and empties the cell", function () {
    let game = makeTestGame();
    game.useHint();
    assertEqual(game.state().hints, 1, "the hint was spent");
    game.undo();
    assertEqual(game.state().hints, 0, "the hint count is restored");
    assertEqual(game.filledCount(), 0, "the hinted cell is empty again");
  });
  test(ACT, "a hint on an uncompletable board spends no hint and says the placements cannot fit", function () {
    let game = makeTestGame();
    place(game, 50, KEY_RES); /* only the wrong 50 in the result cell: 7 × □ = 50 can never hold */
    let effects = hintEffects(game);
    assertEqual(game.state().hints, 0, "no hint was spent");
    /* the toast is hintStuck, not hintWrong: the equation is
       incomplete, so nothing is marked red (see the suite
       note) — the placements just cannot fit together */
    assertEqual(lastToast(effects), MC.i18n.translate("hintStuck"),
      "the player is told the placements cannot fit together");
    assertEqual(game.filledCount(), 1, "the board is unchanged");
  });

  /* a two-equation board for the hintWrong case the fixed
     one-equation board cannot reach: equation one can be
     completed wrong (marking its cells red) while equation
     two still has empty cells for a hint to aim at */
  function makeTwoEquationGame() {
    let eqTop = {
      dir: "H", r: 0, c: 0, op: "*",
      cells: [{ r: 0, c: 0 }, { r: 0, c: 1 }, { r: 0, c: 2 }, { r: 0, c: 3 }, { r: 0, c: 4 }],
      pa: { r: 0, c: 0 }, pb: { r: 0, c: 2 }, pres: { r: 0, c: 4 }
    };
    let eqBottom = {
      dir: "H", r: 2, c: 0, op: "+",
      cells: [{ r: 2, c: 0 }, { r: 2, c: 1 }, { r: 2, c: 2 }, { r: 2, c: 3 }, { r: 2, c: 4 }],
      pa: { r: 2, c: 0 }, pb: { r: 2, c: 2 }, pres: { r: 2, c: 4 }
    };
    let puzzleStub = {
      generate: function () {
        return {
          values: { "0,0": 7, "0,2": 8, "0,4": 56, "2,0": 3, "2,2": 4, "2,4": 7 },
          eqs: [eqTop, eqBottom],
          blanks: { "0,2": true, "0,4": true, "2,2": true, "2,4": true }
        };
      },
      buildBoard: function () {
        return {
          cellMap: {
            "0,0": { type: "num", answer: 7, blank: false, filled: false, value: null, tileIdx: null },
            "0,1": { type: "op", symbol: "×" },
            "0,2": { type: "num", answer: 8, blank: true, filled: false, value: null, tileIdx: null },
            "0,3": { type: "eq", symbol: "=" },
            "0,4": { type: "num", answer: 56, blank: true, filled: false, value: null, tileIdx: null },
            "2,0": { type: "num", answer: 3, blank: false, filled: false, value: null, tileIdx: null },
            "2,1": { type: "op", symbol: "+" },
            "2,2": { type: "num", answer: 4, blank: true, filled: false, value: null, tileIdx: null },
            "2,3": { type: "eq", symbol: "=" },
            "2,4": { type: "num", answer: 7, blank: true, filled: false, value: null, tileIdx: null }
          },
          rows: 3, cols: 5, maxDigits: 2,
          blankKeys: ["0,2", "0,4", "2,2", "2,4"],
          tiles: [
            { id: 0, value: 8, used: false, orig: 0 },
            { id: 1, value: 50, used: false, orig: 1 },
            { id: 2, value: 56, used: false, orig: 2 },
            { id: 3, value: 4, used: false, orig: 3 },
            { id: 4, value: 7, used: false, orig: 4 }
          ]
        };
      }
    };
    let game = MC.createGame({
      puzzle: puzzleStub,
      solver: MC.Solver,
      audio: { playChip: function () {}, playWin: function () {} },
      translate: MC.i18n.translate,
      onDailyWin: null
    });
    game.setListener(function () {});
    game.newGame("medium");
    return game;
  }

  test(ACT, "a hint with a completed wrong equation spends no hint and says fix the red numbers first", function () {
    let game = makeTwoEquationGame();
    place(game, 8, KEY_A);
    place(game, 50, KEY_RES); /* 7 × 8 = 50: completed, wrong, its cells marked red */
    assertTrue(Object.keys(game.wrongKeys()).length > 0, "the wrong equation's cells are marked red");
    let effects = hintEffects(game);
    assertEqual(game.state().hints, 0, "no hint was spent");
    assertEqual(lastToast(effects), MC.i18n.translate("hintWrong"),
      "the player is told to fix the red numbers first");
  });
  test(ACT, "a hint on a full board has no cell to fill and changes nothing", function () {
    let game = makeTestGame();
    makeOneMistake(game); /* the one-equation board is full, and wrong */
    let effects = hintEffects(game);
    assertEqual(game.state().hints, 0, "no hint was spent");
    assertEqual(game.filledCount(), 2, "the board is unchanged");
    assertEqual(lastToast(effects), null, "no toast: there is no empty cell a hint could fill");
  });
  test(ACT, "formatTime formats its boundary values", function () {
    let game = makeTestGame();
    let cases = [[0, "00:00"], [59, "00:59"], [60, "01:00"], [599, "09:59"], [600, "10:00"], [3599, "59:59"], [3600, "60:00"]];
    cases.forEach(function (entry) {
      assertEqual(game.formatTime(entry[0]), entry[1], "formatTime(" + entry[0] + ")");
    });
  });
  test(ACT, "filledCount starts at zero and increments with each placement", function () {
    let game = makeTestGame();
    assertEqual(game.filledCount(), 0, "a fresh board is empty");
    place(game, 8, KEY_A);
    assertEqual(game.filledCount(), 1, "one placement");
    place(game, 50, KEY_RES);
    assertEqual(game.filledCount(), 2, "two placements");
  });
  test(ACT, "placeTile with an already used tile is a no-op", function () {
    let game = makeTestGame();
    place(game, 8, KEY_A); /* the 8 tile is now used; the selection sits on the result cell */
    game.placeTile(tileIndexOf(game, 8));
    assertEqual(game.filledCount(), 1, "nothing more was placed");
    assertFalse(game.state().cellMap[KEY_RES].filled, "the selected cell stayed empty");
  });
  test(ACT, "placeTile with no selection places into the first blank cell", function () {
    let game = makeTestGame();
    assertEqual(game.state().selected, null, "a fresh round selects nothing");
    game.placeTile(tileIndexOf(game, 8));
    assertEqual(game.state().cellMap[KEY_A].value, 8, "the tile landed in the first blank cell");
    assertEqual(game.filledCount(), 1);
  });

  /* ================= suite 13: daily keys and site-seeded deals =================
     The Daily module's key arithmetic: "YYYY-MM-DD" keys in
     local time, and the future / done / playable verdicts —
     plus the Dec 1, 2026 rule for WHICH board a date deals:
     the seed mixes the date with the site's host, so the real
     state owner deals the same board for the same date on
     this site (across visits and devices), a different board
     for a different date, and a different board for the same
     date on another site. HARD RULE for this
     suite: nothing here may mark a real date done — markDone
     is only ever called with invalid keys, which it must
     refuse quietly, so the device's real finished set is
     never changed by a test. */
  const DLY = "Daily keys and site-seeded deals";

  function dayKeyOffset(offsetDays) {
    let date = new Date();
    date.setDate(date.getDate() + offsetDays);
    return MC.Daily.keyForDate(date);
  }

  test(DLY, "date keys round-trip through keyForDate and dateForKey", function () {
    ["2028-02-29", "2026-12-31", "2027-01-01", "2026-11-28", "2027-06-15"].forEach(function (key) {
      let date = MC.Daily.dateForKey(key);
      assertTrue(!!date, key + " parses to a date");
      assertEqual(MC.Daily.keyForDate(date), key, key + " round-trips");
      assertEqual(date.getFullYear(), Number(key.slice(0, 4)), key + " year");
      assertEqual(date.getMonth() + 1, Number(key.slice(5, 7)), key + " month");
      assertEqual(date.getDate(), Number(key.slice(8, 10)), key + " day");
    });
    /* and the other direction, from constructed dates */
    assertEqual(MC.Daily.keyForDate(new Date(2028, 1, 29)), "2028-02-29", "the 2028 leap day keys correctly");
    assertEqual(MC.Daily.keyForDate(new Date(2026, 11, 31)), "2026-12-31", "New Year's Eve keys correctly");
    assertEqual(MC.Daily.keyForDate(new Date(2027, 0, 1)), "2027-01-01", "New Year's Day keys correctly");
  });
  test(DLY, "dateForKey returns null for keys that are not real, zero-padded dates", function () {
    let invalid = [null, undefined, "", "2026-02-30", "2026-13-01", "2026-00-10",
      "2026-1-5", "2026-01-5", "2026/01/05", "20260105", "2026-01-05-06",
      " 2026-01-05", 20260105, "2026-01-05\n"];
    invalid.forEach(function (key) {
      assertEqual(MC.Daily.dateForKey(key), null,
        "dateForKey(" + JSON.stringify(key) + ") is null");
    });
  });
  test(DLY, "the Daily seed mixes the date with the site: same date and site, same seed", function () {
    /* the pure seed form, against fixed fake site names: the
       two halves of the Dec 1, 2026 rule — a date's board is
       fixed by the date AND the site it is played on */
    let seed = MC.Daily.seedFor("2026-11-28", "site-one.example");
    assertTrue(typeof seed === "number" && isFinite(seed), "a real date on a named site seeds a number");
    assertEqual(MC.Daily.seedFor("2026-11-28", "site-one.example"), seed,
      "the same date on the same site seeds the same number again");
    assertEqual(MC.Daily.seedForKey("2026-11-28"), MC.Daily.seedFor("2026-11-28", MC.Daily.siteKey()),
      "seedForKey is seedFor with this page's own site filled in");
    assertEqual(MC.Daily.seedForKey("2026-11-28"), MC.Daily.seedForKey("2026-11-28"),
      "seedForKey is stable across calls, so two visits deal alike");
  });
  test(DLY, "a different site or a different date seeds a different number", function () {
    /* every pair below must differ: same date, two sites;
       same site, neighbouring and distant dates. A collision
       in any pair would mean two boards the player expects to
       be different could come out the same */
    ["2026-11-28", "2026-11-29", "2026-12-01", "2027-01-01", "2028-02-29"].forEach(function (key) {
      assertTrue(MC.Daily.seedFor(key, "site-one.example") !== MC.Daily.seedFor(key, "site-two.example"),
        key + " seeds differently on site-two.example than on site-one.example");
    });
    assertTrue(MC.Daily.seedFor("2026-11-28", "site-one.example") !== MC.Daily.seedFor("2026-11-29", "site-one.example"),
      "the next date seeds a different number on the same site");
    assertTrue(MC.Daily.seedFor("2026-11-28", "site-one.example") !== MC.Daily.seedFor("2027-11-28", "site-one.example"),
      "the same day a year later seeds a different number");
    assertTrue(MC.Daily.seedFor("2026-11-28", "site-one.example") !== MC.Daily.seedFor("2026-11-28", ""),
      "a named site seeds differently from a local file's empty site key");
  });
  test(DLY, "a key that is not a real date seeds nothing", function () {
    assertEqual(MC.Daily.seedForKey("not-a-date"), null, "a garbage key seeds nothing");
    assertEqual(MC.Daily.seedForKey("2026-02-30"), null, "a nonexistent date seeds nothing");
    assertEqual(MC.Daily.seedForKey(""), null, "an empty key seeds nothing");
    assertEqual(MC.Daily.seedFor("2026-02-30", "site-one.example"), null,
      "the pure form refuses a nonexistent date too, on any site");
  });
  test(DLY, "isFutureKey is false for yesterday and today and true for tomorrow", function () {
    assertFalse(MC.Daily.isFutureKey(dayKeyOffset(-1)), "yesterday is not future");
    assertFalse(MC.Daily.isFutureKey(dayKeyOffset(0)), "today is not future");
    assertTrue(MC.Daily.isFutureKey(dayKeyOffset(1)), "tomorrow is future");
    assertEqual(MC.Daily.todayKey(), dayKeyOffset(0), "todayKey is today's key");
  });
  test(DLY, "isPlayable refuses future and invalid keys, and a past key is playable exactly when not done", function () {
    assertFalse(MC.Daily.isPlayable(dayKeyOffset(1)), "a future date cannot be played");
    assertFalse(MC.Daily.isPlayable("not-a-date"), "an invalid key cannot be played");
    assertFalse(MC.Daily.isPlayable("2026-02-30"), "a nonexistent date cannot be played");
    let yesterday = dayKeyOffset(-1);
    assertEqual(MC.Daily.isPlayable(yesterday), !MC.Daily.isDone(yesterday),
      "yesterday is playable exactly when it is not finished");
  });
  test(DLY, "isDone is false for an invalid key, and markDone with an invalid key does not throw", function () {
    assertFalse(MC.Daily.isDone("not-a-date"), "an invalid key is not done");
    assertFalse(MC.Daily.isDone("2026-02-30"), "a nonexistent date is not done");
    let threw = false;
    try {
      MC.Daily.markDone("not-a-date");
      MC.Daily.markDone("2026-02-30");
      MC.Daily.markDone("");
    } catch (error) { threw = true; }
    assertFalse(threw, "markDone refuses invalid keys without throwing");
    assertFalse(MC.Daily.isDone("not-a-date"), "nothing was marked done");
  });
  /* a real game (the real Puzzle and Solver modules, silent
     audio) dealt as a Daily round for the pinned date, wired
     exactly as main.js wires the live game — the Daily seed
     lookup included. Passing a fake site name deals that
     site's boards instead of this page's, through the same
     seedFor the live lookup uses. The board's signature is
     every number cell's answer and blank flag, in key order —
     two deals with the same signature are the same board */
  function makeRealDailyGame(site) {
    let game = MC.createGame({
      puzzle: MC.Puzzle,
      solver: MC.Solver,
      audio: { playChip: function () {}, playWin: function () {} },
      translate: MC.i18n.translate,
      onDailyWin: null,
      dailySeedForKey: site ?
        function (key) { return MC.Daily.seedFor(key, site); } :
        function (key) { return MC.Daily.seedForKey(key); }
    });
    game.setListener(function () {});
    return game;
  }
  function boardSignatureOf(game) {
    let cellMap = game.state().cellMap;
    return Object.keys(cellMap).sort().map(function (k) {
      let cell = cellMap[k];
      return cell.type === "num" ? k + "=" + cell.answer + (cell.blank ? "?" : "!") : k + ":" + cell.type;
    }).join("|");
  }
  test(DLY, "opening the same Daily date again deals the same board — across visits too", function () {
    /* the same date dealt repeatedly through the real state
       owner, and again from a SECOND game instance — a new
       instance is what a later visit (or another device
       opening this same site) amounts to, so identical
       signatures across instances pin "same date, same site,
       same board" exactly, with no randomness to hide behind */
    let first = makeRealDailyGame();
    first.newGame("medium", "2026-11-28");
    assertTrue(first.hasState(), "the first deal started a round");
    assertEqual(first.dailyKey(), "2026-11-28",
      "the deal still carries the date key, so a win would mark that day finished");
    let signature = boardSignatureOf(first);
    first.newGame("medium", "2026-11-28");
    assertEqual(boardSignatureOf(first), signature,
      "reopening 2026-11-28 in the same visit deals the identical board");
    let secondVisit = makeRealDailyGame();
    secondVisit.newGame("medium", "2026-11-28");
    assertEqual(boardSignatureOf(secondVisit), signature,
      "a fresh game instance deals the identical board for 2026-11-28");
  });
  test(DLY, "a different date deals a different board on the same site", function () {
    let game = makeRealDailyGame();
    game.newGame("medium", "2026-11-28");
    let signature = boardSignatureOf(game);
    game.newGame("medium", "2026-11-29");
    assertTrue(boardSignatureOf(game) !== signature,
      "2026-11-29 does not deal 2026-11-28's board");
  });
  test(DLY, "the same date deals a different board on another site", function () {
    /* the player's exact ask: web site 1 and web site 2 must
       differ for the same date. Two games whose seed lookups
       are bound to two different fake sites, one pinned date */
    let siteOne = makeRealDailyGame("site-one.example");
    siteOne.newGame("medium", "2026-11-28");
    let siteTwo = makeRealDailyGame("site-two.example");
    siteTwo.newGame("medium", "2026-11-28");
    assertTrue(boardSignatureOf(siteOne) !== boardSignatureOf(siteTwo),
      "2026-11-28 on site-two.example is not 2026-11-28 on site-one.example");
    /* and each fake site is stable for itself, like the real one */
    let siteOneAgain = makeRealDailyGame("site-one.example");
    siteOneAgain.newGame("medium", "2026-11-28");
    assertEqual(boardSignatureOf(siteOneAgain), boardSignatureOf(siteOne),
      "site-one.example deals its own 2026-11-28 board again");
  });
  test(DLY, "a Practice deal stays random: repeated deals differ", function () {
    /* only Daily is seeded: a practice round (no daily key)
       still draws from fresh-random generation, so five deals
       are not all the same board (the chance of five
       independent random medium boards coinciding is
       negligible, so "not all identical" is the exact,
       non-flaky form of "random" to pin) */
    let game = makeRealDailyGame();
    let signatures = {};
    let distinct = 0;
    for (let i = 0; i < 5; i++) {
      game.newGame("medium");
      assertEqual(game.dailyKey(), null, "a practice deal carries no date key");
      let signature = boardSignatureOf(game);
      if (!signatures[signature]) { signatures[signature] = true; distinct++; }
    }
    assertTrue(distinct > 1,
      "five practice deals dealt more than one distinct board (found " + distinct + ")");
  });
  test(DLY, "Try again still restarts the same Daily arrangement", function () {
    /* a retry keeps the arrangement in hand, never a re-deal:
       a player who lost a Daily round and taps Try again
       retries the board they just played — restartSame never
       re-deals, for Daily exactly as for Practice (suite 2
       pins the same rule on the fixed board). A fresh opening
       of the date would land on this same board anyway, since
       the date and this site fix it — the retry simply does
       not depend on that */
    let game = makeRealDailyGame();
    game.newGame("medium", "2026-11-28");
    let before = boardSignatureOf(game);
    game.restartSame();
    assertEqual(boardSignatureOf(game), before,
      "restarting the Daily round kept the same board");
    assertEqual(game.dailyKey(), "2026-11-28", "the retried round still belongs to the same date");
  });

  /* ================= suite 14: registration (pure) =================
     The registry factory exercised directly, on a scratch
     storage key of its own. HARD RULES for this suite: the
     player's real registry (MC.Player, on the real key) is
     never touched, and every test removes the scratch key at
     the end and asserts it is gone, so a failing test cannot
     leak a fake registration into the device either. All
     names are obviously fake. */
  const PURE = "Registration (pure)";
  const SCRATCH_KEY = "math-crossword-player-test";
  const SCRATCH_KEY_2 = "math-crossword-player-test-2";

  function scratchRegistry() {
    try { global.localStorage.removeItem(SCRATCH_KEY); } catch (error) { /* storage unavailable */ }
    return MC.createPlayerRegistry(SCRATCH_KEY);
  }
  function assertScratchRemoved() {
    assertEqual(global.localStorage.getItem(SCRATCH_KEY), null, "the scratch key is gone afterwards");
  }
  function cleanupScratch() {
    try {
      global.localStorage.removeItem(SCRATCH_KEY);
      global.localStorage.removeItem(SCRATCH_KEY_2);
    } catch (error) { /* storage unavailable */ }
  }

  test(PURE, "adding a name returns it and lists it", function () {
    let registry = scratchRegistry();
    try {
      assertEqual(registry.add("Test User"), "Test User", "add returns the registered name");
      assertDeepEqual(registry.list(), ["Test User"], "the name is listed");
    } finally { cleanupScratch(); }
    assertScratchRemoved();
  });
  test(PURE, "isTaken ignores letter case and surrounding spaces", function () {
    let registry = scratchRegistry();
    try {
      registry.add("Test User");
      assertTrue(registry.isTaken("test user"), "lowercase matches");
      assertTrue(registry.isTaken(" Test User "), "surrounding spaces are ignored");
      assertTrue(registry.isTaken("TEST USER"), "uppercase matches");
      assertFalse(registry.isTaken("Alex"), "a different name is not taken");
    } finally { cleanupScratch(); }
    assertScratchRemoved();
  });
  test(PURE, "isTaken does NOT ignore a double inner space", function () {
    let registry = scratchRegistry();
    try {
      registry.add("Test User");
      /* pinned on purpose: only surrounding spaces and letter
         case are ignored when names are compared — the inside
         of the name must match exactly, so "Test  User" (two
         spaces) is a different name from "Test User" */
      assertFalse(registry.isTaken("Test  User"), "a double inner space makes a different name");
    } finally { cleanupScratch(); }
    assertScratchRemoved();
  });
  test(PURE, "adding a case/space duplicate returns null and changes nothing", function () {
    let registry = scratchRegistry();
    try {
      registry.add("Test User");
      assertEqual(registry.add("test user"), null, "the lowercase duplicate is refused");
      assertEqual(registry.add(" Test User "), null, "the padded duplicate is refused");
      assertEqual(registry.list().length, 1, "the registry still holds exactly one name");
    } finally { cleanupScratch(); }
    assertScratchRemoved();
  });
  test(PURE, "empty and spaces-only names are refused", function () {
    let registry = scratchRegistry();
    try {
      assertEqual(registry.add(""), null, "an empty name is refused");
      assertEqual(registry.add("   "), null, "a spaces-only name is refused");
      assertDeepEqual(registry.list(), [], "nothing was registered");
    } finally { cleanupScratch(); }
    assertScratchRemoved();
  });
  test(PURE, "an overlong name is stored sliced to the 24-character limit", function () {
    let registry = scratchRegistry();
    try {
      let longName = "ABCDEFGHIJKLMNOPQRSTUVWX0123456789ABCDEF";
      assertEqual(longName.length, 40, "the fixture name is 40 characters");
      let expected = longName.slice(0, MC.CONFIG.PLAYER_NAME_MAX_LENGTH);
      assertEqual(expected.length, 24, "the limit is 24 characters");
      assertEqual(registry.add(longName), expected, "add returns the sliced name");
      assertDeepEqual(registry.list(), [expected], "the registry holds the sliced name");
    } finally { cleanupScratch(); }
    assertScratchRemoved();
  });
  test(PURE, "an overlong re-typing of a registered at-limit name is a duplicate", function () {
    let registry = scratchRegistry();
    try {
      let atLimit = "Test User With Long Name";
      assertEqual(atLimit.length, MC.CONFIG.PLAYER_NAME_MAX_LENGTH, "the fixture name sits exactly at the limit");
      assertEqual(registry.add(atLimit), atLimit, "the at-limit name registers");
      /* typed again with extra characters past the limit, the
         name cleans (slices) back to the registered one — so
         it is a duplicate, and add must refuse it */
      assertEqual(registry.add(atLimit + " With Extra Characters"), null,
        "the overlong duplicate is refused");
      assertEqual(registry.list().length, 1, "still exactly one name");
    } finally { cleanupScratch(); }
    assertScratchRemoved();
  });
  test(PURE, "a name added with surrounding spaces is stored trimmed", function () {
    let registry = scratchRegistry();
    try {
      assertEqual(registry.add("  Alex  "), "Alex", "add returns the trimmed name");
      assertDeepEqual(registry.list(), ["Alex"], "the stored name is the trimmed form");
    } finally { cleanupScratch(); }
    assertScratchRemoved();
  });
  test(PURE, "list() returns a copy the caller cannot mutate the registry through", function () {
    let registry = scratchRegistry();
    try {
      registry.add("Test User");
      let copy = registry.list();
      copy.push("Sam");
      copy[0] = "Changed";
      assertDeepEqual(registry.list(), ["Test User"], "the registry is unaffected by edits to the returned list");
    } finally { cleanupScratch(); }
    assertScratchRemoved();
  });
  test(PURE, "a fresh registry on the scratch key starts empty", function () {
    let registry = scratchRegistry();
    try {
      assertDeepEqual(registry.list(), [], "no names on a fresh key");
      assertFalse(registry.isTaken("Test User"), "nothing is taken on a fresh key");
    } finally { cleanupScratch(); }
    assertScratchRemoved();
  });
  test(PURE, "two registries on different keys are independent", function () {
    cleanupScratch();
    let first = MC.createPlayerRegistry(SCRATCH_KEY);
    let second = MC.createPlayerRegistry(SCRATCH_KEY_2);
    try {
      first.add("Alex");
      assertDeepEqual(first.list(), ["Alex"], "the first registry holds the name");
      assertDeepEqual(second.list(), [], "the second registry is unaffected");
      second.add("Sam");
      assertDeepEqual(first.list(), ["Alex"], "the first registry is unaffected in return");
    } finally { cleanupScratch(); }
    assertEqual(global.localStorage.getItem(SCRATCH_KEY_2), null, "the second scratch key is gone afterwards");
    assertScratchRemoved();
  });
  test(PURE, "a name persists across registry instances on the same key", function () {
    let registry = scratchRegistry();
    try {
      registry.add("Sam");
      let reopened = MC.createPlayerRegistry(SCRATCH_KEY);
      assertDeepEqual(reopened.list(), ["Sam"], "a second instance on the key lists the saved name");
    } finally { cleanupScratch(); }
    assertScratchRemoved();
  });
  test(PURE, "tampered storage: a mixed-type JSON array keeps only its real names", function () {
    cleanupScratch();
    try {
      global.localStorage.setItem(SCRATCH_KEY, "[\"Test User\", 42, null, \"\"]");
      let registry = MC.createPlayerRegistry(SCRATCH_KEY);
      assertDeepEqual(registry.list(), ["Test User"],
        "numbers, nulls and empty strings in the stored array are dropped");
    } finally { cleanupScratch(); }
    assertScratchRemoved();
  });
  test(PURE, "tampered storage: a bare plain name still counts as one registration", function () {
    cleanupScratch();
    try {
      /* an earlier build stored a lone name without JSON
         wrapping; that legacy form must keep working */
      global.localStorage.setItem(SCRATCH_KEY, "Test User");
      let registry = MC.createPlayerRegistry(SCRATCH_KEY);
      assertDeepEqual(registry.list(), ["Test User"], "the plain name is the one registration");
    } finally { cleanupScratch(); }
    assertScratchRemoved();
  });
  test(PURE, "tampered storage: invalid JSON that opens like JSON registers nobody", function () {
    cleanupScratch();
    try {
      global.localStorage.setItem(SCRATCH_KEY, "{{{");
      let registry = null;
      let threw = false;
      try { registry = MC.createPlayerRegistry(SCRATCH_KEY); } catch (error) { threw = true; }
      assertFalse(threw, "corrupt storage does not throw");
      /* "{{{" is a corrupted structured value, not a name: it
         must not become a phantom registration (player.js's
         readNames explains why) */
      assertDeepEqual(registry.list(), [], "nobody is registered from corrupt JSON-shaped storage");
    } finally { cleanupScratch(); }
    assertScratchRemoved();
  });
  test(PURE, "tampered storage: a bare JSON number registers nobody", function () {
    cleanupScratch();
    try {
      global.localStorage.setItem(SCRATCH_KEY, "42");
      let registry = MC.createPlayerRegistry(SCRATCH_KEY);
      assertDeepEqual(registry.list(), [], "a JSON value that is not an array of names is not a registration");
    } finally { cleanupScratch(); }
    assertScratchRemoved();
  });

  /* ================= suite 15: i18n =================
     The language tables and the language switch. HARD RULE
     for this suite: the player's real language choice is
     never left changed — every test that switches language
     restores the original in a finally and asserts the
     restore took. The tables are read through the seam
     i18n.js exposes for these tests (MC.i18n.tables). */
  const I18N = "i18n";

  test(I18N, "the English and Chinese tables carry exactly the same keys", function () {
    let tables = MC.i18n.tables;
    assertTrue(!!tables && !!tables.en && !!tables.zh, "both language tables are exposed");
    Object.keys(tables.en).forEach(function (key) {
      assertTrue(Object.prototype.hasOwnProperty.call(tables.zh, key),
        "key " + key + " exists in the Chinese table");
    });
    Object.keys(tables.zh).forEach(function (key) {
      assertTrue(Object.prototype.hasOwnProperty.call(tables.en, key),
        "key " + key + " exists in the English table");
    });
    assertEqual(Object.keys(tables.en).length, Object.keys(tables.zh).length, "the tables have the same size");
  });
  test(I18N, "each key has the same kind of value in both languages", function () {
    let tables = MC.i18n.tables;
    Object.keys(tables.en).forEach(function (key) {
      let enValue = tables.en[key], zhValue = tables.zh[key];
      assertEqual(typeof zhValue, typeof enValue, "key " + key + " has the same type in both languages");
      if (typeof enValue === "function") {
        assertTrue(typeof zhValue === "function", "key " + key + " is a function in Chinese too");
      } else if (typeof enValue === "string") {
        assertTrue(typeof zhValue === "string" && zhValue.length > 0,
          "key " + key + " is a non-empty string in Chinese too");
      }
    });
    assertEqual(tables.en.calWeekdays.length, 7, "the English weekday table has seven entries");
    assertEqual(tables.zh.calWeekdays.length, 7, "the Chinese weekday table has seven entries");
  });
  test(I18N, "an unknown language code is refused and the language is unchanged", function () {
    let before = MC.i18n.language();
    assertFalse(MC.i18n.setLanguage("xx"), "setLanguage refuses a code with no table");
    assertEqual(MC.i18n.language(), before, "the current language did not move");
  });
  test(I18N, "switching to Chinese translates, and switching back restores", function () {
    let original = MC.i18n.language();
    let originalTitle = MC.i18n.translate("title");
    try {
      assertTrue(MC.i18n.setLanguage("zh"), "switching to Chinese is accepted");
      assertEqual(MC.i18n.translate("title"), "数学十字谜", "the title in Chinese");
      assertEqual(MC.i18n.translate("menuDaily"), "每日", "the Daily menu label in Chinese");
    } finally {
      MC.i18n.setLanguage(original);
    }
    assertEqual(MC.i18n.language(), original, "the original language was restored");
    assertEqual(MC.i18n.translate("title"), originalTitle, "the title is back in the original language");
  });
  test(I18N, "every key in the current language translates to a defined value", function () {
    let tables = MC.i18n.tables;
    Object.keys(tables[MC.i18n.language()]).forEach(function (key) {
      assertTrue(MC.i18n.translate(key) !== undefined, "translate(" + key + ") is defined");
    });
  });
  test(I18N, "hasLanguage knows the real codes and refuses unknown ones", function () {
    assertTrue(MC.i18n.hasLanguage("en"), "English exists");
    assertTrue(MC.i18n.hasLanguage("zh"), "Chinese exists");
    assertFalse(MC.i18n.hasLanguage("xx"), "an unknown code does not exist");
    assertFalse(MC.i18n.hasLanguage(""), "an empty code does not exist");
  });
  test(I18N, "the language choice persists to its localStorage key", function () {
    let original = MC.i18n.language();
    try {
      MC.i18n.setLanguage("zh");
      assertEqual(global.localStorage.getItem(MC.CONFIG.LANG_STORAGE_KEY), "zh",
        "switching to Chinese wrote 'zh' to the language storage key");
    } finally {
      MC.i18n.setLanguage(original);
    }
    assertEqual(MC.i18n.language(), original, "the original language was restored");
  });

  /* ================= suite 16: operations table =================
     The one operation table (MC.Ops) that generation, judging
     and the solver all share, plus the shared utilities in
     MC.util. fill() is a single-try function by design — it
     returns null to tell its caller to try again (generation
     retries it up to EQUATION_TRIES times) — so the tests
     that need a completed triple retry it the same bounded
     way instead of demanding success on one draw. */
  const OPS = "Operations table";
  const OP_LIST = ["+", "-", "*", "/"];

  function fillWithRetry(op, known, max) {
    for (let i = 0; i < MC.CONFIG.EQUATION_TRIES; i++) {
      let filled = MC.Ops.table[op].fill(known, max);
      if (filled) return filled;
    }
    return null;
  }

  test(OPS, "holds() has true and false cases for every operation", function () {
    let cases = [
      ["+", 2, 3, 5, true], ["+", 2, 3, 6, false],
      ["-", 7, 3, 4, true], ["-", 7, 3, 5, false],
      ["*", 4, 5, 20, true], ["*", 4, 5, 21, false],
      ["/", 20, 5, 4, true], ["/", 20, 5, 5, false]
    ];
    cases.forEach(function (entry) {
      assertEqual(MC.Ops.holds(entry[0], entry[1], entry[2], entry[3]), entry[4],
        "holds(" + entry[0] + ", " + entry[1] + ", " + entry[2] + ", " + entry[3] + ")");
    });
  });
  test(OPS, "symbolOf returns each operation's display symbol", function () {
    assertEqual(MC.Ops.symbolOf("+"), "+", "plus");
    assertEqual(MC.Ops.symbolOf("-"), "−", "minus (the typographic minus sign)");
    assertEqual(MC.Ops.symbolOf("*"), "×", "times");
    assertEqual(MC.Ops.symbolOf("/"), "÷", "divide");
  });
  test(OPS, "addition and multiplication are commutative when judging", function () {
    assertTrue(MC.Ops.holds("+", 5, 7, 12), "5 + 7 = 12");
    assertTrue(MC.Ops.holds("+", 7, 5, 12), "7 + 5 = 12");
    assertTrue(MC.Ops.holds("*", 5, 7, 35), "5 × 7 = 35");
    assertTrue(MC.Ops.holds("*", 7, 5, 35), "7 × 5 = 35");
  });
  test(OPS, "division swaps divisor and quotient when judging", function () {
    /* both readings say the same thing — 18 = divisor ×
       quotient — so both hold, and a wrong pairing does not */
    assertTrue(MC.Ops.holds("/", 18, 9, 2), "18 ÷ 9 = 2");
    assertTrue(MC.Ops.holds("/", 18, 2, 9), "18 ÷ 2 = 9");
    assertFalse(MC.Ops.holds("/", 18, 9, 3), "18 ÷ 9 = 3 does not hold");
  });
  test(OPS, "division by zero never holds", function () {
    assertFalse(MC.Ops.holds("/", 10, 0, 0), "10 ÷ 0 = 0 does not hold");
    assertFalse(MC.Ops.holds("/", 10, 0, 10), "10 ÷ 0 = 10 does not hold");
    assertFalse(MC.Ops.holds("/", 0, 0, 0), "0 ÷ 0 = 0 does not hold");
  });
  test(OPS, "neededValue finds the one missing value, or null when there is none", function () {
    let cases = [
      ["/", null, 2, 5, 10], ["/", 10, null, 5, 2], ["/", 10, 2, null, 5],
      ["/", 10, null, 3, null], /* 10 is not divisible by 3 */
      ["*", null, 7, 35, 5], ["*", null, 7, 36, null], /* 36 is not divisible by 7 */
      ["+", null, 7, 12, 5], ["-", 12, null, 5, 7],
      ["-", null, 5, 7, 12], ["+", 5, 7, null, 12]
    ];
    cases.forEach(function (entry) {
      assertEqual(MC.Ops.neededValue(entry[0], entry[1], entry[2], entry[3]), entry[4],
        "neededValue(" + entry[0] + ", " + entry[1] + ", " + entry[2] + ", " + entry[3] + ")");
    });
  });
  test(OPS, "fill() keeps a completed triple that agrees and rejects one that does not", function () {
    let triples = { "+": [5, 7, 12], "-": [12, 5, 7], "*": [5, 7, 35], "/": [18, 9, 2] };
    OP_LIST.forEach(function (op) {
      let triple = triples[op];
      let agreed = MC.Ops.table[op].fill({ a: triple[0], b: triple[1], res: triple[2] }, 99);
      assertDeepEqual(agreed, { a: triple[0], b: triple[1], res: triple[2] },
        op + ": an agreeing triple is returned as it stands");
      let disagreed = MC.Ops.table[op].fill({ a: triple[0], b: triple[1], res: triple[2] + 1 }, 99);
      assertEqual(disagreed, null, op + ": a disagreeing triple is refused");
    });
  });
  test(OPS, "fill() respects its bounds", function () {
    OP_LIST.forEach(function (op) {
      for (let i = 0; i < 5; i++) {
        let filled = fillWithRetry(op, { a: null, b: null, res: null }, 99);
        assertTrue(!!filled, op + " filled a triple within the retry budget");
        if (!filled) return;
        assertTrue(filled.res <= 99, op + ": the result is at most the max");
        assertTrue(filled.a >= 1 && filled.b >= 1 && filled.res >= 1, op + ": every value is at least 1");
        if (op === "*") {
          assertTrue(filled.a >= 2 && filled.a <= 12 && filled.b >= 2 && filled.b <= 12,
            "*: both factors are within 2..12");
        }
        if (op === "/") {
          /* for division the bounded factors are the divisor
             and the quotient (the two interchangeable values);
             the dividend is bounded by the max, like a result */
          assertTrue(filled.b >= 2 && filled.b <= 12 && filled.res >= 2 && filled.res <= 12,
            "/: divisor and quotient are within 2..12");
          assertTrue(filled.a <= 99, "/: the dividend is at most the max");
        }
      }
    });
  });
  test(OPS, "fill() with no known values returns a triple that holds, for every operation", function () {
    OP_LIST.forEach(function (op) {
      let filled = fillWithRetry(op, { a: null, b: null, res: null }, 99);
      assertTrue(!!filled, op + " produced a triple");
      if (filled) assertTrue(MC.Ops.holds(op, filled.a, filled.b, filled.res),
        op + ": the filled triple " + filled.a + ", " + filled.b + ", " + filled.res + " holds");
    });
  });
  test(OPS, "fill('+') with a result of 1 is impossible and returns null", function () {
    /* two operands of at least 1 cannot sum to 1 */
    assertEqual(MC.Ops.table["+"].fill({ a: null, b: null, res: 1 }, 99), null,
      "no pair of operands sums to 1");
  });
  test(OPS, "randomInt handles its edges and stays in range", function () {
    assertEqual(MC.util.randomInt(5, 3), null, "max below min returns null");
    assertEqual(MC.util.randomInt(5, 5), 5, "min equal to max returns that value");
    for (let i = 0; i < 20; i++) {
      let value = MC.util.randomInt(1, 3);
      assertTrue(value >= 1 && value <= 3, "randomInt(1, 3) stays in range");
    }
  });
  test(OPS, "shuffle preserves the multiset and does not mutate its input", function () {
    let input = [5, 1, 4, 1, 3, 2];
    let before = input.slice();
    let shuffled = MC.util.shuffle(input);
    assertDeepEqual(input, before, "the input array is untouched");
    assertDeepEqual(shuffled.slice().sort(function (a, b) { return a - b; }),
      before.slice().sort(function (a, b) { return a - b; }),
      "the shuffled copy holds the same values");
  });
  test(OPS, "divisorsIn lists exactly the divisors in range", function () {
    assertDeepEqual(MC.util.divisorsIn(12, 2, 12), [2, 3, 4, 6, 12], "divisors of 12 within 2..12");
    assertDeepEqual(MC.util.divisorsIn(7, 2, 12), [7], "a prime's only in-range divisor is itself");
  });
  test(OPS, "factorPairOf finds an in-range pair or refuses", function () {
    let pair = MC.util.factorPairOf(12);
    assertTrue(!!pair, "12 has a factor pair");
    if (pair) {
      assertTrue(pair.a >= 2 && pair.a <= 12 && pair.b >= 2 && pair.b <= 12,
        "both factors are within 2..12");
      assertEqual(pair.a * pair.b, 12, "the pair multiplies to 12");
    }
    assertEqual(MC.util.factorPairOf(13), null, "13 has no factor pair within 2..12");
  });
  test(OPS, "cellKey joins row and column", function () {
    assertEqual(MC.util.cellKey(3, 4), "3,4", "cellKey(3, 4)");
    assertEqual(MC.util.cellKey(0, 0), "0,0", "cellKey(0, 0)");
  });

  /* ================= suite 17: solver =================
     findSolution on the fixed one-equation board (7 × □ = □,
     tiles 8 / 50 / 56), built here as a raw solver context —
     the same shape state.js hands the solver — plus real
     generated boards. The solver is a pure function of the
     board it is handed, so these tests place numbers by
     writing the context directly. */
  const SOL = "Solver";

  function solverEq() {
    return {
      dir: "H", r: 0, c: 0, op: "*",
      cells: [{ r: 0, c: 0 }, { r: 0, c: 1 }, { r: 0, c: 2 }, { r: 0, c: 3 }, { r: 0, c: 4 }],
      pa: { r: 0, c: 0 }, pb: { r: 0, c: 2 }, pres: { r: 0, c: 4 }
    };
  }
  /* placements maps a cell key to the value sitting in it;
     the matching tile is marked used, as a real board would */
  function solverContextWith(placements) {
    let cellMap = {
      "0,0": { type: "num", answer: 7, blank: false, filled: false, value: null, tileIdx: null },
      "0,1": { type: "op", symbol: "×" },
      "0,2": { type: "num", answer: 8, blank: true, filled: false, value: null, tileIdx: null },
      "0,3": { type: "eq", symbol: "=" },
      "0,4": { type: "num", answer: 56, blank: true, filled: false, value: null, tileIdx: null }
    };
    let tiles = [
      { id: 0, value: 8, used: false, orig: 0 },
      { id: 1, value: 50, used: false, orig: 1 },
      { id: 2, value: 56, used: false, orig: 2 }
    ];
    Object.keys(placements).forEach(function (k) {
      cellMap[k].filled = true;
      cellMap[k].value = placements[k];
      tiles.forEach(function (tile) { if (tile.value === placements[k]) tile.used = true; });
    });
    return { cellMap: cellMap, eqs: [solverEq()], tiles: tiles };
  }

  test(SOL, "an empty board solves with 8 at the operand and 56 at the result", function () {
    let solution = MC.Solver.findSolution(solverContextWith({}));
    assertTrue(!!solution, "the empty board has a solution");
    assertEqual(solution[KEY_A], 8, "the operand is 8");
    assertEqual(solution[KEY_RES], 56, "the result is 56");
    assertFalse(MC.Solver.findSolution.exhausted, "the quick solve did not exhaust the search");
  });
  test(SOL, "a placed operand is respected: with 8 placed the solution still puts 56 at the result", function () {
    let solution = MC.Solver.findSolution(solverContextWith({ "0,2": 8 }));
    assertTrue(!!solution, "the board still solves");
    assertEqual(solution[KEY_A], 8, "the placed 8 stands");
    assertEqual(solution[KEY_RES], 56, "the result is 56");
  });
  test(SOL, "a wrong result placed makes the board unsolvable", function () {
    let solution = MC.Solver.findSolution(solverContextWith({ "0,4": 50 }));
    assertEqual(solution, null, "7 × □ = 50 has no completion with these tiles");
    assertFalse(MC.Solver.findSolution.exhausted, "the board was proven unsolvable, not abandoned");
  });
  test(SOL, "ignoring the wrong result cell lets the solver judge the rest of the board", function () {
    /* ignoreKeys treats the named cell as still empty (its
       tile counts as available again) — how the game judges a
       new placement while an earlier wrong number still sits
       on the board */
    let context = solverContextWith({ "0,2": 8, "0,4": 50 });
    let solution = MC.Solver.findSolution(context, { "0,4": true });
    assertTrue(!!solution, "with the 50 ignored, the board solves");
    assertEqual(solution[KEY_A], 8, "the placed operand stands");
    assertEqual(solution[KEY_RES], 56, "the ignored result cell takes its correct value");
  });
  test(SOL, "a fully filled wrong board has no solution", function () {
    let solution = MC.Solver.findSolution(solverContextWith({ "0,2": 8, "0,4": 50 }));
    assertEqual(solution, null, "7 × 8 = 50 completed wrong solves to nothing");
  });
  test(SOL, "real generated easy and medium boards solve with every equation holding", function () {
    ["easy", "medium"].forEach(function (difficulty) {
      let puzzle = MC.Puzzle.generate(difficulty, 555);
      assertTrue(!!puzzle, difficulty + " puzzle generated");
      let board = MC.Puzzle.buildBoard(puzzle);
      let solution = MC.Solver.findSolution({ cellMap: board.cellMap, eqs: puzzle.eqs, tiles: board.tiles });
      assertTrue(!!solution, difficulty + " board has a solution");
      assertFalse(MC.Solver.findSolution.exhausted, difficulty + " solved within the node cap");
      if (solution) {
        puzzle.eqs.forEach(function (eq, index) {
          assertTrue(MC.Ops.holds(eq.op,
            solution[keyOfPos(eq.pa)], solution[keyOfPos(eq.pb)], solution[keyOfPos(eq.pres)]),
            difficulty + " solution satisfies equation " + index);
        });
      }
    });
  });

  /* ================= suite 18: calendar rendering =================
     The rendered month grid itself, complementing suites 1
     and 6–9 (which pin the landing and highlight rules): the
     month-stepping buttons, the grid's shape, the button/span
     split between in-month days and spill-over days, and the
     weekday header's language. Every test leaves the calendar
     on a plain opening afterwards, as the other suites do. */
  const CAL2 = "Calendar rendering";

  /* the month a rendered title names, found by matching the
     title against the months around today (an opening may
     land up to a year back, on the previous unpracticed date) */
  function shownMonthFromTitle(titleText) {
    let now = new Date();
    for (let offset = -24; offset <= 36; offset++) {
      let candidate = new Date(now.getFullYear(), now.getMonth() + offset, 1);
      if (titleText === monthTitleOf(candidate)) return candidate;
    }
    return null;
  }
  function assertGridShape(grid) {
    assertTrue(grid.children.length % 7 === 0,
      "the grid is a whole number of weeks (" + grid.children.length + " cells)");
    assertTrue(grid.children.length >= 28 && grid.children.length <= 42,
      "the grid holds between 28 and 42 cells (" + grid.children.length + ")");
  }
  function restorePlainCalendarOpening() {
    MC.setCalendarChosen(null);
    MC.showCalendar();
  }

  test(CAL2, "the prev and next buttons step the title month, across a year boundary and past the current month", function () {
    let prev = document.getElementById("calPrevBtn");
    let next = document.getElementById("calNextBtn");
    let title = document.getElementById("calTitle");
    let grid = document.getElementById("calGrid");
    if (!prev || !next || !title || !grid || typeof prev.click !== "function" || typeof next.click !== "function") {
      /* no real nav buttons in this run's document: the
         stepping itself cannot be driven (suite 7 pins the
         kept state for this case) */
      return;
    }
    restorePlainCalendarOpening();
    assertGridShape(grid);
    let start = shownMonthFromTitle(title.textContent);
    assertTrue(!!start, "the opening month is identifiable from its title");
    if (!start) { restorePlainCalendarOpening(); return; }
    next.click();
    assertEqual(title.textContent, monthTitleOf(new Date(start.getFullYear(), start.getMonth() + 1, 1)),
      "the next button stepped one month forward");
    assertGridShape(grid);
    prev.click();
    assertEqual(title.textContent, monthTitleOf(start), "the previous button stepped back to the opening month");
    /* walk forward to December, then one more step into
       January of the next year — stepping forward is allowed
       past the current month, into future months */
    let guard = 0;
    let shown = shownMonthFromTitle(title.textContent);
    while (shown && shown.getMonth() !== 11 && guard < 15) {
      next.click();
      shown = shownMonthFromTitle(title.textContent);
      guard++;
    }
    assertTrue(!!shown && shown.getMonth() === 11, "the walk reached December");
    if (shown && shown.getMonth() === 11) {
      let january = new Date(shown.getFullYear() + 1, 0, 1);
      next.click();
      assertEqual(title.textContent, monthTitleOf(january), "the next button crossed into January of the next year");
      assertGridShape(grid);
      let now = new Date();
      assertTrue(january.getTime() > new Date(now.getFullYear(), now.getMonth(), 1).getTime(),
        "the stepped-to month is past the current month: forward stepping is not capped at today");
    }
    restorePlainCalendarOpening();
  });
  test(CAL2, "done and future days are disabled buttons with a date key, playable days enabled ones, spill-over days spans", function () {
    restorePlainCalendarOpening();
    let grid = document.getElementById("calGrid");
    assertTrue(!!grid, "calendar grid exists");
    let buttons = 0;
    for (let i = 0; i < grid.children.length; i++) {
      let cell = grid.children[i];
      if (cell.classList.contains("outside")) {
        /* spill-over days of the neighbouring months are
           plain dimmed text, never buttons */
        assertEqual(cell.tagName, "SPAN", "spill-over cell " + i + " is a span, not a button");
        assertTrue(!cell.dataset || !cell.dataset.date, "spill-over cell " + i + " carries no date key");
        continue;
      }
      buttons++;
      assertEqual(cell.tagName, "BUTTON", "in-month cell " + i + " is a button");
      assertTrue(!!cell.dataset && typeof cell.dataset.date === "string" && cell.dataset.date.length === 10,
        "in-month cell " + i + " carries its date key");
      if (cell.classList.contains("done") || cell.classList.contains("future")) {
        assertTrue(cell.disabled === true, "cell " + i + " (done or future) is disabled");
      } else {
        assertTrue(cell.classList.contains("playable"), "cell " + i + " is playable");
        assertTrue(cell.disabled === false, "playable cell " + i + " is enabled");
      }
    }
    assertTrue(buttons > 0, "the month on show has day buttons");
  });
  test(CAL2, "the weekday headers follow the language", function () {
    let original = MC.i18n.language();
    function weekdayLabels() {
      let spans = typeof document.querySelectorAll === "function"
        ? document.querySelectorAll(".cal-weekdays span") : [];
      if (spans && spans.length === 7) {
        let labels = [];
        for (let i = 0; i < 7; i++) labels.push(spans[i].textContent);
        return labels;
      }
      /* this run's document has no weekday spans to read (the
         headless fixture): assert the translate table the
         header is rendered from instead */
      return MC.i18n.translate("calWeekdays");
    }
    try {
      MC.i18n.setLanguage("en");
      if (MC.refreshCalendar) MC.refreshCalendar();
      assertDeepEqual(weekdayLabels(), ["Sun", "Mon", "Tue", "Wed", "Thu", "Fri", "Sat"],
        "the English weekday headers are Sun..Sat");
      MC.i18n.setLanguage("zh");
      if (MC.refreshCalendar) MC.refreshCalendar();
      assertDeepEqual(weekdayLabels(), ["日", "一", "二", "三", "四", "五", "六"],
        "the Chinese weekday headers follow the language");
    } finally {
      MC.i18n.setLanguage(original);
      if (MC.refreshCalendar) MC.refreshCalendar();
    }
    assertEqual(MC.i18n.language(), original, "the original language was restored");
  });
  test(CAL2, "a finished date the player chose keeps its chosen ring", function () {
    /* branch on the device's real state, as the brief for
       this check allows: it needs a finished date to choose,
       and a device with none has nothing to pin */
    let doneKey = null;
    let cursor = new Date();
    for (let i = 0; i < MC.CONFIG.DAILY_LOOKBACK_DAYS && !doneKey; i++) {
      let key = MC.Daily.keyForDate(cursor);
      if (MC.Daily.isDone(key)) doneKey = key;
      cursor.setDate(cursor.getDate() - 1);
    }
    if (!doneKey) return; /* no finished date on this device: nothing to check */
    let prev = document.getElementById("calPrevBtn");
    let next = document.getElementById("calNextBtn");
    let title = document.getElementById("calTitle");
    let grid = document.getElementById("calGrid");
    if (!prev || !next || !title || !grid || typeof prev.click !== "function") return;
    try {
      MC.setCalendarChosen(doneKey);
      MC.showCalendar();
      /* step from the landed month to the chosen date's month */
      let target = MC.Daily.dateForKey(doneKey);
      let shown = shownMonthFromTitle(title.textContent);
      assertTrue(!!shown, "the landed month is identifiable");
      if (!shown) return;
      let steps = (target.getFullYear() - shown.getFullYear()) * 12 + (target.getMonth() - shown.getMonth());
      let guard = 0;
      while (steps > 0 && guard < 24) { next.click(); steps--; guard++; }
      while (steps < 0 && guard < 24) { prev.click(); steps++; guard++; }
      assertEqual(title.textContent, monthTitleOf(target), "the chosen date's month is on show");
      let cell = cellForKey(grid, doneKey);
      assertTrue(!!cell, "the finished date's cell is rendered");
      if (cell) {
        assertTrue(cell.disabled === true, "the finished cell is disabled");
        assertTrue(cell.classList.contains("chosen"),
          "the finished chosen date keeps its ring");
      }
    } finally {
      restorePlainCalendarOpening();
    }
  });

  /* ================= suite 19: nav routes =================
     The pure route lookup only. showView itself is
     deliberately NOT called from any test: it would hide the
     tests view mid-run. The gate wiring behind navigation is
     already covered by the Registration gate suite. */
  const NAV = "Nav routes";

  test(NAV, "the real routes resolve to their views", function () {
    assertTrue(!!MC.Nav && typeof MC.Nav.routeForHash === "function", "the route lookup is exposed");
    let routes = [
      ["", "main"], ["#", "main"], ["#/", "main"],
      ["#/game", "game"], ["#/calendar", "calendar"], ["#/tests", "tests"]
    ];
    routes.forEach(function (entry) {
      assertEqual(MC.Nav.routeForHash(entry[0]), entry[1],
        "routeForHash(" + JSON.stringify(entry[0]) + ")");
    });
  });
  test(NAV, "unknown routes fall back to the menu, case-sensitively", function () {
    let fallbacks = ["#/bogus", "#/game/extra", "#/GAME", "#/Calendar", "#/games"];
    fallbacks.forEach(function (hash) {
      assertEqual(MC.Nav.routeForHash(hash), "main",
        "routeForHash(" + JSON.stringify(hash) + ") falls back to the menu");
    });
  });

  /* ================= suite 20: difficulty memory =================
     Daily and Practice each remember their last difficulty
     (MC.DifficultyMemory in main.js). HARD RULE for this
     suite: the device's real choices are recorded first and
     restored at the end of every test — with the restore
     asserted — so a test never leaves the player's modes at
     a difficulty they did not choose. */
  const DIF = "Difficulty memory";

  function restoreDifficultyChoices(saved) {
    MC.DifficultyMemory.save("daily", saved.daily);
    MC.DifficultyMemory.save("practice", saved.practice);
  }
  function assertChoicesRestored(saved) {
    let now = MC.DifficultyMemory.read();
    assertEqual(now.daily, saved.daily, "the daily choice was restored");
    assertEqual(now.practice, saved.practice, "the practice choice was restored");
    assertEqual(MC.DifficultyMemory.choice("daily"), saved.daily, "the live daily choice was restored");
    assertEqual(MC.DifficultyMemory.choice("practice"), saved.practice, "the live practice choice was restored");
  }

  test(DIF, "saving the daily difficulty is remembered for Daily alone", function () {
    let before = MC.DifficultyMemory.read();
    try {
      MC.DifficultyMemory.save("daily", "hard");
      assertEqual(MC.DifficultyMemory.choice("daily"), "hard", "the live daily choice is hard");
      assertEqual(MC.DifficultyMemory.read().daily, "hard", "a fresh read sees the saved daily choice");
      assertEqual(MC.DifficultyMemory.read().practice, before.practice,
        "the practice choice was left alone");
    } finally { restoreDifficultyChoices(before); }
    assertChoicesRestored(before);
  });
  test(DIF, "saving the practice difficulty is remembered for Practice alone", function () {
    let before = MC.DifficultyMemory.read();
    try {
      MC.DifficultyMemory.save("practice", "easy");
      assertEqual(MC.DifficultyMemory.choice("practice"), "easy", "the live practice choice is easy");
      assertEqual(MC.DifficultyMemory.read().practice, "easy", "a fresh read sees the saved practice choice");
      assertEqual(MC.DifficultyMemory.read().daily, before.daily, "the daily choice was left alone");
    } finally { restoreDifficultyChoices(before); }
    assertChoicesRestored(before);
  });
  test(DIF, "a bogus difficulty is ignored and the choice is unchanged", function () {
    let before = MC.DifficultyMemory.read();
    try {
      MC.DifficultyMemory.save("daily", "bogus");
      assertEqual(MC.DifficultyMemory.choice("daily"), before.daily, "the daily choice did not move");
      assertEqual(MC.DifficultyMemory.read().daily, before.daily, "nothing bogus was persisted");
      MC.DifficultyMemory.save("practice", "bogus");
      assertEqual(MC.DifficultyMemory.choice("practice"), before.practice, "the practice choice did not move");
    } finally { restoreDifficultyChoices(before); }
    assertChoicesRestored(before);
  });
  test(DIF, "a saved choice persists across a fresh read from storage", function () {
    let before = MC.DifficultyMemory.read();
    try {
      MC.DifficultyMemory.save("practice", "expert");
      /* read() re-parses localStorage on every call, so this
         is a genuinely fresh read, not the live closure */
      assertEqual(MC.DifficultyMemory.read().practice, "expert",
        "the expert choice survived a fresh read");
    } finally { restoreDifficultyChoices(before); }
    assertChoicesRestored(before);
  });
  test(DIF, "with the storage key removed, both modes fall back to the configured defaults", function () {
    let storageKey = MC.CONFIG.DIFFICULTY_STORAGE_KEY;
    let raw = null;
    try { raw = global.localStorage.getItem(storageKey); } catch (error) { /* storage unavailable */ }
    try {
      global.localStorage.removeItem(storageKey);
      let fresh = MC.DifficultyMemory.read();
      assertEqual(fresh.daily, "medium", "the daily default is medium");
      assertEqual(fresh.practice, "medium", "the practice default is medium");
      assertEqual(fresh.daily, MC.CONFIG.DAILY_DIFFICULTY, "the daily default is the configured one");
      assertEqual(fresh.practice, MC.CONFIG.DEFAULT_DIFFICULTY, "the practice default is the configured one");
    } finally {
      /* put the device's raw stored value back exactly as it
         was — including putting back "nothing was stored" */
      try {
        if (raw === null) global.localStorage.removeItem(storageKey);
        else global.localStorage.setItem(storageKey, raw);
      } catch (error) { /* storage unavailable */ }
    }
    assertEqual(global.localStorage.getItem(storageKey), raw, "the raw stored value is back");
  });

  /* ================= suite 21: audio =================
     The sound switch and the two synthesized sounds. The
     sounds are Web Audio synthesis with no files, so the
     contract to pin is small and exact: toggle() flips and
     reports the state, and neither sound ever throws — not
     with sound off, and not where no AudioContext exists at
     all (the headless run is exactly that environment; in
     the page the same calls must simply not throw either).
     The original on/off state is restored after every test. */
  const AUD = "Audio";

  function restoreAudioState(wanted) {
    if (MC.audio.isEnabled() !== wanted) MC.audio.toggle();
  }

  test(AUD, "toggle flips the state, returns the new one, and toggling twice returns to the start", function () {
    let before = MC.audio.isEnabled();
    try {
      let first = MC.audio.toggle();
      assertEqual(first, !before, "toggle returns the new state");
      assertEqual(MC.audio.isEnabled(), !before, "the state flipped");
      let second = MC.audio.toggle();
      assertEqual(second, before, "the second toggle returns the original state");
      assertEqual(MC.audio.isEnabled(), before, "the state is back where it started");
    } finally { restoreAudioState(before); }
    assertEqual(MC.audio.isEnabled(), before, "the original state was restored");
  });
  test(AUD, "the chip and win sounds do not throw while sound is off", function () {
    let before = MC.audio.isEnabled();
    try {
      if (MC.audio.isEnabled()) MC.audio.toggle();
      assertFalse(MC.audio.isEnabled(), "sound is off for this test");
      let threw = false;
      try { MC.audio.playChip(); MC.audio.playWin(); } catch (error) { threw = true; }
      assertFalse(threw, "silent sounds stay silent — and harmless");
    } finally { restoreAudioState(before); }
    assertEqual(MC.audio.isEnabled(), before, "the original state was restored");
  });
  test(AUD, "the chip and win sounds do not throw when no AudioContext exists", function () {
    let before = MC.audio.isEnabled();
    try {
      if (!MC.audio.isEnabled()) MC.audio.toggle(); /* sound on: the path that would build a context */
      assertTrue(MC.audio.isEnabled(), "sound is on for this test");
      let threw = false;
      try { MC.audio.playChip(); MC.audio.playWin(); } catch (error) { threw = true; }
      assertFalse(threw, "the sounds never throw");
      /* where the environment genuinely has no AudioContext
         (the headless run), the calls above already proved
         the no-context path; in a browser a context exists
         and the same no-throw contract is what is pinned */
      if (typeof global.AudioContext === "undefined" && typeof global.webkitAudioContext === "undefined") {
        assertFalse(threw, "no AudioContext exists here, and the sounds still did not throw");
      }
    } finally { restoreAudioState(before); }
    assertEqual(MC.audio.isEnabled(), before, "the original state was restored");
  });

  /* ================= suite 22: Daily card goes straight to today's game =================
     Tapping the menu's Daily card deals today's puzzle
     directly while today is still unfinished; only once
     today is finished does the card open the calendar, where
     the earlier unfinished days wait. The choice is
     MC.DailyCard.destination in main.js, expressed in the
     registration gate's destination shape, so an unregistered
     tap holds the same target behind the register popup
     (suite 5 pins that hand-off). The expectation here is
     derived from the device's real finished set — the same
     branching the calendar suites use — so the tests pin the
     choice whether or not today is already done here. */
  const DAILY1ST = "Daily card goes straight to today's game";

  test(DAILY1ST, "the Daily card's destination choice exists", function () {
    assertTrue(!!MC.DailyCard, "MC.DailyCard is exposed by main.js");
    assertEqual(typeof MC.DailyCard.destination, "function", "the choice can be asked");
  });
  test(DAILY1ST, "an unfinished today is the destination: today's game, not the calendar", function () {
    if (MC.Daily.isDone(MC.Daily.todayKey())) return; /* today finished here: the next test pins that branch */
    let destination = MC.DailyCard.destination();
    assertEqual(destination.type, "daily", "the tap goes to a Daily game");
    assertEqual(destination.key, MC.Daily.todayKey(), "the game is today's");
    assertTrue(MC.Daily.isPlayable(destination.key), "today's game can actually be dealt");
  });
  test(DAILY1ST, "a finished today sends the card to the calendar instead", function () {
    if (!MC.Daily.isDone(MC.Daily.todayKey())) return; /* today unfinished here: the branch above pins it */
    let destination = MC.DailyCard.destination();
    assertEqual(destination.type, "calendar", "the tap opens the calendar");
    assertEqual(destination.key, undefined, "no date is dealt from the card");
  });
  test(DAILY1ST, "the choice agrees with the calendar's own next date to play", function () {
    /* one rule seen from both sides: the card deals today
       exactly when the calendar's next date to play IS today;
       once that choice moves to an earlier day (or runs out),
       the card opens the calendar that points at it */
    let destination = MC.DailyCard.destination();
    let nextToPlay = MC.Daily.nextDateToPlay();
    if (nextToPlay === MC.Daily.todayKey()) {
      assertEqual(destination.type, "daily", "today is next to play, so the card deals it");
      assertEqual(destination.key, nextToPlay, "the dealt date is the next date to play");
    } else {
      assertEqual(destination.type, "calendar", "an earlier day is next to play, so the card opens the calendar");
    }
  });
  test(DAILY1ST, "the Daily card is still the calendar link, so a calendar destination follows its href", function () {
    let card = typeof document.querySelector === "function"
      ? document.querySelector('.menu-card[href="#/calendar"]') : null;
    if (!card) return; /* headless stub: no menu markup */
    assertEqual(card.getAttribute("href"), "#/calendar",
      "the card's own link still names the calendar — the routing lives in its click handler");
  });

  /* ================= rendering the results ================= */
  function translate(keyName) { return MC.i18n ? MC.i18n.translate(keyName) : undefined; }

  function renderResults(results) {
    let list = document.getElementById("testsList");
    let summary = document.getElementById("testsSummary");
    if (!list || !summary) return;
    let passed = results.filter(function (r) { return r.pass; }).length;
    let summaryFn = translate("testsSummary");
    summary.textContent = typeof summaryFn === "function" ? summaryFn(passed, results.length) : (passed + " / " + results.length);
    summary.classList.toggle("all-pass", passed === results.length);
    summary.classList.toggle("has-fail", passed !== results.length);
    list.textContent = "";
    let currentSuite = null;
    results.forEach(function (result) {
      if (result.suite !== currentSuite) {
        currentSuite = result.suite;
        let head = document.createElement("li");
        head.className = "tests-suite";
        head.textContent = currentSuite;
        list.appendChild(head);
      }
      let item = document.createElement("li");
      item.className = "tests-item " + (result.pass ? "pass" : "fail");
      let badge = document.createElement("span");
      badge.className = "tests-badge";
      badge.textContent = result.pass ? "PASS" : "FAIL";
      let label = document.createElement("span");
      label.className = "tests-name";
      label.textContent = result.name + (result.pass ? "" : " — " + result.error);
      item.appendChild(badge);
      item.appendChild(label);
      list.appendChild(item);
    });
  }

  MC.runUnitTests = runUnitTests;
  MC.showTests = function () { renderResults(runUnitTests()); };

  let runButton = document.getElementById("testsRunBtn");
  if (runButton) runButton.addEventListener("click", function () { MC.showTests(); });
})(window);
