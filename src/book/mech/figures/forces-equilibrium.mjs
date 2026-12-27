// Figures for the Forces and equilibrium topic page (src/pages/courses/a-level-mechanics/forces-equilibrium.html).
// Every figure is a force diagram drawn by forceDiagram() in src/book/mech/figure-lib.mjs. The library draws one arrow
// per direction unless spreadParallel is set, which spreads arrows that share a line; a table or floor is drawn with
// surface: 'below', and the normal reaction carries a right-angle mark. A figure on a question carries given values and unknowns as letters, never the
// answer. Directions are in degrees anticlockwise from the right: 0 right, 90 up, 180 left, 270 down.
//
// Two kinds of picture are drawn here from the library's own arrows, because forceDiagram() holds one body: a third-law pair
// (two bodies drawn apart, one force of the pair on each) and the painter's cradle (a set-up, with no forces on it).
import { DRAWING_HELPERS, forceDiagram } from '../figure-lib.mjs';
import { label } from '../../alevel/figure-lib.mjs';

const { fmt, esc, wrap, arrowSvg } = DRAWING_HELPERS;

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

const words = (x, y, text, { anchor = 'start', cls = 'small' } = {}) => `<text class="svg-t ${cls}" x="${fmt(x)}" y="${fmt(y)}" text-anchor="${anchor}">${label(text)}</text>`;

// Lesson 5, the force that holds a particle still. Each arrow is (i, j) newtons, drawn to one scale across both pictures: the
// largest force, (-7i + 5j) N, is 1.4 of the standard arrow. The forces lie within a few degrees of one line, so the particle is
// drawn as a block and the arrows are set side by side.
const directionOf = (i, j) => Math.round(((Math.atan2(j, i) * 180) / Math.PI) * 100) / 100;
const HOLDING_LARGEST = Math.hypot(-7, 5);
const vectorForce = (name, i, j, offset, kind = 'force', extra = {}) => [name, directionOf(i, j), Math.round(((1.4 * Math.hypot(i, j)) / HOLDING_LARGEST) * 1000) / 1000, kind, { offset, ...extra }];

const PAIR_X = 232; // the line both bodies and both arrows of a pair are centred on
const PAIR_ARROW = 84; // the two forces of a pair are equal, so there is one length
const PAIR_BODY_HEIGHT = 56;

/** A body of a third-law pair: a block with its name, `halfWidth` wide each side of the pair's line. */
const pairBody = (name, top, halfWidth) => `<g data-body="${esc(name)}"><rect class="body-block" x="${PAIR_X - halfWidth}" y="${top}" width="${2 * halfWidth}" height="${PAIR_BODY_HEIGHT}"/>${words(PAIR_X, top + PAIR_BODY_HEIGHT / 2 + 8, name, { anchor: 'middle' })}</g>`;

/** One force of a pair: an arrow that starts on its own body, with what it is written beside its middle. */
function pairForce({ name, text, on, from, angle }) {
  const tip = angle === UP ? from - PAIR_ARROW : from + PAIR_ARROW;
  const middle = (from + tip) / 2 + 8;
  const split = text.length > 24 ? text.lastIndexOf(' ', Math.ceil(text.length / 2) + 4) : -1; // a long name goes on two lines, or it runs off a phone's picture
  const written = split < 0 ? words(PAIR_X + 20, middle, text) : words(PAIR_X + 20, middle - 18, text.slice(0, split)) + words(PAIR_X + 20, middle + 18, text.slice(split + 1));
  return arrowSvg(PAIR_X, from, PAIR_X, tip, { data: ` data-force="${esc(name)}" data-angle="${angle}" data-kind="force" data-on="${esc(on)}"` }) + written;
}

/** The bracket at the left that ties the two arrows of a pair together, from the middle of one to the middle of the other. */
const pairBracket = (top, bottom, labelY) => `<g class="third-law-pair" data-label="third-law pair"><polyline class="angle-mark" points="${34},${top} ${20},${top} ${20},${bottom} ${34},${bottom}"/>${words(32, labelY, 'third-law pair')}</g>`;

/**
 * Two bodies that touch, drawn APART so that each force can be seen on its own body: the upper body with the push up on it, the
 * lower one with the push down on it. The arrows are equal. `up` and `down` are { name, text }.
 */
function contactPair(id, { title, desc, upper, lower, up, down }) {
  const upperTop = 28 + PAIR_ARROW;
  const lowerTop = upperTop + PAIR_BODY_HEIGHT + 66;
  const lowerBottom = lowerTop + PAIR_BODY_HEIGHT;
  const body = pairBody(upper, upperTop, 70) + pairBody(lower, lowerTop, 150)
    + pairForce({ ...up, on: upper, from: upperTop, angle: UP })
    + pairForce({ ...down, on: lower, from: lowerBottom, angle: DOWN })
    + pairBracket(upperTop - PAIR_ARROW / 2, lowerBottom + PAIR_ARROW / 2, lowerTop - 24);
  return wrap('thirdLawPair', { id: `forces-equilibrium-${id}`, title, desc }, 720, lowerBottom + PAIR_ARROW + 24, body);
}

/** The laptop and the Earth, drawn apart: gravity pulls each towards the other, with equal arrows. */
function gravityPair(id, { title, desc }) {
  const laptopBottom = 24 + PAIR_BODY_HEIGHT;
  const earthTop = laptopBottom + 2 * PAIR_ARROW + 56;
  const earth = `<g data-body="Earth"><path class="body-block" d="M${PAIR_X - 190} ${earthTop + 84} Q${PAIR_X} ${earthTop - 84} ${PAIR_X + 190} ${earthTop + 84} Z"/>${words(PAIR_X, earthTop + 54, 'Earth', { anchor: 'middle' })}</g>`;
  const body = pairBody('laptop', 24, 70) + earth
    + pairForce({ name: 'W', text: 'W: pull of the Earth on the laptop', on: 'laptop', from: laptopBottom, angle: DOWN })
    + pairForce({ name: 'pull of the laptop on the Earth', text: 'pull of the laptop on the Earth', on: 'Earth', from: earthTop, angle: UP })
    + pairBracket(laptopBottom + PAIR_ARROW / 2, earthTop - PAIR_ARROW / 2, laptopBottom + PAIR_ARROW + 36);
  return wrap('thirdLawPair', { id: `forces-equilibrium-${id}`, title, desc }, 720, earthTop + 96, body);
}

/** The painter in the cradle: the pulley on its support, one rope over it from the cradle to the painter's hands. No forces. */
function painterCradle(id, { title, desc }) {
  const [pulleyX, pulleyY, radius] = [330, 92, 50];
  const [ropeToCradle, ropeToPainter] = [pulleyX - radius, pulleyX + radius];
  const floorY = 440;
  const [cradleLeft, cradleRight] = [230, 500];
  const painterX = 430;
  const handY = 296;
  const limb = (...points) => `<polyline class="support" points="${points.map(([x, y]) => `${x},${y}`).join(' ')}"/>`;
  const hatching = Array.from({ length: 9 }, (_, i) => `<line class="ground-hatch" x1="${pulleyX - 104 + i * 26}" y1="24" x2="${pulleyX - 90 + i * 26}" y2="8"/>`).join('');
  const parts = [
    `<line class="ground" x1="${pulleyX - 110}" y1="28" x2="${pulleyX + 110}" y2="28"/>${hatching}`,
    `<line class="support" x1="${pulleyX}" y1="28" x2="${pulleyX}" y2="${pulleyY}"/><circle class="pulley" cx="${pulleyX}" cy="${pulleyY}" r="${radius}"/><circle class="pulley-axle" cx="${pulleyX}" cy="${pulleyY}" r="5"/>`,
    `<path class="string" d="M${ropeToCradle} ${floorY} L${ropeToCradle} ${pulleyY} A${radius} ${radius} 0 0 1 ${ropeToPainter} ${pulleyY} L${ropeToPainter} ${handY + 26}"/>`,
    `<g data-body="cradle"><rect class="beam-bar" x="${cradleLeft}" y="${floorY}" width="${cradleRight - cradleLeft}" height="18"/><rect class="beam-bar" x="${cradleLeft}" y="${floorY - 70}" width="12" height="70"/><rect class="beam-bar" x="${cradleRight - 12}" y="${floorY - 70}" width="12" height="70"/></g>`,
    `<circle class="pulley-axle" cx="${ropeToCradle}" cy="${floorY}" r="7"/>`,
    `<g data-body="painter"><circle class="body-particle" cx="${painterX}" cy="${handY - 14}" r="17"/>${limb([painterX, handY], [painterX, floorY - 62])}${limb([painterX - 20, floorY], [painterX, floorY - 62], [painterX + 20, floorY])}${limb([painterX, handY + 18], [ropeToPainter, handY - 2])}${limb([painterX, handY + 18], [ropeToPainter, handY + 22])}</g>`,
    words(pulleyX + radius + 24, pulleyY + 2, 'smooth fixed pulley'),
    words(ropeToCradle - 18, 250, 'light rope', { anchor: 'end' }),
    words(painterX + 30, handY + 30, 'painter, 80 kg'),
    words((cradleLeft + cradleRight) / 2, floorY + 50, 'cradle, 20 kg', { anchor: 'middle' }),
  ];
  return wrap('painterCradle', { id: `forces-equilibrium-${id}`, title, desc }, 720, floorY + 66, parts.join(''));
}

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
    forces: [['14 N', RIGHT, 0.5, 'force', { labelSide: 'above' }], ['P', LEFT, 0.5], ['Q', UP], ['W', DOWN]],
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
  'forces-equilibrium-holding-two': () => diagram('holding-two', {
    title: 'Two forces on a particle and their resultant',
    desc: 'The particle is drawn as a block so that the arrows can be set side by side. A solid arrow for the force 4i minus 3j newtons points down and to the right. A solid arrow for the force minus 7i plus 5j newtons points up and to the left. A shorter dashed arrow beside it, labelled resultant, points up and to the left: it is the two forces added, minus 3i plus 2j newtons, and not an extra force. The arrows are drawn to scale.',
    forces: [vectorForce('(4i - 3j) N', 4, -3, 0), vectorForce('(-7i + 5j) N', -7, 5, 16), vectorForce('resultant', -3, 2, -28, 'motion', { labelSide: 'above' })],
  }),
  'forces-equilibrium-holding-three': () => diagram('holding-three', {
    title: 'The third force X holds the particle still',
    desc: 'The same block and the same two solid arrows, 4i minus 3j newtons and minus 7i plus 5j newtons, with the dashed resultant of the two. A third solid arrow labelled X, the force 3i minus 2j newtons, points down and to the right. X is the same length as the dashed resultant and points the opposite way. The dashed arrow is not an extra force. The arrows are drawn to scale.',
    forces: [vectorForce('(4i - 3j) N', 4, -3, -16), vectorForce('(-7i + 5j) N', -7, 5, 16), vectorForce('resultant', -3, 2, -28, 'motion', { labelSide: 'above' }), vectorForce('X', 3, -2, 28, 'force', { labelSide: 'right' })],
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
  // Lesson 6: Newton's third law
  'forces-equilibrium-not-a-pair': () => diagram('not-a-pair', {
    title: 'The two forces on the laptop, which are not a third-law pair',
    desc: 'A block labelled laptop, on its own. An arrow labelled W points down from it and an equal arrow labelled R points up from it. Both arrows start on the laptop.',
    bodyLabel: 'laptop',
    forces: [['W', DOWN], ['R', UP]],
  }),
  'forces-equilibrium-contact-pair': () => contactPair('contact-pair', {
    title: 'The laptop and the table, drawn apart, with the push of each on the other',
    desc: 'A block labelled laptop, and below it, drawn apart, a wider block labelled table. An arrow labelled R, the push of the table on the laptop, starts on the laptop and points up. An equal arrow, the push of the laptop on the table, starts on the table and points down. A bracket joins the two arrows and is labelled third-law pair.',
    upper: 'laptop', lower: 'table',
    up: { name: 'R', text: 'R: push of the table on the laptop' },
    down: { name: 'push of the laptop on the table', text: 'push of the laptop on the table' },
  }),
  'forces-equilibrium-gravity-pair': () => gravityPair('gravity-pair', {
    title: 'The laptop and the Earth, drawn apart, with the pull of each on the other',
    desc: 'A block labelled laptop, and far below it the curved top of the Earth. An arrow labelled W, the pull of the Earth on the laptop, starts on the laptop and points down. An equal arrow, the pull of the laptop on the Earth, starts on the Earth and points up. A bracket joins the two arrows and is labelled third-law pair.',
  }),
  'forces-equilibrium-scales-pair': () => contactPair('scales-pair', {
    title: 'The person and the scales, drawn apart, with the push of each on the other',
    desc: 'A block labelled person, and below it, drawn apart, a wider block labelled scales. An arrow labelled R, the push of the scales on the person, starts on the person and points up. An equal arrow, the push of the person on the scales, starts on the scales and points down. A bracket joins the two arrows and is labelled third-law pair.',
    upper: 'person', lower: 'scales',
    up: { name: 'R', text: 'R: push of the scales on the person' },
    down: { name: 'push of the person on the scales', text: 'push of the person on the scales' },
  }),
  // Push it!: a set-up, with the given masses and no forces
  'forces-equilibrium-q-painter': () => painterCradle('q-painter', {
    title: 'A painter standing in a cradle and holding a rope',
    desc: 'A smooth fixed pulley hangs from a support. A light rope is fixed to the floor of a cradle, goes straight up over the pulley and comes straight down to the hands of a painter. The painter stands on the floor of the same cradle. The painter is labelled 80 kilograms and the cradle 20 kilograms. No forces are drawn.',
  }),
  // Low findings: the "Now you finish it" examples of lessons 1, 2 and 4
  'forces-equilibrium-trolley-three': () => diagram('trolley-three', {
    title: 'A trolley with one force to the right and two to the left',
    desc: 'A block labelled trolley. A long arrow labelled 73 N points to the right. Two arrows point to the left, one above the other, labelled 56 N and 29 N. The longer the arrow, the bigger the force.',
    bodyLabel: 'trolley',
    spreadParallel: true,
    forces: [['73 N', RIGHT, 1.4], ['56 N', LEFT, 1.07], ['29 N', LEFT, 0.56]],
  }),
  'forces-equilibrium-crate-dragged': () => diagram('crate-dragged', {
    title: 'A crate dragged along a rough floor, with its four forces',
    desc: 'A block labelled crate on a level floor. An arrow labelled W points down and an arrow labelled R points up. An arrow labelled T, the tension, points to the right, and an arrow labelled D, the resistance, points to the left. A dashed arrow labelled v shows the crate moving to the right.',
    bodyLabel: 'crate',
    ...FLOOR,
    spreadParallel: true,
    key: true,
    forces: [['W', DOWN, 1, 'force', { labelSide: 'right' }], ['R', UP, 0, 'force', SQUARE], ['T', RIGHT], ['D', LEFT], ['v', RIGHT, 0.8, 'velocity']],
  }),
  'forces-equilibrium-p-and-q': () => diagram('p-and-q', {
    title: 'A particle in equilibrium with three forces on each line',
    desc: 'A block standing for a particle of mass 1.5 kilograms. An arrow labelled 7 N points to the right, and arrows labelled 3 N and P point to the left. An arrow labelled Q points up, and arrows labelled W and 6 N point down.',
    bodyLabel: '1.5 kg',
    spreadParallel: true,
    forces: [['7 N', RIGHT], ['3 N', LEFT, 0.5], ['P', LEFT, 0, 'force', { unknown: true }], ['Q', UP, 0, 'force', { unknown: true }], ['W', DOWN], ['6 N', DOWN, 0.5]],
  }),
};
