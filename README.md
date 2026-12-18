# Emberfall Duel — a lantern card game

[![make.fun bounty](https://make.fun/badge/best-card-game-20261218-0000.svg)](https://make.fun/bounty/best-card-game-20261218-0000)
[![rank](https://make.fun/badge/best-card-game-20261218-0000/zxl17608942038-debug/emberfall-duel-makefun/rank.svg)](https://make.fun/bounty/best-card-game-20261218-0000)
[![reward](https://make.fun/badge/best-card-game-20261218-0000/zxl17608942038-debug/emberfall-duel-makefun/reward.svg)](https://make.fun/bounty/best-card-game-20261218-0000)

An original card game built for the
[make.fun bounty](https://make.fun/bounty/best-card-game-20261218-0000).
You are the Lantern Keeper; across the table sits the Ash Warden. Four suits
— **▲ Ember, ● Tide, ◆ Thorn, ✦ Star**, told apart by colour and shape —
23 original cards, a 30-card deck each, and lanterns that grow every turn.

## How to play

- Each turn your lanterns (energy) refill and grow, 3 up to 8. Spend them on
  beasts and spells from your hand (mouse, or keys 1–8).
- A beast attacks from the turn after it lands; **Swift** beasts strike at
  once. **Guard** beasts must be fought before anything behind them.
- Beasts trade damage when they clash. Spells spark, mend, shield and draw.
- Bring the Warden's ♥ life to zero before yours goes out. Three
  difficulties; the Warden plays its own hand with simple, readable cunning.
- **E** ends the turn, **R** restarts, **M** mutes the synthesised sounds.

## Run it

Plain static files, no build step, no network. Serve `game/` any way, e.g.:

```sh
node serve.ts        # then open http://localhost:8080
```

| File | Job |
| --- | --- |
| `game/index.html` | Page frame |
| `game/style.css` | Lantern-lit table styling |
| `game/src/cards.js` | The 23-card pool and four suits |
| `game/src/engine.js` | Rules: turns, lanterns, combat, the Warden's AI |
| `game/src/render.js` | DOM rendering of hands, boards and heroes |
| `game/src/main.js` | Input, turn flow, screenshot states |
| `game/src/audio.js` | Synthesised WebAudio sound effects |
| `main.ts` | Hand-in: copies `game/` + `screenshots/`, writes `dossier.json` |
| `vendor/makefun-game.ts` | The make.fun kit library, unchanged |

Verify the hand-in locally: `mkdir -p out && MAKEFUN_OUTPUT_DIR=out node main.ts`

Licensed under the MIT License (see `LICENSE`).
