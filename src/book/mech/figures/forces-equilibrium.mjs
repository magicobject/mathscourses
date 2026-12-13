// Figures for the Forces and equilibrium topic page (src/pages/courses/a-level-mechanics/forces-equilibrium.html).
// Every figure is a force diagram drawn by forceDiagram() in src/book/mech/figure-lib.mjs. The library draws one arrow
// per direction unless spreadParallel is set, which spreads arrows that share a line; a table or floor is drawn with
// surface: 'below', and the normal reaction carries a right-angle mark. A figure on a question carries given values and unknowns as letters, never the
// answer. Directions are in degrees anticlockwise from the right: 0 right, 90 up, 180 left, 270 down.
import { forceDiagram } from '../figure-lib.mjs';

const RIGHT = 0;
const UP = 90;
const LEFT = 180;
const DOWN = 270;
const SQUARE = { rightAngle: true }; // the small square where R meets the surface
const FLOOR = { surface: 'below' };

/** One force diagram with its id, title and description; `forces` are [label, direction, length?, kind?, extra?] entries. */
const diagram = (id, { title, desc, forces, body = 'block', bodyLabel = '', marks = [], ...options }) => forceDiagram({
  ...options,
  id: `forces-equilibrium-${id}`,
  title,
  desc,
  body,
  bodyLabel,
  marks,
  forces: forces.map(([label, angle, length, kind, extra]) => ({ label, angle, ...(length ? { length } : {}), ...(kind ? { kind } : {}), ...(extra ?? {}) })),
});

export const FIGURES = {
  // Lesson 1: a force along a line
  'forces-equilibrium-two-pushes': () => diagram('two-pushes', {
    title: 'Two forces along one line',
    desc: 'A particle drawn as a dot. A force of 30 newtons points to the right from the particle and a force of 20 newtons points to the left.',
    body: 'particle',
    bodyLabel: 'particle',
    forces: [['30 N', RIGHT, 1.2], ['20 N', LEFT, 0.8]],
  }),
  'forces-equilibrium-sledge': () => diagram('sledge', {
    title: 'A sledge pulled one way and pushed the other',
    desc: 'A block labelled sledge. A force of 85 newtons points to the right from the block and a force of 62 newtons points to the left.',
    bodyLabel: 'sledge',
    forces: [['85 N', RIGHT, 1.2], ['62 N', LEFT, 0.9]],
  }),
  'forces-equilibrium-bag-weight': () => diagram('bag-weight', {
    title: 'The weight of a bag',
    desc: 'A block labelled 4 kilograms with one arrow pointing straight down from it, labelled W for its weight.',
    bodyLabel: '4 kg',
    forces: [['W', DOWN]],
  }),
  'forces-equilibrium-q-parcel-weight': () => diagram('q-parcel-weight', {
    title: 'A parcel and its weight',
    desc: 'A block labelled 25 kilograms with one arrow pointing straight down from it, labelled W for its weight.',
    bodyLabel: '25 kg',
    forces: [['W', DOWN]],
  }),
  // Lesson 2: force diagrams
  'forces-equilibrium-laptop-table': () => diagram('laptop-table', {
    title: 'A laptop at rest on a table',
    desc: 'A block labelled laptop. An arrow labelled W points straight down from it and an arrow labelled R points straight up from it.',
    bodyLabel: 'laptop',
    ...FLOOR,
    forces: [['W', DOWN], ['R', UP, 0, 'force', SQUARE]],
  }),
  'forces-equilibrium-lamp': () => diagram('lamp', {
    title: 'A lamp hanging from a light chain',
    desc: 'A block labelled lamp. An arrow labelled W points straight down from it and an arrow labelled T points straight up from it, along the chain.',
    bodyLabel: 'lamp',
    forces: [['W', DOWN], ['T', UP]],
  }),
  'forces-equilibrium-car': () => diagram('car', {
    title: 'A car driven along a level road',
    desc: 'A block labelled car. An arrow labelled W points down and an arrow labelled R points up. An arrow labelled thrust points to the right and an arrow labelled resistance points to the left. A dashed arrow labelled v, the velocity, points to the right beside the thrust.',
    bodyLabel: 'car',
    ...FLOOR,
    spreadParallel: true,
    key: true,
    forces: [['W', DOWN], ['R', UP, 0, 'force', SQUARE], ['thrust', RIGHT], ['resistance', LEFT], ['v', RIGHT, 0.7, 'velocity']],
  }),
  'forces-equilibrium-q-mug-sliding': () => diagram('q-mug-sliding', {
    title: 'A mug sliding to the left on a rough table, with one force missing',
    desc: 'A block labelled mug on a table, sliding to the left. Two arrows are drawn: W pointing down and R pointing up. A dashed arrow labelled v, the velocity, points to the left.',
    bodyLabel: 'mug',
    ...FLOOR,
    key: true,
    forces: [['W', DOWN], ['R', UP, 0, 'force', SQUARE], ['v', LEFT, 0.7, 'velocity']],
  }),
  // Lesson 3: Newton's first law
  'forces-equilibrium-bucket': () => diagram('bucket', {
    title: 'A bucket hanging at rest from a light rope',
    desc: 'A block labelled 3 kilograms. An arrow labelled W points straight down from it and an arrow labelled T points straight up from it, along the rope.',
    bodyLabel: '3 kg',
    forces: [['W', DOWN], ['T', UP]],
  }),
  'forces-equilibrium-cyclist': () => diagram('cyclist', {
    title: 'A cyclist riding at constant velocity',
    desc: 'A block labelled cyclist. An arrow labelled W points down and an arrow labelled R points up. An arrow labelled P points to the right and a force of 38 newtons points to the left.',
    bodyLabel: 'cyclist',
    ...FLOOR,
    forces: [['W', DOWN], ['R', UP, 0, 'force', SQUARE], ['P', RIGHT], ['38 N', LEFT]],
  }),
  'forces-equilibrium-crate-steady': () => diagram('crate-steady', {
    title: 'A crate pulled along the floor at constant velocity',
    desc: 'A block labelled 20 kilograms. A force of 90 newtons points to the right along the rope. An arrow labelled D points to the left, and arrows labelled W and R point down and up.',
    bodyLabel: '20 kg',
    ...FLOOR,
    forces: [['W', DOWN], ['R', UP, 0, 'force', SQUARE], ['90 N', RIGHT, 0.5], ['D', LEFT, 0.5]],
  }),
  'forces-equilibrium-lift': () => diagram('lift', {
    title: 'A lift hanging from its cable',
    desc: 'A block labelled 250 kilograms. An arrow labelled T points straight up along the cable and an arrow labelled W points straight down.',
    bodyLabel: '250 kg',
    forces: [['W', DOWN], ['T', UP]],
  }),
  'forces-equilibrium-q-lantern': () => diagram('q-lantern', {
    title: 'A lantern hanging at rest from a light chain',
    desc: 'A block labelled 7 kilograms. An arrow labelled W points straight down from it and an arrow labelled T points straight up from it.',
    bodyLabel: '7 kg',
    forces: [['W', DOWN], ['T', UP]],
  }),
  'forces-equilibrium-q-sled': () => diagram('q-sled', {
    title: 'A sled pulled along the snow at constant velocity',
    desc: 'A block labelled 16 kilograms. A force of 48 newtons points to the right along the rope. An arrow labelled D points to the left. Arrows labelled W and R point down and up.',
    bodyLabel: '16 kg',
    ...FLOOR,
    forces: [['W', DOWN], ['R', UP, 0, 'force', SQUARE], ['48 N', RIGHT, 0.5], ['D', LEFT, 0.5]],
  }),
  // Lesson 4: two perpendicular directions
  'forces-equilibrium-two-directions': () => diagram('two-directions', {
    title: 'A particle in equilibrium under four forces',
    desc: 'A particle drawn as a dot. A force of 8 newtons points to the right and a force labelled P points to the left. A force of 6 newtons points up and a force labelled Q points down.',
    body: 'particle',
    bodyLabel: 'particle',
    forces: [['8 N', RIGHT, 1], ['P', LEFT, 1], ['6 N', UP, 0.75], ['Q', DOWN, 0.75]],
  }),
  'forces-equilibrium-q-weight-and-pull': () => diagram('q-weight-and-pull', {
    title: 'A particle held in equilibrium by four forces',
    desc: 'A particle of mass 3.5 kilograms drawn as a dot. A force of 14 newtons points to the right and a force labelled P points to the left. A force labelled Q points up and the weight labelled W points down.',
    body: 'particle',
    bodyLabel: '3.5 kg',
    forces: [['14 N', RIGHT, 0.5], ['P', LEFT, 0.5], ['Q', UP], ['W', DOWN]],
  }),
  // Lesson 5: forces as vectors
  'forces-equilibrium-components': () => diagram('components', {
    title: 'A force written as 3i + 4j',
    desc: 'A particle drawn as a dot. A solid arrow labelled 3i + 4j points up and to the right. A dashed arrow labelled 3i points to the right and a dashed arrow labelled 4j points straight up. A square mark shows that the two dashed arrows are at right angles.',
    body: 'particle',
    bodyLabel: '',
    forces: [['3i + 4j', 53.13], ['3i', RIGHT, 0.6, 'motion'], ['4j', UP, 0.8, 'motion']],
    marks: [{ from: RIGHT, to: UP, label: '', right: true }],
  }),
  'forces-equilibrium-block-pressed': () => diagram('block-pressed', {
    title: 'A block pressed down on a table',
    desc: 'A block labelled 6 kilograms on a table. An arrow labelled R points up. Two arrows point down, one labelled W and one labelled 20 N, side by side.',
    bodyLabel: '6 kg',
    ...FLOOR,
    spreadParallel: true,
    forces: [['R', UP, 1.3, 'force', SQUARE], ['W', DOWN], ['20 N', DOWN, 0.5]],
  }),
  'forces-equilibrium-two-rights': () => diagram('two-rights', {
    title: 'A particle in equilibrium on a table with several forces on each line',
    desc: 'A block standing for a particle of mass 2 kilograms on a table. Two arrows labelled 9 N and 4 N point to the right and an arrow labelled P points to the left. Two arrows labelled R and 5 N point up and an arrow labelled W points down.',
    bodyLabel: '2 kg',
    ...FLOOR,
    spreadParallel: true,
    forces: [['9 N', RIGHT], ['4 N', RIGHT], ['P', LEFT], ['R', UP, 0, 'force', SQUARE], ['5 N', UP], ['W', DOWN]],
  }),
  // Modelling assumptions
  'forces-equilibrium-model-smooth': () => diagram('model-smooth', {
    title: 'A block on a smooth surface',
    desc: 'A block on a smooth surface. An arrow labelled W points down, an arrow labelled R points up and a force of 15 newtons points to the right. No force points to the left.',
    bodyLabel: 'block',
    ...FLOOR,
    forces: [['W', DOWN], ['R', UP, 0, 'force', SQUARE], ['15 N', RIGHT]],
  }),
  'forces-equilibrium-model-rough': () => diagram('model-rough', {
    title: 'The same block on a rough surface',
    desc: 'The same block, now on a rough surface. An arrow labelled W points down, an arrow labelled R points up and a force of 15 newtons points to the right. A new arrow labelled D points to the left.',
    bodyLabel: 'block',
    ...FLOOR,
    forces: [['W', DOWN], ['R', UP, 0, 'force', SQUARE], ['15 N', RIGHT], ['D', LEFT, 0.8]],
  }),
};
