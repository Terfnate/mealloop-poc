# MealLoop: Round 1 proof of concept

A simple, clickable mockup of **MealLoop**, our NextGen Founders entry (QSTP, Track 02: Circular Materials).

**MealLoop: meal boxes that come back.** Meal companies send out new plastic boxes every day. MealLoop collects them, cleans them and sends them out again.

**Live:** https://mealloop-poc.vercel.app

## Pages
- **/** Landing page: the problem, the nine checkpoints (coloured by who does each one: MealLoop or the meal company), the four parts (ID and Stamper, Scanner, Dock, Wash then ship or recycle), the safety rules. It ends with a choice of two tours.
- **/quick** Quick tour: seven pictures, about one minute. Press Play, or open `/quick?demo=1` to start it automatically.
- **/stations** Full story: follow box ML-000482 through nine stations (Register and stamp, Pack, Deliver, Return, Inspect, Wash, Release, Store, Reissue). Five stations have a "Try it" control. Ends with the roadmap.

## Try it in 30 seconds
1. Open https://mealloop-poc.vercel.app and scroll.
2. At the end, pick **Quick tour** or **Full story**.
3. Works on a laptop or a phone.

## Quick tour: the seven steps
1. **Pack:** every box gets a QR code and is linked to an order when the meal is packed.
2. **Deliver:** the meal arrives in a reusable box; the customer keeps the empty.
3. **Return:** the driver collects the empties; the customer earns points.
4. **Inspect:** a camera flags damage; a person decides to accept, quarantine or retire the box.
5. **Wash:** boxes are washed and released in batches; if any check fails, the whole batch is held.
6. **Store:** clean boxes wait on the shelf and MealLoop plans tomorrow's stock.
7. **Passport:** scan any box to see its latest wash, condition and uses. No personal data.

It ends with the box going out again: 47 meals carried, 47 single-use boxes never needed.

## Important
- **Demo data only.** All IDs, counts and numbers are simulated.
- Dieture is an example company. No partnership is implied.
- Not a food-safety certification.
- Built with the help of AI tools (Claude, by Anthropic).

## Stack
Next.js 16 (App Router), React 19, Tailwind CSS 4, TypeScript, Lenis (smooth scrolling). Animations are plain CSS, started when a section scrolls into view (src/lib/motion.ts). No backend, no login.

```
src/components/Landing.tsx   landing page (styles in src/app/landing.css)
src/components/Stations.tsx  full story, nine stations (styles in src/app/stations/stations.css)
src/components/Story.tsx     quick tour slide player; text in src/lib/story.ts
src/components/Scenes.tsx    shared drawings (the box, phones, laptop)
src/components/Chrome.tsx    logo and the About panel
```

## Run locally
```bash
npm install
npm run dev            # http://localhost:3000
```
