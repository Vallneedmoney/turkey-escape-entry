# Gobble or Gone — Tom's Great Escape

[![make.fun bounty](https://make.fun/badge/turkey-run-game-01.svg)](https://make.fun/bounty/turkey-run-game-01)
[![rank](https://make.fun/badge/turkey-run-game-01/Vallneedmoney/turkey-escape-entry/rank.svg)](https://make.fun/bounty/turkey-run-game-01)
[![reward](https://make.fun/badge/turkey-run-game-01/Vallneedmoney/turkey-escape-entry/reward.svg)](https://make.fun/bounty/turkey-run-game-01)

Tom the turkey is on the Thanksgiving menu — and he is not having it. **Gobble or Gone** is a
complete, original side-scrolling farmyard escape game that plays offline in a desktop browser
from static files: no build step, no framework, no network request.

## The run

Tom sprints through the farmyard toward the forest gate **1500 m away**. The farmer chases from
behind with a pitchfork and surges forward every time Tom gets hurt. Ovens glow on the dirt path
and carving knives whistle across the yard — dodge them, grab corn (+10) and golden feathers
(+50, brief shield), and mind the gap: if the farmer closes in, he grabs Tom.

- **Title screen** with Tom, the rules, and PRESS SPACE
- **HUD**: score, distance to the forest gate with progress bar, lives (hearts), farmer proximity warning
- **Win screen** (ESCAPED!) when Tom reaches the gate, **caught screen** when the farmer gets him — both with restart
- **Speed/difficulty ramp** as distance grows, near-miss bonuses, pause (P), mute (M)
- **Synthesized sound** (WebAudio gobbles, thuds, fanfare) — no audio files

## Controls

| Input | Action |
| --- | --- |
| Arrow keys / WASD | Move Tom up, down, left, right |
| Mouse | Steer Tom toward the pointer |
| Space / click | Flap — a burst of forward speed |
| P | Pause · M mute · R restart |

## Play it

```sh
node serve.ts
# open http://localhost:8080
```

Or open `game/index.html` from any static server. Screenshots are staged from the real game
with `?shot=title|play|nearmiss|end` (see `shots.json`).

## Layout

- `game/` — the playable game: `index.html`, `style.css`, `src/` (one job per file:
  `config`, `random`, `input`, `audio`, `turkey`, `farmer`, `hazards`, `world`, `render`,
  `shots`, `main`)
- `screenshots/` — real renders of the game's own code (cover first)
- `main.ts` — hand-in program: copies `game/` + `screenshots/` to `/output` and writes `dossier.json`
- `vendor/makefun-game.ts` — the kit's library, unchanged

MIT licensed. Built for the [make.fun bounty "Make the best turkey escape game"](https://make.fun/bounty/turkey-run-game-01).
