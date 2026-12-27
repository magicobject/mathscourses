// Flat shapes, solid shapes, a scene of named things and an arrow, drawn from data. Used by the build for page pictures
// and by the turning tool (ks1-turn.mjs). Pure string functions, no DOM. A description says what can be counted or seen
// and never names the shape, so it cannot answer the question for a child who cannot see it.

export const FLAT = {
  circle: { words: '1 curved side and no corners' },
  square: { words: '4 straight sides, all the same length' },
  rectangle: { words: '4 straight sides, 2 long and 2 short' },
  triangle: { words: '3 straight sides' },
  pentagon: { words: '5 straight sides' },
  hexagon: { words: '6 straight sides' },
};

export const SOLIDS = {
  cube: { words: '6 flat faces, all squares' },
  cuboid: { words: '6 flat faces, long like a box' },
  sphere: { words: 'round all over, with no flat face' },
  cylinder: { words: '2 flat circles and 1 curved side' },
  cone: { words: '1 flat circle and a point at the top' },
  pyramid: { words: '1 square at the bottom and 4 triangles that meet at a point' },
};

const LETTERS = 'ABCDEF';
const CELL = 110;

const poly = (cls, points) => `<polygon class="${cls}" points="${points.map(([x, y]) => `${x.toFixed(1)},${y.toFixed(1)}`).join(' ')}"/>`;
const regular = (sides, cx, cy, r) => Array.from({ length: sides }, (_, i) => {
  const angle = (-90 + i * 360 / sides) * Math.PI / 180;
  return [cx + r * Math.cos(angle), cy + r * Math.sin(angle)];
});

/** The corners of a flat shape with straight sides, in order. */
export function flatPoints(name, cx, cy) {
  if (name === 'square') return [[cx - 36, cy - 36], [cx + 36, cy - 36], [cx + 36, cy + 36], [cx - 36, cy + 36]];
  if (name === 'rectangle') return [[cx - 46, cy - 24], [cx + 46, cy - 24], [cx + 46, cy + 24], [cx - 46, cy + 24]];
  if (name === 'triangle') return [[cx, cy - 40], [cx + 42, cy + 32], [cx - 42, cy + 32]];
  return regular(name === 'pentagon' ? 5 : 6, cx, cy, 42);
}

export function flatShape(name, cx, cy) {
  if (name === 'circle') return `<circle class="ks1-shape" cx="${cx}" cy="${cy}" r="40"/>`;
  return poly('ks1-shape', flatPoints(name, cx, cy));
}

function solidShape(name, cx, cy) {
  if (name === 'sphere') return `<circle class="ks1-shape" cx="${cx}" cy="${cy}" r="40"/><ellipse class="ks1-shape-line" cx="${cx}" cy="${cy}" rx="40" ry="12"/>`;
  if (name === 'cube' || name === 'cuboid') {
    const [w, h, d] = name === 'cube' ? [50, 50, 18] : [68, 38, 18];
    const x = cx - (w + d) / 2;
    const y = cy - (h + d) / 2 + d;
    return poly('ks1-shape', [[x, y], [x + w, y], [x + w, y + h], [x, y + h]])
      + poly('ks1-shape ks1-shape-top', [[x, y], [x + d, y - d], [x + w + d, y - d], [x + w, y]])
      + poly('ks1-shape ks1-shape-side', [[x + w, y], [x + w + d, y - d], [x + w + d, y + h - d], [x + w, y + h]]);
  }
  if (name === 'cylinder') return `<path class="ks1-shape" d="M${cx - 32} ${cy - 30} V${cy + 30} A32 12 0 0 0 ${cx + 32} ${cy + 30} V${cy - 30} Z"/><ellipse class="ks1-shape ks1-shape-top" cx="${cx}" cy="${cy - 30}" rx="32" ry="12"/>`;
  if (name === 'cone') return `<path class="ks1-shape" d="M${cx} ${cy - 44} L${cx + 36} ${cy + 28} A36 12 0 0 1 ${cx - 36} ${cy + 28} Z"/>`;
  const top = [cx, cy - 44];
  return poly('ks1-shape', [top, [cx - 42, cy + 22], [cx + 14, cy + 38]]) + poly('ks1-shape ks1-shape-side', [top, [cx + 14, cy + 38], [cx + 44, cy + 14]]);
}

/** Shapes in rows of three, each with a letter under it when there is more than one. */
export function shapeRow(names, { solid = false } = {}) {
  const known = solid ? SOLIDS : FLAT;
  if (!names.length || names.length > LETTERS.length) throw new Error(`shapes: 1 to ${LETTERS.length}, got ${names.length}`);
  const many = names.length > 1;
  const body = names.map((name, i) => {
    if (!Object.hasOwn(known, name)) throw new Error(`shapes: unknown ${solid ? 'solid' : 'flat'} shape "${name}"`);
    const cx = (i % 3) * CELL + CELL / 2;
    const cy = Math.floor(i / 3) * (CELL + 24) + CELL / 2;
    return (solid ? solidShape : flatShape)(name, cx, cy) + (many ? `<text class="ks1-shape-letter" x="${cx}" y="${cy + 66}" text-anchor="middle">${LETTERS[i]}</text>` : '');
  }).join('');
  const desc = names.map((name, i) => `${many ? `${LETTERS[i]}: ` : ''}${known[name].words}.`).join(' ');
  return { body, width: Math.min(names.length, 3) * CELL, height: Math.ceil(names.length / 3) * (CELL + (many ? 24 : 0)), desc };
}

/** A shape with a dashed line down it, or across it, for "do the two halves match?". */
export function mirrorLine(name, direction) {
  if (!Object.hasOwn(FLAT, name)) throw new Error(`mirror: unknown shape "${name}"`);
  if (!['down', 'across', 'slant'].includes(direction)) throw new Error(`mirror: line must be down, across or slant, got "${direction}"`);
  const [x1, y1, x2, y2] = direction === 'down' ? [55, 4, 55, 106] : direction === 'across' ? [4, 55, 106, 55] : [8, 8, 102, 102];
  const way = direction === 'down' ? 'straight down' : direction === 'across' ? 'straight across' : 'on a slant';
  return { body: `${flatShape(name, 55, 55)}<line class="ks1-mirror" x1="${x1}" y1="${y1}" x2="${x2}" y2="${y2}"/>`, width: 110, height: 110, desc: `A shape with ${FLAT[name].words}. A dashed line goes ${way} through the middle of it.` };
}

const ROWS = ['Top', 'Middle', 'Bottom'];
const COLUMNS = ['left', 'middle', 'right'];

/** Named things on a board of three rows and three columns; `things` is [name, column 1 to 3, row 1 to 3]. */
export function sceneShapes(things) {
  const cells = Array.from({ length: 9 }, (_, i) => `<rect class="ks1-scene-cell" x="${(i % 3) * CELL + 4}" y="${Math.floor(i / 3) * 70 + 4}" width="${CELL - 8}" height="62" rx="8"/>`).join('');
  const names = things.map(([name, column, row]) => {
    if (![1, 2, 3].includes(column) || ![1, 2, 3].includes(row)) throw new Error(`scene: ${name} must be in column and row 1 to 3`);
    return `<text class="ks1-scene-name" x="${(column - 1) * CELL + CELL / 2}" y="${(row - 1) * 70 + 35}" text-anchor="middle" dominant-baseline="central">${name}</text>`;
  }).join('');
  const desc = `A board with 3 rows. ${things.map(([name, column, row]) => `${ROWS[row - 1]} row, ${COLUMNS[column - 1]}: ${name}.`).join(' ')}`;
  return { body: cells + names, width: 3 * CELL, height: 214, desc };
}

export const DIRECTIONS = ['up', 'right', 'down', 'left'];

/** An arrow from the middle of a square, pointing one of four ways. */
export function arrowShapes(direction) {
  const turn = DIRECTIONS.indexOf(direction);
  if (turn < 0) throw new Error(`arrow: must point up, right, down or left, got "${direction}"`);
  return { body: `<rect class="ks1-scene-cell" x="4" y="4" width="102" height="102" rx="8"/><g transform="rotate(${turn * 90} 55 55)"><polygon class="ks1-arrow" points="55,12 84,48 66,48 66,96 44,96 44,48 26,48"/></g>`, width: 110, height: 110, desc: `An arrow pointing ${direction}.` };
}
