// Figures for the Moments and rigid bodies topic page (src/pages/courses/a-level-mechanics/moments.html).
// Every figure here is drawn in this file, from the same classes as the library's figures (beam-bar, force-arrow, ground,
// angle-mark, guide, axis, tick), because a beam needs three things the library's beam() does not offer: arrows whose lengths
// are in proportion, the ends and the centre of mass lettered, and a position that is a question's unknown.
//  - W is the weight of the rod, plank or ladder itself; a load that hangs on it is written as its size, or as P when the
//    question asks for it. In a beam figure A is the left end and B the right end (they are lettered), and a reaction's
//    letter names its support (R_C is the reaction at C). The wall's push on a ladder is R_w (w for wall).
//  - Arrow lengths (plan section 7a): where a figure gives the size of a force, the arrow is in proportion (the biggest known
//    force is MAX_ARROW long, none shorter than MIN_ARROW so that its head shows). A force that is not known is drawn at
//    UNKNOWN_ARROW, longer than every known one, so that an unknown never looks smaller than a force it must beat; a force
//    that is the biggest on the figure (a string's tension, a ladder's reaction) is drawn at LARGEST_ARROW.
//  - A figure on a question never gives the answer. An unknown force is drawn at a neutral length, and an unknown position
//    (where a load, a support or the centre of mass is) at a place that is not the answer, with no data-at, data-from or
//    data-to for it, and the description says the figure is not to scale.
//  - Directions are degrees anticlockwise from the right (0 right, 90 up, 180 left, 270 down).
import { label } from '../../alevel/figure-lib.mjs';

const DEGREE = String.fromCharCode(176);
const ALPHA = String.fromCharCode(945);
const fmt = (n) => (Math.round(n * 100) / 100).toString();
const esc = (t) => String(t).replaceAll('&', '&amp;').replaceAll('<', '&lt;').replaceAll('>', '&gt;').replaceAll('"', '&quot;');
const radians = (degrees) => (degrees * Math.PI) / 180;
const polar = (x, y, distance, angle) => [x + distance * Math.cos(radians(angle)), y - distance * Math.sin(radians(angle))];

const RIGHT = 0;
const UP = 90;
const LEFT = 180;
const DOWN = 270;

// ---------- the pieces every figure uses ----------

const ARROWHEAD_LENGTH = 20;
const ARROWHEAD_HALF_WIDTH = 8;
const MAX_ARROW = 110;
const MIN_ARROW = 36;
const UNKNOWN_ARROW = 130;
const LARGEST_ARROW = 150;
const NOT_TO_SCALE = ' The figure is not drawn to scale.';

/** The arrow length in pixels for each of `forces` ({ force?: number (newtons), largest?: boolean }), in proportion. */
function arrowLengths(forces, maxArrow = MAX_ARROW) {
  const biggestKnown = Math.max(0, ...forces.filter((f) => typeof f.force === 'number').map((f) => f.force));
  return forces.map((f) => (typeof f.force === 'number'
    ? Math.max(MIN_ARROW, Math.round((maxArrow * f.force) / biggestKnown))
    : (f.largest ? LARGEST_ARROW : UNKNOWN_ARROW)));
}

function wrapFigure(name, { id, title, desc, notToScale = false }, width, height, body, extra = '') {
  if (!title || !desc) throw new Error(`${name} "${id}": a figure needs a title and a desc`);
  const fullDesc = notToScale ? desc + NOT_TO_SCALE : desc;
  return `<svg class="graph-svg mech-fig" data-figure="${name}"${extra} viewBox="0 0 ${width} ${fmt(height)}" role="img" aria-labelledby="${id}-t ${id}-d" xmlns="http://www.w3.org/2000/svg"><title id="${id}-t">${esc(title)}</title><desc id="${id}-d">${esc(fullDesc)}</desc>${body}</svg>`;
}

/**
 * A force arrow from its tail (x, y) in direction `angle`, `length` pixels long. The label sits beyond the tip, unless
 * `labelAbove` (above the tail), `labelBelow` (below the tail), `labelMid` ('tip-above': above the tip of a horizontal
 * arrow) or `labelSide` ('tail-right', 'tip', 'left', 'right', 'left-low') places it.
 */
function forceArrow(x, y, angle, length, text, { unknown = false, labelAbove = false, labelBelow = false, labelMid = null, labelSide = null } = {}) {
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
  if (labelAbove) [textX, textY, anchor] = [x, y - 12, 'middle'];
  else if (labelBelow) [textX, textY, anchor] = [x, y + 28, 'middle'];
  else if (labelMid === 'tip-above') [textX, textY, anchor] = [tipX - 6, y - 10, 'end']; // a horizontal arrow near a wall: its label above its tip, on the side away from the wall
  else if (labelMid === 'above-shaft') [textX, textY, anchor] = [(x + tipX) / 2, y - 14, 'middle']; // over the middle of a level arrow, clear of whatever lies past its tip
  else if (labelSide === 'mid-right') [textX, textY, anchor] = [x + 10, y + length / 2 + 5, 'start']; // a long load pointing down onto a rod under a steep string: beside the middle of its shaft, below the string
  else if (labelSide === 'mid-left') [textX, textY, anchor] = [x - 10, y + length / 2 + 5, 'end']; // beside the middle of the shaft, on the side away from the string and the angle
  else if (labelSide === 'tip-right') [textX, textY, anchor] = [tipX + 10, tipY + 22, 'start']; // a load whose tip is on a rising ladder: below and to the right, clear of the rail
  else if (labelSide === 'tail-right') [textX, textY, anchor] = [x + 10, y - 4, 'start']; // a load pointing down onto a rod: beside its tail
  else if (labelSide === 'tail-left') [textX, textY, anchor] = [x - 6, y - 12, 'end'];
  else if (labelSide === 'tip') [textX, textY, anchor] = [tipX - 8, tipY + 14, 'end']; // a string pulling up and to the left: below and to the left of its tip, inside the angle and off the string
  else if (labelSide === 'left-low') [textX, textY, anchor] = [tipX - 17, tipY + 20, 'end']; // clear of the arrowhead in wider lettering too
  else if (labelSide) [textX, textY, anchor] = [tipX + (labelSide === 'left' ? -12 : 12), tipY - 24, labelSide === 'left' ? 'end' : 'start'];
  return `<g class="force-arrow-group" data-force="${esc(text)}" data-angle="${fmt(((angle % 360) + 360) % 360)}" data-kind="force"${unknown ? ' data-unknown="true"' : ''}>`
    + `<line class="force-arrow" x1="${fmt(x)}" y1="${fmt(y)}" x2="${fmt(baseX)}" y2="${fmt(baseY)}"/>`
    + `<polygon class="arrowhead force-head" points="${fmt(tipX)},${fmt(tipY)} ${fmt(leftX)},${fmt(leftY)} ${fmt(rightX)},${fmt(rightY)}"/>`
    + `<text class="svg-t" x="${fmt(textX)}" y="${fmt(textY)}" text-anchor="${anchor}">${label(text)}</text></g>`;
}

/** An arc about (cx, cy) from direction `from` to direction `to`, labelled beyond its middle. */
function angleArc(cx, cy, from, to, text, radius = 62, labelRadius = radius + 30) {
  const turn = ((((to - from) % 360) + 540) % 360) - 180;
  const [startX, startY] = polar(cx, cy, radius, from);
  const [endX, endY] = polar(cx, cy, radius, from + turn);
  const [textX, textY] = polar(cx, cy, labelRadius, from + turn / 2);
  return `<g class="angle-group" data-from="${fmt(from)}" data-to="${fmt(to)}" data-label="${esc(text)}"><path class="angle-mark" d="M${fmt(startX)} ${fmt(startY)} A${radius} ${radius} 0 0 ${turn > 0 ? 0 : 1} ${fmt(endX)} ${fmt(endY)}"/>`
    + `<text class="svg-t small" x="${fmt(textX)}" y="${fmt(textY + 7)}" text-anchor="middle">${label(text)}</text></g>`;
}

/**
 * A dimension line from pixel x `fromX` to `toX` on the row at `y`, with end ticks and a dashed guide from `guideTop` to each
 * end. `data` is the attributes that say which positions it joins (left out when an end is an unknown).
 */
function dimensionLine(fromX, toX, y, text, guideTop, data = '', fromGuideTop = guideTop, textAfter = false) {
  const guide = (px, top = guideTop) => `<line class="guide" x1="${fmt(px)}" y1="${fmt(top)}" x2="${fmt(px)}" y2="${fmt(y + 8)}"/>`;
  return `<g class="dimension"${data} data-label="${esc(text)}">${guide(fromX, fromGuideTop)}${guide(toX)}<line class="axis" x1="${fmt(fromX)}" y1="${y}" x2="${fmt(toX)}" y2="${y}"/>`
    + `<line class="tick" x1="${fmt(fromX)}" y1="${y - 8}" x2="${fmt(fromX)}" y2="${y + 8}"/><line class="tick" x1="${fmt(toX)}" y1="${y - 8}" x2="${fmt(toX)}" y2="${y + 8}"/>`
    + `<text class="svg-t small" x="${fmt(textAfter ? toX + 12 : (fromX + toX) / 2)}" y="${textAfter ? y + 10 : y - 12}" text-anchor="${textAfter ? 'start' : 'middle'}">${label(text)}</text></g>`;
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

// ---------- a horizontal beam on supports ----------

const BEAM_LEFT = 90;
const BEAM_RIGHT = 630;
const BEAM_THICKNESS = 18;
const SUPPORT_HEIGHT = 44;

const reaction = (at, name, extra = {}) => ({ at, kind: 'reaction', label: name, ...extra });
const pivot = (at, name) => ({ at, kind: 'pin', label: name });
const load = (at, name, extra = {}) => ({ at, label: name, ...extra });
const span = (from, to, name, extra = {}) => ({ from, to, label: name, ...extra });
const centre = (at, name, extra = {}) => ({ at, label: name, ...extra });
// an extra of { force: 120 } gives the size in newtons (the arrow is drawn in proportion); { atUnknown: true } (or
// fromUnknown / toUnknown) says the position is the answer, so the figure draws it somewhere else and does not record it.

/**
 * A horizontal beam of `length` metres. `supports`: pivots (a triangle) and reactions (an upward arrow with its label); `loads`:
 * arrows pointing down onto the beam; `distances`: dimension lines on rows below; `centres`: a lettered point on the bar (G).
 * The ends are lettered A and B. `notToScale`: the figure draws an unknown position, so its description says so.
 * `notes`: [{ at, text }] words on a row under the dimension lines, centred under that position.
 */
function beamFigure(id, { title, desc, length, supports = [], loads = [], distances = [], centres = [], notes = [], notToScale = false }) {
  const x = (metres) => BEAM_LEFT + (metres / length) * (BEAM_RIGHT - BEAM_LEFT);
  const reactions = supports.filter((support) => support.kind === 'reaction');
  const arrows = [...loads, ...reactions];
  const lengthOf = new Map(arrows.map((arrow, index) => [arrow, arrowLengths(arrows)[index]]));
  const beamTop = Math.max(0, ...loads.map((l) => lengthOf.get(l))) + 62;
  const beamBottom = beamTop + BEAM_THICKNESS;
  const at = (item, unknown) => (unknown ? '' : ` data-at="${item.at}"`);
  const parts = [`<rect class="beam-bar" x="${BEAM_LEFT}" y="${beamTop}" width="${BEAM_RIGHT - BEAM_LEFT}" height="${BEAM_THICKNESS}"/>`];
  parts.push(`<text class="svg-t" data-end="A" x="${BEAM_LEFT - 14}" y="${beamTop + 14}" text-anchor="end">A</text>`);
  parts.push(`<text class="svg-t" data-end="B" x="${BEAM_RIGHT + 14}" y="${beamTop + 14}" text-anchor="start">B</text>`);
  const guideStarts = new Map();
  let reactionTail = beamBottom;
  for (const support of supports) {
    const sx = x(support.at);
    const data = `${at(support, support.atUnknown)} data-kind="${support.kind}" data-label="${esc(support.label ?? '')}"`;
    if (support.kind === 'pin') {
      const base = beamBottom + SUPPORT_HEIGHT;
      parts.push(`<g class="beam-support"${data}><polygon class="support-triangle" points="${fmt(sx)},${beamBottom} ${fmt(sx - 26)},${base} ${fmt(sx + 26)},${base}"/><text class="svg-t small" x="${fmt(sx)}" y="${base + 30}" text-anchor="middle">${label(support.label)}</text></g>`);
      guideStarts.set(support.at, base + 40);
    } else {
      const tail = beamBottom + lengthOf.get(support);
      reactionTail = Math.max(reactionTail, tail);
      parts.push(`<g class="beam-support"${data}>${forceArrow(sx, tail, UP, lengthOf.get(support), support.label, { unknown: typeof support.force !== 'number', labelBelow: true })}</g>`);
      guideStarts.set(support.at, tail + 40);
    }
  }
  for (const item of loads) {
    const lx = x(item.at);
    const len = lengthOf.get(item);
    parts.push(`<g class="load"${at(item, item.atUnknown)} data-label="${esc(item.label)}" data-direction="down">${forceArrow(lx, beamTop - len, DOWN, len, item.label, { unknown: typeof item.force !== 'number', labelAbove: true })}</g>`);
  }
  for (const point of centres) {
    const px = x(point.at);
    parts.push(`<g class="beam-point"${at(point, point.atUnknown)} data-label="${esc(point.label)}"><circle class="support-wheel" cx="${fmt(px)}" cy="${beamTop + BEAM_THICKNESS / 2}" r="4"/><text class="svg-t small" x="${fmt(px)}" y="${beamBottom + 18}" text-anchor="middle">${label(point.label)}</text></g>`);
  }
  const hasPin = supports.some((s) => s.kind === 'pin');
  const firstRow = reactions.length ? reactionTail + 80 : beamBottom + (hasPin ? SUPPORT_HEIGHT + 90 : 100);
  distances.forEach((distance, row) => {
    const [fromX, toX, y] = [x(distance.from), x(distance.to), firstRow + row * 52];
    const guide = (position, px) => `<line class="guide" x1="${fmt(px)}" y1="${fmt(guideStarts.get(position) ?? beamBottom + 6)}" x2="${fmt(px)}" y2="${y + 8}"/>`;
    const data = `${distance.fromUnknown ? '' : ` data-from="${distance.from}"`}${distance.toUnknown ? '' : ` data-to="${distance.to}"`}`;
    parts.push(`<g class="dimension"${data} data-label="${esc(distance.label)}">${guide(distance.from, fromX)}${guide(distance.to, toX)}`
      + `<line class="axis" x1="${fmt(fromX)}" y1="${y}" x2="${fmt(toX)}" y2="${y}"/>`
      + `<line class="tick" x1="${fmt(fromX)}" y1="${y - 8}" x2="${fmt(fromX)}" y2="${y + 8}"/><line class="tick" x1="${fmt(toX)}" y1="${y - 8}" x2="${fmt(toX)}" y2="${y + 8}"/>`
      + `<text class="svg-t small" x="${fmt(distance.textAfter === true ? toX + 12 : (fromX + toX) / 2)}" y="${distance.textAfter === true ? y + 2 : y - 12}" text-anchor="${distance.textAfter === true ? 'start' : 'middle'}">${label(distance.label)}</text></g>`);
  });
  const noteY = firstRow + distances.length * 52 - 4;
  for (const note of notes) parts.push(`<text class="svg-t small" x="${fmt(x(note.at))}" y="${noteY}" text-anchor="middle">${label(note.text)}</text>`);
  const height = firstRow + Math.max(distances.length, 1) * 52 + 10 + (notes.length ? 30 : 0);
  return wrapFigure('beam', { id: `moments-${id}`, title, desc, notToScale }, 720, height, parts.join(''), ` data-length="${length}"`);
}

// ---------- a horizontal rod with forces at angles (a hinge on a wall, or a pivot) ----------

const ROD_LEFT = 150;
const ROD_THICKNESS = 18;

/**
 * A horizontal rod of `length` metres drawn `rodPixels` long. `wall`: a wall at its left end, the rod hinged to it (A is the
 * hinge), and `string`: { angle } a light string from the rod's right end to a point on the wall above the hinge, at
 * `angle` degrees to the rod. `pivotName`: a pivot triangle at the left end. `arrows`: [{ at (metres from the left end),
 * angle, text, force? (newtons, for the length), unknown?, largest?, onto? (a load that points down onto the rod), dy?,
 * labelSide? }]. `marks`: [{ at, from, to, text, radius }]. `distances`: [{ from, to, text, belowPivotName? }] on rows below
 * (`belowPivotName`: the dashed guide at the `from` end starts under the pivot's name, so it does not run through it).
 * `verticalGuide`: { at } a dashed vertical line up from the rod there (the line an angle is measured from).
 */
function rodFigure(meta, { length, rodPixels = 380, wall = false, string = null, pivotName = null, arrows = [], marks = [], distances = [], verticalGuide = null }) {
  const rise = string ? rodPixels * Math.tan(radians(string.angle)) : 0;
  const rodY = string ? 80 + rise : 170;
  const rodRight = ROD_LEFT + rodPixels;
  const x = (metres) => ROD_LEFT + (metres / length) * rodPixels;
  const lengths = arrowLengths(arrows.map((arrow) => ({ force: arrow.unknown ? undefined : arrow.force, largest: arrow.largest })));
  const parts = [];
  if (wall) parts.push(hatchedLine(ROD_LEFT, rodY - rise - 40, ROD_LEFT, rodY + 90, [-18, 12]));
  if (string) parts.push(`<line class="string" x1="${ROD_LEFT}" y1="${fmt(rodY - rise)}" x2="${rodRight}" y2="${rodY}"/>`);
  parts.push(`<rect class="beam-bar" x="${ROD_LEFT}" y="${rodY - ROD_THICKNESS / 2}" width="${rodPixels}" height="${ROD_THICKNESS}"/>`);
  if (pivotName) {
    parts.push(`<g class="beam-support"><polygon class="support-triangle" points="${ROD_LEFT},${rodY + ROD_THICKNESS / 2} ${ROD_LEFT - 26},${rodY + 54} ${ROD_LEFT + 26},${rodY + 54}"/><text class="svg-t small" x="${ROD_LEFT}" y="${rodY + 86}" text-anchor="middle">${label(pivotName)}</text></g>`);
  }
  if (wall) parts.push(`<circle class="support-wheel" cx="${ROD_LEFT}" cy="${rodY}" r="8"/>`);
  if (verticalGuide) parts.push(`<line class="guide" x1="${fmt(x(verticalGuide.at))}" y1="${rodY - ROD_THICKNESS / 2}" x2="${fmt(x(verticalGuide.at))}" y2="${rodY - 170}"/>`);
  let lowest = rodY + (pivotName ? 100 : ROD_THICKNESS / 2 + 30);
  arrows.forEach((arrow, index) => {
    const length_ = arrow.length ?? lengths[index];
    const startX = x(arrow.at);
    // a load that points down onto the rod has its tail above it and its tip on the rod; every other force starts on the rod
    if (arrow.angle === DOWN && arrow.onto) {
      parts.push(forceArrow(startX, rodY - ROD_THICKNESS / 2 - length_, DOWN, length_, arrow.text, { unknown: arrow.unknown, labelSide: arrow.labelSide ?? 'tail-right' }));
    } else {
      const [, tipY] = polar(startX, rodY + (arrow.dy ?? 0), length_, arrow.angle);
      parts.push(forceArrow(startX, rodY + (arrow.dy ?? 0), arrow.angle, length_, arrow.text, { unknown: arrow.unknown, labelSide: arrow.labelSide ?? null }));
      lowest = Math.max(lowest, tipY + 34);
    }
  });
  for (const mark of marks) parts.push(angleArc(x(mark.at), rodY, mark.from, mark.to, mark.text, mark.radius, mark.labelRadius));
  distances.forEach((distance, row) => {
    const rowY = lowest + 30 + row * 52;
    const guideTop = rodY + ROD_THICKNESS / 2 + 6;
    parts.push(dimensionLine(x(distance.from), x(distance.to), rowY, distance.text, guideTop, '', distance.belowPivotName ? rodY + 96 : guideTop, distance.textAfter === true));
  });
  const height = lowest + 30 + Math.max(distances.length, 1) * 52 + (distances.length ? 0 : -30);
  return wrapFigure('rod', meta, 720, height, parts.join(''), ` data-length="${length}"`);
}

/**
 * A force at an angle to a rod that is pivoted at its left end, two ways (they give the same moment). `shows` is 'parts': the
 * force split, dashed, into a part across the rod and a part along it, whose line runs back through the pivot; or
 * 'perpendicular': the force's line of action carried on, and the shortest distance from the pivot to it, at a right angle.
 * The force acts `metres` from the pivot, at `rodAngle` degrees to the rod, up and back towards the pivot.
 */
function forceAtAngle(meta, { metres, newtons, rodAngle, shows }) {
  const [pivotX, rodY, unitsPerMetre] = [140, shows === 'parts' ? 150 : 262, 190];
  const forceX = pivotX + metres * unitsPerMetre;
  const direction = 180 - rodAngle;
  const forceLength = 110; // the length of the longest known force on this page
  const dashedArrow = (x1, y1, x2, y2, name) => {
    const [unitX, unitY] = [Math.sign(x2 - x1), Math.sign(y2 - y1)];
    const [baseX, baseY] = [x2 - unitX * ARROWHEAD_LENGTH, y2 - unitY * ARROWHEAD_LENGTH];
    return `<g class="motion-arrow-group" data-part="${esc(name)}"><line class="motion-arrow" x1="${fmt(x1)}" y1="${fmt(y1)}" x2="${fmt(baseX)}" y2="${fmt(baseY)}"/><polygon class="arrowhead motion-head" points="${fmt(x2)},${fmt(y2)} ${fmt(baseX - unitY * 8)},${fmt(baseY + unitX * 8)} ${fmt(baseX + unitY * 8)},${fmt(baseY - unitX * 8)}"/></g>`;
  };
  const words = (x, y, text, anchor, cls = 'small') => `<text class="svg-t ${cls}" x="${fmt(x)}" y="${fmt(y)}" text-anchor="${anchor}">${label(text)}</text>`;
  const [tipX, tipY] = polar(forceX, rodY, forceLength, direction);
  const parts = [
    `<rect class="beam-bar" x="${pivotX}" y="${rodY - ROD_THICKNESS / 2}" width="${metres * unitsPerMetre + 30}" height="${ROD_THICKNESS}"/>`,
    `<g class="beam-support"><polygon class="support-triangle" points="${pivotX},${rodY + ROD_THICKNESS / 2} ${pivotX - 26},${rodY + 54} ${pivotX + 26},${rodY + 54}"/>${words(pivotX, rodY + 84, 'pivot', 'middle')}</g>`,
  ];
  if (shows === 'parts') {
    const [across, along] = [forceLength * Math.sin(radians(rodAngle)), forceLength * Math.cos(radians(rodAngle))];
    parts.push(`<line class="guide" data-line="along the rod" x1="${pivotX - 60}" y1="${rodY}" x2="${fmt(forceX - along)}" y2="${rodY}"/>`);
    parts.push(dashedArrow(forceX, rodY, forceX - along, rodY, 'along the rod'), dashedArrow(forceX, rodY, forceX, rodY - across, 'across the rod'));
    parts.push(words(forceX - along / 2, rodY + 42, `${newtons} cos ${rodAngle}\u00b0`, 'middle', 'small alt'), words(forceX + 14, rodY - across + 14, `${newtons} sin ${rodAngle}\u00b0`, 'start', 'small alt'));
  } else {
    const alongLine = metres * Math.cos(radians(rodAngle)) * unitsPerMetre; // from the force back to the foot of the perpendicular
    const distance = metres * Math.sin(radians(rodAngle));
    const [footX, footY] = polar(forceX, rodY, alongLine, direction);
    const [endX, endY] = polar(forceX, rodY, alongLine + 70, direction);
    const [startX, startY] = polar(forceX, rodY, 60, direction + 180);
    const [alongX, alongY] = polar(footX, footY, 20, direction + 180);
    const [towardsX, towardsY] = polar(footX, footY, 20, direction + 90); // from the foot, down towards the pivot
    parts.push(`<line class="guide" data-line="line of action" x1="${fmt(startX)}" y1="${fmt(startY)}" x2="${fmt(endX)}" y2="${fmt(endY)}"/>`);
    parts.push(`<g class="dimension" data-perpendicular="${fmt(distance)}"><line class="axis" x1="${pivotX}" y1="${rodY}" x2="${fmt(footX)}" y2="${fmt(footY)}"/><polyline class="angle-mark" points="${fmt(alongX)},${fmt(alongY)} ${fmt(alongX + towardsX - footX)},${fmt(alongY + towardsY - footY)} ${fmt(towardsX)},${fmt(towardsY)}"/>${words((pivotX + footX) / 2 - 16, (rodY + footY) / 2 - 2, `${fmt(distance)} m`, 'end')}</g>`);
    parts.push(words(footX + 40, footY - 16, 'line of action', 'start'));
  }
  parts.push(forceArrow(forceX, rodY, direction, forceLength, '', {}).replace('data-force=""', `data-force="${newtons} N"`).replace(/<text class="svg-t"[^>]*><\/text>/, ''));
  parts.push(shows === 'parts' // beside the tip, clear of the part across the rod; or above the arrow, clear of the line of action
    ? words(tipX - 14, tipY - 10, `${newtons} N`, 'end', '')
    : words((forceX + tipX) / 2 + 14, (rodY + tipY) / 2 - 22, `${newtons} N`, 'start', ''));
  parts.push(angleArc(forceX, rodY, 180, direction, `${rodAngle}\u00b0`, 84, 126));
  parts.push(dimensionLine(pivotX, forceX, rodY + 138, `${metres} m`, rodY + 96, ` data-from="0" data-to="${metres}"`));
  return wrapFigure('forceAtAngle', meta, 720, rodY + 154, parts.join(''), ` data-shows="${shows}"`);
}

const rodMeta = (id, title, desc) => ({ id: `moments-${id}`, title, desc });

// ---------- a ladder against a smooth wall ----------

const GROUND_Y = 340;
const WALL_X = 560;
const WALL_PUSH = 'R_w';

/**
 * A ladder resting on the ground at A and against a vertical wall at B, drawn at scale from `footToWall` and `height`
 * (metres). `weight`: the ladder's weight in newtons (W, an arrow down onto the middle). `person`: { along (metres from A),
 * text, force } a load on the ladder. The unknown forces are the wall's push R_w (horizontal, away from the wall), the ground's
 * push R (up) and friction F (towards the wall); R is the biggest, and R_w and F are as long as they can be before they would
 * reach the wall. `angleText`: the angle at A between the ground and the ladder. `middleDistance`: label the horizontal
 * distance from A to below the middle. `linesOfAction`: dashed lines carrying on the lines of action of R_w and of W.
 */
function ladderFigure(meta, { footToWall, height, weight, person = null, angleText = null, middleDistance = null, heightText, footText, linesOfAction = false, longestSideArrow = UNKNOWN_ARROW }) {
  const scale = Math.min(70, 290 / height, 400 / footToWall);
  const footX = WALL_X - footToWall * scale;
  const topY = GROUND_Y - height * scale;
  const ladderAngle = (Math.atan2(height, footToWall) * 180) / Math.PI;
  const ladderLength = Math.hypot(footToWall, height);
  const along = (fraction) => [footX + (WALL_X - footX) * fraction, GROUND_Y + (topY - GROUND_Y) * fraction];
  const [middleX, middleY] = along(0.5);
  const sideLength = Math.min(longestSideArrow, footToWall * scale - 24); // R_w and F are as long as the room before the wall allows, and no known arrow is longer
  const [weightLength, personLength] = arrowLengths(person ? [{ force: weight }, { force: person.force }] : [{ force: weight }], Math.min(MAX_ARROW, sideLength));
  const parts = [hatchedLine(40, GROUND_Y, WALL_X + 20, GROUND_Y, [-12, 14]), hatchedLine(WALL_X, topY - 30, WALL_X, GROUND_Y, [16, 12])];
  parts.push(`<line class="ladder-rail" x1="${fmt(footX)}" y1="${GROUND_Y}" x2="${WALL_X}" y2="${fmt(topY)}" stroke-linecap="butt" style="stroke:var(--strand,var(--navy));stroke-width:10"/>`);
  if (linesOfAction) {
    parts.push(`<line class="guide" data-line="line of action of R_w" x1="${fmt(footX - 40)}" y1="${fmt(topY)}" x2="${WALL_X}" y2="${fmt(topY)}"/>`);
    parts.push(`<line class="guide" data-line="line of action of W" x1="${fmt(middleX)}" y1="${fmt(middleY)}" x2="${fmt(middleX)}" y2="${GROUND_Y + 16}"/>`);
  }
  parts.push(forceArrow(middleX, middleY - weightLength, DOWN, weightLength, 'W', { labelSide: 'tip-right' }));
  if (person) {
    const [personX, personY] = along(person.along / ladderLength);
    parts.push(forceArrow(personX, personY - personLength, DOWN, personLength, person.text, { labelAbove: true }));
  }
  parts.push(forceArrow(WALL_X, topY, LEFT, sideLength, WALL_PUSH, { unknown: true, labelMid: linesOfAction || longestSideArrow < UNKNOWN_ARROW ? 'above-shaft' : null }));
  parts.push(forceArrow(footX, GROUND_Y, UP, LARGEST_ARROW, 'R', { unknown: true, labelSide: person ? 'left-low' : null }));
  parts.push(forceArrow(footX + 14 / Math.tan(radians(ladderAngle)), GROUND_Y - 14, RIGHT, sideLength, 'F', { unknown: true, labelMid: 'tip-above' }));
  if (angleText) parts.push(angleArc(footX, GROUND_Y, 0, ladderAngle, angleText, 46, 80));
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

/** The beam in the three tilting pictures: 4 m long, its weight at the middle, supports at A and C, and a load as heavy as the beam. */
export const TILTING_BEAM = Object.freeze({ length: 4, weight: 100, load: 100, supportC: 2.8 });
/** The two reactions, in newtons, while the beam is in equilibrium with the load `loadAt` metres from A: moments about C, then forces up and down. */
export function tiltingReactions(loadAt) {
  const { length, weight, load: loadSize, supportC } = TILTING_BEAM;
  const atA = (weight * (supportC - length / 2) - loadSize * (loadAt - supportC)) / supportC;
  return { atA, atC: weight + loadSize - atA };
}

const TILT_PIXELS_PER_NEWTON = 1.05;
/**
 * One stage of a beam tipping over a support at C: the beam on two posts, its weight, the load, and (unless it has started to turn)
 * the reaction at each post, every arrow to one scale. `turned` is how far the beam has turned about C, in degrees clockwise.
 */
function tiltingFigure(id, { title, desc, loadAt, turned = 0 }) {
  const { length, weight, load: loadSize, supportC } = TILTING_BEAM;
  const [beamTop, postTop, groundY, halfPost] = [172, 190, 412, 22];
  const x = (metres) => BEAM_LEFT + (metres / length) * (BEAM_RIGHT - BEAM_LEFT);
  const pivotX = x(supportC);
  /** Where a point of the beam's top edge, `metres` from A, is once the beam has turned. */
  const onBeam = (metres) => {
    const [dx, dy] = [x(metres) - pivotX, beamTop - postTop];
    const turn = radians(turned);
    return [pivotX + dx * Math.cos(turn) - dy * Math.sin(turn), postTop + dx * Math.sin(turn) + dy * Math.cos(turn)];
  };
  const post = (metres, name) => `<g class="tilt-post" data-at="${metres}" data-label="${name}"><rect class="cliff" x="${fmt(x(metres) - halfPost)}" y="${postTop}" width="${2 * halfPost}" height="${groundY - postTop}"/><text class="svg-t small" x="${fmt(x(metres))}" y="${groundY + 32}" text-anchor="middle">${name}</text></g>`;
  const downArrow = (metres, newtons, name) => {
    const [px, py] = onBeam(metres);
    const size = newtons * TILT_PIXELS_PER_NEWTON;
    return `<g class="load" data-at="${metres}" data-label="${name}" data-direction="down">${forceArrow(px, py - size, DOWN, size, name, { labelAbove: true })}</g>`;
  };
  const reactionArrow = (metres, newtons, name) => {
    const size = newtons * TILT_PIXELS_PER_NEWTON;
    const none = Math.abs(newtons) < 1e-9;
    const arrow = none ? '' : forceArrow(x(metres), postTop + size, UP, size, '', {});
    return `<g class="beam-support" data-at="${metres}" data-kind="reaction" data-label="${name}" data-pixels="${fmt(size)}">${arrow}<text class="svg-t" x="${fmt(x(metres) + halfPost + 12)}" y="${postTop + 62}" text-anchor="start">${label(none ? `${name} = 0` : name)}</text></g>`;
  };
  const { atA, atC } = tiltingReactions(loadAt);
  const parts = [
    `<line class="ground" x1="40" y1="${groundY}" x2="680" y2="${groundY}"/>`, post(0, 'A'), post(supportC, 'C'),
    `<rect class="beam-bar" data-turned="${turned}" x="${BEAM_LEFT}" y="${beamTop}" width="${BEAM_RIGHT - BEAM_LEFT}" height="${BEAM_THICKNESS}"${turned ? ` transform="rotate(${turned} ${fmt(pivotX)} ${postTop})"` : ''}/>`,
    downArrow(length / 2, weight, 'weight'), downArrow(loadAt, loadSize, 'load'),
    ...(turned ? [] : [reactionArrow(0, atA, 'R_A'), reactionArrow(supportC, atC, 'R_C')]),
  ];
  return wrapFigure('tilting', { id: `moments-${id}`, title, desc }, 720, 462, parts.join(''));
}

/** Two spanners, one above the other and to one scale: the same push at two distances from the nut. Each is { at (metres), moment }. */
function spannerPair(id, { title, desc, newtons, pushes }) {
  const [nutX, pixelsPerMetre, handleMetres, push] = [120, 1200, 0.34, 70];
  const rows = pushes.map(({ at, moment }, index) => {
    const y = 120 + index * 210;
    const pushX = nutX + at * pixelsPerMetre;
    return `<g data-at="${at}" data-moment="${moment}"><rect class="beam-bar" x="${nutX}" y="${y}" width="${handleMetres * pixelsPerMetre}" height="${BEAM_THICKNESS}"/>`
      + `<circle class="pulley" cx="${nutX}" cy="${y + BEAM_THICKNESS / 2}" r="26"/><circle class="pulley-axle" cx="${nutX}" cy="${y + BEAM_THICKNESS / 2}" r="6"/>`
      + forceArrow(pushX, y - push, DOWN, push, `${newtons} N`, { labelAbove: true })
      + dimensionLine(nutX, pushX, y + 78, `${at} m`, y + BEAM_THICKNESS)
      + `<text class="svg-t small" x="${nutX - 36}" y="${y + 16}" text-anchor="end">nut</text><text class="svg-t small alt" x="710" y="${y + 58}" text-anchor="end">moment ${moment} N m</text></g>`;
  });
  return wrapFigure('spannerPair', { id: `moments-${id}`, title, desc }, 720, 120 + (pushes.length - 1) * 210 + 106, rows.join(''));
}

/** A 1 m ruler with a lump at its right-hand end, balanced on a finger `balance` metres from its light end. */
function balancedRuler(id, { title, desc, balance }) {
  const [left, metre, barY] = [100, 520, 150];
  const x = (metres) => left + metres * metre;
  const under = barY + BEAM_THICKNESS;
  return wrapFigure('balancedRuler', { id: `moments-${id}`, title, desc }, 720, 350, [
    `<rect class="beam-bar" x="${left}" y="${barY}" width="${metre}" height="${BEAM_THICKNESS}"/><rect class="body-block" x="${x(1) - 34}" y="${barY - 24}" width="34" height="24"/>`,
    `<text class="svg-t small" x="${x(1) - 17}" y="${barY - 38}" text-anchor="middle">lump</text>`,
    `<line class="tick" data-midpoint="0.5" x1="${x(0.5)}" y1="${barY - 10}" x2="${x(0.5)}" y2="${under}"/><text class="svg-t small" x="${x(0.5) - 8}" y="${barY - 20}" text-anchor="end">midpoint</text>`,
    forceArrow(x(balance), barY - 90, DOWN, 90, 'W', { labelAbove: true }),
    dimensionLine(x(0), x(balance), 262, `${balance} m`, under, '', under),
    dimensionLine(x(0), x(1), 322, '1 m', under),
    `<polygon class="support-triangle" data-at="${balance}" points="${x(balance)},${under} ${x(balance) - 24},${under + SUPPORT_HEIGHT} ${x(balance) + 24},${under + SUPPORT_HEIGHT}"/><text class="svg-t small" x="${x(balance) + 36}" y="${under + 32}" text-anchor="start">finger</text>`,
  ].join(''));
}

/** A uniform rod as short equal pieces, one pair at equal distances from the midpoint marked, and the same rod with one weight. */
function matchingPieces(id, { title, desc }) {
  const [pieces, pieceWidth, left, topBar, lowerBar, pairFrom] = [12, 44, 96, 110, 400, 4];
  const middle = left + (pieces / 2) * pieceWidth;
  const pin = (y) => `<polygon class="support-triangle" points="${middle},${y} ${middle - 24},${y + SUPPORT_HEIGHT} ${middle + 24},${y + SUPPORT_HEIGHT}"/>`;
  const distance = (pairFrom + 0.5) * pieceWidth;
  const cells = Array.from({ length: pieces }, (_, i) => {
    const isPaired = Math.abs(i + 0.5 - pieces / 2) === pairFrom + 0.5;
    return `<rect class="${isPaired ? 'body-block' : 'beam-bar'}" data-piece="${isPaired ? 'pair' : 'other'}" x="${left + i * pieceWidth}" y="${topBar}" width="${pieceWidth}" height="26"${isPaired ? ' style="stroke-width:7"' : ''}/>`;
  }).sort((one, other) => Number(one.includes('"pair"')) - Number(other.includes('"pair"'))).join(''); // the pair last, so its thicker edges are on top
  const weightOf = (x) => forceArrow(x, topBar + 13, DOWN, 74, 'w', { labelSide: 'right' });
  return wrapFigure('matchingPieces', { id: `moments-${id}`, title, desc }, 720, 490, [
    cells, weightOf(middle - distance), weightOf(middle + distance),
    dimensionLine(middle - distance, middle, topBar - 36, 'd', topBar), dimensionLine(middle, middle + distance, topBar - 36, 'd', topBar), pin(topBar + 26),
    `<text class="svg-t small" x="${middle}" y="272" text-anchor="middle">the same as</text>`,
    `<rect class="beam-bar" x="${left}" y="${lowerBar}" width="${pieces * pieceWidth}" height="26"/>`, pin(lowerBar + 26),
    forceArrow(middle, lowerBar - 66, DOWN, 66, 'W', { labelSide: 'tail-right' }),
  ].join(''));
}

export const FIGURES = {
  'moments-spanner-two-distances': () => spannerPair('spanner-two-distances', {
    title: 'The same push on a spanner at two distances from the nut',
    desc: 'Two pictures of the same spanner, one above the other, each with the nut at its left end. In the first a push of 20 N acts at right angles to the spanner, 0.1 metres from the nut, and the moment is 2 newton metres. In the second the same push acts 0.3 metres from the nut, and the moment is 6 newton metres.',
    newtons: 20, pushes: [{ at: 0.1, moment: 2 }, { at: 0.3, moment: 6 }],
  }),
  'moments-ruler-lump': () => balancedRuler('ruler-lump', {
    title: 'A ruler with a lump of metal at one end, balanced on a finger',
    desc: 'A level ruler, 1 metre long, with a lump of metal at its right-hand end. It balances on a finger 0.6 metres from the left-hand end, the light end. Its weight, W, acts straight down through the point above the finger. The midpoint is marked, a little to the left of the finger.',
    balance: 0.6,
  }),
  'moments-matching-pieces': () => matchingPieces('matching-pieces', {
    title: 'A uniform rod in short pieces that match in pairs, and the same rod with one weight at its midpoint',
    desc: 'Two pictures, one above the other. In the first a rod on a pivot at its midpoint is cut into twelve short equal pieces. Two of them are picked out, one on each side of the midpoint, each at the distance d from it, with equal arrows labelled w pointing down. In the second the same rod, not cut, has one arrow labelled W pointing down at its midpoint, over the pivot.',
  }),
  // ---- lesson 3: a beam tipping, in three stages ----
  'moments-tilt-both-press': () => tiltingFigure('tilt-both-press', {
    loadAt: 3, title: 'A beam on two supports, with a load a little beyond C',
    desc: 'A beam rests on a support at its left end, A, and on a support at C, to the right of its middle. Its weight acts down at the middle. An equal load acts down a little to the right of C. Both supports push up on the beam: a short arrow R_A at A and a much longer arrow R_C at C.',
  }),
  'moments-tilt-about-to': () => tiltingFigure('tilt-about-to', {
    loadAt: 3.6, title: 'The same beam, about to tilt about C',
    desc: 'The same beam, still level, with the load further to the right. The support at A is still touching the beam but no longer pushes on it: there is no arrow there, and it is labelled R_A = 0. The arrow R_C is longer than before, because the support at C now carries all of the weight and the load.',
  }),
  'moments-tilt-turned': () => tiltingFigure('tilt-turned', {
    loadAt: 3.9, turned: 7, title: 'The same beam after it has started to tilt',
    desc: 'The load is further still to the right. The beam has turned clockwise about C: its right-hand end has gone down and its left-hand end has lifted clear of the support at A. The beam is no longer in equilibrium, so no reactions are drawn.',
  }),

  // Lesson 1: the moment of a force
  'moments-spanner': () => beamFigure('spanner', {
    title: 'A light rod pivoted at C, with a force 0.8 metres from the pivot',
    desc: 'A horizontal light rod 2.4 metres long, drawn as a bar. A triangle under the bar at 0.8 metres from the left end is the pivot, labelled C. A force of 15 newtons points down onto the bar at 1.6 metres from the left end. A dimension line shows 0.8 metres from the pivot to the force.',
    length: 2.4,
    supports: [pivot(0.8, 'C')],
    loads: [load(1.6, '15 N', { force: 15 })],
    distances: [span(0.8, 1.6, '0.8 m')],
  }),
  'moments-three-forces': () => beamFigure('three-forces', {
    title: 'Three forces on a light rod pivoted at C',
    desc: 'A horizontal light rod AB, 3 metres long, with a pivot labelled C under it, 1 metre from A. A force of 24 newtons points down at A, a force of 6 newtons points down at the middle of the rod and a force of 10 newtons points down at B. The longer the arrow, the bigger the force. Dimension lines show 1 metre from A to C, 0.5 metres from C to the 6 newton force and 2 metres from C to B.',
    length: 3,
    supports: [pivot(1, 'C')],
    loads: [load(0, '24 N', { force: 24 }), load(1.5, '6 N', { force: 6 }), load(3, '10 N', { force: 10 })],
    distances: [span(0, 1, '1 m'), span(1, 1.5, '0.5 m', { textAfter: true }), span(1, 3, '2 m')],
  }),
  'moments-q-two-forces': () => beamFigure('q-two-forces', {
    title: 'Two forces on a light rod pivoted at C',
    desc: 'A horizontal light rod AB, 2 metres long, with a pivot labelled C under it, 0.5 metres from A. A force of 12 newtons points down at A and a force of 6 newtons points down at B. The longer the arrow, the bigger the force. Dimension lines show 0.5 metres from A to C and 1.5 metres from C to B.',
    length: 2,
    supports: [pivot(0.5, 'C')],
    loads: [load(0, '12 N', { force: 12 }), load(2, '6 N', { force: 6 })],
    distances: [span(0, 0.5, '0.5 m'), span(0.5, 2, '1.5 m')],
  }),

  // Lesson 2: a beam on two supports
  'moments-light-rod': () => beamFigure('light-rod', {
    title: 'A light rod on two supports with one load',
    desc: 'A horizontal light rod AB, 4 metres long, resting on supports at both ends. Upward reaction arrows are labelled R_A at A and R_B at B. A load of 60 newtons points down onto the rod at 1 metre from A. Dimension lines show 1 metre from A to the load and 4 metres from A to B.',
    length: 4,
    supports: [reaction(0, 'R_A'), reaction(4, 'R_B')],
    loads: [load(1, '60 N', { force: 60 })],
    distances: [span(0, 1, '1 m'), span(0, 4, '4 m')],
  }),
  'moments-uniform-beam': () => beamFigure('uniform-beam', {
    title: 'A uniform beam on two supports that are not at its ends',
    desc: 'A horizontal beam AB, 6 metres long, resting on supports at C and D. Upward reaction arrows are labelled R_C at 1 metre from A and R_D at 4 metres from A. The weight W, 294 newtons, points down at the middle of the beam. Dimension lines show 1 metre from A to C, 2 metres from C to the weight and 1 metre from the weight to D.',
    length: 6,
    supports: [reaction(1, 'R_C'), reaction(4, 'R_D')],
    loads: [load(3, 'W', { force: 294 })],
    distances: [span(0, 1, '1 m'), span(1, 3, '2 m'), span(3, 4, '1 m')],
  }),
  'moments-plank-two-loads': () => beamFigure('plank-two-loads', {
    title: 'A uniform plank on supports at its ends with a load',
    desc: 'A horizontal plank AB, 5 metres long, resting on supports at both ends. Upward reaction arrows are labelled R_A at A and R_B at B. The weight W, 120 newtons, points down at the middle of the plank and a load of 90 newtons points down at 1 metre from A. Dimension lines show 1 metre, 2.5 metres and 5 metres, each from A.',
    length: 5,
    supports: [reaction(0, 'R_A'), reaction(5, 'R_B')],
    loads: [load(1, '90 N', { force: 90 }), load(2.5, 'W', { force: 120 })],
    distances: [span(0, 1, '1 m'), span(0, 2.5, '2.5 m'), span(0, 5, '5 m')],
  }),
  'moments-q-light-rod': () => beamFigure('q-light-rod', {
    title: 'A light rod on two supports with one load',
    desc: 'A horizontal light rod AB, 6 metres long, resting on supports at both ends. Upward reaction arrows are labelled R_A at A and R_B at B. A load of 48 newtons points down onto the rod at 2 metres from A. Dimension lines show 2 metres from A to the load and 6 metres from A to B.',
    length: 6,
    supports: [reaction(0, 'R_A'), reaction(6, 'R_B')],
    loads: [load(2, '48 N', { force: 48 })],
    distances: [span(0, 2, '2 m'), span(0, 6, '6 m')],
  }),
  'moments-q-beam-ten': () => beamFigure('q-beam-ten', {
    title: 'A uniform beam resting on a support near one end',
    desc: 'A horizontal uniform beam AB, 10 metres long, resting on supports at A and at C. Upward reaction arrows are labelled R_A at A and R_C at 8 metres from A. The weight of 200 newtons points down at the middle of the beam. Dimension lines show 8 metres from A to C and 10 metres from A to B.',
    length: 10,
    supports: [reaction(0, 'R_A'), reaction(8, 'R_C')],
    loads: [load(5, '200 N', { force: 200 })],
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
    desc: 'A horizontal plank AB, 4 metres long, resting on supports at both ends. Upward reaction arrows are labelled R_A at A and R_B at B. The weight W of the plank, 235.2 newtons, points down at its middle and a force of 320 newtons points down at 1 metre from A. Dimension lines show 1 metre from A to the 320 newton force and 4 metres from A to B.',
    length: 4,
    supports: [reaction(0, 'R_A'), reaction(4, 'R_B')],
    loads: [load(1, '320 N', { force: 320 }), load(2, 'W', { force: 235.2 })],
    distances: [span(0, 1, '1 m'), span(0, 4, '4 m')],
  }),

  // Lesson 3: tilting
  'moments-tilt-plank': () => beamFigure('tilt-plank', {
    title: 'A plank about to tilt about C',
    desc: 'A horizontal plank AB, 4 metres long, resting on a support at C, 3 metres from A. An upward reaction arrow is labelled R_C at C. The weight W, 200 newtons, points down at the middle of the plank and a force of 800 newtons points down at a point x metres from A, beyond C. Dimension lines show 3 metres from A to C and x from A to the 800 newton force. There is no reaction at A, because the plank is about to lift off it.',
    length: 4,
    supports: [reaction(3, 'R_C')],
    loads: [load(2, 'W', { force: 200 }), load(3.25, '800 N', { force: 800 })],
    distances: [span(0, 3, '3 m'), span(0, 3.25, 'x')],
  }),
  'moments-tilt-load': () => beamFigure('tilt-load', {
    title: 'A beam with a load at one end, about to tilt about D',
    desc: 'A horizontal uniform beam AB, 5 metres long, resting on supports at C and D, 1 metre and 4 metres from A. The beam is about to tilt about D, so the only reaction arrow, labelled R_D, is at D. The weight W, 392 newtons, points down at the middle of the beam and a load of mass m, with weight mg, hangs at B. Dimension lines show 1.5 metres from the weight to D and 1 metre from D to B.',
    length: 5,
    supports: [reaction(4, 'R_D')],
    loads: [load(2.5, 'W', { force: 392 }), load(5, 'mg')],
    distances: [span(2.5, 4, '1.5 m'), span(4, 5, '1 m')],
  }),
  'moments-q-tilt-end': () => beamFigure('q-tilt-end', {
    title: 'A rod with a load at one end, about to tilt about C',
    desc: 'A horizontal rod AB, 5 metres long, resting on supports at A and C, with C 3.5 metres from A. The rod is about to tilt about C, so the only reaction arrow, labelled R_C, is at C. A force of 90 newtons, the weight of the rod, points down at its middle and a load P points down at B. Dimension lines show 3.5 metres from A to C and 5 metres from A to B.',
    length: 5,
    supports: [reaction(3.5, 'R_C')],
    loads: [load(2.5, '90 N', { force: 90 }), load(5, 'P')],
    distances: [span(0, 3.5, '3.5 m'), span(0, 5, '5 m')],
  }),
  'moments-q-tilt-woman': () => beamFigure('q-tilt-woman', {
    title: 'A plank about to tilt with a woman standing beyond a support',
    desc: 'A horizontal plank AB, 6 metres long, resting on supports at A and C, with C 4 metres from A. The plank is about to tilt about C, so the only reaction arrow, labelled R_C, is at C. The weight W of the plank, 313.6 newtons, points down at its middle and a force of 80 kilograms times g, labelled 80g, points down at a distance d beyond C. Dimension lines show 4 metres from A to C and d from C to the 80g force.',
    length: 6,
    supports: [reaction(4, 'R_C')],
    loads: [load(3, 'W', { force: 313.6 }), load(5.2, '80g', { force: 784, atUnknown: true })],
    distances: [span(0, 4, '4 m'), span(4, 5.2, 'd', { toUnknown: true })],
    notToScale: true,
  }),
  'moments-q-beam-six': () => beamFigure('q-beam-six', {
    title: 'A uniform beam with a load at one end',
    desc: 'A horizontal uniform beam AB, 6 metres long, resting on supports at A and D, with D 4 metres from A. Upward reaction arrows are labelled R_A at A and R_D at D. A force of 100 newtons, the weight of the beam, points down at its middle and a load of 30 newtons points down at B. Dimension lines show 4 metres from A to D and 6 metres from A to B.',
    length: 6,
    supports: [reaction(0, 'R_A'), reaction(4, 'R_D')],
    loads: [load(3, '100 N', { force: 100 }), load(6, '30 N', { force: 30 })],
    distances: [span(0, 4, '4 m'), span(0, 6, '6 m')],
  }),

  // Lesson 4: a non-uniform rod
  'moments-centre-reactions': () => beamFigure('centre-reactions', {
    title: 'A non-uniform rod on supports at its ends',
    desc: 'A horizontal non-uniform rod AB, 4 metres long, resting on supports at both ends. Upward reaction arrows are labelled R_A at A and R_B at B. The weight W, 80 newtons, points down at the centre of mass, a distance x from A. A dimension line shows x from A to the weight and 4 metres from A to B.',
    length: 4,
    supports: [reaction(0, 'R_A'), reaction(4, 'R_B')],
    loads: [load(1.5, 'W', { force: 80 })],
    distances: [span(0, 1.5, 'x'), span(0, 4, '4 m')],
  }),
  'moments-centre-balance': () => beamFigure('centre-balance', {
    title: 'A non-uniform rod balanced on a pivot with a load at one end',
    desc: 'A horizontal non-uniform rod AB, 3 metres long, balanced on a pivot labelled C, 1.2 metres from A. A load of 20 newtons points down at A and the weight W, 40 newtons, points down at the centre of mass, a distance x from A. Dimension lines show 1.2 metres from A to C and x from A to the weight.',
    length: 3,
    supports: [pivot(1.2, 'C')],
    loads: [load(0, '20 N', { force: 20 }), load(1.8, 'W', { force: 40 })],
    distances: [span(0, 1.2, '1.2 m'), span(0, 1.8, 'x')],
  }),
  'moments-q-centre-rod': () => beamFigure('q-centre-rod', {
    title: 'A non-uniform rod on supports at its ends',
    desc: 'A horizontal non-uniform rod AB, 6 metres long, resting on supports at both ends. An upward reaction arrow labelled R_A is at A and one labelled 40 N is at B. The weight of 100 newtons points down at the centre of mass, a distance x from A. Dimension lines show x from A to the weight and 6 metres from A to B.',
    length: 6,
    supports: [reaction(0, 'R_A'), reaction(6, '40 N', { force: 40 })],
    loads: [load(4, '100 N', { force: 100, atUnknown: true })],
    distances: [span(0, 4, 'x', { toUnknown: true }), span(0, 6, '6 m')],
    notToScale: true,
  }),
  'moments-q-centre-load': () => beamFigure('q-centre-load', {
    title: 'A non-uniform rod balanced on a pivot with a load at one end',
    desc: 'A horizontal non-uniform rod AB, 5 metres long, balanced on a pivot labelled C, 1 metre from B. A load of 30 newtons points down at B. The weight of 60 newtons points down at the centre of mass, G, on the other side of C from B. Dimension lines show 1 metre from C to B and AG from A to G.',
    length: 5,
    supports: [pivot(4, 'C')],
    loads: [load(2, 'W', { force: 60, atUnknown: true }), load(5, '30 N', { force: 30 })],
    centres: [centre(2, 'G', { atUnknown: true })],
    distances: [span(4, 5, '1 m'), span(0, 2, 'AG', { toUnknown: true })],
    notToScale: true,
  }),
  'moments-q-centre-plank': () => beamFigure('q-centre-plank', {
    title: 'A non-uniform plank on supports at its ends',
    desc: 'A horizontal non-uniform plank AB, 3 metres long, resting on supports at both ends. Upward reaction arrows are labelled 58.8 N at A and R_B at B. The weight of the plank, 98 newtons, points down at its centre of mass G. Dimension lines show AG from A to G and 3 metres from A to B.',
    length: 3,
    supports: [reaction(0, '58.8 N', { force: 58.8 }), reaction(3, 'R_B')],
    loads: [load(2.1, 'W', { force: 98, atUnknown: true })],
    centres: [centre(2.1, 'G', { atUnknown: true })],
    distances: [span(0, 2.1, 'AG', { toUnknown: true }), span(0, 3, '3 m')],
    notToScale: true,
  }),
  'moments-q-centre-weight': () => beamFigure('q-centre-weight', {
    title: 'A non-uniform rod on supports at its ends, with its centre of mass marked',
    desc: 'A horizontal non-uniform rod AB, 4 metres long, resting on supports at both ends. Upward reaction arrows are labelled R_A at A and 26 N at B. The weight W points down at the centre of mass G, 1.6 metres from A. Dimension lines show 1.6 metres from A to G and 4 metres from A to B.',
    length: 4,
    supports: [reaction(0, 'R_A'), reaction(4, '26 N', { force: 26 })],
    loads: [load(1.6, 'W')],
    centres: [centre(1.6, 'G')],
    distances: [span(0, 1.6, '1.6 m'), span(0, 4, '4 m')],
  }),

  // Flip it
  'moments-flip-load': () => beamFigure('flip-load', {
    title: 'A light rod on two supports with one load whose size and place are not known',
    desc: 'A horizontal light rod AB, 5 metres long, resting on supports at both ends. Upward reaction arrows are labelled 36 N at A and 24 N at B. One load P points down onto the rod at a distance x from A. Dimension lines show x from A to the load and 5 metres from A to B.',
    length: 5,
    supports: [reaction(0, '36 N', { force: 36 }), reaction(5, '24 N', { force: 24 })],
    loads: [load(2, 'P')],
    distances: [span(0, 2, 'x'), span(0, 5, '5 m')],
  }),
  'moments-q-flip-plank': () => beamFigure('q-flip-plank', {
    title: 'A uniform plank resting on a support at one end and a support nearer the other end',
    desc: 'A horizontal uniform plank AB, 6 metres long, resting on supports at A and at C. An upward reaction arrow labelled R_A is at A and one labelled 56 N is at C. The weight of 84 newtons points down at the middle of the plank. A dimension line shows AC from A to C and 6 metres from A to B.',
    length: 6,
    supports: [reaction(0, 'R_A'), reaction(5, '56 N', { force: 56, atUnknown: true })],
    loads: [load(3, '84 N', { force: 84 })],
    distances: [span(0, 5, 'AC', { toUnknown: true }), span(0, 6, '6 m')],
    notToScale: true,
  }),

  // Exam style
  'moments-q-exam-plank': () => beamFigure('q-exam-plank', {
    title: 'A plank on two supports with a boy standing on it',
    desc: 'A horizontal uniform plank AB, 6 metres long, resting on supports at C and D, with C 1 metre from A and D 1 metre from B. Upward reaction arrows are labelled R_C at C and R_D at D. The weight of 240 newtons points down at the middle of the plank and a force of 600 newtons, the boy, points down at 2 metres from A. Dimension lines show 1 metre from A to C, 1 metre from D to B and 2 metres from A to the boy.',
    length: 6,
    supports: [reaction(1, 'R_C'), reaction(5, 'R_D')],
    loads: [load(2, '600 N', { force: 600 }), load(3, '240 N', { force: 240 })],
    distances: [span(0, 1, '1 m'), span(5, 6, '1 m'), span(0, 2, '2 m')],
  }),

  // Lesson 5: a force at an angle to a rod
  'moments-string-rod': () => rodFigure(rodMeta('string-rod', 'A rod hinged to a wall and held by a string', 'A horizontal rod AB, 2 metres long, hinged to a wall at A. A light string runs from B up to a point on the wall above A, at 40 degrees to the rod, which is marked with an arc at B. The tension T points from B along the string. The weight of 60 newtons points down at the middle of the rod and a load of 20 newtons points down at B. Dimension lines show 1 metre from A to the middle and 2 metres from A to B.'), {
    length: 2,
    wall: true,
    string: { angle: 40 },
    rodPixels: 340,
    arrows: [
      { at: 1, angle: DOWN, onto: true, force: 60, labelSide: 'mid-left', text: '60 N' },
      { at: 2, angle: DOWN, onto: true, force: 20, labelSide: 'mid-right', text: '20 N' },
      { at: 2, angle: 180 - 40, unknown: true, largest: true, labelSide: 'tip', text: 'T' },
    ],
    marks: [{ at: 2, from: LEFT, to: 140, text: `40${DEGREE}`, radius: 70 }],
    distances: [{ from: 0, to: 1, text: '1 m' }, { from: 0, to: 2, text: '2 m' }],
  }),
  'moments-hinge-components': () => rodFigure(rodMeta('hinge-components', 'The forces on the hinged rod, with the hinge force in two parts', 'A horizontal rod AB hinged to a wall at A and held by a light string from B to the wall above A, at 40 degrees to the rod. The tension T points from B along the string. The weight of 60 newtons points down at the middle of the rod and a load of 20 newtons points down at B. At the hinge the wall pushes on the rod with a horizontal part H pointing away from the wall and a vertical part V pointing up.'), {
    length: 2,
    wall: true,
    string: { angle: 40 },
    rodPixels: 340,
    arrows: [
      { at: 1, angle: DOWN, onto: true, force: 60, labelSide: 'mid-left', text: '60 N' },
      { at: 2, angle: DOWN, onto: true, force: 20, labelSide: 'mid-right', text: '20 N' },
      { at: 2, angle: 180 - 40, unknown: true, largest: true, labelSide: 'tip', text: 'T' },
      { at: 0.12, angle: UP, text: 'V', unknown: true },
      { at: 0, angle: RIGHT, text: 'H', unknown: true, dy: 36 },
    ],
    marks: [{ at: 2, from: LEFT, to: 140, text: `40${DEGREE}`, radius: 70 }],
  }),
  'moments-q-angled-force': () => rodFigure(rodMeta('q-angled-force', 'A force at an angle to a rod pivoted at O', 'A horizontal light rod 1.2 metres long, with a pivot labelled O at its left end. A force of 20 newtons acts on the rod at 0.8 metres from O, pointing down and to the right at 30 degrees below the line of the rod, which is marked with an arc. A dimension line shows 0.8 metres from O to the point where the force acts.'), {
    length: 1.2,
    rodPixels: 360,
    pivotName: 'O',
    arrows: [{ at: 0.8, angle: 330, force: 20, text: '20 N' }],
    marks: [{ at: 0.8, from: RIGHT, to: 330, text: `30${DEGREE}`, radius: 70 }],
    distances: [{ from: 0, to: 0.8, text: '0.8 m' }],
  }),
  'moments-q-string-rod': () => rodFigure(rodMeta('q-string-rod', 'A uniform rod hinged to a wall and held by a string', 'A horizontal uniform rod AB, 3 metres long, hinged to a wall at A. A light string runs from B up to a point on the wall above A, at 20 degrees to the rod, which is marked with an arc at B. The tension T points from B along the string. The weight of 90 newtons points down at the middle of the rod. Dimension lines show 1.5 metres from A to the middle and 3 metres from A to B.'), {
    length: 3,
    wall: true,
    string: { angle: 20 },
    rodPixels: 470,
    arrows: [
      { at: 1.5, angle: DOWN, onto: true, force: 90, text: '90 N' },
      { at: 3, angle: 180 - 20, unknown: true, largest: true, labelSide: 'tip', text: 'T' },
    ],
    marks: [{ at: 3, from: LEFT, to: 160, text: `20${DEGREE}`, radius: 120, labelRadius: 165 }],
    distances: [{ from: 0, to: 1.5, text: '1.5 m' }, { from: 0, to: 3, text: '3 m' }],
  }),
  'moments-q-vertical-angle': () => rodFigure(rodMeta('q-vertical-angle', 'A force at an angle to the vertical on a rod pivoted at O', `A horizontal light rod with a pivot labelled O at its left end. A force Q acts on the rod at a distance d from O, pointing up and to the right at an angle ${ALPHA} to the upward vertical. The vertical is drawn as a dashed line above the point where the force acts, and the angle is marked with an arc between the dashed line and the force. A dimension line shows d from O to the point where the force acts.`), {
    length: 1.5,
    rodPixels: 360,
    pivotName: 'O',
    arrows: [{ at: 1.1, angle: 60, text: 'Q', unknown: true }],
    marks: [{ at: 1.1, from: UP, to: 60, text: ALPHA, radius: 70 }],
    verticalGuide: { at: 1.1 },
    distances: [{ from: 0, to: 1.1, text: 'd' }],
  }),
  'moments-q-light-string': () => rodFigure(rodMeta('q-light-string', 'A light rod hinged to a wall, with a load, held by a string', 'A horizontal light rod AB, 1.8 metres long, hinged to a wall at A. A light string runs from B up to a point on the wall above A, at 35 degrees to the rod, which is marked with an arc at B. The tension T points from B along the string. A load of 56 newtons points down at B. A dimension line shows 1.8 metres from A to B.'), {
    length: 1.8,
    wall: true,
    string: { angle: 35 },
    rodPixels: 290,
    arrows: [
      { at: 1.8, angle: DOWN, onto: true, force: 56, labelSide: 'mid-right', text: '56 N' },
      { at: 1.8, angle: 180 - 35, unknown: true, largest: true, labelSide: 'tip', text: 'T' },
    ],
    marks: [{ at: 1.8, from: LEFT, to: 145, text: `35${DEGREE}`, radius: 70 }],
    distances: [{ from: 0, to: 1.8, text: '1.8 m' }],
  }),
  'moments-q-exam-hinge': () => rodFigure(rodMeta('q-exam-hinge', 'A uniform rod hinged to a wall, with a load, held by a string', 'A horizontal uniform rod AB, 2.4 metres long, hinged to a wall at A. A light string runs from B up to a point on the wall above A, at 50 degrees to the rod, which is marked with an arc at B. The tension T points from B along the string. The weight of 80 newtons points down at the middle of the rod and a load of 30 newtons points down at B. A hinge force H points away from the wall and V points up, both at A. Dimension lines show 1.2 metres from A to the middle and 2.4 metres from A to B.'), {
    length: 2.4,
    wall: true,
    string: { angle: 50 },
    rodPixels: 330,
    arrows: [
      { at: 1.2, angle: DOWN, onto: true, force: 80, labelSide: 'mid-left', text: '80 N' },
      { at: 2.4, angle: DOWN, onto: true, force: 30, labelSide: 'mid-right', text: '30 N' },
      { at: 2.4, angle: 180 - 50, unknown: true, largest: true, labelSide: 'tip', text: 'T' },
      { at: 0.12, angle: UP, text: 'V', unknown: true },
      { at: 0, angle: RIGHT, text: 'H', unknown: true, dy: 36 },
    ],
    marks: [{ at: 2.4, from: LEFT, to: 130, text: `50${DEGREE}`, radius: 66 }],
    distances: [{ from: 0, to: 1.2, text: '1.2 m' }, { from: 0, to: 2.4, text: '2.4 m' }],
  }),

  // Lesson 5: ladders
  'moments-ladder-smooth': () => ladderFigure(rodMeta('ladder-smooth', 'A uniform ladder against a smooth wall', 'A ladder AB leaning against a vertical wall on the right, with its foot A on horizontal ground. The foot is 3 metres from the wall and the top B is 4 metres above the ground. The weight W of 200 newtons points down at the middle of the ladder. The wall pushes on the top with a horizontal force R_w pointing away from the wall. At the foot the ground pushes up with R and friction F points towards the wall. Dimension lines show 3 metres along the ground, 1.5 metres from the foot to below the middle, and 4 metres up the wall.'), {
    footToWall: 3, height: 4, weight: 200, middleDistance: '1.5 m', footText: '3 m', heightText: '4 m',
  }),
  'moments-ladder-person': () => ladderFigure(rodMeta('ladder-person', 'A ladder at 60 degrees with a person on it', 'A uniform ladder AB, 6 metres long, leaning against a smooth vertical wall on the right, at 60 degrees to the horizontal ground, which is marked with an arc at the foot A. The weight W of 240 newtons points down at the middle. A force of 600 newtons, a person, points down at 2 metres along the ladder from A. The wall pushes on the top with R_w, pointing away from the wall. At the foot the ground pushes up with R and friction F points towards the wall.'), {
    footToWall: 3, height: 3 * Math.sqrt(3), weight: 240, angleText: `60${DEGREE}`, person: { along: 2, text: '600 N', force: 600 },
  }),
  'moments-q-ladder-wall': () => ladderFigure(rodMeta('q-ladder-wall', 'A uniform ladder against a smooth wall', 'A uniform ladder leaning against a vertical wall on the right, with its foot A on horizontal ground. The foot is 5 metres from the wall and the top is 12 metres above the ground. The weight W of the ladder is 288 newtons, at its middle. The wall pushes on the top with R_w, pointing away from the wall. At the foot the ground pushes up with R and friction F points towards the wall. Dimension lines show 5 metres along the ground and 12 metres up the wall.'), {
    footToWall: 5, height: 12, weight: 288, footText: '5 m', heightText: '12 m',
  }),
  'moments-q-ladder-angle': () => ladderFigure(rodMeta('q-ladder-angle', 'A uniform ladder at 65 degrees to the ground', 'A uniform ladder leaning against a smooth vertical wall on the right, at 65 degrees to the horizontal ground, which is marked with an arc at the foot. The weight of the ladder is 150 newtons, at its middle. The wall pushes on the top with R_w, pointing away from the wall. At the foot the ground pushes up with R and friction F points towards the wall.'), {
    footToWall: 2.1, height: 4.5035, weight: 150, angleText: `65${DEGREE}`,
  }),
  'moments-q-ladder-person': () => ladderFigure(rodMeta('q-ladder-person', 'A ladder at 60 degrees with a person on it', 'A uniform ladder AB, 8 metres long, leaning against a smooth vertical wall on the right, at 60 degrees to the horizontal ground, which is marked with an arc at the foot A. The weight W of the ladder is 100 newtons, at its middle. A force of 500 newtons, a person, points down at 3 metres along the ladder from A. The wall pushes on the top with R_w, pointing away from the wall. At the foot the ground pushes up with R and friction F points towards the wall.'), {
    footToWall: 4, height: 4 * Math.sqrt(3), weight: 100, angleText: `60${DEGREE}`, person: { along: 3, text: '500 N', force: 500 },
  }),
  'moments-q-exam-ladder': () => ladderFigure(rodMeta('q-exam-ladder', 'A ladder against a smooth wall', 'A uniform ladder AB, 6.5 metres long, leaning against a smooth vertical wall on the right, with its foot A on rough horizontal ground. The foot is 2.5 metres from the wall and the top B is 6 metres above the ground. The weight W of the ladder is 240 newtons, at its middle. The wall pushes on the top with R_w, pointing away from the wall. At the foot the ground pushes up with R and friction F points towards the wall. Dimension lines show 2.5 metres along the ground and 6 metres up the wall.'), {
    footToWall: 2.5, height: 6, weight: 240, footText: '2.5 m', heightText: '6 m',
  }),

  // Lesson 5: the first example, a force at an angle to a rod, two ways
  'moments-angle-parts': () => forceAtAngle(rodMeta('angle-parts', 'A force at 30 degrees to a rod, split into two parts', 'A horizontal rod pivoted at its left end. A force of 10 newtons acts on the rod 2 metres from the pivot, up and to the left, at 30 degrees to the rod, which is marked with an arc. It is split into two dashed parts. One, labelled 10 sin 30 degrees, points straight up, across the rod. The other, labelled 10 cos 30 degrees, points left along the rod, and a dashed line shows that its line runs straight through the pivot.'), {
    metres: 2, newtons: 10, rodAngle: 30, shows: 'parts',
  }),
  'moments-angle-perpendicular': () => forceAtAngle(rodMeta('angle-perpendicular', 'The perpendicular distance from the pivot to the line of action', 'The same rod and the same force of 10 newtons, 2 metres from the pivot and at 30 degrees to the rod. A dashed line carries on the line of action of the force in both directions. A solid line runs from the pivot to the line of action and meets it at a right angle, which is marked. It is labelled 1 metre.'), {
    metres: 2, newtons: 10, rodAngle: 30, shows: 'perpendicular',
  }),

  // Opening examples and "Now you finish it" (faded) examples: given values only, unknowns as letters
  'moments-seesaw': () => beamFigure('seesaw', {
    title: 'A seesaw with a child on each side of its pivot',
    desc: 'A horizontal seesaw AB, 3 metres long, with a pivot labelled C under its middle. A force of 40 newtons, one child, points down at A, 1.5 metres to the left of the pivot. A force of 60 newtons, the other child, points down 1 metre to the right of the pivot. The longer the arrow, the bigger the force. The word anticlockwise is written under the left side and the word clockwise under the right side.',
    length: 3,
    supports: [pivot(1.5, 'C')],
    loads: [load(0, '40 N', { force: 40 }), load(2.5, '60 N', { force: 60 })],
    distances: [span(0, 1.5, '1.5 m'), span(1.5, 2.5, '1 m')],
    notes: [{ at: 0.75, text: 'anticlockwise' }, { at: 2.25, text: 'clockwise' }],
  }),
  'moments-ladder-example': () => ladderFigure(rodMeta('ladder-example', 'The four forces on a ladder against a smooth wall', 'A uniform ladder AB leaning against a vertical wall on the right, with its foot A on horizontal ground, 2 metres from the wall, and its top B 5 metres up. The weight W points down at the middle of the ladder. The wall pushes on the top with a horizontal force R_w pointing away from the wall. At the foot the ground pushes up with R and friction F points towards the wall. Dimension lines show 2 metres along the ground and 5 metres up the wall.'), {
    footToWall: 2, height: 5, weight: 1, footText: '2 m', heightText: '5 m',
  }),
  'moments-ladder-example-distances': () => ladderFigure(rodMeta('ladder-example-distances', 'The distances from the foot of the ladder to two lines of action', 'The same ladder and the same four forces. A dashed line carries the line of action of the wall\'s push R_w horizontally to the left, and a dimension line shows that it is 5 metres above the foot A. A dashed line carries the line of action of the weight W straight down to the ground, and a dimension line shows that it is 1 metre along the ground from the foot A.'), {
    footToWall: 2, height: 5, weight: 1, middleDistance: '1 m', heightText: '5 m', linesOfAction: true,
  }),
  'moments-faded-one-force': () => beamFigure('faded-one-force', {
    title: 'A force at right angles to a rod, 0.35 metres from its pivot',
    desc: 'A horizontal rod AB with a pivot labelled C under it. A force of 40 newtons points down onto the rod, at right angles to it, to the right of the pivot. A dimension line shows 0.35 metres from the pivot to the force.',
    length: 0.6,
    supports: [pivot(0.1, 'C')],
    loads: [load(0.45, '40 N', { force: 40 })],
    distances: [span(0.1, 0.45, '0.35 m')],
  }),
  'moments-faded-two-forces': () => beamFigure('faded-two-forces', {
    title: 'A light rod pivoted at C with a force at each end',
    desc: 'A horizontal light rod AB, 3 metres long, with a pivot labelled C under it, 0.5 metres from A. A force of 18 newtons points down at A and a force of 7 newtons points down at B. The longer the arrow, the bigger the force. Dimension lines show 0.5 metres from A to C and 3 metres from A to B.',
    length: 3,
    supports: [pivot(0.5, 'C')],
    loads: [load(0, '18 N', { force: 18 }), load(3, '7 N', { force: 7 })],
    distances: [span(0, 0.5, '0.5 m'), span(0, 3, '3 m')],
  }),
  'moments-faded-light-rod': () => beamFigure('faded-light-rod', {
    title: 'A light rod on two supports with one load',
    desc: 'A horizontal light rod AB, 5 metres long, resting on supports at both ends. Upward reaction arrows are labelled R_A at A and R_B at B. A load of 100 newtons points down onto the rod at 2 metres from A. Dimension lines show 2 metres from A to the load and 5 metres from A to B.',
    length: 5,
    supports: [reaction(0, 'R_A'), reaction(5, 'R_B')],
    loads: [load(2, '100 N', { force: 100 })],
    distances: [span(0, 2, '2 m'), span(0, 5, '5 m')],
  }),
  'moments-faded-end-load': () => beamFigure('faded-end-load', {
    title: 'A uniform beam on supports at A and C with a load at B',
    desc: 'A horizontal uniform beam AB, 4 metres long, resting on supports at A and at C, 3 metres from A. Upward reaction arrows are labelled R_A at A and R_C at C. The weight of 150 newtons points down at the middle of the beam and a load of 30 newtons points down at B. Dimension lines show 3 metres from A to C and 4 metres from A to B.',
    length: 4,
    supports: [reaction(0, 'R_A'), reaction(3, 'R_C')],
    loads: [load(2, '150 N', { force: 150 }), load(4, '30 N', { force: 30 })],
    distances: [span(0, 3, '3 m'), span(0, 4, '4 m')],
  }),
  'moments-faded-diving-board': () => beamFigure('faded-diving-board', {
    title: 'A diving board about to tilt about C',
    desc: 'A horizontal uniform diving board AB, 3 metres long, resting on supports at A and at C, 2 metres from A. The board is about to tilt about C, so the only reaction arrow, labelled R_C, is at C. The weight of 120 newtons points down at the middle of the board and a child of weight 240 newtons stands at a distance x from A, beyond C. Dimension lines show 2 metres from A to C and x from A to the child.',
    length: 3,
    supports: [reaction(2, 'R_C')],
    loads: [load(1.5, '120 N', { force: 120 }), load(2.75, '240 N', { force: 240, atUnknown: true })],
    distances: [span(0, 2, '2 m'), span(0, 2.75, 'x', { toUnknown: true })],
    notToScale: true,
  }),
  'moments-faded-centre-reaction': () => beamFigure('faded-centre-reaction', {
    title: 'A non-uniform rod on supports at its ends, with one reaction given',
    desc: 'A horizontal non-uniform rod AB, 5 metres long, resting on supports at both ends. Upward reaction arrows are labelled R_A at A and 48 N at B. The weight of 120 newtons points down at the centre of mass, a distance x from A. Dimension lines show x from A to the weight and 5 metres from A to B.',
    length: 5,
    supports: [reaction(0, 'R_A'), reaction(5, '48 N', { force: 48 })],
    loads: [load(1.2, '120 N', { force: 120, atUnknown: true })],
    distances: [span(0, 1.2, 'x', { toUnknown: true }), span(0, 5, '5 m')],
    notToScale: true,
  }),
  'moments-faded-centre-balance': () => beamFigure('faded-centre-balance', {
    title: 'A non-uniform rod balanced on a pivot with a load at A',
    desc: 'A horizontal non-uniform rod AB, 2.4 metres long, balanced on a pivot labelled C, 0.9 metres from A. A load of 18 newtons points down at A. The weight of 36 newtons points down at the centre of mass, on the other side of C from A, a distance x from A. Dimension lines show 0.9 metres from A to C and x from A to the weight.',
    length: 2.4,
    supports: [pivot(0.9, 'C')],
    loads: [load(0, '18 N', { force: 18 }), load(1.9, '36 N', { force: 36, atUnknown: true })],
    distances: [span(0, 0.9, '0.9 m'), span(0, 1.9, 'x', { toUnknown: true })],
    notToScale: true,
  }),
  'moments-faded-angled-force': () => rodFigure(rodMeta('faded-angled-force', 'A force at 25 degrees to a rod, 0.6 metres from its pivot', 'A horizontal rod with a pivot at its left end. A force of 12 newtons acts on the rod at 0.6 metres from the pivot, pointing down and to the right at 25 degrees to the line of the rod, which is marked with an arc. A dimension line shows 0.6 metres from the pivot to the point where the force acts.'), {
    length: 1,
    rodPixels: 360,
    pivotName: 'pivot',
    arrows: [{ at: 0.6, angle: 335, force: 12, text: '12 N' }],
    marks: [{ at: 0.6, from: RIGHT, to: 335, text: `25${DEGREE}`, radius: 80 }],
    distances: [{ from: 0, to: 0.6, text: '0.6 m', belowPivotName: true }],
  }),
  'moments-faded-light-string': () => rodFigure(rodMeta('faded-light-string', 'A light rod hinged to a wall, with a load, held by a string', 'A horizontal light rod AB, 1.5 metres long, hinged to a wall at A. A light string runs from B up to a point on the wall above A, at 55 degrees to the rod, which is marked with an arc at B. The tension T points from B along the string. A load of 45 newtons points down at B. At A the horizontal part H of the hinge force points away from the wall. A dimension line shows 1.5 metres from A to B.'), {
    length: 1.5,
    wall: true,
    string: { angle: 55 },
    rodPixels: 240,
    arrows: [
      { at: 1.5, angle: DOWN, onto: true, force: 45, labelSide: 'mid-right', text: '45 N' },
      { at: 1.5, angle: 180 - 55, unknown: true, largest: true, labelSide: 'tip', text: 'T' },
      { at: 0, angle: RIGHT, text: 'H', unknown: true, dy: 36 },
    ],
    marks: [{ at: 1.5, from: LEFT, to: 125, text: `55${DEGREE}`, radius: 60 }],
    distances: [{ from: 0, to: 1.5, text: '1.5 m' }],
  }),
  'moments-faded-ladder': () => ladderFigure(rodMeta('faded-ladder', 'A uniform ladder against a smooth wall', 'A uniform ladder leaning against a vertical wall on the right, with its foot on horizontal ground, 4 metres from the wall, and its top 3 metres above the ground. The weight W of the ladder is 150 newtons, at its middle. The wall pushes on the top with R_w, pointing away from the wall. At the foot the ground pushes up with R and friction F points towards the wall. Dimension lines show 4 metres along the ground and 3 metres up the wall.'), {
    footToWall: 4, height: 3, weight: 150, footText: '4 m', heightText: '3 m', longestSideArrow: 90, // so the wall's push stops short of the weight's arrow
  }),
  'moments-faded-flip-load': () => beamFigure('faded-flip-load', {
    title: 'A light rod with both reactions given and one unknown load',
    desc: 'A horizontal light rod AB, 4 metres long, resting on supports at both ends. Upward reaction arrows are labelled 18 N at A and 12 N at B. One load P points down onto the rod at a distance x from A. Dimension lines show x from A to the load and 4 metres from A to B.',
    length: 4,
    supports: [reaction(0, '18 N', { force: 18 }), reaction(4, '12 N', { force: 12 })],
    loads: [load(0.8, 'P', { atUnknown: true })],
    distances: [span(0, 0.8, 'x', { toUnknown: true }), span(0, 4, '4 m')],
    notToScale: true,
  }),
};
