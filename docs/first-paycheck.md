# First Paycheck

First Paycheck is EndsideOut's financial literacy program, part of 3D Wellness.
It is two static apps under `public/first-paycheck/`, served the same way as
Spike Lab: outside the React router and outside `RequirePlayerProfile`.

| App | Path | What it is |
| --- | --- | --- |
| Money Town | `/first-paycheck/money-town/` | Six worlds, one Maryland financial literacy standard each; five levels plus a boss per world; Rookie, Pro and Expert. An optional starter world, the Corner Store (`world0.html`), teaches math basics with money first. |
| On Your Own | `/first-paycheck/on-your-own/` | A 12-week life simulator: paychecks, rent, bills, money and mood |

## How it is served

- Files under `public/first-paycheck/` are copied to `dist/` unchanged by Vite.
- `public/_redirects` keeps the directory URLs working on Netlify. Vite's dev
  server answers them with the SPA shell, so in-app links name `index.html`.
- `public/_headers` sets `no-cache` on the pages and a one-day cache on fonts.
- The Financial Literacy hub links to both apps with plain `<a>` tags
  (`FIRST_PAYCHECK_LABS` in `FinancialLiteracy.tsx`).

## Data and privacy

- No accounts, no player profile, no analytics, no network calls.
- Progress is saved only in the browser's `localStorage`
  (keys `fp-w1-progress` to `fp-w6-progress`, `fp-wN-rotation`, `fp-prefs`, `fp-town`, and On Your Own's save).
- Fonts are self-hosted in `public/first-paycheck/fonts/` (SIL OFL 1.1; see
  `public/first-paycheck/THIRD-PARTY-NOTICES.txt`), so nothing is requested from Google.

## Content decisions

- Built on the Maryland State Board's Personal Financial Literacy Standards (COMAR 13A.04.06.01).
- No grade level is shown: mainly high school, and younger students who are ready can use it.
- Not described as free for now.
- Every page carries "© 2026 EndsideOut, Inc. All rights reserved."

## Tests

`tests/e2e/first-paycheck.spec.ts`: both apps open with no profile, every world
loads without script errors and links back to the map, a season starts, the
copyright notice is on every page, nothing loads from another origin, and the
hub links use plain anchors.

## Corner Store (Money Town starter world)

`public/first-paycheck/money-town/world0.html` is an optional starter world for students who need math basics before World 1. It appears first on the Money Town road and does not lock any world.

- Jobs are grouped by number type: natural numbers (Coin Counter, The Register, Stock Room), whole numbers (Change Drawer), integers (Tab Book), fractions (Payday) and decimals (Cents, Sale Rack). Each number type has an intro screen.
- Every job has the same four levels. Rookie animates the number line (right to add, left to subtract, past zero to owe). Pro shows Ms. Dot's trick on a different example and gives a blank number line or bar the student uses themselves. Expert is timed and unlocks only after 2 stars in Pro. Boss is real-life mixed problems.
- Whole dollars come first; cents and decimals come last.
- Progress is saved in `localStorage` under `fp-w0-progress`. The Money Town reset also clears it. The "Easy to read" font setting from the map applies here too.
- Teacher preview (settings) opens every level without earning stars.
- Reading support: every block of text has a Listen button, and "Read aloud automatically" in settings reads each screen as it opens. Ms. Dot's fixed lines play recorded clips from `money-town/audio/ms-dot/<clip-id>.mp3` (41 clips, listed in `docs/ms-dot-voice-script.md`); anything that changes per question (stories, tricks, worked steps) uses the device voice. The clips were generated in ElevenLabs (Eleven Multilingual v2) from `ms-dot-elevenlabs.txt` and cut at the 2.5-second breaks. If a clip is missing, the device voice reads that line instead. Words are highlighted as they are read, there is a slower-voice setting, and money words in questions (tab, balance, credit, change, percent and others) can be tapped for a plain meaning.
- Accessibility: the Expert timer can be set to Normal, Relaxed (double time) or Off in settings; Relaxed and Off also stop the automatic move to the next customer. The blank number line can be started by typing a number, so it works without a mouse. Focus moves to each new question and to the feedback, and Enter presses the focused button.
