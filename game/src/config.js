// Every tuning number and colour in one place. The playfield is a fixed 1280x720 logical area;
// the renderer scales it to the window, so no rule below depends on the screen size.

export const FIELD = { width: 1280, height: 720, trayY: 612, floorY: 676 };

/** The simulation's fixed step, in seconds: 60 updates a second whatever the display's rate. */
export const STEP = 1 / 60;

/** A round lasts this long; levels rise every LEVEL_SECONDS inside it. */
export const ROUND_SECONDS = 90;
export const LEVEL_SECONDS = 20;
export const MAX_LEVEL = 5;

export const HEARTS = 3;
export const RACK_SIZE = 7;
export const MIN_WORD = 3;

/** The catcher tray: it carries the rack of caught letters. */
export const TRAY = { width: 476, height: 64, speed: 640 };
export const TILE = { size: 56, gap: 12 };

/** Falling letters: spawn pace, speed and the letter bag they are drawn from. */
export const FALL = {
  interval: 0.7,
  intervalPerLevel: 0.09,
  minInterval: 0.45,
  speed: 150,
  speedPerLevel: 26,
  speedJitter: 50,
  // Vowels are over-represented so caught letters can usually make a word.
  bag: 'EEEEEEEEAAAAIIIIOOOOUUUUNNNNRRRRTTTTLLSSSSDDGGGBBCCMMPPFFHHVVWWYYKJXQZ',
  goldChance: 0.08,
  goldPerLevel: 0.015,
  slagChance: 0.09,
};

/** Scrabble-style letter values. */
export const LETTER_VALUES = {
  A: 1, B: 3, C: 3, D: 2, E: 1, F: 4, G: 2, H: 4, I: 1, J: 8, K: 5, L: 1,
  M: 3, N: 1, O: 1, P: 3, Q: 10, R: 1, S: 1, T: 1, U: 1, V: 4, W: 4, X: 8,
  Y: 4, Z: 10,
};

/** Word-length multiplier, by letters: 3 -> 1, 4 -> 1.25, 5 -> 1.5, 6 -> 1.75, 7 -> 2. */
export function lengthMultiplier(length) {
  return 1 + 0.25 * Math.max(0, length - 3);
}

/** Combo multiplier for the nth valid word in a row (1st 1.0, 2nd 1.25, ... capped at 2.0). */
export function comboMultiplier(combo) {
  return Math.min(2, 1 + 0.25 * Math.max(0, combo - 1));
}

export const PALETTE = {
  backdrop: '#14101f',
  sky: '#1d1830',
  skyTop: '#241d3d',
  floor: '#2c2447',
  tray: '#3a2f5e',
  trayEdge: '#6b5a9e',
  tile: '#f4ead8',
  tileText: '#2a2140',
  tileValue: '#7a6a4a',
  tilePicked: '#ffd166',
  gold: '#f2c94c',
  goldEdge: '#fff3b0',
  slag: '#4a4658',
  slagText: '#8b8499',
  wordBar: '#241d3d',
  panel: '#241d3d',
  panelEdge: '#6b5a9e',
  text: '#f4ead8',
  muted: '#b3a8cc',
  accent: '#ffd166',
  good: '#7ee787',
  bad: '#ff7b72',
  heart: '#ff6b81',
  heartEmpty: '#3a3350',
};

export const FONT = 'system-ui, -apple-system, "Segoe UI", sans-serif';

/** Where the best score is kept between visits (this browser only). */
export const BEST_KEY = 'word-cascade.best';
