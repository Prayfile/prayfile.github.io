import { catalogSize } from './geometry.mjs';

export const effects = Object.freeze(['Flow', 'Echo', 'Kaleido', 'Orbit', 'Ribbon', 'Split']);
const wrap = (value, count) => ((value % count) + count) % count;

export function createPerformance(seed, reducedMotion = false) {
  if (!Number.isInteger(seed) || seed < 0 || seed >= 2 ** 32) throw new RangeError('Choose an unsigned 32-bit seed.');
  return { seed, index: 0, effect: 0, previous: null, elapsed: 0, transition: 1, energy: 0, variation: 0,
    pointer: { x: 0, y: 0 }, target: { x: 0, y: 0 }, pressed: false, playing: !reducedMotion, auto: false, nextChange: 7 };
}

function beginTransition(state) {
  state.previous = state.playing ? { index: state.index, effect: state.effect } : null;
  state.transition = state.playing ? 0 : 1;
  state.nextChange = state.elapsed + 7;
}

export function selectVisual(state, index) {
  if (!Number.isSafeInteger(index)) throw new RangeError('Choose an integer visual index.');
  const selected = wrap(index, catalogSize);
  if (selected === state.index) return;
  beginTransition(state);
  state.index = selected;
  state.effect = selected % effects.length;
}

export function cycleEffect(state, direction = 1) {
  if (!Number.isSafeInteger(direction)) throw new RangeError('Choose an integer effect step.');
  beginTransition(state);
  state.effect = wrap(state.effect + direction, effects.length);
}

export function movePointer(state, x, y, pressed = false) {
  if (!Number.isFinite(x) || !Number.isFinite(y)) throw new RangeError('Choose finite pointer coordinates.');
  state.target = { x: Math.max(-1, Math.min(1, x * 2 - 1)), y: Math.max(-1, Math.min(1, y * 2 - 1)) };
  state.pressed = Boolean(pressed);
  if (!state.playing) state.pointer = { ...state.target };
}

export function triggerBurst(state) {
  state.energy = 1;
  state.variation = (state.variation + 1) % 360;
}

export function advance(state, seconds) {
  if (!Number.isFinite(seconds) || seconds < 0) throw new RangeError('Choose a finite positive time step.');
  if (!state.playing) return;
  const delta = Math.min(seconds, 0.1);
  state.elapsed += delta;
  state.transition = Math.min(1, state.transition + delta / 0.65);
  if (state.transition === 1) state.previous = null;
  state.energy *= Math.exp(-delta * 3);
  for (const axis of ['x', 'y']) state.pointer[axis] += (state.target[axis] - state.pointer[axis]) * (1 - Math.exp(-delta * 8));
  if (state.auto && state.elapsed >= state.nextChange) selectVisual(state, state.index + 1 + (state.seed + state.variation) % 17);
}
