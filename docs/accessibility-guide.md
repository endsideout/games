# Accessibility guide for game developers

Our games are used in schools, so they have to work for students who use a keyboard, a switch, a
screen reader, a tablet, or who need more time. The target is **WCAG 2.1 Level AA** (Section 508
asks for WCAG 2.0 AA; the ADA Title II rule for public schools asks for 2.1 AA). The public report
for schools lives at `/accessibility` (`src/pages/landing/VPATReport.tsx`); update it when you ship
something that changes a rating.

This guide covers the shared pieces that already exist and the rules a new game should follow.
If you only read one section, read the **checklist** at the end.

---

## 1. What the app already does for you

These are wired up in `src/App.tsx` and apply to every page. You don't need to add them, but don't
break them.

| Piece | Where | What it does |
|---|---|---|
| Skip link | `src/components/A11yLayout.tsx` → `SkipLink` | First Tab stop on every page: "Skip to main content". |
| One `<main>` | `A11yLayout.tsx` → `MainContent` | Wraps all routes in `<main id="main-content">`. **Do not add another `<main>`** in a page; use `<div>` or `<section>`. |
| Page titles | `A11yLayout.tsx` → `RouteTitle` | Sets the browser tab title from the page's `<h1>`: "Healthy Plate \| EndsideOut Games". On Know Your Health and 3D Wellness pages it adds the course name if the heading lacks it ("Set 1 – Know Your Health \| …") so titles stay unique. So **every game screen needs one `<h1>`**, and its text should not repeat another page's. |
| Focus rescue | `A11yLayout.tsx` → `FocusRescue` | When the focused button disappears (e.g. "Start" is clicked and the menu unmounts), focus moves to the first heading in `<main>`. Keep a heading on each game screen so focus has somewhere sensible to land. |
| Settings | `src/components/Mascot/MascotWidget.tsx` | "Sound on / off" and "Timer on / No time limit" buttons, behind the ⚙️ Settings button in the mascot panel. Saved in `localStorage` and shared by all games. |
| Focus outline | `src/index.css` | A 3px dark outline with a white inner band on every link, button, form field and custom control when it has keyboard focus (`:focus-visible`). It stays visible on light and coloured backgrounds. Don't remove outlines with `outline: none`, and don't override `box-shadow` on focus, unless you add a replacement with 3:1 contrast. |
| All games list | `src/pages/landing/AllGames.tsx` | The `/all-games` page, linked from the footer, lists every game by course (WCAG 2.4.5). **Add each new game to `ALL_GAMES`**; an e2e test fails if a game route is missing. |

---

## 2. Keyboard and tap play (WCAG 2.1.1, 2.5.1, 2.5.7, 4.1.2)

**Rule: everything a mouse can do, Tab + Enter/Space can do, and a single tap can do.**
Dragging, drawing lines and catching falling items are fine as the *main* way to play, but each one
needs a no-drag alternative.

### 2a. Clickable things that aren't `<button>`

Prefer a real `<button>`. When a design needs a `<div>` (a card, a jar, a plate slot), spread
`pressable()` from `src/lib/a11y.ts` onto it instead of `onClick`:

```tsx
import { pressable } from "../lib/a11y";

<div
  className="choice-card"
  {...pressable(() => handlePick(item), {
    label: `${item.name}. Tap to choose`, // needed when the card is mostly emoji or images
    disabled: answered,                    // takes it out of the Tab order
  })}
>
  {item.emoji} {item.name}
</div>
```

`pressable()` gives the element `role="button"`, puts it in the Tab order, runs the action on Enter or
Space, and sets `aria-label`, `aria-pressed` and `aria-disabled`.

### 2b. Drag and drop → "pick, then place"

Keep the drag code, and add a two-step alternative: press the item, then press where it goes.
Factor the drop logic into one function so both paths share it.

```tsx
const [picked, setPicked] = useState<Item | null>(null);

function placeItem(zone: Zone, item: Item) { /* the old onDrop body */ }

// The item
<div {...pressable(() => setPicked(item), { label: item.name, pressed: picked?.id === item.id })} />

// Each drop zone
<div {...pressable(() => picked && placeItem(zone, picked), {
  label: picked ? `Put ${picked.name} in ${zone.name}` : `${zone.name}. Choose an item first`,
  disabled: !picked,
})} />
```

When there's only ever one item in play (Budgeting, Eco Fix-It, Fruit or Vegetable, Skills to Jobs),
skip the pick step: the zones act on the current item directly ("Put banana in the Fruit basket").

Examples: `HealthyPlateGame.tsx` (add/remove from plate), `SuryaNamaskarGame.tsx` (pick a pose, then a
step), `StudyHabitsGame.tsx` (pick a habit, then Good or Bad instead of drawing a line).

### 2c. Grids

For a letter grid or board, use `role="grid"` / `role="row"` / `role="gridcell"` with a **roving
tabindex**: only one cell has `tabIndex={0}`, arrow keys move it, Home/End jump, Enter/Space chooses,
Escape cancels. See `BankingWordSearch.tsx` (`handleGridKeyDown`). Give each cell a label such as
"B, row 1, column 2, chosen".

### 2d. Moving targets

Falling or moving items must be focusable (`role="button"`, `tabIndex={0}`, a label) and must react to
a single tap or Enter, not only a drag. In slow mode they must move slowly enough to reach with a
keyboard (see section 4). Examples: `PlanetProtectorGame.tsx`, `HabitGuardGame.tsx`.

### 2e. Animations

Anything that moves, blinks or scrolls for more than 5 seconds needs a pause control (WCAG 2.2.2), and
should start paused when the user has `prefers-reduced-motion` set. See `PoseAnimator` in
`SuryaNamaskarGame.tsx`.

---

## 3. Tell screen readers what happened (WCAG 4.1.3)

Visual feedback ("✅ Correct!", the score going up, a card flipping, "Time's up") is silent to a
screen reader unless you announce it. Use `announce()` from `src/lib/announce.ts`:

```ts
import { announce } from "../lib/announce";

announce(correct ? "Correct! Plus 10 points." : `Not quite. The answer was ${answer}.`);
announce(`Item 3 of 10: Sneakers, $60. Need or want?`);
announce(`Game complete! Your score is ${score}.`);
```

Announce:
- each new question or item, with what the player has to decide;
- the result of every answer, including the right answer when they got it wrong;
- score or progress changes that matter ("4 of 6 linked");
- time running out and the end of the game, with the final score.

Keep it short and plain. Don't announce every animation frame or every timer tick.

---

## 4. Sound and time limits (WCAG 1.4.2, 2.2.1)

Read the player's settings with `useA11yPrefs()` (in components) or `getA11yPrefs()` (in game loops
and callbacks) from `src/lib/a11yPrefs.ts`.

### Sound

**Always play audio through `src/lib/audio.ts`** (`speak`, `playClip`, `tone`, `playNotes`,
`stopVoice`). Never create your own `new Audio()` or call `speechSynthesis` directly. The shared module:
- plays one voice at a time, so the mascot and the game never talk over each other;
- respects "Sound off": `speak()` sends the text to the screen-reader announcer instead, so the
  information isn't lost;
- stops when the mascot panel is closed.

If a game shows something only in audio, it needs on-screen text too (1.2.1/1.2.2).

### Timers

Every countdown must stop when "No time limit" is on:

```tsx
const { noTimeLimit } = useA11yPrefs();

useEffect(() => {
  if (noTimeLimit || !playing) return; // ← the guard
  const id = setInterval(() => setTimeLeft(t => t - 1), 1000);
  return () => clearInterval(id);
}, [playing, noTimeLimit]);

// display: lowTimeText adds a ⚠️ when time is low, so urgency isn't shown by colour alone (1.4.1)
{noTimeLimit ? "No limit" : lowTimeText(timeLeft, 10)}
```

Call `useLowTimeWarning(timeLeft, 10)` (from `src/lib/lowTime.ts`) right after the `timeLeft` state, using
the same threshold. It tells screen readers "Hurry! 10 seconds left." once, and does nothing when there
is no time limit.

For action games where speed *is* the game, use **slow mode** instead of stopping time: divide speeds
by `SLOW_FACTOR = 10` (WCAG asks for at least 10× more time), space out spawns, hold an item still while it has keyboard focus, and add a "Finish" button so the player can end the round
themselves. See `PlanetProtectorGame.tsx` and `HabitGuardGame.tsx`.

Known trade-off: in no-time-limit mode, "time used" and time bonuses don't mean much. That's
acceptable; don't punish the player for using the setting.

---

## 5. Colour and contrast (WCAG 1.4.1, 1.4.3, 1.4.11)

Text needs **4.5:1** against its background (3:1 for large text, 24px or 18.5px bold). Buttons, focus
rings and other UI parts need **3:1**.

Tailwind shades that pass on white or light backgrounds:

| Use | Avoid (too light) |
|---|---|
| `text-gray-600`, `-700`, `-800` | `text-gray-400`, `text-gray-500` |
| `text-green-700`, `text-emerald-700` | `-500`, `-600` |
| `text-red-700` | `text-red-500`, `-600` |
| `text-orange-700`, `text-amber-700` | `-500`, `-600` |
| `bg-gray-600 text-white` (disabled) | `bg-gray-400 text-white` |
| `bg-gray-200 text-gray-700` (disabled) | `bg-gray-300 text-gray-500` |

**Gradients behind white text** (buttons like `bg-gradient-to-r from-… to-…`): *every* colour stop
must pass, not just the darkest. Use shade 700 for green, emerald, orange, amber, yellow, lime, teal,
cyan, sky, pink, red and rose, and 600 or darker for blue, purple, violet and indigo. Hover states go
one shade darker. Automated tools (axe, Lighthouse) **cannot check text on gradients**, so check these
by hand against the lightest stop.

For hex colours, good dark choices are `#15803d` (green), `#b91c1c` (red), `#c2410c` (orange),
`#b45309` (amber), `#0369a1` (blue) and `#005d5b` (brand teal). Check anything new with the Chrome
DevTools contrast picker.

**Don't use colour alone.** "Green side / red side", a red border for wrong, or a 🟢/🔴 dot isn't
enough; add a word ("Good", "Bad", "Correct", "Try again") or an icon with a label.

Don't fade content with `opacity-50/75` when it still needs to be read; use a darker grey instead.

---

## 6. Images, emoji and names (WCAG 1.1.1, 2.4.6)

- `<img>` always gets `alt`. Decorative images get `alt=""`.
- Emoji that carry meaning (a food item, a mood) need a text name nearby or in the `aria-label`.
- Decorative SVGs and the 3D mascot canvas get `aria-hidden="true"`.
- Icon-only buttons (mute 🔇, replay 🔁, close ✕) need an `aria-label`.
- Buttons and controls should be at least 24×24px (2.5.8).
- **Label in name (2.5.3).** If a control has visible text and an `aria-label`, the label must *start*
  with the visible text, so voice-control users can say what they see. For a "Needs" jar, use
  `aria-label="Needs: put Rent in this jar"`, not `"Put Rent in the Needs jar"`.
- **Instructions (1.3.3, 3.3.2).** Name targets in words and mention both ways to play: "Drag or tap
  each food into the right group", not "drag to the green side".

## 6a. Forms (WCAG 1.3.5, 3.3.1, 3.3.2, 3.3.3)

Follow `src/components/PlayerProfileForm.tsx`:

- Every field has a visible `<label htmlFor>`; required fields say "(required)" and set `aria-required`.
- Use `autoComplete` with a standard value when the field asks about the user (`name`, `email`,
  `organization`, `current-password`); use `"off"` where none fits.
- Use `noValidate` and check on submit. For each problem, set `aria-invalid`, show a text error under
  the field that says how to fix it, and link it with `aria-describedby`. Show a `role="alert"` summary
  that links to each field, and move focus to the first one that needs fixing.
- Field borders need 3:1 against the page (`border-gray-500` or darker).

---

## 7. Testing a game before you open a PR

1. **Keyboard only.** Unplug the mouse (or don't touch it). Can you start, play to the end, and replay
   with Tab, Shift+Tab, Enter, Space and arrows? Can you always see where focus is?
2. **Tap only.** In Chrome DevTools device mode (or an iPad), can every drag be done with taps?
3. **Settings.** Open ⚙️ in the mascot panel and turn on "No time limit" and "Sound off". The timer should read
   "No limit", nothing should play, and moving games should slow down.
4. **Screen reader.** Turn on VoiceOver (Cmd+F5 on a Mac) and play one round. Do you hear the
   question, the result of your answer and the final score?
5. **Zoom.** At 200% browser zoom, is everything still reachable without horizontal scrolling?
6. **Automated checks.** Run the e2e suite, which includes `tests/e2e/accessibility.spec.ts`:

   ```bash
   npm run test:e2e
   ```

   For a new game, add a test there that plays at least one move with the keyboard, following the
   existing "Games can be played without a mouse" tests. `tests/e2e/a11y-final.spec.ts` covers the
   profile form, the All games list, label in name, focus outlines, low-time warnings, page titles and
   instructions; extend it when you touch those areas.

   **Add every new game to `GAMES` in `tests/e2e/game-playthrough.spec.ts`** (a test fails if you
   don't). That test plays each game to the end using only the keyboard with "No time limit" on, and
   checks the timer really stops and that `game_started` and an untimed `game_completed` or
   `game_over` event are sent. Most games need only a path and a start button; a game a random player
   can't finish (word search, memory, ordering) gets a small `play` function.
7. **axe scan.** Run the axe DevTools browser extension (or Lighthouse's Accessibility panel) on the
   game's start, play and results screens. There should be no serious or critical issues.

---

## Checklist for a new game

- [ ] One `<h1>` per screen; no extra `<main>`.
- [ ] Every clickable `<div>` uses `pressable()` (or is a real `<button>`).
- [ ] Every drag has a pick-then-place or tap alternative.
- [ ] Questions, results, progress and the final score go through `announce()`.
- [ ] All audio goes through `src/lib/audio.ts`.
- [ ] Timers check `noTimeLimit`; action games have slow mode and a Finish button.
- [ ] Animations over 5 seconds can be paused and respect reduced motion.
- [ ] Text passes 4.5:1 (see the shade table), on the results screen too; nothing relies on colour alone.
- [ ] Timer text uses `lowTimeText()` and `useLowTimeWarning()`.
- [ ] Accessible names start with the visible label; instructions mention tap as well as drag.
- [ ] The game is listed in `ALL_GAMES` (`AllGames.tsx`).
- [ ] Icon-only buttons and meaningful emoji/images have names.
- [ ] A keyboard test is added to `tests/e2e/accessibility.spec.ts`, and the game is in `GAMES` in `tests/e2e/game-playthrough.spec.ts`.
- [ ] The game sends `game_started` when play begins and `game_completed` or `game_over` at the end.
- [ ] If the change affects a rating, `/accessibility` (`VPATReport.tsx`) is updated.
