// Figures for the Resolving forces topic page (src/pages/courses/a-level-mechanics/resolving-forces.html).
// Every figure is a force diagram drawn by forceDiagram() in src/book/mech/figure-lib.mjs. Directions are in degrees
// anticlockwise from the right: 0 right, 90 up, 180 left, 270 down.
//  - Component arrows are DASHED ('velocity' kind), start on the body, and are drawn to scale: a component's length is the
//    whole force's length times its cosine or sine (componentLengths below does the sum, so the picture cannot disagree).
//  - An angle between a force and a horizontal or vertical line is marked with an arc and its size (marks).
//  - A question's unknown force is drawn at one neutral length (unknown: true), so its size is not shown.
//  - Worked-example figures draw each force to scale (lengthOf); question figures never show an answer.
//  - Head-to-tail pictures (the triangle of forces) are drawn by headToTail below: each force keeps its size and direction
//    and starts where another ends, so a triangle closes only when the forces really add to zero.
import { DRAWING_HELPERS, forceDiagram } from '../figure-lib.mjs';
import { label } from '../../alevel/figure-lib.mjs';

const { fmt, esc, wrap, arrowSvg } = DRAWING_HELPERS;

const RIGHT = 0;
const UP = 90;
const LEFT = 180;
const DOWN = 270;
const DEGREE = String.fromCharCode(176);
const THETA = String.fromCharCode(952);
const ALPHA = String.fromCharCode(945);
const FLOOR = { surface: 'below' };
const SQUARE = { rightAngle: true };
const LONGEST = 1.4; // the longest arrow the library draws

const degrees = (radians) => (radians * 180) / Math.PI;
const radians = (angle) => (angle * Math.PI) / 180;
const rounded = (value) => Number(value.toFixed(3));

/** The length factor of an arrow for a force of `size`, when the largest force in the figure (`largest`) is drawn at 1.4. */
const lengthOf = (size, largest) => rounded((LONGEST * size) / largest);

/** The horizontal and vertical components of a force drawn at `length` and `angle` (degrees above the right, either way). */
const componentLengths = (length, angle) => ({
  across: rounded(Math.abs(length * Math.cos(radians(angle)))),
  upDown: rounded(Math.abs(length * Math.sin(radians(angle)))),
});

/** One force diagram with its id, title and description; `forces` are [label, direction, length?, kind?, extra?] entries. */
const diagram = (id, { title, desc, forces, body = 'particle', bodyLabel = '', marks = [], ...options }) => forceDiagram({
  ...options,
  id: `resolving-forces-${id}`,
  title,
  desc,
  body,
  bodyLabel,
  marks,
  forces: forces.map(([label, angle, length, kind, extra]) => ({ label, angle, ...(length ? { length } : {}), ...(kind ? { kind } : {}), ...(extra ?? {}) })),
});

const arc = (from, to, label) => ({ from, to, label: `${label}${DEGREE}` });
const unknown = (label, angle) => [label, angle, 0, 'force', { unknown: true }];
const dashed = (label, angle, length) => [label, angle, length, 'velocity'];

/** A force at `angle` with its two dashed components, all to scale. `horizontalDirection` and `verticalDirection` are the
 * ways the components point. */
const withComponents = (label, angle, length, horizontalLabel, verticalLabel) => {
  const { across, upDown } = componentLengths(length, angle);
  const horizontalDirection = Math.cos(radians(angle)) >= 0 ? RIGHT : LEFT;
  const verticalDirection = Math.sin(radians(angle)) >= 0 ? UP : DOWN;
  return [[label, angle, length], dashed(horizontalLabel, horizontalDirection, across), dashed(verticalLabel, verticalDirection, upDown)];
};

const words = (x, y, text, { anchor = 'middle', cls = 'small' } = {}) => `<text class="svg-t ${cls}" x="${fmt(x)}" y="${fmt(y)}" text-anchor="${anchor}">${label(text)}</text>`;

/** A force drawn from the point `from`: `newtons` long at `scale` units a newton, in direction `angle`. `labelAt` is [dx, dy,
 * anchor] from the middle of the arrow. Returns the arrow and the point its tip is at. */
function forceFrom([x, y], { name, angle, newtons, labelAt }, scale) {
  const tip = [x + newtons * scale * Math.cos(radians(angle)), y - newtons * scale * Math.sin(radians(angle))];
  const [dx, dy, anchor = 'middle'] = labelAt;
  const svg = arrowSvg(x, y, ...tip, { data: ` data-force="${esc(name)}" data-angle="${fmt((angle + 360) % 360)}" data-kind="force"` }) + words((x + tip[0]) / 2 + dx, (y + tip[1]) / 2 + dy, name, { anchor, cls: '' });
  return { svg, tip };
}

/** Forces drawn head to tail from `start`: each starts where the one before it ends. `end` is where the last one finishes. */
function headToTail(start, forces, scale) {
  let at = start;
  const svg = forces.map((force) => { const drawn = forceFrom(at, force, scale); at = drawn.tip; return drawn.svg; }).join('');
  return { svg, end: at };
}

const triangleFigure = (id, { title, desc }, height, body) => wrap('forceTriangle', { id: `resolving-forces-${id}`, title, desc }, 720, height, body);

/** Three forces that balance, first on the particle and then moved, without turning, into a closed triangle. */
function movedIntoTriangle(id, meta) {
  const scale = 24;
  const [p, q] = [{ name: 'P', angle: 0, newtons: 6 }, { name: 'Q', angle: 120, newtons: 5.5 }];
  const sum = [p, q].reduce(([x, y], { angle, newtons }) => [x + newtons * Math.cos(radians(angle)), y + newtons * Math.sin(radians(angle))], [0, 0]);
  const s = { name: 'S', angle: degrees(Math.atan2(-sum[1], -sum[0])), newtons: Math.hypot(...sum) }; // the force that brings the total to zero
  const particle = [160, 190];
  const onParticle = [{ ...p, labelAt: [84, 8, 'start'] }, { ...q, labelAt: [-56, -62] }, { ...s, labelAt: [-64, 78] }].map((force) => forceFrom(particle, force, scale).svg).join('');
  const triangle = headToTail([470, 254], [{ ...p, labelAt: [0, 34] }, { ...q, labelAt: [22, -4, 'start'] }, { ...s, labelAt: [-20, -4, 'end'] }], scale);
  return triangleFigure(id, meta, 390, `<g data-part="on the particle">${onParticle}<circle class="body-particle" cx="${particle[0]}" cy="${particle[1]}" r="11"/>${words(180, 370, 'on the particle')}</g>`
    + `<g data-part="head to tail">${triangle.svg}${words(540, 370, 'head to tail')}</g>`);
}

/** 3 N, 4 N and 9 N: the two short forces are laid from the ends of the 9 N force, and they do not meet. */
function noTriangle(id, meta) {
  const scale = 58;
  const start = [99, 190];
  const nine = forceFrom(start, { name: '9 N', angle: 0, newtons: 9, labelAt: [0, 36] }, scale);
  const three = forceFrom(nine.tip, { name: '3 N', angle: 162, newtons: 3, labelAt: [16, -18] }, scale);
  const fourTail = [start[0] + 4 * scale * Math.cos(radians(14)), start[1] - 4 * scale * Math.sin(radians(14))];
  const four = forceFrom(fourTail, { name: '4 N', angle: 194, newtons: 4, labelAt: [-16, -18] }, scale);
  const gap = `<line class="guide" data-gap="true" x1="${fmt(three.tip[0] - 8)}" y1="${fmt(three.tip[1])}" x2="${fmt(fourTail[0] + 8)}" y2="${fmt(fourTail[1])}"/>${words((three.tip[0] + fourTail[0]) / 2, fourTail[1] - 22, 'gap')}`;
  return triangleFigure(id, meta, 250, nine.svg + three.svg + four.svg + gap);
}

/** The 9 N, 12 N and 15 N forces head to tail, with the right angle and the 53.1 degree angle marked. */
function rightAngledTriangle(id, meta) {
  const scale = 22;
  const start = [250, 310];
  const angle = degrees(Math.atan(12 / 9));
  const { svg } = headToTail(start, [{ name: '9 N', angle: 0, newtons: 9, labelAt: [0, 36] }, { name: '12 N', angle: 90, newtons: 12, labelAt: [18, 8, 'start'] }, { name: '15 N', angle: 180 + angle, newtons: 15, labelAt: [-22, -4, 'end'] }], scale);
  const corner = start[0] + 9 * scale;
  const radius = 56;
  const arcEnd = [start[0] + radius * Math.cos(radians(angle)), start[1] - radius * Math.sin(radians(angle))];
  const marks = `<polyline class="angle-mark" data-corner="right" points="${corner - 34},${start[1]} ${corner - 34},${start[1] - 34} ${corner},${start[1] - 34}"/>`
    + `<g class="angle-group" data-from="0" data-to="${fmt(angle)}" data-label="53.1${DEGREE}"><path class="angle-mark" d="M${start[0] + radius} ${start[1]} A${radius} ${radius} 0 0 0 ${fmt(arcEnd[0])} ${fmt(arcEnd[1])}"/>${words(start[0] + 62, start[1] - 26, `53.1${DEGREE}`, { anchor: 'start' })}</g>`;
  return triangleFigure(id, meta, 362, svg + marks);
}

/**
 * A resultant built from two arrows at right angles, drawn from one particle to scale (`unitsPerNewton`), with faint lines that
 * complete the rectangle. `across` and `up` are { name, newtons, kind }; the resultant is dashed, so it is not counted again.
 */
function resultantFigure(id, { title, desc, across, up, resultantName, angleName, unitsPerNewton, start, height, arcRadius }) {
  const [x, y] = start;
  const [right, top] = [x + across.newtons * unitsPerNewton, y - up.newtons * unitsPerNewton];
  const angle = degrees(Math.atan2(up.newtons, across.newtons));
  const data = (name, direction, kind) => ` data-force="${esc(name)}" data-angle="${fmt(direction)}" data-kind="${kind}"`;
  const arc = (radius) => `${fmt(x + radius * Math.cos(radians(angle)))} ${fmt(y - radius * Math.sin(radians(angle)))}`;
  const labelAngle = radians(angle / 2);
  const pieces = [
    `<line class="guide" x1="${fmt(right)}" y1="${fmt(y)}" x2="${fmt(right)}" y2="${fmt(top)}"/><line class="guide" x1="${fmt(x)}" y1="${fmt(top)}" x2="${fmt(right)}" y2="${fmt(top)}"/>`,
    arrowSvg(x, y, right, y, { kind: across.kind, data: data(across.name, 0, across.kind) }) + words((x + right) / 2, y + 36, across.name, { cls: '' }),
    arrowSvg(x, y, x, top, { kind: up.kind, data: data(up.name, 90, up.kind) }) + words(x - 16, (y + top) / 2 + 8, up.name, { anchor: 'end', cls: '' }),
    arrowSvg(x, y, right, top, { kind: 'velocity', data: data(resultantName, angle, 'velocity') }) + words(right + 10, top - 18, resultantName, { anchor: 'end', cls: 'alt' }),
    `<g class="angle-group" data-from="0" data-to="${fmt(angle)}" data-label="${esc(angleName)}"><path class="angle-mark" d="M${x + arcRadius} ${y} A${arcRadius} ${arcRadius} 0 0 0 ${arc(arcRadius)}"/>${words(x + (arcRadius + 14) * Math.cos(labelAngle), y - (arcRadius + 14) * Math.sin(labelAngle) + 7, angleName, { anchor: 'start' })}</g>`,
    `<circle class="body-particle" cx="${x}" cy="${y}" r="11"/>`,
  ];
  return wrap('forceDiagram', { id: `resolving-forces-${id}`, title, desc }, 720, height, pieces.join(''), ' data-body="particle"');
}

export const FIGURES = {
  // Lesson 1: components of a force
  'resolving-forces-general': () => diagram('general', {
    title: 'A force and its two components',
    desc: `A particle drawn as a dot. A solid arrow labelled force points up and to the right, at an angle ${THETA} above the horizontal, which is marked with an arc. A dashed arrow labelled force cos ${THETA} points to the right and a dashed arrow labelled force sin ${THETA} points straight up. The dashed arrows are the parts of the solid arrow.`,
    forces: withComponents('force', 35, 1.4, `force cos ${THETA}`, `force sin ${THETA}`),
    marks: [{ from: RIGHT, to: 35, label: THETA }],
  }),
  'resolving-forces-trolley': () => diagram('trolley', {
    title: 'A force at 25 degrees above the horizontal',
    desc: 'A particle drawn as a dot. A solid arrow labelled 20 N points up and to the right, at 25 degrees above the horizontal, which is marked with an arc. A dashed arrow labelled 20 cos 25 degrees points to the right and a dashed arrow labelled 20 sin 25 degrees points up. The dashed arrows are the parts of the solid arrow.',
    forces: withComponents('20 N', 25, 1.4, `20 cos 25${DEGREE}`, `20 sin 25${DEGREE}`),
    marks: [arc(RIGHT, 25, '25')],
  }),
  'resolving-forces-from-vertical': () => diagram('from-vertical', {
    title: 'A force at 40 degrees to the vertical',
    desc: 'A particle drawn as a dot. A solid arrow labelled 15 N points up and to the right, at 40 degrees to the upward vertical, which is marked with an arc. A dashed arrow labelled 15 sin 40 degrees points to the right and a dashed arrow labelled 15 cos 40 degrees points up. The dashed arrows are the parts of the solid arrow.',
    forces: withComponents('15 N', 50, 1.4, `15 sin 40${DEGREE}`, `15 cos 40${DEGREE}`),
    marks: [arc(UP, 50, '40')],
  }),
  'resolving-forces-down-left': () => diagram('down-left', {
    title: 'A force pointing down and to the left',
    desc: 'A particle drawn as a dot. A solid arrow labelled 12 N points down and to the left, at 35 degrees below the leftward horizontal, which is marked with an arc. A dashed arrow labelled 12 cos 35 degrees points to the left and a dashed arrow labelled 12 sin 35 degrees points down. The dashed arrows are the parts of the solid arrow.',
    forces: withComponents('12 N', 215, 1.4, `12 cos 35${DEGREE}`, `12 sin 35${DEGREE}`),
    marks: [arc(LEFT, 215, '35')],
  }),
  'resolving-forces-q-sixty': () => diagram('q-sixty', {
    title: 'A force at 60 degrees above the horizontal',
    desc: 'A particle drawn as a dot. A force of 45 newtons points up and to the right, at 60 degrees above the horizontal, which is marked with an arc.',
    forces: [['45 N', 60]],
    marks: [arc(RIGHT, 60, '60')],
  }),
  'resolving-forces-q-angle-to-vertical': () => diagram('q-angle-to-vertical', {
    title: 'A force at an angle to the vertical',
    desc: `A particle drawn as a dot. A force, labelled with the word force, points up and to the right, at an angle ${ALPHA} to the upward vertical, which is marked with an arc.`,
    forces: [['force', 60]],
    marks: [{ from: UP, to: 60, label: ALPHA }],
  }),
  'resolving-forces-q-down-right': () => diagram('q-down-right', {
    title: 'A force pointing down and to the right',
    desc: 'A particle drawn as a dot. A force of 35 newtons points down and to the right, at 50 degrees below the horizontal, which is marked with an arc.',
    forces: [['35 N', 310]],
    marks: [arc(RIGHT, 310, '50')],
  }),

  'resolving-forces-q-eighteen': () => diagram('q-eighteen', {
    title: 'A force of 18 N at 55 degrees to the downward vertical',
    desc: 'A particle drawn as a dot. A solid arrow labelled 18 N points down and to the right, at 55 degrees to the downward vertical, which is marked with an arc. A dashed arrow labelled horizontal points to the right and a dashed arrow labelled vertical points straight down. The dashed arrows are the parts of the solid arrow, and their sizes are not given.',
    forces: withComponents('18 N', 325, 1.4, 'horizontal', 'vertical'),
    marks: [arc(DOWN, 325, '55')],
  }),

  // Lesson 2: the resultant of forces
  'resolving-forces-six-eight': () => resultantFigure('six-eight', {
    title: 'The resultant of 6 N and 8 N at right angles',
    desc: `A particle drawn as a dot. A solid arrow labelled 6 N points to the right and a solid arrow labelled 8 N points straight up. A dashed arrow labelled resultant 10 N runs along the diagonal of the rectangle they make, at an angle ${THETA} above the horizontal, which is marked with an arc. The resultant is the two forces added, not an extra force. The arrows are drawn to scale.`,
    across: { name: '6 N', newtons: 6, kind: 'force' },
    up: { name: '8 N', newtons: 8, kind: 'force' },
    resultantName: 'resultant 10 N', angleName: THETA, unitsPerNewton: 34, start: [250, 340], height: 400, arcRadius: 70,
  }),
  'resolving-forces-three-totals': () => resultantFigure('three-totals', {
    title: 'The two totals and the resultant of the three forces',
    desc: `A particle drawn as a dot. A dashed arrow labelled total 10 N points to the right and a much shorter dashed arrow labelled total 2.66 N points straight up. A dashed arrow labelled resultant 10.3 N runs along the diagonal of the rectangle they make, at 14.9 degrees above the horizontal, which is marked with an arc. These are totals of the three forces, not extra forces. The arrows are drawn to scale.`,
    across: { name: 'total 10 N', newtons: 10, kind: 'velocity' },
    up: { name: 'total 2.66 N', newtons: 10 * Math.sin(radians(60)) - 6, kind: 'velocity' },
    resultantName: 'resultant 10.3 N', angleName: `14.9${DEGREE}`, unitsPerNewton: 42, start: [200, 200], height: 260, arcRadius: 190,
  }),
  'resolving-forces-three-forces': () => diagram('three-forces', {
    title: 'Three forces on a particle',
    desc: 'A particle drawn as a dot. A force of 15 newtons points to the right. A force of 10 newtons points up and to the left, at 60 degrees above the leftward horizontal, which is marked with an arc. A force of 6 newtons points straight down.',
    forces: [['15 N', RIGHT, 1.4], ['10 N', 120, lengthOf(10, 15)], ['6 N', DOWN, lengthOf(6, 15)]],
    marks: [arc(LEFT, 120, '60')],
  }),
  'resolving-forces-q-two-angled': () => diagram('q-two-angled', {
    title: 'A force at an angle, and a horizontal force',
    desc: 'A particle drawn as a dot. A force of 14 newtons points up and to the right, at 25 degrees above the horizontal, which is marked with an arc. A force of 5 newtons points to the left.',
    forces: [['14 N', 25, 1.4], ['5 N', LEFT, lengthOf(5, 14)]],
    marks: [arc(RIGHT, 25, '25')],
  }),

  // Lesson 3: equilibrium
  'resolving-forces-sack': () => diagram('sack', {
    title: 'A sack pulled sideways on a string',
    desc: 'A particle of mass 8 kilograms drawn as a dot. A force labelled T points up and to the left along the string, at 25 degrees to the upward vertical, which is marked with an arc. A force labelled P points to the right and the weight labelled W points straight down.',
    bodyLabel: '8 kg',
    forces: [['T', 115, 1.4], ['P', RIGHT, lengthOf(36.6, 86.5)], ['W', DOWN, lengthOf(78.4, 86.5)]],
    marks: [arc(UP, 115, '25')],
  }),
  'resolving-forces-lamp-two-strings': () => diagram('lamp-two-strings', {
    title: 'A lamp hanging from two equal strings',
    desc: 'A particle of mass 4 kilograms drawn as a dot. Two forces point up and outwards along the strings, one labelled T to the right and one labelled S to the left, each at 35 degrees above the horizontal, marked with arcs. The weight labelled W points straight down.',
    bodyLabel: '4 kg',
    forces: [['T', 35, lengthOf(34.2, 39.2)], ['S', 145, lengthOf(34.2, 39.2)], ['W', DOWN, 1.4]],
    marks: [arc(RIGHT, 35, '35'), arc(LEFT, 145, '35')],
  }),
  'resolving-forces-lamp-unequal': () => diagram('lamp-unequal', {
    title: 'A lamp hanging from two strings at different angles',
    desc: 'A particle of mass 3 kilograms drawn as a dot. A force labelled T points up and to the left along one string, at 30 degrees above the horizontal. A force labelled S points up and to the right along the other string, at 50 degrees above the horizontal. Both angles are marked with arcs. The weight labelled W points straight down.',
    bodyLabel: '3 kg',
    forces: [['T', 150, lengthOf(19.2, 29.4)], ['S', 50, lengthOf(25.9, 29.4)], ['W', DOWN, 1.4]],
    marks: [arc(LEFT, 150, '30'), arc(RIGHT, 50, '50')],
  }),
  'resolving-forces-box-rope': () => diagram('box-rope', {
    title: 'A box pulled by a rope, at rest on rough ground',
    desc: 'A block of mass 8 kilograms on the ground. A force of 40 newtons points up and to the right, at 40 degrees above the horizontal, which is marked with an arc. The weight labelled W points straight down, the normal reaction labelled R points straight up and the friction, labelled friction, points to the left.',
    body: 'block',
    bodyLabel: '8 kg',
    ...FLOOR,
    forces: [['40 N', 40, 0.51], ['W', DOWN, 1], ['R', UP, 0.67, 'force', SQUARE], ['friction', LEFT, 0.5]],
    marks: [{ ...arc(RIGHT, 40, '40'), radius: 100 }],
  }),
  'resolving-forces-q-three-forces': () => diagram('q-three-forces', {
    title: 'Three forces holding a particle at rest',
    desc: 'A particle drawn as a dot. A force of 12 newtons points to the right. A force labelled P points up and to the left, at 30 degrees to the upward vertical, which is marked with an arc. A force labelled Q points straight down.',
    forces: [['12 N', RIGHT, 0.5], ['P', 120, 0, 'force', { unknown: true, labelSide: 'left' }], unknown('Q', DOWN)],
    marks: [{ ...arc(UP, 120, '30'), radius: 44, labelOffset: 24 }],
  }),
  'resolving-forces-q-traffic-light': () => diagram('q-traffic-light', {
    title: 'A traffic light held by two wires',
    desc: 'A particle of mass 9 kilograms drawn as a dot. A force labelled T points up and to the right along a sloping wire, at 50 degrees above the horizontal, which is marked with an arc. A force labelled S points to the left along a horizontal wire. The weight labelled W points straight down.',
    bodyLabel: '9 kg',
    forces: [unknown('T', 50), unknown('S', LEFT), ['W', DOWN, 0.7]],
    marks: [arc(RIGHT, 50, '50')],
  }),
  'resolving-forces-q-roller': () => diagram('q-roller', {
    title: 'A roller pushed at an angle and held at rest',
    desc: 'A particle drawn as a dot, with no ground drawn. A force of 80 newtons points down and to the right, at 30 degrees below the horizontal, which is marked with an arc. The weight labelled W points straight down, the normal reaction labelled R points straight up and the friction, labelled friction, points to the left.',
    forces: [['80 N', 330, 0.5], ['W', DOWN, 0.7], unknown('R', UP), unknown('friction', LEFT)],
    marks: [{ ...arc(RIGHT, 330, '30'), keepArc: true }],
  }),
  'resolving-forces-q-which-equation': () => diagram('q-which-equation', {
    title: 'Four forces holding a particle at rest',
    desc: 'A particle drawn as a dot. A force of 14 newtons points up and to the right, at 55 degrees above the horizontal, which is marked with an arc. A force labelled P points to the left, a force labelled T points straight up and the weight labelled W points straight down.',
    forces: [['14 N', 55, 1.2], unknown('P', LEFT), unknown('T', UP), ['W', DOWN, 1]],
    marks: [arc(RIGHT, 55, '55')],
  }),
  'resolving-forces-q-basket': () => diagram('q-basket', {
    title: 'A basket hanging from two strings',
    desc: 'A particle of mass 5 kilograms drawn as a dot. A force labelled T points up and to the left along one string, at 20 degrees above the horizontal. A force labelled S points up and to the right along the other string, at 45 degrees above the horizontal. Both angles are marked with arcs. The weight labelled W points straight down.',
    bodyLabel: '5 kg',
    forces: [unknown('T', 160), unknown('S', 45), ['W', DOWN, 0.7]],
    marks: [{ ...arc(LEFT, 160, '20'), labelAt: [268, 268, 'middle'], keepArc: true }, arc(RIGHT, 45, '45')],
  }),

  // Questions in the mixed review and the exam
  'resolving-forces-q-picture': () => diagram('q-picture', {
    title: 'A picture hanging from two strings',
    desc: 'A particle of mass 2.5 kilograms drawn as a dot. Two forces point up and outwards along the strings, one labelled T to the right and one labelled S to the left. Each string makes 50 degrees with the upward vertical, marked with arcs. The weight labelled W points straight down.',
    bodyLabel: '2.5 kg',
    forces: [unknown('T', 40), unknown('S', 140), ['W', DOWN, 1]],
    marks: [arc(UP, 40, '50'), arc(UP, 140, '50')],
  }),
  'resolving-forces-q-stage-light': () => diagram('q-stage-light', {
    title: 'A stage light hanging from two cables',
    desc: 'A particle of mass 10 kilograms drawn as a dot. A force labelled T points up and to the left along one cable, at 40 degrees above the horizontal. A force labelled S points up and to the right along the other cable, at 60 degrees above the horizontal. Both angles are marked with arcs. The weight labelled W points straight down.',
    bodyLabel: '10 kg',
    forces: [unknown('T', 140), unknown('S', 60), ['W', DOWN, 1]],
    marks: [arc(LEFT, 140, '40'), arc(RIGHT, 60, '60')],
  }),
  'resolving-forces-q-three-coplanar': () => diagram('q-three-coplanar', {
    title: 'Three forces on a particle',
    desc: 'A particle drawn as a dot. A force of 16 newtons points up and to the right, at 50 degrees above the horizontal, which is marked with an arc. A force of 9 newtons points to the left. A force of 6 newtons points straight down.',
    forces: [['16 N', 50, 1.4], ['9 N', LEFT, lengthOf(9, 16)], ['6 N', DOWN, lengthOf(6, 16)]],
    marks: [arc(RIGHT, 50, '50')],
  }),
  // Low findings: the first example of lesson 3, and the reverse question of Flip it
  'resolving-forces-first-equilibrium': () => diagram('first-equilibrium', {
    title: 'A particle at rest under three forces, with the horizontal part of one of them',
    desc: `A particle drawn as a dot. Solid arrows: 5 N to the right, W straight down, and A up and to the left at 60 degrees above the leftward horizontal, which is marked with an arc. A dashed arrow labelled A cos 60 degrees points to the left and is as long as the 5 N arrow. It is a part of A, not another force.`,
    forces: [['5 N', RIGHT, 0.7], ['W', DOWN, 1.212], ['A', 120, 1.4], dashed(`A cos 60${DEGREE}`, LEFT, 0.7)],
    marks: [arc(120, LEFT, '60')],
  }),
  'resolving-forces-angle-from-part': () => diagram('angle-from-part', {
    title: 'A 40 N force whose horizontal component is 30 N',
    desc: `A particle drawn as a dot. A solid arrow labelled 40 N points up and to the right, at an angle ${THETA} above the horizontal, which is marked with an arc. A dashed arrow labelled 30 N points to the right and a dashed arrow labelled with a question mark points straight up. The dashed arrows are the parts of the solid arrow.`,
    forces: withComponents('40 N', degrees(Math.acos(30 / 40)), 1.4, '30 N', '?'),
    marks: [{ from: RIGHT, to: degrees(Math.acos(30 / 40)), label: THETA }],
  }),
};

// Two more worked-example figures: a force written with i and j, and three forces that close into a triangle.
FIGURES['resolving-forces-ij-forces'] = () => diagram('ij-forces', {
  title: 'A force at an angle and a force written with i and j',
  desc: 'A particle drawn as a dot. A force of 12 newtons points up and to the left, at 30 degrees above the leftward horizontal, which is marked with an arc. A second force, labelled 7i minus 2j, points to the right and slightly down.',
  forces: [['12 N', 150, 1.4], [`7i ${String.fromCharCode(8722)} 2j`, 360 - degrees(Math.atan(2 / 7)), lengthOf(Math.hypot(7, 2), 12)]],
  marks: [arc(LEFT, 150, '30')],
});
FIGURES['resolving-forces-right-angled-three'] = () => diagram('right-angled-three', {
  title: 'Three forces in equilibrium',
  desc: 'A particle drawn as a dot. A force of 9 newtons points to the right and a force of 12 newtons points straight up. A force of 15 newtons points down and to the left, at 53.1 degrees below the leftward horizontal, which is marked with an arc.',
  forces: [['9 N', RIGHT, lengthOf(9, 15)], ['12 N', UP, lengthOf(12, 15)], ['15 N', 180 + degrees(Math.atan(12 / 9)), 1.4]],
  marks: [{ from: LEFT, to: 180 + degrees(Math.atan(12 / 9)), label: `53.1${DEGREE}` }],
});
FIGURES['resolving-forces-head-to-tail'] = () => movedIntoTriangle('head-to-tail', {
  title: 'Three balanced forces, on a particle and then drawn head to tail',
  desc: 'Two pictures side by side. On the left a particle has three forces on it: P to the right, Q up and to the left, and S down and to the left. On the right the same three arrows, with the same lengths and directions, are drawn head to tail: Q starts where P ends, S starts where Q ends, and S ends where P starts. They make a closed triangle.',
});
FIGURES['resolving-forces-no-triangle'] = () => noTriangle('no-triangle', {
  title: 'Forces of 3 N, 4 N and 9 N, which cannot make a triangle',
  desc: 'A long arrow of 9 newtons points right along the bottom. The 3 newton arrow starts at its head and leans back over it. The 4 newton arrow leans in from above and ends at its tail. The 3 newton and 4 newton arrows are too short to meet. A dashed line between them is labelled gap.',
});
FIGURES['resolving-forces-closing-side'] = () => rightAngledTriangle('closing-side', {
  title: 'The 9 N, 12 N and 15 N forces drawn head to tail',
  desc: 'An arrow of 9 newtons points right. An arrow of 12 newtons starts at its head and points straight up. An arrow of 15 newtons starts at the head of the 12 newton arrow and points down and to the left, back to where the 9 newton arrow starts, so the triangle is closed. The right angle between the 9 newton and 12 newton arrows is marked, and so is the angle of 53.1 degrees between the 9 newton arrow and the 15 newton arrow.',
});
