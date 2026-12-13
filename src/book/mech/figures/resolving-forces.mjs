// Figures for the Resolving forces topic page (src/pages/courses/a-level-mechanics/resolving-forces.html).
// Every figure is a force diagram drawn by forceDiagram() in src/book/mech/figure-lib.mjs. Directions are in degrees
// anticlockwise from the right: 0 right, 90 up, 180 left, 270 down.
//  - Component arrows are DASHED ('velocity' kind), start on the body, and are drawn to scale: a component's length is the
//    whole force's length times its cosine or sine (componentLengths below does the sum, so the picture cannot disagree).
//  - An angle between a force and a horizontal or vertical line is marked with an arc and its size (marks).
//  - A question's unknown force is drawn at one neutral length (unknown: true), so its size is not shown.
//  - Worked-example figures draw each force to scale (lengthOf); question figures never show an answer.
import { forceDiagram } from '../figure-lib.mjs';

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
    desc: 'A particle drawn as a dot. A force of 50 newtons points up and to the right, at 60 degrees above the horizontal, which is marked with an arc.',
    forces: [['50 N', 60]],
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

  // Lesson 2: the resultant of forces
  'resolving-forces-three-forces': () => diagram('three-forces', {
    title: 'Three forces on a particle',
    desc: 'A particle drawn as a dot. A force of 15 newtons points to the right. A force of 10 newtons points up and to the left, at 60 degrees above the leftward horizontal, which is marked with an arc. A force of 6 newtons points straight down.',
    forces: [['15 N', RIGHT, 1.4], ['10 N', 120, lengthOf(10, 15)], ['6 N', DOWN, lengthOf(6, 15)]],
    marks: [arc(LEFT, 120, '60')],
  }),
  'resolving-forces-q-two-angled': () => diagram('q-two-angled', {
    title: 'A force at an angle, and a horizontal force',
    desc: 'A particle drawn as a dot. A force of 10 newtons points up and to the right, at 30 degrees above the horizontal, which is marked with an arc. A force of 6 newtons points to the left.',
    forces: [['10 N', 30, 1.4], ['6 N', LEFT, lengthOf(6, 10)]],
    marks: [arc(RIGHT, 30, '30')],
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
    desc: 'A block of mass 8 kilograms on the ground. A force of 50 newtons points up and to the right, at 30 degrees above the horizontal, which is marked with an arc. The weight labelled W points straight down, the normal reaction labelled R points straight up and the friction labelled F points to the left.',
    body: 'block',
    bodyLabel: '8 kg',
    ...FLOOR,
    forces: [['50 N', 30, lengthOf(50, 78.4)], ['W', DOWN, 1.4], ['R', UP, lengthOf(53.4, 78.4), 'force', SQUARE], ['F', LEFT, lengthOf(43.3, 78.4)]],
    marks: [arc(RIGHT, 30, '30')],
  }),
  'resolving-forces-q-three-forces': () => diagram('q-three-forces', {
    title: 'Three forces holding a particle at rest',
    desc: 'A particle drawn as a dot. A force of 12 newtons points to the right. A force labelled P points up and to the left, at 60 degrees above the leftward horizontal, which is marked with an arc. A force labelled Q points straight down.',
    forces: [['12 N', RIGHT, 1], unknown('P', 120), unknown('Q', DOWN)],
    marks: [arc(LEFT, 120, '60')],
  }),
  'resolving-forces-q-traffic-light': () => diagram('q-traffic-light', {
    title: 'A traffic light held by two wires',
    desc: 'A particle of mass 6 kilograms drawn as a dot. A force labelled T points up and to the right along a sloping wire, at 50 degrees above the horizontal, which is marked with an arc. A force labelled S points to the left along a horizontal wire. The weight labelled W points straight down.',
    bodyLabel: '6 kg',
    forces: [unknown('T', 50), unknown('S', LEFT), ['W', DOWN, 1]],
    marks: [arc(RIGHT, 50, '50')],
  }),
  'resolving-forces-q-roller': () => diagram('q-roller', {
    title: 'A roller pushed at an angle and held at rest',
    desc: 'A block of mass 25 kilograms on the ground. A force of 80 newtons points down and to the right, at 30 degrees below the horizontal, which is marked with an arc. The weight labelled W points straight down, the normal reaction labelled R points straight up and the friction labelled F points to the left.',
    body: 'block',
    bodyLabel: '25 kg',
    ...FLOOR,
    forces: [['80 N', 330, 1], ['W', DOWN, 1], ['R', UP, 0, 'force', { unknown: true, ...SQUARE }], unknown('F', LEFT)],
    marks: [arc(RIGHT, 330, '30')],
  }),
  'resolving-forces-q-which-equation': () => diagram('q-which-equation', {
    title: 'Four forces holding a particle at rest',
    desc: 'A particle drawn as a dot. A force of 10 newtons points up and to the right, at 40 degrees above the horizontal, which is marked with an arc. A force labelled Q points to the left, a force labelled S points straight up and the weight labelled W points straight down.',
    forces: [['10 N', 40, 1.2], unknown('Q', LEFT), unknown('S', UP), ['W', DOWN, 1]],
    marks: [arc(RIGHT, 40, '40')],
  }),
  'resolving-forces-q-basket': () => diagram('q-basket', {
    title: 'A basket hanging from two strings',
    desc: 'A particle of mass 4 kilograms drawn as a dot. A force labelled T points up and to the left along one string, at 20 degrees above the horizontal. A force labelled S points up and to the right along the other string, at 45 degrees above the horizontal. Both angles are marked with arcs. The weight labelled W points straight down.',
    bodyLabel: '4 kg',
    forces: [unknown('T', 160), unknown('S', 45), ['W', DOWN, 1]],
    marks: [arc(LEFT, 160, '20'), arc(RIGHT, 45, '45')],
  }),

  // Questions in the mixed review and the exam
  'resolving-forces-q-picture': () => diagram('q-picture', {
    title: 'A picture hanging from two strings',
    desc: 'A particle of mass 2.5 kilograms drawn as a dot. Two forces point up and outwards along the strings, one labelled T to the right and one labelled S to the left. Each string makes 60 degrees with the upward vertical, marked with arcs. The weight labelled W points straight down.',
    bodyLabel: '2.5 kg',
    forces: [unknown('T', 30), unknown('S', 150), ['W', DOWN, 1]],
    marks: [arc(UP, 30, '60'), arc(UP, 150, '60')],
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
    desc: 'A particle drawn as a dot. A force of 16 newtons points up and to the right, at 50 degrees above the horizontal, which is marked with an arc. A force of 9 newtons points to the left. A force of 5 newtons points straight down.',
    forces: [['16 N', 50, 1.4], ['9 N', LEFT, lengthOf(9, 16)], ['5 N', DOWN, 0.5]],
    marks: [arc(RIGHT, 50, '50')],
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
