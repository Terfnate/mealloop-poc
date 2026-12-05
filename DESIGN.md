# DESIGN.md: MealLoop prototype

## Direction
Clean food and circularity, made concrete. A deep bottle-green operations rail on cool porcelain, with container-mint as the material colour. Confident, slightly expanded grotesque type. It should read as a real product a Qatar food company would trust, not a generic SaaS dashboard.

## Signature detail
**The loop ring.** In the left rail, a ring with the nine lifecycle steps. A small container marker (ML-000482) travels around it as events happen and drops inside the ring when it leaves the loop (quarantine, hold, retirement). Its passport timeline on the right grows with each event. Everything else stays quiet.

## Colour tokens
| Token | Hex | Role |
|---|---|---|
| green | #123A31 | Header, rail, primary buttons, impact panel |
| paper | #F2F5F1 | Page background (cool porcelain, deliberately not warm cream) |
| ink | #15241F | Body text |
| mint | #A9D6C3 | Container material, ring progress, demo button |
| signal | #1F8A5F | System labels, timeline dots |
| Status: clean / with customer / processing / quarantine / emergency / retired | #1F7A55 / #2F5F82 / #8E5A0E / #A63D2F / #176B68 / #5A6560 | Status chips, stock tiles; each on its tinted background |

Text and background pairs are at least 4.5:1 (ink on paper, status colours on their tints, white on green).

## Type
- Latin: **Archivo** (variable, with the width axis). Headlines at 112–116% width, weight 750+. Tabular figures for IDs and counts instead of a monospace face.
- Arabic: **IBM Plex Sans Arabic**, on the customer and passport screens, with RTL set on the container.
- Sentence case everywhere. No all-caps eyebrows, no arrows appended to buttons.

## Shape and spacing
Radius 6 / 10 / 18 px by hierarchy (chips and inputs / inner blocks / panels); pill buttons. Panels have a 1 px line, no drop shadows except the phone and passport mock-ups.

## Motion
Motion answers actions: the scanner beam, the marker moving round the ring, timeline entries sliding in, the "Released" stamp, the impact count-up once. One screen-enter fade. `prefers-reduced-motion` turns it all off.

## Layout
Desktop: rail (ring + steps) | screen | ML-000482 timeline. Under 1240 px the timeline moves below the screen. Under 760 px the ring becomes a horizontal, sticky step strip and the phone frame drops its bezel.
