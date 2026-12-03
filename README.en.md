# Kotova shift cover demo

> Suomeksi: [README.md](README.md)

Local browser demo: mark a cleaner absent, their shifts become uncovered, and the app ranks substitutes. Fictional data (8 cleaners, 15 malls). No server — state in localStorage.

**Problem:** a cleaner calls in sick in the morning; the shift lead needs substitutes fast under key, overlap, and daily hour constraints.

## Run

```
npm install
npm run dev      # Vite; open the printed URL
npm test         # Vitest
npm run build    # typecheck + production build
```

Login: **demo@demo.fi** / **demo** (`src/auth.ts`; not real auth).

## Main features

- **Absence → cover** — absence turns planned shifts uncovered; confirming a substitute returns the shift to `planned` with a new cleaner.
- **Ranking** — eligible candidates: same area first, then most remaining hours. Eligibility is hard (key, free window, hour cap).
- **Soft warnings** — e.g. tight cross-area travel or unusual site; they never block assign.
- **Delay shift fallback** — if nobody fits but hours remain, move the shift +60 min (within the demo day cap) and suggestions refresh.
- **FI/EN** — language toggle; choice stored in localStorage (Finnish default).

Rules live as pure functions in `src/logic/`; the UI only calls them and renders.
