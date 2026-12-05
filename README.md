# MealLoop: Round 1 proof of concept

A simple, clickable mockup of **MealLoop**, our NextGen Founders entry (QSTP, Track 02: Circular Materials).

**MealLoop: meal boxes that come back.** Meal companies send out new plastic boxes every day. MealLoop collects them, cleans them and sends them out again.

**Live:** https://mealloop-poc.vercel.app (add `?demo=1` to play it on its own)

## Try it in 30 seconds
1. Open https://mealloop-poc.vercel.app
2. Click **See how it works** and press **Next**, or click **Play** to watch (about one minute).
3. Seven steps, one picture each. Works on a laptop or a phone.

## The seven steps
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
Next.js 16 (App Router), React 19, Tailwind CSS 4, TypeScript. No backend, no login.

```
src/lib/story.ts          all slide text and labels
src/components/Story.tsx  the slide player: progress, buttons, autoplay, About
src/components/Scenes.tsx one illustration per slide
```

## Run locally
```bash
npm install
npm run dev            # http://localhost:3000
```
