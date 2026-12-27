// Pictures for Linear algebra (src/pages/university/linear-algebra.html), used on the page as {fig:linear-algebra-...}.
import { TINT, arrow, dot, frame, graph, opts, poly, rect, ring, seg, text } from '../../alevel/term-figures/draw.mjs';

const BLANK = '';

/** A 3 by 3 square of numbers with its top left corner at (x, y). A blank cell is left white. */
function square(x, y, cell, rows, textClass = '') {
  return rows.map((row, rowIndex) => row.map((entry, column) => {
    const left = x + column * cell;
    const top = y + rowIndex * cell;
    return rect(left, top, cell, cell, { rx: 0, fill: entry === BLANK ? 'var(--white)' : TINT })
      + (entry === BLANK ? '' : text(left + cell / 2, top + cell / 2 + 9, String(entry), { cls: textClass }));
  }).join('')).join('');
}

const figure = (svg, caption) => `<figure class="figure-lg">${svg}<figcaption>${caption}</figcaption></figure>`;

const puzzle = () => figure(
  frame('linear-algebra-puzzle', 'A magic square with six cells rubbed out',
    'A 3 by 3 square of cells. The top row starts with 7 and then 18. The cell in the middle of the square is 10. The other six cells are blank.',
    square(140, 20, 80, [[7, 18, BLANK], [BLANK, 10, BLANK], [BLANK, BLANK, BLANK]], 'big'), { height: 280 }),
  'Three numbers are left. The other six are missing.',
);

const FAMOUS = [[2, 7, 6], [9, 5, 1], [4, 3, 8]];
const OTHER = [[1, 8, 3], [6, 4, 2], [5, 0, 7]];
const addSquares = (first, second) => first.map((row, i) => row.map((entry, j) => entry + second[i][j]));

const sum = () => figure(
  frame('linear-algebra-sum', 'Two magic squares added together',
    'Three 3 by 3 squares in a row, with a plus sign and an equals sign between them. The first has rows 2, 7, 6, then 9, 5, 1, then 4, 3, 8. The second has rows 1, 8, 3, then 6, 4, 2, then 5, 0, 7. The third has rows 3, 15, 9, then 15, 9, 3, then 9, 3, 15.',
    square(8, 20, 46, FAMOUS) + text(166, 98, '+', { cls: 'big' }) + square(191, 20, 46, OTHER) + text(350, 98, '=', { cls: 'big' })
    + square(374, 20, 46, addSquares(FAMOUS, OTHER)), { height: 180 }),
  'The lines add up to 15 in the first square, 12 in the second, and 27 in the third.',
);

const BASIS = { O: [[1, 1, 1], [1, 1, 1], [1, 1, 1]], A: [[0, 1, -1], [-1, 0, 1], [1, -1, 0]], B: [[-1, 1, 0], [1, 0, -1], [0, -1, 1]] };

const basisSquares = () => figure(
  frame('linear-algebra-basis', 'Three magic squares called O, A and B',
    'Square O has 1 in every cell. Square A has rows 0, 1, minus 1, then minus 1, 0, 1, then 1, minus 1, 0. Square B has rows minus 1, 1, 0, then 1, 0, minus 1, then 0, minus 1, 1.',
    Object.entries(BASIS).map(([name, rows], index) => {
      const x = 11 + index * 180;
      return text(x + 69, 32, name, { cls: 'big alt' }) + square(x, 48, 46, rows.map((row) => row.map((entry) => String(entry).replace('-', '\u2212'))));
    }).join(''), { height: 205 }),
  'In O every line adds up to 3. In A and in B every line adds up to 0.',
);

/** Keeps a small picture from filling a wide screen, so that its labels stay in step with the text. */
const atMost = (svg, maxWidth) => svg.replace('<svg ', `<svg style="max-width:${maxWidth}px" `);

/** A figure inside a numbered step: it starts at the edge of the list, not after the number, so that it is wide enough on a phone. */
const inStep = (svg, caption) => figure(svg, caption).replace('<figure class="figure-lg">', '<figure class="figure-lg" style="margin:14px 0 14px -38px">');

/** The four lines through the middle cell, as steps from the middle, each in its own line style. */
const LINES_THROUGH_MIDDLE = [
  { step: [1, 0], cls: 'curve' }, { step: [0, 1], cls: 'line' }, { step: [1, 1], cls: 'curve-b' }, { step: [1, -1], cls: 'curve-c' },
];

/** How many of the four lines cover each cell. */
export function coverCounts() {
  const counts = [[0, 0, 0], [0, 0, 0], [0, 0, 0]];
  for (const { step: [across, down] } of LINES_THROUGH_MIDDLE) for (const place of [-1, 0, 1]) counts[1 + place * down][1 + place * across] += 1;
  return counts;
}

const fourLines = () => {
  const cell = 96;
  const [left, top] = [36, 36];
  const centreOf = (index) => (index + 0.5) * cell;
  const reach = 1.42 * cell;
  const lines = LINES_THROUGH_MIDDLE.map(({ step: [across, down], cls }) => seg(left + centreOf(1) - across * reach, top + centreOf(1) - down * reach, left + centreOf(1) + across * reach, top + centreOf(1) + down * reach, cls)).join('');
  const counts = coverCounts().map((row, i) => row.map((count, j) => {
    const [x, y] = [left + centreOf(j), top + centreOf(i)];
    return ring(x, y, count > 1 ? 30 : 21, { fill: count > 1 ? TINT : 'var(--white)' }) + text(x, y + 9, String(count), { cls: count > 1 ? 'big' : '' });
  }).join('')).join('');
  return inStep(
    atMost(frame('linear-algebra-four-lines', 'How many of the four lines cover each cell',
      'A 3 by 3 grid with four lines drawn through the middle cell: the middle row, the middle column and the two diagonals. Each of the eight outer cells is marked 1, because one line covers it. The middle cell is marked 4, because all four lines cover it.',
      square(left, top, cell, [[BLANK, BLANK, BLANK], [BLANK, BLANK, BLANK], [BLANK, BLANK, BLANK]]) + lines + counts, { width: 360, height: 360 }), 400),
    'The middle row, the middle column and the two diagonals. The number in each cell says how many of the four lines cover it.',
  );
};

/** Each cell of the general magic square as [lots of c, lots of a, lots of b]. */
export const GENERAL_SQUARE = [
  [[1, 0, -1], [1, 1, 1], [1, -1, 0]],
  [[1, -1, 1], [1, 0, 0], [1, 1, -1]],
  [[1, 1, 0], [1, -1, -1], [1, 0, 1]],
];

/** [1, -1, 1] as "c - a + b", with a true minus sign. */
const inLetters = (amounts) => amounts.map((amount, index) => (amount === 0 ? '' : `${amount < 0 ? '\u2212' : '+'}${'cab'[index]}`)).join('').replace(/^\+/, '').replace(/([+\u2212])/g, ' $1 ');

/** The stage at which the proof fixes each cell. */
const STAGE_OF_CELL = [[1, 1, 1], [3, 1, 3], [2, 2, 2]];

/** The general square with the cells fixed so far filled in, and the ones this stage fixes tinted. */
const stage = (number, title, description, caption) => () => {
  const [cellWidth, cellHeight, margin] = [122, 66, 6];
  const cells = STAGE_OF_CELL.map((row, i) => row.map((fixedAt, j) => {
    const [x, y] = [margin + j * cellWidth, margin + i * cellHeight];
    const isKnown = fixedAt <= number;
    return rect(x, y, cellWidth, cellHeight, { rx: 0, fill: fixedAt === number ? TINT : 'var(--white)' })
      + (isKnown ? text(x + cellWidth / 2, y + cellHeight / 2 + 9, inLetters(GENERAL_SQUARE[i][j]), { cls: fixedAt === number ? 'alt' : '' }) : '');
  }).join('')).join('');
  return inStep(atMost(frame(`linear-algebra-stage-${number}`, title, description, cells, { width: 3 * cellWidth + 2 * margin, height: 3 * cellHeight + 2 * margin }), 420), caption);
};

const stages = {
  'linear-algebra-stage-1': stage(1, 'The middle cell and the top row are fixed',
    'A 3 by 3 square. The top row is c minus b, then c plus a plus b, then c minus a. The middle cell is c. The other five cells are blank.',
    'You choose the middle and two corners. The top row has to add up to 3c, and that fixes the cell between the corners.'),
  'linear-algebra-stage-2': stage(2, 'The bottom row is fixed',
    'The same square with the bottom row filled in: c plus a, then c minus a minus b, then c plus b. The cells at the left and right of the middle row are still blank.',
    'Each new cell (tinted) is opposite one in the top row, with c between them.'),
  'linear-algebra-stage-3': stage(3, 'The whole square is fixed',
    'The same square with the last two cells filled in. The left of the middle row is c minus a plus b, and the right of the middle row is c plus a minus b.',
    'The last two cells come from the side columns. Three letters now say everything about the square.'),
};

const HALF_WINDOW = 3;
/** The map drawn on the page. It is not one of the options of the question that follows it. */
export const EXAMPLE_MAP = ([x, y]) => [2 * x - y, x + y];
const STAY_PUT = ([x, y]) => [x, y];

/** The plane after `map`: the square grid, the unit square and the arrows (1, 0) and (0, 1), each drawn where the map sends it. */
function planeAfter(map, { id, title, description, heading, arrowLabels }) {
  const picture = graph({ width: 340, height: 376, left: 14, right: 14, top: 50, bottom: 14, xmin: -HALF_WINDOW, xmax: HALF_WINDOW, ymin: -HALF_WINDOW, ymax: HALF_WINDOW, grid: false, ticks: false, axes: false });
  const inPixels = (point) => { const [x, y] = map(point); return [picture.X(x), picture.Y(y)]; };
  const far = 12;
  for (let k = -far; k <= far; k += 1) {
    picture.line(...map([k, -far]), ...map([k, far]), { cls: 'uni-grid' }).line(...map([-far, k]), ...map([far, k]), { cls: 'uni-grid' });
  }
  const origin = inPixels([0, 0]);
  picture.raw(poly([[0, 0], [1, 0], [1, 1], [0, 1]].map(inPixels), { cls: 'box', fill: TINT }));
  picture.raw(arrow(...origin, ...inPixels([1, 0]), { colour: 'strand', width: 5 }) + arrow(...origin, ...inPixels([0, 1]), { colour: 'ink', width: 5, dash: '9 8' }) + dot(...origin, 7));
  for (const { of, dx, dy, anchor } of arrowLabels) {
    const [x, y] = map(of);
    picture.text(x, y, `(${x}, ${y})`, { dx, dy, anchor });
  }
  picture.note(170, 32, heading, { anchor: 'middle' });
  return picture.svg(opts(id, title, description)).replaceAll('class="uni-grid"', 'style="stroke:var(--ink-soft);stroke-width:1.4"');
}

const linearMap = () => {
  const before = planeAfter(STAY_PUT, { id: 'linear-algebra-map-before', heading: 'before', title: 'The plane before the map',
    description: 'A square grid. The arrow (1, 0) points right and the arrow (0, 1) points up. The square between them is shaded.',
    arrowLabels: [{ of: [1, 0], dx: 8, dy: 26, anchor: 'start' }, { of: [0, 1], dx: -8, dy: -10, anchor: 'middle' }] });
  const after = planeAfter(EXAMPLE_MAP, { id: 'linear-algebra-map-after', heading: 'after', title: 'The plane after the map',
    description: 'The grid is now made of slanting parallelograms, all the same size. The arrow (1, 0) has moved to (2, 1), and the arrow (0, 1) has moved to (minus 1, 1). The shaded square has become the parallelogram between them. The origin has not moved.',
    arrowLabels: [{ of: [1, 0], dx: 0, dy: 34, anchor: 'middle' }, { of: [0, 1], dx: -26, dy: 6, anchor: 'end' }] });
  // This part of the page has the tint as its background, so the planes get the paper colour: the shaded square has to show.
  const sideBySide = `<div style="display:flex;flex-wrap:wrap;gap:16px;justify-content:center">${[before, after].map((svg) => svg.replace('<svg ', '<svg style="flex:1 1 250px;max-width:350px;margin:0;background:var(--paper);border-radius:12px" ')).join('')}</div>`;
  return figure(sideBySide, 'What a linear map does to the whole plane at once. This one sends (1, 0) to (2, 1), and (0, 1) to ({m:-1}, 1). Straight lines stay straight, and evenly spaced lines stay evenly spaced.');
};

/** An arrow from one point of a plane picture to another. */
const arrowBetween = (picture, [x1, y1], [x2, y2], look) => picture.raw(arrow(picture.X(x1), picture.Y(y1), picture.X(x2), picture.Y(y2), look));
const ORIGIN = [0, 0];

const oneLineOnly = () => {
  const picture = graph({ width: 340, height: 416, left: 30, right: 44, top: 44, bottom: 24, xmin: -0.9, xmax: 3, ymin: -0.9, ymax: 4.3, ticks: false });
  picture.straight(2, 0, { cls: 'guide' });
  arrowBetween(picture, ORIGIN, [2, 4], { colour: 'ink', width: 4 });
  arrowBetween(picture, ORIGIN, [1, 2], { colour: 'strand', width: 9 });
  picture.point(1, 0).text(1, 0, '(1, 0)', { dx: 12, dy: 34 });
  picture.text(1, 2, '(1, 2)', { anchor: 'start', dx: 14, dy: 14 }).text(2, 4, '(2, 4)', { anchor: 'start', dx: 14, dy: 14 });
  return inStep(atMost(picture.svg(opts('linear-algebra-one-line', 'Two arrows along one line',
    'The arrows (1, 2) and (2, 4) start at the origin and lie along the same dashed line. The point (1, 0) is marked, and it is not on that line.')), 340),
  'Both arrows start at the origin. Every mixture of them ends somewhere on the dashed line. The dot is not on it.');
};

const twoRoutes = () => {
  const picture = graph({ width: 340, height: 330, left: 34, right: 44, top: 44, bottom: 24, xmin: -0.35, xmax: 1.6, ymin: -0.35, ymax: 1.6, ticks: false, grid: false });
  arrowBetween(picture, ORIGIN, [0, 1], { colour: 'ink', width: 5 });
  arrowBetween(picture, ORIGIN, [1, 0], { colour: 'ink', width: 5 });
  arrowBetween(picture, [1, 0], [1, 1], { colour: 'ink', width: 5, dash: '9 8' });
  arrowBetween(picture, ORIGIN, [1, 1], { colour: 'strand', width: 5 });
  picture.text(1, 0, '(1, 0)', { dy: 34 }).text(0, 1, '(0, 1)', { anchor: 'start', dx: 10, dy: -12 }).text(1, 1, '(1, 1)', { anchor: 'start', dx: 4, dy: -14 });
  return inStep(atMost(picture.svg(opts('linear-algebra-two-routes', 'Two ways to make one arrow',
    'The arrows (1, 0), (0, 1) and (1, 1) start at the origin. A dashed copy of the arrow (0, 1) is drawn from the tip of (1, 0), and it ends at the tip of (1, 1).')), 340),
  'Two ways to reach (1, 1): straight there, or along (1, 0) and then up a copy of (0, 1), drawn dashed.');
};

/** The map of the Fibonacci question, and the arrows it makes from (0, 1), one after another. */
export const FIBONACCI_MAP = ([x, y]) => [y, x + y];
export const arrowsFrom = (start, count) => (count === 1 ? [start] : [start, ...arrowsFrom(FIBONACCI_MAP(start), count - 1)]);
export const STRETCHED_DIRECTION = (1 + Math.sqrt(5)) / 2;

const closingIn = () => {
  const picture = graph({ width: 410, height: 540, left: 24, right: 44, top: 60, bottom: 18, xmin: -0.95, xmax: 3.55, ymin: -0.3, ymax: 5.75, ticks: false });
  picture.line(0, 0, 3.55, 3.55 * STRETCHED_DIRECTION, { cls: 'curve-c' });
  const labelPlaces = [{ dx: -12, dy: 8, anchor: 'end' }, { dx: 10, dy: 12, anchor: 'start' }, { dx: -10, dy: -8, anchor: 'end' }, { dx: 12, dy: 14, anchor: 'start' }, { dx: -14, dy: 6, anchor: 'end' }];
  const arrows = arrowsFrom([0, 1], labelPlaces.length);
  arrows.forEach((tip, index) => arrowBetween(picture, ORIGIN, tip, { colour: index % 2 ? 'strand' : 'ink', width: 3.5 }));
  arrows.forEach(([x, y], index) => picture.text(x, y, `(${x}, ${y})`, labelPlaces[index]));
  picture.note(402, 30, 'only stretched', { anchor: 'end', cls: 'tangent-t' });
  return figure(atMost(picture.svg(opts('linear-algebra-closing-in', 'The arrows swing towards one direction',
    'Five arrows from the origin: (0, 1), (1, 1), (1, 2), (2, 3) and (3, 5). They fall on one side and then the other of a dotted line through the origin, each one closer to its direction than the last. The dotted line is labelled only stretched.')), 420).replace('max-width:420px', 'max-width:420px;background:var(--paper);border-radius:12px'),
  'The Fibonacci arrows, one after another. They swing from side to side and close in on one direction (dotted). An arrow along that line is only stretched.');
};

export const FIGURES = {
  'linear-algebra-one-line': oneLineOnly, 'linear-algebra-two-routes': twoRoutes, 'linear-algebra-closing-in': closingIn,
  'linear-algebra-puzzle': puzzle, 'linear-algebra-sum': sum, 'linear-algebra-basis': basisSquares,
  'linear-algebra-four-lines': fourLines, ...stages, 'linear-algebra-map': linearMap,
};
