# Kotova shift cover demo

> Suomeksi: see [README.md](README.md).

A small local demo for finding substitutes for cleaning shifts. When a cleaner is marked absent, their planned shifts become uncovered and the app ranks suitable substitutes with reasons. If nobody fits, it says so clearly.

All data is fictional: eight cleaners (`Siivoaja1`–`Siivoaja8`) and 15 shopping-mall sites in Helsinki, Espoo and Vantaa. The app runs entirely in the browser. UI language can be switched with the FI/EN button (Finnish is the default).

## 1. How to run and test

You need Node.js and npm.

```
npm install
npm run dev      # Vite dev server
npm test         # Vitest (logic + small UI suite)
npm run test:watch
npm run build    # typecheck (tsc) + production build
```

Login: **demo@demo.fi** / **demo**. Credentials are hard-coded in `src/auth.ts`; this is not real authentication.

Try this:

1. Mark a shift done from a cleaner card.
2. Mark `Siivoaja1` absent. Three shifts become uncovered with ranked suggestions. Confirm Kamppi for `Siivoaja6`: Tripla then has no suitable substitute because `Siivoaja6` would exceed their 6 h limit.
3. Reset demo data and mark `Siivoaja5` absent. Flamingo has no suitable substitute; rejection reasons are shown.
4. Reload: state persists. “Reset demo data” restores the seed.
5. Switch language with the EN/FI button (choice is stored in localStorage).

## 2. The problem and why

**Problem:** a cleaner calls in sick in the morning, and the shift lead needs substitutes quickly for every lost shift.

Why this problem:

- It is a real operational decision with clear competing constraints: keys, overlapping shifts and daily hour limits.
- The right answer is not always obvious. Sometimes two candidates fit with different trade-offs; sometimes none do. Explaining the suggestion matters more than a bare “best match”.
- The rules can be written as pure functions and tested without the UI.

A substitute is valid when they have the site key if needed, are free for the shift window and stay within their daily hour limit. Area is a ranking factor, not a hard rule.

## 3. Three design choices

**1. Logic stays outside React (`src/logic`).**
`findConflicts`, `suggestSubstitutes` and state updates (`demoState.ts`) are pure functions with no React or browser knowledge. The rules are the valuable part and stay easy to test. The UI only calls them and renders the result.

**2. Eligibility is hard; ranking is soft.**
Each candidate is tried as if they took the shift, using the same `findConflicts` rules as elsewhere so there is only one rule set. Valid candidates are ranked by same area first, then most remaining hours. Area outweighs spare minutes because short travel is clearer for a shift lead. Invalid candidates still appear with warnings so near-misses are understandable, including the “no suitable substitute” case.

**3. One small immutable state object, saved in localStorage.**
`DemoState` holds shifts, absentees and original assignees. Absence turns planned shifts into `uncovered`; confirming a substitute returns the shift to `planned` with a new cleaner. Suggestions are recomputed from current state on every render, so hour limits update after each confirmation. localStorage fits a demo: no server, corrupt data falls back to seed, and reset restores the start state.

## 4. How testing was done

Tests run with Vitest (`npm test`): logic tests plus a small UI suite (jsdom + Testing Library). `npm run build` also typechecks the test files.

- **Seed data** (`src/data/seed.test.ts`): references are intact, shift lengths match site duration, the baseline has no overlaps or overtime, and every site has a shift.
- **Scenarios** (`src/data/scenarios.ts`): hand-checked valid substitutes per shift; tests assert `suggestSubstitutes` matches them, including Flamingo with no substitute and non-obvious choices.
- **`findConflicts`**: overlap, back-to-back (not overlap), overtime, exactly at the limit, missing key, uncovered ignored.
- **`suggestSubstitutes`**: ranking (area before hours), reasons/warnings, no-substitute case.
- **State and storage**: mark done, absence, assign substitute, suggestions after confirm, corrupt storage, reset, login flag, locale.
- **UI** (`src/App.test.tsx`): login success/fail, absent-flow smoke test, language toggle. `jsdom` and Testing Library were added because React components need a DOM; no other UI libraries were added.

## 5. Unfinished / next steps

**Deferred on purpose:** GitHub Pages and GitHub Actions. Work stayed local until `npm run build` was solid. Next would be Vite `base`, an Actions workflow for test+build, then Pages.

**Limits:**

- Auth is fake (credentials in code).
- Single day only; no multi-day view.
- Absence is all-day; no partial absence or undo except full reset.
- No travel time between sites; area is a coarse proxy.
- Suggestions are per shift, not a joint optimisation across several uncovered shifts.
- Seed data is hard-coded; no in-app editing of cleaners/sites/shifts.
- UI tests cover smoke paths only; browser E2E is still missing.

## Structure

```
src/
  types.ts            Cleaner, Site, Shift
  i18n/               FI/EN strings, formatLogic (codes → text)
  view/               day view model (buildDayViewModel)
  auth.ts             demo credentials
  storage.ts          localStorage (state, login, locale)
  data/               seed data and scenarios
  logic/              pure rules (no locale strings)
  components/         React presentation
  App.test.tsx        small UI test suite
```
