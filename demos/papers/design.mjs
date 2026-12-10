import { randomSequence } from '../garments/design.mjs';
import { createTypography } from '../typography.mjs';

const copy = {
  type: [['give it', 'a pray'], ['one more', 'small fix'], ['works on', 'my machine'], ['let it', 'compile']],
  labels: [['LOOK', 'PASS'], ['COPY', 'PRAY'], ['READ', 'REPEAT'], ['SHIP', 'REST']],
  torn: [['less noise', 'more room'], ['read between', 'the lines'], ['keep the part', 'that matters'], ['nothing to add', 'nothing to prove']],
};

const round = value => Math.round(value * 100) / 100;

function edge(random) {
  const points = [];
  const corners = [[16, 16], [884, 16], [884, 1256], [16, 1256]];
  corners.forEach(([x, y], side) => {
    const [nextX, nextY] = corners[(side + 1) % 4];
    for (let step = 0; step < 56; step++) {
      points.push([
        round(x + (nextX - x) * step / 56 + (random() - 0.5) * 6),
        round(y + (nextY - y) * step / 56 + (random() - 0.5) * 6),
      ]);
    }
  });
  return points;
}

function tear(random, radiusX, radiusY) {
  return Array.from({ length: 112 }, (_, index) => {
    const angle = index / 112 * Math.PI * 2;
    const roughness = 0.96 + random() * 0.08 + Math.sin(angle * 9) * 0.035;
    const x = Math.cos(angle) * radiusX * roughness;
    const y = Math.sin(angle) * radiusY * roughness;
    return [round(455 + x * 0.92 + y * 0.39), round(755 - x * 0.39 + y * 0.92)];
  });
}

export function createPaper(seed, typography = {}) {
  if (!Number.isInteger(seed) || seed < 0 || seed >= 2 ** 32) {
    throw new RangeError('The seed must be an unsigned 32-bit integer.');
  }
  const random = randomSequence(seed);
  const pick = values => values[Math.floor(random() * values.length)];
  const layout = pick(Object.keys(copy));
  return {
    seed,
    layout,
    lines: [...pick(copy[layout])],
    paper: pick(['#f6e9d3', '#f0e1c7', '#f9eedc']),
    accent: pick(['#1637dd', '#243ce8', '#1234bd']),
    offset: { x: round((random() - 0.5) * 20), y: round(8 + random() * 12) },
    rotation: (random() - 0.5) * 2.8,
    edge: edge(random),
    hole: tear(random, 340, 220),
    island: tear(random, 258, 147),
    grain: Array.from({ length: 260 }, () => ({
      x: round(random() * 180),
      y: round(random() * 180),
      radius: round(0.2 + random() ** 3 * 1.6),
    })),
    ...createTypography(random, { type: [240, 288], labels: [250, 312], torn: [44, 60] }[layout], typography),
  };
}
