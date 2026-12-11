import { mkdirSync, writeFileSync } from 'node:fs';
import { PALETTES, PIECE_NAMES, PIECE_SHAPES } from '../src/assets/pieces/pieceData.ts';

const outDir = 'assets/pieces/svg';
mkdirSync(outDir, { recursive: true });

for (const color of ['w', 'b']) {
  const pal = PALETTES[color];
  for (const type of Object.keys(PIECE_SHAPES)) {
    const shape = PIECE_SHAPES[type];
    const clip = `clip-${color}${type}`;
    const details = shape.details
      .map((d) =>
        d.kind === 'ellipse'
          ? `<ellipse cx="${d.cx}" cy="${d.cy}" rx="${d.rx}" ry="${d.ry}" fill="${pal[d.role]}"/>`
          : `<path d="${d.d}" fill="${pal[d.role]}"/>`,
      )
      .join('');
    const svg =
      `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 100 100" width="100" height="100">` +
      `<defs><clipPath id="${clip}"><path d="${shape.silhouette}"/></clipPath></defs>` +
      `<ellipse id="shadow" cx="50" cy="89" rx="23" ry="4.5" fill="#0E0622" opacity="0.45"/>` +
      `<g id="piece"><path d="${shape.silhouette}" fill="${pal.edge}" stroke="${pal.edge}" stroke-width="3" stroke-linejoin="round"/>` +
      `<path d="${shape.silhouette}" fill="${pal.fill}"/>` +
      `<rect x="0" y="66" width="100" height="34" fill="${pal.shade}" clip-path="url(#${clip})"/>${details}</g></svg>`;
    writeFileSync(`${outDir}/${color}${type}_${PIECE_NAMES[type]}.svg`, svg);
  }
}
console.log('Exported 12 piece SVGs to', outDir);
