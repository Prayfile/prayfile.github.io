import { createDesign } from './design.mjs';
import { renderPhoto } from './photo.mjs';

const canvas = document.querySelector('canvas');
const status = document.querySelector('[role=status]');
const collection = document.body.dataset.collection ?? 'garments';
const design = createDesign(crypto.getRandomValues(new Uint32Array(1))[0], collection);
const atlas = new Image();
atlas.src = new URL(collection === 'caps' ? '../caps/caps.png' : './garments.png', import.meta.url).href;

function render() {
  const width = document.documentElement.clientWidth;
  const height = document.documentElement.clientHeight;
  // Bound the backing store to 2560 pixels per edge; keep this visit's design.
  const resolution = Math.min(devicePixelRatio || 1, 2, 2560 / Math.max(width, height));
  canvas.width = Math.round(width * resolution);
  canvas.height = Math.round(height * resolution);
  renderPhoto(canvas, atlas, design);
  const decoration = collection === 'caps' ? 'PRAY on the front and PRAY in Morse code on the back: .--. .-. .- -.--' : `the comment: ${design.comment}`;
  const garment = design.shape ? `${design.shape} cap` : design.garment;
  canvas.setAttribute('aria-label', `Front and back of a ${design.fabric.name} ${garment}, with ${decoration}`);
  canvas.dataset.ready = 'true';
}

try {
  await atlas.decode();
  render();
  let scheduled;
  window.addEventListener('resize', () => {
    cancelAnimationFrame(scheduled);
    scheduled = requestAnimationFrame(render);
  });
} catch {
  canvas.hidden = true;
  status.textContent = 'The image could not be made. Please reload to try again.';
}
