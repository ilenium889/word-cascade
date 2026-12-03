// Keyboard and pointer input. Held keys steer the tray; one-shot presses (submit, pause, clear)
// are queued as bit flags and taken once by the loop, so a press between two frames is never
// lost and never counted twice. Letter keys and clicks are queued as events with their payload.
// Pointer positions are reported in CSS pixels; the renderer turns them into field coordinates.

export const ACTION_SUBMIT = 1;
export const ACTION_PAUSE = 2;
export const ACTION_CONFIRM = 4;
export const ACTION_BACKSPACE = 8;

const LEFT = new Set(['ArrowLeft']);
const RIGHT = new Set(['ArrowRight']);
const SUBMIT = new Set(['Enter', 'Space']);
const PAUSE = new Set(['KeyP', 'Escape']);
const LETTERS = new Set('ABCDEFGHIJKLMNOPQRSTUVWXYZ'.split('').map((letter) => `Key${letter}`));

export function createInput(canvas) {
  let left = false;
  let right = false;
  let actions = 0;
  let pointerX = null;
  const letters = [];
  const clicks = [];

  window.addEventListener('keydown', (event) => {
    if (LEFT.has(event.code)) left = true;
    else if (RIGHT.has(event.code)) right = true;
    else if (SUBMIT.has(event.code)) {
      if (!event.repeat) actions |= ACTION_SUBMIT;
    } else if (PAUSE.has(event.code)) {
      if (!event.repeat) actions |= ACTION_PAUSE;
    } else if (event.code === 'Backspace') {
      if (!event.repeat) actions |= ACTION_BACKSPACE;
    } else if (LETTERS.has(event.code)) {
      if (!event.repeat) letters.push(event.code.slice(3));
    } else return;
    event.preventDefault();
  });
  window.addEventListener('keyup', (event) => {
    if (LEFT.has(event.code)) left = false;
    else if (RIGHT.has(event.code)) right = false;
  });
  // A key released while the tab is hidden never sends keyup: let go of everything on blur.
  window.addEventListener('blur', () => {
    left = false;
    right = false;
  });
  canvas.addEventListener('pointermove', (event) => {
    const rect = canvas.getBoundingClientRect();
    pointerX = event.clientX - rect.left;
  });
  canvas.addEventListener('pointerdown', (event) => {
    const rect = canvas.getBoundingClientRect();
    clicks.push({ x: event.clientX - rect.left, y: event.clientY - rect.top });
    actions |= ACTION_CONFIRM;
  });

  return {
    /** -1 for left, 1 for right, 0 for neither or both. */
    direction() {
      return (right ? 1 : 0) - (left ? 1 : 0);
    },
    /** The mouse's x in CSS pixels, or null when the mouse has not moved yet. */
    pointerX() {
      return pointerX;
    },
    /** The one-shot presses since the last call, as ACTION_* flags. */
    takeActions() {
      const taken = actions;
      actions = 0;
      return taken;
    },
    /** Letter keys pressed since the last call, in order. */
    takeLetters() {
      return letters.splice(0, letters.length);
    },
    /** Pointer clicks since the last call, in CSS pixels. */
    takeClicks() {
      return clicks.splice(0, clicks.length);
    },
  };
}
