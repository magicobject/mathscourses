// Figures for the Rigid bodies in equilibrium topic page (src/pages/courses/further-mechanics/rigid-body-equilibrium.html).
// Every figure here is drawn in this file, from the same classes as A-level Mechanics' moments figures (beam-bar,
// force-arrow, ground, ladder-rail, angle-mark, guide, axis, tick; styled by public/css/book-mech.css, which every Further
// Mechanics page loads), because a ladder or a hinged rod needs things the course library does not offer: forces at the
// ends of a tilted rod, a wall and the ground, and the perpendicular distances drawn as dashed dimension lines.
//  - A ladder is A B, with A on the ground and B against the wall. A rod is A B, with A at the wall (a hinge or a pivot).
//  - The ground's push is R and its friction F; the wall's push is R_w and its friction F_w; a string's tension is T; the
//    two parts of a hinge's force are X (away from the wall) and Y (up). A weight is drawn as its size in newtons.
//  - An unknown force is drawn at a neutral length; a figure on a worked example may show the answer's direction only.
//  - Directions are degrees anticlockwise from the right (0 right, 90 up, 180 left, 270 down).
import { label } from '../../alevel/figure-lib.mjs';
import { largerTextOnPhones } from '../figure-lib.mjs';

const fmt = (n) => (Math.round(n * 100) / 100).toString();
const esc = (t) => String(t).replaceAll('&', '&amp;').replaceAll('<', '&lt;').replaceAll('>', '&gt;').replaceAll('"', '&quot;');
const radians = (degrees) => (degrees * Math.PI) / 180;
const polar = (x, y, distance, angle) => [x + distance * Math.cos(radians(angle)), y - distance * Math.sin(radians(angle))];

const RIGHT = 0;
const UP = 90;
const LEFT = 180;
const DOWN = 270;
const ARROWHEAD_LENGTH = 20;
const ARROWHEAD_HALF_WIDTH = 8;
const UNKNOWN_ARROW = 110;

function wrapFigure(name, { id, title, desc }, width, height, body, extra = '') {
  if (!title || !desc) throw new Error(`${name} "${id}": a figure needs a title and a desc`);
  return `<svg class="graph-svg mech-fig" data-figure="${name}"${extra} viewBox="0 0 ${width} ${fmt(height)}" role="img" aria-labelledby="${id}-t ${id}-d" xmlns="http://www.w3.org/2000/svg"><title id="${id}-t">${esc(title)}</title><desc id="${id}-d">${esc(desc)}</desc>${body}</svg>`;
}

/** A force arrow from its tail (x, y) in direction `angle`, `length` pixels long, labelled beyond its tip (or `labelAt`). */
function forceArrow(x, y, angle, length, text, { labelAt = null } = {}) {
  const [tipX, tipY] = polar(x, y, length, angle);
  const [baseX, baseY] = polar(tipX, tipY, ARROWHEAD_LENGTH, angle + 180);
  const [leftX, leftY] = polar(baseX, baseY, ARROWHEAD_HALF_WIDTH, angle + 90);
  const [rightX, rightY] = polar(baseX, baseY, ARROWHEAD_HALF_WIDTH, angle - 90);
  const cos = Math.cos(radians(angle));
  const sin = Math.sin(radians(angle));
  const [labelBaseX, labelBaseY] = polar(tipX, tipY, 20, angle);
  let [textX, textY] = [labelBaseX, labelBaseY + (sin > 0.3 ? -6 : sin < -0.3 ? 24 : 8)];
  let anchor = cos > 0.3 ? 'start' : cos < -0.3 ? 'end' : 'middle';
  if (labelAt) [textX, textY, anchor] = labelAt;
  return `<g class="force-arrow-group" data-force="${esc(text)}" data-angle="${fmt(((angle % 360) + 360) % 360)}" data-kind="force">`
    + `<line class="force-arrow" x1="${fmt(x)}" y1="${fmt(y)}" x2="${fmt(baseX)}" y2="${fmt(baseY)}"/>`
    + `<polygon class="arrowhead force-head" points="${fmt(tipX)},${fmt(tipY)} ${fmt(leftX)},${fmt(leftY)} ${fmt(rightX)},${fmt(rightY)}"/>`
    + `<text class="svg-t" x="${fmt(textX)}" y="${fmt(textY)}" text-anchor="${anchor}">${label(text)}</text></g>`;
}

/** An arc about (cx, cy) from direction `from` to direction `to`, labelled beyond its middle. */
function angleArc(cx, cy, from, to, text, radius = 62, labelRadius = radius + 28) {
  const turn = ((((to - from) % 360) + 540) % 360) - 180;
  const [startX, startY] = polar(cx, cy, radius, from);
  const [endX, endY] = polar(cx, cy, radius, from + turn);
  const [textX, textY] = polar(cx, cy, labelRadius, from + turn / 2);
  return `<g class="angle-group" data-from="${fmt(from)}" data-to="${fmt(to)}" data-label="${esc(text)}"><path class="angle-mark" d="M${fmt(startX)} ${fmt(startY)} A${radius} ${radius} 0 0 ${turn > 0 ? 0 : 1} ${fmt(endX)} ${fmt(endY)}"/>`
    + `<text class="svg-t small" x="${fmt(textX)}" y="${fmt(textY + 7)}" text-anchor="middle">${label(text)}</text></g>`;
}

/** A horizontal dimension line from pixel x `fromX` to `toX` on the row at `y`, with dashed guides up to `guideTop`. */
function dimensionLine(fromX, toX, y, text, guideTop) {
  const guide = (px) => `<line class="guide" x1="${fmt(px)}" y1="${fmt(guideTop)}" x2="${fmt(px)}" y2="${fmt(y + 8)}"/>`;
  return `<g class="dimension" data-label="${esc(text)}">${guide(fromX)}${guide(toX)}<line class="axis" x1="${fmt(fromX)}" y1="${y}" x2="${fmt(toX)}" y2="${y}"/>`
    + `<line class="tick" x1="${fmt(fromX)}" y1="${y - 8}" x2="${fmt(fromX)}" y2="${y + 8}"/><line class="tick" x1="${fmt(toX)}" y1="${y - 8}" x2="${fmt(toX)}" y2="${y + 8}"/>`
    + `<text class="svg-t small" x="${fmt((fromX + toX) / 2)}" y="${y - 12}" text-anchor="middle">${label(text)}</text></g>`;
}

/** A vertical dimension line at pixel x `x` from `topY` to `bottomY`, with dashed guides from `guideFrom`, labelled to its right. */
function verticalDimension(x, topY, bottomY, text, guideFrom) {
  return `<g class="dimension" data-label="${esc(text)}"><line class="guide" x1="${fmt(guideFrom)}" y1="${fmt(topY)}" x2="${fmt(x + 8)}" y2="${fmt(topY)}"/><line class="axis" x1="${fmt(x)}" y1="${fmt(topY)}" x2="${fmt(x)}" y2="${fmt(bottomY)}"/>`
    + `<line class="tick" x1="${fmt(x - 8)}" y1="${fmt(topY)}" x2="${fmt(x + 8)}" y2="${fmt(topY)}"/><line class="tick" x1="${fmt(x - 8)}" y1="${fmt(bottomY)}" x2="${fmt(x + 8)}" y2="${fmt(bottomY)}"/>`
    + `<text class="svg-t small" x="${fmt(x + 14)}" y="${fmt((topY + bottomY) / 2 + 7)}" text-anchor="start">${label(text)}</text></g>`;
}

function hatchedLine(x1, y1, x2, y2, side) {
  const ticks = [];
  const steps = Math.floor(Math.hypot(x2 - x1, y2 - y1) / 16);
  for (let step = 0; step <= steps; step += 1) {
    const [px, py] = [x1 + ((x2 - x1) * step) / steps, y1 + ((y2 - y1) * step) / steps];
    ticks.push(`<line class="ground-hatch" x1="${fmt(px)}" y1="${fmt(py)}" x2="${fmt(px + side[0])}" y2="${fmt(py + side[1])}"/>`);
  }
  return `<line class="ground" x1="${fmt(x1)}" y1="${fmt(y1)}" x2="${fmt(x2)}" y2="${fmt(y2)}"/>${ticks.join('')}`;
}

// ---------- a ladder against a wall ----------

const WALL_X = 560;

/**
 * A uniform ladder A B with A on rough horizontal ground and B against a vertical wall, drawn to scale from `footToWall` and
 * `height` (metres). `weight` is the label of its weight, drawn down from the middle. The ground pushes up (R) and its friction
 * F acts towards the wall; the wall pushes away from itself (R_w); a rough wall (`roughWall`) adds its friction F_w, up the
 * wall. Dimension lines show the distance of the foot from the wall, half of it (the horizontal distance to the middle) and
 * the height of B: the perpendicular distances that the moments about A use.
 */
function ladderFigure(meta, { footToWall, height, weight, footText, halfText, heightText, roughWall = false }) {
  const groundY = roughWall ? 410 : 350;
  const scale = Math.min(70, 290 / height, 400 / footToWall);
  const footX = WALL_X - footToWall * scale;
  const topY = groundY - height * scale;
  const middleX = (footX + WALL_X) / 2;
  const middleY = (groundY + topY) / 2;
  const sideLength = Math.min(UNKNOWN_ARROW, footToWall * scale - 24);
  const parts = [hatchedLine(40, groundY, WALL_X + 20, groundY, [-12, 14]), hatchedLine(WALL_X, topY - 40, WALL_X, groundY, [16, 12])];
  parts.push(`<line class="ladder-rail" x1="${fmt(footX)}" y1="${groundY}" x2="${WALL_X}" y2="${fmt(topY)}" stroke-linecap="butt" style="stroke:var(--strand,var(--navy));stroke-width:10"/>`);
  parts.push(`<text class="svg-t" x="${fmt(footX - 14)}" y="${groundY - 10}" text-anchor="end">A</text><text class="svg-t" x="${WALL_X + 26}" y="${fmt(topY + 6)}" text-anchor="start">B</text>`);
  parts.push(forceArrow(middleX, middleY, DOWN, 90, weight, { labelAt: [middleX + 12, middleY + 70, 'start'] }));
  parts.push(forceArrow(WALL_X, topY, LEFT, sideLength, 'R_w'));
  if (roughWall) parts.push(forceArrow(WALL_X + 14, topY, UP, 60, 'F_w', { labelAt: [WALL_X + 26, topY - 40, 'start'] }));
  parts.push(forceArrow(footX, groundY, UP, 140, 'R', { labelAt: [footX - 12, groundY - 120, 'end'] }));
  parts.push(forceArrow(footX + 20, groundY - 14, RIGHT, sideLength, 'F', { labelAt: [footX + 28 + sideLength, groundY - 6, 'start'] }));
  parts.push(angleArc(footX, groundY, 0, (Math.atan2(height, footToWall) * 180) / Math.PI, '\u03b8', 56, 84));
  parts.push(dimensionLine(footX, middleX, groundY + 56, halfText, groundY + 16));
  parts.push(dimensionLine(footX, WALL_X, groundY + 108, footText, groundY + 16));
  parts.push(verticalDimension(WALL_X + 80, topY, groundY, heightText, WALL_X + 6));
  return wrapFigure('ladder', meta, 720, groundY + 130, parts.join(''), ` data-foot-to-wall="${footToWall}" data-height="${height}" data-wall="${roughWall ? 'rough' : 'smooth'}"`);
}

// ---------- a rod at a wall ----------

const ROD_LEFT = 150;
const ROD_THICKNESS = 16;

/**
 * A horizontal rod A B of `length` metres, drawn 380 pixels long, with A at a wall. `string`: { rise } a light string from B
 * to the point C on the wall `rise` metres above A. `arrows`: [{ at (metres from A), angle, text, labelAt? }], each starting
 * on the rod; `loads`: [{ at, text }] pointing down onto the rod. `distances`: [{ from, to, text }] on rows below.
 */
function rodFigure(meta, { length, string = null, arrows = [], loads = [], distances = [], angleMark = null, wall = true }) {
  const rodPixels = 380;
  const pixelsPerMetre = rodPixels / length;
  const rise = string ? string.rise * pixelsPerMetre : 0;
  const rodY = 60 + Math.max(rise, 130);
  const x = (metres) => ROD_LEFT + metres * pixelsPerMetre;
  const parts = [];
  if (wall) parts.push(hatchedLine(ROD_LEFT, rodY - rise - 40, ROD_LEFT, rodY + 120, [-18, 12]));
  if (string) {
    parts.push(`<line class="string" x1="${ROD_LEFT}" y1="${fmt(rodY - rise)}" x2="${fmt(x(length))}" y2="${fmt(rodY)}"/>`);
    parts.push(`<text class="svg-t" x="${ROD_LEFT + 14}" y="${fmt(rodY - rise - 6)}" text-anchor="start">C</text>`);
  }
  parts.push(`<rect class="beam-bar" x="${ROD_LEFT}" y="${fmt(rodY - ROD_THICKNESS / 2)}" width="${rodPixels}" height="${ROD_THICKNESS}"/>`);
  if (wall) parts.push(`<circle class="support-wheel" cx="${ROD_LEFT}" cy="${fmt(rodY)}" r="8"/>`);
  parts.push(`<text class="svg-t" x="${ROD_LEFT - (wall ? 30 : 14)}" y="${fmt(rodY + 34)}" text-anchor="end">A</text><text class="svg-t" x="${fmt(x(length) + 14)}" y="${fmt(rodY + 34)}" text-anchor="start">B</text>`);
  let lowest = rodY + 40;
  for (const arrow of arrows) {
    const [, tipY] = polar(x(arrow.at), rodY, arrow.length ?? 100, arrow.angle);
    lowest = Math.max(lowest, tipY + 40);
    parts.push(forceArrow(x(arrow.at), rodY, arrow.angle, arrow.length ?? 100, arrow.text, { labelAt: arrow.labelAt ? [x(arrow.at) + arrow.labelAt[0], rodY + arrow.labelAt[1], arrow.labelAt[2]] : null }));
  }
  for (const item of loads) parts.push(forceArrow(x(item.at), rodY - ROD_THICKNESS / 2 - 90, DOWN, 90, item.text, { labelAt: [x(item.at) + 10, rodY - ROD_THICKNESS / 2 - 76, 'start'] }));
  if (angleMark) parts.push(angleArc(x(angleMark.at), rodY, angleMark.from, angleMark.to, angleMark.text, 56, 80));
  distances.forEach((distance, row) => {
    parts.push(dimensionLine(x(distance.from), x(distance.to), lowest + 30 + row * 52, distance.text, rodY + ROD_THICKNESS / 2 + 6));
  });
  const height = lowest + 30 + distances.length * 52;
  return wrapFigure('rod', meta, 720, height, parts.join(''), ` data-length="${length}"${string ? ` data-rise="${string.rise}"` : ''}`);
}

// the example of lesson 6: a rod 2 m long hinged at A, with the string to C 1.5 m above A (so the string makes an angle
// alpha with the rod, with tan(alpha) = 0.75)
const HINGE_STRING_ANGLE = (Math.atan2(1.5, 2) * 180) / Math.PI;

const DRAWN_FIGURES = {
  'rigid-body-equilibrium-couple': () => rodFigure({
    id: 'rigid-body-equilibrium-couple',
    title: 'Two equal and opposite forces on a rod, not along the same line',
    desc: 'A rod A B, 2 metres long, lying on a smooth table and seen from above. A force of 5 newtons acts at A at right angles to the rod, pointing one way, and a force of 5 newtons acts at B at right angles to the rod, pointing the opposite way. A dimension line shows the 2 metres between the two lines of action. The forces balance, but together they turn the rod.',
  }, {
    length: 2,
    wall: false,
    arrows: [{ at: 0, angle: UP, text: '5 N', labelAt: [14, -80, 'start'] }, { at: 2, angle: DOWN, text: '5 N', labelAt: [14, 84, 'start'] }],
    distances: [{ from: 0, to: 2, text: '2 m' }],
  }),
  'rigid-body-equilibrium-ladder': () => ladderFigure({
    id: 'rigid-body-equilibrium-ladder',
    title: 'A uniform ladder resting on rough ground against a smooth wall, with the four forces on it',
    desc: 'A ladder A B, 6.5 metres long, with its foot A on rough horizontal ground, 2.5 metres from a smooth vertical wall, and its top B against the wall, 6 metres above the ground. The ladder makes an angle theta with the ground. Its weight, 192 newtons, acts down at its middle. The ground pushes up on A with the force R, and its friction F acts on A towards the wall. The wall pushes on B with the force R w, at right angles to the wall. Dimension lines show 1.25 metres from A to below the middle, 2.5 metres from A to the wall, and the height of 6 metres.',
  }, { footToWall: 2.5, height: 6, weight: '192 N', footText: '2.5 m', halfText: '1.25 m', heightText: '6 m' }),
  'rigid-body-equilibrium-rough-wall': () => ladderFigure({
    id: 'rigid-body-equilibrium-rough-wall',
    title: 'A uniform ladder with both the ground and the wall rough, and the five forces on it',
    desc: 'A ladder A B with its foot A on rough horizontal ground and its top B against a rough vertical wall, making an angle theta with the ground. Its weight, 300 newtons, acts down at its middle. The ground pushes up on A with the force R, and its friction F acts on A towards the wall. The wall pushes on B with the force R w, away from the wall, and its friction F w acts on B up the wall. The figure shows the forces, not the size of the angle: the foot is drawn 3 metres from the wall and the top 4 metres up, and the dimension lines give those lengths.',
  }, { footToWall: 3, height: 4, weight: '300 N', footText: '3 m', halfText: '1.5 m', heightText: '4 m', roughWall: true }),
  'rigid-body-equilibrium-hinge': () => rodFigure({
    id: 'rigid-body-equilibrium-hinge',
    title: 'A uniform rod hinged to a wall and held horizontal by a string, with the forces on it',
    desc: 'A horizontal rod A B, 2 metres long, hinged to a vertical wall at A. A light string runs from B to the point C on the wall, 1.5 metres above A, and makes an angle alpha with the rod. The tension T acts at B along the string, towards C. The weight of the rod, 60 newtons, acts down at its middle. At the hinge, the force from the wall is drawn as two parts: X, horizontal and away from the wall, and Y, vertically up. A dimension line shows 1 metre from A to the middle and another shows 2 metres from A to B.',
  }, {
    length: 2,
    string: { rise: 1.5 },
    arrows: [
      { at: 0, angle: RIGHT, text: 'X', length: 90, labelAt: [96, -12, 'start'] },
      { at: 0, angle: UP, text: 'Y', length: 90, labelAt: [12, -70, 'start'] },
      { at: 2, angle: 180 - HINGE_STRING_ANGLE, text: 'T', length: 100, labelAt: [-70, -76, 'end'] },
    ],
    loads: [{ at: 1, text: '60 N' }],
    angleMark: { at: 2, from: 180, to: 180 - HINGE_STRING_ANGLE, text: '\u03b1' },
    distances: [{ from: 0, to: 1, text: '1 m' }, { from: 0, to: 2, text: '2 m' }],
  }),
};

/** Every figure on this page, with the larger phone text (see largerTextOnPhones in figure-lib.mjs). */
export const FIGURES = Object.fromEntries(Object.entries(DRAWN_FIGURES).map(([name, draw]) => [name, () => largerTextOnPhones(draw())]));
