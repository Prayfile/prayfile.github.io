const linear = value => value <= 0.04045 ? value / 12.92 : ((value + 0.055) / 1.055) ** 2.4;
const encoded = value => Math.round(255 * (value <= 0.0031308 ? value * 12.92 : 1.055 * value ** (1 / 2.4) - 0.055));
const luminance = color => color.reduce((sum, value, index) => sum + linear(value / 255) * [0.2126, 0.7152, 0.0722][index], 0);
const channels = color => [1, 3, 5].map(offset => parseInt(color.slice(offset, offset + 2), 16));

export function contrastRatio(first, second) {
  return (Math.max(first, second) + 0.05) / (Math.min(first, second) + 0.05);
}

export function createInkShader(color) {
  if (!/^#[0-9a-f]{6}$/i.test(color)) throw new RangeError('Invalid ink color.');
  const ink = channels(color).map(value => linear(value / 255));
  const value = ink.reduce((sum, channel, index) => sum + channel * [0.2126, 0.7152, 0.0722][index], 0);
  return (red, green, blue, relief) => {
    const fabric = luminance([red, green, blue]);
    const bright = value > fabric;
    const limit = bright ? 1 - ((fabric + 0.05) * 5.8 - 0.05) / value : ((fabric + 0.05) / 5.8 - 0.05 - value) / (1 - value);
    const strength = Math.max(0, Math.min(limit, relief * (bright ? 0.22 : 0.028)));
    return ink.map(channel => encoded(bright ? channel * (1 - strength) : channel + (1 - channel) * strength));
  };
}

export function calibrateInk(minimum, maximum, preferred) {
  if (!Number.isFinite(minimum) || !Number.isFinite(maximum) || minimum < 0 || maximum > 1 || minimum > maximum || !/^#[0-9a-f]{6}$/i.test(preferred)) {
    throw new RangeError('Invalid fabric luminance or ink color.');
  }
  const target = 6.5;
  let best;
  for (const color of [preferred, '#ffffff', '#111111']) {
    const value = luminance(channels(color));
    let direction;
    let amount;
    if (value <= minimum) {
      direction = 'lighten';
      const required = (value + 0.05) * target - 0.05;
      if (required > 1) continue;
      amount = minimum === 1 ? 0 : Math.max(0, (required - minimum) / (1 - minimum));
    } else if (value >= maximum) {
      direction = 'darken';
      const required = (value + 0.05) / target - 0.05;
      if (required < 0) continue;
      amount = maximum === 0 ? 0 : Math.max(0, 1 - required / maximum);
    } else continue;
    const strength = Math.min(contrastRatio(value, minimum), contrastRatio(value, maximum));
    if (!best || amount < best.amount || (amount === best.amount && strength > best.strength)) best = { color, luminance: value, direction, amount, strength };
  }
  return best;
}

export function prepareFabric(context, region, preferred) {
  const { width, height } = context.canvas;
  const image = context.getImageData(0, 0, width, height);
  const pixels = image.data;
  const scale = width / 627;
  let minimum = 1;
  let maximum = 0;
  for (let y = Math.floor(region.y * scale); y < Math.ceil((region.y + region.height) * scale); y++) {
    for (let x = Math.floor(region.x * scale); x < Math.ceil((region.x + region.width) * scale); x++) {
      const index = (y * width + x) * 4;
      if (pixels[index + 3] < 230) throw new RangeError('The print surface crosses a transparent area.');
      const value = luminance([pixels[index], pixels[index + 1], pixels[index + 2]]);
      minimum = Math.min(minimum, value);
      maximum = Math.max(maximum, value);
    }
  }
  const calibration = calibrateInk(minimum, maximum, preferred);
  const lookup = Uint8Array.from({ length: 256 }, (_, value) => {
    const original = linear(value / 255);
    return encoded(calibration.direction === 'lighten' ? original + (1 - original) * calibration.amount : original * (1 - calibration.amount));
  });
  for (let index = 0; index < pixels.length; index += 4) {
    for (let channel = 0; channel < 3; channel++) pixels[index + channel] = lookup[pixels[index + channel]];
    if (pixels[index + 3] >= 230) pixels[index + 3] = 255;
  }
  context.putImageData(image, 0, 0);
  return calibration.color;
}
