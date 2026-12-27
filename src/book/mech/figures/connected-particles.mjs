// Figures for the Connected particles and pulleys topic page
// (src/pages/courses/a-level-mechanics/connected-particles.html).
//
// Every figure is drawn by src/book/mech/figure-lib.mjs. Rules the page keeps (docs/alevel-mechanics-plan.md, section 8):
//  - a force is an arrow that starts on the body; the acceleration is a dotted arrow with its own label, drawn beside
//    the body, never mistaken for a force;
//  - a FORCE WHOSE SIZE IS THE THING TO FIND (a tension T) is marked `unknown: true`, so the library draws it at one
//    neutral length whatever its size, and a figure on a worked example or a question never shows the answer;
//  - forces whose sizes are given are drawn in proportion to each other where they act on one line (a pulley figure
//    draws each weight from its `value`, so a heavier particle has a longer weight arrow);
//  - two forces that point the same way on one body (the weight and the tension both pull a lifted particle down) are
//    spread side by side with `spreadParallel`, so both can be seen and labelled.
// Directions are in degrees anticlockwise from the right: 0 right, 90 up, 180 left, 270 down.
import { forceDiagram, pulleySystem } from '../figure-lib.mjs';
import { bodyLine } from '../body-line.mjs';
import { hangingChain, motionPath, tableDrop } from '../pulley-stages.mjs';

const RIGHT = 0;
const UP = 90;
const LEFT = 180;
const DOWN = 270;

/** A force on a body: given with its label and direction, drawn to `length` when its size is known and compared. */
const force = (label, angle, length) => ({ label, angle, ...(length ? { length } : {}) });
/** A force whose size is unknown: the library draws it at its neutral length. */
const unknown = (label, angle) => ({ label, angle, unknown: true });
/** The acceleration, a dotted arrow with a double head beside the body. */
const acceleration = (angle) => ({ label: 'a', angle, kind: 'acceleration' });

/** One force diagram of a single particle, with its id, title and description. */
const diagram = (id, { title, desc, forces, bodyLabel, spread = true }) => forceDiagram({
  id: `connected-particles-${id}`,
  title,
  desc,
  body: 'block',
  bodyLabel,
  spreadParallel: spread,
  forces,
});

// A whole arrangement in a line, before its bodies are separated: only the forces along the line are drawn. A length is in
// drawing units; a longer arrow is a bigger force, and a tension or an unknown driving force is drawn at a neutral length.
const inLine = (id, options) => bodyLine({ id: `connected-particles-${id}`, acceleration: 'a', ...options });
const pull = (label, length = 100) => ({ label, direction: 'right', length });
const drag = (label) => ({ label, direction: 'left', length: 40 }); // every resistance on this page is smaller than the tension that beats it

export const FIGURES = {
  // ---- lesson 1: particles on a line, joined by a string ----
  'connected-particles-table-a': () => diagram('table-a', {
    title: 'The forces on particle A, pulled along a smooth table',
    desc: 'A block labelled A, 6 kg. A force of 30 newtons points to the right from the block. An arrow labelled T points to the left from the block, along the string to B. A weight arrow W points down and a normal reaction R points up. A dotted arrow labelled a points to the right.',
    bodyLabel: 'A, 6 kg',
    forces: [force('30 N', RIGHT), unknown('T', LEFT), force('W', DOWN), force('R', UP), acceleration(RIGHT)],
  }),
  'connected-particles-table-b': () => diagram('table-b', {
    title: 'The forces on particle B, pulled along by the string',
    desc: 'A block labelled B, 4 kg. An arrow labelled T points to the right from the block, along the string to A. A weight arrow W points down and a normal reaction R points up. A dotted arrow labelled a points to the right.',
    bodyLabel: 'B, 4 kg',
    forces: [unknown('T', RIGHT), force('W', DOWN), force('R', UP), acceleration(RIGHT)],
  }),
  'connected-particles-lorry': () => diagram('lorry', {
    title: 'The forces on a lorry that pulls a trailer',
    desc: 'A block labelled lorry, 800 kg. A driving force of 2400 newtons points to the right from the block. An arrow labelled T points to the left from the block, along the tow-bar. A weight arrow W points down and a normal reaction R points up. A dotted arrow labelled a points to the right.',
    bodyLabel: 'lorry, 800 kg',
    forces: [force('2400 N', RIGHT), unknown('T', LEFT), force('W', DOWN), force('R', UP), acceleration(RIGHT)],
  }),
  'connected-particles-trailer': () => diagram('trailer', {
    title: 'The forces on the trailer',
    desc: 'A block labelled trailer, 400 kg. An arrow labelled T points to the right from the block, along the tow-bar. A resistance of 240 newtons points to the left. A weight arrow W points down and a normal reaction R points up. A dotted arrow labelled a points to the right.',
    bodyLabel: 'trailer, 400 kg',
    forces: [unknown('T', RIGHT), force('240 N', LEFT, 0.5), force('W', DOWN), force('R', UP), acceleration(RIGHT)],
  }),
  'connected-particles-q-dinghy': () => diagram('q-dinghy', {
    title: 'The forces on a dinghy towed by a speedboat',
    desc: 'A block labelled dinghy, 300 kg. An arrow labelled T points to the right from the block, along the tow-rope. A water resistance of 140 newtons points to the left. A weight arrow W points down and a normal reaction R points up. A dotted arrow labelled a points to the right.',
    bodyLabel: 'dinghy, 300 kg',
    forces: [unknown('T', RIGHT), force('140 N', LEFT, 0.5), force('W', DOWN), force('R', UP), acceleration(RIGHT)],
  }),

  // ---- lesson 2: one particle hanging below another ----
  'connected-particles-lift-chain': () => hangingChain({
    upper: 'A, 8 kg', lower: 'B, 2 kg', pull: '120 N', moves: 'up', lengths: { pull: 104, weightA: 70, weightB: 40, tension: 62 },
    id: 'connected-particles-lift-chain',
    title: 'Block A on the cable, with block B hanging below it',
    desc: 'A vertical line of four things: a cable at the top, block A of 8 kilograms, a string, and block B of 2 kilograms below it. An arrow labelled 120 N points up from A along the cable. The string pulls each block towards the other: an arrow labelled T points down from A, and an equal arrow labelled T points up from B. A weight arrow W_A points down from A and a weight arrow W_B points down from B. A dotted arrow labelled a points up.',
  }),
  'connected-particles-lift-a': () => diagram('lift-a', {
    title: 'The forces on particle A, lifted by a cable with B hanging below it',
    desc: 'A block labelled A, 8 kg. A force of 120 newtons points up from the block, the pull of the cable. Two arrows point down from the block, side by side: a weight arrow W and an arrow labelled T, the pull of the string to B. A dotted arrow labelled a points up.',
    bodyLabel: 'A, 8 kg',
    spread: true,
    forces: [force('120 N', UP, 1.2), force('W', DOWN, 0.8), unknown('T', DOWN), acceleration(UP)],
  }),
  'connected-particles-lift-b': () => diagram('lift-b', {
    title: 'The forces on particle B, hanging below A',
    desc: 'A block labelled B, 2 kg. An arrow labelled T points up from the block, along the string to A. A weight arrow W points down. A dotted arrow labelled a points up.',
    bodyLabel: 'B, 2 kg',
    forces: [unknown('T', UP), force('W', DOWN, 0.55), acceleration(UP)],
  }),
  'connected-particles-lower-chain': () => hangingChain({
    upper: 'A, 30 kg', lower: 'B, 20 kg', pull: '400 N', moves: 'down', lengths: { pull: 120, weightA: 88, weightB: 59, tension: 46 },
    id: 'connected-particles-lower-chain',
    title: 'Block A on the cable, with block B hanging below it, going down',
    desc: 'A vertical line of four things: a cable at the top, block A of 30 kilograms, a string, and block B of 20 kilograms below it. An arrow labelled 400 N points up from A along the cable. The string pulls each block towards the other: an arrow labelled T points down from A, and an equal arrow labelled T points up from B. A weight arrow W_A points down from A and a weight arrow W_B points down from B. A dotted arrow labelled a points down.',
  }),
  'connected-particles-lower-a': () => diagram('lower-a', {
    title: 'The forces on particle A, lowered by a cable with B hanging below it',
    desc: 'A block labelled A, 30 kg. A force of 400 newtons points up from the block, the pull of the cable. Two arrows point down from the block, side by side: a weight arrow W and an arrow labelled T, the pull of the string to B. A dotted arrow labelled a points down.',
    bodyLabel: 'A, 30 kg',
    spread: true,
    forces: [force('400 N', UP, 1.2), force('W', DOWN, 0.88), unknown('T', DOWN), acceleration(DOWN)],
  }),
  'connected-particles-lower-b': () => diagram('lower-b', {
    title: 'The forces on particle B, hanging below A as they go down',
    desc: 'A block labelled B, 20 kg. An arrow labelled T points up from the block, along the string to A. A weight arrow W points down. A dotted arrow labelled a points down.',
    bodyLabel: 'B, 20 kg',
    forces: [unknown('T', UP), force('W', DOWN), acceleration(DOWN)],
  }),
  'connected-particles-q-pot': () => diagram('q-pot', {
    title: 'The forces on a bucket pulled up by a rope, with a pot hanging below it',
    desc: 'A block labelled bucket, 4 kg. A force of 55 newtons points up from the block, the pull of the rope. Two arrows point down from the block, side by side: a weight arrow W and an arrow labelled T, the pull of the string to the pot. A dotted arrow labelled a points up.',
    bodyLabel: 'bucket, 4 kg',
    spread: true,
    forces: [force('55 N', UP, 1.2), force('W', DOWN, 0.86), unknown('T', DOWN), acceleration(UP)],
  }),

  // ---- lesson 3: both particles hang over a smooth pulley ----
  'connected-particles-pulley-hanging': () => pulleySystem({
    variant: 'hanging',
    left: { label: '3 kg', forces: [{ label: 'W_A', direction: 'down', length: 0.7 }, { label: 'T', direction: 'up', unknown: true }], acceleration: { label: 'a', direction: 'up' } },
    right: { label: '4 kg', forces: [{ label: 'W_B', direction: 'down', length: 0.93 }, { label: 'T', direction: 'up', unknown: true }], acceleration: { label: 'a', direction: 'down' } },
    leftDrop: 0.7,
    rightDrop: 0.3,
    id: 'connected-particles-pulley-hanging',
    title: 'Two particles hanging over a smooth pulley, the 4 kilogram particle going down',
    desc: 'A pulley fixed to a support, with a string over it. A 3 kilogram particle hangs on the left and a 4 kilogram particle on the right. Each has a weight arrow, W_A and W_B, pointing down, longer for the 4 kilogram particle, and an arrow labelled T pointing up along the string. A dotted arrow labelled a shows the left particle moving up and the right particle moving down.',
  }),
  'connected-particles-pulley-hanging-second': () => pulleySystem({
    variant: 'hanging',
    proportional: true,
    left: { label: '5 kg', forces: [{ label: 'W_A', direction: 'down', value: 49 }, { label: 'T', direction: 'up', unknown: true }], acceleration: { label: 'a', direction: 'up' } },
    right: { label: '9 kg', forces: [{ label: 'W_B', direction: 'down', value: 88.2 }, { label: 'T', direction: 'up', unknown: true }], acceleration: { label: 'a', direction: 'down' } },
    leftDrop: 0.5,
    rightDrop: 0.5,
    id: 'connected-particles-pulley-hanging-second',
    title: 'Two particles hanging over a smooth pulley',
    desc: 'A pulley fixed to a support, with a string over it. A 5 kilogram particle hangs on the left and a 9 kilogram particle on the right. Each has a weight arrow, W_A and W_B, pointing down, longer for the 9 kilogram particle, and an arrow labelled T pointing up along the string. A dotted arrow labelled a shows the left particle moving up and the right particle moving down.',
  }),
  'connected-particles-q-pulley-hanging': () => pulleySystem({
    variant: 'hanging',
    proportional: true,
    left: { label: '23 kg', forces: [{ label: 'W_A', direction: 'down', value: 225.4 }, { label: 'T', direction: 'up', unknown: true }] },
    right: { label: '17 kg', forces: [{ label: 'W_B', direction: 'down', value: 166.6 }, { label: 'T', direction: 'up', unknown: true }] },
    leftDrop: 0.5,
    rightDrop: 0.5,
    id: 'connected-particles-q-pulley-hanging',
    title: 'A 23 kilogram and a 17 kilogram particle hanging over a smooth pulley',
    desc: 'A pulley fixed to a support, with a string over it. A 23 kilogram particle hangs on the left and a 17 kilogram particle on the right. Each has a weight arrow, W_A and W_B, pointing down, longer for the 23 kilogram particle, and an arrow labelled T pointing up along the string.',
  }),

  // ---- lesson 4: one particle on a smooth table, one hanging ----
  'connected-particles-pulley-table': () => pulleySystem({
    variant: 'table',
    onTable: { label: 'A, 4 kg', forces: [{ label: 'W_A', direction: 'down', length: 0.6 }, { label: 'R', direction: 'up', length: 0.6 }, { label: 'T', direction: 'right', unknown: true }], acceleration: { label: 'a', direction: 'right' } },
    hanging: { label: 'B, 3 kg', forces: [{ label: 'W_B', direction: 'down', length: 1.0 }, { label: 'T', direction: 'up', unknown: true }], acceleration: { label: 'a', direction: 'down' } },
    id: 'connected-particles-pulley-table',
    title: 'A 4 kilogram particle on a smooth table joined to a 3 kilogram particle hanging over the edge',
    desc: 'A table with a pulley at its edge and a string over the pulley. Particle A, 4 kilograms, rests on the table with a weight arrow W_A down and a normal reaction R up, drawn equal because they cancel, and an arrow labelled T to the right along the string. Particle B, 3 kilograms, hangs over the edge with a weight arrow W_B down, longer than the arrows labelled T, and an arrow labelled T up. Arrows labelled a show A moving to the right and B moving down.',
  }),
  'connected-particles-pulley-table-second': () => tableDrop({
    a: 'A, 6 kg', b: 'B, 8 kg', height: '0.7 m', showForces: true,
    id: 'connected-particles-pulley-table-second',
    title: 'A 6 kilogram particle on a smooth table joined to an 8 kilogram particle hanging 0.7 metres above the floor',
    desc: 'A table standing on the floor, with a pulley at its edge and a string over the pulley. Particle A, 6 kilograms, rests on the table with a weight arrow W_A down and a normal reaction R up, drawn equal because they cancel, and an arrow labelled T to the right along the string. Particle B, 8 kilograms, hangs over the edge with a weight arrow W_B down, longer than the arrows labelled T, and an arrow labelled T up. A dimension line shows that B is 0.7 metres above the floor. Dotted arrows labelled a show A moving to the right and B moving down.',
  }),
  'connected-particles-table-landed': () => tableDrop({
    a: 'A, 6 kg', b: 'B, 8 kg', stage: 'landed',
    id: 'connected-particles-table-landed',
    title: 'The same two particles after B has reached the floor, with the string slack',
    desc: 'The same table and pulley. Particle B now stands on the floor. Particle A has moved along the table towards the pulley, and the string between the pulley and B hangs in loose curves. A has a weight arrow W_A down and an equal normal reaction R up, and no other force: there is no arrow labelled T. A dashed arrow labelled v shows A still moving to the right.',
  }),
  'connected-particles-q-pulley-table': () => pulleySystem({
    variant: 'table',
    onTable: { label: 'A, 9 kg', forces: [{ label: 'W_A', direction: 'down', length: 0.6 }, { label: 'R', direction: 'up', length: 0.6 }, { label: 'T', direction: 'right', unknown: true }], acceleration: { label: 'a', direction: 'right' } },
    hanging: { label: 'B, 5 kg', forces: [{ label: 'W_B', direction: 'down', length: 1.0 }, { label: 'T', direction: 'up', unknown: true }], acceleration: { label: 'a', direction: 'down' } },
    id: 'connected-particles-q-pulley-table',
    title: 'A 9 kilogram particle on a smooth table joined to a 5 kilogram particle hanging over the edge',
    desc: 'A table with a pulley at its edge and a string over the pulley. Particle A, 9 kilograms, rests on the table with a weight arrow W_A down and a normal reaction R up, drawn equal because they cancel, and an arrow labelled T to the right along the string. Particle B, 5 kilograms, hangs over the edge with a weight arrow W_B down, longer than the arrows labelled T, and an arrow labelled T up. Arrows labelled a show A moving to the right and B moving down.',
  }),
  'connected-particles-q-pulley-equations': () => pulleySystem({
    variant: 'table',
    onTable: { label: 'A, 5 kg', forces: [{ label: 'W_A', direction: 'down', length: 0.6 }, { label: 'R', direction: 'up', length: 0.6 }, { label: 'T', direction: 'right', unknown: true }], acceleration: { label: 'a', direction: 'right' } },
    hanging: { label: 'B, 6 kg', forces: [{ label: 'W_B', direction: 'down', length: 1.0 }, { label: 'T', direction: 'up', unknown: true }], acceleration: { label: 'a', direction: 'down' } },
    id: 'connected-particles-q-pulley-equations',
    title: 'A 5 kilogram particle on a smooth table joined to a 6 kilogram particle hanging over the edge',
    desc: 'A table with a pulley at its edge and a string over the pulley. Particle A, 5 kilograms, rests on the table with a weight arrow W_A down and a normal reaction R up, drawn equal because they cancel, and an arrow labelled T to the right along the string. Particle B, 6 kilograms, hangs over the edge with a weight arrow W_B down, longer than the arrows labelled T, and an arrow labelled T up. Arrows labelled a show A moving to the right and B moving down.',
  }),

  // ---- lesson 5: the whole system ----
  'connected-particles-sledges': () => diagram('sledges', {
    title: 'Three sledges treated as one particle',
    desc: 'One block labelled 24 kg, standing for the three sledges together. A force of 72 newtons points to the right from the block. A weight arrow W points down and a normal reaction R points up. A dotted arrow labelled a points to the right. No tension arrows are drawn, because the ropes between the sledges are inside the system.',
    bodyLabel: '24 kg',
    forces: [force('72 N', RIGHT), force('W', DOWN), force('R', UP), acceleration(RIGHT)],
  }),
  'connected-particles-sledge-last': () => diagram('sledge-last', {
    title: 'The forces on the last sledge on its own',
    desc: 'A block labelled 4 kg. An arrow labelled Y points to the right from the block, along the rope to the sledge in front. A weight arrow W points down and a normal reaction R points up. A dotted arrow labelled a points to the right.',
    bodyLabel: '4 kg',
    forces: [unknown('Y', RIGHT), force('W', DOWN), force('R', UP), acceleration(RIGHT)],
  }),
  'connected-particles-sledges-behind': () => diagram('sledges-behind', {
    title: 'The two sledges behind the first one, treated as one particle',
    desc: 'One block labelled 8 + 4 kg, the 8 kg and 4 kg sledges together. An arrow labelled X points to the right from the block, along the rope to the first sledge. A weight arrow W points down and a normal reaction R points up. A dotted arrow labelled a points to the right. The rope between these two sledges is inside the system, so it is not drawn.',
    bodyLabel: '8 + 4 kg',
    forces: [unknown('X', RIGHT), force('W', DOWN), force('R', UP), acceleration(RIGHT)],
  }),
  'connected-particles-string-path': () => motionPath({
    a: 'A, 4 kg', b: 'B, 1 kg', weight: '9.8 N',
    id: 'connected-particles-string-path',
    title: 'The direction of motion, along the string and round the pulley',
    desc: 'A table with a pulley at its edge. Particle A, 4 kilograms, rests on the table and a string runs from it over the pulley to particle B, 1 kilogram, which hangs beside the table. A dashed line labelled direction of motion runs beside the string: to the right from A, round the pulley, and then down to an arrowhead beside B. The weight of B, an arrow labelled 9.8 N, points down, the same way as the dashed line at B.',
  }),
  'connected-particles-string-straight': () => inLine('string-straight', {
    title: 'The same two particles with the string drawn as one straight line',
    desc: 'Two blocks joined by a string along one straight line, with no ground. A, 4 kilograms, is behind on the left and B, 1 kilogram, is in front on the right. An arrow labelled 9.8 N, the weight of B, starts on B and points forwards, to the right. The string pulls each towards the other with equal arrows labelled T, and a bracket marks the pair as internal. A dotted arrow labelled a points forwards.',
    ground: false,
    bodies: [{ name: 'A', mass: '4 kg' }, { name: 'B', mass: '1 kg', forces: [pull('9.8 N')] }],
    links: [{ gap: 170, tension: 'T', bracket: 'internal' }],
  }),
  'connected-particles-string-straight-hanging': () => inLine('string-straight-hanging', {
    title: 'Two hanging particles with the string drawn as one straight line',
    desc: 'Two blocks joined by a string along one straight line, with no ground. The lighter particle, of mass m, is behind on the left and the heavier particle, of mass M, is in front on the right. The weight Mg starts on the front particle and points forwards, to the right. The weight mg, a shorter arrow, starts on the back particle and points backwards, to the left. The string pulls each towards the other with equal arrows labelled T, and a bracket marks the pair as internal. A dotted arrow labelled a points forwards.',
    ground: false,
    bodies: [{ name: 'm', forces: [{ ...drag('mg'), length: 60 }] }, { name: 'M', forces: [pull('Mg')] }],
    links: [{ gap: 170, tension: 'T', bracket: 'internal' }],
  }),
  'connected-particles-system-table': () => diagram('system-table', {
    title: 'The table system as one particle, with the weight of the hanging particle as the only force along the motion',
    desc: 'One block labelled system, 5 kg, on a smooth table. A force arrow labelled 9.8 N, the weight of the hanging particle, points to the right along the direction the string runs. A dotted arrow labelled a points to the right. The weight of the particle on the table and the normal reaction cancel, so they are not drawn.',
    bodyLabel: 'system, 5 kg',
    forces: [force('9.8 N', RIGHT), acceleration(RIGHT)],
  }),

  // ---- flip it ----
  'connected-particles-flip-pulley': () => pulleySystem({
    variant: 'hanging',
    left: { label: '3 kg', forces: [{ label: 'T', direction: 'up', unknown: true }], acceleration: { label: 'a', direction: 'up' } },
    right: { label: 'M kg', forces: [{ label: 'T', direction: 'up', unknown: true }], acceleration: { label: 'a', direction: 'down' } },
    leftDrop: 0.7,
    rightDrop: 0.3,
    id: 'connected-particles-flip-pulley',
    title: 'A 3 kilogram particle and a heavier particle of unknown mass over a smooth pulley',
    desc: 'A pulley fixed to a support, with a string over it. A 3 kilogram particle hangs on the left and a particle of mass M kilograms on the right. Each has an arrow labelled T pointing up along the string. A dotted arrow labelled a shows the left particle moving up and the right particle moving down.',
  }),
  'connected-particles-q-flip-table': () => pulleySystem({
    variant: 'table',
    onTable: { label: 'A, 5 kg', forces: [{ label: '14 N', direction: 'right' }], acceleration: { label: 'a', direction: 'right' } },
    hanging: { label: 'B, M kg', forces: [{ label: '14 N', direction: 'up' }], acceleration: { label: 'a', direction: 'down' } },
    id: 'connected-particles-q-flip-table',
    title: 'A 5 kilogram particle on a smooth table joined to a particle of mass M hanging over the edge',
    desc: 'A table with a pulley at its edge and a string over the pulley. Particle A, 5 kilograms, rests on the table with an arrow labelled 14 N to the right along the string. Particle B, of mass M kilograms, hangs over the edge with an arrow labelled 14 N up. Dotted arrows labelled a show A moving to the right and B moving down.',
  }),
  // ---- exam style: the arrangement with its given values, and nothing the student is asked for ----
  'connected-particles-ex-table-floor': () => tableDrop({
    a: 'A, 2 kg', b: 'B, 5 kg', height: '0.9 m',
    id: 'connected-particles-ex-table-floor',
    title: 'Particle A on the table, joined over the pulley to particle B, 0.9 metres above the floor',
    desc: 'A table standing on the floor, with a pulley at its edge. Particle A, 2 kilograms, rests on the table. A string runs from it over the pulley to particle B, 5 kilograms, which hangs beside the table. A dimension line shows that B is 0.9 metres above the floor. No forces are drawn.',
  }),
  'connected-particles-ex-chain': () => hangingChain({
    upper: 'A, 32 kg', lower: 'B, 18 kg', pull: '520 N', moves: 'up', lengths: { pull: 104 },
    id: 'connected-particles-ex-chain',
    title: 'Block A on the crane cable, with block B hanging below it',
    desc: 'A vertical line of four things: a cable at the top, block A of 32 kilograms, a rope, and block B of 18 kilograms below it. An arrow labelled 520 N points up from A along the cable. A dotted arrow labelled a points up. No other forces are drawn.',
  }),

  // ---- the bodies joined, before each is drawn alone ----
  'connected-particles-table-line': () => inLine('table-line', {
    title: 'Particles A and B on the table, joined by the string',
    desc: 'Two blocks on a smooth table, joined by a string. B, 4 kilograms, is on the left and A, 6 kilograms, is on the right. An arrow labelled 30 N starts on A and points right. The string pulls each towards the other: an arrow labelled T starts on B and points right, and an equal arrow labelled T starts on A and points left. A dotted arrow labelled a points right.',
    bodies: [{ name: 'B', mass: '4 kg' }, { name: 'A', mass: '6 kg', forces: [pull('30 N')] }],
    links: [{ gap: 170, tension: 'T' }],
  }),
  'connected-particles-lorry-line': () => inLine('lorry-line', {
    title: 'A lorry and a trailer, joined by the tow-bar',
    desc: 'Two blocks on a level road, joined by a tow-bar. The trailer, 400 kilograms, is on the left and the lorry, 800 kilograms, is on the right. An arrow labelled 2400 N starts on the lorry and points right. A short arrow labelled 240 N starts on the trailer and points left. The tow-bar pulls each towards the other: an arrow labelled T starts on the trailer and points right, and an equal arrow labelled T starts on the lorry and points left. A dotted arrow labelled a points right.',
    bodies: [{ name: 'trailer', mass: '400 kg', forces: [drag('240 N')] }, { name: 'lorry', mass: '800 kg', forces: [pull('2400 N')] }],
    links: [{ gap: 170, tension: 'T' }],
  }),
  'connected-particles-boxes-line': () => inLine('boxes-line', {
    title: 'Boxes A and B on the ice, joined by the string',
    desc: 'Two blocks on smooth ice, joined by a string. B, 3 kilograms, is on the left and A, 5 kilograms, is on the right. An arrow labelled 40 N starts on A and points right. The string pulls each towards the other: an arrow labelled T starts on B and points right, and an equal arrow labelled T starts on A and points left. A dotted arrow labelled a points right.',
    bodies: [{ name: 'B', mass: '3 kg' }, { name: 'A', mass: '5 kg', forces: [pull('40 N')] }],
    links: [{ gap: 170, tension: 'T' }],
  }),
  'connected-particles-van-line': () => inLine('van-line', {
    title: 'A van and a trailer, joined by the tow-bar',
    desc: 'Two blocks on a level road, joined by a tow-bar. The trailer, 300 kilograms, is on the left and the van, 700 kilograms, is on the right. An arrow labelled 3000 N starts on the van and points right. A short arrow labelled 100 N starts on the trailer and points left. The tow-bar pulls each towards the other: an arrow labelled T starts on the trailer and points right, and an equal arrow labelled T starts on the van and points left. A dotted arrow labelled a points right.',
    bodies: [{ name: 'trailer', mass: '300 kg', forces: [drag('100 N')] }, { name: 'van', mass: '700 kg', forces: [pull('3000 N')] }],
    links: [{ gap: 170, tension: 'T' }],
  }),
  'connected-particles-sledges-line': () => inLine('sledges-line', {
    title: 'Three sledges in a line, with the tension in each rope',
    desc: 'Three blocks on smooth ice, joined by two ropes: 4 kilograms at the back on the left, then 8 kilograms, then 12 kilograms at the front on the right. An arrow labelled 72 N starts on the 12 kilogram sledge and points right. The rope between the 12 and 8 kilogram sledges has two equal arrows labelled X, pulling each of them towards the other. The rope between the 8 and 4 kilogram sledges has two equal arrows labelled Y, pulling each of them towards the other. A dotted arrow labelled a points right.',
    bodies: [{ name: '4 kg' }, { name: '8 kg' }, { name: '12 kg', forces: [pull('72 N', 96)] }],
    links: [{ gap: 140, tension: 'Y', length: 44 }, { gap: 140, tension: 'X', length: 58 }],
  }),
  'connected-particles-tractor-line': () => inLine('tractor-line', {
    title: 'A tractor pulling two trailers in a line',
    desc: 'Three blocks on a level road, joined by two tow-bars: a trailer of 200 kilograms at the back on the left, then a trailer of 400 kilograms, then the tractor, 1200 kilograms, at the front on the right. An arrow labelled 1800 N starts on the tractor and points right. The tow-bar between the tractor and the first trailer has two equal arrows labelled X, pulling each of them towards the other. A dotted arrow labelled a points right.',
    bodies: [{ name: 'trailer', mass: '200 kg', sameNameAllowed: true }, { name: 'trailer', mass: '400 kg', sameNameAllowed: true }, { name: 'tractor', mass: '1200 kg', forces: [pull('1800 N', 104)] }],
    links: [{ gap: 90 }, { gap: 150, tension: 'X', length: 54 }],
  }),
};
