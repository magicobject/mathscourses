// Flat shapes with their sides or corners numbered, and shapes sorted into two boxes by "has it a corner?". Both are worked
// out from the shape's own corners, so a picture cannot miss a side or put a shape in the wrong box.
// Each returns { body, width, height, title, desc }.
import { FLAT, flatPoints, flatShape } from '../../../public/js/ks1-shapes.mjs';

const known = (name) => { if (!Object.hasOwn(FLAT, name)) throw new Error(`shapes: unknown flat shape "${name}"`); };
const listOf = (words) => (words.length < 2 ? words.join('') : `${words.slice(0, -1).join(', ')} and ${words.at(-1)}`);

const COUNTED = { width: 170, height: 150, cx: 85, cy: 77 };
const NUMBER_GAP = 20;
const SIDE_INSET = 0.14;

const between = ([x1, y1], [x2, y2], share) => [x1 + share * (x2 - x1), y1 + share * (y2 - y1)];

/** A shape with each side, or each corner, marked and numbered in the order a finger goes round it. */
export function countedShapes(name, part) {
  known(name);
  if (name === 'circle' || !['sides', 'corners'].includes(part)) throw new Error(`counted: write a shape with straight sides, then sides or corners, got "${name}:${part}"`);
  const corners = flatPoints(name, COUNTED.cx, COUNTED.cy);
  const middle = [0, 1].map((axis) => corners.reduce((total, corner) => total + corner[axis], 0) / corners.length);
  const marks = corners.map((corner, i) => {
    const next = corners[(i + 1) % corners.length];
    const [from, to] = [between(corner, next, SIDE_INSET), between(corner, next, 1 - SIDE_INSET)];
    const at = part === 'sides' ? between(corner, next, 0.5) : corner;
    // A side's number stands straight out from the side; a corner's number stands out from the middle of the shape.
    const outward = part === 'sides' ? [next[1] - corner[1], corner[0] - next[0]] : [corner[0] - middle[0], corner[1] - middle[1]];
    const reach = NUMBER_GAP / Math.hypot(...outward);
    const [x, y] = [at[0] + outward[0] * reach, at[1] + outward[1] * reach];
    const mark = part === 'sides'
      ? `<line class="ks1-counted-side" x1="${from[0].toFixed(1)}" y1="${from[1].toFixed(1)}" x2="${to[0].toFixed(1)}" y2="${to[1].toFixed(1)}"/>`
      : `<circle class="ks1-counted-corner" cx="${at[0].toFixed(1)}" cy="${at[1].toFixed(1)}" r="7"/>`;
    return `${mark}<text class="ks1-pic-number ks1-counted-number" x="${x.toFixed(1)}" y="${(y + 1).toFixed(1)}" text-anchor="middle" dominant-baseline="central">${i + 1}</text>`;
  }).join('');
  const numbers = corners.map((_, i) => i + 1);
  return { body: flatShape(name, COUNTED.cx, COUNTED.cy) + marks, width: COUNTED.width, height: COUNTED.height, title: part === 'sides' ? 'The sides, numbered' : 'The corners, numbered', desc: `A shape. ${part === 'sides' ? 'The sides are' : 'The corners are'} numbered ${listOf(numbers)}.` };
}

const LETTERS = 'ABCDEF';
const BOX = { width: 330, height: 158, gap: 12, cell: 105, most: 3 };

/** Two boxes, "No corners" and "Has corners", holding the shapes of {shapes:...}; each shape keeps its letter. */
export function sortedShapes(names) {
  names.forEach(known);
  const lettered = names.map((name, i) => ({ name, letter: LETTERS[i] }));
  const boxes = [
    { label: 'No corners', inside: lettered.filter(({ name }) => name === 'circle') },
    { label: 'Has corners', inside: lettered.filter(({ name }) => name !== 'circle') },
  ];
  if (names.length > LETTERS.length || boxes.some(({ inside }) => !inside.length || inside.length > BOX.most)) throw new Error(`sorted: each box needs 1 to ${BOX.most} shapes, got ${names.join(',')}`);
  const body = boxes.map(({ label, inside }, i) => {
    const top = 4 + i * (BOX.height + BOX.gap);
    const shapes = inside.map(({ name, letter }, place) => {
      const cx = 60 + place * BOX.cell;
      return `${flatShape(name, cx, top + 86)}<text class="ks1-shape-letter" x="${cx}" y="${top + 148}" text-anchor="middle">${letter}</text>`;
    }).join('');
    return `<rect class="ks1-sort-box" x="4" y="${top}" width="${BOX.width - 8}" height="${BOX.height}" rx="10"/><text class="ks1-pic-number" x="18" y="${top + 28}">${label}</text>${shapes}`;
  }).join('');
  return { body, width: BOX.width, height: 2 * BOX.height + BOX.gap + 8, title: 'Shapes sorted into 2 boxes', desc: `Two boxes. ${boxes.map(({ label, inside }) => `${label}: ${listOf(inside.map(({ letter }) => letter))}.`).join(' ')}` };
}
