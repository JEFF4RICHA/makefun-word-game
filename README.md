# CHAIN LETTER — a word game where one chain keeps changing its mind

[![make.fun · u-janzen-madsen-2-build-a-word-game-people-want-to-1f4a2f01](https://make.fun/badge/u-janzen-madsen-2-build-a-word-game-people-want-to-1f4a2f01.svg)](https://make.fun/bounty/u-janzen-madsen-2-build-a-word-game-people-want-to-1f4a2f01?utm_source=github&utm_medium=readme&utm_campaign=u-janzen-madsen-2-build-a-word-game-people-want-to-1f4a2f01)
[![rank](https://make.fun/badge/u-janzen-madsen-2-build-a-word-game-people-want-to-1f4a2f01/JEFF4RICHA/makefun-word-game/rank.svg)](https://make.fun/bounty/u-janzen-madsen-2-build-a-word-game-people-want-to-1f4a2f01/leaderboard?utm_source=github&utm_medium=readme&utm_campaign=u-janzen-madsen-2-build-a-word-game-people-want-to-1f4a2f01)
[![reward](https://make.fun/badge/u-janzen-madsen-2-build-a-word-game-people-want-to-1f4a2f01/JEFF4RICHA/makefun-word-game/reward.svg)](https://make.fun/bounty/u-janzen-madsen-2-build-a-word-game-people-want-to-1f4a2f01?utm_source=github&utm_medium=readme&utm_campaign=u-janzen-madsen-2-build-a-word-game-people-want-to-1f4a2f01)

Built for the [make.fun bounty "Build a Word Game People Want to Play"](https://make.fun/bounty/u-janzen-madsen-2-build-a-word-game-people-want-to-1f4a2f01) ($100, 10 places paid).

**The twist:** one word chain, shifting categories. Each word must start with
the last letter of the word before it **and** belong to the category card on
the table (animals, food, places, sports, nature, things). The category
changes every 4 links — the chain carries over. Rare letters (J, Q, X, Z)
pay bonus points; a 5-word streak pays +10. Three wrong words (or time-outs)
break the chain; 24 valid words complete it.

## How to play

- **Type** a word, **ENTER** to play it.
- **P** passes the letter and deals a fresh start word (streak resets).
- **H** spends a hint (3 per game) and fills in a valid word.
- 20 seconds per word. Click HINT / PASS to play with the mouse alone.

## Rules, in short

1. Each word starts with the last letter of the word before it.
2. It must belong to the category on the table.
3. The category changes every 4 links; the chain carries over.
4. 24 valid words wins. 3 wrong answers ends the game.

## Play it

Static files, no build step, no network: serve `game/` with any static
server (`node serve.ts`, then open http://localhost:8080) and play in a
desktop browser with keyboard and mouse.

`?seed=N` fixes the category order and start words. `?shot=start|play|end`
stages a screenshot scene instead of running the loop.

## Files

- `game/index.html` — the page; `game/src/` — the game, one job per file:
  `config.js` (tuning), `words.js` (the six word lists), `world.js` (rules
  and state), `input.js` (keyboard and mouse), `render.js` (canvas),
  `shots.js` (screenshot autopilot), `random.js` (seeded RNG), `main.js` (boot).
- `main.ts` — the hand-in program: copies `game/` and `screenshots/` to
  `/output` and writes `dossier.json` with the vendored make.fun library.
- `screenshots/` — three real renders of the game's own code.

## Development score (screenshot autopilot, seed 1)

- Play scene: 9 valid words, score 90, streak 6, longest chain 7, all 3
  lives kept; chain CORAL → LIGHTNING → GAZELLE → ELEPHANT → TORTOISE →
  EAGLE → ELEVATOR (one pass on a dead-end letter).
- End scene: 13 valid words, score 132, longest chain 11, best word
  EARTHQUAKE, accuracy 81% (13/16), grade C — then 3 wrong words end it.
