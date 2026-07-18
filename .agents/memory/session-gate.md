---
name: Session gate pattern
description: How auth/session gating works in YucaTanaTrades — routes, key, enter/exit flow
---

## Rule
`localStorage` key `"meridian_session"` is the sole session signal. All app routes (`/briefing`, `/markets`, etc.) are gated by `SessionGate` in `App.tsx`. Landing (`/`) and login (`/login`) are always public.

**Why:** No real auth provider is wired yet — this gives a lightweight front door for the Founder Beta build without locking out dev access.

## How to apply
- To enter the app: call `setSession()` from `@/hooks/use-session` then navigate to `/briefing`.
- To sign out: call `clearSession()` then navigate to `/` (landing).
- `SessionGate` returns `null` synchronously (no flash) and fires `navigate("/")` via `useEffect` when no session is present.
- `AppContent` in `App.tsx` checks `useLocation` to suppress `TickerTape` / `AnimatedBackground` / `ParticleField` on public routes (`/`, `/login`, `/landing`).
- If real auth is added later, replace `localStorage` reads in `use-session.ts` with actual token checks — the rest of the app doesn't need to change.
