/* © 2026 EndsideOut, Inc. All rights reserved. */
// Plays every game from start to finish using only the keyboard, with "No time limit" on.
// For each game it checks that:
//   - the game can be started and finished without a mouse (WCAG 2.1.1),
//   - the timer really stops: waiting ten minutes without playing does not end the game (WCAG 2.2.1),
//   - finishing sends a score event for the dashboard and the LMS, marked as untimed and with no
//     time remaining (see trackEvent in src/context/GameUserContext.tsx).
// The player presses game controls in a fixed but varied order, like a student trying answers.
// It does not try to win, so it works for quizzes, sorting games and memory games alike.
import { expect, test, type Page } from "@playwright/test";

const PROFILE = { name: "Test User", grade: "3", teacherName: "Ms Test", schoolName: "Graceland Park", school: "Graceland Park" };

interface TrackedEvent { gameId?: string; event?: string; score?: number; timeRemaining?: number; metadata?: Record<string, unknown> }

interface GameCase {
  path: string;
  // The button that starts play, when the game opens on a menu
  start?: RegExp;
  // Most moves needed to finish; the test fails if the game hasn't ended by then
  maxMoves?: number;
  // Controls the player should never press (on top of the shared list below)
  avoid?: RegExp;
  // Action games keep moving in slow mode instead of stopping (see the developer guide), so they
  // are only checked for a shorter idle time: ten times the normal pace
  arcade?: boolean;
  // Game-specific moves, for games a random player could not finish (e.g. word search)
  play?: (page: Page) => Promise<void>;
}

// Presses a control with the keyboard: move focus to it, then press Enter
async function press(page: Page, name: RegExp | string) {
  const control = page.getByRole("button", { name }).or(page.getByRole("gridcell", { name })).first();
  await control.focus();
  await page.keyboard.press("Enter");
  await page.clock.runFor(400);
}

// Banking Word Hunt: read the grid from the cells' names, find each word, then choose its
// first and last letters, which is how a keyboard player selects a word
async function findEveryWord(page: Page) {
  const cells = await page.getByRole("gridcell").evaluateAll((els) =>
    els.map((el) => /^(\w), row (\d+), column (\d+)/.exec(el.getAttribute("aria-label") ?? "")).filter(Boolean)
      .map((m) => ({ letter: m![1], row: +m![2], col: +m![3] })));
  const grid = new Map(cells.map((c) => [`${c.row},${c.col}`, c.letter]));
  const words = (await page.locator("h2", { hasText: "Find These Words" }).locator("xpath=following-sibling::div[1]/div").allInnerTexts())
    .map((t) => t.replace(/[^A-Za-z]/g, "").toUpperCase());
  expect(words.length).toBeGreaterThan(0);
  const dirs = [[0, 1], [1, 0], [1, 1], [-1, 1], [0, -1], [-1, 0], [-1, -1], [1, -1]];
  for (const word of words) {
    let ends: [string, string] | null = null;
    for (const c of cells) for (const [dr, dc] of dirs) {
      if (ends) break;
      if ([...word].every((ch, i) => grid.get(`${c.row + dr * i},${c.col + dc * i}`) === ch)) {
        ends = [`row ${c.row}, column ${c.col}`, `row ${c.row + dr * (word.length - 1)}, column ${c.col + dc * (word.length - 1)}`];
      }
    }
    expect(ends, `could not find ${word} in the grid`).not.toBeNull();
    for (const end of ends!) await press(page, new RegExp(`, ${end}(,|$)`));
    await page.clock.runFor(3000);
  }
}

// Surya Namaskar: choose each pose in turn and put it in the next empty step, then submit
async function fillEveryStep(page: Page) {
  for (let step = 1; step <= 12; step++) {
    // Poses waiting to be placed are named "<pose>, <what it looks like>", e.g. "Uttanasana, Fold"
    const pose = page.locator("main").getByRole("button", { name: /^(?!Step )[A-Za-z ]+, / }).first();
    await pose.focus();
    await page.keyboard.press("Enter");
    await page.clock.runFor(300);
    await press(page, new RegExp(`^Step ${step}: empty`));
  }
  await press(page, /submit/i);
}

// Memory game: turn over every pair of face-down cards in turn until all are matched
async function matchEveryPair(page: Page) {
  const total = await page.getByRole("button", { name: /^Card \d+:/ }).count();
  expect(total).toBeGreaterThan(0);
  const faceDown = (n: number) => page.getByRole("button", { name: new RegExp(`^Card ${n}: face down$`) });
  for (let i = 1; i <= total; i++) {
    for (let j = i + 1; j <= total && (await faceDown(i).count()); j++) {
      if (!(await faceDown(j).count())) continue;
      await press(page, new RegExp(`^Card ${i}: face down$`));
      await press(page, new RegExp(`^Card ${j}: face down$`));
      await page.clock.runFor(2000);
    }
  }
}

const GAMES: GameCase[] = [
  { path: "/least-sugar-game", start: /let's go/i },
  { path: "/brain-health-game", start: /help flame-man/i },
  { path: "/water-glass-game", start: /fill the glass/i },
  { path: "/finish-race-game", start: /3rd – 8th/i },
  { path: "/habit-guard-game", start: /3rd – 8th/i, maxMoves: 400, arcade: true },
  { path: "/body-image-game" },
  { path: "/sometimes-anytime-food" },
  { path: "/principle-of-relationship-pair-matching-game", start: /start playing/i, play: matchEveryPair },
  { path: "/fruit-vegetable-matching-game", start: /start game/i, maxMoves: 300 },
  { path: "/fruit-veggie-quiz" },
  { path: "/challenge-quiz" },
  { path: "/emotion-detective-game", start: /start detective/i },
  { path: "/environmental-wellbeing/planet-protector", start: /start playing/i, maxMoves: 400, arcade: true },
  { path: "/environmental-wellbeing/eco-fix-it", start: /start sorting/i, maxMoves: 300 },
  { path: "/banking-word-search", start: /start word hunt/i, play: findEveryWord },
  { path: "/budgeting-game", start: /^🎮 start game!$/i, maxMoves: 300 },
  { path: "/study-habits-game", start: /start|let's|play/i, maxMoves: 300 },
  { path: "/job-path-maze", start: /start journey/i },
  { path: "/dream-job-builder", start: /build my dream job/i },
  { path: "/skills-jobs-sort", start: /start sorting/i, maxMoves: 300 },
  { path: "/healthy-plate", start: /build my plate/i, maxMoves: 300 },
  { path: "/surya-namaskar", start: /^start!/i, play: fillEveryStep },
];

// Controls that leave the game, change settings or replay audio: never part of play
// (whole words only, so a skill like "Grading Homework" is not mistaken for a Home link)
const NOT_PLAY =
  /\b(back|exit|home|replay|hear the|read aloud|help|settings|hide|close|pause|resume|sound|timer|no limit|mute|skip to|instructions|play again|try again|restart|new game|menu|choose another|all games|accessibility)\b|🔊|←/i;

async function setUp(page: Page) {
  await page.addInitScript((profile) => {
    localStorage.setItem("endsideout-player-profile", JSON.stringify(profile));
    localStorage.setItem("endsideout-a11y-prefs", JSON.stringify({ soundOn: false, noTimeLimit: true }));
  }, PROFILE);
  const events: TrackedEvent[] = [];
  // Same shuffle every run, so a failure can be reproduced
  await page.addInitScript(() => {
    let seed = 20261215;
    Math.random = () => {
      seed = (seed + 0x6d2b79f5) | 0;
      let t = Math.imul(seed ^ (seed >>> 15), 1 | seed);
      t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
      return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
    };
  });
  page.on("console", async (msg) => {
    if (!msg.text().startsWith("[Game Tracking]") || msg.args().length < 2) return;
    try { events.push((await msg.args()[1].jsonValue()) as TrackedEvent); } catch { /* page navigated */ }
  });
  await page.clock.install();
  return events;
}

// Presses a control the way a keyboard user would: move focus to it, then press Enter
async function pressWithKeyboard(page: Page, index: number, avoid?: RegExp): Promise<string | null> {
  const name = await page.evaluate(([i, notPlay, extra]) => {
    const skip = new RegExp(notPlay, "i");
    const skipExtra = extra ? new RegExp(extra, "i") : null;
    const main = document.querySelector("main");
    if (!main) return null;
    const controls = [...main.querySelectorAll<HTMLElement>("button, [role='button'], [role='gridcell'], [role='checkbox'], [role='radio']")]
      .filter((el) => {
        const r = el.getBoundingClientRect();
        const label = (el.getAttribute("aria-label") || el.innerText || "").trim();
        return r.width > 0 && r.height > 0 && !el.hasAttribute("disabled") && el.getAttribute("aria-disabled") !== "true"
          && el.tabIndex >= 0 && !skip.test(label) && !(skipExtra && skipExtra.test(label));
      });
    if (!controls.length) return null;
    // Spread the choices out so the player doesn't keep pressing the same few controls
    const el = controls[(Math.imul(i + 1, 2654435761) >>> 8) % controls.length];
    el.focus();
    return (el.getAttribute("aria-label") || el.innerText || "").trim().slice(0, 60);
  }, [index, NOT_PLAY.source, avoid?.source ?? ""] as const);
  if (name !== null) await page.keyboard.press("Enter");
  return name;
}

async function startWithKeyboard(page: Page, start: RegExp) {
  const button = page.getByRole("button", { name: start }).filter({ hasNotText: /replay/i }).first();
  await expect(button).toBeVisible();
  await button.focus();
  await page.keyboard.press("Enter");
  await page.clock.runFor(1500);
}

// These games send a score when they end but no game_started event when play begins, so the
// dashboard can't count their starts. Remove a game from this list once it sends one.
const NO_START_EVENT_YET = ["/body-image-game", "/habit-guard-game"];

const finished = (events: TrackedEvent[]) => events.find((e) => e.event === "game_completed" || e.event === "game_over");

for (const game of GAMES) {
  test(`${game.path} can be played to the end with the keyboard and records an untimed score`, async ({ page }) => {
    test.setTimeout(120_000);
    const events = await setUp(page);
    await page.goto(game.path);
    await page.clock.runFor(2000);
    if (game.start) await startWithKeyboard(page, game.start);

    // No time limit: ten idle minutes must not end the game (one minute for action games)
    await page.clock.runFor(game.arcade ? 60_000 : 10 * 60_000);
    expect(finished(events), "the game ended on its own while No time limit was on").toBeUndefined();

    if (game.play) {
      await game.play(page);
    } else {
            for (let move = 0; move < (game.maxMoves ?? 200) && !finished(events); move++) {
        const pressed = await pressWithKeyboard(page, move, game.avoid);
        await page.clock.runFor(pressed === null ? 3000 : 1200);
      }
    }
    await page.clock.runFor(5000);

    const end = finished(events);
    expect(end, `no game_completed or game_over event after playing ${game.path}`).toBeDefined();
    expect(end!.gameId).toBeTruthy();
    expect(typeof end!.score === "number" || end!.score === undefined).toBe(true);
    expect(end!.timeRemaining, "an untimed run should not report time remaining").toBeUndefined();
    expect(end!.metadata?.untimed).toBe(true);
    if (NO_START_EVENT_YET.includes(game.path)) {
      test.info().annotations.push({ type: "known gap", description: "this game does not send game_started yet" });
    } else {
      expect(events.some((e) => e.event === "game_started"), "no game_started event").toBe(true);
    }
  });
}

test("every game in the All games list has a play-through above", async () => {
  const { ALL_GAMES } = await import("../../src/pages/landing/AllGames");
  const covered = new Set(GAMES.map((g) => g.path));
  const missing = ALL_GAMES.filter((g) => !g.external && !covered.has(g.href)).map((g) => g.href);
  expect(missing, "add these games to GAMES in game-playthrough.spec.ts").toEqual([]);
});
