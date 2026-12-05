// Keyboard and mouse input. Typing goes straight into the word box; ENTER
// submits, P passes the letter, H spends a hint. The two footer buttons
// (HINT and PASS) are clickable too, so the game plays with mouse alone.
import { SCREEN_OVER, SCREEN_PLAY, SCREEN_TITLE } from './world.js';

/** Footer buttons, in logical 1280x720 coordinates; render.js draws them here. */
export const BUTTONS = {
  hint: { x: 1004, y: 636, w: 120, h: 44, label: 'HINT' },
  pass: { x: 1136, y: 636, w: 120, h: 44, label: 'PASS' },
};

export const ACTION_CONFIRM = 'confirm';

export function createInput(canvas, world) {
  const state = world.state;

  function buttonAt(x, y) {
    for (const [name, r] of Object.entries(BUTTONS)) {
      if (x >= r.x && x <= r.x + r.w && y >= r.y && y <= r.y + r.h) return name;
    }
    return null;
  }

  function onKey(event) {
    if (event.metaKey || event.ctrlKey || event.altKey) return;
    const key = event.key;
    if (state.screen === SCREEN_TITLE || state.screen === SCREEN_OVER) {
      if (key === 'Enter' || key === ' ') {
        event.preventDefault();
        world.startGame();
      }
      return;
    }
    if (state.screen !== SCREEN_PLAY) return;
    if (key === 'Enter') {
      event.preventDefault();
      world.submitWord(state.input);
    } else if (key === 'Backspace') {
      state.input = state.input.slice(0, -1);
    } else if (key === 'Escape') {
      state.input = '';
    } else if (key === 'p' || key === 'P') {
      world.pass();
    } else if (key === 'h' || key === 'H') {
      world.useHint();
    } else if (/^[a-zA-Z]$/.test(key) && state.input.length < 18) {
      state.input += key.toLowerCase();
    }
  }

  function onClick(event) {
    const rect = canvas.getBoundingClientRect();
    const scaleX = 1280 / rect.width;
    const scaleY = 720 / rect.height;
    const x = (event.clientX - rect.left) * scaleX;
    const y = (event.clientY - rect.top) * scaleY;
    if (state.screen === SCREEN_TITLE || state.screen === SCREEN_OVER) {
      world.startGame();
      return;
    }
    if (state.screen !== SCREEN_PLAY) return;
    const button = buttonAt(x, y);
    if (button === 'hint') world.useHint();
    else if (button === 'pass') world.pass();
  }

  window.addEventListener('keydown', onKey);
  canvas.addEventListener('click', onClick);
  return {
    destroy() {
      window.removeEventListener('keydown', onKey);
      canvas.removeEventListener('click', onClick);
    },
  };
}
