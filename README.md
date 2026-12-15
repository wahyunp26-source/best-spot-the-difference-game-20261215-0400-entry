# Twin Postcards — Spot the Difference

[![make.fun bounty](https://make.fun/badge/best-spot-the-difference-game-20261215-0400.svg)](https://make.fun/bounty/best-spot-the-difference-game-20261215-0400)
[![rank](https://make.fun/badge/best-spot-the-difference-game-20261215-0400/wahyunp26-source/best-spot-the-difference-game-20261215-0400-entry/rank.svg)](https://make.fun/bounty/best-spot-the-difference-game-20261215-0400)
[![reward](https://make.fun/badge/best-spot-the-difference-game-20261215-0400/wahyunp26-source/best-spot-the-difference-game-20261215-0400-entry/reward.svg)](https://make.fun/bounty/best-spot-the-difference-game-20261215-0400)

Bounty: https://make.fun/bounty/best-spot-the-difference-game-20261215-0400

Two airmail postcards arrive side by side — the original and its copy — but
the copy has been tampered with. Find every change before your hearts run out.

## The game

- **6 hand-drawn postcards, 42 differences** (7 per scene): Dawn Harbour,
  Night Market, Mountain Train, Coral Reef, Autumn Village and Desert Oasis.
  Every scene is painted from scratch as vector shapes on canvas — no images.
- **Big counter up top**: `3 / 7 FOUND · 4 REMAIN`, so you always know how
  many secrets are still hiding. Found spots get a green ring + check on
  **both** pictures.
- **Twin magnifier**: moving the mouse shows a zoom lens on both postcards at
  the same spot, so tiny changes (a clock's hands, a locomotive's number, a
  pearl in a clam) can be compared pixel for pixel.
- **Stakes**: a wrong click costs one of 3 hearts, 10 seconds and your combo.
  Consecutive finds build a combo bonus. 3 hints per postcard pulse a gold
  ring around a remaining difference and name what to look for.
- **Score, timer, stars**: finishing earns a time/hearts/hints bonus and up
  to 3 stars per postcard, tracked on the scene tabs and the completion card
  with the full six-postcard map.
- **Sound**: fully synthesised WebAudio — find chimes that rise with your
  combo, a miss buzz, hint sparkle and a win fanfare. `M` mutes.
- **Ambient life**: drifting clouds, gulls, steam, lantern sway, jellyfish,
  falling leaves and rippling water — animated identically on both panels,
  so motion never creates a fake difference.

## How to play

Open `game/index.html` in a desktop browser (works offline, no network).

- **Mouse**: click either picture where they differ; hover for the magnifier.
- **Keyboard**: arrow keys aim the twin crosshair, `Enter`/`Space` marks,
  `H` hint, `R` restart, `M` mute, `1`–`6` jump between postcards.

## Layout

```
main.ts                  Node 22 builder: copies game/ + screenshots/, writes dossier.json
vendor/makefun-game.ts   make.fun kit, copied unchanged
game/
  index.html             page shell: HUD, counter, scene tabs, overlay card
  src/style.css          airmail-desk theme
  src/scenes.js          the 6 postcards and their 42 catalogued differences
  src/art.js             all canvas artwork, one painter per scene
  src/engine.js          pure rules (hit test, hearts, hints, score, stars)
  src/audio.js           WebAudio synth sound effects
  src/main.js            rendering, markers, magnifier, input, screenshot presets
screenshots/             4 real renders of the game (1280×800)
```

Run the builder with `node main.ts` (output to `$MAKEFUN_OUTPUT_DIR` or
`/output`). It is idempotent and uses only the Node standard library.

## Licence

MIT — see [LICENSE](LICENSE).
