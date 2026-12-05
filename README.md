# MealLoop: Round 1 proof of concept

Clickable prototype for **MealLoop**, our NextGen Founders entry (QSTP, Track 02: Circular Materials).

MealLoop is a managed service that lets meal-subscription companies in Qatar reuse food containers instead of single-use packaging. Every container has a permanent QR ID and moves through one tracked loop:

register → issue → deliver → return → inspect → wash → release → store → reissue

The demo follows one container, **ML-000482**, through that loop. Its passport timeline grows as you click through, and the loop ring in the left rail shows where it is.

**Live:** https://mealloop-poc.vercel.app (add `?demo=1` to start the 90-second demo on load)

## Try it in 30 seconds
1. Open https://mealloop-poc.vercel.app
2. Click **Watch the 90-second demo**, or **Explore it myself** and click the steps in order.
3. Watch ML-000482 move around the loop on the left and its history grow on the right.

## Screens
- **Intro:** what MealLoop is in one line, with two ways in: watch the demo or explore.
- **Stamper (packing line):** register new stock; scan, verify and issue to an order. Unknown or duplicate IDs stop and divert.
- **Customer view:** meal arrives, return reminder, +30 points after a verified return, QR to the passport. English and Arabic.
- **Dock (inspection):** camera flag on the rim, operator checklist, Accept / Quarantine / Retire. Uncertain results go to a person.
- **Wash batch + release gate:** batch WB-0318 parameters; any failed check holds the batch and nothing is released.
- **Connect dashboard:** stock by status, weekly circulation, next-day shortfall and reserve deployment, exceptions, an estimated impact counter.
- **Hygiene Passport:** public page with the latest verified wash, condition and use count. No customer data.
- **Demo mode:** plays the full loop in about 90 seconds with captions; Pause, Exit, and back/next controls.

## Important
- **Demo data only.** All IDs, orders, counts and wash parameters are simulated.
- Dieture is an example company; no partnership is implied.
- Not a food-safety certification or a validated sanitation process.
- Built with the help of AI tools (Claude, by Anthropic).

## Stack and structure
Next.js 16 (App Router) · React 19 · Tailwind CSS 4 · TypeScript. No backend: all state is in memory in the browser.

```
src/lib/data.ts        demo data, copy (EN/AR), lifecycle constants
src/lib/store.ts       reducer: every state transition in the loop
src/components/        shell, loop ring, timeline, one file per screen
PRODUCT.md, DESIGN.md  product and design contract
```

## Run locally
```bash
npm install
npm run dev            # http://localhost:3000
npm run build && npx next start -p 3100
```
