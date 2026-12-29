// Drawing helpers for the A-level Mechanics course's figures (docs/alevel-mechanics-plan.md, section 8: the diagram
// standard). Built on the A-level plane() for the mapping of a graph, with its own axes (so a long axis name is never
// clipped), and on the A-level label() for text. Every figure is drawn FROM its data and carries it in data-*
// attributes, so a test can read the figure back; a picture can never disagree with its numbers.
//
//   forceDiagram({ forces, marks, body, bodyLabel })      a particle or block with force arrows and marked angles
//   inclinedPlane({ angle, forces })                      a block on a slope, the angle marked at its foot
//   pulleySystem({ variant: 'hanging' | 'table', ... })   two particles over a pulley
//   beam({ length, supports, loads, distances })          a beam with supports, loads and dimension lines
//   motionGraph({ kind, points | curve, ... })            a velocity-time, displacement-time or acceleration-time graph
//   motionLine({ range, positions, bodies })              a track with origin O, marked positions and bodies with arrows
//   projectilePath({ speed, angle, height, g })           the true path of a projectile at equal scales
//
// Directions: an ANGLE is in degrees, anticlockwise from the right (0 points right, 90 up, 180 left, 270 down), and a
// force arrow STARTS at the body and points in the direction the force acts. A force's label is the force (W, R, T,
// F or "12 N"), placed beyond the arrow's tip. Motion and acceleration are drawn dashed (class motion-arrow), so they
// are never mistaken for a force. Each function returns the finished <svg>. Pass { id, title, desc }: every figure
// throws on an empty title or desc. A question figure's desc must give the given values but never the answer.
// Output is deterministic. Styles are in public/css/book-mech.css.
import { TOPICS } from './topics.mjs';
import { plane, label } from '../alevel/figure-lib.mjs';

const fmt = (n) => (Math.round(n * 100) / 100).toString();
const num = (n) => String(Math.round(n * 1e6) / 1e6);
const esc = (t) => String(t).replaceAll('&', '&amp;').replaceAll('<', '&lt;').replaceAll('>', '&gt;').replaceAll('"', '&quot;');
const radians = (degrees) => (degrees * Math.PI) / 180;

const WIDTH = 720;
const ARROWHEAD_LENGTH = 20;
const ARROWHEAD_HALF_WIDTH = 8;
const BASE_ARROW_LENGTH = 110;
const LABEL_GAP = 20;

// The Further Mechanics book draws with this library too. The placing that makes room for the A-level book's larger phone
// text applies only to this book's own pictures, so the other book's keep their labels where they were.
let isAnotherBook = true;
const TOPIC_ID_STARTS = TOPICS.map((topic) => `${topic.id}-`);
/** Called first by every figure function: whether the picture being drawn is this book's, from its id. */
const notingTheBook = (id) => { isAnotherBook = !TOPIC_ID_STARTS.some((start) => String(id).startsWith(start)); };

function requireMeta(name, { id, title, desc }) {
  if (!id || !/^[a-z0-9-]+$/.test(id)) throw new Error(`${name}: id must be lower-case letters, digits and hyphens`);
  if (!title || !String(title).trim()) throw new Error(`${name} "${id}": the title must not be empty`);
  if (!desc || !String(desc).trim()) throw new Error(`${name} "${id}": the desc must not be empty`);
}

function requireNumbers(name, values) {
  for (const [what, value] of Object.entries(values)) {
    if (!Number.isFinite(value)) throw new Error(`${name}: ${what} must be a number`);
  }
}

function requireLabel(name, what, text) {
  if (typeof text !== 'string' || !text.trim()) throw new Error(`${name}: ${what} needs a label`);
}

/** The wrapper every figure shares: a titled, described <svg> with its figure name in data-figure. */
/** On a squared background a label wipes the rules from around its own letters. */
export const withHalos = (body) => body.replace(/<text class="svg-t([^"]*)"/g, (tag, others) => (others.split(' ').includes('halo') ? tag : `<text class="svg-t${others} halo"`));

function wrap(name, { id, title, desc }, width, height, body, extra = '', defs = '', top = 0) {
  requireMeta(name, { id, title, desc });
  return `<svg class="graph-svg mech-fig" data-figure="${name}"${extra} viewBox="0 ${fmt(top)} ${width} ${fmt(height - top)}" role="img" aria-labelledby="${id}-t ${id}-d" xmlns="http://www.w3.org/2000/svg"><title id="${id}-t">${esc(title)}</title><desc id="${id}-d">${esc(desc)}</desc>${defs ? `<defs>${defs}</defs>` : ''}${body}</svg>`;
}

/** A point `distance` from (x, y) in the direction `angle` (anticlockwise from the right; the page's y runs down). */
const polar = (x, y, distance, angle) => [x + distance * Math.cos(radians(angle)), y - distance * Math.sin(radians(angle))];

const ARROW_KINDS = Object.freeze(['force', 'motion', 'velocity', 'acceleration']);
const DOUBLE_HEAD_GAP = 12; // an acceleration arrow has a second head this far behind the first

/**
 * An arrow from (x0, y0) to a tip at (x1, y1), with a filled head. `kind` is 'force' (solid), 'motion' (dashed),
 * 'velocity' (dashed, the same pattern as motion) or 'acceleration' (DOTTED with a DOUBLE head), so a velocity and an
 * acceleration on one body differ from each other, and from a force, by more than colour. The shaft stops where the
 * head starts, so the dash pattern never pokes through the tip.
 */
function arrowSvg(x0, y0, x1, y1, { kind = 'force', data = '' } = {}) {
  const length = Math.hypot(x1 - x0, y1 - y0);
  const unitX = (x1 - x0) / length;
  const unitY = (y1 - y0) / length;
  const headAt = (tipX, tipY) => {
    const baseX = tipX - unitX * ARROWHEAD_LENGTH;
    const baseY = tipY - unitY * ARROWHEAD_LENGTH;
    const points = [[tipX, tipY], [baseX - unitY * ARROWHEAD_HALF_WIDTH, baseY + unitX * ARROWHEAD_HALF_WIDTH], [baseX + unitY * ARROWHEAD_HALF_WIDTH, baseY - unitX * ARROWHEAD_HALF_WIDTH]];
    return { baseX, baseY, svg: `<polygon class="arrowhead ${kind === 'force' ? 'force-head' : 'motion-head'}" points="${points.map(([x, y]) => `${fmt(x)},${fmt(y)}`).join(' ')}"/>` };
  };
  const isDouble = kind === 'acceleration';
  const front = headAt(x1, y1);
  const back = isDouble ? headAt(x1 - unitX * DOUBLE_HEAD_GAP, y1 - unitY * DOUBLE_HEAD_GAP) : front;
  const cls = kind === 'force' ? 'force-arrow' : 'motion-arrow';
  const extra = kind === 'velocity' ? ' velocity-arrow' : isDouble ? ' acceleration-arrow' : '';
  return `<g class="${cls}-group"${data}><line class="${cls}${extra}" x1="${fmt(x0)}" y1="${fmt(y0)}" x2="${fmt(back.baseX)}" y2="${fmt(back.baseY)}"/>${isDouble ? back.svg : ''}${front.svg}</g>`;
}

/** Where a label goes beyond the tip (x, y) of an arrow that points in direction `angle`: [x, y, text-anchor]. `side`
 * ('above', 'below', 'left' or 'right' of the tip) overrides the default, for an arrow that lies along a string the
 * label would otherwise sit on. */
function labelPlacement(x, y, angle, side = null) {
  const placed = {
    above: [x, y - 14, 'middle'], below: [x, y + 30, 'middle'], left: [x - 14, y + 8, 'end'], right: [x + 14, y + 8, 'start'],
    rightHigh: [x + 14, y + 2, 'start'], // beside a tip that is close to the ground, lifted so the label does not sit on the ground line or its hatching
  };
  if (side !== null && !(side in placed)) throw new Error(`a label side is above, below, left, right or rightHigh, not "${side}"`);
  if (side !== null) return placed[side];
  const [bx, by] = polar(x, y, LABEL_GAP, angle);
  const cos = Math.cos(radians(angle));
  const sin = Math.sin(radians(angle));
  return [bx, by + (sin > 0.3 ? -6 : sin < -0.3 ? 24 : 8), cos > 0.3 ? 'start' : cos < -0.3 ? 'end' : 'middle'];
}

/** A text label beyond the tip (x, y) of an arrow that points in direction `angle`. */
function labelBeyond(x, y, angle, text, { cls = '', side = null, floorY = Infinity } = {}) {
  const [lx, ly, anchor] = clearOfFloor(labelPlacement(x, y, angle, side), y, floorY);
  return `<text class="svg-t ${cls}" x="${fmt(lx)}" y="${fmt(ly)}" text-anchor="${anchor}">${label(text)}</text>`;
}

const LABEL_FLOOR_CLEARANCE = 8; // the lowest a label's baseline sits above the floor, so neither the line nor the hatching runs through it

/** The label at [x, y, anchor], lifted clear of the floor when the arrow's tip is above it (a label under the floor stays). */
const clearOfFloor = ([x, y, anchor], tipY, floorY) => [x, !isAnotherBook && tipY <= floorY ? Math.min(y, floorY - LABEL_FLOOR_CLEARANCE) : y, anchor];

const LABEL_CHARACTER_WIDTH = 19; // an estimate, in drawing units, of one bold character of an arrow's label (at its largest, on a phone)
const labelBoxHeight = () => (isAnotherBook ? 36 : 31);

/** An estimate of the box a label at [x, y, anchor] fills, as [left, top, right, bottom]. */
function labelBox([x, y, anchor], text) {
  const width = String(text).replace(/[\^_]/g, '').length * LABEL_CHARACTER_WIDTH;
  const left = anchor === 'start' ? x : anchor === 'end' ? x - width : x - width / 2;
  return [left, y - 22, left + width, y - 22 + labelBoxHeight()];
}

const boxesOverlap = (a, b) => a[0] < b[2] && b[0] < a[2] && a[1] < b[3] && b[1] < a[3];

/** The estimated box of the label angleMarkSvg writes for the same arguments, so arrow labels can keep clear of it. */
function angleLabelBox(cx, cy, { from, to, label: text = '', radius = 64, labelOffset = 28, right = false }) {
  const turn = ((((to - from) % 360) + 540) % 360) - 180;
  const [tx, ty] = polar(cx, cy, (right ? 30 : radius) + labelOffset, from + turn / 2);
  return labelBox([tx, ty + 7, 'middle'], text);
}

/** In this book a narrow angle gets a bigger arc, so its label has room between the two arms. */
function roomFor(mark, usual) {
  if (isAnotherBook || mark.right || mark.keepArc) return mark; // keepArc: the usual arc reads better here
  const half = Math.abs(((((mark.to - mark.from) % 360) + 540) % 360) - 180) / 2;
  return { ...mark, radius: Math.max(mark.radius ?? usual, Math.min(140, Math.ceil(26 / Math.sin(radians(half))) - 10)) };
}

/** An arc about (cx, cy) from direction `from` to direction `to`, with its label beyond the middle of the arc. A right
 * angle is a small square instead. */
function angleMarkSvg(cx, cy, { from, to, label: text = '', radius = 64, labelOffset = 28, right = false, labelAt = null }) {
  const turn = ((((to - from) % 360) + 540) % 360) - 180; // the short way round, in (-180, 180]
  const middle = from + turn / 2;
  const data = ` data-from="${num(from)}" data-to="${num(to)}" data-label="${esc(text)}"`;
  let shape;
  if (right) {
    const [ax, ay] = polar(cx, cy, 30, from);
    const [bx, by] = polar(cx, cy, 30, to);
    const [dx, dy] = [ax + bx - cx, ay + by - cy];
    shape = `<polyline class="angle-mark" points="${fmt(ax)},${fmt(ay)} ${fmt(dx)},${fmt(dy)} ${fmt(bx)},${fmt(by)}"/>`;
  } else {
    const [ax, ay] = polar(cx, cy, radius, from);
    const [bx, by] = polar(cx, cy, radius, from + turn);
    shape = `<path class="angle-mark" d="M${fmt(ax)} ${fmt(ay)} A${fmt(radius)} ${fmt(radius)} 0 0 ${turn > 0 ? 0 : 1} ${fmt(bx)} ${fmt(by)}"/>`;
  }
  const [tx, ty] = polar(cx, cy, (right ? 30 : radius) + labelOffset, middle);
  const [wordsX, wordsY, wordsAnchor] = labelAt ?? [tx, ty + 7, 'middle']; // `labelAt` puts the label somewhere else, such as clear of a flat path
  const words = text ? `<text class="svg-t small" x="${fmt(wordsX)}" y="${fmt(wordsY)}" text-anchor="${wordsAnchor}">${label(text)}</text>` : '';
  return `<g class="angle-group"${data}>${shape}${words}</g>`;
}

/** How far from a body's centre its outline lies, in the direction `angle`. A circle is `{ radius }`; a rectangle is
 * `{ halfWidth, halfHeight, tilt }`, tilted anticlockwise by `tilt` degrees. */
function edgeDistance(shape, angle) {
  if (shape.radius !== undefined) return shape.radius;
  const local = radians(angle - (shape.tilt ?? 0));
  const across = Math.abs(Math.cos(local));
  const up = Math.abs(Math.sin(local));
  return Math.min(across < 1e-9 ? Infinity : shape.halfWidth / across, up < 1e-9 ? Infinity : shape.halfHeight / up);
}

const ARROW_SPREAD = 48; // the sideways gap between arrows that share a direction, when they are spread
const OFFSET_MARGIN = 8; // an offset arrow still starts this far inside the body's outline
const RIGHT_ANGLE_SIZE = 14;
const MIN_SHRUNK_ARROW_LENGTH = 30; // an arrow shortened to fit above the ground is never drawn shorter than its head and a little shaft
const UNKNOWN_LENGTH = 0.8; // the one length every unknown force is drawn at, whatever its size, so its length gives nothing away

/** The page's angle, in [0, 360), of an angle given in the slope's frame when `frame` is 'slope', else as it stands. */
const pageAngle = (force, frameAngle) => (force.frame === 'slope' ? frameAngle : 0) + force.angle;

/**
 * Where the ray from the body's centre, moved `offset` pixels to the left of direction `angle`, leaves the body's outline.
 * With no offset this is the distance edgeDistance gives, so figures that do not offset are drawn as they always were.
 */
function outlinePoint(cx, cy, shape, angle, offset = 0) {
  if (offset === 0) return polar(cx, cy, edgeDistance(shape, angle), angle);
  const [originX, originY] = polar(cx, cy, offset, angle + 90);
  if (shape.radius !== undefined) return polar(originX, originY, Math.sqrt(shape.radius ** 2 - offset ** 2), angle);
  const local = radians(angle - (shape.tilt ?? 0));
  const [directionX, directionY] = [Math.cos(local), Math.sin(local)];
  const [startX, startY] = [-offset * Math.sin(local), offset * Math.cos(local)]; // the shifted origin, in the body's own frame
  const reach = (half, start, direction) => (Math.abs(direction) < 1e-9 ? Infinity : ((direction > 0 ? half : -half) - start) / direction);
  const distance = Math.min(reach(shape.halfWidth, startX, directionX), reach(shape.halfHeight, startY, directionY));
  return polar(originX, originY, distance, angle);
}

/** How far a line along `angle` can be moved sideways and still cross the body, less a margin. */
function maxOffset(shape, angle) {
  if (shape.radius !== undefined) return Math.max(shape.radius - OFFSET_MARGIN, 0);
  const local = radians(angle - (shape.tilt ?? 0));
  return shape.halfWidth * Math.abs(Math.sin(local)) + shape.halfHeight * Math.abs(Math.cos(local)) - OFFSET_MARGIN;
}

/**
 * The sideways offset of each force (pixels, positive to the left of the arrow's direction). A force's own `offset`
 * wins. With `spread`, forces that share a direction (forces and motion arrows alike) are spread evenly about the
 * centre so each can be seen and labelled; otherwise an arrow has no offset.
 */
function arrowOffsets(name, shape, angles, forces, spread) {
  const offsets = forces.map((force) => force.offset ?? 0);
  forces.forEach((force, index) => {
    if (force.offset !== undefined) requireNumbers(name, { [`the offset of ${force.label}`]: force.offset });
    if (force.offset !== undefined && Math.abs(force.offset) > maxOffset(shape, angles[index])) throw new Error(`${name}: the offset of ${force.label} puts it off the body (at most ${Math.floor(maxOffset(shape, angles[index]))})`);
  });
  if (!spread) return offsets;
  const sameDirection = (a, b) => Math.abs((((angles[a] - angles[b]) % 360) + 540) % 360 - 180) < 0.5;
  forces.forEach((force, index) => {
    if (force.offset !== undefined) return;
    const group = forces.map((_, other) => other).filter((other) => forces[other].offset === undefined && sameDirection(index, other));
    if (group.length < 2) return;
    const spacing = Math.min(ARROW_SPREAD, (2 * maxOffset(shape, angles[index])) / (group.length - 1));
    if (!(spacing >= 28)) throw new Error(`${name}: there is no room to spread ${group.length} arrows that share a direction on this body`);
    offsets[index] = (group.indexOf(index) - (group.length - 1) / 2) * spacing;
  });
  return offsets;
}

/** A small square at the foot of a perpendicular: `contact` is where the force's line meets the surface, `surface` the
 * direction along the surface and `normal` the direction of the force (into the body). */
function rightAngleSvg([contactX, contactY], surface, normal, forceLabel) {
  const [alongX, alongY] = polar(contactX, contactY, RIGHT_ANGLE_SIZE, surface);
  const [upX, upY] = polar(contactX, contactY, RIGHT_ANGLE_SIZE, normal);
  const corner = [alongX + upX - contactX, alongY + upY - contactY];
  return `<polyline class="angle-mark right-angle-mark" data-right-angle="${esc(forceLabel)}" points="${fmt(alongX)},${fmt(alongY)} ${fmt(corner[0])},${fmt(corner[1])} ${fmt(upX)},${fmt(upY)}"/>`;
}

/**
 * Where the arrows for the forces on a body centred at (cx, cy) go: each starts on the body's outline and points the way
 * the force acts. `frameAngle` turns an angle given in the slope's frame into the page's. An arrow that would end below
 * `floorY` (the ground) is shortened to stop above it, down to a third of its usual length. `surfaceAngle` is the
 * direction along the surface the body rests on (null when no surface is drawn); a force with `rightAngle` is
 * checked to be perpendicular to it and gets a square where it meets it.
 */
function layoutForces(name, cx, cy, shape, forces, { frameAngle = 0, floorY = Infinity, spread = false, surfaceAngle = null, shrinkAs = null } = {}) {
  if (!Array.isArray(forces) || forces.length === 0) throw new Error(`${name}: give at least one force`);
  const seen = new Set();
  for (const force of forces) {
    requireLabel(name, 'a force', force.label);
    requireNumbers(name, { [`the angle of ${force.label}`]: force.angle });
    if (seen.has(force.label)) throw new Error(`${name}: two forces are both labelled "${force.label}"`);
    seen.add(force.label);
  }
  const angles = forces.map((force) => pageAngle(force, frameAngle));
  const offsets = arrowOffsets(name, shape, angles, forces, spread);
  const plans = forces.map((force, index) => {
    if (force.unknown && force.length !== undefined) throw new Error(`${name}: ${force.label} is unknown, so it has no length of its own (a given length would show how big it is)`);
    const factor = force.length ?? (force.unknown ? UNKNOWN_LENGTH : 1);
    if (!(factor >= 0.5 && factor <= 1.4)) throw new Error(`${name}: the length of ${force.label} must be between 0.5 and 1.4`);
    const kind = force.kind ?? 'force';
    if (!ARROW_KINDS.includes(kind)) throw new Error(`${name}: ${force.label} has kind "${kind}", which is neither "force" nor "motion" (nor "velocity" or "acceleration")`);
    const [angle, offset] = [angles[index], offsets[index]];
    const [startX, startY] = outlinePoint(cx, cy, shape, angle, offset);
    return { factor, kind, angle, offset, startX, startY };
  });
  // An arrow that would end below the ground is shortened, and EVERY arrow is shortened by the same fraction, so the
  // drawn lengths stay in proportion (a reaction never longer than the weight it balances part of, a part never longer
  // than the whole).
  const shrink = shrinkAs ?? Math.min(1, ...plans.map(({ factor, angle, startY }) => {
    const tipY = startY - Math.sin(radians(angle)) * BASE_ARROW_LENGTH * factor;
    return tipY > floorY ? (floorY - startY) / -Math.sin(radians(angle)) / (BASE_ARROW_LENGTH * factor) : 1;
  }));
  return forces.map((force, index) => {
    const { kind, angle, offset, startX, startY } = plans[index];
    const factor = plans[index].factor * shrink;
    if (shrink < 1 && BASE_ARROW_LENGTH * factor < MIN_SHRUNK_ARROW_LENGTH) throw new Error(`${name}: there is no room above the ground for the arrow ${force.label}`);
    const [tipX, tipY] = polar(startX, startY, BASE_ARROW_LENGTH * factor, angle);
    let rightAngle = '';
    if (force.rightAngle) {
      if (surfaceAngle === null) throw new Error(`${name}: ${force.label} has a right-angle mark but there is no surface (give a surface)`);
      if (Math.abs((((angle - surfaceAngle) % 180) + 180) % 180 - 90) > 0.01) throw new Error(`${name}: ${force.label} is not perpendicular to the surface, so it has no right angle to mark`);
      const contact = outlinePoint(cx, cy, shape, angle + 180, -offset);
      // The square's arm along the surface runs towards the body's middle, so it never sticks out past the body.
      const towardsMiddle = (cx - contact[0]) * Math.cos(radians(surfaceAngle)) - (cy - contact[1]) * Math.sin(radians(surfaceAngle)) < -0.5;
      rightAngle = rightAngleSvg(contact, surfaceAngle + (towardsMiddle ? 180 : 0), angle, force.label);
    }
    return { force, kind, angle, offset, startX, startY, tipX, tipY, floorY, rightAngle, unknown: force.unknown === true };
  });
}

/** The SVG for laid-out arrows: each arrow with its label beyond the tip, then any right-angle marks. */
function arrowsSvg(laidOut, avoidBoxes = [], groundLineY = null) {
  const placedBoxes = [...avoidBoxes];
  const arrows = laidOut.map(({ force, kind, angle, offset, startX, startY, tipX, tipY, floorY: shortenFloorY, unknown }) => {
    const floorY = isAnotherBook ? shortenFloorY : groundLineY ?? shortenFloorY; // where the floor is drawn (arrows may be shortened above a lower line, or not at all)
    const data = ` data-force="${esc(force.label)}" data-angle="${num(angle)}" data-kind="${kind}"${offset ? ` data-offset="${num(offset)}"` : ''}${unknown ? ' data-unknown="true"' : ''}`;
    // A label below a downward arrow's tip would sit on the ground line, so beside the tip (and lifted off the ground) instead.
    const isLowDownwardArrow = Math.sin(radians(angle)) < -0.3 && tipY > shortenFloorY - 56;
    const side = force.labelSide ?? (isLowDownwardArrow ? 'rightHigh' : null);
    // A label that would land on one already placed moves to the first free side of its tip (an author's labelSide stays).
    const sides = force.labelSide ? [side] : [side, 'right', 'left', 'above', 'below'];
    const chosen = sides.find((candidate) => {
      const box = labelBox(clearOfFloor(labelPlacement(tipX, tipY, angle, candidate), tipY, floorY), force.label);
      return placedBoxes.every((other) => !boxesOverlap(box, other));
    });
    const finalSide = chosen === undefined ? side : chosen;
    placedBoxes.push(labelBox(clearOfFloor(labelPlacement(tipX, tipY, angle, finalSide), tipY, floorY), force.label));
    // `labelNudge` slides one label sideways from where its side puts it, to stand clear of a neighbouring arrow.
    return arrowSvg(startX, startY, tipX, tipY, { kind, data }) + labelBeyond(tipX + (force.labelNudge ?? 0), tipY, angle, force.label, { cls: kind === 'force' ? '' : 'alt', side: finalSide, floorY });
  });
  return arrows.join('') + laidOut.map(({ rightAngle }) => rightAngle).join('');
}

const forceArrowsSvg = (name, cx, cy, shape, forces, frameAngle = 0, floorY = Infinity, { avoid = [], ...options } = {}) => arrowsSvg(layoutForces(name, cx, cy, shape, forces, { frameAngle, floorY, ...options }), avoid);

const bodySvg = (cx, cy, shape, name) => {
  const text = name ? `<text class="svg-t small" x="${fmt(cx)}" y="${fmt(cy + 7)}" text-anchor="middle">${label(name)}</text>` : '';
  if (shape.radius !== undefined) return `<circle class="body-particle" cx="${fmt(cx)}" cy="${fmt(cy)}" r="${shape.radius}"/>`;
  const rotation = shape.tilt ? ` transform="rotate(${fmt(-shape.tilt)} ${fmt(cx)} ${fmt(cy)})"` : '';
  return `<g${rotation}><rect class="body-block" x="${fmt(cx - shape.halfWidth)}" y="${fmt(cy - shape.halfHeight)}" width="${shape.halfWidth * 2}" height="${shape.halfHeight * 2}"/>${text}</g>`;
};

const PARTICLE = Object.freeze({ radius: 11 });
const BLOCK = Object.freeze({ halfWidth: 46, halfHeight: 28, tilt: 0 });

const NAME_PADDING = 10; // between a block's name and its outline, each side

/** An estimate of a block name's width in drawing units, at its largest (on a phone) and in a slightly wider font. */
const nameWidth = (name) => [...String(name).replace(/[\^_{}]/g, '')].reduce((total, character) => total + (' ,.:;ilI1'.includes(character) ? 10 : 'mwMW'.includes(character) ? 27 : 18), 0);

/** Half the width a block needs for its name to sit inside its outline. */
export const halfWidthForName = (name) => Math.ceil(nameWidth(name) / 2) + NAME_PADDING;

/** The block, widened where this book's name for it needs the room: its forces keep their lines and lengths. */
const fittedTo = (shape, name) => (isAnotherBook || !name || shape.radius !== undefined ? shape : { ...shape, halfWidth: Math.max(shape.halfWidth, halfWidthForName(name)) });

const KEY_WORDS = Object.freeze({ force: 'force', motion: 'motion', velocity: 'velocity', acceleration: 'acceleration' });

/** Where each entry of a key starts, how long its sample arrow is and how far its word is from it. In this book each entry
 * leaves room for its own word, so no sample arrow runs into the word before it. */
export function keyPlaces(words) {
  if (isAnotherBook) return words.map((word, index) => ({ x: 40 + index * 190, sample: 56, gap: 14 }));
  let next = 16;
  return words.map((word) => {
    const place = { x: next, sample: 56, gap: 12 };
    next += place.sample + place.gap + nameWidth(word) + 22;
    return place;
  });
}

/** A key along the bottom of a figure (at height `y`): a short sample of each kind of arrow drawn, with its name, so the
 * line style says what the arrow is. Only the kinds present in `kinds` are listed. */
function keySvg(kinds, y) {
  const present = ARROW_KINDS.filter((kind) => kinds.includes(kind));
  const places = keyPlaces(present.map((kind) => KEY_WORDS[kind]));
  const items = present.map((kind, index) => {
    const { x, sample, gap } = places[index];
    return `<g class="key-item" data-key="${kind}">${arrowSvg(x, y - 8, x + sample, y - 8, { kind })}<text class="svg-t small" x="${x + sample + gap}" y="${y}" text-anchor="start">${KEY_WORDS[kind]}</text></g>`;
  });
  return `<g class="key">${items.join('')}</g>`;
}

const SURFACE_HALF_WIDTH = 290;

/**
 * A flat surface the body rests on or hangs from, at height `y`: the ground line with the same hatching as an inclined
 * plane's, on the far side from the body (`side` 'below' or 'above'). Hatching is left out where an arrow crosses it.
 */
function surfaceSvg(side, centreX, y, crossings) {
  const [from, to] = [centreX - SURFACE_HALF_WIDTH, centreX + SURFACE_HALF_WIDTH];
  const hatch = Array.from({ length: Math.floor((to - from) / 26) + 1 }, (_, i) => from + 14 + i * 26)
    .filter((x) => x <= to + 14 && crossings.every((crossing) => Math.abs(x - 7 - crossing) > 16))
    .map((x) => (side === 'below'
      ? `<line class="ground-hatch" x1="${fmt(x)}" y1="${fmt(y + 4)}" x2="${fmt(x - 14)}" y2="${fmt(y + 20)}"/>`
      : `<line class="ground-hatch" x1="${fmt(x - 14)}" y1="${fmt(y - 4)}" x2="${fmt(x)}" y2="${fmt(y - 20)}"/>`)).join('');
  return `<g class="surface" data-surface="${side}"><line class="ground" x1="${fmt(from)}" y1="${fmt(y)}" x2="${fmt(to)}" y2="${fmt(y)}"/>${hatch}</g>`;
}

/**
 * A body with the forces on it. `forces`: [{ label, angle, length?, kind?, offset?, rightAngle? }]. `marks`: [{ from,
 * to, label, right? }], the angles between two directions, drawn at the body. `body` is 'particle' (a dot) or 'block'
 * (a rectangle, which may carry `bodyLabel` such as "5 kg"). A particle's `bodyLabel` is written beside the dot.
 *
 * Optional, and a figure that does not use them is drawn exactly as before:
 *  - `surface`: 'below' draws the ground under the body (hatched below it), 'above' a ceiling over it (hatched above),
 *    touching the body, so a reaction is plainly the surface pushing.
 *  - a force's `rightAngle: true` marks a small square where that force's line meets the surface (it needs a
 *    `surface`, and the force must be perpendicular to it: 90 degrees below, 270 above).
 *  - a force's `kind` is 'force' (solid, the default), 'motion' or 'velocity' (dashed) or 'acceleration' (dotted, with a
 *    double head), so a velocity and an acceleration on one body differ from each other and from a force; `key: true` adds
 *    a key of the kinds drawn.
 *  - a force's `unknown: true` draws it at one fixed neutral length (it may not also have a `length`), so a question's
 *    unknown force does not show its size; its arrow says data-unknown="true".
 *  - a force's `offset` (pixels, positive to the left of the arrow's direction) moves it sideways along the body, so two
 *    forces on one line are both seen; `spreadParallel: true` does that for every set of arrows sharing a direction
 *    (a dashed motion arrow too), centred about the body. Both need a block wide enough to hold the arrows.
 */
export function forceDiagram({ forces, marks = [], body = 'particle', bodyLabel = '', surface = null, spreadParallel = false, key = false, keyDrop = 0, id, title, desc }) {
  notingTheBook(id);
  if (body !== 'particle' && body !== 'block') throw new Error(`forceDiagram: body must be "particle" or "block", not "${body}"`);
  if (surface !== null && surface !== 'below' && surface !== 'above') throw new Error(`forceDiagram: surface must be "below" or "above", not "${surface}"`);
  const height = 460;
  const [cx, cy] = [WIDTH / 2, height / 2];
  const shape = body === 'particle' ? PARTICLE : fittedTo(BLOCK, bodyLabel);
  const halfHeight = shape.radius ?? shape.halfHeight;
  const surfaceY = surface === 'above' ? cy - halfHeight : cy + halfHeight;
  const laidOut = layoutForces('forceDiagram', cx, cy, shape, forces, { spread: spreadParallel, surfaceAngle: surface === null ? null : 0 });
  const crossings = laidOut.filter(({ tipY }) => (surface === 'below' ? tipY > surfaceY : tipY < surfaceY)).map(({ startX }) => startX);
  const particleLabelY = surface === 'below' ? cy - 20 : cy + 34; // never on the hatching
  const pieces = [
    surface === null ? '' : surfaceSvg(surface, cx, surfaceY, crossings),
    bodySvg(cx, cy, shape, body === 'block' ? bodyLabel : ''),
    body === 'particle' && bodyLabel ? `<text class="svg-t small" x="${cx + 18}" y="${particleLabelY}" text-anchor="start">${label(bodyLabel)}</text>` : '',
    arrowsSvg(laidOut, [], isAnotherBook ? null : surface === 'below' ? surfaceY : Infinity),
    key ? keySvg(laidOut.map((arrow) => arrow.kind), height - 16 + keyDrop) : '',
    ...marks.map((mark) => { requireNumbers('forceDiagram', { 'a mark’s from': mark.from, 'a mark’s to': mark.to }); if (!mark.at) return angleMarkSvg(cx, cy, roomFor(mark, 64));
      // A mark away from the particle: at the foot of an arrow, against a faint dashed line for the direction it is measured from.
      const [x, y] = mark.at;
      const [endX, endY] = polar(x, y, mark.radius + 40, mark.to);
      return `<line class="guide" x1="${fmt(x)}" y1="${fmt(y)}" x2="${fmt(endX)}" y2="${fmt(endY)}"/>${angleMarkSvg(x, y, mark)}`; }),
  ];
  return wrap('forceDiagram', { id, title, desc }, WIDTH, height + keyDrop, pieces.join(''), ` data-body="${body}"${surface === null ? '' : ` data-surface="${surface}"`}`);
}

/**
 * A block on a slope at `angle` degrees, the angle marked at the foot of the slope. Each force is { label, angle,
 * frame?, length?, kind? }: with frame 'slope' its angle is measured from the direction UP the slope (so 90 is
 * perpendicular to the slope, away from it, and 180 is down the slope); with frame 'page' (the default) from the right.
 * A force's `rightAngle: true` (it must be perpendicular to the slope) marks a small square where its line meets the
 * slope, as for the normal reaction; `offset` and `spreadParallel` work as for forceDiagram.
 * `marks`: [{ from, to, label, frame?, radius? }] an angle arc with its label drawn at the block, between two directions,
 * such as a rope's and the slope (`{ from: 0, to: 30, label: 'φ' }`: from up the slope to a force 30 degrees above it).
 * `from` and `to` are in the slope's frame unless `frame: 'page'`. When an arrow would end below the ground, every arrow
 * is shortened by the same fraction, so a reaction or a part of the weight stays in proportion to the weight.
 * `angleLabel` is the text at the angle mark: a letter such as θ, or "?" for an unknown (the slope is still drawn at
 * `angle`; the default label is the angle in degrees). `bodyLabel` writes a name or mass in the block, such as "A" or "5 kg".
 * `heightLabel` (default none) draws a vertical dimension line beside the high end of the slope, from the ground to the top,
 * with this text (a letter such as h, never a value a question asks for); `zeroLevelLabel` (default none) names the ground
 * line as the zero level of potential energy, in words at its right-hand end.
 */
export function inclinedPlane({ angle, forces, spreadParallel = false, angleLabel = null, bodyLabel = '', marks = [], heightLabel = null, zeroLevelLabel = null, blockAlong = null, slopeLength: givenLength = null, headroom = 0, id, title, desc }) {
  notingTheBook(id);
  requireNumbers('inclinedPlane', { angle });
  if (angleLabel !== null) requireLabel('inclinedPlane', 'the angle', angleLabel);
  if (heightLabel !== null) requireLabel('inclinedPlane', 'the height', heightLabel);
  if (zeroLevelLabel !== null) requireLabel('inclinedPlane', 'the zero level', zeroLevelLabel);
  if (!(angle >= 10 && angle <= 75)) throw new Error('inclinedPlane: the angle must be between 10 and 75 degrees');
  const [height, groundY] = [480 + headroom, 440 + headroom]; // a picture with a longer slope than usual needs a taller frame
  const footX = angle >= 50 ? 150 : 60; // a steep slope sits further right, so a long reaction and its label stay inside the picture
  const slopeLength = givenLength ?? Math.min(520, 270 / Math.sin(radians(angle)));
  const [topX, topY] = polar(footX, groundY, slopeLength, angle);
  const cornerX = topX;
  const usualLength = Math.min(520, 270 / Math.sin(radians(angle)));
  const usualAlong = angle < 25 ? 0.8 : angle >= 50 ? 0.7 : 0.55; // higher up a shallow or a steep slope, so the weight and its parts have room
  // The block's centre lies half its height out from the slope, along the slope's normal (up and to the left).
  const centreAt = (along) => {
    const [x, y] = polar(footX, groundY, along, angle);
    return [x - BLOCK.halfHeight * Math.sin(radians(angle)), y - BLOCK.halfHeight * Math.cos(radians(angle))];
  };
  // In this book the block also sits far enough up that the weight's arrow passes to the right of the angle's label.
  let along = blockAlong ?? usualAlong;
  if (!isAnotherBook && forces.some((force) => force.angle === 270)) {
    const radius = angle < 30 ? 150 : angle < 44 ? 100 : 66;
    const labelRight = footX + (radius + 28) * Math.cos(radians(angle / 2)) + 9.5 * [...String(angleLabel ?? `${num(angle)}°`)].length + 6;
    const clearAlong = (labelRight + 14 - footX + BLOCK.halfHeight * Math.sin(radians(angle))) / Math.cos(radians(angle)) / slopeLength;
    along = Math.max(along, Math.min(clearAlong, 0.76));
  }
  const [cx, cy] = centreAt(slopeLength * along);
  const shape = fittedTo({ ...BLOCK, tilt: angle }, bodyLabel);
  // A picture that moves its block, or draws a longer slope, keeps every arrow the length it has on the usual one.
  let shrinkAs = null;
  if (along !== usualAlong || givenLength !== null) {
    const [first] = layoutForces('inclinedPlane', ...centreAt(usualLength * usualAlong), shape, forces, { frameAngle: angle, floorY: groundY - 14, spread: spreadParallel, surfaceAngle: angle });
    const fullLength = BASE_ARROW_LENGTH * (forces[0].length ?? (forces[0].unknown ? UNKNOWN_LENGTH : 1));
    shrinkAs = Math.hypot(first.tipX - first.startX, first.tipY - first.startY) / fullLength;
  }
  const hatch = Array.from({ length: Math.floor((cornerX - footX + 80) / 26) }, (_, i) => {
    const x = footX - 30 + i * 26;
    return `<line class="ground-hatch" x1="${fmt(x)}" y1="${groundY + 4}" x2="${fmt(x - 14)}" y2="${groundY + 20}"/>`;
  }).join('');
  const body = [
    `<polygon class="wedge" points="${fmt(footX)},${groundY} ${fmt(cornerX)},${groundY} ${fmt(cornerX)},${fmt(topY)}"/>`,
    `<line class="ground" x1="${footX - 40}" y1="${groundY}" x2="${fmt(cornerX + 40)}" y2="${groundY}"/>`,
    hatch,
    `<polyline class="angle-mark" data-corner="right" points="${fmt(cornerX - 26)},${groundY} ${fmt(cornerX - 26)},${groundY - 26} ${fmt(cornerX)},${groundY - 26}"/>`,
    angleMarkSvg(footX, groundY, { from: 0, to: angle, label: angleLabel ?? `${num(angle)}°`, radius: angle < 30 ? 150 : angle < 44 || isAnotherBook ? 100 : 66 }),
    heightLabel === null ? '' : `<g class="dimension" data-label="${esc(heightLabel)}"><line class="guide" x1="${fmt(cornerX)}" y1="${fmt(topY)}" x2="${fmt(cornerX + 44)}" y2="${fmt(topY)}"/><line class="axis" x1="${fmt(cornerX + 30)}" y1="${fmt(topY)}" x2="${fmt(cornerX + 30)}" y2="${groundY}"/><line class="tick" x1="${fmt(cornerX + 22)}" y1="${fmt(topY)}" x2="${fmt(cornerX + 38)}" y2="${fmt(topY)}"/><line class="tick" x1="${fmt(cornerX + 22)}" y1="${groundY}" x2="${fmt(cornerX + 38)}" y2="${groundY}"/><text class="svg-t small" x="${fmt(cornerX + 44)}" y="${fmt((topY + groundY) / 2 + 7)}" text-anchor="start">${label(heightLabel)}</text></g>`,
    zeroLevelLabel === null ? '' : `<g class="zero-level" data-label="${esc(zeroLevelLabel)}"><text class="svg-t small" x="${fmt(cornerX + 52)}" y="${groundY + 7}" text-anchor="start">${label(zeroLevelLabel)}</text></g>`,
    bodySvg(cx, cy, shape, bodyLabel),
    forceArrowsSvg('inclinedPlane', cx, cy, shape, forces, angle, groundY - 14, { spread: spreadParallel, surfaceAngle: angle, shrinkAs, avoid: [angleLabelBox(footX, groundY, { from: 0, to: angle, label: angleLabel ?? `${num(angle)}°`, radius: angle < 30 ? 150 : angle < 44 || isAnotherBook ? 100 : 66 })] }), // an arrow stops short of the ground line
    ...marks.map((mark) => {
      requireNumbers('inclinedPlane', { 'a mark’s from': mark.from, 'a mark’s to': mark.to });
      const turn = (mark.frame ?? 'slope') === 'slope' ? angle : 0; // an angle in the slope's frame is measured from up the slope
      return angleMarkSvg(cx, cy, roomFor({ ...mark, from: mark.from + turn, to: mark.to + turn, radius: mark.radius ?? 78 }, 78));
    }),
  ];
  return wrap('inclinedPlane', { id, title, desc }, WIDTH, height, body.join(''), ` data-angle="${num(angle)}"`);
}

const DIRECTIONS = Object.freeze({ up: 90, down: 270, left: 180, right: 0 });

function directionAngle(name, direction) {
  if (!(direction in DIRECTIONS)) throw new Error(`${name}: direction must be up, down, left or right, not "${direction}"`);
  return DIRECTIONS[direction];
}

const SMALL_BLOCK = Object.freeze({ halfWidth: 38, halfHeight: 25, tilt: 0 });
const ACCELERATION_LENGTH = 64;

/** The distance between the segments (a to b) and (c to d), each given as [[x, y], [x, y]]: 0 where they cross. */
function segmentGap([[ax, ay], [bx, by]], [[cx, cy], [dx, dy]]) {
  const side = (px, py, qx, qy, rx, ry) => Math.sign((qx - px) * (ry - py) - (qy - py) * (rx - px));
  if (side(ax, ay, bx, by, cx, cy) * side(ax, ay, bx, by, dx, dy) < 0 && side(cx, cy, dx, dy, ax, ay) * side(cx, cy, dx, dy, bx, by) < 0) return 0;
  const toSegment = (px, py, [[sx, sy], [ex, ey]]) => {
    const length2 = (ex - sx) ** 2 + (ey - sy) ** 2;
    const along = length2 === 0 ? 0 : Math.max(0, Math.min(1, ((px - sx) * (ex - sx) + (py - sy) * (ey - sy)) / length2));
    return Math.hypot(px - (sx + along * (ex - sx)), py - (sy + along * (ey - sy)));
  };
  return Math.min(toSegment(ax, ay, [[cx, cy], [dx, dy]]), toSegment(bx, by, [[cx, cy], [dx, dy]]), toSegment(cx, cy, [[ax, ay], [bx, by]]), toSegment(dx, dy, [[ax, ay], [bx, by]]));
}

const ACCELERATION_CLEARANCE = 16; // an acceleration arrow stays at least this far from every force arrow on its body
const ACCELERATION_SLIDES = Object.freeze([0, 24, -24, 48, -48, 72, -72, 96, -96]);

/**
 * The arrows on one particle of a pulley system: its forces (short arrows, each labelled on `labelSide`, so a label never
 * sits on the string), and its acceleration, drawn as an ACCELERATION arrow (dotted, with a double head, as on a force
 * diagram) BESIDE the particle (on `side`, 'left' or 'right', for an up or down acceleration; above it for a sideways
 * one). It is slid along its own line, in steps, until it is clear of every force arrow on the particle, so it never
 * crosses or touches one (a sideways acceleration above a block that has an upward force starts clear of that force).
 */
function particleArrows(name, cx, cy, shape, particle, side, lengthOf) {
  const forces = (particle.forces ?? []).map((force) => ({
    label: force.label, angle: directionAngle(name, force.direction), length: lengthOf(force), unknown: force.unknown === true, labelSide: force.labelSide ?? (force.direction === 'left' || force.direction === 'right' ? 'above' : side),
  }));
  const laidOut = forces.length ? layoutForces(name, cx, cy, shape, forces) : [];
  const drawn = arrowsSvg(laidOut);
  const acceleration = particle.acceleration;
  if (!acceleration) return drawn;
  requireLabel(name, 'an acceleration', acceleration.label);
  const angle = directionAngle(name, acceleration.direction);
  const sign = side === 'left' ? -1 : 1;
  const isVertical = angle === 90 || angle === 270;
  const [firstX, firstY] = isVertical ? [cx + sign * (shape.halfWidth + 28), cy + (angle === 90 ? 1 : -1) * ACCELERATION_LENGTH / 2] : [cx - Math.cos(radians(angle)) * ACCELERATION_LENGTH / 2, cy - shape.halfHeight - 30];
  const forceSegments = laidOut.map(({ startX, startY, tipX, tipY }) => [[startX, startY], [tipX, tipY]]);
  const placed = ACCELERATION_SLIDES.map((slide) => {
    const [startX, startY] = isVertical ? [firstX, firstY + slide] : [firstX + slide, firstY];
    return { startX, startY, tip: polar(startX, startY, ACCELERATION_LENGTH, angle) };
  }).find(({ startX, startY, tip }) => forceSegments.every((segment) => segmentGap([[startX, startY], tip], segment) >= ACCELERATION_CLEARANCE));
  if (!placed) throw new Error(`${name}: there is no room to draw the acceleration ${acceleration.label} clear of the forces on ${particle.label}`);
  const { startX, startY, tip: [tipX, tipY] } = placed;
  const data = ` data-force="${esc(acceleration.label)}" data-angle="${num(angle)}" data-kind="acceleration"`;
  return drawn + arrowSvg(startX, startY, tipX, tipY, { kind: 'acceleration', data })
    + labelBeyond(tipX, tipY, angle, acceleration.label, { cls: 'alt', side: isVertical ? (side === 'left' ? 'left' : 'right') : 'above' });
}

const PULLEY_ARROW_LENGTH = 0.7; // the length (a fraction of a force diagram's arrow) of a pulley arrow with no length of its own
const LONGEST_PROPORTIONAL_LENGTH = 1.2;
const PULLEY_LABEL_ROOM = 22; // below the tip of a downward arrow: its label sits beside the tip (baseline 8 below it), plus its descent

/**
 * How long each force on a pulley system is drawn: its own `length` when given; with `proportional`, in proportion to
 * its `value` (the largest drawn at 1.2, and a force too small to reach the shortest legible arrow, 0.5, is refused, as
 * is one with no value); an `unknown` force has none of these (it is drawn at the neutral length); otherwise 0.7.
 */
function forceLength(particles, proportional) {
  const forces = particles.filter(Boolean).flatMap((particle) => particle.forces ?? []);
  for (const force of forces) {
    if (force.unknown && (force.length !== undefined || force.value !== undefined)) throw new Error(`pulleySystem: ${force.label} is unknown, so it has no length or value to draw from`);
  }
  const values = forces.filter((force) => !force.unknown && force.length === undefined).map((force) => {
    if (proportional && !(force.value > 0)) throw new Error(`pulleySystem: with proportional arrows ${force.label} needs a value above 0`);
    return force.value;
  });
  const largest = proportional ? Math.max(...values) : 1;
  return (force) => {
    if (force.unknown) return undefined;
    if (force.length !== undefined) return force.length;
    if (!proportional) return PULLEY_ARROW_LENGTH;
    const length = (LONGEST_PROPORTIONAL_LENGTH * force.value) / largest;
    if (length < 0.5) throw new Error(`pulleySystem: ${force.label} is too small, next to the largest force, to draw to scale (use a length instead)`);
    return length;
  };
}

/**
 * Two particles joined by a string over a pulley. variant 'hanging': both hang (an Atwood machine), `leftDrop` and
 * `rightDrop` (0 to 1) set how far each hangs. variant 'table': `onTable` rests on a table and `hanging` hangs over its
 * edge. A particle is { label, forces: [{ label, direction }], acceleration?: { label, direction } } with directions
 * up, down, left or right. In the 'hanging' variant the left particle's labels and acceleration are on its left and the
 * right particle's on its right.
 *
 * Arrow lengths (without these every arrow is the same length, as always): a force's `length` (0.5 to 1.4) sets its own;
 * `proportional: true` draws each force's `length` from its `value` (a number, any unit, the largest drawn longest), so a
 * heavier weight is a longer arrow; a force with `unknown: true` is drawn at one neutral length whatever its size, and
 * may have no `length` or `value`, so a question's unknown tension does not show its size. Accelerations keep their length.
 */
export function pulleySystem({ variant = 'hanging', left, right, onTable, hanging, leftDrop = 0.5, rightDrop = 0.5, proportional = false, id, title, desc }) {
  notingTheBook(id);
  if (variant !== 'hanging' && variant !== 'table') throw new Error(`pulleySystem: variant must be "hanging" or "table", not "${variant}"`);
  const lengthOf = forceLength([left, right, onTable, hanging], proportional);
  const fitted = (particle) => fittedTo(SMALL_BLOCK, particle.label);
  const shape = SMALL_BLOCK; // the height every block has
  const parts = [];
  let lowestBlockBottom = 0; // the lowest point of a block that has a downward arrow, to make room for that arrow
  if (variant === 'hanging') {
    for (const [side, particle] of [['left', left], ['right', right]]) {
      if (!particle) throw new Error(`pulleySystem: give the ${side} particle`);
      requireLabel('pulleySystem', `the ${side} particle`, particle.label);
    }
    for (const drop of [leftDrop, rightDrop]) if (!(drop >= 0 && drop <= 1)) throw new Error('pulleySystem: a drop must be between 0 and 1');
    // The pulley is wide enough that the two blocks never touch.
    const [pulleyX, pulleyY, pulleyRadius] = [WIDTH / 2, 100, Math.max(54, Math.ceil((fitted(left).halfWidth + fitted(right).halfWidth) / 2) + 6)];
    parts.push(`<line class="ground" x1="${pulleyX - 120}" y1="34" x2="${pulleyX + 120}" y2="34"/>`);
    parts.push(`<line class="support" x1="${pulleyX}" y1="34" x2="${pulleyX}" y2="${pulleyY}"/>`);
    parts.push(`<circle class="pulley" cx="${pulleyX}" cy="${pulleyY}" r="${pulleyRadius}"/><circle class="pulley-axle" cx="${pulleyX}" cy="${pulleyY}" r="5"/>`);
    for (const [particle, x, drop, side] of [[left, pulleyX - pulleyRadius, leftDrop, 'left'], [right, pulleyX + pulleyRadius, rightDrop, 'right']]) {
      const centreY = pulleyY + 90 + drop * 130 + shape.halfHeight;
      lowestBlockBottom = Math.max(lowestBlockBottom, centreY + shape.halfHeight);
      parts.push(`<line class="string" x1="${x}" y1="${pulleyY}" x2="${x}" y2="${fmt(centreY - shape.halfHeight)}"/>`);
      parts.push(`<g data-particle="${side}">${bodySvg(x, centreY, fitted(particle), particle.label)}${particleArrows('pulleySystem', x, centreY, fitted(particle), particle, side, lengthOf)}</g>`);
    }
  } else {
    for (const [side, particle] of [['onTable', onTable], ['hanging', hanging]]) {
      if (!particle) throw new Error(`pulleySystem: give the ${side} particle`);
      requireLabel('pulleySystem', `the ${side} particle`, particle.label);
    }
    const [tableY, edgeX, pulleyRadius] = [250, 520, 22];
    const blockX = 230;
    const blockCentreY = tableY - shape.halfHeight; // the block rests on the table
    const [pulleyX, pulleyY] = [edgeX + 22, blockCentreY + pulleyRadius]; // the top of the pulley is level with the string
    const hangingX = pulleyX + pulleyRadius;
    const hangingY = 372;
    lowestBlockBottom = hangingY + shape.halfHeight;
    parts.push(`<rect class="wedge" x="40" y="${tableY}" width="${edgeX - 40}" height="70"/>`);
    parts.push(`<line class="support" x1="${edgeX}" y1="${tableY}" x2="${pulleyX}" y2="${pulleyY}"/>`);
    parts.push(`<circle class="pulley" cx="${pulleyX}" cy="${pulleyY}" r="${pulleyRadius}"/><circle class="pulley-axle" cx="${pulleyX}" cy="${pulleyY}" r="5"/>`);
    parts.push(`<path class="string" d="M${blockX + fitted(onTable).halfWidth} ${blockCentreY} L${pulleyX} ${blockCentreY} A${pulleyRadius} ${pulleyRadius} 0 0 1 ${hangingX} ${pulleyY} L${hangingX} ${hangingY - shape.halfHeight}"/>`);
    parts.push(`<g data-particle="onTable">${bodySvg(blockX, blockCentreY, fitted(onTable), onTable.label)}${particleArrows('pulleySystem', blockX, blockCentreY, fitted(onTable), onTable, 'left', lengthOf)}</g>`);
    parts.push(`<g data-particle="hanging">${bodySvg(hangingX, hangingY, fitted(hanging), hanging.label)}${particleArrows('pulleySystem', hangingX, hangingY, fitted(hanging), hanging, 'right', lengthOf)}</g>`);
  }
  // The picture is 500 tall, and grows when the longest downward arrow (and its label, beside the tip) would not fit.
  const downwardLengths = [left, right, onTable, hanging].filter(Boolean).flatMap((particle) => (particle.forces ?? []).filter((force) => force.direction === 'down').map((force) => (force.unknown ? UNKNOWN_LENGTH : lengthOf(force))));
  const height = Math.max(500, Math.ceil(lowestBlockBottom + Math.max(0, ...downwardLengths) * BASE_ARROW_LENGTH + PULLEY_LABEL_ROOM));
  return wrap('pulleySystem', { id, title, desc }, WIDTH, height, parts.join(''), ` data-variant="${variant}"`);
}

const BEAM_LEFT = 90;
const BEAM_RIGHT = 630;
const BEAM_TOP = 210;
const BEAM_THICKNESS = 18;
const SUPPORT_HEIGHT = 44;
const LOAD_LENGTH = 100;

/**
 * A horizontal beam of `length` metres. `supports`: [{ at, kind: 'pin' | 'roller' | 'string' | 'reaction', label? }]
 * (a pin is a triangle, a roller a triangle on a wheel, a string runs up to a ceiling, a reaction is an upward arrow
 * with its label). `loads`: [{ at, label, direction: 'down' | 'up' }]. `distances`: [{ from, to, label }], dimension lines
 * on rows below the beam, each with dashed guides from its two positions. `at`, `from` and `to` are metres from the
 * left end.
 */
export function beam({ length, supports = [], loads = [], distances = [], id, title, desc }) {
  notingTheBook(id);
  requireNumbers('beam', { length });
  if (!(length > 0)) throw new Error('beam: the length must be above 0');
  const x = (metres) => BEAM_LEFT + (metres / length) * (BEAM_RIGHT - BEAM_LEFT);
  const within = (what, metres) => {
    requireNumbers('beam', { [what]: metres });
    if (metres < 0 || metres > length) throw new Error(`beam: ${what} (${metres}) is not on the beam, which is ${length} long`);
  };
  const beamBottom = BEAM_TOP + BEAM_THICKNESS;
  const hasReaction = supports.some((support) => support.kind === 'reaction');
  const parts = [`<rect class="beam-bar" x="${BEAM_LEFT}" y="${BEAM_TOP}" width="${BEAM_RIGHT - BEAM_LEFT}" height="${BEAM_THICKNESS}"/>`];
  const guideStarts = new Map();
  for (const support of supports) {
    within('a support', support.at);
    const sx = x(support.at);
    const data = ` data-at="${num(support.at)}" data-kind="${support.kind}" data-label="${esc(support.label ?? '')}"`;
    const name = support.label ? `<text class="svg-t small" x="${fmt(sx)}" y="${beamBottom + SUPPORT_HEIGHT + 30}" text-anchor="middle">${label(support.label)}</text>` : '';
    if (support.kind === 'pin' || support.kind === 'roller') {
      const wheel = support.kind === 'roller' ? `<circle class="support-wheel" cx="${fmt(sx)}" cy="${beamBottom + SUPPORT_HEIGHT - 4}" r="8"/>` : '';
      const base = beamBottom + SUPPORT_HEIGHT - (support.kind === 'roller' ? 12 : 0);
      parts.push(`<g class="beam-support"${data}><polygon class="support-triangle" points="${fmt(sx)},${beamBottom} ${fmt(sx - 26)},${base} ${fmt(sx + 26)},${base}"/>${wheel}${name}</g>`);
      guideStarts.set(support.at, beamBottom + SUPPORT_HEIGHT + (support.label ? 40 : 6));
    } else if (support.kind === 'string') {
      parts.push(`<g class="beam-support"${data}><line class="string" x1="${fmt(sx)}" y1="${BEAM_TOP}" x2="${fmt(sx)}" y2="44"/><line class="ground" x1="${fmt(sx - 40)}" y1="44" x2="${fmt(sx + 40)}" y2="44"/></g>`);
    } else if (support.kind === 'reaction') {
      requireLabel('beam', 'a reaction', support.label);
      const tail = beamBottom + LOAD_LENGTH;
      parts.push(`<g class="beam-support"${data}>${arrowSvg(sx, tail, sx, beamBottom)}<text class="svg-t" x="${fmt(sx)}" y="${tail + 28}" text-anchor="middle">${label(support.label)}</text></g>`);
      guideStarts.set(support.at, tail + 40);
    } else {
      throw new Error(`beam: a support is a pin, roller, string or reaction, not "${support.kind}"`);
    }
  }
  for (const load of loads) {
    within('a load', load.at);
    requireLabel('beam', 'a load', load.label);
    if (load.direction !== 'down' && load.direction !== 'up') throw new Error(`beam: a load points down or up, not "${load.direction}"`);
    const lx = x(load.at);
    const data = ` data-at="${num(load.at)}" data-label="${esc(load.label)}" data-direction="${load.direction}"`;
    if (load.direction === 'down') {
      parts.push(`<g class="load"${data}>${arrowSvg(lx, BEAM_TOP - LOAD_LENGTH, lx, BEAM_TOP)}<text class="svg-t" x="${fmt(lx)}" y="${BEAM_TOP - LOAD_LENGTH - 12}" text-anchor="middle">${label(load.label)}</text></g>`);
    } else {
      const tail = beamBottom + LOAD_LENGTH;
      parts.push(`<g class="load"${data}>${arrowSvg(lx, tail, lx, beamBottom)}<text class="svg-t" x="${fmt(lx)}" y="${tail + 28}" text-anchor="middle">${label(load.label)}</text></g>`);
      guideStarts.set(load.at, Math.max(guideStarts.get(load.at) ?? 0, tail + 40));
    }
  }
  const firstRow = hasReaction || loads.some((load) => load.direction === 'up') ? beamBottom + LOAD_LENGTH + 80 : beamBottom + (supports.some((s) => s.label) ? SUPPORT_HEIGHT + 90 : 100);
  distances.forEach((distance, row) => {
    within('a distance start', distance.from);
    within('a distance end', distance.to);
    requireLabel('beam', 'a distance', distance.label);
    if (!(distance.to > distance.from)) throw new Error('beam: a distance must run from a smaller position to a larger one');
    const [fromX, toX, y] = [x(distance.from), x(distance.to), firstRow + row * 52];
    const guide = (position, px) => `<line class="guide" x1="${fmt(px)}" y1="${guideStarts.get(position) ?? beamBottom + 6}" x2="${fmt(px)}" y2="${y + 8}"/>`;
    parts.push(`<g class="dimension" data-from="${num(distance.from)}" data-to="${num(distance.to)}" data-label="${esc(distance.label)}">${guide(distance.from, fromX)}${guide(distance.to, toX)}`
      + `<line class="axis" x1="${fmt(fromX)}" y1="${y}" x2="${fmt(toX)}" y2="${y}"/>`
      + `<line class="tick" x1="${fmt(fromX)}" y1="${y - 8}" x2="${fmt(fromX)}" y2="${y + 8}"/><line class="tick" x1="${fmt(toX)}" y1="${y - 8}" x2="${fmt(toX)}" y2="${y + 8}"/>`
      + `<text class="svg-t small" x="${fmt((fromX + toX) / 2)}" y="${y - 12}" text-anchor="middle">${label(distance.label)}</text></g>`);
  });
  const height = firstRow + Math.max(distances.length, 1) * 52 + 10;
  return wrap('beam', { id, title, desc }, WIDTH, height, parts.join(''), ` data-length="${num(length)}"`);
}

const MARK_STYLES = Object.freeze(['point', 'cross', 'none']);

const GRAPH_KINDS = Object.freeze({
  'velocity-time': { yName: 'v', yUnit: 'm s^-1' },
  'displacement-time': { yName: 's', yUnit: 'm' },
  'acceleration-time': { yName: 'a', yUnit: 'm s^-2' },
});

/** Ticks from `from` to `to` at `step`, without floating drift. */
const stepsOf = (from, to, step) => {
  const out = [];
  for (let i = 0; from + i * step <= to + 1e-9; i += 1) out.push(Math.round((from + i * step) * 1e9) / 1e9);
  return out;
};

/**
 * The samples [t, value] of one line of a motion graph: `points` (joined by straight lines) or a `curve` over `domain`,
 * all inside the axes. `where` names the line in an error message.
 */
function sampleLine(where, { points, curve, domain }, { xmin, xmax, ymin, ymax }) {
  if (!points === !curve) throw new Error(`${where}: give either points or a curve`);
  if (points) {
    if (!Array.isArray(points) || points.length < 2) throw new Error(`${where}: give at least two points`);
    points.forEach(([t, value], i) => {
      requireNumbers(where, { t, value });
      if (i > 0 && t <= points[i - 1][0]) throw new Error(`${where}: the times must increase`);
      if (t < xmin || t > xmax || value < ymin || value > ymax) throw new Error(`${where}: the point (${t}, ${value}) is outside the axes`);
    });
    return points;
  }
  if (typeof curve !== 'function' || !Array.isArray(domain)) throw new Error(`${where}: a curve needs a function and a domain [from, to]`);
  const [from, to] = domain;
  requireNumbers(where, { from, to });
  if (!(to > from) || from < xmin || to > xmax) throw new Error(`${where}: the domain must lie on the t axis and run upwards`);
  const samples = Array.from({ length: 121 }, (_, i) => { const t = from + ((to - from) * i) / 120; return [t, curve(t)]; });
  for (const [t, value] of samples) if (!Number.isFinite(value) || value < ymin - 1e-9 || value > ymax + 1e-9) throw new Error(`${where}: the curve leaves the axes at t = ${num(t)}`);
  return samples;
}

/** A line's name, written just beyond its last point (or where `labelAt` { dx, dy, anchor } says), in the line's own colour. */
function lineNameSvg(p, name, samples, { labelAt = {}, cls = '' }) {
  const [t, value] = samples[samples.length - 1];
  const nearRightEdge = p.X(t) > WIDTH - 130;
  const [dx, dy, anchor] = [labelAt.dx ?? (nearRightEdge ? -10 : 12), labelAt.dy ?? -12, labelAt.anchor ?? (nearRightEdge ? 'end' : 'start')];
  return `<text class="svg-t small ${cls}" data-line-label="${esc(name)}" x="${fmt(p.X(t) + dx)}" y="${fmt(p.Y(value) + dy)}" text-anchor="${anchor}">${label(name)}</text>`;
}

/**
 * A motion graph with named axes and units. `points`: [[t, y], ...] joined by straight lines, or `curve` (a function of
 * t) with `domain` [from, to]. `x` and `y` are [min, max, step]; the axes cross at 0 (so min <= 0 <= max). `shade`:
 * { from, to } hatches the area between the graph and the t axis. `marks`: [{ t, y, label }] labelled points.
 * Axis names default to t and the kind's quantity (v, s or a); units default to s and m s^-1, m or m s^-2, and cannot be
 * empty.
 *
 * Two lines on one set of axes (a catching-up question): name the first with `lineLabel` ("A") and add `second`:
 * { points | curve, domain, label, labelAt? }. The first is solid and coloured, the second DASHED in ink, so they
 * differ by more than colour, and each name sits at the end of its line (`labelAt` { dx, dy, anchor } moves it).
 * Both lines share the axes, so every point of both must lie inside them. `shade` applies to the first line.
 *
 * `rightMargin` (100 by default) is the room left of the right edge for the horizontal axis's name and unit; give more
 * when that label is long (a speed in m s^-1).
 *
 * Reading aids, all off unless asked for:
 *  - `tickHalo: true` draws the tick numbers and mark labels after the line, each on a paper-coloured halo, so a plotted
 *    line never strikes through a number or a label.
 *  - `hideTickLabels: { x: [4], y: [8] }` leaves out the numbers at those ticks (the tick stays), and a mark with
 *    `hide: true` is left out whole, so a worked-example figure does not show the unknown.
 *  - `shade: { from, to, split: t | [t, ...] }` draws a solid dividing line up the hatched area at each t, to cut it into
 *    a rectangle and a triangle.
 *  - a mark's `style`: 'point' (the default, a dot, which also carries data-t and data-y), 'cross' (a small cross, for
 *    a label marker that is not a plotted point) or 'none' (the label alone).
 */
const ORIGIN_ROOM = 56; // a first negative number nearer the axis than this would sit on the O
const TICK_LABEL_ROOM = 38; // the least distance between two numbers up an axis, at the size they are on a phone

export function motionGraph({ kind, points, curve, domain, x, y, xName = 't', yName, xUnit = 's', yUnit, shade = null, marks = [], lineLabel = '', labelAt = {}, second = null, tickHalo = false, hideTickLabels = {}, xLabelShift = {}, rightMargin = 100, id, title, desc }) {
  notingTheBook(id);
  if (!(kind in GRAPH_KINDS)) throw new Error(`motionGraph: kind must be one of ${Object.keys(GRAPH_KINDS).join(', ')}, not "${kind}"`);
  const quantity = yName ?? GRAPH_KINDS[kind].yName;
  const unit = yUnit ?? GRAPH_KINDS[kind].yUnit;
  for (const [what, text] of [['the t axis name', xName], ['the t axis unit', xUnit], ['the vertical axis name', quantity], ['the vertical axis unit', unit]]) requireLabel('motionGraph', what, text);
  if (!Array.isArray(x) || !Array.isArray(y)) throw new Error('motionGraph: give x and y as [min, max, step]');
  const [xmin, xmax, xstep] = x;
  const [ymin, ymax, ystep] = y;
  requireNumbers('motionGraph', { xmin, xmax, xstep, ymin, ymax, ystep });
  if (!(xmin <= 0 && xmax > 0 && ymin <= 0 && ymax > 0)) throw new Error('motionGraph: the axes cross at 0, so each range must include 0 and run upwards');
  const axes = { xmin, xmax, ymin, ymax };
  const samples = sampleLine('motionGraph', { points, curve, domain }, axes);
  if (second !== null) {
    requireLabel('motionGraph', 'the second line', second.label);
    requireLabel('motionGraph', 'the first line (when there is a second)', lineLabel);
    if (second.label === lineLabel) throw new Error(`motionGraph: both lines are labelled "${lineLabel}"`);
  }
  const secondSamples = second === null ? null : sampleLine('motionGraph (second line)', second, axes);
  const p = plane({ xmin, xmax, ymin, ymax, width: WIDTH, height: 440, left: 88, right: rightMargin, top: 56, bottom: 56, grid: false, axes: false, ticks: false });
  const [axisY, axisX] = [p.Y(0), p.X(0)];
  p.raw(`<line class="axis" x1="${fmt(p.X(xmin))}" y1="${fmt(axisY)}" x2="${fmt(p.X(xmax))}" y2="${fmt(axisY)}"/><polygon class="arrowhead" points="${fmt(p.X(xmax) + 12)},${fmt(axisY)} ${fmt(p.X(xmax) - 2)},${fmt(axisY - 8)} ${fmt(p.X(xmax) - 2)},${fmt(axisY + 8)}"/>`);
  p.raw(`<line class="axis" x1="${fmt(axisX)}" y1="${fmt(p.Y(ymin))}" x2="${fmt(axisX)}" y2="${fmt(p.Y(ymax))}"/><polygon class="arrowhead" points="${fmt(axisX)},${fmt(p.Y(ymax) - 12)} ${fmt(axisX - 8)},${fmt(p.Y(ymax) + 2)} ${fmt(axisX + 8)},${fmt(p.Y(ymax) + 2)}"/>`);
  // Text is raised on a phone, so where the numbers would sit on each other or on the O, some are left out (the ticks stay).
  const isCrowdedByOrigin = !isAnotherBook && ymin < 0 && p.Y(-ystep) - axisY < ORIGIN_ROOM;
  if (!isCrowdedByOrigin) p.raw(`<text class="svg-t small" x="${fmt(axisX - 12)}" y="${fmt(axisY + 28)}" text-anchor="end">O</text>`);
  const yLabelEvery = isAnotherBook ? 1 : Math.max(1, Math.ceil(TICK_LABEL_ROOM / Math.abs(p.Y(0) - p.Y(ystep))));
  // With tickHalo the numbers are drawn after the line, each on a paper-coloured halo, so the line never strikes through one.
  const haloClass = tickHalo ? ' halo' : '';
  const laterText = [];
  const hiddenTicks = { x: hideTickLabels.x ?? [], y: hideTickLabels.y ?? [] };
  for (const t of stepsOf(Math.ceil(xmin / xstep) * xstep, xmax, xstep).filter((tick) => Math.abs(tick) > 1e-9)) {
    const text = hiddenTicks.x.includes(t) ? '' : `<text class="svg-t small${haloClass}" data-tick-x="${num(t)}" x="${fmt(p.X(t) + (xLabelShift[t] ?? 0))}" y="${fmt(axisY + 32)}" text-anchor="middle">${label(num(t))}</text>`;
    p.raw(`<line class="tick" x1="${fmt(p.X(t))}" y1="${fmt(axisY - 6)}" x2="${fmt(p.X(t))}" y2="${fmt(axisY + 6)}"/>${tickHalo ? '' : text}`);
    if (tickHalo) laterText.push(text);
  }
  for (const value of stepsOf(Math.ceil(ymin / ystep) * ystep, ymax, ystep).filter((tick) => Math.abs(tick) > 1e-9)) {
    const text = hiddenTicks.y.includes(value) || Math.round(value / ystep) % yLabelEvery !== 0 ? '' : `<text class="svg-t small${haloClass}" data-tick-y="${num(value)}" x="${fmt(axisX - 14)}" y="${fmt(p.Y(value) + 7)}" text-anchor="end">${label(num(value))}</text>`;
    p.raw(`<line class="tick" x1="${fmt(axisX - 6)}" y1="${fmt(p.Y(value))}" x2="${fmt(axisX + 6)}" y2="${fmt(p.Y(value))}"/>${tickHalo ? '' : text}`);
    if (tickHalo) laterText.push(text);
  }
  const name = `${xName} (${xUnit})`;
  const xNameX = isAnotherBook ? p.X(xmax) + 20 : Math.min(p.X(xmax) + Math.max(20, String(xmax).length * 9 + 8), WIDTH - name.length * 15.5);
  const [yNameX, yNameY] = isAnotherBook ? [axisX - 24, p.Y(ymax) - 24] : [axisX + 14, p.Y(ymax) - 20];
  p.raw(`<text class="svg-t alt" data-axis="x" x="${fmt(xNameX)}" y="${fmt(axisY + 8)}" text-anchor="start">${label(name)}</text>`);
  p.raw(`<text class="svg-t alt" data-axis="y" x="${fmt(yNameX)}" y="${fmt(yNameY)}" text-anchor="start">${label(`${quantity} (${unit})`)}</text>`);
  if (shade) {
    const { from, to } = shade;
    requireNumbers('motionGraph', { 'shade from': from, 'shade to': to });
    if (!(to > from)) throw new Error('motionGraph: a shaded region must run upwards');
    const valueAt = (t) => {
      if (curve) return curve(t);
      const i = points.findIndex(([pointTime], index) => index < points.length - 1 && t <= points[index + 1][0] && t >= pointTime);
      const [[t0, y0], [t1, y1]] = [points[Math.max(i, 0)], points[Math.max(i, 0) + 1]];
      return y0 + ((y1 - y0) * (t - t0)) / (t1 - t0);
    };
    const inside = samples.map(([t]) => t).filter((t) => t > from && t < to);
    const edge = [from, ...inside, to];
    const outline = [[from, 0], ...edge.map((t) => [t, valueAt(t)]), [to, 0]];
    p.raw(`<polygon class="shade-hatch" fill="url(#hatch)" data-from="${num(from)}" data-to="${num(to)}" points="${outline.map(([t, value]) => `${fmt(p.X(t))},${fmt(p.Y(value))}`).join(' ')}"/>`);
    for (const at of [shade.split ?? []].flat()) {
      requireNumbers('motionGraph', { 'a shade split': at });
      if (!(at > from && at < to)) throw new Error(`motionGraph: a split (${at}) must lie inside the shaded region, between ${from} and ${to}`);
      p.raw(`<line class="shade-split" data-t="${num(at)}" x1="${fmt(p.X(at))}" y1="${fmt(p.Y(0))}" x2="${fmt(p.X(at))}" y2="${fmt(p.Y(valueAt(at)))}"/>`);
    }
  }
  const lineSvg = (lineSamples, linePoints, extraClass, extraData) => `<polyline class="curve${extraClass}" data-kind="${kind}"${extraData} data-points="${(linePoints ?? []).map(([t, value]) => `${num(t)},${num(value)}`).join(' ')}" points="${lineSamples.map(([t, value]) => `${fmt(p.X(t))},${fmt(p.Y(value))}`).join(' ')}"/>`;
  p.raw(lineSvg(samples, points, '', ''));
  if (secondSamples !== null) {
    p.raw(lineSvg(secondSamples, second.points, ' curve-b', ' data-line="second"'));
    p.raw(lineNameSvg(p, lineLabel, samples, { labelAt, cls: 'alt' }));
    p.raw(lineNameSvg(p, second.label, secondSamples, { labelAt: second.labelAt }));
  }
  for (const mark of marks) {
    requireNumbers('motionGraph', { 'a mark’s t': mark.t, 'a mark’s value': mark.y });
    const markStyle = mark.style ?? 'point';
    if (!MARK_STYLES.includes(markStyle)) throw new Error(`motionGraph: a mark's style is point, cross or none, not "${markStyle}"`);
    if (mark.hide) continue; // left out entirely (no label, no data-*), so a worked example need not show the unknown
    const [markX, markY] = [fmt(p.X(mark.t)), fmt(p.Y(mark.y))];
    if (markStyle === 'point') p.raw(`<circle class="pt" data-t="${num(mark.t)}" data-y="${num(mark.y)}" cx="${markX}" cy="${markY}" r="7"/>`);
    // A cross is a label marker, not a plotted point: it carries data-label-at, never data-t or data-y.
    if (markStyle === 'cross') p.raw(`<path class="mark-cross" data-label-at="${num(mark.t)},${num(mark.y)}" d="M${fmt(p.X(mark.t) - 7)} ${fmt(p.Y(mark.y) - 7)} l14 14 M${fmt(p.X(mark.t) + 7)} ${fmt(p.Y(mark.y) - 7)} l-14 14"/>`);
    const markText = mark.label ? `<text class="svg-t small${haloClass}" x="${fmt(p.X(mark.t) + (mark.dx ?? 12))}" y="${fmt(p.Y(mark.y) + (mark.dy ?? -12))}" text-anchor="${mark.anchor ?? 'start'}">${label(mark.label)}</text>` : '';
    if (tickHalo) laterText.push(markText); else p.raw(markText);
  }
  p.raw(laterText.join(''));
  requireMeta('motionGraph', { id, title, desc });
  return (isAnotherBook ? p.svg({ id, title, desc }) : withHalos(p.svg({ id, title, desc }))).replace('<svg class="graph-svg"', `<svg class="graph-svg mech-fig" data-figure="motionGraph" data-kind="${kind}"`);
}

const TRACK_LEFT = 40;
const TRACK_RIGHT = 610;
const TRACK_Y = 140;
const TRACK_MARGIN = 30; // the range runs this far inside each end of the track
const BODY_RADIUS = 11;
const VELOCITY_LENGTH = 70;

/**
 * A straight track for kinematics language and catching-up questions: a horizontal line with an arrowhead at its right
 * end (the positive direction, named by `axisLabel`, "x (m)" unless you say), the origin marked O, the marked
 * `positions`, and optionally `bodies` sitting on the track with their velocity (or acceleration) arrows.
 *
 * `range` [min, max] is the part of the track drawn, in the track's own units (min <= 0 <= max); it is to scale.
 * `positions`: [{ at, label }] ticks labelled below the track ("20 m", "d"); none may be at 0, where O is.
 * `bodies`: [{ label, at, velocity?: { label, direction: 'right' | 'left' }, acceleration?: { label, direction } }]:
 * a dot on the track at `at`, its label above it, and each arrow beside it: a velocity DASHED, an acceleration DOTTED with
 * a double head (so the two differ by more than colour), raised above the velocity when a body has both so they never lie
 * on each other. `key: true` adds a key naming the line styles drawn.
 */
export function motionLine({ range, positions = [], bodies = [], axisLabel = 'x (m)', originLabel = 'O', key = false, id, title, desc }) {
  notingTheBook(id);
  if (!Array.isArray(range)) throw new Error('motionLine: give range as [min, max]');
  const [min, max] = range;
  requireNumbers('motionLine', { 'the range start': min, 'the range end': max });
  if (!(min <= 0 && max > 0)) throw new Error('motionLine: the range must include 0 (the origin) and run upwards');
  requireLabel('motionLine', 'the track', axisLabel);
  requireLabel('motionLine', 'the origin', originLabel);
  const x = (metres) => TRACK_LEFT + TRACK_MARGIN + ((metres - min) / (max - min)) * (TRACK_RIGHT - TRACK_LEFT - 2 * TRACK_MARGIN);
  const within = (what, metres) => {
    requireNumbers('motionLine', { [what]: metres });
    if (metres < min || metres > max) throw new Error(`motionLine: ${what} (${metres}) is off the track, which runs from ${min} to ${max}`);
  };
  const parts = [
    `<line class="axis" data-positive="right" x1="${TRACK_LEFT}" y1="${TRACK_Y}" x2="${TRACK_RIGHT}" y2="${TRACK_Y}"/><polygon class="arrowhead" points="${TRACK_RIGHT + 12},${TRACK_Y} ${TRACK_RIGHT - 2},${TRACK_Y - 8} ${TRACK_RIGHT - 2},${TRACK_Y + 8}"/>`,
    `<text class="svg-t alt" data-axis="x" x="${TRACK_RIGHT + 20}" y="${TRACK_Y + 8}" text-anchor="start">${label(axisLabel)}</text>`,
    `<g class="mark-origin" data-at="0"><line class="tick" x1="${fmt(x(0))}" y1="${TRACK_Y - 8}" x2="${fmt(x(0))}" y2="${TRACK_Y + 8}"/><text class="svg-t small" x="${fmt(x(0))}" y="${TRACK_Y + 34}" text-anchor="middle">${label(originLabel)}</text></g>`,
  ];
  const seenPositions = new Set([0]);
  for (const position of positions) {
    within('a position', position.at);
    requireLabel('motionLine', 'a position', position.label);
    if (seenPositions.has(position.at)) throw new Error(`motionLine: ${position.at} is marked twice (0 is the origin)`);
    seenPositions.add(position.at);
    parts.push(`<g class="mark-position" data-at="${num(position.at)}" data-label="${esc(position.label)}"><line class="tick" x1="${fmt(x(position.at))}" y1="${TRACK_Y - 8}" x2="${fmt(x(position.at))}" y2="${TRACK_Y + 8}"/><text class="svg-t small" x="${fmt(x(position.at))}" y="${TRACK_Y + 34}" text-anchor="middle">${label(position.label)}</text></g>`);
  }
  const seenBodies = new Set();
  const centreY = TRACK_Y - BODY_RADIUS - 2; // the dot rests on the track
  for (const body of bodies) {
    within('a body', body.at);
    requireLabel('motionLine', 'a body', body.label);
    if (seenBodies.has(body.label)) throw new Error(`motionLine: two bodies are both labelled "${body.label}"`);
    seenBodies.add(body.label);
    const bodyX = x(body.at);
    const arrows = [['velocity', body.velocity], ['acceleration', body.acceleration]].filter(([, arrow]) => arrow).map(([name, arrow]) => {
      requireLabel('motionLine', `a body's ${name}`, arrow.label);
      if (arrow.direction !== 'right' && arrow.direction !== 'left') throw new Error(`motionLine: a ${name} points right or left, not "${arrow.direction}"`);
      const sign = arrow.direction === 'right' ? 1 : -1;
      // An acceleration is raised above a velocity so the two never lie on each other.
      const arrowY = name === 'acceleration' && body.velocity ? centreY - 44 : centreY;
      const startX = bodyX + sign * (name === 'acceleration' && body.velocity ? 0 : BODY_RADIUS + 3);
      const tipX = startX + sign * VELOCITY_LENGTH;
      if (tipX < 24 || tipX > 696) throw new Error(`motionLine: the ${name} arrow of ${body.label} would run off the picture; move the body or turn it round`);
      const data = ` data-force="${esc(arrow.label)}" data-direction="${arrow.direction}" data-kind="${name}" data-of="${esc(body.label)}"`;
      return arrowSvg(startX, arrowY, tipX, arrowY, { kind: name, data }) + labelBeyond(tipX, arrowY, sign > 0 ? 0 : 180, arrow.label, { cls: 'alt', side: 'above' });
    });
    parts.push(`<g class="track-body" data-body="${esc(body.label)}" data-at="${num(body.at)}"><circle class="body-particle" cx="${fmt(bodyX)}" cy="${centreY}" r="${BODY_RADIUS}"/><text class="svg-t small" x="${fmt(bodyX)}" y="${centreY - 22}" text-anchor="middle">${label(body.label)}</text>${arrows.join('')}</g>`);
  }
  const kindsDrawn = bodies.flatMap((body) => [body.velocity && 'velocity', body.acceleration && 'acceleration']).filter(Boolean);
  if (key && kindsDrawn.length) parts.push(keySvg(kindsDrawn, 226));
  return wrap('motionLine', { id, title, desc }, WIDTH, key && kindsDrawn.length ? 240 : 190, parts.join(''), ` data-range="${num(min)},${num(max)}"`);
}

const PATH_LEFT = 110; // where the launch point is, from the left of the picture
const PATH_WIDTH = 540; // how wide the path's range is drawn, so the arc fills the picture's width
const CLIFF_LEFT = 112; // a cliff is drawn from here
const PATH_LEFT_WITH_CLIFF = 172;
const PATH_WIDTH_WITH_CLIFF = 480;
const ARROW_CLEARANCE = 22; // the launch arrow is drawn this far from the path, to its upper side
const SPEED_LABEL_GAP = 24; // the speed's label is this far beyond the tip of the launch arrow, away from the path
const SHALLOW_ANGLE = 35; // below this many degrees the angle's label goes past the end of its arc
const COMPONENT_LABELS_ROOM = 76; // how far above the launch level the labels of the launch velocity's parts reach
const PATH_TOP_MARGIN = 14; // the picture is cropped this far above the highest thing drawn

/**
 * The path of a projectile launched at `speed` m/s, `angle` degrees above the horizontal (0 to 89), from `height` metres
 * above level ground, under gravity `g` (the angle runs from -90 to 90 exclusive). Drawn at equal scales so the angle looks like the angle. `labels` may name the
 * launch speed (`speed`), the angle (`angle`), the greatest height (`maxHeight`), the range (`range`) and the launch
 * height (`height`); each named quantity gets a mark. `components` ({ across, up }) draws the launch velocity's parts
 * dashed, with those labels.
 *
 * Also: the launch velocity is drawn DASHED (a velocity, not a force). `angle` may be negative (thrown below the
 * horizontal, from a `height` above 0). `walls`: [{ x, height, label? }] a vertical post or wall `x` metres along from the
 * launch point and `height` metres tall, with its label above. `hideDerived: true` leaves out data-launch-height,
 * data-flight-time, data-range and data-max-height, so a question figure does not carry what is asked.
 */
export function projectilePath({ speed, angle, height = 0, g = 9.8, labels = {}, components = null, walls = [], hideDerived = false, id, title, desc }) {
  notingTheBook(id);
  requireNumbers('projectilePath', { speed, angle, height, g });
  if (!(speed > 0 && g > 0)) throw new Error('projectilePath: the speed and g must be above 0');
  if (!(angle > -90 && angle < 90)) throw new Error('projectilePath: the angle must be above -90 and below 90 degrees');
  if (!(height >= 0)) throw new Error('projectilePath: the launch height must not be below the ground');
  if (angle < 0 && !(height > 0)) throw new Error('projectilePath: a projectile thrown below the horizontal needs a launch height above the ground');
  const verticalSpeed = speed * Math.sin(radians(angle));
  const horizontalSpeed = speed * Math.cos(radians(angle));
  if (!(verticalSpeed > 0 || height > 0)) throw new Error('projectilePath: a projectile launched level from the ground never flies');
  const flightTime = (verticalSpeed + Math.sqrt(verticalSpeed ** 2 + 2 * g * height)) / g;
  const range = horizontalSpeed * flightTime;
  const maxHeight = height + (verticalSpeed > 0 ? verticalSpeed ** 2 / (2 * g) : 0); // thrown downwards, the launch point is the highest
  // A launch from a height has its cliff, and the height's dimension line and label, to the left of the start, so the start is further right.
  const [left, groundY, drawWidth, drawHeight] = [height > 0 ? PATH_LEFT_WITH_CLIFF : PATH_LEFT, 400, height > 0 ? PATH_WIDTH_WITH_CLIFF : PATH_WIDTH, 260];
  for (const wall of walls) {
    requireNumbers('projectilePath', { 'a wall’s x': wall.x, 'a wall’s height': wall.height });
    if (!(wall.x > 0 && wall.x <= range)) throw new Error(`projectilePath: a wall at x = ${wall.x} is not between the launch point and the landing point (${num(range)} away)`);
    if (!(wall.height > 0)) throw new Error('projectilePath: a wall must be taller than 0');
  }
  const scale = Math.min(drawWidth / range, drawHeight / Math.max(maxHeight, ...walls.map((wall) => wall.height)));
  const [startX, startY] = [left, groundY - height * scale];
  const at = (t) => [startX + horizontalSpeed * t * scale, groundY - (height + verticalSpeed * t - 0.5 * g * t * t) * scale];
  const path = Array.from({ length: 81 }, (_, i) => at((flightTime * i) / 80)).map(([px, py], i) => `${i ? 'L' : 'M'}${fmt(px)} ${fmt(py)}`).join(' ');
  const [landX] = at(flightTime);
  const parts = [`<line class="ground" x1="30" y1="${groundY}" x2="${fmt(Math.max(landX + 60, 360))}" y2="${groundY}"/>`];
  if (height > 0) {
    parts.push(`<rect class="cliff" x="${CLIFF_LEFT}" y="${fmt(startY)}" width="${left - CLIFF_LEFT}" height="${fmt(groundY - startY)}"/>`);
    // The height is a dashed line and its label to the LEFT of the cliff, so the label never crosses the cliff's edge.
    if (labels.height) parts.push(`<g class="dimension" data-label="${esc(labels.height)}"><line class="guide" x1="${CLIFF_LEFT - 14}" y1="${fmt(startY)}" x2="${CLIFF_LEFT - 14}" y2="${groundY}"/><text class="svg-t small halo" x="${CLIFF_LEFT - 24}" y="${fmt(Math.min((startY + groundY) / 2 + 7, groundY - LABEL_FLOOR_CLEARANCE))}" text-anchor="end">${label(labels.height)}</text></g>`);
  }
  for (const wall of walls) {
    const [wallX, wallTop] = [startX + wall.x * scale, groundY - wall.height * scale];
    const name = wall.label ? `<text class="svg-t small" x="${fmt(wallX)}" y="${fmt(wallTop - 12)}" text-anchor="middle">${label(wall.label)}</text>` : '';
    parts.push(`<g class="wall-group" data-wall-x="${num(wall.x)}" data-wall-height="${num(wall.height)}" data-label="${esc(wall.label ?? '')}"><rect class="cliff wall" x="${fmt(wallX - 7)}" y="${fmt(wallTop)}" width="14" height="${fmt(wall.height * scale)}"/>${name}</g>`);
  }
  parts.push(`<path class="curve" d="${path}"/>`);
  const arrowLength = 96;
  // The launch velocity points along the path's tangent, so drawn from the launch point it would lie on the curve and hide
  // its own head. It is drawn parallel to the tangent, ARROW_CLEARANCE units to the upper side, and its label sits further out.
  const [arrowStartX, arrowStartY] = polar(startX, startY, ARROW_CLEARANCE, angle + 90);
  const [arrowTipX, arrowTipY] = polar(arrowStartX, arrowStartY, arrowLength, angle);
  parts.push(arrowSvg(arrowStartX, arrowStartY, arrowTipX, arrowTipY, { kind: 'velocity', data: ` data-force="launch velocity" data-angle="${num(angle)}"` })); // dashed: a velocity, not a force
  let speedLabelTop = arrowTipY - ARROWHEAD_HALF_WIDTH;
  if (labels.speed) {
    const [speedX, speedY] = polar(arrowTipX, arrowTipY, SPEED_LABEL_GAP, angle + 90);
    const sideways = Math.cos(radians(angle + 90));
    const speedAnchor = sideways > 0.3 ? 'start' : sideways < -0.3 ? 'end' : 'middle';
    parts.push(`<text class="svg-t alt halo" x="${fmt(speedX - (components?.speedClear ?? 0))}" y="${fmt(speedY)}" text-anchor="${speedAnchor}">${label(labels.speed)}</text>`);
    speedLabelTop = Math.min(speedLabelTop, speedY - 24);
  }
  if (angle !== 0) {
    // A shallow angle's label would sit between the arc and the path; it goes just past the end of the arc, above the launch level, instead.
    const arcRadius = components ? 40 : 54;
    // With the launch velocity's parts drawn (and the angle above the horizontal), the label goes beside the vertical part instead.
    let labelAt = Math.abs(angle) < SHALLOW_ANGLE ? [startX + arcRadius + (isAnotherBook ? 14 : 62), angle < 0 ? startY + 64 : Math.min(startY - 2, groundY - LABEL_FLOOR_CLEARANCE), 'start'] : null;
    if (components && angle > 0 && angle < SHALLOW_ANGLE) labelAt = [Math.max(arrowTipX + (isAnotherBook ? 14 : 40), startX + arcRadius + (isAnotherBook ? 14 : 62)), Math.min(startY - 2, groundY - LABEL_FLOOR_CLEARANCE), 'start']; // past the upward arrow, not on it
    if (components && angle >= SHALLOW_ANGLE) labelAt = [Math.max(arrowTipX, startX + arcRadius) + 10, Math.min(startY - 8, groundY - LABEL_FLOOR_CLEARANCE), 'start'];
    parts.push(angleMarkSvg(startX, startY, { from: 0, to: angle, label: labels.angle ?? '', radius: arcRadius, labelOffset: components ? 22 : 28, labelAt: labels.angleAt ? [startX + labels.angleAt[0], startY + labels.angleAt[1], 'start'] : labelAt }));
  }
  if (components) {
    // The launch velocity is the long side of a right-angled triangle: its horizontal part runs just below the start,
    // its vertical part rises from the foot of the triangle's corner.
    // The two parts sit under the launch arrow, which is drawn clear of the path (see above).
    const acrossX = arrowTipX;
    const acrossY = startY + (angle < 0 ? -22 : 22); // the horizontal part runs on the side away from the vertical part
    parts.push(arrowSvg(arrowStartX, acrossY, acrossX, acrossY, { kind: 'motion', data: ' data-component="across"' }));
    const isBelowOnGround = height > 0 && angle > 0 && startY + 56 > groundY - LABEL_FLOOR_CLEARANCE; // under the arrow would be on the ground, so past its tip
    if (components.across) parts.push(`<text class="svg-t small alt halo" x="${fmt(isBelowOnGround ? acrossX + 14 : height > 0 && !isAnotherBook ? Math.max((arrowStartX + acrossX) / 2, startX + 24) : (arrowStartX + acrossX) / 2)}" y="${fmt(angle < 0 ? startY - 30 : isBelowOnGround ? acrossY + 8 : startY + 56)}" text-anchor="${isBelowOnGround ? 'start' : 'middle'}">${label(components.across)}</text>`);
    if (angle !== 0) {
      // A steep angle's vertical part is labelled to its right, above the angle's label; a shallow one inside the triangle, where the angle's label is to the right.
      parts.push(arrowSvg(acrossX, arrowStartY, acrossX, arrowTipY, { kind: 'motion', data: ' data-component="up"' }));
      if (components.up) parts.push(`<text class="svg-t small alt halo" x="${fmt(acrossX + 14)}" y="${fmt(angle < 0 ? arrowTipY + 8 : angle >= SHALLOW_ANGLE ? startY - (46) : arrowTipY + 8)}" text-anchor="${'start'}">${label(components.up)}</text>`);
    }
  }
  parts.push(`<circle class="pt" cx="${fmt(startX)}" cy="${fmt(startY)}" r="7"/><circle class="pt" data-landing="true" cx="${fmt(landX)}" cy="${groundY}" r="7"/>`);
  if (labels.maxHeight && verticalSpeed > 0) {
    const [apexX, apexY] = at(verticalSpeed / g);
    parts.push(`<g class="dimension" data-label="${esc(labels.maxHeight)}"><line class="guide" x1="${fmt(apexX)}" y1="${fmt(apexY)}" x2="${fmt(apexX)}" y2="${groundY}"/><text class="svg-t small" x="${fmt(apexX + 10)}" y="${fmt((apexY + groundY) / 2 + 7)}" text-anchor="start">${label(labels.maxHeight)}</text></g>`);
  }
  if (labels.range) {
    const rangeY = groundY + 40 + (components && height === 0 ? 70 : 0); // below the horizontal component's label, if that is there
    parts.push(`<g class="dimension" data-label="${esc(labels.range)}"><line class="axis" x1="${fmt(startX)}" y1="${rangeY}" x2="${fmt(landX)}" y2="${rangeY}"/><line class="tick" x1="${fmt(startX)}" y1="${rangeY - 8}" x2="${fmt(startX)}" y2="${rangeY + 8}"/><line class="tick" x1="${fmt(landX)}" y1="${rangeY - 8}" x2="${fmt(landX)}" y2="${rangeY + 8}"/><text class="svg-t small" x="${fmt((startX + landX) / 2)}" y="${rangeY + 36}" text-anchor="middle">${label(labels.range)}</text></g>`);
  }
  const derived = hideDerived ? '' : ` data-launch-height="${num(height)}" data-flight-time="${num(flightTime)}" data-range="${num(range)}" data-max-height="${num(maxHeight)}"`;
  const extra = ` data-speed="${num(speed)}" data-angle="${num(angle)}" data-g="${num(g)}"${derived}`;
  // The picture is cropped to what is drawn (the highest of the path, the launch arrow and its label, and the walls with theirs).
  const wallTops = walls.map((wall) => groundY - wall.height * scale - 12 - 24);
  const pathTop = Math.min(startY, groundY - maxHeight * scale);
  const componentLabelsTop = components ? startY - COMPONENT_LABELS_ROOM : Infinity; // the labels of the launch velocity's parts sit above the launch level
  const top = Math.max(0, Math.floor(Math.min(pathTop, speedLabelTop, componentLabelsTop, arrowStartY - ARROWHEAD_HALF_WIDTH, ...wallTops) - PATH_TOP_MARGIN));
  return wrap('projectilePath', { id, title, desc }, WIDTH, groundY + (labels.range ? 100 : 40) + (components && height === 0 && labels.range ? 70 : 0), parts.join(''), extra, '', top);
}

// The drawing helpers the Further Mechanics figure library (src/book/fmech/figure-lib.mjs) builds on, so its arrows,
// labels and wrapper are exactly these (the same three arrow styles, the same title and desc checks). Exporting them
// changes no figure this file draws.
export const DRAWING_HELPERS = Object.freeze({ fmt, num, esc, wrap, arrowSvg, labelBeyond, keySvg, requireMeta, requireNumbers, requireLabel });
