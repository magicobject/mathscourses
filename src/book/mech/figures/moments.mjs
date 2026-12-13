// Figures for the Moments and rigid bodies topic page (src/pages/courses/a-level-mechanics/moments.html).
//  - A beam or rod on supports is drawn by beam() in src/book/mech/figure-lib.mjs: loads are arrows pointing down onto the
//    beam, a support is a triangle (a pivot) or an upward reaction arrow, and every distance is a dimension line below the
//    beam. W is always the weight of the rod, plank or ladder itself; a load that hangs on it is written as its size, or
//    as P when the question asks for it. In a figure that shows a reaction, A is the left end and B the right end of the
//    beam, and a reaction's letter names its support (R_C is the reaction at C).
//  - A rod with a force at an angle, and a ladder against a wall, are not in the library, so they are drawn here from the
//    same classes (beam-bar, force-arrow, ground, angle-mark, guide, axis, tick), from their data, with data-* attributes.
//    Directions are degrees anticlockwise from the right (0 right, 90 up, 180 left, 270 down).
//  - A figure on a question shows given values only; an unknown force is drawn at one neutral length with a letter.
import { label } from '../../alevel/figure-lib.mjs';
import { beam } from '../figure-lib.mjs';

const DEGREE = String.fromCharCode(176);
const ALPHA = String.fromCharCode(945);
const fmt = (n) => (Math.round(n * 100) / 100).toString();
const esc = (t) => String(t).replaceAll('&', '&amp;').replaceAll('<', '&lt;').replaceAll('>', '&gt;').replaceAll('"', '&quot;');
const radians = (degrees) => (degrees * Math.PI) / 180;
const polar = (x, y, distance, angle) => [x + distance * Math.cos(radians(angle)), y - distance * Math.sin(radians(angle))];

// ---------- beams (the library's beam()) ----------

const reaction = (at, name) => ({ at, kind: 'reaction', label: name });
const pivot = (at, name) => ({ at, kind: 'pin', label: name });
const load = (at, name) => ({ at, label: name, direction: 'down' });
const span = (from, to, name) => ({ from, to, label: name });
const beamFigure = (id, { title, desc, length, supports, loads, distances }) => beam({ id: `moments-${id}`, title, desc, length, supports, loads, distances });

// ---------- the pieces of a hand-drawn figure ----------

const ARROWHEAD_LENGTH = 20;
const ARROWHEAD_HALF_WIDTH = 8;
const NEUTRAL_LENGTH = 100;

function wrapFigure(name, { id, title, desc }, width, height, body, extra = '') {
  if (!title || !desc) throw new Error(`${name} "${id}": a figure needs a title and a desc`);
  return `<svg class="graph-svg mech-fig" data-figure="${name}"${extra} viewBox="0 0 ${width} ${fmt(height)}" role="img" aria-labelledby="${id}-t ${id}-d" xmlns="http://www.w3.org/2000/svg"><title id="${id}-t">${esc(title)}</title><desc id="${id}-d">${esc(desc)}</desc>${body}</svg>`;
}

/** A force arrow from (x, y) in direction `angle`, `length` pixels long, labelled beyond its tip. */
function forceArrow(x, y, angle, length, text, { unknown = false, labelAbove = false, labelSide = null } = {}) {
  const [tipX, tipY] = polar(x, y, length, angle);
  const [baseX, baseY] = polar(tipX, tipY, ARROWHEAD_LENGTH, angle + 180);
  const [leftX, leftY] = polar(baseX, baseY, ARROWHEAD_HALF_WIDTH, angle + 90);
  const [rightX, rightY] = polar(baseX, baseY, ARROWHEAD_HALF_WIDTH, angle - 90);
  const cos = Math.cos(radians(angle));
  const sin = Math.sin(radians(angle));
  const [labelBaseX, labelBaseY] = polar(tipX, tipY, 20, angle);
  const labelY = labelBaseY + (sin > 0.3 ? -6 : sin < -0.3 ? 24 : 8);
  let anchor = cos > 0.3 ? 'start' : cos < -0.3 ? 'end' : 'middle';
  let [textX, textY] = [labelBaseX, labelY];
  if (labelAbove) [textX, textY, anchor] = [x, y - 12, 'middle']; // a load that points down onto a body is labelled above its tail
  if (labelSide === 'tail-left') [textX, textY, anchor] = [x - 6, y - 12, 'end']; // beside the tail of a load hung from a sloping body
  else if (labelSide === 'tip') [textX, textY, anchor] = [tipX + 10, tipY - 4, 'start']; // a string pulling up and to the left: label above and to the right of its tip, off the string
  else if (labelSide === 'left-low') [textX, textY, anchor] = [tipX - 12, tipY + 20, 'end']; // an upward push drawn beside a crowded sloping body
  else if (labelSide) [textX, textY, anchor] = [tipX + (labelSide === 'left' ? -12 : 12), tipY - 24, labelSide === 'left' ? 'end' : 'start'];
  return `<g class="force-arrow-group" data-force="${esc(text)}" data-angle="${fmt(((angle % 360) + 360) % 360)}" data-kind="force"${unknown ? ' data-unknown="true"' : ''}>`
    + `<line class="force-arrow" x1="${fmt(x)}" y1="${fmt(y)}" x2="${fmt(baseX)}" y2="${fmt(baseY)}"/>`
    + `<polygon class="arrowhead force-head" points="${fmt(tipX)},${fmt(tipY)} ${fmt(leftX)},${fmt(leftY)} ${fmt(rightX)},${fmt(rightY)}"/>`
    + `<text class="svg-t" x="${fmt(textX)}" y="${fmt(textY)}" text-anchor="${anchor}">${label(text)}</text></g>`;
}

/** An arc about (cx, cy) from direction `from` to direction `to`, labelled beyond its middle. */
function angleArc(cx, cy, from, to, text, radius = 62) {
  const turn = ((((to - from) % 360) + 540) % 360) - 180;
  const [startX, startY] = polar(cx, cy, radius, from);
  const [endX, endY] = polar(cx, cy, radius, from + turn);
  const [textX, textY] = polar(cx, cy, radius + 30, from + turn / 2);
  return `<g class="angle-group" data-from="${fmt(from)}" data-to="${fmt(to)}" data-label="${esc(text)}"><path class="angle-mark" d="M${fmt(startX)} ${fmt(startY)} A${radius} ${radius} 0 0 ${turn > 0 ? 0 : 1} ${fmt(endX)} ${fmt(endY)}"/>`
    + `<text class="svg-t small" x="${fmt(textX)}" y="${fmt(textY + 7)}" text-anchor="middle">${label(text)}</text></g>`;
}

/** A dimension line from pixel x `fromX` to `toX` on the row at `y`, with end ticks, a dashed guide from `guideTop` to each end. */
function dimensionLine(fromX, toX, y, text, guideTop) {
  const guide = (px) => `<line class="guide" x1="${fmt(px)}" y1="${fmt(guideTop)}" x2="${fmt(px)}" y2="${fmt(y + 8)}"/>`;
  return `<g class="dimension" data-label="${esc(text)}">${guide(fromX)}${guide(toX)}<line class="axis" x1="${fmt(fromX)}" y1="${y}" x2="${fmt(toX)}" y2="${y}"/>`
    + `<line class="tick" x1="${fmt(fromX)}" y1="${y - 8}" x2="${fmt(fromX)}" y2="${y + 8}"/><line class="tick" x1="${fmt(toX)}" y1="${y - 8}" x2="${fmt(toX)}" y2="${y + 8}"/>`
    + `<text class="svg-t small" x="${fmt((fromX + toX) / 2)}" y="${y - 12}" text-anchor="middle">${label(text)}</text></g>`;
}

const hatchedLine = (x1, y1, x2, y2, side) => {
  const ticks = [];
  const length = Math.hypot(x2 - x1, y2 - y1);
  const steps = Math.floor(length / 16);
  for (let step = 0; step <= steps; step += 1) {
    const [px, py] = [x1 + ((x2 - x1) * step) / steps, y1 + ((y2 - y1) * step) / steps];
    ticks.push(`<line class="ground-hatch" x1="${fmt(px)}" y1="${fmt(py)}" x2="${fmt(px + side[0])}" y2="${fmt(py + side[1])}"/>`);
  }
  return `<line class="ground" x1="${x1}" y1="${y1}" x2="${x2}" y2="${y2}"/>${ticks.join('')}`;
};

// ---------- a horizontal rod with forces at angles (a hinge on a wall, or a pivot) ----------

const ROD_LEFT = 150;
const ROD_THICKNESS = 18;

/**
 * A horizontal rod of `length` metres drawn `rodPixels` long. `wall`: a wall at its left end, the rod hinged to it (A is the
 * hinge), and `string`: { angle } a light string from the rod's right end to a point on the wall above the hinge, at
 * `angle` degrees to the rod. `pivotName`: a pivot triangle at the left end. `arrows`: [{ at (metres from the left end),
 * angle, text, length?, unknown?, drop? (pixels the tail starts above the rod, for a load that points down onto it) }].
 * `marks`: [{ at, from, to, text }]. `distances`: [{ from, to, text }] on rows below.
 */
function rodFigure(meta, { length, rodPixels = 380, wall = false, string = null, pivotName = null, arrows = [], marks = [], distances = [] }) {
  const rise = string ? rodPixels * Math.tan(radians(string.angle)) : 0;
  const rodY = string ? 80 + rise : 170;
  const rodRight = ROD_LEFT + rodPixels;
  const x = (metres) => ROD_LEFT + (metres / length) * rodPixels;
  const parts = [];
  if (wall) parts.push(hatchedLine(ROD_LEFT, rodY - rise - 40, ROD_LEFT, rodY + 90, [-18, 12]));
  if (string) parts.push(`<line class="string" x1="${ROD_LEFT}" y1="${fmt(rodY - rise)}" x2="${rodRight}" y2="${rodY}"/>`);
  parts.push(`<rect class="beam-bar" x="${ROD_LEFT}" y="${rodY - ROD_THICKNESS / 2}" width="${rodPixels}" height="${ROD_THICKNESS}"/>`);
  if (pivotName) {
    parts.push(`<g class="beam-support"><polygon class="support-triangle" points="${ROD_LEFT},${rodY + ROD_THICKNESS / 2} ${ROD_LEFT - 26},${rodY + 54} ${ROD_LEFT + 26},${rodY + 54}"/><text class="svg-t small" x="${ROD_LEFT}" y="${rodY + 86}" text-anchor="middle">${label(pivotName)}</text></g>`);
  }
  if (wall) parts.push(`<circle class="support-wheel" cx="${ROD_LEFT}" cy="${rodY}" r="8"/>`);
  let lowest = rodY + (pivotName ? 100 : ROD_THICKNESS / 2 + 30);
  for (const arrow of arrows) {
    const length_ = arrow.unknown ? NEUTRAL_LENGTH : (arrow.length ?? NEUTRAL_LENGTH);
    const startX = x(arrow.at);
    // a load that points down onto the rod has its tail above it and its tip on the rod; every other force starts on the rod
    if (arrow.angle === 270 && arrow.onto) {
      parts.push(forceArrow(startX, rodY - ROD_THICKNESS / 2 - length_, 270, length_, arrow.text, { unknown: arrow.unknown, labelAbove: true }));
    } else {
      const [, tipY] = polar(startX, rodY + (arrow.dy ?? 0), length_, arrow.angle);
      parts.push(forceArrow(startX, rodY + (arrow.dy ?? 0), arrow.angle, length_, arrow.text, { unknown: arrow.unknown, labelSide: arrow.labelSide ?? null }));
      lowest = Math.max(lowest, tipY + 34);
    }
  }
  for (const mark of marks) parts.push(angleArc(x(mark.at), rodY, mark.from, mark.to, mark.text, mark.radius));
  distances.forEach((distance, row) => {
    const rowY = lowest + 30 + row * 52;
    parts.push(dimensionLine(x(distance.from), x(distance.to), rowY, distance.text, rodY + ROD_THICKNESS / 2 + 6));
  });
  const height = lowest + 30 + Math.max(distances.length, 1) * 52 + (distances.length ? 0 : -30);
  return wrapFigure('rod', meta, 720, height, parts.join(''), ` data-length="${length}"`);
}

const rodMeta = (id, title, desc) => ({ id: `moments-${id}`, title, desc });

// ---------- a ladder against a smooth wall ----------

const GROUND_Y = 340;
const WALL_X = 560;

/**
 * A ladder resting on the ground at A and against a vertical wall at B, drawn at scale from `footToWall` and `height`
 * (metres). `forces`: which of W (weight at the middle), S (the wall's push), R (the ground's push) and F (friction, towards
 * the wall) to draw, each as its label. `person`: { along (metres from A), text } a load on the ladder. `angleText`: the
 * angle at A between the ground and the ladder. `middleDistance`: label the horizontal distance from A to below the middle.
 */
function ladderFigure(meta, { footToWall, height, forces = ['W', 'S', 'R', 'F'], person = null, angleText = null, middleDistance = null, heightText, footText }) {
  const scale = Math.min(70, 290 / height, 400 / footToWall);
  const footX = WALL_X - footToWall * scale;
  const topY = GROUND_Y - height * scale;
  const ladderAngle = (Math.atan2(height, footToWall) * 180) / Math.PI;
  const ladderLength = Math.hypot(footToWall, height);
  const along = (fraction) => [footX + (WALL_X - footX) * fraction, GROUND_Y + (topY - GROUND_Y) * fraction];
  const [middleX, middleY] = along(0.5);
  const parts = [hatchedLine(40, GROUND_Y, WALL_X + 20, GROUND_Y, [-12, 14]), hatchedLine(WALL_X, topY - 30, WALL_X, GROUND_Y, [16, 12])];
  parts.push(`<line class="ladder-rail" x1="${fmt(footX)}" y1="${GROUND_Y}" x2="${WALL_X}" y2="${fmt(topY)}" stroke-linecap="butt" style="stroke:var(--strand,var(--navy));stroke-width:10"/>`);
  const arrowLength = (available) => Math.max(50, Math.min(NEUTRAL_LENGTH, available));
  if (forces.includes('W')) parts.push(forceArrow(middleX, middleY, 270, arrowLength(GROUND_Y - middleY - 60), 'W', { labelSide: 'right' }));
  if (person) {
    const [personX, personY] = along(person.along / ladderLength);
    parts.push(forceArrow(personX, personY, 270, arrowLength(GROUND_Y - personY - 60), person.text, { labelSide: 'tail-left' }));
  }
  if (forces.includes('S')) parts.push(forceArrow(WALL_X, topY, 180, NEUTRAL_LENGTH, 'S', { unknown: true }));
  if (forces.includes('R')) parts.push(forceArrow(footX, GROUND_Y, 90, NEUTRAL_LENGTH, 'R', { unknown: true, labelSide: person ? 'left-low' : null }));
  if (forces.includes('F')) parts.push(forceArrow(footX + 14 / Math.tan(radians(ladderAngle)), GROUND_Y - 14, 0, 90, 'F', { unknown: true }));
  if (angleText) parts.push(angleArc(footX, GROUND_Y, 0, ladderAngle, angleText, 70));
  const rowY = GROUND_Y + 62;
  if (footText) parts.push(dimensionLine(footX, WALL_X, rowY + (middleDistance ? 52 : 0), footText, GROUND_Y + 16));
  if (middleDistance) parts.push(dimensionLine(footX, middleX, rowY, middleDistance, GROUND_Y + 16));
  const dimensionX = WALL_X + 70;
  if (heightText) {
    parts.push(`<g class="dimension" data-label="${esc(heightText)}"><line class="guide" x1="${WALL_X + 6}" y1="${fmt(topY)}" x2="${dimensionX + 8}" y2="${fmt(topY)}"/><line class="axis" x1="${dimensionX}" y1="${fmt(topY)}" x2="${dimensionX}" y2="${GROUND_Y}"/>`
      + `<line class="tick" x1="${dimensionX - 8}" y1="${fmt(topY)}" x2="${dimensionX + 8}" y2="${fmt(topY)}"/><line class="tick" x1="${dimensionX - 8}" y1="${GROUND_Y}" x2="${dimensionX + 8}" y2="${GROUND_Y}"/>`
      + `<text class="svg-t small" x="${dimensionX + 14}" y="${fmt((topY + GROUND_Y) / 2 + 7)}" text-anchor="start">${label(heightText)}</text></g>`);
  }
  const bottom = GROUND_Y + 62 + (footText ? 52 : 0) + (middleDistance ? 52 : 0) + 20;
  return wrapFigure('ladder', meta, 720, bottom, parts.join(''), ` data-foot-to-wall="${footToWall}" data-height="${Math.round(height * 1e4) / 1e4}"`);
}

const RIGHT = 0;
const UP = 90;
const LEFT = 180;
const DOWN = 270;

export const FIGURES = {
  // Lesson 1: the moment of a force
  'moments-spanner': () => beamFigure('spanner', {
    title: 'A light rod pivoted at C, with a force 0.8 metres from the pivot',
    desc: 'A horizontal light rod 2.4 metres long, drawn as a bar. A triangle under the bar at 0.8 metres from the left end is the pivot, labelled C. A force of 15 newtons points down onto the bar at 1.6 metres from the left end. A dimension line shows 0.8 metres from the pivot to the force.',
    length: 2.4,
    supports: [pivot(0.8, 'C')],
    loads: [load(1.6, '15 N')],
    distances: [span(0.8, 1.6, '0.8 m')],
  }),
  'moments-three-forces': () => beamFigure('three-forces', {
    title: 'Three forces on a light rod pivoted at C',
    desc: 'A horizontal light rod AB, 3 metres long, with a pivot labelled C under it, 1 metre from A. A force of 24 newtons points down at A, a force of 6 newtons points down at the middle of the rod and a force of 10 newtons points down at B. Dimension lines show 1 metre from A to C, 0.5 metres from C to the 6 newton force and 2 metres from C to B.',
    length: 3,
    supports: [pivot(1, 'C')],
    loads: [load(0, '24 N'), load(1.5, '6 N'), load(3, '10 N')],
    distances: [span(0, 1, '1 m'), span(1, 1.5, '0.5 m'), span(1, 3, '2 m')],
  }),
  'moments-q-two-forces': () => beamFigure('q-two-forces', {
    title: 'Two forces on a light rod pivoted at C',
    desc: 'A horizontal light rod AB, 2 metres long, with a pivot labelled C under it, 0.5 metres from A. A force of 12 newtons points down at A and a force of 6 newtons points down at B. Dimension lines show 0.5 metres from A to C and 1.5 metres from C to B.',
    length: 2,
    supports: [pivot(0.5, 'C')],
    loads: [load(0, '12 N'), load(2, '6 N')],
    distances: [span(0, 0.5, '0.5 m'), span(0.5, 2, '1.5 m')],
  }),

  // Lesson 2: a beam on two supports
  'moments-light-rod': () => beamFigure('light-rod', {
    title: 'A light rod on two supports with one load',
    desc: 'A horizontal light rod AB, 4 metres long, resting on supports at both ends. Upward reaction arrows are labelled R_A at A and R_B at B. A load of 60 newtons points down onto the rod at 1 metre from A. Dimension lines show 1 metre from A to the load and 4 metres from A to B.',
    length: 4,
    supports: [reaction(0, 'R_A'), reaction(4, 'R_B')],
    loads: [load(1, '60 N')],
    distances: [span(0, 1, '1 m'), span(0, 4, '4 m')],
  }),
  'moments-uniform-beam': () => beamFigure('uniform-beam', {
    title: 'A uniform beam on two supports that are not at its ends',
    desc: 'A horizontal beam AB, 6 metres long, resting on supports at C and D. Upward reaction arrows are labelled R_C at 1 metre from A and R_D at 4 metres from A. The weight W points down at the middle of the beam. Dimension lines show 1 metre from A to C, 2 metres from C to the weight and 1 metre from the weight to D.',
    length: 6,
    supports: [reaction(1, 'R_C'), reaction(4, 'R_D')],
    loads: [load(3, 'W')],
    distances: [span(0, 1, '1 m'), span(1, 3, '2 m'), span(3, 4, '1 m')],
  }),
  'moments-plank-two-loads': () => beamFigure('plank-two-loads', {
    title: 'A uniform plank on supports at its ends with a load',
    desc: 'A horizontal plank AB, 5 metres long, resting on supports at both ends. Upward reaction arrows are labelled R_A at A and R_B at B. The weight W points down at the middle of the plank and a load of 90 newtons points down at 1 metre from A. Dimension lines show 1 metre, 2.5 metres and 5 metres, each from A.',
    length: 5,
    supports: [reaction(0, 'R_A'), reaction(5, 'R_B')],
    loads: [load(1, '90 N'), load(2.5, 'W')],
    distances: [span(0, 1, '1 m'), span(0, 2.5, '2.5 m'), span(0, 5, '5 m')],
  }),
  'moments-q-light-rod': () => beamFigure('q-light-rod', {
    title: 'A light rod on two supports with one load',
    desc: 'A horizontal light rod AB, 6 metres long, resting on supports at both ends. Upward reaction arrows are labelled R_A at A and R_B at B. A load of 48 newtons points down onto the rod at 2 metres from A. Dimension lines show 2 metres from A to the load and 6 metres from A to B.',
    length: 6,
    supports: [reaction(0, 'R_A'), reaction(6, 'R_B')],
    loads: [load(2, '48 N')],
    distances: [span(0, 2, '2 m'), span(0, 6, '6 m')],
  }),
  'moments-q-beam-ten': () => beamFigure('q-beam-ten', {
    title: 'A uniform beam resting on a support near one end',
    desc: 'A horizontal uniform beam AB, 10 metres long, resting on supports at A and at C. Upward reaction arrows are labelled R_A at A and R_C at 8 metres from A. The weight of 200 newtons points down at the middle of the beam. Dimension lines show 8 metres from A to C and 10 metres from A to B.',
    length: 10,
    supports: [reaction(0, 'R_A'), reaction(8, 'R_C')],
    loads: [load(5, '200 N')],
    distances: [span(0, 8, '8 m'), span(0, 10, '10 m')],
  }),
  'moments-q-which-equation': () => beamFigure('q-which-equation', {
    title: 'A uniform beam resting on supports at A and C',
    desc: 'A horizontal uniform beam AB, 6 metres long, resting on supports at A and at C. Upward reaction arrows are labelled R_A at A and R_C at 4 metres from A. The weight W points down at the middle of the beam. Dimension lines show 4 metres from A to C and 6 metres from A to B.',
    length: 6,
    supports: [reaction(0, 'R_A'), reaction(4, 'R_C')],
    loads: [load(3, 'W')],
    distances: [span(0, 4, '4 m'), span(0, 6, '6 m')],
  }),
  'moments-q-plank-child': () => beamFigure('q-plank-child', {
    title: 'A plank on supports at its ends with a child standing on it',
    desc: 'A horizontal plank AB, 4 metres long, resting on supports at both ends. Upward reaction arrows are labelled R_A at A and R_B at B. The weight W of the plank points down at its middle and a force of 320 newtons points down at 1 metre from A. Dimension lines show 1 metre from A to the 320 newton force and 4 metres from A to B.',
    length: 4,
    supports: [reaction(0, 'R_A'), reaction(4, 'R_B')],
    loads: [load(1, '320 N'), load(2, 'W')],
    distances: [span(0, 1, '1 m'), span(0, 4, '4 m')],
  }),

  // Lesson 3: tilting
  'moments-tilt-plank': () => beamFigure('tilt-plank', {
    title: 'A plank about to tilt about C',
    desc: 'A horizontal plank AB, 4 metres long, resting on a support at C, 3 metres from A. An upward reaction arrow is labelled R_C at C. The weight W points down at the middle of the plank and a force of 800 newtons points down at a point x metres from A, just beyond C. Dimension lines show 3 metres from A to C and x from A to the 800 newton force. There is no reaction at A, because the plank is about to lift off it.',
    length: 4,
    supports: [reaction(3, 'R_C')],
    loads: [load(2, 'W'), load(3.25, '800 N')],
    distances: [span(0, 3, '3 m'), span(0, 3.25, 'x')],
  }),
  'moments-tilt-load': () => beamFigure('tilt-load', {
    title: 'A beam with a load at one end, about to tilt about D',
    desc: 'A horizontal uniform beam AB, 5 metres long, resting on supports at C and D, 1 metre and 4 metres from A. The beam is about to tilt about D, so the only reaction arrow, labelled R_D, is at D. The weight W points down at the middle of the beam and a load of mass m, with weight mg, hangs at B. Dimension lines show 1.5 metres from the weight to D and 1 metre from D to B.',
    length: 5,
    supports: [reaction(4, 'R_D')],
    loads: [load(2.5, 'W'), load(5, 'mg')],
    distances: [span(2.5, 4, '1.5 m'), span(4, 5, '1 m')],
  }),
  'moments-q-tilt-end': () => beamFigure('q-tilt-end', {
    title: 'A rod with a load at one end, about to tilt about C',
    desc: 'A horizontal rod AB, 5 metres long, resting on supports at A and C, with C 3.5 metres from A. The rod is about to tilt about C, so the only reaction arrow, labelled R_C, is at C. A force of 90 newtons, the weight of the rod, points down at its middle and a load P points down at B. Dimension lines show 3.5 metres from A to C and 5 metres from A to B.',
    length: 5,
    supports: [reaction(3.5, 'R_C')],
    loads: [load(2.5, '90 N'), load(5, 'P')],
    distances: [span(0, 3.5, '3.5 m'), span(0, 5, '5 m')],
  }),
  'moments-q-tilt-woman': () => beamFigure('q-tilt-woman', {
    title: 'A plank about to tilt with a woman standing beyond a support',
    desc: 'A horizontal plank AB, 4 metres long, resting on supports at A and C, with C 3 metres from A. The plank is about to tilt about C, so the only reaction arrow, labelled R_C, is at C. The weight W points down at the middle of the plank and a force of 50 kilograms times g, labelled 50g, points down at a distance d beyond C. Dimension lines show 3 metres from A to C and d from C to the 50g force.',
    length: 4,
    supports: [reaction(3, 'R_C')],
    loads: [load(2, 'W'), load(3.4, '50g')],
    distances: [span(0, 3, '3 m'), span(3, 3.4, 'd')],
  }),
  'moments-q-beam-six': () => beamFigure('q-beam-six', {
    title: 'A uniform beam with a load at one end',
    desc: 'A horizontal uniform beam AB, 6 metres long, resting on supports at A and D, with D 4 metres from A. Upward reaction arrows are labelled R_A at A and R_D at D. A force of 100 newtons, the weight of the beam, points down at its middle and a load of 30 newtons points down at B. Dimension lines show 4 metres from A to D and 6 metres from A to B.',
    length: 6,
    supports: [reaction(0, 'R_A'), reaction(4, 'R_D')],
    loads: [load(3, '100 N'), load(6, '30 N')],
    distances: [span(0, 4, '4 m'), span(0, 6, '6 m')],
  }),

  // Lesson 4: a non-uniform rod
  'moments-centre-reactions': () => beamFigure('centre-reactions', {
    title: 'A non-uniform rod on supports at its ends',
    desc: 'A horizontal non-uniform rod AB, 4 metres long, resting on supports at both ends. Upward reaction arrows are labelled R_A at A and R_B at B. The weight W points down at the centre of mass, a distance x from A. A dimension line shows x from A to the weight and 4 metres from A to B.',
    length: 4,
    supports: [reaction(0, 'R_A'), reaction(4, 'R_B')],
    loads: [load(1.5, 'W')],
    distances: [span(0, 1.5, 'x'), span(0, 4, '4 m')],
  }),
  'moments-centre-balance': () => beamFigure('centre-balance', {
    title: 'A non-uniform rod balanced on a pivot with a load at one end',
    desc: 'A horizontal non-uniform rod AB, 3 metres long, balanced on a pivot labelled C, 1.2 metres from A. A load of 20 newtons points down at A and the weight W points down at the centre of mass, a distance x from A. Dimension lines show 1.2 metres from A to C and x from A to the weight.',
    length: 3,
    supports: [pivot(1.2, 'C')],
    loads: [load(0, '20 N'), load(1.8, 'W')],
    distances: [span(0, 1.2, '1.2 m'), span(0, 1.8, 'x')],
  }),
  'moments-q-centre-rod': () => beamFigure('q-centre-rod', {
    title: 'A non-uniform rod on supports at its ends',
    desc: 'A horizontal non-uniform rod AB, 6 metres long, resting on supports at both ends. An upward reaction arrow labelled R_A is at A and one labelled 40 N is at B. The weight of 100 newtons points down at the centre of mass, a distance x from A. Dimension lines show x from A to the weight and 6 metres from A to B.',
    length: 6,
    supports: [reaction(0, 'R_A'), reaction(6, '40 N')],
    loads: [load(2.4, '100 N')],
    distances: [span(0, 2.4, 'x'), span(0, 6, '6 m')],
  }),
  'moments-q-centre-load': () => beamFigure('q-centre-load', {
    title: 'A non-uniform rod balanced on a pivot with a load at one end',
    desc: 'A horizontal non-uniform rod AB, 5 metres long, balanced on a pivot labelled C, 1 metre from B. A load of 30 newtons points down at B. The weight of 60 newtons points down at the centre of mass, G, on the other side of C from B. Dimension lines show 1 metre from C to B and AG from A to G.',
    length: 5,
    supports: [pivot(4, 'C')],
    loads: [load(3.5, '60 N'), load(5, '30 N')],
    distances: [span(4, 5, '1 m'), span(0, 3.5, 'AG')],
  }),
  'moments-q-centre-plank': () => beamFigure('q-centre-plank', {
    title: 'A non-uniform plank on supports at its ends',
    desc: 'A horizontal non-uniform plank AB, 3 metres long, resting on supports at both ends. Upward reaction arrows are labelled 58.8 N at A and R_B at B. The weight of the plank points down at its centre of mass G. Dimension lines show AG from A to G and 3 metres from A to B.',
    length: 3,
    supports: [reaction(0, '58.8 N'), reaction(3, 'R_B')],
    loads: [load(1.2, 'W')],
    distances: [span(0, 1.2, 'AG'), span(0, 3, '3 m')],
  }),
  'moments-q-centre-weight': () => beamFigure('q-centre-weight', {
    title: 'A non-uniform rod on supports at its ends, with its centre of mass marked',
    desc: 'A horizontal non-uniform rod AB, 3 metres long, resting on supports at both ends. Upward reaction arrows are labelled R_A at A and 20 N at B. The weight W points down at the centre of mass, 1.2 metres from A. Dimension lines show 1.2 metres from A to the weight and 3 metres from A to B.',
    length: 3,
    supports: [reaction(0, 'R_A'), reaction(3, '20 N')],
    loads: [load(1.2, 'W')],
    distances: [span(0, 1.2, '1.2 m'), span(0, 3, '3 m')],
  }),

  // Flip it
  'moments-flip-load': () => beamFigure('flip-load', {
    title: 'A light rod on two supports with one load whose size and place are not known',
    desc: 'A horizontal light rod AB, 5 metres long, resting on supports at both ends. Upward reaction arrows are labelled 36 N at A and 24 N at B. One load P points down onto the rod at a distance x from A. Dimension lines show x from A to the load and 5 metres from A to B.',
    length: 5,
    supports: [reaction(0, '36 N'), reaction(5, '24 N')],
    loads: [load(2, 'P')],
    distances: [span(0, 2, 'x'), span(0, 5, '5 m')],
  }),
  'moments-q-flip-plank': () => beamFigure('q-flip-plank', {
    title: 'A uniform plank resting on a support at one end and a support nearer the other end',
    desc: 'A horizontal uniform plank AB, 5 metres long, resting on supports at A and at C. An upward reaction arrow labelled R_A is at A and one labelled 100 N is at C. The weight of 120 newtons points down at the middle of the plank. A dimension line shows AC from A to C and 5 metres from A to B.',
    length: 5,
    supports: [reaction(0, 'R_A'), reaction(3, '100 N')],
    loads: [load(2.5, '120 N')],
    distances: [span(0, 3, 'AC'), span(0, 5, '5 m')],
  }),

  // Exam style
  'moments-q-exam-plank': () => beamFigure('q-exam-plank', {
    title: 'A plank on two supports with a boy standing on it',
    desc: 'A horizontal uniform plank AB, 6 metres long, resting on supports at C and D, with C 1 metre from A and D 1 metre from B. Upward reaction arrows are labelled R_C at C and R_D at D. The weight of 240 newtons points down at the middle of the plank and a force of 600 newtons, the boy, points down at 2 metres from A. Dimension lines show 1 metre from A to C, 1 metre from D to B and 2 metres from A to the boy.',
    length: 6,
    supports: [reaction(1, 'R_C'), reaction(5, 'R_D')],
    loads: [load(2, '600 N'), load(3, '240 N')],
    distances: [span(0, 1, '1 m'), span(5, 6, '1 m'), span(0, 2, '2 m')],
  }),

  // Lesson 5: a force at an angle to a rod
  'moments-string-rod': () => rodFigure(rodMeta('string-rod', 'A rod hinged to a wall and held by a string', 'A horizontal rod AB, 2 metres long, hinged to a wall at A. A light string runs from B up to a point on the wall above A, at 40 degrees to the rod, which is marked with an arc at B. The tension T points from B along the string. The weight of 60 newtons points down at the middle of the rod and a load of 20 newtons points down at B. Dimension lines show 1 metre from A to the middle and 2 metres from A to B.'), {
    length: 2,
    wall: true,
    string: { angle: 40 },
    rodPixels: 270,
    arrows: [
      { at: 1, angle: DOWN, onto: true, length: 80, text: '60 N' },
      { at: 2, angle: DOWN, onto: true, length: 80, text: '20 N' },
      { at: 2, angle: 180 - 40, length: 100, labelSide: 'tip', text: 'T' },
    ],
    marks: [{ at: 2, from: LEFT, to: 140, text: `40${DEGREE}`, radius: 70 }],
    distances: [{ from: 0, to: 1, text: '1 m' }, { from: 0, to: 2, text: '2 m' }],
  }),
  'moments-hinge-components': () => rodFigure(rodMeta('hinge-components', 'The forces on the hinged rod, with the hinge force in two parts', 'A horizontal rod AB hinged to a wall at A and held by a light string from B to the wall above A, at 40 degrees to the rod. The tension T points from B along the string. The weight of 60 newtons points down at the middle of the rod and a load of 20 newtons points down at B. At the hinge the wall pushes on the rod with a horizontal part H pointing away from the wall and a vertical part V pointing up.'), {
    length: 2,
    wall: true,
    string: { angle: 40 },
    rodPixels: 270,
    arrows: [
      { at: 1, angle: DOWN, onto: true, length: 80, text: '60 N' },
      { at: 2, angle: DOWN, onto: true, length: 80, text: '20 N' },
      { at: 2, angle: 180 - 40, length: 100, labelSide: 'tip', text: 'T' },
      { at: 0.12, angle: UP, length: 80, text: 'V', unknown: true },
      { at: 0, angle: RIGHT, length: 80, text: 'H', unknown: true, dy: 36 },
    ],
    marks: [{ at: 2, from: LEFT, to: 140, text: `40${DEGREE}`, radius: 70 }],
  }),
  'moments-q-angled-force': () => rodFigure(rodMeta('q-angled-force', 'A force at an angle to a rod pivoted at O', 'A horizontal light rod 1.2 metres long, with a pivot labelled O at its left end. A force of 20 newtons acts on the rod at 0.8 metres from O, pointing down and to the right at 30 degrees below the line of the rod, which is marked with an arc. A dimension line shows 0.8 metres from O to the point where the force acts.'), {
    length: 1.2,
    rodPixels: 360,
    pivotName: 'O',
    arrows: [{ at: 0.8, angle: 330, length: 110, text: '20 N' }],
    marks: [{ at: 0.8, from: RIGHT, to: 330, text: `30${DEGREE}`, radius: 70 }],
    distances: [{ from: 0, to: 0.8, text: '0.8 m' }],
  }),
  'moments-q-string-rod': () => rodFigure(rodMeta('q-string-rod', 'A uniform rod hinged to a wall and held by a string', 'A horizontal uniform rod AB, 3 metres long, hinged to a wall at A. A light string runs from B up to a point on the wall above A, at 20 degrees to the rod, which is marked with an arc at B. The tension T points from B along the string. The weight of 90 newtons points down at the middle of the rod. Dimension lines show 1.5 metres from A to the middle and 3 metres from A to B.'), {
    length: 3,
    wall: true,
    string: { angle: 20 },
    rodPixels: 330,
    arrows: [
      { at: 1.5, angle: DOWN, onto: true, length: 80, text: '90 N' },
      { at: 3, angle: 180 - 20, length: 100, labelSide: 'tip', text: 'T', unknown: true },
    ],
    marks: [{ at: 3, from: LEFT, to: 160, text: `20${DEGREE}`, radius: 90 }],
    distances: [{ from: 0, to: 1.5, text: '1.5 m' }, { from: 0, to: 3, text: '3 m' }],
  }),
  'moments-q-vertical-angle': () => rodFigure(rodMeta('q-vertical-angle', 'A force at an angle to the vertical on a rod pivoted at O', `A horizontal light rod with a pivot labelled O at its left end. A force Q acts on the rod at a distance d from O, pointing up and to the right at an angle ${ALPHA} to the upward vertical, which is marked with an arc. A dimension line shows d from O to the point where the force acts.`), {
    length: 1.5,
    rodPixels: 360,
    pivotName: 'O',
    arrows: [{ at: 1.1, angle: 60, length: 110, text: 'Q', unknown: true }],
    marks: [{ at: 1.1, from: UP, to: 60, text: ALPHA, radius: 70 }],
    distances: [{ from: 0, to: 1.1, text: 'd' }],
  }),
  'moments-q-light-string': () => rodFigure(rodMeta('q-light-string', 'A light rod hinged to a wall, with a load, held by a string', 'A horizontal light rod AB, 2 metres long, hinged to a wall at A. A light string runs from B up to a point on the wall above A, at 40 degrees to the rod, which is marked with an arc at B. The tension T points from B along the string. A load of 70 newtons points down at B. A dimension line shows 2 metres from A to B.'), {
    length: 2,
    wall: true,
    string: { angle: 40 },
    rodPixels: 270,
    arrows: [
      { at: 2, angle: DOWN, onto: true, length: 80, text: '70 N' },
      { at: 2, angle: 180 - 40, length: 100, labelSide: 'tip', text: 'T', unknown: true },
    ],
    marks: [{ at: 2, from: LEFT, to: 140, text: `40${DEGREE}`, radius: 70 }],
    distances: [{ from: 0, to: 2, text: '2 m' }],
  }),
  'moments-q-exam-hinge': () => rodFigure(rodMeta('q-exam-hinge', 'A uniform rod hinged to a wall, with a load, held by a string', 'A horizontal uniform rod AB, 2.4 metres long, hinged to a wall at A. A light string runs from B up to a point on the wall above A, at 50 degrees to the rod, which is marked with an arc at B. The tension T points from B along the string. The weight of 80 newtons points down at the middle of the rod and a load of 30 newtons points down at B. A hinge force H points away from the wall and V points up, both at A. Dimension lines show 1.2 metres from A to the middle and 2.4 metres from A to B.'), {
    length: 2.4,
    wall: true,
    string: { angle: 50 },
    rodPixels: 230,
    arrows: [
      { at: 1.2, angle: DOWN, onto: true, length: 80, text: '80 N' },
      { at: 2.4, angle: DOWN, onto: true, length: 80, text: '30 N' },
      { at: 2.4, angle: 180 - 50, length: 100, labelSide: 'tip', text: 'T', unknown: true },
      { at: 0.12, angle: UP, length: 80, text: 'V', unknown: true },
      { at: 0, angle: RIGHT, length: 80, text: 'H', unknown: true, dy: 36 },
    ],
    marks: [{ at: 2.4, from: LEFT, to: 130, text: `50${DEGREE}`, radius: 66 }],
    distances: [{ from: 0, to: 1.2, text: '1.2 m' }, { from: 0, to: 2.4, text: '2.4 m' }],
  }),

  // Lesson 5: ladders
  'moments-ladder-smooth': () => ladderFigure(rodMeta('ladder-smooth', 'A uniform ladder against a smooth wall', 'A ladder AB leaning against a vertical wall on the right, with its foot A on horizontal ground. The foot is 3 metres from the wall and the top B is 4 metres above the ground. The weight W of 200 newtons points down at the middle of the ladder. The wall pushes on the top with a horizontal force S pointing away from the wall. At the foot the ground pushes up with R and friction F points towards the wall. Dimension lines show 3 metres along the ground, 1.5 metres from the foot to below the middle, and 4 metres up the wall.'), {
    footToWall: 3, height: 4, middleDistance: '1.5 m', footText: '3 m', heightText: '4 m', forces: ['W', 'S', 'R', 'F'],
  }),
  'moments-ladder-person': () => ladderFigure(rodMeta('ladder-person', 'A ladder at 60 degrees with a person on it', 'A uniform ladder AB, 6 metres long, leaning against a smooth vertical wall on the right, at 60 degrees to the horizontal ground, which is marked with an arc at the foot A. The weight W of 240 newtons points down at the middle. A force of 600 newtons, a person, points down at 2 metres along the ladder from A. The wall pushes on the top with S, pointing away from the wall. At the foot the ground pushes up with R and friction F points towards the wall.'), {
    footToWall: 3, height: 3 * Math.sqrt(3), angleText: `60${DEGREE}`, person: { along: 2, text: '600 N' }, forces: ['W', 'S', 'R', 'F'],
  }),
  'moments-q-ladder-wall': () => ladderFigure(rodMeta('q-ladder-wall', 'A uniform ladder against a smooth wall', 'A uniform ladder leaning against a vertical wall on the right, with its foot A on horizontal ground. The foot is 5 metres from the wall and the top is 12 metres above the ground. The weight W of the ladder is 288 newtons, at its middle. The wall pushes on the top with S, pointing away from the wall. At the foot the ground pushes up with R and friction F points towards the wall. Dimension lines show 5 metres along the ground and 12 metres up the wall.'), {
    footToWall: 5, height: 12, footText: '5 m', heightText: '12 m', forces: ['W', 'S', 'R', 'F'],
  }),
  'moments-q-ladder-angle': () => ladderFigure(rodMeta('q-ladder-angle', 'A uniform ladder at 65 degrees to the ground', 'A uniform ladder leaning against a smooth vertical wall on the right, at 65 degrees to the horizontal ground, which is marked with an arc at the foot. The weight of the ladder is 150 newtons, at its middle. The wall pushes on the top with S, pointing away from the wall. At the foot the ground pushes up with R and friction F points towards the wall.'), {
    footToWall: 2.1, height: 4.5035, angleText: `65${DEGREE}`, forces: ['W', 'S', 'R', 'F'],
  }),
  'moments-q-ladder-person': () => ladderFigure(rodMeta('q-ladder-person', 'A ladder at 60 degrees with a person on it', 'A uniform ladder AB, 8 metres long, leaning against a smooth vertical wall on the right, at 60 degrees to the horizontal ground, which is marked with an arc at the foot A. The weight W of the ladder is 100 newtons, at its middle. A force of 500 newtons, a person, points down at 3 metres along the ladder from A. The wall pushes on the top with S, pointing away from the wall. At the foot the ground pushes up with R and friction F points towards the wall.'), {
    footToWall: 4, height: 4 * Math.sqrt(3), angleText: `60${DEGREE}`, person: { along: 3, text: '500 N' }, forces: ['W', 'S', 'R', 'F'],
  }),
  'moments-q-exam-ladder': () => ladderFigure(rodMeta('q-exam-ladder', 'A ladder against a smooth wall', 'A uniform ladder AB, 6.5 metres long, leaning against a smooth vertical wall on the right, with its foot A on rough horizontal ground. The foot is 2.5 metres from the wall and the top B is 6 metres above the ground. The weight W of the ladder is 240 newtons, at its middle. The wall pushes on the top with S, pointing away from the wall. At the foot the ground pushes up with R and friction F points towards the wall. Dimension lines show 2.5 metres along the ground and 6 metres up the wall.'), {
    footToWall: 2.5, height: 6, footText: '2.5 m', heightText: '6 m', forces: ['W', 'S', 'R', 'F'],
  }),
};
