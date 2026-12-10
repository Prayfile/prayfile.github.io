import { createGeometry } from './geometry.mjs';

export function animatePreviews(container, seed) {
  const visible = new Set();
  let playing = false, request = 0, last = 0, phase = 0, cursor = 0;
  const observer = new IntersectionObserver(entries => {
    for (const entry of entries) {
      if (entry.isIntersecting) visible.add(entry.target); else visible.delete(entry.target);
    }
    schedule();
  });
  for (const button of container.querySelectorAll('button')) observer.observe(button);
  function frame(timestamp) {
    request = 0;
    if (!playing || document.hidden || !visible.size) return;
    if (timestamp - last >= 100) {
      phase += Math.min((timestamp - last) / 1000, 0.1) * 0.38;
      last = timestamp;
      const buttons = [...visible];
      for (let position = 0; position < Math.min(12, buttons.length); position++) {
        const button = buttons[(cursor + position) % buttons.length];
        const geometry = createGeometry(Number(button.dataset.index), seed, phase);
        const paths = button.querySelectorAll('path');
        geometry.strokes.forEach((stroke, index) => paths[index].setAttribute('d', `M${stroke.points.map(point => point.join(',')).join('L')}${stroke.closed ? 'Z' : ''}`));
      }
      cursor = (cursor + 12) % buttons.length;
    }
    schedule();
  }
  function schedule() { if (playing && !document.hidden && visible.size && !request) request = requestAnimationFrame(frame); }
  return { setPlaying(value) { playing = value; cancelAnimationFrame(request); request = 0; last = 0; schedule(); } };
}
