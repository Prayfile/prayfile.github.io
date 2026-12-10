import { createGeometry } from './geometry.mjs';
import { advance } from './performance.mjs';

function scene(context, state, index, effect, opacity, size) {
  const time = state.elapsed;
  const { x, y } = state.pointer;
  const energy = state.energy + (state.pressed ? 0.35 : 0);
  const phase = time * 0.38 + x * 0.6 + energy * 0.25;
  const geometry = createGeometry(index, state.seed, phase);
  const hue = (36 + index * 7 + state.variation * 11 + Math.sin(time * 0.12) * 24) % 360;
  const copies = [1, 3, 6, 4, 1, 3][effect];
  context.save();
  context.translate(context.canvas.width / 2, context.canvas.height / 2);
  context.scale(size / 280, size / 280);
  context.rotate(Math.sin(time * 0.08) * 0.18 + x * 0.15);
  for (let copy = 0; copy < copies; copy++) {
    context.save();
    const strength = opacity * (effect === 1 ? 1 / (copy + 1) : effect === 5 ? 0.65 : 0.9);
    context.globalAlpha = strength;
    context.globalCompositeOperation = 'screen';
    if (effect === 1) { context.scale(1 - copy * 0.12, 1 - copy * 0.12); context.rotate(copy * (0.15 + y * 0.1)); }
    if (effect === 2) {
      context.rotate(copy * Math.PI / 3);
      context.beginPath(); context.moveTo(0, 0); context.lineTo(210, -122); context.lineTo(210, 122); context.closePath(); context.clip();
      if (copy % 2) context.scale(1, -1);
      context.translate(x * 20, y * 20);
    }
    if (effect === 3) {
      const angle = copy * Math.PI / 2 + time * 0.15;
      context.translate(Math.cos(angle) * 43, Math.sin(angle) * 43);
      context.scale(0.7, 0.7); context.rotate(angle + x * 0.4);
    }
    if (effect === 5) context.translate((copy - 1) * (3 + energy * 7 + x * 4), (copy - 1) * y * 4);
    context.scale(1 + energy * 0.08, 1 + energy * 0.08);
    context.strokeStyle = `hsl(${hue + (effect === 5 ? copy * 70 : copy * 12)} 64% ${65 + copy * 4}%)`;
    if (effect === 4) { context.setLineDash([8 + (x + 1) * 4, 5]); context.lineDashOffset = -time * 22; }
    for (const stroke of geometry.strokes) {
      context.beginPath();
      const weight = stroke.width * (1 + energy * 0.25);
      stroke.points.forEach(([across, down], position) => {
        let pointX = across - 160, pointY = down - 160;
        if (effect === 0 || effect === 4) {
          pointX += Math.sin(pointY * 0.035 + time * 0.6) * (5 + energy * 11) * (0.5 + y);
          pointY += Math.sin(pointX * 0.03 + phase) * (4 + x * 5);
        }
        if (position) context.lineTo(pointX, pointY); else context.moveTo(pointX, pointY);
      });
      if (stroke.closed) context.closePath();
      context.globalAlpha = strength * 0.12; context.lineWidth = weight * 3; context.stroke();
      context.globalAlpha = strength; context.lineWidth = weight;
      context.stroke();
    }
    context.restore();
  }
  context.restore();
}

export function createStage(canvas, state, onChange) {
  const context = canvas.getContext('2d', { alpha: false });
  if (!context) throw new Error('The visual stage is unavailable.');
  context.lineCap = context.lineJoin = 'round';
  let active = false, request = 0, last = 0, clear = true, identity = '';
  function draw(delta) {
    const { width, height } = canvas;
    context.fillStyle = `rgba(6,6,8,${clear || !state.playing ? 1 : 1 - Math.exp(-delta * (state.effect === 1 ? 3 : 8))})`;
    context.fillRect(0, 0, width, height);
    clear = false;
    const size = Math.min(width, height) * 0.95;
    const blend = state.transition ** 2 * (3 - 2 * state.transition);
    if (state.previous) scene(context, state, state.previous.index, state.previous.effect, 1 - blend, size);
    scene(context, state, state.index, state.effect, blend, size);
    const nextIdentity = `${state.index}:${state.effect}`;
    if (identity !== nextIdentity) { identity = nextIdentity; onChange(); }
  }
  function frame(timestamp) {
    request = 0;
    if (!active || document.hidden) return;
    const delta = last ? (timestamp - last) / 1000 : 1 / 30;
    if (last && delta < 1 / 30 - 0.001) { schedule(); return; }
    last = timestamp;
    advance(state, delta);
    draw(delta);
    if (state.playing) schedule();
  }
  function schedule() { if (!request && active && !document.hidden) request = requestAnimationFrame(frame); }
  function resize() {
    const bounds = canvas.getBoundingClientRect();
    const ratio = Math.min(devicePixelRatio || 1, 1.5, 1600 / Math.max(bounds.width, bounds.height, 1));
    canvas.width = Math.max(1, Math.round(bounds.width * ratio));
    canvas.height = Math.max(1, Math.round(bounds.height * ratio));
    context.lineCap = context.lineJoin = 'round';
    clear = true; last = 0; schedule();
  }
  new ResizeObserver(resize).observe(canvas);
  return {
    setActive(value) { active = value; cancelAnimationFrame(request); request = 0; last = 0; if (active) resize(); },
    invalidate() { if (!state.playing) clear = true; schedule(); },
  };
}
