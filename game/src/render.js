// CHAIN LETTER — everything the player sees, drawn on one canvas.
// Three screens: title (how-to-play), play (category card, chain, word box,
// log) and over (final stats). The logical field is 1280x720; the canvas is
// scaled to the window, so the layout below never depends on screen size.
import { FIELD, PALETTE, WORD_TIME } from './config.js';
import { BUTTONS } from './input.js';
import { SCREEN_OVER, SCREEN_PLAY, SCREEN_TITLE } from './world.js';

export { SCREEN_OVER, SCREEN_PLAY, SCREEN_TITLE };

function roundRect(ctx, x, y, w, h, r) {
  ctx.beginPath();
  ctx.moveTo(x + r, y);
  ctx.arcTo(x + w, y, x + w, y + h, r);
  ctx.arcTo(x + w, y + h, x, y + h, r);
  ctx.arcTo(x, y + h, x, y, r);
  ctx.arcTo(x, y, x + w, y, r);
  ctx.closePath();
}

function text(ctx, str, x, y, size, color, weight = 400, align = 'left') {
  ctx.fillStyle = color;
  ctx.font = `${weight} ${size}px system-ui, -apple-system, "Segoe UI", sans-serif`;
  ctx.textAlign = align;
  ctx.textBaseline = 'alphabetic';
  ctx.fillText(str, x, y);
}

function gradeFor(score) {
  if (score >= 260) return 'S';
  if (score >= 200) return 'A';
  if (score >= 140) return 'B';
  if (score >= 80) return 'C';
  return 'D';
}

export function createRenderer(canvas) {
  const ctx = canvas.getContext('2d');

  function drawHeader(s, best) {
    ctx.fillStyle = PALETTE.paper;
    ctx.fillRect(0, 0, FIELD.width, 64);
    text(ctx, 'CHAIN LETTER', 24, 42, 30, PALETTE.ink, 800);
    text(ctx, 'one chain · shifting categories', 250, 42, 16, PALETTE.muted);
    text(ctx, `SCORE ${s.score}`, 700, 42, 26, PALETTE.ink, 700);
    const hearts = '♥'.repeat(Math.max(0, s.lives)) + '♡'.repeat(Math.max(0, 3 - s.lives));
    text(ctx, hearts, 900, 42, 26, PALETTE.accent, 700);
    text(ctx, `BEST ${best}`, 1080, 42, 20, PALETTE.muted, 600);
    // Timer bar.
    const frac = Math.max(0, s.timer / WORD_TIME);
    ctx.fillStyle = '#e5dcc3';
    ctx.fillRect(0, 64, FIELD.width, 8);
    ctx.fillStyle = frac < 0.25 ? PALETTE.bad : PALETTE.teal;
    ctx.fillRect(0, 64, FIELD.width * frac, 8);
  }

  function drawCategory(s) {
    ctx.fillStyle = PALETTE.panel;
    roundRect(ctx, 24, 84, 1232, 84, 12);
    ctx.fill();
    ctx.strokeStyle = PALETTE.line;
    ctx.lineWidth = 2;
    ctx.stroke();
    text(ctx, 'CATEGORY', 48, 112, 14, PALETTE.muted, 700);
    text(ctx, s.category.id, 48, 152, 40, PALETTE.ink, 800);
    text(ctx, s.category.flavor, 48 + ctx.measureText(s.category.id).width + 90, 152, 16, PALETTE.muted);
    // Links left in this category.
    text(ctx, 'LINKS LEFT', 760, 112, 14, PALETTE.muted, 700);
    for (let i = 0; i < 4; i += 1) {
      ctx.beginPath();
      ctx.arc(780 + i * 30, 138, 9, 0, Math.PI * 2);
      ctx.fillStyle = i < s.linksLeft ? PALETTE.gold : '#ddd3b8';
      ctx.fill();
      ctx.strokeStyle = PALETTE.line;
      ctx.lineWidth = 1.5;
      ctx.stroke();
    }
    text(ctx, `NEXT: ${s.nextCategory.id}`, 920, 152, 18, PALETTE.teal, 700);
    text(ctx, `${s.followUps} word${s.followUps === 1 ? '' : 's'} can follow`, 1232, 112, 16, PALETTE.muted, 400, 'right');
  }

  function drawChain(s) {
    text(ctx, 'THE CHAIN', 24, 200, 14, PALETTE.muted, 700);
    const shown = s.chain.slice(-6);
    const prefix = s.chain.length > 6 ? `…+${s.chain.length - 6} ` : '';
    let x = 24;
    if (prefix) {
      text(ctx, prefix, x, 248, 22, PALETTE.muted, 700);
      x += ctx.measureText(prefix).width + 8;
    }
    shown.forEach((word, i) => {
      const label = word.toUpperCase();
      const w = ctx.measureText(label).width + 28;
      const last = i === shown.length - 1;
      ctx.fillStyle = last ? PALETTE.gold : PALETTE.tile;
      roundRect(ctx, x, 214, w, 44, 8);
      ctx.fill();
      ctx.strokeStyle = PALETTE.line;
      ctx.lineWidth = last ? 3 : 1.5;
      ctx.stroke();
      text(ctx, label, x + 14, 244, 24, PALETTE.ink, last ? 800 : 600);
      x += w;
      if (i < shown.length - 1) {
        text(ctx, '→', x + 2, 244, 24, PALETTE.teal, 700);
        x += 34;
      }
    });
    // Required-letter badge.
    const need = s.chain.length > 0 ? s.chain[s.chain.length - 1].slice(-1).toUpperCase() : '?';
    text(ctx, 'YOUR WORD STARTS WITH', 1180, 196, 14, PALETTE.muted, 700, 'center');
    ctx.fillStyle = PALETTE.accent;
    ctx.beginPath();
    ctx.arc(1180, 236, 34, 0, Math.PI * 2);
    ctx.fill();
    text(ctx, need, 1180, 250, 40, '#ffffff', 800, 'center');
  }

  function drawInput(s) {
    ctx.fillStyle = PALETTE.panel;
    roundRect(ctx, 24, 288, 1232, 72, 12);
    ctx.fill();
    ctx.strokeStyle = PALETTE.line;
    ctx.lineWidth = 2;
    ctx.stroke();
    if (s.input.length === 0) {
      text(ctx, 'type a word…', 48, 336, 32, '#b9b09a');
    } else {
      text(ctx, s.input.toUpperCase(), 48, 336, 36, PALETTE.ink, 700);
    }
    text(ctx, '⏎ ENTER to play it', 1080, 336, 18, PALETTE.muted, 600);
    text(ctx, s.feedback, 24, 392, 20, s.feedbackGood ? PALETTE.good : PALETTE.bad, 600);
  }

  function drawLog(s) {
    text(ctx, 'WORD LOG', 24, 428, 14, PALETTE.muted, 700);
    s.log.forEach((entry, i) => {
      const y = 458 + i * 28;
      text(ctx, entry.good ? '✓' : '✗', 24, y, 20, entry.good ? PALETTE.good : PALETTE.bad, 800);
      text(ctx, entry.text, 52, y, 20, PALETTE.ink, entry.good ? 600 : 500);
    });
  }

  function drawFooter(s) {
    text(ctx, 'ENTER submit · P pass the letter · H hint · type to play', 24, 668, 18, PALETTE.muted);
    text(ctx, `WORDS ${s.validCount}/24 · STREAK ${s.streak} · LONGEST ${s.longestChain}`, 24, 694, 18, PALETTE.muted);
    for (const [name, r] of Object.entries(BUTTONS)) {
      const disabled = name === 'hint' && s.hintsLeft <= 0;
      ctx.fillStyle = disabled ? '#ddd3b8' : PALETTE.teal;
      roundRect(ctx, r.x, r.y, r.w, r.h, 8);
      ctx.fill();
      ctx.strokeStyle = PALETTE.line;
      ctx.lineWidth = 2;
      ctx.stroke();
      const label = name === 'hint' ? `HINT (${s.hintsLeft})` : 'PASS';
      text(ctx, label, r.x + r.w / 2, r.y + 29, 18, '#ffffff', 700, 'center');
    }
  }

  function drawTitle(s, best) {
    ctx.fillStyle = PALETTE.paper;
    ctx.fillRect(0, 0, FIELD.width, FIELD.height);
    text(ctx, 'CHAIN LETTER', 640, 130, 92, PALETTE.ink, 800, 'center');
    text(ctx, 'The word game where one chain keeps changing its mind.', 640, 172, 24, PALETTE.muted, 400, 'center');
    // How-to-play panel.
    ctx.fillStyle = PALETTE.panel;
    roundRect(ctx, 240, 210, 800, 300, 16);
    ctx.fill();
    ctx.strokeStyle = PALETTE.line;
    ctx.lineWidth = 2;
    ctx.stroke();
    text(ctx, 'HOW TO PLAY', 280, 252, 18, PALETTE.accent, 800);
    const rules = [
      '1 · Each word starts with the LAST letter of the word before it.',
      '2 · It must belong to the CATEGORY on the table — animals, food,',
      '      places, sports, nature or things.',
      '3 · The category changes every 4 links. The chain carries over.',
      '4 · Rare letters (J Q X Z) pay bonus points. 3 wrong words ends it.',
    ];
    rules.forEach((line, i) => text(ctx, line, 280, 292 + i * 32, 22, PALETTE.ink));
    text(ctx, 'TYPE to spell · ENTER to play a word · P to pass · H for a hint', 280, 468, 20, PALETTE.teal, 600);
    text(ctx, 'PRESS ENTER TO PLAY', 640, 580, 30, PALETTE.accent, 800, 'center');
    text(ctx, `6 categories · 700+ words · best score ${best}`, 640, 626, 18, PALETTE.muted, 400, 'center');
  }

  function drawOver(s, best) {
    ctx.fillStyle = PALETTE.paper;
    ctx.fillRect(0, 0, FIELD.width, FIELD.height);
    const title = s.won ? 'CHAIN COMPLETE!' : 'GAME OVER';
    const color = s.won ? PALETTE.teal : PALETTE.accent;
    text(ctx, title, 640, 140, 72, color, 800, 'center');
    text(ctx, s.won
      ? '24 words, one unbroken chain. Beautiful linking.'
      : 'Three strikes — the chain is broken.', 640, 182, 22, PALETTE.muted, 400, 'center');
    // Stats grid.
    const accuracy = s.guesses > 0 ? Math.round((100 * s.correct) / s.guesses) : 0;
    const stats = [
      ['SCORE', String(s.score)],
      ['WORDS PLAYED', String(s.validCount)],
      ['LONGEST CHAIN', String(s.longestChain)],
      ['BEST WORD', s.bestWord ? s.bestWord.toUpperCase() : '—'],
      ['ACCURACY', `${accuracy}%`],
      ['GRADE', gradeFor(s.score)],
    ];
    ctx.fillStyle = PALETTE.panel;
    roundRect(ctx, 340, 220, 600, 300, 16);
    ctx.fill();
    ctx.strokeStyle = PALETTE.line;
    ctx.lineWidth = 2;
    ctx.stroke();
    stats.forEach(([label, value], i) => {
      const y = 268 + i * 44;
      text(ctx, label, 380, y, 20, PALETTE.muted, 700);
      text(ctx, value, 900, y, 24, PALETTE.ink, 800, 'right');
    });
    text(ctx, `BEST ${Math.max(best, s.score)}`, 640, 580, 20, PALETTE.muted, 600, 'center');
    text(ctx, 'PRESS ENTER TO PLAY AGAIN', 640, 630, 28, PALETTE.accent, 800, 'center');
  }

  function draw(s, screen, best) {
    ctx.fillStyle = PALETTE.paper;
    ctx.fillRect(0, 0, FIELD.width, FIELD.height);
    if (screen === SCREEN_TITLE) {
      drawTitle(s, best);
      return;
    }
    if (screen === SCREEN_OVER) {
      drawOver(s, best);
      return;
    }
    drawHeader(s, best);
    drawCategory(s);
    drawChain(s);
    drawInput(s);
    drawLog(s);
    drawFooter(s);
  }

  return { draw };
}
