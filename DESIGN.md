# DESIGN.md: MealLoop prototype

## Direction
A short picture story, not a dashboard. Nine slides: intro, seven steps (Pack, Deliver, Return, Inspect, Wash, Store, Passport), ending. English only. Each slide has one picture and one sentence. Judges should understand MealLoop in under a minute without reading anything twice.

## Signature detail
**The box.** One drawn meal box with a QR code appears in every scene: it orbits the loop, rides the scanner belt, gets washed, and ends under a big "47".

## Layout
Desktop: picture card on the left, text and buttons on the right. Header: logo, a 7-step progress bar, About, "Demo data". Under 820 px everything stacks and the buttons sit fixed at the bottom.

## Colour tokens
| Token | Hex | Role |
|---|---|---|
| green | #0F3D32 | Headlines, primary buttons |
| signal | #1F8A5F | Checks, step labels |
| mint | #9FD4BE | The box |
| paper | #F4F8F5 | Page background |
| ink / ink-2 | #10231D / #4B5F57 | Text |
| sand | #F2E3C9 | Return bag |

## Type
Archivo (width axis, headlines at 112%). Sentence case. No all-caps labels.

## Motion
One entrance per slide (card rises, picture animates once). Autoplay shows a thin progress bar. `prefers-reduced-motion` turns animation off.

## Notes
Avoid CSS names that Tailwind already uses (`.ring`, `.static`, `@keyframes spin`): they collide.
Mobile overrides live in the last media block of globals.css so they win over the base rules.
