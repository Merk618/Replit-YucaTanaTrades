---
name: Mobile layout conventions
description: Responsive mobile-first patterns for YucaTanaTrades — padding, bottom nav, Framer Motion typing, and the Variants/ease gotcha.
---

# Mobile layout conventions — YucaTanaTrades

## Page padding convention
All page outer divs use: `px-4 py-4 md:p-6 pb-24 md:pb-6`
- `pb-24` leaves room for the 64px mobile bottom nav + safe area
- `md:pb-6` restores normal desktop padding

**Why:** The mobile bottom nav is `h-16` (64px) and sits at the bottom of the main content column. Without `pb-24` the last cards get clipped behind it.

## Mobile bottom nav
`MobileBottomNav` is rendered inside `<main>` in app-shell.tsx, below the page content scroll area.
- It is `md:hidden` — invisible on desktop
- Route list (July 2026): `/charts` Charts, `/markets` Markets, `/scanners` Scan, `/watchlist` Watchlist, plus a More button that opens `MobileMoreDrawer`. Briefing lives in the More drawer (first, gold), not the bottom nav.
- `moreOpen` state and `useEffect(() => { setMoreOpen(false) }, [location])` live in AppShell

## Mobile header / desktop header split
app-shell.tsx has two `<header>` elements:
- Mobile: `className="md:hidden h-14 ..."` — logo + market status badge + bell
- Desktop: `className="hidden md:flex h-16 ..."` — sidebar toggle + search + right controls

## Framer Motion Variants + ease arrays
**Never** use `ease: [0.22, 1, 0.36, 1]` inline inside a `Variants` object. TypeScript infers `number[]` which fails `Easing` type assignment.

**Fix:** declare the array `as const` outside the variants object, then reference it:
```ts
const EASE = [0.22, 1, 0.36, 1] as const;
const myVariant: Variants = {
  show: { opacity: 1, transition: { ease: EASE } },
};
```

## Scanner mobile cards
scanners.tsx has two sections: `md:hidden` card list and `hidden md:block` table. Both share the same `filtered` array. The desktop motion.div key must differ from the mobile one to avoid React key conflicts (use `key={activeTab + "-desktop"}`).

## Ticker Intelligence route
`/ticker/:symbol` → `pages/ticker-intelligence.tsx`. Registered in App.tsx.
- `removeItem.mutate({ id }, ...)` — NOT `{ pathParams: { id } }` (generated hook expects `{ id: number }` directly)
- Quote type from generated API now includes OPTIONAL `open`, `high`, `low` fields (added July 2026) — guard with `!= null` before use; they are absent for some providers
