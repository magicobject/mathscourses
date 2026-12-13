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
//   projectilePath({ speed, angle, height, g })           the true path of a projectile at equal scales
//
// Directions: an ANGLE is in degrees, anticlockwise from the right (0 points right, 90 up, 180 left, 270 down), and a
// force arrow STARTS at the body and points in the direction the force acts. A force's label is the force (W, R, T,
// F or "12 N"), placed beyond the arrow's tip. Motion and acceleration are drawn dashed (class motion-arrow), so they
// are never mistaken for a force. Each function returns the finished <svg>. Pass { id, title, desc }: every figure
// throws on an empty title or desc. A question figure's desc must give the given values but never the answer.
// Output is deterministic. Styles are in public/css/book-mech.css.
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
function wrap(name, { id, title, desc }, width, height, body, extra = '', defs = '') {
  requireMeta(name, { id, title, desc });
  return `<svg class="graph-svg mech-fig" data-figure="${name}"${extra} viewBox="0 0 ${width} ${fmt(height)}" role="img" aria-labelledby="${id}-t ${id}-d" xmlns="http://www.w3.org/2000/svg"><title id="${id}-t">${esc(title)}</title><desc id="${id}-d">${esc(desc)}</desc>${defs ? `<defs>${defs}</defs>` : ''}${body}</svg>`;
}

/** A point `distance` from (x, y) in the direction `angle` (anticlockwise from the right; the page's y runs down). */
const polar = (x, y, distance, angle) => [x + distance * Math.cos(radians(angle)), y - distance * Math.sin(radians(angle))];

/**
 * An arrow from (x0, y0) to a tip at (x1, y1), with a filled head. `kind` is 'force' (solid) or 'motion' (dashed).
 * The shaft stops where the head starts, so the dash pattern never pokes through the tip.
 */
function arrowSvg(x0, y0, x1, y1, { kind = 'force', data = '' } = {}) {
  const length = Math.hypot(x1 - x0, y1 - y0);
  const unitX = (x1 - x0) / length;
  const unitY = (y1 - y0) / length;
  const baseX = x1 - unitX * ARROWHEAD_LENGTH;
  const baseY = y1 - unitY * ARROWHEAD_LENGTH;
  const head = [[x1, y1], [baseX - unitY * ARROWHEAD_HALF_WIDTH, baseY + unitX * ARROWHEAD_HALF_WIDTH], [baseX + unitY * ARROWHEAD_HALF_WIDTH, baseY - unitX * ARROWHEAD_HALF_WIDTH]];
  const cls = kind === 'motion' ? 'motion-arrow' : 'force-arrow';
  return `<g class="${cls}-group"${data}><line class="${cls}" x1="${fmt(x0)}" y1="${fmt(y0)}" x2="${fmt(baseX)}" y2="${fmt(baseY)}"/><polygon class="arrowhead ${kind === 'motion' ? 'motion-head' : 'force-head'}" points="${head.map(([x, y]) => `${fmt(x)},${fmt(y)}`).join(' ')}"/></g>`;
}

/** A text label beyond the tip (x, y) of an arrow that points in direction `angle`. `side` ('above', 'below', 'left' or
 * 'right' of the tip) overrides that, for an arrow that lies along a string the label would otherwise sit on. */
function labelBeyond(x, y, angle, text, { cls = '', side = null } = {}) {
  const placed = {
    above: [x, y - 14, 'middle'], below: [x, y + 30, 'middle'], left: [x - 14, y + 8, 'end'], right: [x + 14, y + 8, 'start'],
  };
  if (side !== null && !(side in placed)) throw new Error(`a label side is above, below, left or right, not "${side}"`);
  const [lx, ly, anchor] = side !== null ? placed[side] : (() => {
    const [bx, by] = polar(x, y, LABEL_GAP, angle);
    const cos = Math.cos(radians(angle));
    const sin = Math.sin(radians(angle));
    return [bx, by + (sin > 0.3 ? -6 : sin < -0.3 ? 24 : 8), cos > 0.3 ? 'start' : cos < -0.3 ? 'end' : 'middle'];
  })();
  return `<text class="svg-t ${cls}" x="${fmt(lx)}" y="${fmt(ly)}" text-anchor="${anchor}">${label(text)}</text>`;
}

/** An arc about (cx, cy) from direction `from` to direction `to`, with its label beyond the middle of the arc. A right
 * angle is a small square instead. */
function angleMarkSvg(cx, cy, { from, to, label: text = '', radius = 64, labelOffset = 28, right = false }) {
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
  const words = text ? `<text class="svg-t small" x="${fmt(tx)}" y="${fmt(ty + 7)}" text-anchor="middle">${label(text)}</text>` : '';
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

/** The arrows for the forces on a body centred at (cx, cy): each starts on the body's outline and points the way the
 * force acts; its label is beyond the tip. `frameAngle` turns an angle given in the slope's frame into the page's. An
 * arrow that would end below `floorY` (the ground) is shortened to stop above it, down to a third of its usual length. */
function forceArrowsSvg(name, cx, cy, shape, forces, frameAngle = 0, floorY = Infinity) {
  if (!Array.isArray(forces) || forces.length === 0) throw new Error(`${name}: give at least one force`);
  const seen = new Set();
  return forces.map((force) => {
    requireLabel(name, 'a force', force.label);
    requireNumbers(name, { [`the angle of ${force.label}`]: force.angle });
    if (seen.has(force.label)) throw new Error(`${name}: two forces are both labelled "${force.label}"`);
    seen.add(force.label);
    let factor = force.length ?? 1;
    if (!(factor >= 0.5 && factor <= 1.4)) throw new Error(`${name}: the length of ${force.label} must be between 0.5 and 1.4`);
    const kind = force.kind ?? 'force';
    if (kind !== 'force' && kind !== 'motion') throw new Error(`${name}: ${force.label} has kind "${kind}", which is neither "force" nor "motion"`);
    const angle = (force.frame === 'slope' ? frameAngle : 0) + force.angle;
    const [startX, startY] = polar(cx, cy, edgeDistance(shape, angle), angle);
    let [tipX, tipY] = polar(startX, startY, BASE_ARROW_LENGTH * factor, angle);
    if (tipY > floorY) {
      factor = ((floorY - startY) / -Math.sin(radians(angle))) / BASE_ARROW_LENGTH;
      if (!(factor >= 0.35)) throw new Error(`${name}: there is no room above the ground for the arrow ${force.label}`);
      [tipX, tipY] = polar(startX, startY, BASE_ARROW_LENGTH * factor, angle);
    }
    const data = ` data-force="${esc(force.label)}" data-angle="${num(angle)}" data-kind="${kind}"`;
    // A label below a downward arrow's tip would sit on the ground line, so beside the tip instead.
    const isLowDownwardArrow = Math.sin(radians(angle)) < -0.3 && tipY > floorY - 56;
    const side = force.labelSide ?? (isLowDownwardArrow ? 'right' : null);
    return arrowSvg(startX, startY, tipX, tipY, { kind, data }) + labelBeyond(tipX, tipY, angle, force.label, { cls: kind === 'motion' ? 'alt' : '', side });
  }).join('');
}

const bodySvg = (cx, cy, shape, name) => {
  const text = name ? `<text class="svg-t small" x="${fmt(cx)}" y="${fmt(cy + 7)}" text-anchor="middle">${label(name)}</text>` : '';
  if (shape.radius !== undefined) return `<circle class="body-particle" cx="${fmt(cx)}" cy="${fmt(cy)}" r="${shape.radius}"/>`;
  const rotation = shape.tilt ? ` transform="rotate(${fmt(-shape.tilt)} ${fmt(cx)} ${fmt(cy)})"` : '';
  return `<g${rotation}><rect class="body-block" x="${fmt(cx - shape.halfWidth)}" y="${fmt(cy - shape.halfHeight)}" width="${shape.halfWidth * 2}" height="${shape.halfHeight * 2}"/>${text}</g>`;
};

const PARTICLE = Object.freeze({ radius: 11 });
const BLOCK = Object.freeze({ halfWidth: 46, halfHeight: 28, tilt: 0 });

/**
 * A body with the forces on it. `forces`: [{ label, angle, length?, kind? }]. `marks`: [{ from, to, label, right? }],
 * the angles between two directions, drawn at the body. `body` is 'particle' (a dot) or 'block' (a rectangle, which may
 * carry `bodyLabel` such as "5 kg"). A particle's `bodyLabel` is written below and to the right of the dot.
 */
export function forceDiagram({ forces, marks = [], body = 'particle', bodyLabel = '', id, title, desc }) {
  if (body !== 'particle' && body !== 'block') throw new Error(`forceDiagram: body must be "particle" or "block", not "${body}"`);
  const height = 460;
  const [cx, cy] = [WIDTH / 2, height / 2];
  const shape = body === 'particle' ? PARTICLE : BLOCK;
  const pieces = [
    bodySvg(cx, cy, shape, body === 'block' ? bodyLabel : ''),
    body === 'particle' && bodyLabel ? `<text class="svg-t small" x="${cx + 18}" y="${cy + 34}" text-anchor="start">${label(bodyLabel)}</text>` : '',
    forceArrowsSvg('forceDiagram', cx, cy, shape, forces),
    ...marks.map((mark) => { requireNumbers('forceDiagram', { 'a mark’s from': mark.from, 'a mark’s to': mark.to }); return angleMarkSvg(cx, cy, mark); }),
  ];
  return wrap('forceDiagram', { id, title, desc }, WIDTH, height, pieces.join(''), ` data-body="${body}"`);
}

/**
 * A block on a slope at `angle` degrees, the angle marked at the foot of the slope. Each force is { label, angle,
 * frame?, length?, kind? }: with frame 'slope' its angle is measured from the direction UP the slope (so 90 is
 * perpendicular to the slope, away from it, and 180 is down the slope); with frame 'page' (the default) from the right.
 */
export function inclinedPlane({ angle, forces, id, title, desc }) {
  requireNumbers('inclinedPlane', { angle });
  if (!(angle >= 10 && angle <= 75)) throw new Error('inclinedPlane: the angle must be between 10 and 75 degrees');
  const [height, groundY, footX] = [480, 440, 60];
  const slopeLength = Math.min(520, 270 / Math.sin(radians(angle)));
  const [topX, topY] = polar(footX, groundY, slopeLength, angle);
  const cornerX = topX;
  const blockCentre = polar(footX, groundY, slopeLength * (angle < 25 ? 0.8 : 0.55), angle); // higher up a shallow slope, so the weight has room
  // The block's centre lies half its height out from the slope, along the slope's normal (up and to the left).
  const [cx, cy] = [blockCentre[0] - BLOCK.halfHeight * Math.sin(radians(angle)), blockCentre[1] - BLOCK.halfHeight * Math.cos(radians(angle))];
  const shape = { ...BLOCK, tilt: angle };
  const hatch = Array.from({ length: Math.floor((cornerX - footX + 80) / 26) }, (_, i) => {
    const x = footX - 30 + i * 26;
    return `<line class="ground-hatch" x1="${fmt(x)}" y1="${groundY + 4}" x2="${fmt(x - 14)}" y2="${groundY + 20}"/>`;
  }).join('');
  const body = [
    `<polygon class="wedge" points="${fmt(footX)},${groundY} ${fmt(cornerX)},${groundY} ${fmt(cornerX)},${fmt(topY)}"/>`,
    `<line class="ground" x1="${footX - 40}" y1="${groundY}" x2="${fmt(cornerX + 40)}" y2="${groundY}"/>`,
    hatch,
    `<polyline class="angle-mark" data-corner="right" points="${fmt(cornerX - 26)},${groundY} ${fmt(cornerX - 26)},${groundY - 26} ${fmt(cornerX)},${groundY - 26}"/>`,
    angleMarkSvg(footX, groundY, { from: 0, to: angle, label: `${num(angle)}°`, radius: angle < 30 ? 150 : 100 }),
    bodySvg(cx, cy, shape, ''),
    forceArrowsSvg('inclinedPlane', cx, cy, shape, forces, angle, groundY - 14), // an arrow stops short of the ground line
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

/**
 * The arrows on one particle of a pulley system: its forces (short arrows, each labelled on `labelSide`, so a label never
 * sits on the string), and its acceleration, drawn dashed BESIDE the particle (on `side`, 'left' or 'right', for an
 * up or down acceleration; above it for a sideways one) so it never lies on a force.
 */
function particleArrows(name, cx, cy, shape, particle, side) {
  const forces = (particle.forces ?? []).map((force) => ({
    label: force.label, angle: directionAngle(name, force.direction), length: 0.7, labelSide: force.labelSide ?? (force.direction === 'left' || force.direction === 'right' ? 'above' : side),
  }));
  const drawn = forces.length ? forceArrowsSvg(name, cx, cy, shape, forces) : '';
  const acceleration = particle.acceleration;
  if (!acceleration) return drawn;
  requireLabel(name, 'an acceleration', acceleration.label);
  const angle = directionAngle(name, acceleration.direction);
  const sign = side === 'left' ? -1 : 1;
  const [startX, startY] = angle === 90 || angle === 270 ? [cx + sign * (shape.halfWidth + 28), cy + (angle === 90 ? 1 : -1) * ACCELERATION_LENGTH / 2] : [cx - Math.cos(radians(angle)) * ACCELERATION_LENGTH / 2, cy - shape.halfHeight - 30];
  const [tipX, tipY] = polar(startX, startY, ACCELERATION_LENGTH, angle);
  const data = ` data-force="${esc(acceleration.label)}" data-angle="${num(angle)}" data-kind="motion"`;
  return drawn + arrowSvg(startX, startY, tipX, tipY, { kind: 'motion', data })
    + labelBeyond(tipX, tipY, angle, acceleration.label, { cls: 'alt', side: angle === 90 || angle === 270 ? (side === 'left' ? 'left' : 'right') : 'above' });
}

/**
 * Two particles joined by a string over a pulley. variant 'hanging': both hang (an Atwood machine), `leftDrop` and
 * `rightDrop` (0 to 1) set how far each hangs. variant 'table': `onTable` rests on a table and `hanging` hangs over its
 * edge. A particle is { label, forces: [{ label, direction }], acceleration?: { label, direction } } with directions
 * up, down, left or right. In the 'hanging' variant the left particle's labels and acceleration are on its left and the
 * right particle's on its right.
 */
export function pulleySystem({ variant = 'hanging', left, right, onTable, hanging, leftDrop = 0.5, rightDrop = 0.5, id, title, desc }) {
  if (variant !== 'hanging' && variant !== 'table') throw new Error(`pulleySystem: variant must be "hanging" or "table", not "${variant}"`);
  const height = 500;
  const shape = SMALL_BLOCK;
  const parts = [];
  if (variant === 'hanging') {
    for (const [side, particle] of [['left', left], ['right', right]]) {
      if (!particle) throw new Error(`pulleySystem: give the ${side} particle`);
      requireLabel('pulleySystem', `the ${side} particle`, particle.label);
    }
    for (const drop of [leftDrop, rightDrop]) if (!(drop >= 0 && drop <= 1)) throw new Error('pulleySystem: a drop must be between 0 and 1');
    const [pulleyX, pulleyY, pulleyRadius] = [WIDTH / 2, 100, 54];
    parts.push(`<line class="ground" x1="${pulleyX - 120}" y1="34" x2="${pulleyX + 120}" y2="34"/>`);
    parts.push(`<line class="support" x1="${pulleyX}" y1="34" x2="${pulleyX}" y2="${pulleyY}"/>`);
    parts.push(`<circle class="pulley" cx="${pulleyX}" cy="${pulleyY}" r="${pulleyRadius}"/><circle class="pulley-axle" cx="${pulleyX}" cy="${pulleyY}" r="5"/>`);
    for (const [particle, x, drop, side] of [[left, pulleyX - pulleyRadius, leftDrop, 'left'], [right, pulleyX + pulleyRadius, rightDrop, 'right']]) {
      const centreY = pulleyY + 90 + drop * 130 + shape.halfHeight;
      parts.push(`<line class="string" x1="${x}" y1="${pulleyY}" x2="${x}" y2="${fmt(centreY - shape.halfHeight)}"/>`);
      parts.push(`<g data-particle="${side}">${bodySvg(x, centreY, shape, particle.label)}${particleArrows('pulleySystem', x, centreY, shape, particle, side)}</g>`);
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
    parts.push(`<rect class="wedge" x="40" y="${tableY}" width="${edgeX - 40}" height="70"/>`);
    parts.push(`<line class="support" x1="${edgeX}" y1="${tableY}" x2="${pulleyX}" y2="${pulleyY}"/>`);
    parts.push(`<circle class="pulley" cx="${pulleyX}" cy="${pulleyY}" r="${pulleyRadius}"/><circle class="pulley-axle" cx="${pulleyX}" cy="${pulleyY}" r="5"/>`);
    parts.push(`<path class="string" d="M${blockX + shape.halfWidth} ${blockCentreY} L${pulleyX} ${blockCentreY} A${pulleyRadius} ${pulleyRadius} 0 0 1 ${hangingX} ${pulleyY} L${hangingX} ${hangingY - shape.halfHeight}"/>`);
    parts.push(`<g data-particle="onTable">${bodySvg(blockX, blockCentreY, shape, onTable.label)}${particleArrows('pulleySystem', blockX, blockCentreY, shape, onTable, 'left')}</g>`);
    parts.push(`<g data-particle="hanging">${bodySvg(hangingX, hangingY, shape, hanging.label)}${particleArrows('pulleySystem', hangingX, hangingY, shape, hanging, 'right')}</g>`);
  }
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
 * A motion graph with named axes and units. `points`: [[t, y], ...] joined by straight lines, or `curve` (a function of
 * t) with `domain` [from, to]. `x` and `y` are [min, max, step]; the axes cross at 0 (so min <= 0 <= max). `shade`:
 * { from, to } hatches the area between the graph and the t axis. `marks`: [{ t, y, label }] labelled points.
 * Axis names default to t and the kind's quantity (v, s or a); units default to s and m s^-1, m or m s^-2, and cannot be
 * empty.
 */
export function motionGraph({ kind, points, curve, domain, x, y, xName = 't', yName, xUnit = 's', yUnit, shade = null, marks = [], id, title, desc }) {
  if (!(kind in GRAPH_KINDS)) throw new Error(`motionGraph: kind must be one of ${Object.keys(GRAPH_KINDS).join(', ')}, not "${kind}"`);
  const quantity = yName ?? GRAPH_KINDS[kind].yName;
  const unit = yUnit ?? GRAPH_KINDS[kind].yUnit;
  for (const [what, text] of [['the t axis name', xName], ['the t axis unit', xUnit], ['the vertical axis name', quantity], ['the vertical axis unit', unit]]) requireLabel('motionGraph', what, text);
  if (!Array.isArray(x) || !Array.isArray(y)) throw new Error('motionGraph: give x and y as [min, max, step]');
  const [xmin, xmax, xstep] = x;
  const [ymin, ymax, ystep] = y;
  requireNumbers('motionGraph', { xmin, xmax, xstep, ymin, ymax, ystep });
  if (!(xmin <= 0 && xmax > 0 && ymin <= 0 && ymax > 0)) throw new Error('motionGraph: the axes cross at 0, so each range must include 0 and run upwards');
  if (!points === !curve) throw new Error('motionGraph: give either points or a curve');
  let samples;
  if (points) {
    if (!Array.isArray(points) || points.length < 2) throw new Error('motionGraph: give at least two points');
    points.forEach(([t, value], i) => {
      requireNumbers('motionGraph', { t, value });
      if (i > 0 && t <= points[i - 1][0]) throw new Error('motionGraph: the times must increase');
      if (t < xmin || t > xmax || value < ymin || value > ymax) throw new Error(`motionGraph: the point (${t}, ${value}) is outside the axes`);
    });
    samples = points;
  } else {
    if (typeof curve !== 'function' || !Array.isArray(domain)) throw new Error('motionGraph: a curve needs a function and a domain [from, to]');
    const [from, to] = domain;
    requireNumbers('motionGraph', { from, to });
    if (!(to > from) || from < xmin || to > xmax) throw new Error('motionGraph: the domain must lie on the t axis and run upwards');
    samples = Array.from({ length: 121 }, (_, i) => { const t = from + ((to - from) * i) / 120; return [t, curve(t)]; });
    for (const [t, value] of samples) if (!Number.isFinite(value) || value < ymin - 1e-9 || value > ymax + 1e-9) throw new Error(`motionGraph: the curve leaves the axes at t = ${num(t)}`);
  }
  const p = plane({ xmin, xmax, ymin, ymax, width: WIDTH, height: 440, left: 88, right: 100, top: 56, bottom: 56, grid: false, axes: false, ticks: false });
  const [axisY, axisX] = [p.Y(0), p.X(0)];
  p.raw(`<line class="axis" x1="${fmt(p.X(xmin))}" y1="${fmt(axisY)}" x2="${fmt(p.X(xmax))}" y2="${fmt(axisY)}"/><polygon class="arrowhead" points="${fmt(p.X(xmax) + 12)},${fmt(axisY)} ${fmt(p.X(xmax) - 2)},${fmt(axisY - 8)} ${fmt(p.X(xmax) - 2)},${fmt(axisY + 8)}"/>`);
  p.raw(`<line class="axis" x1="${fmt(axisX)}" y1="${fmt(p.Y(ymin))}" x2="${fmt(axisX)}" y2="${fmt(p.Y(ymax))}"/><polygon class="arrowhead" points="${fmt(axisX)},${fmt(p.Y(ymax) - 12)} ${fmt(axisX - 8)},${fmt(p.Y(ymax) + 2)} ${fmt(axisX + 8)},${fmt(p.Y(ymax) + 2)}"/>`);
  p.raw(`<text class="svg-t small" x="${fmt(axisX - 12)}" y="${fmt(axisY + 28)}" text-anchor="end">O</text>`);
  for (const t of stepsOf(Math.ceil(xmin / xstep) * xstep, xmax, xstep).filter((tick) => Math.abs(tick) > 1e-9)) {
    p.raw(`<line class="tick" x1="${fmt(p.X(t))}" y1="${fmt(axisY - 6)}" x2="${fmt(p.X(t))}" y2="${fmt(axisY + 6)}"/><text class="svg-t small" data-tick-x="${num(t)}" x="${fmt(p.X(t))}" y="${fmt(axisY + 32)}" text-anchor="middle">${label(num(t))}</text>`);
  }
  for (const value of stepsOf(Math.ceil(ymin / ystep) * ystep, ymax, ystep).filter((tick) => Math.abs(tick) > 1e-9)) {
    p.raw(`<line class="tick" x1="${fmt(axisX - 6)}" y1="${fmt(p.Y(value))}" x2="${fmt(axisX + 6)}" y2="${fmt(p.Y(value))}"/><text class="svg-t small" data-tick-y="${num(value)}" x="${fmt(axisX - 14)}" y="${fmt(p.Y(value) + 7)}" text-anchor="end">${label(num(value))}</text>`);
  }
  p.raw(`<text class="svg-t alt" data-axis="x" x="${fmt(p.X(xmax) + 20)}" y="${fmt(axisY + 8)}" text-anchor="start">${label(`${xName} (${xUnit})`)}</text>`);
  p.raw(`<text class="svg-t alt" data-axis="y" x="${fmt(axisX - 24)}" y="${fmt(p.Y(ymax) - 24)}" text-anchor="start">${label(`${quantity} (${unit})`)}</text>`);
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
  }
  p.raw(`<polyline class="curve" data-kind="${kind}" data-points="${(points ?? []).map(([t, value]) => `${num(t)},${num(value)}`).join(' ')}" points="${samples.map(([t, value]) => `${fmt(p.X(t))},${fmt(p.Y(value))}`).join(' ')}"/>`);
  for (const mark of marks) {
    requireNumbers('motionGraph', { 'a mark’s t': mark.t, 'a mark’s value': mark.y });
    p.raw(`<circle class="pt" data-t="${num(mark.t)}" data-y="${num(mark.y)}" cx="${fmt(p.X(mark.t))}" cy="${fmt(p.Y(mark.y))}" r="7"/>`);
    if (mark.label) p.raw(`<text class="svg-t small" x="${fmt(p.X(mark.t) + (mark.dx ?? 12))}" y="${fmt(p.Y(mark.y) + (mark.dy ?? -12))}" text-anchor="${mark.anchor ?? 'start'}">${label(mark.label)}</text>`);
  }
  requireMeta('motionGraph', { id, title, desc });
  return p.svg({ id, title, desc }).replace('<svg class="graph-svg"', `<svg class="graph-svg mech-fig" data-figure="motionGraph" data-kind="${kind}"`);
}

/**
 * The path of a projectile launched at `speed` m/s, `angle` degrees above the horizontal (0 to 89), from `height` metres
 * above level ground, under gravity `g`. Drawn at equal scales so the angle looks like the angle. `labels` may name the
 * launch speed (`speed`), the angle (`angle`), the greatest height (`maxHeight`), the range (`range`) and the launch
 * height (`height`); each named quantity gets a mark. `components` ({ across, up }) draws the launch velocity's parts
 * dashed, with those labels.
 */
export function projectilePath({ speed, angle, height = 0, g = 9.8, labels = {}, components = null, id, title, desc }) {
  requireNumbers('projectilePath', { speed, angle, height, g });
  if (!(speed > 0 && g > 0)) throw new Error('projectilePath: the speed and g must be above 0');
  if (!(angle >= 0 && angle < 90)) throw new Error('projectilePath: the angle must be from 0 up to (not including) 90 degrees');
  if (!(height >= 0)) throw new Error('projectilePath: the launch height must not be below the ground');
  const verticalSpeed = speed * Math.sin(radians(angle));
  const horizontalSpeed = speed * Math.cos(radians(angle));
  if (!(verticalSpeed > 0 || height > 0)) throw new Error('projectilePath: a projectile launched level from the ground never flies');
  const flightTime = (verticalSpeed + Math.sqrt(verticalSpeed ** 2 + 2 * g * height)) / g;
  const range = horizontalSpeed * flightTime;
  const maxHeight = height + verticalSpeed ** 2 / (2 * g);
  const [left, groundY, drawWidth, drawHeight] = [110, 400, 480, 260];
  const scale = Math.min(drawWidth / range, drawHeight / maxHeight);
  const [startX, startY] = [left, groundY - height * scale];
  const at = (t) => [startX + horizontalSpeed * t * scale, groundY - (height + verticalSpeed * t - 0.5 * g * t * t) * scale];
  const path = Array.from({ length: 81 }, (_, i) => at((flightTime * i) / 80)).map(([px, py], i) => `${i ? 'L' : 'M'}${fmt(px)} ${fmt(py)}`).join(' ');
  const [landX] = at(flightTime);
  const parts = [`<line class="ground" x1="30" y1="${groundY}" x2="${fmt(Math.max(landX + 60, 360))}" y2="${groundY}"/>`];
  if (height > 0) {
    parts.push(`<rect class="cliff" x="30" y="${fmt(startY)}" width="${left - 30}" height="${fmt(groundY - startY)}"/>`);
    if (labels.height) parts.push(`<g class="dimension" data-label="${esc(labels.height)}"><line class="guide" x1="${left - 22}" y1="${fmt(startY)}" x2="${left - 22}" y2="${groundY}"/><text class="svg-t small" x="${left - 30}" y="${fmt((startY + groundY) / 2 + 7)}" text-anchor="end">${label(labels.height)}</text></g>`);
  }
  parts.push(`<path class="curve" d="${path}"/>`);
  const arrowLength = 96;
  const [tipX, tipY] = polar(startX, startY, arrowLength, angle);
  parts.push(arrowSvg(startX, startY, tipX, tipY, { data: ` data-force="launch velocity" data-angle="${num(angle)}"` }));
  if (labels.speed) parts.push(labelBeyond(tipX, tipY, angle === 0 ? 30 : angle, labels.speed));
  if (angle > 0) parts.push(angleMarkSvg(startX, startY, { from: 0, to: angle, label: labels.angle ?? '', radius: components ? 40 : 54, labelOffset: components ? 22 : 28 }));
  if (components) {
    // The launch velocity is the long side of a right-angled triangle: its horizontal part runs just below the start,
    // its vertical part rises from the foot of the triangle's corner.
    const acrossX = startX + arrowLength * Math.cos(radians(angle));
    parts.push(arrowSvg(startX, startY + 22, acrossX, startY + 22, { kind: 'motion', data: ' data-component="across"' }));
    if (components.across) parts.push(`<text class="svg-t small alt" x="${fmt((startX + acrossX) / 2)}" y="${fmt(startY + 56)}" text-anchor="middle">${label(components.across)}</text>`);
    if (angle > 0) {
      parts.push(arrowSvg(acrossX, startY, acrossX, tipY, { kind: 'motion', data: ' data-component="up"' }));
      if (components.up) parts.push(`<text class="svg-t small alt" x="${fmt(acrossX + 14)}" y="${fmt((startY + tipY) / 2 + 14)}" text-anchor="start">${label(components.up)}</text>`);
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
  const extra = ` data-speed="${num(speed)}" data-angle="${num(angle)}" data-g="${num(g)}" data-launch-height="${num(height)}" data-flight-time="${num(flightTime)}" data-range="${num(range)}" data-max-height="${num(maxHeight)}"`;
  return wrap('projectilePath', { id, title, desc }, WIDTH, groundY + (labels.range ? 100 : 40) + (components && height === 0 && labels.range ? 70 : 0), parts.join(''), extra);
}
