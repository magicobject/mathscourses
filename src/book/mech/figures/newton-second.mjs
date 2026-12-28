// Figures for the Newton's second law topic page (src/pages/courses/a-level-mechanics/newton-second.html).
// Every figure is a force diagram drawn by forceDiagram() in src/book/mech/figure-lib.mjs, or bodies in a line drawn by bodyLine()
// in src/book/mech/body-line.mjs, from the numbers it shows, so a
// picture cannot disagree with the working on the page. A force is a solid arrow that starts on the body. Velocity is
// dashed and acceleration dotted, each beside the forces (spreadParallel), so an acceleration is never mistaken for a
// force and never lies on top of the force that points the same way. A figure on a question carries only the question's
// given values: an unknown force is drawn at one neutral length with a letter, never a number. Directions are in degrees
// anticlockwise from the right: 0 right, 90 up, 180 left, 270 down.
import { forceDiagram } from '../figure-lib.mjs';
import { bodyLine } from '../body-line.mjs';
import { DRAWING_HELPERS } from '../figure-lib.mjs';
import { label } from '../../alevel/figure-lib.mjs';

const { fmt, esc, wrap, arrowSvg, keySvg } = DRAWING_HELPERS;

const RIGHT = 0;
const UP = 90;
const LEFT = 180;
const DOWN = 270;

/** The angle of the vector with parts (i, j), in degrees anticlockwise from the i direction, to two decimal places. */
const angleOf = (i, j) => Math.round(((Math.atan2(j, i) * 180) / Math.PI) * 100) / 100;
/** An arrow length (0.5 to 1.4 of the standard) for a vector of this magnitude, drawn to one scale across a figure. */
const lengthOf = (i, j, newtonsPerUnit = 8) => Math.min(1.4, Math.max(0.5, Math.round((Math.hypot(i, j) / newtonsPerUnit) * 100) / 100));

// The forces every figure shares, as [label, direction] and options.
const weight = { label: 'W', angle: DOWN };
const reaction = { label: 'R', angle: UP, rightAngle: true };
const push = (label, length = 1) => ({ label, angle: RIGHT, length });
const resistance = (label, length = 1, extra = {}) => ({ label, angle: LEFT, length, ...extra });
const unknownForce = (label, angle) => ({ label, angle, unknown: true });
// A vertical acceleration arrow lies beside the force arrow (to its left going up, to its right going down), and its label goes outwards, so it never sits on the label of the force beside it.
const acceleration = (label, angle, length) => ({ label, angle, kind: 'acceleration', ...(length ? { length } : {}), ...(angle === UP ? { labelSide: 'left' } : angle === DOWN ? { labelSide: 'right' } : {}) });
const velocity = (label, angle) => ({ label, angle, kind: 'velocity' });

/** A body on a level surface (a floor, a road or a track) with the forces on it. */
const onSurface = (id, { title, desc, bodyLabel, forces }) => forceDiagram({
  id: `newton-second-${id}`, title, desc, body: 'block', bodyLabel, surface: 'below', spreadParallel: true, key: forces.some((force) => force.kind), forces,
});

/** A body in the air (on a cable, falling), with no surface drawn. */
const inAir = (id, { title, desc, bodyLabel, forces, body = 'block' }) => forceDiagram({
  id: `newton-second-${id}`, title, desc, body, bodyLabel, spreadParallel: true, key: forces.some((force) => force.kind), forces,
});

// A whole arrangement in a line, before its bodies are separated: only the forces along the line are drawn. A length is in
// drawing units; a longer arrow is a bigger force, and a tension or an unknown driving force is drawn at a neutral length.
const inLine = (id, options) => bodyLine({ id: `newton-second-${id}`, ...options });
const towedCar = [{ name: 'trailer', mass: '500 kg' }, { name: 'car', mass: '1000 kg', forces: [{ label: '3000 N', direction: 'right', length: 110 }] }];

// The three trolleys of "An example first", drawn to one scale: forceDiagram's lengths (0.5 to 1.4) cannot show an arrow four
// times as long as another, and its block has one height. Only the resultant force along the floor and the acceleration are drawn.
const TROLLEY_UNITS_PER_NEWTON = 20;
const TROLLEY_UNITS_PER_ACCELERATION = 28;

/** A trolley of mass `mass` kg with a resultant force of `force` N to the right and the acceleration that gives it. */
const trolley = (id, { title, desc, force, mass }) => {
  const [left, halfWidth, floorY] = [180, 52, 190];
  const height = mass === 2 ? 64 : 128;
  const right = left + 2 * halfWidth;
  const [forceY, accelerationY] = [floorY - 18, floorY - 54];
  const acceleration = force / mass;
  const data = (name, kind) => ` data-force="${esc(name)}" data-angle="0" data-kind="${kind}"`;
  const words = (x, y, text, cls = '') => `<text class="svg-t${cls}" x="${fmt(x)}" y="${fmt(y)}" text-anchor="start">${label(text)}</text>`;
  const hatching = Array.from({ length: 22 }, (_, i) => `<line class="ground-hatch" x1="${104 + i * 26}" y1="${floorY + 4}" x2="${90 + i * 26}" y2="${floorY + 20}"/>`).join('');
  const forceTip = right + force * TROLLEY_UNITS_PER_NEWTON;
  const accelerationTip = right + acceleration * TROLLEY_UNITS_PER_ACCELERATION;
  const pieces = [
    `<g class="surface" data-surface="below"><line class="ground" x1="80" y1="${floorY}" x2="660" y2="${floorY}"/>${hatching}</g>`,
    `<rect class="body-block" x="${left}" y="${floorY - height}" width="${2 * halfWidth}" height="${height}"/>`,
    `<text class="svg-t small" x="${left + halfWidth}" y="${floorY - height / 2 + 7}" text-anchor="middle">${mass} kg</text>`,
    arrowSvg(right, forceY, forceTip, forceY, { data: data(`${force} N`, 'force') }) + words(forceTip + 14, forceY + 8, `${force} N`),
    arrowSvg(right, accelerationY, accelerationTip, accelerationY, { kind: 'acceleration', data: data(`${acceleration} m s^-2`, 'acceleration') })
      + words(accelerationTip + 14, accelerationY + 2, `${acceleration} m s^-2`, ' alt'),
    keySvg(['force', 'acceleration'], 244),
  ];
  return wrap('forceDiagram', { id: `newton-second-${id}`, title, desc }, 720, 260, pieces.join(''), ` data-body="block" data-surface="below" data-mass="${mass}"`, '', 40);
};

export const FIGURES = {
  'newton-second-trolley-first': () => trolley('trolley-first', {
    title: 'A 2 kg trolley with a resultant force of 6 N',
    desc: 'A block labelled 2 kilograms on a smooth level floor. A solid arrow labelled 6 newtons points to the right. A dotted arrow with two heads, the acceleration, points to the right and is labelled 3 metres per second squared. Weight and normal reaction, which cancel, are not drawn.',
    force: 6, mass: 2,
  }),
  'newton-second-trolley-double-force': () => trolley('trolley-double-force', {
    title: 'The same trolley with twice the force',
    desc: 'The same block of 2 kilograms. A solid arrow labelled 12 newtons points to the right, twice as long as the 6 newton arrow. The dotted acceleration arrow, labelled 6 metres per second squared, is also twice as long as before. Weight and normal reaction are not drawn.',
    force: 12, mass: 2,
  }),
  'newton-second-trolley-double-mass': () => trolley('trolley-double-mass', {
    title: 'Twice the mass with a resultant force of 6 N',
    desc: 'A block twice as tall, labelled 4 kilograms, standing for one trolley on top of another. A solid arrow labelled 6 newtons points to the right, as long as the first one. The dotted acceleration arrow, labelled 1.5 metres per second squared, is half as long as the first. Weight and normal reaction are not drawn.',
    force: 6, mass: 4,
  }),
  // ---- lesson 1: force, mass and acceleration ----
  'newton-second-crate-pushed': () => onSurface('crate-pushed', {
    title: 'A crate pushed along a smooth floor',
    desc: 'A block labelled 8 kilograms on a level floor. An arrow labelled W points down and an arrow labelled R points up. An arrow labelled 20 N points to the right. A dotted arrow labelled a, beside it, shows the acceleration to the right.',
    bodyLabel: '8 kg',
    forces: [weight, reaction, push('20 N'), acceleration('a', RIGHT)],
  }),
  'newton-second-trolley-track': () => onSurface('trolley-track', {
    title: 'A trolley speeding up along a track',
    desc: 'A block labelled 12 kilograms on a level track. An arrow labelled W points down and an arrow labelled R points up. A dotted arrow to the right is labelled with the acceleration, a equals 0.75 metres per second squared. No force along the track is drawn.',
    bodyLabel: '12 kg',
    forces: [weight, reaction, acceleration('0.75 m s^-2', RIGHT)],
  }),
  // ---- lesson 2: horizontal motion ----
  'newton-second-car-driving': () => onSurface('car-driving', {
    title: 'A car with a driving force and a resistance',
    desc: 'A block labelled 1250 kilograms on a level road. An arrow labelled W points down and an arrow labelled R points up. A long arrow labelled 2700 N points to the right and a short arrow labelled 700 N points to the left. A dotted arrow labelled a shows the acceleration to the right.',
    bodyLabel: '1250 kg',
    forces: [weight, reaction, push('2700 N', 1.3), resistance('700 N', 0.5), acceleration('a', RIGHT)],
  }),
  'newton-second-lorry-driving': () => onSurface('lorry-driving', {
    title: 'A lorry with an unknown driving force',
    desc: 'A block labelled 6000 kilograms on a level road. An arrow labelled W points down and an arrow labelled R points up. An arrow labelled P points to the right and an arrow labelled 1500 N points to the left. A dotted arrow to the right is labelled a equals 0.4 metres per second squared.',
    bodyLabel: '6000 kg',
    forces: [weight, reaction, unknownForce('P', RIGHT), resistance('1500 N', 0.6), { ...acceleration('a = 0.4 m s^-2', RIGHT), labelSide: 'above' }],
  }),
  'newton-second-box-sliding': () => onSurface('box-sliding', {
    title: 'A box sliding along a rough floor',
    desc: 'A block labelled 5 kilograms on a level floor. An arrow labelled W points down and an arrow labelled R points up. An arrow labelled 12 N points to the left. A dashed arrow labelled v, beside it, shows the box moving to the right.',
    bodyLabel: '5 kg',
    forces: [weight, reaction, resistance('12 N'), velocity('v', RIGHT)],
  }),
  'newton-second-q-cyclist': () => onSurface('q-cyclist', {
    title: 'A cyclist speeding up along a level road',
    desc: 'A block labelled 80 kilograms on a level road. An arrow labelled W points down and an arrow labelled R points up. An arrow labelled 60 N points to the right and an arrow labelled D points to the left. A dotted arrow to the right is labelled a equals 0.5 metres per second squared.',
    bodyLabel: '80 kg',
    forces: [weight, reaction, push('60 N'), unknownForce('D', LEFT), acceleration('a = 0.5 m s^-2', RIGHT)],
  }),
  'newton-second-q-wagon': () => onSurface('q-wagon', {
    title: 'A wagon pushed from both sides',
    desc: 'A block labelled 250 kilograms on smooth rails. An arrow labelled W points down and an arrow labelled R points up. A long arrow labelled 180 N points to the right and a short arrow labelled 60 N points to the left.',
    bodyLabel: '250 kg',
    forces: [weight, reaction, push('180 N', 1.3), resistance('60 N', 0.6)],
  }),
  'newton-second-q-skater': () => onSurface('q-skater', {
    title: 'A skater gliding over ice',
    desc: 'A block labelled 60 kilograms on level ice. An arrow labelled W points down and an arrow labelled R points up. An arrow labelled 15 N points to the left. A dashed arrow labelled v shows the skater moving to the right.',
    bodyLabel: '60 kg',
    forces: [weight, reaction, resistance('15 N'), velocity('v', RIGHT)],
  }),
  'newton-second-q-car-mass': () => onSurface('q-car-mass', {
    title: 'A car with a driving force, a resistance and an acceleration',
    desc: 'A block labelled car on a level road. An arrow labelled W points down and an arrow labelled R points up. A long arrow labelled 3200 N points to the right and a short arrow labelled 800 N points to the left. A dotted arrow to the right is labelled a equals 2 metres per second squared.',
    bodyLabel: 'car',
    forces: [weight, reaction, push('3200 N', 1.4), resistance('800 N', 0.6), acceleration('a = 2 m s^-2', RIGHT)],
  }),
  // ---- lesson 3: vertical motion ----
  'newton-second-crate-cable': () => inAir('crate-cable', {
    title: 'A crate on a cable, accelerating upwards',
    desc: 'A block labelled 180 kilograms. An arrow labelled W points down and an arrow labelled T points up, along the cable. A dotted arrow beside them, labelled a equals 0.6 metres per second squared, shows the acceleration upwards.',
    bodyLabel: '180 kg',
    forces: [{ ...weight, length: 0.6 }, unknownForce('T', UP), acceleration('a = 0.6 m s^-2', UP)],
  }),
  'newton-second-woman-lift': () => onSurface('woman-lift', {
    title: 'A woman standing on the floor of a lift',
    desc: 'A block labelled 60 kilograms on the floor of a lift. An arrow labelled W points down and an arrow labelled R points up. A dotted arrow beside them, labelled a equals 0.8 metres per second squared, shows the acceleration downwards.',
    bodyLabel: '60 kg',
    forces: [weight, { label: 'R', angle: UP, rightAngle: true, unknown: true }, acceleration('a = 0.8 m s^-2', DOWN)],
  }),
  'newton-second-stone-falling': () => inAir('stone-falling', {
    title: 'A stone falling through the air',
    desc: 'A block labelled 3 kilograms. One arrow labelled W points straight down from it, and a dotted arrow beside it, labelled a, shows the acceleration downwards. No other force is drawn.',
    bodyLabel: '3 kg',
    forces: [weight, acceleration('a', DOWN)],
  }),
  'newton-second-load-winched': () => inAir('load-winched', {
    title: 'A load pulled up by a cable',
    desc: 'A block labelled 12 kilograms. An arrow labelled W points down and an arrow labelled 141.6 N points up, along the cable.',
    bodyLabel: '12 kg',
    forces: [weight, { label: '141.6 N', angle: UP, length: 1.2 }],
  }),
  'newton-second-q-bucket': () => inAir('q-bucket', {
    title: 'A bucket pulled up by a rope',
    desc: 'A block labelled 25 kilograms. An arrow labelled W points down and an arrow labelled T points up, along the rope. A dotted arrow beside them, labelled a equals 0.4 metres per second squared, shows the acceleration upwards.',
    bodyLabel: '25 kg',
    forces: [{ ...weight, length: 0.6 }, unknownForce('T', UP), acceleration('a = 0.4 m s^-2', UP)],
  }),
  'newton-second-q-cage': () => inAir('q-cage', {
    title: 'A lift cage lowered on a cable',
    desc: 'A block labelled 450 kilograms. An arrow labelled W points down and an arrow labelled T points up, along the cable. A dotted arrow beside them, labelled a equals 0.8 metres per second squared, shows the acceleration downwards.',
    bodyLabel: '450 kg',
    forces: [weight, unknownForce('T', UP), acceleration('a = 0.8 m s^-2', DOWN)],
  }),
  // ---- lesson 4: constant acceleration ----
  'newton-second-minibus': () => onSurface('minibus', {
    title: 'A minibus with a driving force and a resistance',
    desc: 'A block labelled 1600 kilograms on a level road. An arrow labelled W points down and an arrow labelled R points up. A long arrow labelled 2700 N points to the right and a shorter arrow labelled 1100 N points to the left.',
    bodyLabel: '1600 kg',
    forces: [weight, reaction, push('2700 N', 1.3), resistance('1100 N', 0.7)],
  }),
  'newton-second-sledge-slowing': () => onSurface('sledge-slowing', {
    title: 'A sledge sliding across ice',
    desc: 'A block labelled 40 kilograms on level ice. An arrow labelled W points down and an arrow labelled R points up. An arrow labelled D points to the left. A dashed arrow to the right is labelled u equals 6 metres per second.',
    bodyLabel: '40 kg',
    forces: [weight, reaction, unknownForce('D', LEFT), velocity('u = 6 m s^-1', RIGHT)],
  }),
  'newton-second-lift-from-rest': () => inAir('lift-from-rest', {
    title: 'A lift raised by a cable',
    desc: 'A block labelled 900 kilograms. An arrow labelled W points down and an arrow labelled T points up, along the cable.',
    bodyLabel: '900 kg',
    forces: [{ ...weight, length: 0.6 }, unknownForce('T', UP)],
  }),
  'newton-second-q-box-from-rest': () => onSurface('q-box-from-rest', {
    title: 'A box pushed along a smooth floor',
    desc: 'A block labelled 20 kilograms on a smooth level floor. An arrow labelled W points down and an arrow labelled R points up. An arrow labelled 35 N points to the right.',
    bodyLabel: '20 kg',
    forces: [weight, reaction, push('35 N')],
  }),
  'newton-second-q-truck-braking': () => onSurface('q-truck-braking', {
    title: 'A truck braking',
    desc: 'A block labelled 3000 kilograms on a level road. An arrow labelled W points down and an arrow labelled R points up. An arrow labelled 4500 N points to the left. A dashed arrow to the right is labelled u equals 12 metres per second.',
    bodyLabel: '3000 kg',
    forces: [weight, reaction, resistance('4500 N'), { ...velocity('u = 12 m s^-1', RIGHT), labelSide: 'above' }],
  }),
  'newton-second-q-car-speeding': () => onSurface('q-car-speeding', {
    title: 'A car speeding up',
    desc: 'A block labelled 1200 kilograms on a level road. An arrow labelled W points down and an arrow labelled R points up. An arrow labelled P points to the right and an arrow labelled 400 N points to the left.',
    bodyLabel: '1200 kg',
    forces: [weight, reaction, unknownForce('P', RIGHT), resistance('400 N', 0.6)],
  }),
  // ---- lesson 5: vectors ----
  'newton-second-vector-forces': () => inAir('vector-forces', {
    title: 'Two forces on a particle, drawn to scale',
    desc: 'A dot labelled 4 kilograms seen from above. An arrow labelled 7i minus 2j newtons points to the right and slightly downwards. An arrow labelled 5i plus 6j newtons points to the right and upwards.',
    body: 'particle',
    bodyLabel: '4 kg',
    forces: [
      { label: '(7i - 2j) N', angle: angleOf(7, -2), length: lengthOf(7, -2) },
      { label: '(5i + 6j) N', angle: angleOf(5, 6), length: lengthOf(5, 6) },
    ],
  }),
  'newton-second-vector-unknown': () => inAir('vector-unknown', {
    title: 'A known force and the acceleration of a particle',
    desc: 'A dot labelled 3 kilograms. A solid arrow labelled 5i plus 8j newtons points up and to the right. A dotted arrow labelled 2i minus 4j metres per second squared shows the acceleration, down and to the right. The unknown force is not drawn.',
    body: 'particle',
    bodyLabel: '3 kg',
    forces: [
      { label: '(5i + 8j) N', angle: angleOf(5, 8), length: lengthOf(5, 8) },
      acceleration('(2i - 4j) m s^-2', angleOf(2, -4), 1),
    ],
  }),
  'newton-second-vector-weight': () => inAir('vector-weight', {
    title: 'A particle with its weight, a force and an acceleration',
    desc: 'A dot labelled 2 kilograms. An arrow labelled W points down. A solid arrow labelled 3i plus 30j newtons points almost straight up. A dotted arrow labelled i plus 2.2j metres per second squared shows the acceleration, up and to the right. The other force is not drawn.',
    body: 'particle',
    bodyLabel: '2 kg',
    forces: [
      weight,
      { label: '(3i + 30j) N', angle: angleOf(3, 30), length: 1.4 },
      acceleration('(i + 2.2j) m s^-2', angleOf(1, 2.2), 1),
    ],
  }),
  'newton-second-q-vector-weight': () => inAir('q-vector-weight', {
    title: 'A particle with its weight and one other force',
    desc: 'A dot labelled 2.5 kilograms. An arrow labelled W points down and an arrow labelled 6i plus 40j newtons points almost straight up.',
    body: 'particle',
    bodyLabel: '2.5 kg',
    forces: [weight, { label: '(6i + 40j) N', angle: angleOf(6, 40), length: 1.4 }],
  }),
  // ---- lesson 6: bodies moving together ----
  'newton-second-car-and-trailer': () => onSurface('car-and-trailer', {
    title: 'A car and trailer treated as one particle',
    desc: 'A block labelled 1500 kilograms on a level road. An arrow labelled W points down and an arrow labelled R points up. A long arrow labelled 3300 N points to the right and a short arrow labelled 600 N points to the left. A dotted arrow labelled a shows the acceleration to the right. The tow-bar is not drawn.',
    bodyLabel: '1500 kg',
    forces: [weight, reaction, push('3300 N', 1.4), resistance('600 N', 0.6), acceleration('a', RIGHT)],
  }),
  'newton-second-trailer-alone': () => onSurface('trailer-alone', {
    title: 'The trailer on its own',
    desc: 'A block labelled 300 kilograms on a level road. An arrow labelled W points down and an arrow labelled R points up. An arrow labelled T points to the right, along the tow-bar, and an arrow labelled 200 N points to the left. A dotted arrow labelled a shows the acceleration to the right.',
    bodyLabel: '300 kg',
    forces: [weight, reaction, unknownForce('T', RIGHT), resistance('200 N', 0.6), acceleration('a', RIGHT)],
  }),
  'newton-second-train': () => onSurface('train', {
    title: 'A whole train treated as one particle',
    desc: 'A block labelled train, of mass 50000 kilograms, on level track. An arrow labelled W points down and an arrow labelled R points up. An arrow labelled P points to the right and an arrow labelled 4000 N points to the left. A dotted arrow to the right is labelled a equals 0.2 metres per second squared.',
    bodyLabel: 'train',
    forces: [weight, reaction, unknownForce('P', RIGHT), resistance('4000 N', 0.6), acceleration('a = 0.2 m s^-2', RIGHT)],
  }),
  'newton-second-coaches': () => onSurface('coaches', {
    title: 'The two coaches treated as one particle',
    desc: 'A block labelled coaches, the two coaches together with a mass of 20000 kilograms, on level track. An arrow labelled W points down and an arrow labelled R points up. An arrow labelled T points to the right, the pull of the coupling to the engine, and an arrow labelled 1600 N points to the left. A dotted arrow labelled a shows the acceleration to the right.',
    bodyLabel: 'coaches',
    forces: [weight, reaction, unknownForce('T', RIGHT), resistance('1600 N', 0.6), acceleration('a', RIGHT)],
  }),
  'newton-second-q-caravan': () => onSurface('q-caravan', {
    title: 'A caravan on a tow-bar',
    desc: 'A block labelled caravan, mass 600 kilograms, on a level road. An arrow labelled W points down and an arrow labelled R points up. An arrow labelled T points to the right, along the tow-bar, and an arrow labelled 250 N points to the left. A dotted arrow to the right is labelled a equals 0.8 metres per second squared.',
    bodyLabel: '600 kg',
    forces: [weight, reaction, unknownForce('T', RIGHT), resistance('250 N', 0.6), { ...acceleration('a = 0.8 m s^-2', RIGHT), labelSide: 'above' }],
  }),
  // ---- modelling assumptions ----
  'newton-second-model-smooth': () => onSurface('model-smooth', {
    title: 'A block on a smooth surface',
    desc: 'A block on a smooth level surface. An arrow labelled W points down, an arrow labelled R points up and a long arrow labelled 12 N points to the right. A long dotted arrow labelled a shows the acceleration to the right.',
    bodyLabel: 'block',
    forces: [weight, reaction, push('12 N', 1.3), acceleration('a', RIGHT, 1.2)],
  }),
  'newton-second-model-rough': () => onSurface('model-rough', {
    title: 'A block on a rough surface',
    desc: 'The same block on a rough level surface. An arrow labelled W points down, an arrow labelled R points up and a long arrow labelled 12 N points to the right. A shorter arrow labelled 5 N points to the left. A short dotted arrow labelled a shows a smaller acceleration to the right.',
    bodyLabel: 'block',
    forces: [weight, reaction, push('12 N', 1.3), resistance('5 N', 0.7), acceleration('a', RIGHT, 0.7)],
  }),
  'newton-second-model-trailer': () => onSurface('model-trailer', {
    title: 'A trailer on a light rigid tow-bar',
    desc: 'A block labelled trailer on a level road. An arrow labelled W points down and an arrow labelled R points up. An arrow labelled T points to the right, along the tow-bar, and an arrow labelled D points to the left. A dotted arrow labelled a shows the acceleration to the right.',
    bodyLabel: 'trailer',
    forces: [weight, reaction, unknownForce('T', RIGHT), resistance('D', 0.6), acceleration('a', RIGHT)],
  }),
  // ---- lesson 6: the bodies joined, before one is taken alone ----
  'newton-second-tow-bar': () => inLine('tow-bar', {
    title: 'A car towing a trailer, with the pull of the tow-bar on each',
    desc: 'Two blocks on a level road, joined by a tow-bar. The trailer, 500 kilograms, is behind on the left and the car, 1000 kilograms, is in front on the right. An arrow labelled 3000 N starts on the car and points right. The tow-bar pulls each body towards the other: an arrow labelled T starts on the trailer and points right, and an equal arrow labelled T starts on the car and points left. A dotted arrow labelled a points right.',
    bodies: towedCar, links: [{ gap: 170, tension: 'T' }], acceleration: 'a',
  }),
  'newton-second-tow-bar-system': () => inLine('tow-bar-system', {
    title: 'The car and the trailer taken together as one system',
    desc: 'The same car and trailer, inside one dashed outline labelled system, 1500 kilograms. The two arrows labelled T are both inside the outline and are joined by a bracket labelled internal. Only the arrow labelled 3000 N crosses the outline. A dotted arrow labelled a points right.',
    bodies: towedCar, links: [{ gap: 170, tension: 'T', bracket: 'internal' }], acceleration: 'a', system: { from: 0, to: 1, label: 'system, 1500 kg' },
  }),
  'newton-second-train-bodies': () => inLine('train-bodies', {
    title: 'An engine pulling two coaches, with the forces along the track',
    desc: 'Three blocks joined in a line on a level track: two coaches, each 10000 kilograms, and in front of them on the right an engine, 30000 kilograms. An arrow labelled P starts on the engine and points right. Resistances point left: 2400 N on the engine and 800 N on each coach. At the coupling between the engine and the first coach, an arrow labelled T pulls the coach right and an equal arrow labelled T pulls the engine left. A dotted arrow labelled a points right.',
    bodies: [
      { name: 'coach', mass: '10000 kg', sameNameAllowed: true, forces: [{ label: '800 N', direction: 'left', length: 40 }] },
      { name: 'coach', mass: '10000 kg', sameNameAllowed: true, forces: [{ label: '800 N', direction: 'left', length: 40 }] },
      { name: 'engine', mass: '30000 kg', forces: [{ label: '2400 N', direction: 'left', length: 44 }, { label: 'P', direction: 'right', length: 96, unknown: true }] },
    ],
    links: [{ gap: 92 }, { gap: 116, tension: 'T', length: 48 }], acceleration: 'a',
  }),
  // ---- Low findings: a lift that slows down, the load whose mass is asked, and the "Now you finish it" examples ----
  'newton-second-lift-slowing': () => inAir('lift-slowing', {
    title: 'A lift that is moving up and slowing down',
    desc: 'A block labelled lift. No forces are drawn. A dashed arrow labelled v points up: the lift is moving up. A dotted arrow labelled a points down: the acceleration is the other way, so the lift is slowing down.',
    bodyLabel: 'lift',
    forces: [velocity('v', UP), acceleration('a', DOWN)], // the forces are left out: a question later in the lesson asks which of them is larger
  }),
  'newton-second-load-mass-unknown': () => inAir('load-mass-unknown', {
    title: 'A load of unknown mass raised by a cable',
    desc: 'A block labelled m. An arrow labelled mg points down and a longer arrow labelled 6180 N points up, along the cable. A dotted arrow beside them, labelled a equals 0.5 metres per second squared, shows the acceleration upwards.',
    bodyLabel: 'm',
    forces: [{ label: 'mg', angle: DOWN, unknown: true }, { label: '6180 N', angle: UP, length: 1.3 }, acceleration('a = 0.5 m s^-2', UP)],
  }),
  'newton-second-faded-cart': () => onSurface('faded-cart', {
    title: 'A cart with a resultant force along the floor',
    desc: 'A block labelled cart on a level floor. An arrow labelled W points down and an arrow labelled R points up. An arrow to the right is labelled 54 N, and a dotted arrow to the right is labelled a equals 0.9 metres per second squared.',
    bodyLabel: 'cart',
    forces: [weight, reaction, push('54 N'), acceleration('a = 0.9 m s^-2', RIGHT)],
  }),
  'newton-second-faded-particle-left': () => onSurface('faded-particle-left', {
    title: 'A particle with a resultant force to the left',
    desc: 'A block labelled 5 kilograms on a level surface. An arrow labelled W points down and an arrow labelled R points up. An arrow labelled 15 N points to the left. No acceleration is drawn.',
    bodyLabel: '5 kg',
    forces: [weight, reaction, resistance('15 N')],
  }),
  'newton-second-faded-sledge': () => onSurface('faded-sledge', {
    title: 'A sledge pulled along level snow',
    desc: 'A block labelled 40 kilograms on level snow. An arrow labelled W points down and an arrow labelled R points up. A long arrow labelled 95 N points to the right and a shorter arrow labelled 35 N points to the left. A dotted arrow labelled a points to the right.',
    bodyLabel: '40 kg',
    forces: [weight, reaction, push('95 N', 1.4), resistance('35 N', 0.52), acceleration('a', RIGHT)],
  }),
  'newton-second-faded-lift-raised': () => inAir('faded-lift-raised', {
    title: 'A lift raised by a cable, accelerating upwards',
    desc: 'A block labelled 800 kilograms. An arrow labelled W points down and an arrow labelled T points up, along the cable. A dotted arrow beside them, labelled a equals 0.25 metres per second squared, shows the acceleration upwards.',
    bodyLabel: '800 kg',
    forces: [{ ...weight, length: 0.6 }, unknownForce('T', UP), acceleration('a = 0.25 m s^-2', UP)],
  }),
  'newton-second-faded-trolley-from-rest': () => onSurface('faded-trolley-from-rest', {
    title: 'A trolley on a smooth floor, starting from rest',
    desc: 'A block labelled 90 kilograms on a smooth level floor. An arrow labelled W points down and an arrow labelled R points up. An arrow labelled 36 N points to the right.',
    bodyLabel: '90 kg',
    forces: [weight, reaction, push('36 N')],
  }),
  'newton-second-faded-cyclist-slowing': () => onSurface('faded-cyclist-slowing', {
    title: 'A cyclist slowing down with no pedalling',
    desc: 'A block labelled 75 kilograms on a level road. An arrow labelled W points down and an arrow labelled R points up. An arrow labelled D, the resistance, points to the left. A dashed arrow to the right is labelled u equals 8 metres per second. No force points to the right.',
    bodyLabel: '75 kg',
    forces: [weight, reaction, unknownForce('D', LEFT), velocity('u = 8 m s^-1', RIGHT)],
  }),
  'newton-second-faded-lorry-trailer': () => inLine('faded-lorry-trailer', {
    title: 'A lorry towing a trailer, with the forces along the road',
    desc: 'Two blocks on a level road, joined by a tow-bar. The trailer, 1000 kilograms, is behind on the left and the lorry, 4000 kilograms, is in front on the right. An arrow labelled 6500 N starts on the lorry and points right. Resistances point left: 300 N on the trailer and D on the lorry. An arrow labelled T starts on the trailer and points right, and an equal arrow labelled T starts on the lorry and points left. A dotted arrow labelled a points right.',
    bodies: [
      { name: 'trailer', mass: '1000 kg', forces: [{ label: '300 N', direction: 'left', length: 40 }] },
      { name: 'lorry', mass: '4000 kg', forces: [{ label: '6500 N', direction: 'right', length: 100 }, { label: 'D', direction: 'left', length: 50, unknown: true }] },
    ],
    links: [{ gap: 170, tension: 'T' }], acceleration: 'a',
  }),
};
