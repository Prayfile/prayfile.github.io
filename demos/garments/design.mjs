import { createTypography } from '../typography.mjs';

export const hashes = Object.freeze([
  'ae5d334a', '9068e4a2', '781b7711', 'bfe6ff38',
  'bf7304a6', '26f3566a', 'f528eeca', 'ca94e22d',
]);

const fabrics = [
  { name: 'washed black', color: '#323234', ink: '#ece4da' },
  { name: 'ash', color: '#8b8780', ink: '#eee5d6' },
  { name: 'bone', color: '#e3d8c3', ink: '#292724' },
  { name: 'peat', color: '#62574b', ink: '#ece0cc' },
];

export function randomSequence(seed) {
  return () => {
    seed = (seed + 0x6d2b79f5) >>> 0;
    let value = Math.imul(seed ^ (seed >>> 15), seed | 1);
    value ^= value + Math.imul(value ^ (value >>> 7), value | 61);
    return ((value ^ (value >>> 14)) >>> 0) / 2 ** 32;
  };
}

export function createDesign(seed, collection = 'garments', typography = {}) {
  if (!Number.isInteger(seed) || seed < 0 || seed >= 2 ** 32) {
    throw new RangeError('The seed must be an unsigned 32-bit integer.');
  }
  if (!['garments', 'caps'].includes(collection)) {
    throw new RangeError('Unknown garment collection.');
  }
  const random = randomSequence(seed);
  const pick = values => values[Math.floor(random() * values.length)];
  const hash = pick(hashes);
  const comment = `<!-- pray:${hash} -->`;
  const cap = collection === 'caps';
  return {
    seed,
    hash,
    comment,
    garment: pick(cap ? ['cap'] : ['hoodie', 't-shirt']),
    frontPrint: cap ? 'PRAY' : comment,
    backPrint: cap ? '.--. .-. .- -.--' : comment,
    fabric: { ...pick(fabrics) },
    placement: pick(['center', 'left-chest', 'wide']),
    angle: (random() - 0.5) * 0.07,
    exposure: 0.88 + random() * 0.24,
    scale: 0.93 + random() * 0.07,
    printWidth: 0.34 + random() * 0.2,
    light: 0.2 + random() * 0.6,
    shape: cap ? pick(['six-panel', 'five-panel']) : null,
    ...createTypography(random, cap ? [36, 84] : [20, 32], typography),
  };
}
