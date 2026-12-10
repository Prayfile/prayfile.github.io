import { randomSequence } from '../garments/design.mjs';

export const catalogSize = 100;
const turn = Math.PI * 2;

function point(family, order, angle, band, phase) {
  const sine = Math.sin;
  const cosine = Math.cos;
  const wave = sine(order * angle + phase);
  if (family === 0) {
    const radius = 0.25 + band * 0.6 + wave * 0.1;
    return [radius * cosine(angle), radius * sine(angle)];
  }
  if (family === 1) return [sine(order * angle + phase + band), sine((order + 1) * angle) * (0.4 + band * 0.5)];
  if (family === 2) {
    const across = angle / Math.PI - 1;
    return [across, (band - 0.5) * 1.6 + sine(across * order + phase) * 0.13];
  }
  if (family === 3) {
    const arc = angle * (0.62 + order * 0.015) + phase + band * 0.25;
    const radius = 0.22 + band * 0.7;
    return [radius * cosine(arc), radius * sine(arc) + wave * 0.05];
  }
  if (family === 4) {
    const radius = 0.06 + angle / turn * 0.83;
    const spiral = angle * (2 + order % 3) + band * turn + phase;
    return [radius * cosine(spiral), radius * sine(spiral)];
  }
  if (family === 5) {
    const power = 2 / (2 + order * 0.6);
    const radius = 0.25 + band * 0.65;
    return [Math.sign(cosine(angle)) * Math.abs(cosine(angle)) ** power * radius, Math.sign(sine(angle)) * Math.abs(sine(angle)) ** power * radius + wave * 0.035];
  }
  if (family === 6) {
    const distance = angle / turn;
    const direction = (band - 0.5) * 3.5 + phase;
    return [distance * cosine(direction) + wave * distance * 0.07, distance * sine(direction) + sine(distance * order + phase) * distance * 0.1];
  }
  if (family === 7) {
    const across = angle / Math.PI - 1;
    const offset = (band - 0.5) * 1.7;
    const warped = [across + sine(offset * order + phase) * 0.08, offset + sine(across * order + phase) * 0.08];
    return Math.round(band * 9) % 2 ? warped.reverse() : warped;
  }
  if (family === 8) {
    const orbit = band * turn + phase;
    const radius = 0.19 + wave * 0.035;
    return [cosine(orbit) * 0.55 + cosine(angle) * radius, sine(orbit) * 0.55 + sine(angle) * radius];
  }
  const radius = 0.45 + band * 0.25;
  return [radius * cosine(angle) + cosine(order * angle + phase + band) * 0.22, radius * sine(angle) - sine(order * angle + phase + band) * 0.22];
}

export function createGeometry(index, seed = 0, phase = 0) {
  if (!Number.isInteger(index) || index < 0 || index >= catalogSize) throw new RangeError('Unknown clipart index.');
  if (!Number.isInteger(seed) || seed < 0 || seed >= 2 ** 32) throw new RangeError('Choose an unsigned 32-bit seed.');
  if (!Number.isFinite(phase)) throw new RangeError('Choose a finite phase.');
  const random = randomSequence((seed ^ Math.imul(index + 1, 2654435761)) >>> 0);
  const family = index % 10;
  const order = 2 + Math.floor(index / 10);
  const layers = 4 + index % 7;
  const samples = Math.max(64, order * 16);
  const offset = ((phase % turn + turn) % turn) + random() * turn;
  const rotation = random() * turn;
  const stretch = 0.7 + random() * 0.3;
  const strokes = Array.from({ length: layers }, (_, layer) => {
    const band = (layer + 0.2) / layers;
    const points = Array.from({ length: samples + 1 }, (_, sample) => {
      const [x, y] = point(family, order, sample / samples * turn, band, offset);
      return [x * Math.cos(rotation) - y * Math.sin(rotation) * stretch, x * Math.sin(rotation) + y * Math.cos(rotation) * stretch];
    });
    return { points, width: 1.6 + random() * 1.1, closed: [0, 1, 5, 8, 9].includes(family) };
  });
  const extent = Math.max(...strokes.flatMap(stroke => stroke.points.flatMap(([x, y]) => [Math.abs(x), Math.abs(y)])));
  for (const stroke of strokes) {
    stroke.points = stroke.points.map(point => point.map(value => Math.round((160 + value / extent * 116) * 100) / 100));
  }
  return { family, strokes };
}
