import { FIELD } from './config.js';

export const ACTION_CONFIRM = 1;
export const ACTION_HOOK = 2;
export const ACTION_PAUSE = 4;

export function createInput(target) {
  const state = {
    left: false, right: false,
    raise: false, sink: false,
    reel: false, slack: false,
    actions: 0,
    wheel: 0,
    mouseX: 0, mouseY: 0,
    mouseDown: false,
  };
  const keyDown = (e) => {
    let handled = true;
    switch (e.code) {
      case 'ArrowLeft': case 'KeyA': state.left = true; break;
      case 'ArrowRight': case 'KeyD': state.right = true; break;
      case 'ArrowUp': case 'KeyW': state.raise = true; break;
      case 'ArrowDown': state.sink = true; break;
      case 'KeyS': state.slack = true; break; // slack (S)
      case 'ShiftLeft': case 'ShiftRight': state.slack = true; break;
      case 'Space': state.reel = true; if (!e.repeat) state.actions |= ACTION_HOOK | ACTION_CONFIRM; break;
      case 'Enter': if (!e.repeat) state.actions |= ACTION_CONFIRM; break;
      case 'KeyP': case 'Escape': if (!e.repeat) state.actions |= ACTION_PAUSE; break;
      case 'Digit1': case 'Numpad1': /* handled in main */ break;
      case 'Digit2': case 'Numpad2': break;
      case 'Digit3': case 'Numpad3': break;
      case 'Digit4': case 'Numpad4': break;
      case 'KeyB': if (!e.repeat) state.actions |= 8; break; // shop toggle
      case 'KeyL': if (!e.repeat) state.actions |= 16; break;
      case 'KeyM': if (!e.repeat) state.actions |= 32; break;
      case 'KeyR': if (!e.repeat) state.actions |= 64; break;
      default: handled = false;
    }
    if (handled) e.preventDefault();
  };
  const keyUp = (e) => {
    switch (e.code) {
      case 'ArrowLeft': case 'KeyA': state.left = false; break;
      case 'ArrowRight': case 'KeyD': state.right = false; break;
      case 'ArrowUp': case 'KeyW': state.raise = false; break;
      case 'ArrowDown': state.sink = false; break;
      case 'KeyS': state.slack = false; break;
      case 'ShiftLeft': case 'ShiftRight': state.slack = false; break;
      case 'Space': state.reel = false; break;
    }
  };
  window.addEventListener('keydown', keyDown);
  window.addEventListener('keyup', keyUp);
  window.addEventListener('blur', () => {
    state.left = state.right = state.raise = state.sink = state.reel = state.slack = false;
  });
  target.addEventListener('pointerdown', (e) => {
    state.mouseDown = true;
    state.reel = true;
    state.actions |= ACTION_HOOK | ACTION_CONFIRM;
    const r = target.getBoundingClientRect();
    state.mouseX = (e.clientX - r.left) * (FIELD.width / r.width);
    state.mouseY = (e.clientY - r.top) * (FIELD.height / r.height);
  });
  target.addEventListener('pointerup', () => { state.mouseDown = false; state.reel = false; });
  target.addEventListener('pointermove', (e) => {
    const r = target.getBoundingClientRect();
    state.mouseX = (e.clientX - r.left) * (FIELD.width / r.width);
    state.mouseY = (e.clientY - r.top) * (FIELD.height / r.height);
  });
  target.addEventListener('wheel', (e) => {
    state.wheel += e.deltaY > 0 ? 1 : -1;
    e.preventDefault();
  }, { passive: false });
  return {
    state,
    direction() { return (state.right ? 1 : 0) - (state.left ? 1 : 0); },
    takeActions() { const t = state.actions; state.actions = 0; return t; },
    consumeWheel() { const w = state.wheel; state.wheel = 0; return w; },
  };
}