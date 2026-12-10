import { createGeometry } from './geometry.mjs';

const descriptions = [
  'Layered radial contours with alternating openings.',
  'Interlaced curves crossing a shared center.',
  'Parallel waves bending across an open field.',
  'Interrupted arcs around an empty center.',
  'Spiral strands expanding from a common origin.',
  'Nested angular contours with rounded corners.',
  'Curved rays spreading from a common point.',
  'Crossing lines forming a displaced lattice.',
  'Overlapping loops distributed around an opening.',
  'Braided contours joining loops and pointed turns.',
];

export function createDrawing(index, seed = 0, phase = 0) {
  const geometry = createGeometry(index, seed, phase);
  const name = `clipart-${String(index + 1).padStart(3, '0')}`;
  const paths = geometry.strokes.map(stroke => {
    const path = `M${stroke.points.map(point => point.join(',')).join('L')}${stroke.closed ? 'Z' : ''}`;
    return `<path d="${path}" stroke-width="${stroke.width.toFixed(2)}"/>`;
  }).join('');
  return `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 320 320" role="img" aria-labelledby="${name}-title ${name}-description">
<title id="${name}-title">Clipart ${index + 1}</title>
<desc id="${name}-description">${descriptions[geometry.family]}</desc>
<g fill="none" stroke="#c9a87c" stroke-linecap="round" stroke-linejoin="round">${paths}</g>
</svg>`;
}
