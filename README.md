# MealLoop: Round 1 proof of concept

Clickable prototype for **MealLoop**, our NextGen Founders entry (QSTP, Track 02: Circular Materials).

MealLoop is a managed service that lets meal-subscription companies in Qatar reuse food containers instead of single-use packaging. Every container has a permanent QR ID and moves through one tracked loop:

register → issue → deliver → return → inspect → wash → release → store → reissue

The demo follows one container, **ML-000482**, through that whole loop. Its passport timeline grows as you click through.

## What's in it
- **Stamper (packing line):** scan, verify and issue to an order. Unknown or duplicate IDs stop and divert.
- **Customer view:** meal arrives, return reminder, +30 points after a verified return, QR to the passport (English/Arabic).
- **Dock (inspection):** camera flag on the rim, operator checklist, Accept / Quarantine / Retire. Uncertain results go to a person.
- **Wash batch + release gate:** batch WB-0318 parameters, a gate where any failed check holds the batch.
- **Connect dashboard:** stock by status, weekly circulation, next-day shortfall and reserve deployment, exceptions, an estimated impact counter.
- **Hygiene Passport:** public page with the latest verified wash, condition and use count. No customer data.
- **Demo mode:** plays the full loop in about 90 seconds with captions (`?demo=1` starts it on load).

## Important
- **Demo data only.** All IDs, orders, counts and wash parameters are simulated.
- Dieture is an example company; no partnership is implied.
- This is not a food-safety certification or a validated sanitation process.
- Built with the help of AI tools (Claude, by Anthropic).

## Run locally
Static files, no build step: `npx http-server -p 3100 .` then open http://localhost:3100.
