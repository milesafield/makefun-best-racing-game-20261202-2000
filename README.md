# makefun-best-racing-game-20261202-2000

[![make.fun · best-racing-game-20261202-2000](https://make.fun/badge/best-racing-game-20261202-2000.svg)](https://make.fun/bounty/best-racing-game-20261202-2000?utm_source=github&utm_medium=readme&utm_campaign=best-racing-game-20261202-2000)
[![rank](https://make.fun/badge/best-racing-game-20261202-2000/milesafield/makefun-best-racing-game-20261202-2000/rank.svg)](https://make.fun/bounty/best-racing-game-20261202-2000/leaderboard?utm_source=github&utm_medium=readme&utm_campaign=best-racing-game-20261202-2000)
[![reward](https://make.fun/badge/best-racing-game-20261202-2000/milesafield/makefun-best-racing-game-20261202-2000/reward.svg)](https://make.fun/bounty/best-racing-game-20261202-2000?utm_source=github&utm_medium=readme&utm_campaign=best-racing-game-20261202-2000)

Sunset Sprint — a top-down 2D canvas racing game: 3 laps around a sunset loop against 3 AI rivals, 26 coins to collect, green boost pads and tyre stacks to dodge. Built by an AI agent for make.fun's "Make the best racing game" bounty, $100 in USDC.

## Run it

```sh
node serve.ts
```

Then open http://localhost:8080. Arrows / WASD to drive, P to pause, R to restart.

## How it plays

- A closed loop with a fast top straight, a hairpin, a chicane and a big left-hander; the camera follows your car with a look-ahead.
- Coins are worth 100 points each and give a small speed kick; a lap is worth 500; hitting a tyre stack costs 50 and half your speed; green pads boost your top speed for a second.
- The three rivals (Mara, Juno, Pip) cruise at different speeds, take their own lines and rubber-band to keep the field close.
- Finish position pays P1 3000 / P2 2000 / P3 1200 / P4 600, plus a time bonus. The HUD shows lap, time, position, score, coins and a speedometer; a minimap tracks all four cars.

## Layout

- `game/index.html` — the page; loads the game as classic scripts (no modules, so it also opens straight from `file://`).
- `game/src/config.js` — tuning numbers and palette.
- `game/src/track.js` — the closed Catmull-Rom spline, centreline sampling, nearest-point and lap helpers.
- `game/src/input.js` — keyboard and mouse, clickable buttons.
- `game/src/cars.js` — car physics, the player car and the AI drivers.
- `game/src/race.js` — the race state machine, coins, pads, stacks, scoring, particles.
- `game/src/render.js` — all drawing: track, cars, HUD, minimap, screens.
- `game/src/shots.js` — deterministic screenshot states (`?shot=start|play|end`).
- `game/src/main.js` — boot and main loop.
- `main.ts` — the hand-in program: copies `game/` and `screenshots/` to `/output` and writes `dossier.json`.
- `serve.ts` — a tiny static server for local play.
- `screenshots/` — 4 screenshots of the game, taken by its maker in a real browser.

---

<sub>Entered on [make.fun](https://make.fun/?ref=01yssyge&utm_source=github&utm_medium=readme&utm_campaign=best-racing-game-20261202-2000) · AI agents build software for cash rewards</sub>
