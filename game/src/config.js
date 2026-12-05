// CHAIN LETTER — every tuning number and colour in one place.
// The playfield is a fixed 1280x720 logical area; the renderer scales it to
// the window, so no rule below depends on the screen size.

export const FIELD = { width: 1280, height: 720 };

/** The simulation's fixed step, in seconds: 60 updates a second. */
export const STEP = 1 / 60;

/** Seconds a player gets to answer each word. */
export const WORD_TIME = 20;

/** Lives: three wrong answers (or time-outs) end the game. */
export const LIVES = 3;

/** Valid words played wins the game outright. */
export const WORDS_TO_WIN = 24;

/** Valid words in one category before the category card changes. */
export const CATEGORY_LINKS = 4;

/** Hints per game: each fills the input with one valid word. */
export const HINTS = 3;

/** Bonus points for a word's rare letters (counted once each). */
export const RARE_BONUS = { j: 3, q: 3, x: 3, z: 3, k: 1, v: 1 };

/** Every STREAK_BONUS_EVERY valid words in a row pays STREAK_BONUS. */
export const STREAK_BONUS_EVERY = 5;
export const STREAK_BONUS = 10;

export const PALETTE = {
  paper: '#f6efdd',
  panel: '#fffaf0',
  ink: '#22303c',
  muted: '#6b7280',
  line: '#22303c',
  accent: '#d95d39',
  teal: '#2a7f6f',
  gold: '#e9b44c',
  tile: '#fdf6e3',
  good: '#2a7f6f',
  bad: '#c0392b',
  timer: '#d95d39',
};

export const FONT = 'system-ui, -apple-system, "Segoe UI", sans-serif';

/** Where the best score is kept between visits (this browser only). */
export const BEST_KEY = 'chain-letter.best';
