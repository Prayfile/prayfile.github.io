import { randomSequence } from './design.mjs';
import { printRegion, paintPrint } from './print.mjs';
import { prepareFabric } from './contrast.mjs';

function surface(context, width, height, design) {
  const light = context.createRadialGradient(width * design.light, 0, 0, width / 2, height / 2, Math.max(width, height));
  light.addColorStop(0, '#786d60');
  light.addColorStop(0.65, '#49423b');
  light.addColorStop(1, '#272421');
  context.fillStyle = light;
  context.fillRect(0, 0, width, height);
  const tile = document.createElement('canvas');
  tile.width = tile.height = 192;
  const grain = tile.getContext('2d');
  const pixels = grain.createImageData(192, 192);
  const random = randomSequence(design.seed);
  for (let index = 0; index < pixels.data.length; index += 4) {
    const value = Math.floor(random() * 255);
    pixels.data.set([value, value, value, 20], index);
  }
  grain.putImageData(pixels, 0, 0);
  context.fillStyle = context.createPattern(tile, 'repeat');
  context.fillRect(0, 0, width, height);
}

function garmentPhoto(atlas, design, back, resolution) {
  const size = atlas.naturalWidth / 2;
  const garment = document.createElement('canvas');
  garment.width = garment.height = Math.max(size, Math.ceil(resolution));
  const context = garment.getContext('2d');
  context.imageSmoothingQuality = 'high';
  const sourceX = back ? size : 0;
  const cap = design.garment === 'cap';
  const sourceY = (cap ? design.shape === 'six-panel' : design.garment === 'hoodie') ? 0 : size;
  context.filter = `grayscale(1) brightness(${1.65 * design.exposure}) contrast(1.08)`;
  context.drawImage(atlas, sourceX, sourceY, size, size, 0, 0, garment.width, garment.height);
  context.filter = 'none';
  context.globalCompositeOperation = 'multiply';
  context.fillStyle = design.fabric.color;
  context.fillRect(0, 0, garment.width, garment.height);
  context.globalCompositeOperation = 'destination-in';
  context.drawImage(atlas, sourceX, sourceY, size, size, 0, 0, garment.width, garment.height);
  context.globalCompositeOperation = 'source-over';
  const region = printRegion(design, back);
  const color = prepareFabric(context, region, design.fabric.ink);
  paintPrint(context, design, back, region, color, garment.width);
  return garment;
}

export function renderPhoto(canvas, atlas, design) {
  const context = canvas.getContext('2d');
  context.imageSmoothingQuality = 'high';
  const { width, height } = canvas;
  surface(context, width, height, design);
  const stacked = width / height < 0.8;
  const size = Math.min(width * (stacked ? 0.96 : 0.49), height * (stacked ? 0.48 : 0.92)) * design.scale;
  for (const back of [false, true]) {
    const position = back ? 1 : -1;
    const centerX = width / 2 + (stacked ? 0 : position * size * 0.49);
    const centerY = height / 2 + (stacked ? position * size * 0.5 : 0);
    context.save();
    context.translate(centerX, centerY);
    context.rotate(design.angle * (back ? -0.7 : 1));
    context.shadowColor = '#09070699';
    context.shadowBlur = size * 0.035;
    context.shadowOffsetX = size * 0.008;
    context.shadowOffsetY = size * 0.018;
    context.drawImage(garmentPhoto(atlas, design, back, size), -size / 2, -size / 2, size, size);
    context.restore();
  }
}
