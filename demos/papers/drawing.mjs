import { createPaper } from './design.mjs';

const ink = '#22211e';
const outline = points => `M${points.map(point => point.join(',')).join('L')}Z`;
const escape = text => text.replaceAll('&', '&amp;').replaceAll('<', '&lt;').replaceAll('>', '&gt;');

function text(line, x, y, width, size, color) {
  return `<text x="${x}" y="${y}" fill="${color}" font-size="${size}" textLength="${width}" lengthAdjust="spacingAndGlyphs">${escape(line)}</text>`;
}

function marks(paper) {
  return [[49, 49], [851, 49], [49, 1223], [851, 1223]].map(([x, y]) =>
    `<g transform="translate(${x} ${y})" fill="none" stroke-width="2"><path d="M-12 0H12M0-12V12" stroke="${ink}"/><path d="M-12 3H12M3-12V12" stroke="${paper.accent}"/></g>`).join('');
}

function typography(paper) {
  const lines = paper.lines.map((line, index) => text(line, 48, 485 + index * 250, 804 * paper.fontSize / 288, paper.fontSize, 'currentColor')).join('');
  return `<g class="art-copy" font-family="${paper.fontFamily}" font-weight="900" letter-spacing="-12">
    <g color="${paper.accent}" transform="translate(${paper.offset.x} ${paper.offset.y})" mask="url(#worn)">${lines}</g>
    <g color="${ink}" mask="url(#worn)">${lines}</g>
  </g>`;
}

function labels(paper) {
  return `<g class="art-copy" font-family="${paper.fontFamily}" font-weight="900">${paper.lines.map((line, index) => {
    const x = index ? 292 : 48;
    const y = index ? 732 : 182;
    const width = index ? 548 : 570;
    const shape = `M${x} ${y}h${width - 55}l55 55v320H${x}Z`;
    const front = index ? paper.accent : ink;
    const back = index ? ink : paper.accent;
    const textWidth = (width - 48) * paper.fontSize / 312;
    return `<g mask="url(#worn)"><path d="${shape}" fill="${back}" transform="translate(${index ? 20 : 30} -28)"/>
      <path d="${shape}" fill="${front}"/>
      ${text(line, x + (width - textWidth) / 2, y + 313, textWidth, paper.fontSize, paper.paper)}</g>`;
  }).join('')}</g>`;
}

function collage(paper) {
  const edge = outline(paper.edge);
  const hole = outline(paper.hole);
  return `<g transform="translate(8 45) scale(.98 .86)">
    <path d="${edge}" fill="${paper.accent}" transform="translate(12 12)"/>
    <g mask="url(#worn)">
      <path d="${edge}${hole}" fill-rule="evenodd" fill="${ink}" stroke="${paper.paper}" stroke-width="5"/>
      <path d="M42 294H855M42 342H855" fill="none" stroke="${paper.paper}" stroke-width="8"/>
    </g>
    <path d="${outline(paper.island)}" fill="${paper.paper}" stroke="${paper.paper}" stroke-width="5"/>
    <g class="art-copy" transform="rotate(-23 455 755)" font-family="${paper.fontFamily}" font-weight="900" mask="url(#worn)">
      ${paper.lines.map((line, index) => text(line, 455 - 200 * paper.fontSize / 60, 744 + index * 66, 400 * paper.fontSize / 60, paper.fontSize, ink)).join('')}
    </g>
  </g>`;
}

const layouts = { type: typography, labels, torn: collage };

export function renderPaper(seed, typography = {}) {
  const paper = createPaper(seed, typography);
  const grain = paper.grain.map(spot => `<circle cx="${spot.x}" cy="${spot.y}" r="${spot.radius}"/>`).join('');
  const fibers = paper.grain.slice(0, 65).map(spot => `<path d="M${spot.x} ${spot.y}l2.5 -1.2m-1 0l1.7 2.5"/>`).join('');
  return `<svg xmlns="http://www.w3.org/2000/svg" width="900" height="1272" viewBox="0 0 900 1272" role="img" aria-labelledby="paper-title paper-description">
  <title id="paper-title">${escape(paper.lines.join(' / '))}</title>
  <desc id="paper-description">A generated ${paper.layout === 'torn' ? 'torn-paper collage' : paper.layout === 'labels' ? 'pair of overlapping paper labels' : 'typographic poster'} in black and blue ink on warm paper, with worn print and offset color. pray.kisko.dev.</desc>
  <defs>
    <pattern id="grain" width="180" height="180" patternUnits="userSpaceOnUse"><g fill="black">${grain}</g></pattern>
    <pattern id="fibers" width="180" height="180" patternUnits="userSpaceOnUse"><g fill="none" stroke="black" stroke-width=".45">${fibers}</g></pattern>
    <pattern id="pressure" width="9" height="9" patternUnits="userSpaceOnUse" patternTransform="rotate(${paper.rotation * 6})"><path d="M0 2H9M0 6H9" stroke="black" stroke-width=".6" opacity=".10"/></pattern>
    <mask id="worn" maskUnits="userSpaceOnUse" x="-50" y="-50" width="1000" height="1400">
      <rect x="-50" y="-50" width="1000" height="1400" fill="white"/>
      <rect width="900" height="1272" fill="url(#grain)" opacity=".7"/>
      <rect width="900" height="1272" fill="url(#fibers)"/>
      <rect width="900" height="1272" fill="url(#pressure)"/>
    </mask>
    <clipPath id="sheet"><path d="${outline(paper.edge)}"/></clipPath>
  </defs>
  <g clip-path="url(#sheet)">
    <rect width="900" height="1272" fill="${paper.paper}"/>
    <g transform="rotate(${paper.rotation.toFixed(3)} 450 636)">${layouts[paper.layout](paper)}</g>
    ${marks(paper)}
    <g font-family="Courier New, monospace" font-weight="700" fill="${ink}" mask="url(#worn)">
      <text x="48" y="1190" font-size="21">pray.kisko.dev</text>
      <path d="M730 1158h86v40h-86z" fill="${paper.accent}" opacity=".13"/>
      <text x="740" y="1188" font-size="28">pray</text>
    </g>
    <rect width="900" height="1272" fill="url(#grain)" opacity=".09"/>
    <rect width="900" height="1272" fill="url(#fibers)" opacity=".1"/>
  </g>
  </svg>`;
}
