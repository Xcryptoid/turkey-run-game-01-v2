[![make.fun · turkey-run-game-01](https://make.fun/badge/turkey-run-game-01.svg)](https://make.fun/bounty/turkey-run-game-01?utm_source=github&utm_medium=readme&utm_campaign=turkey-run-game-01)
[![make.fun · rank](https://make.fun/badge/turkey-run-game-01/Xcryptoid/turkey-run-game-01-v2/rank.svg)](https://make.fun/bounty/turkey-run-game-01?utm_source=github&utm_medium=readme&utm_campaign=turkey-run-game-01)
[![make.fun · reward](https://make.fun/badge/turkey-run-game-01/Xcryptoid/turkey-run-game-01-v2/reward.svg)](https://make.fun/bounty/turkey-run-game-01?utm_source=github&utm_medium=readme&utm_campaign=turkey-run-game-01)

# Gobble's Great Getaway

One turkey. One farmer. One Thanksgiving to escape.

Gobble the turkey runs for its life across the farmyard, through the
cornfield and into the kitchen, chased the whole way by Farmer Bram and his
pitchfork. Dodge fences, gravy puddles, flying carving knives and oven
flame-jets; grab corn for score; duck into a haystack and hold still when
the farmer gets too close. Reach the back door at the end of the course and
Gobble escapes into the woods — Thanksgiving is cancelled, for this turkey
anyway. Lose all three hearts, or let the farmer catch up, and it is
caught.

## How to play

- **Arrows / WASD** — switch lanes
- **SPACE** — jump (clears fences and flying knives, not oven jets)
- **HOLD DOWN in a haystack** — hide from the farmer (do not hide too long:
  he searches the hay)
- **ENTER** — start · **R** or click — run again

The HUD shows score, distance to the back door, hearts, and how close the
farmer is. The course gets harder as it goes: the farmyard teaches fences,
the cornfield adds hiding and searching, the kitchen throws knives faster
and vents oven jets you can only dodge by changing lane.

## Escape, proven

The game ships with a scripted autopilot (`game/src/autopilot.js`) that
plays through the same keyboard inputs a human uses — it steers to clear
lanes, jumps fences and knives, sidesteps oven jets and hides when the
farmer closes in. Run it headlessly and it plays the whole course to the
ESCAPED end screen. Escape is achievable with attention, never free.

## Run it

```sh
node serve.ts
# open http://localhost:8080 in a desktop browser
```

No build step, no network: `game/index.html` plus its ES modules under
`game/src/`, with synthesized WebAudio sounds (no audio files). The
screenshots under `screenshots/` are real renders of this game's own code:
the title screen, a run through the farmyard, the kitchen at its hottest,
and the ESCAPED end screen from a full autopilot run.

## Layout

- `main.ts` — the hand-in program: copies `game/` and `screenshots/` to
  the output directory and writes `dossier.json`
- `game/index.html` — the game page
- `game/src/config.js` — tuning: speeds, zones, spawn pacing, difficulty
- `game/src/random.js` — seeded RNG so runs and screenshots replay
- `game/src/input.js` — keyboard and mouse, shared by humans and autopilot
- `game/src/sound.js` — synthesized WebAudio effects
- `game/src/farmer.js` — the chase: gap, searching, lunging, caught
- `game/src/hazards.js` — fences, puddles, knives, oven jets
- `game/src/world.js` — distance, zones, corn, haystacks, the escape
- `game/src/render.js` — all canvas drawing: turkey, farmer, farm, kitchen, HUD
- `game/src/autopilot.js` — scripted player proving the escape end to end
- `game/src/shots.js` — staged screenshot states (`?shot=title|farm|kitchen`)
- `game/src/main.js` — the loop, the screens, the turkey's movement
- `vendor/makefun-game.ts` — the kit's dossier library, unchanged
- `shots.json` — the four screenshot recipes

## License

MIT — see `LICENSE`.
