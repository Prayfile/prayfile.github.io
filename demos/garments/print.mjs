import { createInkShader } from './contrast.mjs';

const panels = {
  hoodie: [[0.315, 0.385, 0.385, 0.16], [0.29, 0.775, 0.44, 0.1]],
  't-shirt': [[0.29, 0.305, 0.44, 0.165], [0.29, 0.775, 0.44, 0.1]],
  'six-panel': [[0.29, 0.345, 0.42, 0.19], [0.3, 0.36, 0.4, 0.15]],
  'five-panel': [[0.24, 0.37, 0.52, 0.18], [0.3, 0.34, 0.4, 0.15]],
};

export function printRegion(design, back) {
  const cap = design.garment === 'cap';
  const product = cap ? design.shape : design.garment;
  if (!panels[product]) throw new RangeError('Unknown print surface.');
  let [x, y, width, height] = panels[product][back ? 1 : 0];
  if (!cap && !back && design.placement === 'left-chest') {
    x = 0.405;
    width = 0.3;
  } else {
    const requested = cap ? (back ? width : design.printWidth * 0.7) : design.placement === 'wide' ? width : Math.max(back ? 0.38 : 0.34, design.printWidth);
    const fitted = Math.min(width, requested);
    x += (width - fitted) / 2;
    width = fitted;
  }
  const requestedSize = cap && back ? Math.max(20, design.fontSize * 0.4) : design.fontSize;
  return { x: x * 627, y: y * 627, width: width * 627, height: height * 627, minFont: cap ? 20 : 12, maxFont: Math.min(cap && !back ? 84 : 32, requestedSize) };
}

export function fitPrint(text, region, measure) {
  const line = text.trim().replace(/\s+/g, ' ');
  if (!line) return { fontSize: region.maxFont, lines: [] };
  for (let requested = region.maxFont; requested > region.minFont - 0.5; requested -= 0.5) {
    const fontSize = Math.max(region.minFont, requested);
    const metrics = measure(line, fontSize);
    const height = metrics.ascent + metrics.descent;
    if (height > region.height - 8 || metrics.left + metrics.right > region.width - 8) continue;
    return { fontSize, lines: [{ text: line, x: region.x + region.width / 2 + (metrics.left - metrics.right) / 2, y: region.y + (region.height - height) / 2 + metrics.ascent, metrics }] };
  }
  throw new RangeError('The complete text does not fit the print surface.');
}

export function createPrintMap(design, back, region) {
  if (![region.x, region.y, region.width, region.height].every(Number.isFinite) || region.width <= 0 || region.height <= 0) throw new RangeError('Invalid print surface.');
  const phase = design.seed % 97 / 97 * Math.PI * 2;
  return (x, y) => {
    const across = Math.max(-1, Math.min(1, (x - region.x) / region.width * 2 - 1));
    const down = Math.max(-1, Math.min(1, (y - region.y) / region.height * 2 - 1));
    const bend = design.garment === 'cap' ? -(back ? 2 : 3) * (1 - across ** 2) : 1.2 * Math.sin(across * Math.PI + phase) * (1 - down ** 2);
    return { x: x + 0.6 * Math.sin(down * Math.PI) * (1 - across ** 2), y: y + bend };
  };
}

export function paintPrint(context, design, back, region, color, resolution) {
  const scale = resolution / 627;
  const layer = document.createElement('canvas');
  layer.width = Math.ceil(region.width * scale);
  layer.height = Math.ceil(region.height * scale);
  const glyphs = document.createElement('canvas');
  glyphs.width = layer.width * 2;
  glyphs.height = layer.height * 2;
  const lettering = glyphs.getContext('2d');
  lettering.setTransform(scale * 2, 0, 0, scale * 2, -region.x * scale * 2, -region.y * scale * 2);
  lettering.textAlign = 'left';
  lettering.textBaseline = 'alphabetic';
  const edge = 0.3;
  const measure = (text, size) => {
    lettering.font = `700 ${size}px ${design.fontFamily}`;
    const metrics = lettering.measureText(text);
    return { width: metrics.width + edge * 2, left: metrics.actualBoundingBoxLeft + edge, right: metrics.actualBoundingBoxRight + edge, ascent: metrics.actualBoundingBoxAscent + edge, descent: metrics.actualBoundingBoxDescent + edge };
  };
  const plan = fitPrint(back ? design.backPrint : design.frontPrint, region, measure);
  if (!plan.lines.length) return;
  lettering.font = `700 ${plan.fontSize}px ${design.fontFamily}`;
  lettering.lineWidth = edge * 2;
  lettering.lineJoin = 'round';
  for (const line of plan.lines) {
    lettering.strokeText(line.text, line.x, line.y);
    lettering.fillText(line.text, line.x, line.y);
  }
  const mask = lettering.getImageData(0, 0, glyphs.width, glyphs.height).data;
  const left = Math.floor(region.x * scale);
  const top = Math.floor(region.y * scale);
  const fabric = context.getImageData(left, top, layer.width, layer.height);
  const output = lettering.createImageData(layer.width, layer.height);
  const shadeInk = createInkShader(color);
  const map = createPrintMap(design, back, region);
  const alpha = (x, y) => x < 0 || y < 0 || x >= glyphs.width || y >= glyphs.height ? 0 : mask[(y * glyphs.width + x) * 4 + 3];
  for (let y = 0; y < layer.height; y++) for (let x = 0; x < layer.width; x++) {
    const targetX = (left + x + 0.5) / scale;
    const targetY = (top + y + 0.5) / scale;
    const point = map(targetX, targetY);
    const sourceX = (targetX * 2 - point.x - region.x) * scale * 2 - 0.5;
    const sourceY = (targetY * 2 - point.y - region.y) * scale * 2 - 0.5;
    const column = Math.floor(sourceX), row = Math.floor(sourceY);
    const fractionX = sourceX - column, fractionY = sourceY - row;
    const coverage = (alpha(column, row) * (1 - fractionX) + alpha(column + 1, row) * fractionX) * (1 - fractionY) + (alpha(column, row + 1) * (1 - fractionX) + alpha(column + 1, row + 1) * fractionX) * fractionY;
    if (!coverage) continue;
    const index = (y * layer.width + x) * 4;
    const shade = (fabric.data[index] + fabric.data[index + 1] + fabric.data[index + 2]) / 765;
    const thread = design.garment === 'cap' ? Math.sin((targetX + targetY * 0.3) * Math.PI * 1.4) : Math.sin(targetX * Math.PI) * Math.sin(targetY * Math.PI);
    const relief = Math.max(0, Math.min(1, 0.55 + (shade - 0.5) * 0.5 + thread * 0.25));
    const tone = shadeInk(fabric.data[index], fabric.data[index + 1], fabric.data[index + 2], relief);
    for (let channel = 0; channel < 3; channel++) output.data[index + channel] = tone[channel];
    output.data[index + 3] = coverage;
  }
  layer.getContext('2d').putImageData(output, 0, 0);
  context.drawImage(layer, left, top);
}
