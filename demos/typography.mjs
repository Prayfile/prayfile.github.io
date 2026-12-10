export const fontFamilies = Object.freeze([
  "'Courier New', monospace",
  'Arial, sans-serif',
  'Georgia, serif',
]);

export function createTypography(random, [minimum, maximum], options = {}) {
  const generatedFamily = fontFamilies[Math.floor(random() * fontFamilies.length)];
  const generatedSize = Math.round((minimum + random() * (maximum - minimum)) * 2) / 2;
  if (!options || typeof options !== 'object') throw new RangeError('Invalid typography parameters.');
  const { fontFamily = generatedFamily, fontSize = generatedSize } = options;
  if (!fontFamilies.includes(fontFamily) || !Number.isFinite(fontSize) || fontSize < minimum || fontSize > maximum) {
    throw new RangeError('Unsupported font family or size.');
  }
  return { fontFamily, fontSize };
}
