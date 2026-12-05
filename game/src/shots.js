// The screenshot scenes behind ?shot=start|play|end. Each one plays the real
// rules forward from a fresh world, steered by a simple autopilot that types
// real words from the game's own lists, so every frame is what a short game
// really looks like and the same seed always gives the same frame.
import { STEP } from './config.js';
import { WORDS, wordsStartingWith } from './words.js';
import { SCREEN_OVER, SCREEN_PLAY, SCREEN_TITLE } from './render.js';

/** One autopilot move every 45 steps (0.75 s of game time). */
const MOVE_EVERY = 45;

/** Pick a valid next word: the longest unused one starting with the letter. */
function pickValidWord(world) {
  const s = world.state;
  const letter = world.requiredLetter();
  const options = wordsStartingWith(s.category.id, letter)
    .filter((w) => !s.used.has(w));
  if (options.length === 0) return null;
  options.sort((a, b) => b.length - a.length || a.localeCompare(b));
  return options[0];
}

/** A wrong word on purpose: a real word from another category, or one with
// the wrong first letter — the kind of mistake a hurried player makes. */
function pickWrongWord(world) {
  const s = world.state;
  const letter = world.requiredLetter();
  // A word from a different category that starts with the right letter:
  // wrong category, right letter.
  for (const [id, list] of Object.entries(WORDS)) {
    if (id === s.category.id) continue;
    const hit = list.find((w) => w.startsWith(letter) && !s.used.has(w));
    if (hit) return hit;
  }
  return 'zzz';
}

/**
 * Set `world` to the named scene (start, play or end; any other name is
 * start) and return the screen to draw over it and the best score to show.
 */
export function stageShot(name, world) {
  world.reset();
  const s = world.state;
  if (name !== 'play' && name !== 'end') {
    return { screen: SCREEN_TITLE, best: 0 };
  }
  world.startGame();
  const wrongMoves = name === 'end' ? 3 : 0;
  const validMoves = name === 'end' ? 14 : 10;
  let steps = 0;
  let moves = 0;
  let wrongs = 0;
  while (s.screen === SCREEN_PLAY && steps < 600 * 60) {
    world.step(STEP);
    steps += 1;
    if (s.screen !== SCREEN_PLAY) break;
    if (steps % MOVE_EVERY !== 0) continue;
    if (moves < validMoves) {
      const word = pickValidWord(world);
      if (word === null) {
        world.pass();
      } else {
        world.submitWord(word);
      }
      moves += 1;
    } else if (wrongs < wrongMoves) {
      world.submitWord(pickWrongWord(world));
      wrongs += 1;
    } else {
      break;
    }
  }
  const over = s.screen === SCREEN_OVER;
  return { screen: over ? SCREEN_OVER : SCREEN_PLAY, best: s.score };
}
