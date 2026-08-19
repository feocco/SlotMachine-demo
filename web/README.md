# Dolphin Casino — Social Lounge (web)

Next.js front-end prototype of the **Social Lounge** direction from the Dolphin Casino Figma file ([Ky31iCvWVmUJmnyjRYj8sO](https://www.figma.com/design/Ky31iCvWVmUJmnyjRYj8sO)).

## Stack

- Next.js 16 App Router
- Tailwind CSS v4 (Figma design tokens)
- Zustand + localStorage (mock auth & wallet)
- Vitest (Katipunero engine + store)

## Routes

| Route | Screen |
|-------|--------|
| `/` | Home / Lounge (chat open) |
| `/casino` | Game catalog with filters |
| `/wallet` | Get Coins cashier |
| `/play/katipunero` | Playable Katipunero slot |
| `/challenges`, `/vip`, `/support` | Nav stubs |
| `?auth=login\|register` | Account slide-over on any page |

## Development

```bash
cd web
npm install
npm run dev
```

Open [http://localhost:3000](http://localhost:3000).

## Scripts

```bash
npm run lint
npm run typecheck
npm run test
npm run build
```

## Katipunero

Game logic is ported from `../slotmachine0_4.py` into `lib/katipunero/engine.ts`, with two Python bugs fixed:

1. Inclusive `randint(0, 100)` left ~1% of reels unchanged — the TS port uses a 0–99 weighted table.
2. Jackpot wins no longer swallow the line win — both credit to GC.

Symbol art and sounds are copied from the repo root into `public/symbols` and `public/sounds`.

## Mock data

Seeded JSON under `data/` drives games, chat, leaderboard, promos, and coin packs. Wallet/session persist in `localStorage` under `dolphin-casino-storage`.
