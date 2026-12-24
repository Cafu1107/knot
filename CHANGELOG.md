# Changelog

## Unreleased

## 0.3.0 - 2026-12-24

- **Fixed: the Pratt lesson showed a different knot, the Nicky.** After the neck loop the wide end has to come back out on your left and then cross the front to your right. It went the other way. If you learned the Pratt here before, please watch it again.
- Three new lessons: the Nicky (the old Pratt animation under its right name), the Victoria and the Plattsburgh.
- A test now reads the moves of every tie lesson off the drawing and compares them with the published sequence of that knot.

## 0.2.0 - 2026-12-23

The first published release.

- A quiet reminder at the top of the list when a finished lesson was last watched 3 days ago, then 7, 21 and 60. No notifications; it stays on the device.
- With reduced motion set on the device, each move plays once and rests instead of looping. With more contrast set, rows get outlines and text turns white.
- Three new lessons: the Kelvin tie knot, the fisherman's knot, and the granny knot, which shows the common mistake in a square knot.
- The rope check also computes each knot's determinant, which proves that the drawn rope really is that knot.
- "Which knot?": two or three questions about the collar and the tie, or about the job of the rope, then one or two lessons to try.
- Your height: the lessons say how low the wide end should hang for someone of your height (155 to 200 cm).
- The offline cache is renewed with every build, so a new privacy text, icon or manifest reaches devices that already have the app.
- Tests: every lesson has Turkish text for every step, switching languages round-trips, every step draws.
- `node tools/bake.mjs --check` fails when a rope knot crosses in the wrong order or the baked data is stale; CI and the Pages deploy run it.
- CI with a size budget (JS + CSS under 100 kB gzipped); actions pinned to commit SHAs; Dependabot.

## 0.1.0 (unreleased)

- 13 lessons:
  - Ties: four-in-hand, half Windsor, Windsor, Pratt, Oriental, bow tie.
  - Rope knots: bowline, square knot, two half hitches, taut-line hitch, clove hitch, sheet bend, figure-eight.
- Knot list with 3D thumbnails and a tick for finished lessons.
- Hands-free mode: steps are read aloud and move on by themselves.
- Slow motion: every move at 60% speed.
- The list counts finished lessons.
- D-pad, keyboard, touch and mouse controls.
- Layouts for phone and desktop.
- English and Turkish, picked from the device language. Hands-free speaks in the same language.
- Works offline. App icon and manifest.
- Privacy, terms and data deletion page.
