// Boot and the one loop: input is read every frame, the world advances in fixed 1/60 s steps
// (several in a slow frame, none in a fast one), and the renderer paints what is there. The game
// moves between four screens: title, play, paused and game over.
//
// ?seed=N fixes the falling pattern. ?shot=start|play|score|end (with &seed=N) stages that scene
// instead of running the loop, paints it twice and sets window.__shotReady for a screenshot.
import { BEST_KEY, STEP } from './config.js';
import { createRandom } from './random.js';
import { createWorld, EVENT_INVALID, EVENT_OVER, EVENT_SCORED, KIND_SLAG } from './world.js';
import {
  ACTION_BACKSPACE, ACTION_CONFIRM, ACTION_PAUSE, ACTION_SUBMIT, createInput,
} from './input.js';
import { createRenderer, SCREEN_OVER, SCREEN_PAUSED, SCREEN_PLAY, SCREEN_TITLE } from './render.js';
import { stageShot } from './shots.js';

/** The longest frame the loop catches up on; a longer stall (a hidden tab) is dropped, not replayed. */
const MAX_FRAME = 0.25;

const params = new URLSearchParams(window.location.search);
const shot = params.get('shot');
const seedParam = Number.parseInt(params.get('seed') ?? '', 10);
const seed = Number.isInteger(seedParam) ? seedParam : Math.floor(Math.random() * 4294967296);

const canvas = document.getElementById('game');
const status = document.getElementById('status');
let screen = SCREEN_TITLE;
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
    renderer.draw(world.state, scene.screen, scene.best);
    painted += 1;
    if (painted < 2) requestAnimationFrame(paint);
    else window.__shotReady = true;
  }
  requestAnimationFrame(paint);
}

function runGame() {
  const input = createInput(canvas);
  let best = readBest();
  let accumulator = 0;
  let last = performance.now();

  // Screen readers (and anyone watching the page's text) hear the screen changes and each score.
  function announce(message) {
    status.textContent = message;
  }

  function startGame() {
    world.reset();
    accumulator = 0;
    screen = SCREEN_PLAY;
    announce('Playing. Catch letters, build words, 90 seconds.');
  }

  function endGame() {
    screen = SCREEN_OVER;
    if (world.state.score > best) {
      best = world.state.score;
      saveBest(best);
    }
    announce(`Round over. Score ${world.state.score}. Best ${best}.`);
  }

  function handleClicks() {
    for (const click of input.takeClicks()) {
      if (screen !== SCREEN_PLAY) continue;
      const point = renderer.fieldPoint(click.x, click.y);
      for (let index = 0; index < world.state.rack.length; index += 1) {
        const rect = renderer.rackSlotRect(index);
        if (point.x >= rect.x && point.x <= rect.x + rect.width
          && point.y >= rect.y && point.y <= rect.y + rect.height) {
          const slot = world.state.rack[index];
          if (slot.kind === KIND_SLAG) world.tossSlag(index);
          else world.toggleSlot(index);
        }
      }
    }
  }

  function handleActions() {
    const actions = input.takeActions();
    for (const letter of input.takeLetters()) {
      if (screen === SCREEN_PLAY) world.pickLetter(letter);
    }
    if (actions & ACTION_SUBMIT && screen === SCREEN_PLAY) {
      const events = world.submitWord();
      if (events & EVENT_SCORED) {
        announce(`+${world.state.lastScore} points. ${world.state.lastPraise}`);
      } else if (events & EVENT_INVALID) {
        announce(world.state.hearts > 0 ? `Not a word. ${world.state.hearts} hearts left.` : 'Not a word. No hearts left.');
      }
      if (events & EVENT_OVER) endGame();
    }
    if (actions & ACTION_BACKSPACE && screen === SCREEN_PLAY) {
      if (!world.unpickLast()) world.tossLast();
    }
    if (actions & (ACTION_CONFIRM | ACTION_SUBMIT) && (screen === SCREEN_TITLE || screen === SCREEN_OVER)) startGame();
    else if (actions & ACTION_PAUSE && screen === SCREEN_PLAY) {
      screen = SCREEN_PAUSED;
      announce('Paused.');
    } else if (actions & (ACTION_PAUSE | ACTION_CONFIRM) && screen === SCREEN_PAUSED) {
      screen = SCREEN_PLAY;
      announce('Playing.');
    }
  }

  function step() {
    if (screen === SCREEN_TITLE) {
      world.step(STEP, 0, null, true);
      return;
    }
    const pointer = input.pointerX();
    const pointerField = pointer === null ? null : renderer.fieldPoint(pointer, 0).x;
    const events = world.step(STEP, input.direction(), pointerField, false);
    if (events & EVENT_OVER) endGame();
  }

  function frame(now) {
    requestAnimationFrame(frame);
    accumulator += Math.min((now - last) / 1000, MAX_FRAME);
    last = now;
    handleClicks();
    handleActions();
    if (screen === SCREEN_TITLE || screen === SCREEN_PLAY) {
      while (accumulator >= STEP && (screen === SCREEN_TITLE || screen === SCREEN_PLAY)) {
        step();
        accumulator -= STEP;
      }
    } else {
      accumulator = 0;
    }
    renderer.draw(world.state, screen, best);
  }

  // Leaving the tab pauses a running game rather than letting letters fall unseen.
  document.addEventListener('visibilitychange', () => {
    if (document.hidden && screen === SCREEN_PLAY) {
      screen = SCREEN_PAUSED;
      announce('Paused.');
    }
  });

  announce('Word Cascade. Press Space or click to start.');
  requestAnimationFrame(frame);
}

// The live state the automated tests read (both in play and in shot scenes).
window.__wordcascade = {
  get state() { return world.state; },
  get screen() { return screen; },
  world,
};

if (shot) runShot(shot);
else runGame();
