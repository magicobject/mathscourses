// Figures for the Centre of mass of laminas topic page (src/pages/courses/further-mechanics/centre-of-mass-laminas.html).
// Each is drawn by lamina() (src/book/fmech/figure-lib.mjs), or for the sector and the fold by a function in this file,
// from the numbers it shows, so a picture cannot disagree with
// the working on the page. A centre of mass G is marked only on a figure that belongs to a worked example; a figure on
// a question carries the given shape and never G. A filled shape is a lamina; an outline is a wire framework, or, drawn
// inside a lamina, the place a piece has been cut out.
import { lamina } from '../figure-lib.mjs';
import { angleArc, cross, curveThrough, dimension, dot, fmt, guideLine, pointAlong, polygonOf, sketch, solidLine, toRadians, words } from '../figure-parts.mjs';

/** A fraction as a stacked label: `[x, y]` is the middle of its bar. */
function stackedFraction([x, y], numerator, denominator, width) {
  return `<g data-fraction="${numerator} over ${denominator}">${words([x, y - 12], numerator, { small: true })}${solidLine([x - width / 2, y], [x + width / 2, y], 'tick')}${words([x, y + 30], denominator, { small: true })}</g>`;
}
const arcPoints = (centre, radius, from, to, count = 48) => Array.from({ length: count + 1 }, (_, i) => pointAlong(centre, radius, from + ((to - from) * i) / count));

/** The distance of a sector's centre of mass from the centre, as a multiple of its radius (the booklet result; alpha in radians). */
export const sectorCentre = (alpha) => (2 * Math.sin(alpha)) / (3 * alpha);
const DRAWN_ALPHA = 40; // degrees: the half angle the general sector is drawn at, not one of the page's examples

function sectorFigure(meta) {
  const radius = 300;
  const centre = [290, 380];
  const alpha = toRadians(DRAWN_ALPHA);
  const [left, right] = [90 + DRAWN_ALPHA, 90 - DRAWN_ALPHA];
  const centreOfMass = [centre[0], centre[1] - sectorCentre(alpha) * radius];
  return sketch('sector', meta, 720, 440, [
    polygonOf([centre, ...arcPoints(centre, radius, right, left)], 'wedge'),
    guideLine(centre, [centre[0], centre[1] - radius - 34]),
    angleArc(centre, 76, right, 90, '\u03b1', { labelRadius: 108 }),
    angleArc(centre, 76, 90, left, '\u03b1', { labelRadius: 108 }),
    words([pointAlong(centre, radius / 2, left)[0] - 18, pointAlong(centre, radius / 2, left)[1] + 14], 'r', { anchor: 'end' }),
    cross(centreOfMass, 'G'),
    words([centreOfMass[0] - 20, centreOfMass[1] + 8], 'G', { anchor: 'end' }),
    guideLine([centre[0] + 18, centreOfMass[1]], [534, centreOfMass[1]]),
    guideLine([centre[0] + 12, centre[1]], [534, centre[1]]),
    solidLine([526, centreOfMass[1]], [526, centre[1]]), solidLine([518, centreOfMass[1]], [534, centreOfMass[1]], 'tick'), solidLine([518, centre[1]], [534, centre[1]], 'tick'),
    stackedFraction([616, (centreOfMass[1] + centre[1]) / 2], '2r sin \u03b1', '3\u03b1', 124),
    dot(centre, 6),
    words([centre[0], centre[1] + 38], 'centre of the circle', { small: true }),
  ], `data-half-angle="${DRAWN_ALPHA}" data-centre-ratio="${fmt(sectorCentre(alpha))}"`);
}

function semicircleFigure(meta) {
  const radius = 220;
  const middle = [270, 290];
  const centreOfMass = [middle[0], middle[1] - sectorCentre(Math.PI / 2) * radius];
  return sketch('sector', meta, 720, 380, [
    polygonOf(arcPoints(middle, radius, 0, 180), 'wedge'),
    guideLine(middle, [middle[0], middle[1] - radius - 34]),
    dimension(middle, [middle[0] + radius, middle[1]], -34, 'r', [0, 34, 'middle']),
    cross(centreOfMass, 'G'),
    words([centreOfMass[0] - 20, centreOfMass[1] + 8], 'G', { anchor: 'end' }),
    guideLine([middle[0] + 18, centreOfMass[1]], [548, centreOfMass[1]]),
    guideLine([middle[0] + radius + 6, middle[1]], [548, middle[1]]),
    solidLine([540, centreOfMass[1]], [540, middle[1]]), solidLine([532, centreOfMass[1]], [548, centreOfMass[1]], 'tick'), solidLine([532, middle[1]], [548, middle[1]], 'tick'),
    stackedFraction([594, (centreOfMass[1] + middle[1]) / 2], '4r', '3\u03c0', 60),
    dot(middle, 6),
  ], `data-half-angle="90" data-centre-ratio="${fmt(sectorCentre(Math.PI / 2))}"`);
}

/** Lesson 5's folded lamina: 12 m by 6 m, the part from x = 9 to x = 12 folded over along x = 9. */
export const FOLD = Object.freeze({ width: 12, height: 6, foldAt: 9 });
const FLAP_WIDTH = FOLD.width - FOLD.foldAt;
export const FOLDED_CENTRES = Object.freeze({ single: FOLD.foldAt / 2, flapBefore: FOLD.foldAt + FLAP_WIDTH / 2, flapAfter: FOLD.foldAt - FLAP_WIDTH / 2 });
export const FOLDED_G = (FOLD.foldAt * FOLDED_CENTRES.single + FLAP_WIDTH * FOLDED_CENTRES.flapAfter) / FOLD.width;

/** The lamina before (`isFolded` false) or after folding, above a scale of x in metres. */
function foldFigure(meta, { isFolded }) {
  const unit = 46;
  const [left, topY] = [70, 84];
  const at = (x, y) => [left + x * unit, topY + (FOLD.height - y) * unit];
  const rectangle = (from, to) => [at(from, 0), at(to, 0), at(to, FOLD.height), at(from, FOLD.height)];
  const middleY = FOLD.height / 2;
  const centreMark = (x, name, labelBelow = false) => [cross(at(x, middleY), name).replace('<path ', `<path data-x="${x}" `), words([at(x, middleY)[0], at(x, middleY)[1] + (labelBelow ? 44 : -24)], name)];
  const axisY = at(0, 0)[1] + 34;
  const ticks = [0, 3, 6, 9, 12].map((x) => [solidLine([at(x, 0)[0], axisY - 7], [at(x, 0)[0], axisY + 7], 'tick'), words([at(x, 0)[0], axisY + 36], String(x), { small: true })]);
  const doubleFrom = FOLD.foldAt - FLAP_WIDTH;
  const patternId = `${meta.id}-double`;
  const defs = `<pattern id="${patternId}" class="energy-hatch" patternUnits="userSpaceOnUse" width="16" height="16" patternTransform="rotate(45)"><line x1="0" y1="0" x2="0" y2="16"/><line x1="0" y1="8" x2="16" y2="8"/></pattern>`;
  const foldLine = guideLine(at(FOLD.foldAt, FOLD.height + 0.8), at(FOLD.foldAt, -0.5));
  const body = isFolded
    ? [polygonOf(rectangle(0, FOLD.foldAt), 'wedge'),
      `<g data-layers="2" data-from="${doubleFrom}" data-to="${FOLD.foldAt}">${polygonOf(rectangle(doubleFrom, FOLD.foldAt), 'energy-bar').replace('<polygon ', `<polygon fill="url(#${patternId})" `)}</g>`,
      guideLine(at(FOLD.foldAt, FOLD.height), at(FOLD.width, FOLD.height)), guideLine(at(FOLD.width, FOLD.height), at(FOLD.width, 0)), guideLine(at(FOLD.width, 0), at(FOLD.foldAt, 0)),
      words([at(FOLD.foldAt - FLAP_WIDTH / 2, 0)[0], topY - 18], 'two layers', { small: true }),
      centreMark(FOLDED_CENTRES.single, '1'), `<circle class="box" cx="${fmt(at(FOLDED_CENTRES.flapAfter, middleY)[0])}" cy="${fmt(at(FOLDED_CENTRES.flapAfter, middleY)[1])}" r="18"/>`, centreMark(FOLDED_CENTRES.flapAfter, '2'), centreMark(FOLDED_G, 'G', true)]
    : [polygonOf(rectangle(0, FOLD.foldAt), 'wedge'), polygonOf(rectangle(FOLD.foldAt, FOLD.width), 'body-block'), foldLine,
      words([at(FOLD.foldAt, 0)[0], topY - 44], 'fold line', { small: true }),
      centreMark(FOLDED_CENTRES.single, '1'), centreMark(FOLDED_CENTRES.flapBefore, '2')];
  return sketch('fold', meta, 720, axisY + 56, [
    body, solidLine([at(0, 0)[0], axisY], [at(FOLD.width, 0)[0], axisY]), ticks, words([at(FOLD.width, 0)[0] + 16, axisY + 8], 'x (m)', { anchor: 'start', small: true }),
  ], `data-folded="${isFolded}"`, isFolded ? defs : '');
}

/** Lesson 1's three shapes with their lines of symmetry: G where two lines cross, or somewhere on the only line. */
function symmetryFigure(meta) {
  const base = 220;
  const [width, height] = [200, 130];
  const [left, triangleX, semicircleX, radius, triangleHeight] = [36, 356, 584, 100, 170];
  const rectangleCentre = [left + width / 2, base - height / 2];
  const named = (at, labelBy) => [cross(at, 'G'), words([at[0] + labelBy[0], at[1] + labelBy[1]], 'G', { anchor: 'start' })];
  return sketch('symmetryLines', meta, 720, 300, [
    polygonOf([[left, base], [left + width, base], [left + width, base - height], [left, base - height]], 'wedge'),
    guideLine([rectangleCentre[0], base + 24], [rectangleCentre[0], base - height - 24]), guideLine([left - 24, rectangleCentre[1]], [left + width + 24, rectangleCentre[1]]),
    named(rectangleCentre, [16, -16]),
    polygonOf([[triangleX - 74, base], [triangleX + 74, base], [triangleX, base - triangleHeight]], 'wedge'),
    guideLine([triangleX, base + 24], [triangleX, base - triangleHeight - 24]), named([triangleX, base - triangleHeight / 3], [14, 8]),
    polygonOf(arcPoints([semicircleX, base], radius, 0, 180), 'wedge'),
    guideLine([semicircleX, base + 24], [semicircleX, base - radius - 24]), named([semicircleX, base - sectorCentre(Math.PI / 2) * radius], [16, 8]),
    words([rectangleCentre[0], base + 60], 'two lines'), words([triangleX, base + 60], 'one line'), words([semicircleX, base + 60], 'one line'),
  ]);
}

/** Lesson 4's worked example, in metres: a rectangle with a semicircle on its top side. */
export const SEMICIRCLE_ON_RECTANGLE = Object.freeze({ width: 6, height: 4, radius: 3 });
export function centreOfSemicircleOnRectangle() {
  const { width, height, radius } = SEMICIRCLE_ON_RECTANGLE;
  const [rectangleArea, semicircleArea] = [width * height, (Math.PI * radius ** 2) / 2];
  const semicircleCentre = height + sectorCentre(Math.PI / 2) * radius;
  return { semicircleCentre, total: (rectangleArea * (height / 2) + semicircleArea * semicircleCentre) / (rectangleArea + semicircleArea) };
}

function semicircleOnRectangleFigure(meta) {
  const { width, height, radius } = SEMICIRCLE_ON_RECTANGLE;
  const [unit, originX, originY] = [48, 180, 400];
  const at = (x, y) => [originX + x * unit, originY - y * unit];
  const middle = at(width / 2, height);
  const { semicircleCentre, total } = centreOfSemicircleOnRectangle();
  const [one, two, whole] = [height / 2, semicircleCentre, total].map((y) => at(width / 2, y));
  const right = at(width, 0)[0] + 44;
  const named = ([x, y], name) => [cross([x, y], name), words([x - 18, y + 9], name, { anchor: 'end' })];
  return sketch('compositeLamina', meta, 720, 480, [
    polygonOf([at(0, 0), at(width, 0), at(width, height), at(0, height)], 'wedge', 'data-piece="1"'), polygonOf(arcPoints(middle, radius * unit, 0, 180), 'wedge', 'data-piece="2"'),
    guideLine(at(width / 2, 0), at(width / 2, height + radius + 0.4)), named(one, '1'), named(two, '2'), named(whole, 'G'),
    dimension(at(0, 0), at(width, 0), -34, `${width} m`, [0, 32, 'middle']), dimension(at(0, 0), at(0, height), 34, `${height} m`, [-14, 8, 'end']),
    guideLine([two[0] + 16, two[1]], [right + 8, two[1]]), dimension([right, two[1]], [right, middle[1]], 0, '', [0, 0, 'start'], { guides: false }), guideLine(at(width, height), [right + 8, middle[1]]),
    stackedFraction([right + 50, (two[1] + middle[1]) / 2], '4r', '3\u03c0', 56),
  ], `data-centres="${[height / 2, semicircleCentre, total].map(fmt).join(',')}"`);
}

/** Lesson 5's square with a circular hole, in metres, and where the centre of mass of what is left lies along y = 5. */
export const SQUARE_WITH_HOLE = Object.freeze({ side: 10, holeAt: 7, holeRadius: 2 });
export const SQUARE_WITH_HOLE_G = (100 * 5 - 4 * Math.PI * 7) / (100 - 4 * Math.PI);

/** The part of the square drawn again on the right, in metres: the dashed box and the enlarged view both come from it. */
export const ENLARGED_REGION = Object.freeze({ left: 4.15, right: 5.55, bottom: 4.4, top: 5.6 });

/** The square and its hole on the left; on the right the middle of the square enlarged, because G moves only 0.29 m. */
function squareWithHoleFigure(meta) {
  const { side, holeAt, holeRadius } = SQUARE_WITH_HOLE;
  const region = ENLARGED_REGION;
  const [metre, enlargedMetre] = [34, 160];
  const [left, bottom] = [60, 372];
  const at = (x, y) => [left + x * metre, bottom - y * metre];
  const enlargedAt = (x, y) => [470 + (x - region.left) * enlargedMetre, 298 - (y - region.bottom) * enlargedMetre];
  const outlineOfRegion = (place) => [place(region.left, region.top), place(region.right, region.top), place(region.right, region.bottom), place(region.left, region.bottom)];
  const [corner, opposite, hole, centre] = [at(0, 0), at(side, side), at(holeAt, side / 2), at(side / 2, side / 2)];
  const holeSize = holeRadius * metre;
  const holeEdge = Array.from({ length: 25 }, (_, step) => {
    const y = region.top + ((region.bottom - region.top) * step) / 24;
    return enlargedAt(holeAt - Math.sqrt(holeRadius ** 2 - (y - side / 2) ** 2), y);
  });
  const [viewTopLeft, , , viewBottomLeft] = outlineOfRegion(enlargedAt);
  const [centreEnlarged, massCentre] = [enlargedAt(side / 2, side / 2), enlargedAt(SQUARE_WITH_HOLE_G, side / 2)];
  return sketch('squareWithHole', meta, 720, 430, [
    `<path class="wedge" fill-rule="evenodd" data-hole="${holeAt},${side / 2}" data-hole-radius="${holeRadius}" d="M ${corner[0]} ${corner[1]} H ${opposite[0]} V ${opposite[1]} H ${corner[0]} Z M ${fmt(hole[0] - holeSize)} ${hole[1]} a ${holeSize} ${holeSize} 0 1 0 ${2 * holeSize} 0 a ${holeSize} ${holeSize} 0 1 0 ${-2 * holeSize} 0 Z"/>`,
    guideLine(at(0, side / 2), at(side, side / 2)),
    dot(hole, 6), words([hole[0], hole[1] - 18], 'H'),
    dot(centre, 6), words([centre[0] - 26, centre[1] - 36], 'C', { anchor: 'end' }),
    polygonOf(outlineOfRegion(at), 'guide', 'data-view="box"'),
    ['0', '5', '7', '10'].map((metres) => words([at(Number(metres), 0)[0], bottom + 34], metres, { small: true })),
    solidLine([hole[0], bottom - 8], [hole[0], bottom + 8], 'tick'), solidLine([centre[0], bottom - 8], [centre[0], bottom + 8], 'tick'),
    polygonOf([viewTopLeft, ...holeEdge, viewBottomLeft], 'wedge', 'style="stroke:none"'), curveThrough(holeEdge, 'line'),
    polygonOf(outlineOfRegion(enlargedAt), 'guide', 'data-view="enlarged"'),
    words([(viewTopLeft[0] + enlargedAt(region.right, 0)[0]) / 2, viewTopLeft[1] - 18], 'the box, enlarged', { small: true }),
    guideLine(enlargedAt(region.left, side / 2), enlargedAt(region.right, side / 2)),
    words([centreEnlarged[0] + 26, centreEnlarged[1] + 54], 'hole', { anchor: 'start', small: true }),
    dot(centreEnlarged, 8), words([centreEnlarged[0] + 16, centreEnlarged[1] - 22], 'C', { anchor: 'start' }),
    cross(massCentre, 'G'), words([massCentre[0] - 4, massCentre[1] - 26], 'G'),
  ], `data-g="${fmt(SQUARE_WITH_HOLE_G)}"`);
}

export const FIGURES = {
  // ---- lesson 2: triangles ----
  'centre-of-mass-laminas-triangle': () => lamina({
    id: 'centre-of-mass-laminas-triangle',
    title: 'A right-angled triangular lamina with its centre of mass marked',
    desc: 'A triangle with vertices at (0, 0), (9, 0) and (0, 6), the right angle at the origin. Its three medians are drawn as dashed lines, each from a vertex to the midpoint of the opposite side. They cross at the centre of mass G, marked at (3, 2), one third of the way up from the base and one third of the way across from the vertical side.',
    axes: { xmin: -1, xmax: 9, ymin: -1, ymax: 7, xLabel: 'x (m)', yLabel: 'y (m)' },
    shapes: [{ kind: 'triangle', points: [[0, 0], [9, 0], [0, 6]], style: 'lamina' }],
    lines: [[[0, 0], [4.5, 3]], [[9, 0], [0, 3]], [[0, 6], [4.5, 0]]],
    marks: [{ at: [3, 2], label: 'G', side: 'right' }],
  }),

  // ---- lesson 3: sectors and semicircles ----
  'centre-of-mass-laminas-sector': () => sectorFigure({
    id: 'centre-of-mass-laminas-sector',
    title: 'A sector with its line of symmetry and its centre of mass',
    desc: 'A sector of a circle of radius r, the shape of a slice of pizza, with the centre of the circle at the bottom. The dashed line of symmetry runs up from the centre of the circle and cuts the angle there into two equal angles, each marked alpha. The centre of mass G is on that line. A dimension line shows its distance from the centre of the circle: 2 r sin alpha over 3 alpha, with alpha in radians.',
  }),
  'centre-of-mass-laminas-semicircle': () => semicircleFigure({
    id: 'centre-of-mass-laminas-semicircle',
    title: 'A semicircle with its line of symmetry and its centre of mass',
    desc: 'A semicircle of radius r standing on its diameter. The dashed line of symmetry runs straight up from the middle of the diameter. The centre of mass G is on that line, a little less than half the way from the diameter to the arc. A dimension line shows its distance from the diameter: 4 r over 3 pi.',
  }),

  // ---- lesson 5: a fold ----
  'centre-of-mass-laminas-fold-before': () => foldFigure({
    id: 'centre-of-mass-laminas-fold-before',
    title: 'The rectangular lamina before folding, with the fold line dashed',
    desc: 'A rectangle 12 metres wide and 6 metres high above a scale of x from 0 to 12 metres. A dashed fold line stands at x = 9. The part to its left is one shade and the flap to its right, from 9 to 12, is another. Crosses mark the centre of each part: 1 for the part that stays, at x = 4.5, and 2 for the flap, at x = 10.5.',
  }, { isFolded: false }),
  'centre-of-mass-laminas-fold-after': () => foldFigure({
    id: 'centre-of-mass-laminas-fold-after',
    title: 'The lamina after folding, with the double layer hatched and the centre of mass marked',
    desc: 'The lamina now runs from x = 0 to x = 9 metres. The strip from 6 to 9 is hatched and labelled two layers, because the flap lies on top of it. Dashed lines show where the flap was. The centre of the part that stayed, marked 1, is still at x = 4.5. The centre of the folded flap, marked 2, is now at x = 7.5. The centre of mass of the whole, G, is between them, at x = 5.25.',
  }, { isFolded: true }),

  // ---- lesson 4: built-up shapes ----
  'centre-of-mass-laminas-l-shape': () => lamina({
    id: 'centre-of-mass-laminas-l-shape',
    title: 'An L-shaped lamina made of two rectangles, with the centre of each piece and of the whole marked',
    desc: 'An L-shape on axes from minus 1 to 9 metres across and minus 1 to 7 metres up. A horizontal rectangle runs from (0, 0) to (8, 2) and a vertical rectangle from (0, 2) to (2, 6). The centre of the horizontal rectangle, marked 1, is at (4, 1). The centre of the vertical rectangle, marked 2, is at (1, 4). The centre of mass of the whole L, marked G, is at (3, 2).',
    axes: { xmin: -1, xmax: 9, ymin: -1, ymax: 7, xLabel: 'x (m)', yLabel: 'y (m)' },
    shapes: [
      { kind: 'rectangle', from: [0, 0], to: [8, 2], style: 'lamina' },
      { kind: 'rectangle', from: [0, 2], to: [2, 6], style: 'lamina' },
    ],
    marks: [{ at: [4, 1], label: '1', side: 'below' }, { at: [1, 4], label: '2', side: 'right' }, { at: [3, 2], label: 'G', side: 'above' }],
  }),
  'centre-of-mass-laminas-rectangle-triangle': () => lamina({
    id: 'centre-of-mass-laminas-rectangle-triangle',
    title: 'A rectangle with a triangle above it, with the centre of each piece and of the whole marked',
    desc: 'Axes from 0 to 7 metres across and 0 to 10 metres up. A rectangle from (0, 0) to (6, 3) with a triangle above it, with vertices at (0, 3), (6, 3) and (3, 9). The centre of the rectangle, marked 1, is at (3, 1.5). The centre of the triangle, marked 2, is at (3, 5). The centre of mass of the whole shape, marked G, is at (3, 3.25).',
    axes: { xmin: 0, xmax: 7, ymin: 0, ymax: 10, xLabel: 'x (m)', yLabel: 'y (m)' },
    shapes: [
      { kind: 'rectangle', from: [0, 0], to: [6, 3], style: 'lamina' },
      { kind: 'triangle', points: [[0, 3], [6, 3], [3, 9]], style: 'lamina' },
    ],
    marks: [{ at: [3, 1.5], label: '1', side: 'left' }, { at: [3, 5], label: '2', side: 'left' }, { at: [3.6, 3.25], label: 'G', side: 'right' }],
  }),
  'centre-of-mass-laminas-q-l': () => lamina({
    id: 'centre-of-mass-laminas-q-l',
    title: 'An L-shaped lamina made of two rectangles',
    desc: 'An L-shape on axes from minus 1 to 7 metres across and minus 1 to 6 metres up. A wide rectangle runs from (0, 0) to (6, 3). A second rectangle sits on its right-hand part, from (3, 3) to (6, 5). No centre of mass is marked.',
    axes: { xmin: -1, xmax: 7, ymin: -1, ymax: 6, xLabel: 'x (m)', yLabel: 'y (m)' },
    shapes: [
      { kind: 'rectangle', from: [0, 0], to: [6, 3], style: 'lamina' },
      { kind: 'rectangle', from: [3, 3], to: [6, 5], style: 'lamina' },
    ],
  }),

  // ---- lesson 5: a piece cut out ----
  'centre-of-mass-laminas-notch': () => lamina({
    id: 'centre-of-mass-laminas-notch',
    title: 'A rectangle with a square cut from one corner, with the centre of mass of what is left marked',
    desc: 'A rectangle from (0, 0) to (8, 6) with a square from (4, 0) to (8, 4) cut out of its bottom right corner, shown as an outline. The lamina that is left is filled. Its centre of mass G is marked at (3, 3.5).',
    axes: { xmin: -1, xmax: 9, ymin: -1, ymax: 7, xLabel: 'x (m)', yLabel: 'y (m)' },
    shapes: [
      { kind: 'rectangle', from: [0, 0], to: [4, 6], style: 'lamina' },
      { kind: 'rectangle', from: [4, 4], to: [8, 6], style: 'lamina' },
      { kind: 'rectangle', from: [4, 0], to: [8, 4], style: 'frame' },
    ],
    marks: [{ at: [3, 3.5], label: 'G', side: 'left' }],
  }),

  // ---- lesson 6: frameworks ----
  'centre-of-mass-laminas-wire': () => lamina({
    id: 'centre-of-mass-laminas-wire',
    title: 'A wire bent into a right-angled triangle, with its centre of mass marked',
    desc: 'An outline triangle of wire with vertices at (0, 0), (4, 0) and (0, 3). Its three sides have lengths 4, 3 and 5 metres. The centre of mass G of the wire is marked at (1.5, 1), which is not at the centre of the triangular lamina with the same corners.',
    axes: { xmin: -1, xmax: 5, ymin: -1, ymax: 4, xLabel: 'x (m)', yLabel: 'y (m)' },
    shapes: [{ kind: 'triangle', points: [[0, 0], [4, 0], [0, 3]], style: 'frame' }],
    marks: [{ at: [1.5, 1], label: 'G', side: 'right' }],
  }),

  // ---- lesson 1: lines of symmetry ----
  'centre-of-mass-laminas-symmetry': () => symmetryFigure({
    id: 'centre-of-mass-laminas-symmetry',
    title: 'A rectangle, an isosceles triangle and a semicircle with their lines of symmetry dashed and the centre of mass on them',
    desc: 'Three laminas in a row. The rectangle has two dashed lines of symmetry, one across and one up, and G is marked where they cross. The isosceles triangle has one dashed line of symmetry, from the middle of its base to its top vertex, and G is marked on it, nearer to the base. The semicircle, with its diameter at the bottom, has one dashed line of symmetry, up from the middle of the diameter, and G is marked on it, nearer to the diameter.',
  }),

  // ---- lesson 4: a semicircle on a rectangle ----
  'centre-of-mass-laminas-semicircle-rectangle': () => semicircleOnRectangleFigure({
    id: 'centre-of-mass-laminas-semicircle-rectangle',
    title: 'A rectangle with a semicircle on its top side, with the centre of each piece and the centre of mass of the whole',
    desc: 'A rectangle 6 metres wide and 4 metres high with a semicircle on it, the top side of the rectangle being the diameter. A dashed line of symmetry runs up the middle. On it are three crosses: 1, the centre of the rectangle, half way up it; 2, the centre of the semicircle, a distance 4 r over 3 pi above its diameter; and G, the centre of mass of the whole, between them and a little below the diameter.',
  }),

  // ---- lesson 5: a hole moves the centre of mass away from it ----
  'centre-of-mass-laminas-round-hole': () => squareWithHoleFigure({
    id: 'centre-of-mass-laminas-round-hole',
    title: 'A square lamina with a circular hole on the right, and its centre of mass a little to the left of the middle',
    desc: 'A square with its left side at 0 and its right side at 10. A circular hole of radius 2 has its centre H at 7 across, on the dashed line halfway up. C, the centre of the whole square, is at 5 across on the same line, just where the edge of the hole crosses it. A dashed box round C is drawn again beside the square, enlarged: the centre of mass G of what is left is on the dashed line, a little to the left of C, on the side away from the hole.',
  }),
};
