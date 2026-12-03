// Drawing only: the world's state and the current screen in, pixels out. The 1280x720 playfield
// is scaled to fit the window and centred, the margin filled with the backdrop colour. Flat
// rounded tiles and canvas text for the HUD, the word bar, the rack and the panels.
import { FIELD, FONT, HEARTS, LETTER_VALUES, PALETTE, RACK_SIZE, TILE, TRAY } from './config.js';
import { KIND_GOLD, KIND_SLAG } from './world.js';

export const SCREEN_TITLE = 'title';
export const SCREEN_PLAY = 'play';
export const SCREEN_PAUSED = 'paused';
export const SCREEN_OVER = 'over';

const PANEL = { width: 780, top: 118, line: 32, bottom: 64 };
const WORD_BAR = { x: 340, y: 92, width: 600, height: 72 };
const FEEDBACK_MS = 1500;

function roundRect(context, x, y, width, height, radius) {
  context.beginPath();
  context.moveTo(x + radius, y);
  context.arcTo(x + width, y, x + width, y + height, radius);
  context.arcTo(x + width, y + height, x, y + height, radius);
  context.arcTo(x, y + height, x, y, radius);
  context.arcTo(x, y, x + width, y, radius);
  context.closePath();
}

function cachedLabel(prefix) {
  let value = -1;
  let text = '';
  return function label(next) {
    if (next !== value) {
      value = next;
      text = prefix + next;
    }
    return text;
  };
}

export function createRenderer(canvas) {
  const context = canvas.getContext('2d');
  const view = { scale: 1, x: 0, y: 0, cssScale: 1 };
  const scoreLabel = cachedLabel('SCORE ');
  const levelLabel = cachedLabel('LEVEL ');
  const comboLabel = cachedLabel('COMBO x');
  const finalLabel = cachedLabel('SCORE ');
  const bestLabel = cachedLabel('BEST ');
  let shownScore = null;
  let shownPraise = '';
  let feedbackUntil = 0;

  function resize() {
    const ratio = window.devicePixelRatio || 1;
    const width = Math.round(window.innerWidth * ratio);
    const height = Math.round(window.innerHeight * ratio);
    canvas.width = width;
    canvas.height = height;
    view.scale = Math.min(width / FIELD.width, height / FIELD.height);
    view.x = (width - FIELD.width * view.scale) / 2;
    view.y = (height - FIELD.height * view.scale) / 2;
    view.cssScale = Math.min(window.innerWidth / FIELD.width, window.innerHeight / FIELD.height);
  }

  const fonts = new Map();
  function text(value, x, y, size, color, align, bold) {
    const key = `${size}${bold ? 'b' : ''}`;
    if (!fonts.has(key)) fonts.set(key, `${bold ? '700 ' : ''}${size}px ${FONT}`);
    context.font = fonts.get(key);
    context.fillStyle = color;
    context.textAlign = align;
    context.fillText(value, x, y);
  }

  /** A CSS-pixel point on the canvas, as a point in the 1280x720 field. */
  function fieldPoint(cssX, cssY) {
    const rect = canvas.getBoundingClientRect();
    const scale = Math.min(rect.width / FIELD.width, rect.height / FIELD.height);
    const offsetX = (rect.width - FIELD.width * scale) / 2;
    const offsetY = (rect.height - FIELD.height * scale) / 2;
    return { x: (cssX - offsetX) / scale, y: (cssY - offsetY) / scale };
  }

  /** The field rectangle of rack slot `index`, for hit-testing clicks. */
  function rackSlotRect(index) {
    const total = RACK_SIZE * TILE.size + (RACK_SIZE - 1) * TILE.gap;
    const startX = FIELD.width / 2 - total / 2;
    return {
      x: startX + index * (TILE.size + TILE.gap),
      y: FIELD.trayY + (TRAY.height - TILE.size) / 2,
      width: TILE.size,
      height: TILE.size,
    };
  }

  function drawTile(x, y, size, letter, kind, picked, value) {
    if (kind === KIND_GOLD) {
      context.fillStyle = PALETTE.goldEdge;
      roundRect(context, x - 3, y - 3, size + 6, size + 6, 12);
      context.fill();
      context.fillStyle = PALETTE.gold;
    } else if (kind === KIND_SLAG) {
      context.fillStyle = PALETTE.slag;
    } else if (picked) {
      context.fillStyle = PALETTE.tilePicked;
    } else {
      context.fillStyle = PALETTE.tile;
    }
    roundRect(context, x, y, size, size, 10);
    context.fill();
    const label = kind === KIND_SLAG ? '✕' : letter;
    text(label, x + size / 2, y + size / 2 + 1, Math.round(size * 0.55), kind === KIND_SLAG ? PALETTE.slagText : PALETTE.tileText, 'center', true);
    context.textBaseline = 'middle';
    if (kind !== KIND_SLAG && value > 0) {
      text(String(value), x + size - 7, y + size - 8, 13, PALETTE.tileValue, 'right');
    }
    context.textBaseline = 'alphabetic';
  }

  function drawField(state) {
    const gradient = context.createLinearGradient(0, 0, 0, FIELD.height);
    gradient.addColorStop(0, PALETTE.skyTop);
    gradient.addColorStop(1, PALETTE.sky);
    context.fillStyle = gradient;
    context.fillRect(0, 0, FIELD.width, FIELD.height);
    context.fillStyle = PALETTE.floor;
    context.fillRect(0, FIELD.floorY, FIELD.width, FIELD.height - FIELD.floorY);

    for (const item of state.falling) {
      if (!item.active) continue;
      drawTile(item.x - item.size / 2, item.y - item.size / 2, item.size, item.letter, item.kind, false, LETTER_VALUES[item.letter]);
    }

    // The catcher tray and its rack.
    context.fillStyle = PALETTE.tray;
    roundRect(context, FIELD.width / 2 - TRAY.width / 2, FIELD.trayY, TRAY.width, TRAY.height, 14);
    context.fill();
    context.strokeStyle = state.rackFullFlash > 0 ? PALETTE.bad : PALETTE.trayEdge;
    context.lineWidth = state.rackFullFlash > 0 ? 3 : 2;
    roundRect(context, FIELD.width / 2 - TRAY.width / 2, FIELD.trayY, TRAY.width, TRAY.height, 14);
    context.stroke();
    for (let index = 0; index < RACK_SIZE; index += 1) {
      const slot = state.rack[index];
      const rect = rackSlotRect(index);
      if (slot.letter === '') {
        context.fillStyle = 'rgba(0,0,0,0.25)';
        roundRect(context, rect.x, rect.y, rect.width, rect.height, 10);
        context.fill();
      } else {
        drawTile(rect.x, rect.y, rect.width, slot.letter, slot.kind, slot.picked, LETTER_VALUES[slot.letter]);
      }
    }
  }

  function formatTime(seconds) {
    const whole = Math.ceil(seconds);
    return `${Math.floor(whole / 60)}:${String(whole % 60).padStart(2, '0')}`;
  }

  function drawHud(state) {
    context.textBaseline = 'top';
    text(scoreLabel(state.score), 24, 18, 30, PALETTE.text, 'left', true);
    if (state.combo >= 2) {
      text(comboLabel(state.combo), 24, 54, 20, PALETTE.accent, 'left', true);
    }
    const time = formatTime(state.timeLeft);
    text(time, FIELD.width / 2, 18, 30, state.timeLeft <= 15 ? PALETTE.bad : PALETTE.text, 'center', true);
    text(levelLabel(state.level), FIELD.width - 24, 18, 30, PALETTE.text, 'right', true);
    let hearts = '';
    for (let index = 0; index < HEARTS; index += 1) hearts += index < state.hearts ? '♥' : '♡';
    text(hearts, FIELD.width - 24, 54, 22, PALETTE.heart, 'right');
    context.textBaseline = 'alphabetic';
  }

  function drawWordBar(state) {
    context.fillStyle = PALETTE.wordBar;
    roundRect(context, WORD_BAR.x, WORD_BAR.y, WORD_BAR.width, WORD_BAR.height, 14);
    context.fill();
    context.strokeStyle = state.shake > 0 ? PALETTE.bad : PALETTE.trayEdge;
    context.lineWidth = state.shake > 0 ? 3 : 1;
    roundRect(context, WORD_BAR.x, WORD_BAR.y, WORD_BAR.width, WORD_BAR.height, 14);
    context.stroke();
    if (state.word.length === 0) {
      text('Build a word — click letters or type', FIELD.width / 2, WORD_BAR.y + 45, 22, PALETTE.muted, 'center');
    } else {
      const size = 46;
      const gap = 8;
      const total = state.word.length * size + (state.word.length - 1) * gap;
      let x = FIELD.width / 2 - total / 2;
      for (const entry of state.word) {
        drawTile(x, WORD_BAR.y + 13, size, entry.letter, entry.kind, false, LETTER_VALUES[entry.letter]);
        x += size + gap;
      }
    }
    // The floating feedback for the last submitted word.
    if (state.lastScore !== shownScore || state.lastPraise !== shownPraise) {
      shownScore = state.lastScore;
      shownPraise = state.lastPraise;
      feedbackUntil = performance.now() + FEEDBACK_MS;
    }
    if (shownScore !== null && performance.now() < feedbackUntil) {
      const praise = shownPraise || '';
      const message = praise === 'NOT A WORD' ? 'NOT A WORD  −1 ♥' : `+${shownScore}  ${praise}`;
      text(message, FIELD.width / 2, WORD_BAR.y - 12, 30, praise === 'NOT A WORD' ? PALETTE.bad : PALETTE.good, 'center', true);
    }
  }

  function drawPanel(title, lines, prompt, accent) {
    const height = PANEL.top + lines.length * PANEL.line + PANEL.bottom;
    const x = (FIELD.width - PANEL.width) / 2;
    const y = (FIELD.height - height) / 2;
    context.fillStyle = PALETTE.panel;
    roundRect(context, x, y, PANEL.width, height, 18);
    context.fill();
    context.strokeStyle = PALETTE.panelEdge;
    context.lineWidth = 2;
    roundRect(context, x, y, PANEL.width, height, 18);
    context.stroke();
    context.textBaseline = 'alphabetic';
    text(title, FIELD.width / 2, y + 76, 52, accent || PALETTE.text, 'center', true);
    for (let index = 0; index < lines.length; index += 1) {
      text(lines[index], FIELD.width / 2, y + PANEL.top + index * PANEL.line, 22, PALETTE.muted, 'center');
    }
    text(prompt, FIELD.width / 2, y + height - 36, 24, PALETTE.accent, 'center');
  }

  const TITLE_LINES = [
    'Letters rain from the sky — catch them in your tray.',
    'Click letters (or type them) to build a word, then press Enter.',
    'Real words score: rare letters are worth more, longer words multiply,',
    'and each word in a row builds your combo. A gold letter doubles a word.',
    'Grey slag tiles clog your rack — click one to toss it.',
    'Wrong words cost a heart. Backspace tosses a rack letter.',
    '90 seconds a round — how high can you score?',
    'Move with ← → or the mouse. Pause with P.',
    '',
  ];
  const PAUSED_LINES = ['The letters will wait for you.'];
  const OVER_LINES = ['', '', '', ''];

  /** Paint one frame: the field, then the HUD or a panel for the screen the game is on. */
  function draw(state, screen, best) {
    context.setTransform(1, 0, 0, 1, 0, 0);
    context.fillStyle = PALETTE.backdrop;
    context.fillRect(0, 0, canvas.width, canvas.height);
    context.setTransform(view.scale, 0, 0, view.scale, view.x, view.y);
    drawField(state);
    if (screen === SCREEN_TITLE) {
      TITLE_LINES[7] = bestLabel(best);
      drawPanel('WORD CASCADE', TITLE_LINES, 'Press Space or click to start');
      return;
    }
    drawHud(state);
    drawWordBar(state);
    if (screen === SCREEN_PAUSED) {
      drawPanel('Paused', PAUSED_LINES, 'Press P to resume');
    } else if (screen === SCREEN_OVER) {
      OVER_LINES[0] = finalLabel(state.score);
      OVER_LINES[1] = bestLabel(best);
      OVER_LINES[2] = state.overReason;
      const found = state.wordsFound.slice(-6).map((entry) => `${entry.word} +${entry.points}`).join('   ');
      OVER_LINES[3] = state.wordsFound.length > 0 ? `Words: ${found}` : 'No words scored this round.';
      drawPanel('Round over', OVER_LINES, 'Press Space or click to play again', PALETTE.accent);
    } else {
      context.textBaseline = 'alphabetic';
      text('← → or mouse to move · click letters or type · Enter to submit · P to pause', FIELD.width / 2, FIELD.height - 12, 17, PALETTE.muted, 'center');
    }
  }

  resize();
  window.addEventListener('resize', resize);
  return { draw, fieldPoint, rackSlotRect };
}
