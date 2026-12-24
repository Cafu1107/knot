# Knot

**Tie a tie, or a rope knot, step by step in 3D, on Meta Ray-Ban Display glasses.**

[Türkçe](README.tr.md)

<img src="docs/demo.gif" width="360" alt="Knot on a 600×600 glasses display: pick a lesson, step through the four-in-hand, turn the view">

Knot is a small web app for the 600×600 display of Meta Ray-Ban Display glasses. Each lesson plays the next move as a short 3D loop. You keep your hands on the tie, then pinch or swipe for the next step.

> **Status: experimental.** The lessons have been checked on screen and in a rope simulation. They have **not yet been tried with a real tie, a real rope or the real glasses.** Please open an issue if a step looks wrong.

## Try it

**On your computer:** open the app in Chrome and turn on Meta's [Ray-Ban Display Simulator](https://chromewebstore.google.com/detail/meta-ray-ban-display-simu/jpjlmmodokemlepklkdbimceggpbjcll) extension. The arrow keys are the thumb swipes, Enter is the pinch, Escape is back.

**On your glasses:** in the Meta AI app go to **Devices** → **Display Glasses settings** → **App connections** → **Web apps** → **Add a web app**, and enter the name *Knot* with the app's address.

## Lessons

![Four lessons: half Windsor, four-in-hand, bow tie and bowline](docs/preview.png)

| Ties | Rope knots |
| --- | --- |
| Four-in-hand | Bowline |
| Half Windsor | Square knot |
| Windsor | Two half hitches |
| Pratt (Shelby) | Taut-line hitch |
| Nicky | Clove hitch |
| Kelvin | Sheet bend |
| Victoria | Fisherman's knot |
| Plattsburgh | Figure-eight |
| Oriental | Granny knot (the common mistake, next to the square knot) |
| Bow tie |  |

**Which knot?** (first in the list) asks about your collar and tie, or what the rope has to do, and suggests one or two lessons. Set **Your height** and the tie lessons say how low the wide end should start. It is worked out from average body proportions, so treat it as a starting point.

The rope knots are for everyday jobs such as parcels, tents and washing lines. **Do not use Knot to learn climbing, rescue or lifting knots.**

## Controls

| Glasses (Neural Band) | Keyboard | Phone or desktop |
| --- | --- | --- |
| Swipe left / right: step | ← / → | Buttons under the picture |
| Swipe up / down: turn the view | ↑ / ↓ | Drag |
| Pinch: pause | Enter | Tap |
| Back: all knots | Esc | "All knots" |

**English and Turkish.** Knot opens in Turkish when the device language is Turkish. The last row of the list switches the language.

**Hands-free** (in the list) reads each step aloud and moves on after three loops. **Slow motion** plays every move at 60% speed. Finished lessons get a tick and the list counts them; after a few days the top of the list asks if you still know one. All of this is kept only on your device.

## Run it

```sh
npm install
npm run dev      # http://localhost:4180
npm run build    # static site in dist/
```

Open a lesson directly with its id, for example `#bowline`.

`node tools/record.cjs` records the demo from the dev server (needs `playwright-core`; set `PW` to its path and `CH` to a Chromium build).

## How it works

- **No framework and no 3D library.** A small WebGL2 renderer draws the ties as ribbons and the ropes as tubes. The build is about 80 kB (about 47 kB gzipped).
- **Ties** are a few control points per step, laid along a curve with a fixed length. In-between poses are blended to make each move.
  - A test reads the moves off the drawn tie and compares them with the knot's sequence in Fink and Mao's *The 85 Ways to Tie a Tie* (for example `Li Ro Li Co T` for the four-in-hand). The bow tie is not in that list and was checked by eye.
- **Ropes** are drawn loose with their crossings in [tools/knots.mjs](tools/knots.mjs). Then [tools/bake.mjs](tools/bake.mjs) tightens them in a small rope simulation, so the rope never passes through itself. Its output is [src/rope-data.ts](src/rope-data.ts).
  - The simulation cannot prove a knot is the right one. Each knot's over and under order was checked by hand against its definition.
  - `node tools/bake.mjs --check` (run by CI and before every deploy) fails if a rope crosses differently: the figure eight and the square knot against their standard order, the other five against the order pinned when they were checked. It also fails if `src/rope-data.ts` is older than the layouts.
  - No lesson has been tied with a real tie or rope yet. That test comes before any store release.
- Black is see-through on the glasses, so everything is drawn on black and the shirt is only a few lines.
- After the first visit the app works offline. A service worker keeps a copy; every build gets a new cache, so updates reach the device.

## Tests

```sh
npm test                       # ties follow their definition, Turkish text for every step, every lesson draws
node tools/bake.mjs --check    # rope knots cross the right way, baked data is current
node tools/budget.mjs          # after a build: JS + CSS under 100 kB gzipped
```

## Privacy

Knot collects nothing and has no server. See [privacy, terms and data deletion](public/privacy.html).

## Store

The store text, screenshots and a checklist are in [docs/store-listing.md](docs/store-listing.md).

## License

[MIT](LICENSE)
