# First Paycheck

First Paycheck is EndsideOut's financial literacy program, part of 3D Wellness.
It is two static apps under `public/first-paycheck/`, served the same way as
Spike Lab: outside the React router and outside `RequirePlayerProfile`.

| App | Path | What it is |
| --- | --- | --- |
| Money Town | `/first-paycheck/money-town/` | Six worlds, one Maryland financial literacy standard each; five levels plus a boss per world; Rookie, Pro and Expert |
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
