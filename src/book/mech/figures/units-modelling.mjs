// Figures for the Units and modelling topic page (src/pages/courses/a-level-mechanics/units-modelling.html).
// Each is drawn by src/book/mech/figure-lib.mjs from its data, so a picture cannot disagree with the page. A figure on a
// question gives only values the question gives, with the unknown shown as a letter or a question mark.
import { forceDiagram, inclinedPlane, pulleySystem, beam } from '../figure-lib.mjs';

export const FIGURES = {
  // ---- lesson 4: the weight of a block at rest on a table (the worked example gives the mass; the forces are letters) ----
  'units-modelling-block-on-table': () => forceDiagram({
    body: 'block',
    bodyLabel: '5 kg',
    surface: 'below',
    forces: [{ label: 'W', angle: 270 }, { label: 'R', angle: 90, rightAngle: true }],
    id: 'units-modelling-block-on-table',
    title: 'A 5 kilogram block at rest on a table, with its weight and the table\u2019s push on it',
    desc: 'A rectangle labelled 5 kg resting on a hatched table surface. An arrow labelled W points straight down from the block, and an arrow labelled R points straight up from the block, with a small square marking the right angle between R and the table.',
  }),

  // ---- lesson 5: a thrown ball, modelled as a particle with only its weight acting ----
  'units-modelling-ball-in-flight': () => forceDiagram({
    body: 'particle',
    bodyLabel: 'ball',
    forces: [{ label: 'W', angle: 270 }, { label: 'v', angle: 50, kind: 'velocity', length: 1.1 }],
    id: 'units-modelling-ball-in-flight',
    title: 'A ball in flight, drawn as a dot with only its weight acting',
    desc: 'A filled dot labelled ball. A solid arrow labelled W points straight down from the dot. A dashed arrow labelled v points up and to the right from the dot, to show the way the ball is moving. There is no other force arrow.',
  }),

  // ---- lesson 5: two particles on a light inextensible string over a smooth pulley ----
  'units-modelling-light-string': () => pulleySystem({
    variant: 'hanging',
    left: { label: 'A', forces: [{ label: 'T', direction: 'up', value: 7 }, { label: 'W_A', direction: 'down', value: 5 }], acceleration: { label: 'a', direction: 'up' } },
    right: { label: 'B', forces: [{ label: 'T', direction: 'up', value: 7 }, { label: 'W_B', direction: 'down', value: 9 }], acceleration: { label: 'a', direction: 'down' } },
    leftDrop: 0.3,
    rightDrop: 0.7,
    proportional: true,
    id: 'units-modelling-light-string',
    title: 'Two particles joined by a light inextensible string over a smooth pulley',
    desc: 'A pulley fixed to a support, with a string over it. Particle A hangs on the left and particle B on the right. Each particle has an arrow labelled T pointing up along the string and an arrow pointing down, labelled W with a small A or B, for that particle\u2019s own weight. The arrows are drawn in proportion to the forces: T is longer than W_A and shorter than W_B. A dotted arrow with a double head, labelled a, shows the acceleration of each: A\u2019s points up and B\u2019s points down.',
  }),

  // ---- lesson 5: the same slope, smooth and then rough ----
  'units-modelling-smooth-slope': () => inclinedPlane({
    angle: 30,
    forces: [{ label: 'W', angle: 270 }, { label: 'R', angle: 90, frame: 'slope', rightAngle: true }],
    id: 'units-modelling-smooth-slope',
    title: 'A block on a smooth slope at 30 degrees',
    desc: 'A slope at 30 degrees to the ground with a block on it. An arrow labelled W points straight down from the block and an arrow labelled R points away from the slope at a right angle to it. There is no arrow along the slope.',
  }),
  'units-modelling-rough-slope': () => inclinedPlane({
    angle: 30,
    forces: [{ label: 'W', angle: 270 }, { label: 'R', angle: 90, frame: 'slope', rightAngle: true }, { label: 'F', angle: 0, frame: 'slope', length: 0.8 }],
    id: 'units-modelling-rough-slope',
    title: 'A block on a rough slope at 30 degrees',
    desc: 'The same slope at 30 degrees with the same block. An arrow labelled W points straight down and an arrow labelled R points away from the slope at a right angle. A third arrow labelled F points up the slope, along its surface.',
  }),

  // ---- lesson 5: a uniform beam, whose weight is drawn at its middle ----
  'units-modelling-uniform-beam': () => beam({
    length: 4,
    supports: [{ at: 0.5, kind: 'reaction', label: 'R' }, { at: 3.5, kind: 'reaction', label: 'S' }],
    loads: [{ at: 2, label: 'W', direction: 'down' }],
    distances: [{ from: 0, to: 2, label: '2 m' }, { from: 2, to: 4, label: '2 m' }],
    id: 'units-modelling-uniform-beam',
    title: 'A uniform beam 4 metres long, held up at two points',
    desc: 'A horizontal bar 4 metres long. Two upward arrows, labelled R and S, hold it up near its ends. One downward arrow labelled W is drawn at the middle of the bar. Two dimension lines show that the middle is 2 metres from each end.',
  }),

  // ---- a question: what can be said about the tension on the other side of a light string over a smooth pulley ----
  'units-modelling-question-string': () => pulleySystem({
    variant: 'hanging',
    left: { label: 'E', forces: [{ label: '30 N', direction: 'up' }] },
    right: { label: 'K', forces: [] },
    leftDrop: 0.4,
    rightDrop: 0.6,
    id: 'units-modelling-question-string',
    title: 'Two particles on a string over a pulley, with the pull on one side marked 30 newtons and on the other not marked',
    desc: 'A pulley fixed to a support with a string over it. Particle E hangs on the left with an upward arrow labelled 30 N. Particle K hangs on the right with no arrow drawn, because the pull on it is the thing to find.',
  }),

  // ---- a question: the forces on a box pushed along a table, modelled as a particle ----
  'units-modelling-question-table': () => forceDiagram({
    body: 'particle',
    bodyLabel: 'box',
    forces: [{ label: 'W', angle: 270 }, { label: 'R', angle: 90 }, { label: 'P', angle: 0 }, { label: '?', angle: 180, length: 0.8 }],
    id: 'units-modelling-question-table',
    title: 'A box drawn as a dot on a table, with an arrow marked with a question mark pointing the way opposite to its push',
    desc: 'A filled dot labelled box. Arrows labelled W and R point down and up. An arrow labelled P points to the right. A shorter arrow labelled with a question mark points to the left.',
  }),
};
