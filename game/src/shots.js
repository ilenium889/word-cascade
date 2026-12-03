// The screenshot scenes behind ?shot=start|play|score|end. Each one plays the real rules forward
// from a fresh world for a fixed number of steps, steered by a simple autopilot (chase the lowest
// falling letter, spell a word whenever the rack holds one), so the frame is what a short game
// really looks like and the same seed always gives the same frame.
import { STEP, TRAY } from './config.js';
import { EVENT_OVER, EVENT_SCORED, KIND_SLAG, findWord } from './world.js';
import { SCREEN_OVER, SCREEN_PLAY, SCREEN_TITLE } from './render.js';

const START_SECONDS = 5;
const PLAY_SECONDS = 18;
const SCORE_LIMIT_SECONDS = 60;
const END_SECONDS = 90;

/** Move the tray toward the lowest falling letter. */
function chaseDirection(state) {
  let lowest = null;
  for (const item of state.falling) {
    if (!item.active) continue;
    if (lowest === null || item.y > lowest.y) lowest = item;
  }
  if (lowest === null) return 0;
  const centre = state.trayX + TRAY.width / 2;
  if (lowest.x > centre + 12) return 1;
  if (lowest.x < centre - 12) return -1;
  return 0;
}

function rackSignature(state) {
  return state.rack.map((slot) => slot.letter + slot.kind).join('');
}

/** Spell `word` from the rack by toggling its slots, then submit it. */
function spellWord(world, word) {
  const used = new Set();
  for (const letter of word) {
    for (let index = 0; index < world.state.rack.length; index += 1) {
      const slot = world.state.rack[index];
      if (slot.letter === letter && slot.kind !== KIND_SLAG && !slot.picked && !used.has(index)) {
        used.add(index);
        world.toggleSlot(index);
        break;
      }
    }
  }
  return world.submitWord();
}

/**
 * One autopilot step: steer the tray, and whenever the rack holds a word, spell and submit it.
 * Returns the event flags from the step.
 */
function autopilotStep(world, state, submit = true) {
  const direction = chaseDirection(state);
  let events = world.step(STEP, direction, null, false);
  const signature = rackSignature(state);
  if (signature !== autopilotStep.lastSignature) {
    autopilotStep.lastSignature = signature;
    const word = findWord(world.rackLetters());
    if (word && submit) events |= spellWord(world, word);
    else if (state.rack.every((slot) => slot.letter !== '')) world.tossLast();
  }
  return events;
}
autopilotStep.lastSignature = '';

/**
 * Set `world` to the named scene (start, play, score or end; any other name is start) and return
 * the screen to draw over it and the best score to show.
 */
export function stageShot(name, world) {
  const state = world.state;
  world.reset();
  autopilotStep.lastSignature = '';
  if (name !== 'play' && name !== 'score' && name !== 'end') {
    for (let index = 0; index < START_SECONDS / STEP; index += 1) world.step(STEP, 0, null, true);
    return { screen: SCREEN_TITLE, best: 0 };
  }
  if (name === 'score') {
    for (let index = 0; index < SCORE_LIMIT_SECONDS / STEP; index += 1) {
      const events = autopilotStep(world, state);
      if (events & EVENT_SCORED) break;
      if (events & EVENT_OVER) break;
    }
    // A short beat after the score, while the +points feedback still shows.
    for (let index = 0; index < 0.35 / STEP; index += 1) world.step(STEP, 0, null, false);
    return { screen: SCREEN_PLAY, best: state.score };
  }
  if (name === 'end') {
    // Step until the round really ends (a couple of seconds past 90, so float error
    // cannot leave the timer a hair above zero).
    for (let index = 0; index < (END_SECONDS + 3) / STEP; index += 1) {
      if (autopilotStep(world, state) & EVENT_OVER) break;
    }
    return { screen: state.over ? SCREEN_OVER : SCREEN_PLAY, best: state.score };
  }
  // Play: a real mid-round moment, with a word half-built in the word bar.
  for (let index = 0; index < PLAY_SECONDS / STEP; index += 1) {
    if (autopilotStep(world, state) & EVENT_OVER) break;
  }
  // If the rack holds no word yet, keep catching (without submitting) until one turns up.
  let word = findWord(world.rackLetters());
  for (let index = 0; index < 12 / STEP && !word; index += 1) {
    if (autopilotStep(world, state, false) & EVENT_OVER) break;
    word = findWord(world.rackLetters());
  }
  if (word) {
    const used = new Set();
    for (const letter of word) {
      for (let index = 0; index < state.rack.length; index += 1) {
        const slot = state.rack[index];
        if (slot.letter === letter && slot.kind !== KIND_SLAG && !slot.picked && !used.has(index)) {
          used.add(index);
          world.toggleSlot(index);
          break;
        }
      }
    }
  }
  return { screen: SCREEN_PLAY, best: state.score };
}
