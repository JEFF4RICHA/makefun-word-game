// Boot and the one loop: input is read every frame, the world advances in
// fixed 1/60 s steps (several in a slow frame, none in a fast one), and the
// renderer paints what is there. The game moves between three screens:
// title, play and game over.
//
// ?seed=N fixes the category order and start words. ?shot=start|play|end
// (with &seed=N) stages that scene instead of running the loop, paints it
// twice and sets window.__shotReady for a screenshot.
import { BEST_KEY, FIELD, STEP } from './config.js';
import { createRandom } from './random.js';
import { createWorld } from './world.js';
import { createInput } from './input.js';
import { createRenderer, SCREEN_OVER, SCREEN_PLAY, SCREEN_TITLE } from './render.js';
import { stageShot } from './shots.js';

/** The longest frame the loop catches up on; a longer stall (a hidden tab) is dropped. */
const MAX_FRAME = 0.25;

const params = new URLSearchParams(window.location.search);
const shot = params.get('shot');
const seedParam = Number.parseInt(params.get('seed') ?? '', 10);
const seed = Number.isInteger(seedParam) ? seedParam : Math.floor(Math.random() * 4294967296);

const canvas = document.getElementById('game');
// The drawing surface is the fixed 1280x720 logical field; CSS stretches it
// to the window. Without this the bitmap stays 300x150 and everything drawn
// in field coordinates lands off-screen.
canvas.width = FIELD.width;
canvas.height = FIELD.height;
const status = document.getElementById('status');
const world = createWorld(createRandom(seed));
const renderer = createRenderer(canvas);

function readBest() {
  try {
    return Number.parseInt(window.localStorage.getItem(BEST_KEY) ?? '0', 10) || 0;
  } catch {
    return 0;
  }
}

function saveBest(value) {
  try {
    window.localStorage.setItem(BEST_KEY, String(value));
  } catch {
    // Storage can be off (private windows): the best score then lasts this visit only.
  }
}

function runShot(name) {
  const scene = stageShot(name, world);
  let painted = 0;
  function paint() {
    renderer.draw(world.state, scene.screen, Math.max(scene.best, readBest()));
    painted += 1;
    if (painted < 2) requestAnimationFrame(paint);
    else window.__shotReady = true;
  }
  requestAnimationFrame(paint);
}

function runGame() {
  const input = createInput(canvas, world);
  let screen = SCREEN_TITLE;
  let best = readBest();
  let accumulator = 0;
  let last = performance.now();

  function frame(now) {
    const elapsed = Math.min(MAX_FRAME, (now - last) / 1000);
    last = now;
    accumulator += elapsed;
    while (accumulator >= STEP) {
      const events = world.step(STEP);
      accumulator -= STEP;
      if (world.state.screen !== screen) {
        screen = world.state.screen;
        if (screen === SCREEN_OVER && world.state.score > best) {
          best = world.state.score;
          saveBest(best);
        }
      }
      void events;
    }
    renderer.draw(world.state, screen, best);
    const lastWord = world.state.chain.length > 0
      ? world.state.chain[world.state.chain.length - 1].toUpperCase()
      : '';
    status.textContent = screen === SCREEN_PLAY
      ? `Score ${world.state.score}. Category ${world.state.category.id}. ` +
        `Next word starts with ${lastWord.slice(-1)}. ${world.state.timer.toFixed(0)} seconds left.`
      : screen === SCREEN_TITLE
        ? 'Chain Letter. Press Enter to play.'
        : `Game over. Score ${world.state.score}. Press Enter to play again.`;
    requestAnimationFrame(frame);
  }
  void input;
  requestAnimationFrame(frame);
}

if (shot !== null) runShot(shot);
else runGame();
