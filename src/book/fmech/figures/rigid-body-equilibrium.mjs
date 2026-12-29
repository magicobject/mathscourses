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
import { angleArc as arcMark, dimension, dot, guideLine, namedArrow, pointAlong, rightAngleMark, sketch, solidLine, surface, toDegrees, words } from '../figure-parts.mjs';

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
  // a span too short to hold its words has them written before it, clear of its two dashed guides
  const [textX, anchor] = toX - fromX < 100 ? [fromX - 12, 'end'] : [(fromX + toX) / 2, 'middle'];
  return `<g class="dimension" data-label="${esc(text)}">${guide(fromX)}${guide(toX)}<line class="axis" x1="${fmt(fromX)}" y1="${y}" x2="${fmt(toX)}" y2="${y}"/>`
    + `<line class="tick" x1="${fmt(fromX)}" y1="${y - 8}" x2="${fmt(fromX)}" y2="${y + 8}"/><line class="tick" x1="${fmt(toX)}" y1="${y - 8}" x2="${fmt(toX)}" y2="${y + 8}"/>`
    + `<text class="svg-t small" x="${fmt(textX)}" y="${y - 12}" text-anchor="${anchor}">${label(text)}</text></g>`;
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
  parts.push(`<text class="svg-t" x="${fmt(footX - 14)}" y="${groundY - 10}" text-anchor="end">A</text><text class="svg-t" x="${WALL_X + 26}" y="${fmt(roughWall ? topY + 32 : topY - 8)}" text-anchor="start">B</text>`);
  const roomBesideWeight = WALL_X - middleX >= 100; // the label is about 90 wide
  parts.push(forceArrow(middleX, middleY, DOWN, 90, weight, { labelAt: roomBesideWeight ? [middleX + 8, middleY + 70, 'start'] : [middleX - 34, middleY - 48, 'end'] }));
  if (!roomBesideWeight) parts.push(`<line class="guide" data-leader="weight" x1="${fmt(middleX - 32)}" y1="${fmt(middleY - 46)}" x2="${fmt(middleX - 3)}" y2="${fmt(middleY - 3)}"/>`);
  parts.push(forceArrow(WALL_X, topY, LEFT, sideLength, 'R_w'));
  if (roughWall) parts.push(forceArrow(WALL_X + 14, topY, UP, 60, 'F_w', { labelAt: [WALL_X + 26, topY - 40, 'start'] }));
  parts.push(forceArrow(footX, groundY, UP, 140, 'R', { labelAt: [footX - 12, groundY - 120, 'end'] }));
  parts.push(forceArrow(footX + 20, groundY - 14, RIGHT, sideLength, 'F', { labelAt: [footX + 14 + sideLength, groundY - 26, 'end'] }));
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
  for (const item of loads) parts.push(forceArrow(x(item.at), rodY - ROD_THICKNESS / 2 - 90, DOWN, 90, item.text, { labelAt: string ? [x(item.at) - 10, rodY - ROD_THICKNESS / 2 - 76, 'end'] : [x(item.at) + 10, rodY - ROD_THICKNESS / 2 - 76, 'start'] }));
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

// ---------- a sloping rod, a climbed ladder ----------

const ROD_ANGLE = toDegrees(Math.atan2(0.6, 0.8)); // sin(theta) = 0.6 and cos(theta) = 0.8, the rods of lesson 2
const slopingRod = (from, to) => `<line class="ladder-rail" x1="${fmt(from[0])}" y1="${fmt(from[1])}" x2="${fmt(to[0])}" y2="${fmt(to[1])}" stroke-linecap="butt" style="stroke:var(--strand,var(--navy));stroke-width:10"/>`;

/** Lesson 2's opening example: a rod 2 m long on rough ground, held by a string at B at right angles to the rod. */
function heldRodFigure(meta) {
  const unit = 200; // drawing units for a metre
  const footA = [170, 370];
  const alongRod = (metres) => pointAlong(footA, metres * unit, ROD_ANGLE);
  const [middle, endB] = [alongRod(1), alongRod(2)];
  return sketch('rod', meta, 720, 510, [
    surface([60, footA[1]], [620, footA[1]], [-12, 14]),
    slopingRod(footA, endB),
    rightAngleMark(endB, ROD_ANGLE + 90, 22),
    namedArrow(endB, ROD_ANGLE + 90, 100, 'T', [-12, 0, 'end']),
    namedArrow(middle, DOWN, 100, '40 N', [14, -14, 'start']),
    namedArrow(footA, UP, 90, 'R', [-14, 20, 'end']),
    namedArrow([footA[0] + 20, footA[1] - 14], RIGHT, 56, 'F', [8, 6, 'start']),
    arcMark(footA, 118, 0, ROD_ANGLE, '\u03b8', { labelRadius: 138 }),
    words([footA[0] - 16, footA[1] - 12], 'A', { anchor: 'end' }),
    words([endB[0] + 14, endB[1] + 4], 'B', { anchor: 'start' }),
    words([alongRod(0.55)[0] - 16, alongRod(0.55)[1] - 18], '1 m', { anchor: 'end', small: true }),
    words([alongRod(1.5)[0] - 16, alongRod(1.5)[1] - 18], '1 m', { anchor: 'end', small: true }),
    dimension([footA[0], footA[1] + 20], [middle[0], footA[1] + 20], -56, '1 cos \u03b8 = 0.8 m', [0, 36, 'middle']),
  ], `data-length="2" data-slope="${fmt(ROD_ANGLE)}"`);
}

/**
 * The moment arm of a force at B on a sloping rod 3 m long: the line of action is dashed, and the arm runs from A to meet it
 * at a right angle. `force` is 'vertical' (down) or 'horizontal' (to the left).
 */
function momentArmFigure(meta, { force, forceLabel, armLabel }) {
  const unit = 150;
  const isVertical = force === 'vertical';
  const endA = [isVertical ? 150 : 270, isVertical ? 350 : 380];
  const endB = pointAlong(endA, 3 * unit, ROD_ANGLE);
  const foot = isVertical ? [endB[0], endA[1]] : [endA[0], endB[1]];
  const parts = isVertical
    ? [guideLine([endB[0], endB[1] - 40], foot), dimension(endA, foot, 0, armLabel, [0, 40, 'middle']), rightAngleMark(foot, 90),
      namedArrow(endB, DOWN, 110, forceLabel, [16, -20, 'start']), arcMark(endA, 70, 0, ROD_ANGLE, '\u03b8')]
    : [guideLine([endB[0] + 50, endB[1]], foot), dimension(endA, foot, 0, armLabel, [-20, 8, 'end']), rightAngleMark(foot, 270),
      namedArrow(endB, LEFT, 110, forceLabel, [0, -18, 'middle']), guideLine(endA, [endA[0] + 240, endA[1]]), arcMark(endA, 70, 0, ROD_ANGLE, '\u03b8')];
  return sketch('rod', meta, 720, isVertical ? 420 : 430, [
    parts[0], slopingRod(endA, endB), parts.slice(1),
    words([pointAlong(endA, 1.5 * unit, ROD_ANGLE)[0] - 18, pointAlong(endA, 1.5 * unit, ROD_ANGLE)[1] - 18], '3 m', { anchor: 'end', small: true }),
    words([endA[0] - 14, endA[1] + (isVertical ? 8 : 30)], 'A', { anchor: 'end' }),
    words(isVertical ? [endB[0] - 14, endB[1] - 14] : [endB[0] + 12, endB[1] - 14], 'B', { anchor: isVertical ? 'end' : 'start' }),
  ], `data-length="3" data-slope="${fmt(ROD_ANGLE)}" data-force-direction="${force}"`);
}

const DRAWN_CLIMB = 3; // metres up the 10 m ladder where the person is drawn: below the 5.4 m at which it slips, and not that answer

/** Lesson 5's ladder, 10 m long with its foot 6 m from the wall and its top 8 m up, with a person a distance d from A. */
function climbedLadderFigure(meta) {
  const unit = 50;
  const groundY = 470;
  const foot = [190, groundY];
  const wallX = foot[0] + 6 * unit;
  const top = [wallX, groundY - 8 * unit];
  const alongLadder = (metres) => [foot[0] + metres * 0.6 * unit, groundY - metres * 0.8 * unit];
  const [middle, person] = [alongLadder(5), alongLadder(DRAWN_CLIMB)];
  const slope = toDegrees(Math.atan2(8, 6));
  return sketch('ladder', meta, 720, groundY + 182, [
    surface([50, groundY], [wallX + 20, groundY], [-12, 14]),
    surface([wallX, top[1] - 34], [wallX, groundY], [16, 12]),
    slopingRod(foot, top),
    dimension(foot, person, 74, 'd', [-14, -8, 'end'], { guideGap: [56, 14] }),
    dot(person),
    namedArrow(middle, DOWN, 80, '160 N', [14, -22, 'start']),
    namedArrow(person, DOWN, 70, '800 N', [14, -10, 'start']),
    namedArrow(top, LEFT, 110, 'R_w', [-10, 8, 'end']),
    namedArrow(foot, UP, 104, 'R', [12, 14, 'start']),
    namedArrow([foot[0] + 20, groundY - 14], RIGHT, 100, 'F', [8, 6, 'start']),
    arcMark(foot, 52, 0, slope, '\u03b8', { labelRadius: 78, labelAngle: 32 }),
    words([foot[0] - 14, groundY - 10], 'A', { anchor: 'end' }),
    words([wallX + 28, top[1] - 14], 'B', { anchor: 'start' }),
    dimension([foot[0], groundY + 20], [middle[0], groundY + 20], -92, '3 m', [0, -10, 'middle']),
    dimension([foot[0], groundY + 20], [person[0], groundY + 20], -40, '0.6 d', [0, -10, 'middle']),
    dimension([foot[0], groundY + 20], [wallX, groundY + 20], -144, '6 m', [0, -10, 'middle']),
    dimension([wallX, groundY], top, -70, '8 m', [14, 8, 'start'], { guideGap: 24 }),
  ], `data-foot-to-wall="6" data-height="8" data-wall="smooth" data-person-at="${DRAWN_CLIMB}"`);
}

/** Lesson 6's rod: 3 m long, hinged to the ground at A at 30 degrees, resting on a smooth peg C, 2 m from A. */
function peggedRodFigure(meta) {
  const unit = 160;
  const slope = 30;
  const hinge = [140, 390];
  const alongRod = (metres) => pointAlong(hinge, metres * unit, slope);
  const [middle, contact, endB] = [alongRod(1.5), alongRod(2), alongRod(3)];
  const peg = pointAlong(contact, 15, slope - 90);
  return sketch('rod', meta, 720, 510, [
    surface([50, hinge[1]], [640, hinge[1]], [-12, 14]),
    dimension(hinge, contact, 118, '2 m', [-10, -12, 'end'], { guideGap: [52, 14] }),
    slopingRod(hinge, endB),
    `<circle class="support-wheel" cx="${fmt(hinge[0])}" cy="${fmt(hinge[1])}" r="8"/>`,
    `<circle class="support-wheel" data-peg="C" cx="${fmt(peg[0])}" cy="${fmt(peg[1])}" r="10"/>`,
    rightAngleMark(contact, slope, 20),
    namedArrow(contact, slope + 90, 92, 'R_C', [22, 14, 'start']),
    namedArrow(middle, DOWN, 90, '90 N', [14, -10, 'start']),
    namedArrow(hinge, UP, 86, 'Y', [-14, 20, 'end']),
    namedArrow([hinge[0] + 18, hinge[1] - 14], RIGHT, 72, 'X', [8, 6, 'start']),
    arcMark(hinge, 132, 0, slope, '30\u00b0', { labelRadius: 168 }),
    words([hinge[0] - 18, hinge[1] - 14], 'A', { anchor: 'end' }),
    words([endB[0] + 12, endB[1] + 4], 'B', { anchor: 'start' }),
    words([peg[0] + 18, peg[1] + 24], 'C', { anchor: 'start' }),
    dimension([hinge[0], hinge[1] + 20], [middle[0], hinge[1] + 20], -50, '1.5 cos 30\u00b0 m', [0, 36, 'middle']),
  ], `data-length="3" data-slope="${slope}" data-peg-at="2"`);
}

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

/** Figures drawn with the shared parts (figure-parts.mjs), which already ask for the larger phone text. */
const PARTS_FIGURES = {
  'rigid-body-equilibrium-held-rod': () => heldRodFigure({
    id: 'rigid-body-equilibrium-held-rod',
    title: 'A sloping rod on rough ground, held by a string at right angles to it, with the forces on it',
    desc: 'A rod A B, 2 metres long, slopes up to the right at an angle theta to the ground, with A on rough horizontal ground. The ground pushes up on A with the force R, and its friction F acts on A to the right. The weight, 40 newtons, acts down at the middle, 1 metre from A. The tension T acts on B, up and to the left, and a small square marks the right angle between it and the rod. A dimension line below the ground shows the moment arm of the weight about A: the horizontal distance from A to below the middle, 1 times cos theta, which is 0.8 metres.',
  }),
  'rigid-body-equilibrium-arm-vertical': () => momentArmFigure({
    id: 'rigid-body-equilibrium-arm-vertical',
    title: 'The moment arm about A of a vertical force at the end of a sloping rod',
    desc: 'A rod A B, 3 metres long, slopes up to the right at an angle theta to the horizontal. A force of 20 newtons acts straight down at B. Its line of action is dashed, and runs down until it is level with A. The moment arm is the horizontal line from A to that dashed line, meeting it at a right angle. It is labelled 3 cos theta, which is 2.4 metres, and it is shorter than the rod.',
  }, { force: 'vertical', forceLabel: '20 N', armLabel: '3 cos \u03b8 = 2.4 m' }),
  'rigid-body-equilibrium-arm-horizontal': () => momentArmFigure({
    id: 'rigid-body-equilibrium-arm-horizontal',
    title: 'The moment arm about A of a horizontal force at the end of the same rod',
    desc: 'The same rod A B, 3 metres long, sloping up to the right at an angle theta to the horizontal. A force of 15 newtons acts horizontally at B, to the left. Its line of action is dashed, and runs across until it is directly above A. The moment arm is the vertical line from A up to that dashed line, meeting it at a right angle. It is labelled 3 sin theta, which is 1.8 metres.',
  }, { force: 'horizontal', forceLabel: '15 N', armLabel: '3 sin \u03b8 = 1.8 m' }),
  'rigid-body-equilibrium-climber': () => climbedLadderFigure({
    id: 'rigid-body-equilibrium-climber',
    title: 'A ladder against a smooth wall with a person part of the way up, and the forces on the ladder',
    desc: 'A ladder A B with its foot A on rough ground, 6 metres from a smooth vertical wall, and its top B against the wall, 8 metres up. A dot marks the person, a distance d from A measured along the ladder. The ladder\u2019s weight, 160 newtons, acts down at its middle, and the person\u2019s weight, 800 newtons, acts down at the dot. The ground pushes up on A with the force R, and its friction F acts towards the wall. The wall pushes on B with the force R w, away from the wall. Dimension lines below the ground show the horizontal distances from A: 0.6 d to the person\u2019s weight, 3 metres to the ladder\u2019s weight, and 6 metres to the wall. The person is drawn at one possible place, not at the greatest distance.',
  }),
  'rigid-body-equilibrium-peg': () => peggedRodFigure({
    id: 'rigid-body-equilibrium-peg',
    title: 'A rod hinged to the ground and resting on a smooth peg, with the forces on it',
    desc: 'A rod A B slopes up to the right at 30 degrees to the ground, hinged to the ground at A. It rests on a smooth peg C under the rod, 2 metres from A along the rod. The push of the peg, R C, acts on the rod at C, up and to the left, and a small square marks the right angle between it and the rod. The weight, 90 newtons, acts down at the middle. The force at the hinge is drawn as two parts: X, horizontal, to the right, and Y, vertical, up. A dimension line below the ground shows the moment arm of the weight about A: the horizontal distance from A to below the middle, 1.5 cos 30 degrees.',
  }),
};

/** Every figure on this page; the ones drawn in this file get the larger phone text (see largerTextOnPhones in figure-lib.mjs). */
/** Lesson 8's couple: two forces in newtons a distance apart in metres, and the three points moments are taken about, measured from the first force. */
export const COUPLE_POINTS = Object.freeze({ force: 6, apart: 0.5, points: [0, 0.25, -0.2] });

/** The same couple three times, each time with the arms from a different point P. */
function couplePointsFigure(meta) {
  const { force, apart, points } = COUPLE_POINTS;
  const [firstX, unit, rowHeight, arrow] = [230, 640, 210, 84];
  const x = (metres) => firstX + metres * unit;
  const row = (place, index) => {
    const y = 126 + rowHeight * index;
    const arms = [0, apart].map((at) => [at, Math.abs(at - place)]).filter(([, arm]) => arm > 0);
    const isOneSided = place < 0;
    return [
      solidLine([x(-0.2) - 14, y], [x(apart) + 30, y], 'line'),
      namedArrow([x(0), y], UP, arrow, `${force} N`, [14, 20, 'start']), namedArrow([x(apart), y - arrow], DOWN, arrow, `${force} N`, [14, 20 - arrow, 'start']),
      arms.map(([at, arm], order) => dimension([x(Math.min(place, at)), y], [x(Math.max(place, at)), y], isOneSided ? -26 - 40 * order : -30, `${Math.round(arm * 100) / 100} m`, [0, 30, 'middle'])),
      dot([x(place), y], 9), words([x(place) - 16, y - 16], `P_${index + 1}`, { anchor: 'end' }),
    ];
  };
  return sketch('couplePoints', meta, 720, 126 + rowHeight * 2 + 110, points.map(row), `data-force="${force}" data-apart="${apart}" data-points="${points.join(',')}"`);
}

/** Lesson 1's plank, 3 m long, on vertical strings at A and at C, with the distances that the moments use. */
function plankOnStringsFigure(meta) {
  const [endA, metre, plankY, ceilingY] = [96, 176, 220, 40];
  const x = (metres) => endA + metres * metre;
  const [middle, stringC, endB] = [1.5, 2, 3];
  const row = plankY + 160;
  return sketch('plank', meta, 720, 430, [
    surface([50, ceilingY], [670, ceilingY], [12, -14]),
    solidLine([x(0), ceilingY], [x(0), plankY], 'string'), solidLine([x(stringC), ceilingY], [x(stringC), plankY], 'string'),
    `<rect class="beam-bar" x="${x(0)}" y="${plankY - 8}" width="${endB * metre}" height="16"/>`,
    namedArrow([x(0), plankY - 8], UP, 100, 'T_A', [16, 30, 'start']), namedArrow([x(stringC), plankY - 8], UP, 100, 'T_C', [16, 30, 'start']),
    namedArrow([x(middle), plankY + 8], DOWN, 100, '90 N', [-16, -6, 'end']),
    words([x(0) - 16, plankY + 34], 'A', { anchor: 'end' }), words([x(stringC) + 14, plankY + 42], 'C', { anchor: 'start' }), words([x(endB) + 14, plankY + 34], 'B', { anchor: 'start' }),
    guideLine([x(0), plankY + 12], [x(0), row]), guideLine([x(middle), plankY + 112], [x(middle), row]), guideLine([x(stringC), plankY + 12], [x(stringC), row]), guideLine([x(endB), plankY + 12], [x(endB), row]),
    [[0, middle], [middle, stringC], [stringC, endB]].map(([from, to]) => dimension([x(from), row], [x(to), row], 0, `${to - from} m`, [0, 36, 'middle'], { guides: false })),
  ], `data-length="${endB}" data-weight-at="${middle}" data-string-at="${stringC}"`);
}

/** Lesson 7: the hinge's force on the rod, and beside it the triangle of its two parts, to one scale and at one angle. */
export const HINGE_PARTS = Object.freeze({ across: 40, up: 30 });
function hingeForceFigure(meta) {
  const { across, up } = HINGE_PARTS;
  const newton = 4.6;
  const size = Math.hypot(across, up);
  const angle = toDegrees(Math.atan2(up, across));
  const baseY = 250;
  const [hinge, corner] = [[60, baseY], [395, baseY]];
  const foot = [corner[0] + across * newton, baseY];
  const halfway = pointAlong(corner, (size * newton) / 2, angle);
  return sketch('hingeForce', meta, 720, 330, [
    surface([hinge[0], 40], [hinge[0], 310], [-18, 12]),
    `<rect class="beam-bar" x="${hinge[0]}" y="${baseY - 8}" width="270" height="16"/>`,
    words([hinge[0] + 12, baseY + 42], 'A', { anchor: 'start' }), words([hinge[0] + 270, baseY + 42], 'B'),
    namedArrow(hinge, angle, size * newton, `${size} N`, [0, -14, 'middle']), `<circle class="support-wheel" cx="${hinge[0]}" cy="${hinge[1]}" r="8"/>`,
    arcMark(hinge, 84, 0, angle, `${angle.toFixed(1)}\u00b0`, { labelRadius: 134 }),
    namedArrow(corner, RIGHT, across * newton, `${across} N`, [(-across * newton) / 2, 38, 'middle']),
    namedArrow(foot, UP, up * newton, `${up} N`, [16, (up * newton) / 2 + 8, 'start']),
    namedArrow(corner, angle, size * newton, `${size} N`, [halfway[0] - corner[0] - across * newton - 18, halfway[1] - baseY + up * newton - 12, 'end']),
    rightAngleMark(foot, 90, 30),
    arcMark(corner, 60, 0, angle, `${angle.toFixed(1)}\u00b0`, { labelRadius: 104 }),
  ], `data-across="${across}" data-up="${up}" data-size="${size}"`);
}

export const FIGURES = {
  ...Object.fromEntries(Object.entries(DRAWN_FIGURES).map(([name, draw]) => [name, () => largerTextOnPhones(draw())])),
  ...PARTS_FIGURES,

  // ---- lesson 8: the moment of a couple about three points ----
  'rigid-body-equilibrium-couple-points': () => couplePointsFigure({
    id: 'rigid-body-equilibrium-couple-points',
    title: 'Two 6 newton forces 0.5 metres apart, with the arm of each force from three different points',
    desc: 'The same picture three times: a straight spanner with a force of 6 newtons up at one place and a force of 6 newtons down 0.5 metres to the right of it. In the first, the point P 1 is where the first force acts, and the arm of the other force is 0.5 metres. In the second, P 2 is half way between the forces, and each arm is 0.25 metres. In the third, P 3 is 0.2 metres to the left of the first force, and the arms are 0.2 metres and 0.7 metres.',
  }),

  // ---- lesson 1: a plank on two strings ----
  'rigid-body-equilibrium-plank': () => plankOnStringsFigure({
    id: 'rigid-body-equilibrium-plank',
    title: 'A plank hanging from two vertical strings, one at an end and one a metre from the other end',
    desc: 'A horizontal plank from A on the left to B on the right hangs from a ceiling by two vertical strings, one at A and one at C. Upward arrows along the strings are labelled T with subscript A and T with subscript C. A downward arrow labelled 90 N, the weight, is at the middle of the plank. Below the plank the distances are marked: 1.5 metres from A to the weight, 0.5 metres from the weight to C and 1 metre from C to B.',
  }),

  // ---- lesson 7: the two parts of the hinge's force ----
  'rigid-body-equilibrium-hinge-force': () => hingeForceFigure({
    id: 'rigid-body-equilibrium-hinge-force',
    title: 'The force of a hinge on a rod, and the right-angled triangle of its two parts',
    desc: 'On the left a horizontal rod from A at a wall to B. One arrow labelled 50 N starts at the hinge A and points away from the wall and upwards, at 36.9 degrees to the rod. On the right the same arrow is the longest side of a right-angled triangle: an arrow labelled 40 N goes across and an arrow labelled 30 N goes up from its end, and the angle between the 40 N side and the 50 N side is 36.9 degrees.',
  }),
};
