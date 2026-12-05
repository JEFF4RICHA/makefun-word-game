// CHAIN LETTER — the game itself, no drawing, no input.
// One chain, shifting categories: each word must start with the last letter
// of the word before it AND belong to the category card on the table. The
// category changes every CATEGORY_LINKS valid words; the chain carries over.
// Three wrong answers (or time-outs) end the game; WORDS_TO_WIN valid words
// win it outright.
import {
  CATEGORY_LINKS,
  HINTS,
  LIVES,
  RARE_BONUS,
  STREAK_BONUS,
  STREAK_BONUS_EVERY,
  WORDS_TO_WIN,
  WORD_TIME,
} from './config.js';
import { ALL_WORDS, CATEGORIES, WORDS, wordsStartingWith } from './words.js';

export const SCREEN_TITLE = 'title';
export const SCREEN_PLAY = 'play';
export const SCREEN_OVER = 'over';

export const EVENT_OVER = 1;
export const EVENT_WIN = 2;

/** Points for one word: its length plus its rare letters, once each. */
export function scoreWord(word) {
  let points = word.length;
  const seen = new Set();
  for (const ch of word) {
    if (RARE_BONUS[ch] && !seen.has(ch)) {
      points += RARE_BONUS[ch];
      seen.add(ch);
    }
  }
  return points;
}

export function createWorld(random) {
  const state = {
    screen: SCREEN_TITLE,
    random,
    categoryOrder: [],
    categoryPos: 0,
    category: CATEGORIES[0],
    nextCategory: CATEGORIES[1],
    linksLeft: CATEGORY_LINKS,
    chain: [],
    used: new Set(),
    input: '',
    score: 0,
    lives: LIVES,
    streak: 0,
    longestChain: 0,
    wordsPlayed: 0,
    validCount: 0,
    guesses: 0,
    correct: 0,
    timer: WORD_TIME,
    hintsLeft: HINTS,
    log: [],
    feedback: '',
    feedbackGood: true,
    bestWord: '',
    won: false,
    followUps: 0,
  };

  function log(text, good) {
    state.log.unshift({ text, good });
    if (state.log.length > 5) state.log.length = 5;
  }

  function requiredLetter() {
    if (state.chain.length === 0) return '';
    return state.chain[state.chain.length - 1].slice(-1);
  }

  function refreshFollowUps() {
    const letter = requiredLetter();
    if (!letter) {
      state.followUps = 0;
      return;
    }
    state.followUps = wordsStartingWith(state.category.id, letter)
      .filter((w) => !state.used.has(w)).length;
  }

  function dealCategory() {
    state.category = state.categoryOrder[state.categoryPos % state.categoryOrder.length];
    state.nextCategory =
      state.categoryOrder[(state.categoryPos + 1) % state.categoryOrder.length];
    state.linksLeft = CATEGORY_LINKS;
  }

  function dealStartWord() {
    // A fresh chain word: unused, from the current category, and chosen so the
    // chain can continue (its last letter has a follow-up in this category).
    const list = WORDS[state.category.id].filter((w) => !state.used.has(w));
    const openers = list.filter(
      (w) => wordsStartingWith(state.category.id, w.slice(-1))
        .some((f) => !state.used.has(f) && f !== w),
    );
    const pool = openers.length > 0 ? openers : list;
    const word = random.pick(pool);
    state.chain = [word];
    state.used.add(word);
    refreshFollowUps();
    return word;
  }

  function reset() {
    state.screen = SCREEN_TITLE;
    state.categoryOrder = [...CATEGORIES];
    // Shuffle the category order (Fisher-Yates on the seeded random).
    for (let i = state.categoryOrder.length - 1; i > 0; i -= 1) {
      const j = random.int(i + 1);
      [state.categoryOrder[i], state.categoryOrder[j]] =
        [state.categoryOrder[j], state.categoryOrder[i]];
    }
    state.categoryPos = 0;
    dealCategory();
    state.chain = [];
    state.used = new Set();
    state.input = '';
    state.score = 0;
    state.lives = LIVES;
    state.streak = 0;
    state.longestChain = 0;
    state.wordsPlayed = 0;
    state.validCount = 0;
    state.guesses = 0;
    state.correct = 0;
    state.timer = WORD_TIME;
    state.hintsLeft = HINTS;
    state.log = [];
    state.feedback = 'Type a word to begin the chain.';
    state.feedbackGood = true;
    state.bestWord = '';
    state.won = false;
    dealStartWord();
    log(`START — ${state.chain[0].toUpperCase()} · ${state.category.id}`, true);
  }

  function rotateCategory() {
    state.categoryPos += 1;
    dealCategory();
    state.linksLeft = CATEGORY_LINKS;
    refreshFollowUps();
    log(`CATEGORY — now ${state.category.id}`, true);
  }

  function loseLife(reason) {
    state.lives -= 1;
    state.streak = 0;
    log(reason, false);
    if (state.lives <= 0) {
      state.screen = SCREEN_OVER;
      state.won = false;
      state.feedback = `${reason} — game over.`;
      state.feedbackGood = false;
      return EVENT_OVER;
    }
    const fresh = dealStartWord();
    state.feedback = `${reason} — fresh start word: ${fresh.toUpperCase()}.`;
    state.feedbackGood = false;
    state.timer = WORD_TIME;
    return 0;
  }

  function submitWord(raw) {
    if (state.screen !== SCREEN_PLAY) return 0;
    const word = raw.trim().toLowerCase();
    if (word.length === 0) return 0;
    state.guesses += 1;
    state.input = '';
    const need = requiredLetter();
    if (word.length < 2) {
      return loseLife(`${word.toUpperCase()} ✗ too short`);
    }
    if (state.used.has(word)) {
      return loseLife(`${word.toUpperCase()} ✗ already used`);
    }
    if (word[0] !== need) {
      return loseLife(`${word.toUpperCase()} ✗ must start with ${need.toUpperCase()}`);
    }
    if (!ALL_WORDS.has(word)) {
      return loseLife(`${word.toUpperCase()} ✗ not a known word`);
    }
    if (!WORDS[state.category.id].includes(word)) {
      return loseLife(`${word.toUpperCase()} ✗ not ${state.category.id}`);
    }
    // Valid word: chain it on.
    const points = scoreWord(word);
    state.chain.push(word);
    state.used.add(word);
    state.wordsPlayed += 1;
    state.validCount += 1;
    state.correct += 1;
    state.streak += 1;
    state.longestChain = Math.max(state.longestChain, state.chain.length);
    if (word.length > state.bestWord.length) state.bestWord = word;
    state.score += points;
    let bonus = '';
    if (state.streak % STREAK_BONUS_EVERY === 0) {
      state.score += STREAK_BONUS;
      bonus = ` · CHAIN BONUS +${STREAK_BONUS}`;
    }
    state.feedback = `+${points}${bonus} — nice link!`;
    state.feedbackGood = true;
    log(`${word.toUpperCase()} ✓ +${points}${bonus}`, true);
    state.linksLeft -= 1;
    if (state.linksLeft <= 0) rotateCategory();
    state.timer = WORD_TIME;
    refreshFollowUps();
    if (state.validCount >= WORDS_TO_WIN) {
      state.screen = SCREEN_OVER;
      state.won = true;
      return EVENT_OVER | EVENT_WIN;
    }
    return 0;
  }

  function useHint() {
    if (state.screen !== SCREEN_PLAY || state.hintsLeft <= 0) return false;
    const letter = requiredLetter();
    const options = wordsStartingWith(state.category.id, letter)
      .filter((w) => !state.used.has(w));
    if (options.length === 0) return false;
    state.hintsLeft -= 1;
    state.input = random.pick(options);
    state.feedback = 'Hint filled in — press ENTER to play it.';
    state.feedbackGood = true;
    return true;
  }

  function pass() {
    if (state.screen !== SCREEN_PLAY) return 0;
    state.streak = 0;
    const fresh = dealStartWord();
    state.input = '';
    state.feedback = `Passed — fresh start word: ${fresh.toUpperCase()}.`;
    state.feedbackGood = true;
    log(`PASS — new start ${fresh.toUpperCase()}`, true);
    state.timer = WORD_TIME;
    return 0;
  }

  function startGame() {
    if (state.screen === SCREEN_TITLE) {
      state.screen = SCREEN_PLAY;
      state.timer = WORD_TIME;
      state.feedback = 'Your word must start with the last letter, in this category.';
      state.feedbackGood = true;
    } else if (state.screen === SCREEN_OVER) {
      reset();
      state.screen = SCREEN_PLAY;
      state.timer = WORD_TIME;
    }
  }

  function step(dt) {
    if (state.screen !== SCREEN_PLAY) return 0;
    state.timer -= dt;
    if (state.timer <= 0) {
      state.timer = WORD_TIME;
      return loseLife('TIME UP ✗ out of time');
    }
    return 0;
  }

  const world = {
    state,
    reset,
    startGame,
    submitWord,
    useHint,
    pass,
    step,
    requiredLetter,
    refreshFollowUps,
  };
  reset();
  return world;
}
