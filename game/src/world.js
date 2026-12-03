// The game's rules and state, with no drawing and no browser in it: falling letters, the catcher
// tray and its rack, word building, scoring, combos, hearts and the round timer. step() advances
// one fixed step and returns what happened as bit flags, so the caller can react without the
// world knowing about screens or sound. Nothing here allocates after createWorld returns.
import {
  FALL, FIELD, HEARTS, LEVEL_SECONDS, LETTER_VALUES, MAX_LEVEL, MIN_WORD,
  RACK_SIZE, ROUND_SECONDS, TRAY, comboMultiplier, lengthMultiplier,
} from './config.js';
import { WORDS, WORD_LIST } from './words.js';

export const KIND_LETTER = 0;
export const KIND_GOLD = 1;
export const KIND_SLAG = 2;

export const EVENT_CAUGHT = 1;
export const EVENT_SCORED = 2;
export const EVENT_INVALID = 4;
export const EVENT_OVER = 8;
export const EVENT_LEVEL = 16;
export const EVENT_MISSED = 32;

/** Praise for a scored word, by the points it earned. */
export function praiseFor(points) {
  if (points >= 70) return 'LEGENDARY!';
  if (points >= 40) return 'BRILLIANT!';
  if (points >= 20) return 'GREAT!';
  return 'NICE!';
}

function letterCounts(letters) {
  const counts = {};
  for (const letter of letters) counts[letter] = (counts[letter] || 0) + 1;
  return counts;
}

function canSpell(word, counts) {
  const need = {};
  for (const letter of word) {
    need[letter] = (need[letter] || 0) + 1;
    if (need[letter] > (counts[letter] || 0)) return false;
  }
  return true;
}

/**
 * The best word the rack can spell: the longest, then the highest letter-value sum.
 * Used by the screenshot autopilot, never by the player.
 */
export function findWord(letters) {
  const counts = letterCounts(letters);
  let best = null;
  let bestValue = -1;
  for (const word of WORD_LIST) {
    if (word.length < MIN_WORD || word.length > letters.length) continue;
    if (!canSpell(word.toUpperCase(), counts)) continue;
    let value = 0;
    for (const letter of word) value += LETTER_VALUES[letter.toUpperCase()];
    if (best === null || word.length > best.length || (word.length === best.length && value > bestValue)) {
      best = word.toUpperCase();
      bestValue = value;
    }
  }
  return best;
}

export function createWorld(random) {
  const falling = [];
  for (let index = 0; index < 48; index += 1) {
    falling.push({ active: false, kind: KIND_LETTER, letter: 'A', x: 0, y: 0, speed: 0, size: 34 });
  }
  // The rack: RACK_SIZE slots, each empty, a letter, a gold letter or a slag tile.
  const rack = [];
  for (let index = 0; index < RACK_SIZE; index += 1) rack.push({ letter: '', kind: KIND_LETTER, picked: false });
  const state = {
    falling,
    trayX: (FIELD.width - TRAY.width) / 2,
    rack,
    word: [],
    score: 0,
    best: 0,
    hearts: HEARTS,
    level: 1,
    combo: 0,
    timeLeft: ROUND_SECONDS,
    elapsed: 0,
    spawnTimer: FALL.interval,
    wordsFound: [],
    lastScore: null,
    lastPraise: '',
    shake: 0,
    rackFullFlash: 0,
    over: false,
    overReason: '',
  };

  function reset() {
    state.trayX = (FIELD.width - TRAY.width) / 2;
    for (const slot of rack) {
      slot.letter = '';
      slot.kind = KIND_LETTER;
      slot.picked = false;
    }
    for (const item of falling) item.active = false;
    state.word = [];
    state.score = 0;
    state.hearts = HEARTS;
    state.level = 1;
    state.combo = 0;
    state.timeLeft = ROUND_SECONDS;
    state.elapsed = 0;
    state.spawnTimer = FALL.interval;
    state.wordsFound = [];
    state.lastScore = null;
    state.lastPraise = '';
    state.shake = 0;
    state.rackFullFlash = 0;
    state.over = false;
    state.overReason = '';
  }

  function rackLetters() {
    const letters = [];
    for (const slot of rack) if (slot.letter !== '' && slot.kind !== KIND_SLAG) letters.push(slot.letter);
    return letters;
  }

  function freeSlot() {
    for (let index = 0; index < rack.length; index += 1) if (rack[index].letter === '') return index;
    return -1;
  }

  function spawnLetter() {
    let item = null;
    for (const candidate of falling) if (!candidate.active) { item = candidate; break; }
    if (item === null) return;
    const bag = FALL.bag;
    item.active = true;
    item.letter = bag[Math.floor(random() * bag.length)];
    item.kind = KIND_LETTER;
    const roll = random();
    const goldChance = FALL.goldChance + FALL.goldPerLevel * (state.level - 1);
    if (roll < goldChance) item.kind = KIND_GOLD;
    else if (roll < goldChance + FALL.slagChance) item.kind = KIND_SLAG;
    if (item.kind === KIND_SLAG) item.letter = 'X';
    item.x = 20 + random() * (FIELD.width - 40);
    item.y = -40;
    item.size = item.kind === KIND_GOLD ? 40 : 34;
    item.speed = FALL.speed + FALL.speedPerLevel * (state.level - 1) + random() * FALL.speedJitter;
  }

  /** Catch a falling letter into the first free rack slot; -1 when the rack is full. */
  function catchLetter(item) {
    const slot = freeSlot();
    if (slot === -1) {
      state.rackFullFlash = 0.6;
      return false;
    }
    rack[slot].letter = item.letter;
    rack[slot].kind = item.kind;
    rack[slot].picked = false;
    return true;
  }

  /** Toggle a rack slot into or out of the word being built. */
  function toggleSlot(index) {
    const slot = rack[index];
    if (!slot || slot.letter === '' || slot.kind === KIND_SLAG) return false;
    if (slot.picked) {
      slot.picked = false;
      state.word = state.word.filter((entry) => entry.slot !== index);
    } else {
      slot.picked = true;
      state.word.push({ slot: index, letter: slot.letter, kind: slot.kind });
    }
    return true;
  }

  /** Pick the first unpicked rack slot holding `letter`, for keyboard entry. */
  function pickLetter(letter) {
    for (let index = 0; index < rack.length; index += 1) {
      const slot = rack[index];
      if (slot.letter === letter && slot.kind !== KIND_SLAG && !slot.picked) return toggleSlot(index);
    }
    return false;
  }

  function clearWord() {
    for (const entry of state.word) rack[entry.slot].picked = false;
    state.word = [];
  }

  function unpickLast() {
    const entry = state.word[state.word.length - 1];
    if (!entry) return false;
    rack[entry.slot].picked = false;
    state.word.pop();
    return true;
  }

  /** Discard the last filled rack slot (Backspace with an empty word bar). */
  function tossLast() {
    for (let index = rack.length - 1; index >= 0; index -= 1) {
      const slot = rack[index];
      if (slot.letter !== '' && !slot.picked) {
        slot.letter = '';
        slot.kind = KIND_LETTER;
        return true;
      }
    }
    return false;
  }

  /** Discard a slag tile from the rack (clicked directly). */
  function tossSlag(index) {
    const slot = rack[index];
    if (!slot || slot.kind !== KIND_SLAG || slot.letter === '') return false;
    slot.letter = '';
    slot.kind = KIND_LETTER;
    return true;
  }

  /** Score the word in the word bar. Returns the event flags. */
  function submitWord() {
    if (state.word.length < MIN_WORD) return 0;
    const word = state.word.map((entry) => entry.letter).join('');
    if (!WORDS.has(word.toLowerCase())) {
      state.hearts -= 1;
      state.combo = 0;
      state.shake = 0.5;
      state.lastScore = null;
      state.lastPraise = 'NOT A WORD';
      clearWord();
      if (state.hearts <= 0) {
        state.over = true;
        state.overReason = 'Out of hearts — three wrong words in a row ends the round.';
        return EVENT_INVALID | EVENT_OVER;
      }
      return EVENT_INVALID;
    }
    let base = 0;
    let golden = false;
    for (const entry of state.word) {
      base += LETTER_VALUES[entry.letter];
      if (entry.kind === KIND_GOLD) golden = true;
    }
    const points = Math.round(
      base * lengthMultiplier(word.length) * comboMultiplier(state.combo + 1) * (golden ? 2 : 1),
    );
    state.score += points;
    state.combo += 1;
    state.wordsFound.push({ word, points });
    state.lastScore = points;
    state.lastPraise = praiseFor(points) + (golden ? ' GOLD x2!' : '');
    // The used letters leave the rack; slag stays until it is tossed.
    for (const entry of state.word) {
      rack[entry.slot].letter = '';
      rack[entry.slot].kind = KIND_LETTER;
      rack[entry.slot].picked = false;
    }
    state.word = [];
    return EVENT_SCORED;
  }

  /**
   * One fixed step. `direction` is -1, 0 or 1; `pointerX` steers the tray to the mouse when given.
   * With `harmless` set (the title screen's backdrop) letters fall but nothing is caught or scored.
   */
  function step(dt, direction, pointerX, harmless) {
    if (state.over) return 0;
    let events = 0;
    state.elapsed += dt;
    state.timeLeft = Math.max(0, ROUND_SECONDS - state.elapsed);
    const level = Math.min(MAX_LEVEL, 1 + Math.floor(state.elapsed / LEVEL_SECONDS));
    if (level !== state.level) {
      state.level = level;
      events |= EVENT_LEVEL;
    }
    if (state.shake > 0) state.shake = Math.max(0, state.shake - dt);
    if (state.rackFullFlash > 0) state.rackFullFlash = Math.max(0, state.rackFullFlash - dt);

    if (pointerX !== null && pointerX !== undefined) {
      const target = Math.min(FIELD.width - TRAY.width, Math.max(0, pointerX - TRAY.width / 2));
      const maxMove = TRAY.speed * dt;
      state.trayX += Math.max(-maxMove, Math.min(maxMove, target - state.trayX));
    } else {
      state.trayX = Math.min(
        FIELD.width - TRAY.width,
        Math.max(0, state.trayX + direction * TRAY.speed * dt),
      );
    }

    state.spawnTimer -= dt;
    if (state.spawnTimer <= 0) {
      spawnLetter();
      state.spawnTimer += Math.max(
        FALL.minInterval,
        FALL.interval - FALL.intervalPerLevel * (state.level - 1),
      );
    }

    for (const item of falling) {
      if (!item.active) continue;
      item.y += item.speed * dt;
      if (item.y >= FIELD.trayY - 8 && item.y < FIELD.trayY + 30) {
        const half = item.size / 2;
        if (!harmless && item.x + half > state.trayX && item.x - half < state.trayX + TRAY.width) {
          item.active = false;
          if (catchLetter(item)) events |= EVENT_CAUGHT;
          continue;
        }
      }
      if (item.y > FIELD.floorY + 30) {
        item.active = false;
        if (!harmless) events |= EVENT_MISSED;
      }
    }

    if (state.timeLeft <= 0) {
      state.over = true;
      state.overReason = 'Time! The round is over.';
      events |= EVENT_OVER;
    }
    return events;
  }

  reset();
  return {
    state, reset, step, toggleSlot, pickLetter, clearWord, unpickLast, tossSlag, tossLast,
    submitWord, rackLetters, findWord,
  };
}
