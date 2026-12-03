# Kotova shift cover demo

> Suomeksi: [README.md](README.md)

Browser demo: mark a cleaner absent, their shifts become uncovered, and the app ranks substitutes. Fictional data (8 cleaners, 15 malls). No server — state in localStorage.

**Problem:** a cleaner calls in sick in the morning; the shift lead needs substitutes fast under key, overlap, and daily hour constraints.

## Try it online

Live: **https://santeritoaalto.github.io/kotova-shift-cover-demo/**

Login: **demo@demo.fi** / **demo** (`src/auth.ts`; not real auth).

Try it like this, for example:

1. Mark a shift done from a cleaner card.
2. Mark Siivoaja1 absent. Three shifts become uncovered with ranked suggestions. Confirm Kamppi for Siivoaja6: Tripla then has no suitable substitute because Siivoaja6 would exceed their 6 h limit.
3. Reset demo data and mark Siivoaja5 absent. Flamingo has no suitable substitute; each rejection reason is shown.
4. Reload: state persists. "Reset demo data" restores the start state.
5. Switch language with the EN/FI button (choice is stored in localStorage).

## Run locally

```
npm install
npm run dev      # Vite; open the printed URL
npm test         # Vitest
npm run build    # typecheck + production build
```

Same login as online: **demo@demo.fi** / **demo**.

## Main features

- **Absence → cover** — absence turns planned shifts uncovered; confirming a substitute returns the shift to `planned` with a new cleaner.
- **Ranking** — eligible candidates: same area first, then most remaining hours. Eligibility is hard (key, free window, hour cap).
- **Soft warnings** — e.g. tight cross-area travel or unusual site; they never block assign.
- **Delay shift fallback** — if nobody fits but hours remain, move the shift +60 min (within the demo day cap) and suggestions refresh.
- **FI/EN** — language toggle; choice stored in localStorage (Finnish default).

Rules live as pure functions in `src/logic/`; the UI only calls them and renders.
