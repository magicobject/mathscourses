// Figures for the Friction topic page (src/pages/courses/a-level-mechanics/friction.html).
// Every figure is drawn by forceDiagram() or inclinedPlane() in src/book/mech/figure-lib.mjs, from the numbers it shows,
// so a picture cannot disagree with the working on the page. A force is a solid arrow that starts on the body and points
// the way the force acts; friction is always labelled F, the normal reaction R and the weight W. Velocity is dashed and
// acceleration dotted, so neither is mistaken for a force. A figure on a question carries only the question's given
// values: an unknown force (friction, as a rule) is drawn at one neutral length with a letter, never a number. On a
// slope an angle is measured from the direction UP the slope (frame 'slope'): 0 is up the slope, 90 is the normal
// reaction's direction, 180 is down the slope. Elsewhere directions are degrees anticlockwise from the right.
import { forceDiagram, inclinedPlane, motionGraph, DRAWING_HELPERS } from '../figure-lib.mjs';

const { fmt, esc, wrap, arrowSvg, labelBeyond, keySvg } = DRAWING_HELPERS;

const RIGHT = 0;
const UP = 90;
const LEFT = 180;
const DOWN = 270;

// The forces every figure shares.
const weight = { label: 'W', angle: DOWN };
const reaction = { label: 'R', angle: UP, rightAngle: true };
const unknownReaction = { label: 'R', angle: UP, rightAngle: true, unknown: true };
const push = (label, length = 1) => ({ label, angle: RIGHT, length });
const unknownPush = (label) => ({ label, angle: RIGHT, unknown: true });
/** Friction on a body that is, or would be, sliding to the right: it points left. Its size is never drawn. */
const frictionLeft = { label: 'F', angle: LEFT, unknown: true };
const velocity = (label, angle = RIGHT) => ({ label, angle, kind: 'velocity' });
const acceleration = (label, angle = RIGHT, length) => ({ label, angle, kind: 'acceleration', ...(length ? { length } : {}) });

// On a slope (angles in the slope's frame).
const unknownNormalReaction = { label: 'R', angle: 90, frame: 'slope', rightAngle: true, unknown: true };
/** The weight's length on a slope: shorter on a gentle slope, so the ground does not cut the arrow short. */
const slopeWeightLength = (angle) => (angle <= 15 ? 0.8 : angle <= 25 ? 0.9 : 1);
const slopeWeight = (angle) => ({ ...weight, length: slopeWeightLength(angle) });
/** A normal reaction that is known: cos(theta) times the weight's length, because R = W cos(theta) is smaller than W. */
const slopeReaction = (angle) => ({ label: 'R', angle: 90, frame: 'slope', rightAngle: true, length: Number((slopeWeightLength(angle) * Math.cos((angle * Math.PI) / 180)).toFixed(3)) });
const frictionUpSlope = { label: 'F', angle: 0, frame: 'slope', unknown: true };
const frictionDownSlope = { label: 'F', angle: 180, frame: 'slope', unknown: true };
const alongSlope = (label, direction, extra = {}) => ({ label, angle: direction === 'up' ? 0 : 180, frame: 'slope', ...extra });

/** A body on a level floor, with the forces on it. */
const onFloor = (id, { title, desc, bodyLabel, forces, marks = [] }) => forceDiagram({
  id: `friction-${id}`, title, desc, body: 'block', bodyLabel, surface: 'below', spreadParallel: true, key: forces.some((force) => force.kind), forces, marks,
});

/** The one scale for the horizontal arrows of the three pushed-box pictures, in drawing units per newton. */
const UNITS_PER_NEWTON = 3.2;
/** The greatest friction on that box, mu R = 0.5 times 98 N. */
const GREATEST_FRICTION = 49;

/**
 * The 10 kg box of the first example, pushed with `pushNewtons` while the friction is `frictionNewtons`. The push and the
 * friction are drawn to one scale across all three pictures, which forceDiagram's lengths (0.5 to 1.4) cannot do. W and R
 * are equal, 98 N each, and are not drawn to that scale. `state` is written in the corner; `slides` adds the acceleration.
 */
const pushedBox = (id, { title, desc, pushNewtons, frictionNewtons, state, slides = false }) => {
  const [cx, cy, halfWidth, halfHeight, verticalLength] = [360, 165, 46, 28, 80];
  const floorY = cy + halfHeight;
  const data = (name, angle, kind = 'force') => ` data-force="${esc(name)}" data-angle="${angle}" data-kind="${kind}"`;
  const hatching = Array.from({ length: 23 }, (_, i) => 84 + i * 26)
    .filter((x) => Math.abs(x - 7 - cx) > 16)
    .map((x) => `<line class="ground-hatch" x1="${x}" y1="${floorY + 4}" x2="${x - 14}" y2="${floorY + 20}"/>`).join('');
  const text = (x, y, anchor, words, cls = '') => `<text class="svg-t${cls}" x="${fmt(x)}" y="${y}" text-anchor="${anchor}">${words}</text>`;
  const pieces = [
    `<g class="surface" data-surface="below"><line class="ground" x1="70" y1="${floorY}" x2="650" y2="${floorY}"/>${hatching}</g>`,
    `<rect class="body-block" x="${cx - halfWidth}" y="${cy - halfHeight}" width="${halfWidth * 2}" height="${halfHeight * 2}"/>`,
    text(cx, cy + 7, 'middle', '10 kg', ' small'),
    arrowSvg(cx, floorY, cx, floorY + verticalLength, { data: data('W', 270) }),
    labelBeyond(cx, floorY + verticalLength, 270, 'W'),
    arrowSvg(cx, cy - halfHeight, cx, cy - halfHeight - verticalLength, { data: data('R', 90) }),
    labelBeyond(cx, cy - halfHeight - verticalLength, 90, 'R'),
    arrowSvg(cx + halfWidth, cy, cx + halfWidth + pushNewtons * UNITS_PER_NEWTON, cy, { data: data(`push ${pushNewtons} N`, 0) }),
    text(cx + 20, cy - 40, 'start', `push ${pushNewtons} N`),
    arrowSvg(cx - halfWidth, cy, cx - halfWidth - frictionNewtons * UNITS_PER_NEWTON, cy, { data: data(`friction ${frictionNewtons} N`, 180) }),
    text(cx - 20, cy - 40, 'end', `friction ${frictionNewtons} N`),
    text(40, 40, 'start', state, ' small'),
    slides ? arrowSvg(500, 75, 596, 75, { kind: 'acceleration', data: data('a', 0, 'acceleration') }) + text(612, 83, 'start', 'a', ' alt') + keySvg(['acceleration'], 326) : '',
  ];
  return wrap('forceDiagram', { id: `friction-${id}`, title, desc }, 720, 340, pieces.join(''), ' data-body="block" data-surface="below"');
};

/**
 * A block on a rough slope, with the forces on it: the weight, a normal reaction (known, so shorter than the weight by the
 * factor cos(theta), or unknown), and `others`. `angleLabel` writes a letter or a question mark at the foot instead of the angle.
 */
const onSlope = (id, { title, desc, angle, others, reaction = 'known', angleLabel = null }) => inclinedPlane({
  id: `friction-${id}`, title, desc, angle, spreadParallel: true, ...(id === 'q-down-35' ? { blockAlong: 0.72 } : {}), ...(angleLabel ? { angleLabel } : {}),
  forces: [slopeWeight(angle), reaction === 'known' ? slopeReaction(angle) : unknownNormalReaction, ...others],
});

export const FIGURES = {
  // ---- lesson 1: friction and the limit F <= mu R ----
  'friction-push-20': () => pushedBox('push-20', {
    title: 'A box pushed with 20 N stays at rest',
    desc: 'A block labelled 10 kilograms on a level floor, marked at rest. An arrow labelled W points down and an arrow labelled R points up, equally long. An arrow labelled push 20 N points to the right and an arrow labelled friction 20 N points to the left, the same length as the push. W and R are not drawn to the scale of the push.',
    pushNewtons: 20,
    frictionNewtons: 20,
    state: 'at rest',
  }),
  'friction-push-40': () => pushedBox('push-40', {
    title: 'A box pushed with 40 N stays at rest',
    desc: 'The same block of 10 kilograms, marked at rest. W points down and R points up. An arrow labelled push 40 N points to the right and an arrow labelled friction 40 N points to the left. Both are twice as long as the arrows for 20 N. W and R are not drawn to the scale of the push.',
    pushNewtons: 40,
    frictionNewtons: 40,
    state: 'at rest',
  }),
  'friction-push-60': () => pushedBox('push-60', {
    title: 'A box pushed with 60 N slides',
    desc: 'The same block of 10 kilograms, marked slides. W points down and R points up. An arrow labelled push 60 N points to the right and a shorter arrow labelled friction 49 N points to the left. A dotted arrow labelled a, above and to the right, shows that the box accelerates to the right. W and R are not drawn to the scale of the push.',
    pushNewtons: 60,
    frictionNewtons: GREATEST_FRICTION,
    state: 'slides',
    slides: true,
  }),
  'friction-push-graph': () => motionGraph({
    rightMargin: 150,
    id: 'friction-push-graph',
    title: 'The friction on the box against the push',
    desc: 'A graph of the friction in newtons against the push in newtons. The line starts at 0 and rises so that the friction equals the push, passing through the points (20, 20) and (40, 40). At a push of 49 newtons it reaches its corner, labelled limiting friction, mu R. From there the line is level at 49 newtons, passing through the point (60, 49). The sloping part is labelled at rest and the level part is labelled slides.',
    // A graph of friction against push, drawn by the graph helper: its axes are renamed, and its line is F = push up to mu R, then level.
    kind: 'velocity-time',
    xName: 'push', xUnit: 'N', yName: 'friction', yUnit: 'N',
    points: [[0, 0], [GREATEST_FRICTION, GREATEST_FRICTION], [80, GREATEST_FRICTION]],
    x: [0, 80, 20], y: [0, 60, 20], rightMargin: 140,
    marks: [
      { t: 20, y: 20, label: '' }, { t: 40, y: 40, label: '' }, { t: 60, y: GREATEST_FRICTION, label: '' },
      { t: GREATEST_FRICTION, y: GREATEST_FRICTION, label: 'limiting friction \u03bcR', dx: 0, dy: -18, anchor: 'middle' },
      { t: 30, y: 30, label: 'at rest', dx: 22, dy: 24, style: 'none' },
      { t: 65, y: GREATEST_FRICTION, label: 'slides', dx: 0, dy: 36, anchor: 'middle', style: 'none' },
    ],
  }),
  'friction-crate-pushed': () => onFloor('crate-pushed', {
    title: 'A crate pushed along a rough floor',
    desc: 'A block labelled 25 kilograms on a level floor. An arrow labelled W points down and an arrow labelled R points up. An arrow labelled 80 N points to the right. An arrow labelled F, the friction, points to the left.',
    bodyLabel: '25 kg',
    forces: [weight, reaction, push('80 N', 0.8), frictionLeft],
  }),
  'friction-box-limiting': () => onFloor('box-limiting', {
    title: 'A box on the point of sliding',
    desc: 'A block labelled 15 kilograms on a level floor. An arrow labelled W points down and an arrow labelled R points up. An arrow labelled P points to the right and an arrow labelled F, the friction, points to the left.',
    bodyLabel: '15 kg',
    forces: [weight, reaction, unknownPush('P'), frictionLeft],
  }),
  'friction-q-block': () => onFloor('q-block', {
    title: 'A block pushed until it is about to slip',
    desc: 'A block labelled 7 kilograms on a level floor. An arrow labelled W points down and an arrow labelled R points up. An arrow labelled P points to the right and an arrow labelled F, the friction, points to the left.',
    bodyLabel: '7 kg',
    forces: [weight, reaction, unknownPush('P'), frictionLeft],
  }),
  'friction-q-suitcase': () => onFloor('q-suitcase', {
    title: 'A suitcase pulled along a rough floor',
    desc: 'A block labelled 30 kilograms on a level floor. An arrow labelled W points down and an arrow labelled R points up. An arrow labelled P points to the right and an arrow labelled F, the friction, points to the left.',
    bodyLabel: '30 kg',
    forces: [weight, reaction, unknownPush('P'), frictionLeft],
  }),
  'friction-q-box-pushed': () => onFloor('q-box-pushed', {
    title: 'A box pushed with a horizontal force',
    desc: 'A block labelled 9 kilograms on a level floor. An arrow labelled W points down and an arrow labelled R points up. An arrow labelled 38 N points to the right and an arrow labelled F, the friction, points to the left.',
    bodyLabel: '9 kg',
    forces: [weight, reaction, push('38 N', 0.8), frictionLeft],
  }),
  // ---- lesson 2: rough horizontal surfaces ----
  'friction-trolley-pushed': () => onFloor('trolley-pushed', {
    title: 'A trolley pushed along a rough floor',
    desc: 'A block labelled 30 kilograms on a level floor. An arrow labelled W points down and an arrow labelled R points up. A long arrow labelled 150 N points to the right and an arrow labelled F, the friction, points to the left. A dotted arrow labelled a shows the acceleration to the right.',
    bodyLabel: '30 kg',
    forces: [weight, reaction, push('150 N', 1.3), frictionLeft, acceleration('a', RIGHT)],
  }),
  'friction-box-sliding': () => onFloor('box-sliding', {
    title: 'A plate sliding to a stop on a rough table',
    desc: 'A block labelled 1.5 kilograms on a level table. An arrow labelled W points down, an arrow labelled R points up and an arrow labelled F, the friction, points to the left. A dashed arrow labelled v shows the plate moving to the right. No other horizontal force acts.',
    bodyLabel: '1.5 kg',
    forces: [weight, reaction, frictionLeft, velocity('v')],
  }),
  'friction-sack-pulled': () => onFloor('sack-pulled', {
    title: 'A sack pulled by a rope above the horizontal',
    desc: 'A block labelled 20 kilograms on a level floor. An arrow labelled W points down and an arrow labelled R points up, a little shorter than W. An arrow labelled 60 N points to the right and upwards at 40 degrees above the horizontal, with the angle marked. An arrow labelled F, the friction, points to the left.',
    bodyLabel: '20 kg',
    forces: [weight, { ...reaction, length: 0.87 }, { label: '60 N', angle: 40 }, frictionLeft],
    marks: [{ from: 0, to: 40, label: '40\u00b0' }],
  }),
  'friction-q-block-pushed': () => onFloor('q-block-pushed', {
    title: 'A block pushed along a rough floor',
    desc: 'A block labelled 8 kilograms on a level floor. An arrow labelled W points down and an arrow labelled R points up. An arrow labelled 40 N points to the right and an arrow labelled F, the friction, points to the left. A dotted arrow labelled a shows the acceleration to the right.',
    bodyLabel: '8 kg',
    forces: [weight, reaction, push('40 N'), frictionLeft, acceleration('a', RIGHT)],
  }),
  'friction-q-puck': () => onFloor('q-puck', {
    title: 'A puck sliding across a rough floor',
    desc: 'A block labelled 0.4 kilograms on a level floor. An arrow labelled W points down, an arrow labelled R points up and an arrow labelled F, the friction, points to the left. A dashed arrow labelled v shows the puck moving to the right.',
    bodyLabel: '0.4 kg',
    forces: [weight, reaction, frictionLeft, velocity('v')],
  }),
  'friction-q-crate-stopping': () => onFloor('q-crate-stopping', {
    title: 'A crate sliding to rest',
    desc: 'A block labelled 8 kilograms on a level floor. An arrow labelled W points down, an arrow labelled R points up and an arrow labelled F, the friction, points to the left. A dashed arrow labelled u equals 8 metres per second shows the crate moving to the right.',
    bodyLabel: '8 kg',
    forces: [weight, reaction, frictionLeft, velocity('u = 8 m s^-1')],
  }),
  'friction-q-box-shoved': () => onFloor('q-box-shoved', {
    title: 'A box pushed along and pressed down',
    desc: 'A block labelled 12 kilograms on a level floor. An arrow labelled W points down and a longer arrow labelled R points up. An arrow labelled 50 N points to the right and an arrow labelled 25 N points down. An arrow labelled F, the friction, points to the left.',
    bodyLabel: '12 kg',
    forces: [{ ...weight, length: 0.7, labelSide: 'left' }, unknownReaction, push('50 N', 0.6), { label: '25 N', angle: DOWN, length: 0.5, labelSide: 'right' }, frictionLeft],
  }),
  'friction-q-sled': () => onFloor('q-sled', {
    title: 'A sled pulled at a steady speed',
    desc: 'A block labelled 35 kilograms on level snow. An arrow labelled W points down and an arrow labelled R points up. An arrow labelled 56 N points to the right and an arrow labelled F, the friction, points to the left. A dashed arrow labelled v shows the sled moving to the right at a steady speed.',
    bodyLabel: '35 kg',
    forces: [weight, reaction, push('56 N', 0.8), frictionLeft, velocity('v')],
  }),
  // ---- lesson 3: rough slopes, at rest ----
  'friction-slope-parts': () => inclinedPlane({
    id: 'friction-slope-parts',
    blockAlong: 0.6,
    slopeLength: 620,
    title: 'The weight of a block on a slope, split into two parts',
    desc: 'A block labelled 2 kilograms on a slope at 30 degrees, marked theta at the foot. Solid arrows: W straight down, R away from the slope at a right angle to it, and F, the friction, up the slope. Two dashed arrows are the parts of W, not extra forces: W sine theta down the slope, as long as F, and W cosine theta into the slope, as long as R. The angle between W and the dashed arrow into the slope is also marked theta.',
    angle: 30,
    angleLabel: '\u03b8',
    bodyLabel: '2 kg',
    forces: [
      { ...slopeWeight(30), labelSide: 'left' }, { ...slopeReaction(30), rightAngle: false }, { label: 'F', angle: 0, frame: 'slope', length: 0.5 },
      { label: 'W sin \u03b8', angle: 180, frame: 'slope', length: 0.5, kind: 'motion' },
      { label: 'W cos \u03b8', angle: 270, frame: 'slope', length: slopeReaction(30).length, kind: 'motion' },
    ],
    marks: [{ from: 270, to: 300, frame: 'page', label: '\u03b8', radius: 70 }],
  }),
  'friction-block-slope': () => onSlope('block-slope', {
    title: 'A block on a rough slope',
    desc: 'A block on a slope at 30 degrees to the horizontal, the angle marked at the foot. An arrow labelled W points straight down. An arrow labelled R points away from the slope, at a right angle to it. An arrow labelled F, the friction, points up the slope.',
    angle: 30,
    others: [frictionUpSlope],
  }),
  'friction-box-ramp': () => onSlope('box-ramp', {
    title: 'A box at rest on a rough ramp',
    desc: 'A block on a ramp at 20 degrees to the horizontal, the angle marked at the foot. An arrow labelled W points straight down. An arrow labelled R points away from the ramp, at a right angle to it. An arrow labelled F, the friction, points up the ramp.',
    angle: 20,
    others: [frictionUpSlope],
  }),
  'friction-slope-limiting': () => onSlope('slope-limiting', {
    title: 'A block on the point of slipping',
    desc: 'A block on a slope at 28 degrees to the horizontal, the angle marked at the foot. An arrow labelled W points straight down. An arrow labelled R points away from the slope, at a right angle to it. An arrow labelled F, the friction, points up the slope.',
    angle: 28,
    others: [frictionUpSlope],
  }),
  'friction-q-slope-skier': () => onSlope('q-slope-skier', {
    title: 'A toboggan resting on a snowy slope',
    desc: 'A block on a slope at 40 degrees to the horizontal, the angle marked at the foot. An arrow labelled W points straight down. An arrow labelled R points away from the slope, at a right angle to it. An arrow labelled F, the friction, points up the slope.',
    angle: 40,
    others: [frictionUpSlope],
  }),
  'friction-q-slope-tray': () => onSlope('q-slope-tray', {
    title: 'A tile on a tilted tray',
    desc: 'A block on a slope at 25 degrees to the horizontal, the angle marked at the foot. An arrow labelled W points straight down. An arrow labelled R points away from the slope, at a right angle to it. An arrow labelled F, the friction, points up the slope.',
    angle: 25,
    others: [frictionUpSlope],
  }),
  'friction-q-slope-limiting': () => onSlope('q-slope-limiting', {
    title: 'A block on the point of slipping down a slope',
    desc: 'A block on a slope at 38 degrees to the horizontal, the angle marked at the foot. An arrow labelled W points straight down. An arrow labelled R points away from the slope, at a right angle to it. An arrow labelled F, the friction, points up the slope.',
    angle: 38,
    reaction: 'unknown', others: [frictionUpSlope],
  }),
  'friction-q-slope-suitcase': () => onSlope('q-slope-suitcase', {
    title: 'A suitcase at rest on a ramp',
    desc: 'A block on a ramp at 18 degrees to the horizontal, the angle marked at the foot. An arrow labelled W points straight down. An arrow labelled R points away from the ramp, at a right angle to it. An arrow labelled F, the friction, points up the ramp.',
    angle: 18,
    others: [frictionUpSlope],
  }),
  // ---- lesson 4: rough slopes, sliding ----
  'friction-block-sliding-down': () => onSlope('block-sliding-down', {
    title: 'A block sliding down a rough slope',
    desc: 'A block on a slope at 30 degrees to the horizontal, the angle marked at the foot. An arrow labelled W points straight down, an arrow labelled R points away from the slope at a right angle to it and an arrow labelled F, the friction, points up the slope. A dotted arrow labelled a, down the slope, shows the acceleration.',
    angle: 30,
    others: [frictionUpSlope, alongSlope('a', 'down', { kind: 'acceleration', length: 0.8 })],
  }),
  'friction-parcel-pulled-up': () => onSlope('parcel-pulled-up', {
    title: 'A parcel pulled up a rough ramp',
    desc: 'A block on a ramp at 15 degrees to the horizontal, the angle marked at the foot. An arrow labelled W points straight down and an arrow labelled R points away from the ramp at a right angle to it. An arrow labelled 70 N points up the ramp and an arrow labelled F, the friction, points down the ramp. A dotted arrow labelled a, up the ramp, shows the acceleration.',
    angle: 15,
    others: [alongSlope('70 N', 'up', { length: 0.6 }), frictionDownSlope, alongSlope('a', 'up', { kind: 'acceleration', length: 0.8 })],
  }),
  'friction-particle-up-slows': () => onSlope('particle-up-slows', {
    title: 'A particle sliding up a rough slope',
    desc: 'A block on a slope at 25 degrees to the horizontal, the angle marked at the foot. An arrow labelled W points straight down, an arrow labelled R points away from the slope at a right angle to it and an arrow labelled F, the friction, points down the slope. A dashed arrow labelled v shows the particle moving up the slope.',
    angle: 25,
    others: [frictionDownSlope, alongSlope('v', 'up', { kind: 'velocity' })],
  }),
  'friction-q-down-42': () => onSlope('q-down-42', {
    title: 'A block sliding down a rough slope',
    desc: 'A block on a slope at 42 degrees to the horizontal, the angle marked at the foot. An arrow labelled W points straight down, an arrow labelled R points away from the slope at a right angle to it and an arrow labelled F, the friction, points up the slope. A dotted arrow labelled a, down the slope, shows the acceleration.',
    angle: 42,
    others: [frictionUpSlope, alongSlope('a', 'down', { kind: 'acceleration', length: 0.8 })],
  }),
  'friction-q-hauled-up': () => onSlope('q-hauled-up', {
    title: 'A sledge hauled up a snowy hill',
    desc: 'A block on a slope at 25 degrees to the horizontal, the angle marked at the foot. An arrow labelled W points straight down and an arrow labelled R points away from the slope at a right angle to it. An arrow labelled 150 N points up the slope and an arrow labelled F, the friction, points down the slope. A dotted arrow labelled a, up the slope, shows the acceleration.',
    angle: 25,
    others: [alongSlope('150 N', 'up', { length: 0.7, labelSide: 'right' }), frictionDownSlope, alongSlope('a', 'up', { kind: 'acceleration', length: 0.8 })],
  }),
  'friction-q-down-35': () => onSlope('q-down-35', {
    title: 'A block sliding down a slope with a known acceleration',
    desc: 'A block on a slope at 35 degrees to the horizontal, the angle marked at the foot. An arrow labelled W points straight down, an arrow labelled R points away from the slope at a right angle to it and an arrow labelled F, the friction, points up the slope. A dotted arrow labelled a equals 2.5 metres per second squared, down the slope, shows the acceleration.',
    angle: 35,
    others: [frictionUpSlope, alongSlope('a = 2.5 m s^-2', 'down', { kind: 'acceleration', length: 0.5, labelSide: 'above' })],
  }),
  'friction-q-up-20': () => onSlope('q-up-20', {
    title: 'A block projected up a rough slope',
    desc: 'A block on a slope at 20 degrees to the horizontal, the angle marked at the foot. An arrow labelled W points straight down, an arrow labelled R points away from the slope at a right angle to it and an arrow labelled F, the friction, points down the slope. A dashed arrow labelled u equals 6 metres per second shows the block moving up the slope.',
    angle: 20,
    others: [frictionDownSlope, alongSlope('u = 6 m s^-1', 'up', { kind: 'velocity', length: 0.6, labelSide: 'above' })],
  }),
  'friction-q-released': () => onSlope('q-released', {
    title: 'A block released from rest on a rough slope',
    desc: 'A block on a slope at 32 degrees to the horizontal, the angle marked at the foot. An arrow labelled W points straight down, an arrow labelled R points away from the slope at a right angle to it and an arrow labelled F, the friction, points up the slope.',
    angle: 32,
    others: [frictionUpSlope],
  }),
  // ---- lesson 5: the contact force ----
  'friction-block-components': () => onFloor('block-components', {
    title: 'A block pushed gently on a rough floor, with the reaction and the friction',
    desc: 'A block labelled 5 kilograms on a level floor. An arrow labelled W points down. An arrow labelled R points up, as long as W. An arrow labelled 12 N points to the right, and a short arrow labelled F, the friction, points to the left, as long as the push.',
    bodyLabel: '5 kg',
    forces: [{ ...weight, length: 1.3 }, { ...reaction, length: 1.3 }, push('12 N', 0.5), { label: 'F', angle: LEFT, length: 0.5 }],
  }),
  'friction-block-contact': () => onFloor('block-contact', {
    title: 'The same block, with the contact force instead of R and F',
    desc: 'The same block labelled 5 kilograms. An arrow labelled W points down and an arrow labelled 12 N points to the right. One long arrow labelled C, the contact force, points up and to the left, a little longer than W. The angle alpha between C and the line of the friction is marked. C replaces R and F.',
    bodyLabel: '5 kg',
    forces: [{ ...weight, length: 1.3 }, push('12 N', 0.5), { label: 'C', angle: 104, length: 1.34 }],
    marks: [{ from: 104, to: 180, label: '\u03b1' }],
  }),
  'friction-block-slope-35': () => onSlope('block-slope-35', {
    title: 'A block at rest on a rough slope, with the reaction and the friction',
    desc: 'A block on a slope at 35 degrees to the horizontal, the angle marked at the foot. An arrow labelled W points straight down, an arrow labelled R points away from the slope at a right angle to it, and an arrow labelled F, the friction, points up the slope.',
    angle: 35,
    reaction: 'unknown', others: [frictionUpSlope],
  }),
  'friction-block-slope-contact': () => inclinedPlane({
    id: 'friction-block-slope-contact',
    title: 'The same block on the slope, with the contact force',
    desc: 'A block on a slope at 35 degrees to the horizontal, the angle marked at the foot. An arrow labelled W points straight down and an arrow of the same length labelled C, the contact force, points straight up. C replaces the normal reaction and the friction.',
    angle: 35,
    forces: [slopeWeight(35), { label: 'C', angle: UP, length: slopeWeightLength(35) }],
  }),
  // ---- modelling assumptions ----
  'friction-model-smooth': () => onFloor('model-smooth', {
    title: 'A block on a smooth surface',
    desc: 'A block on a smooth level surface. An arrow labelled W points down, an arrow labelled R points up and an arrow labelled 12 N points to the right. A long dotted arrow labelled a shows the acceleration to the right. There is no friction.',
    bodyLabel: 'block',
    forces: [weight, reaction, push('12 N', 1.3), acceleration('a', RIGHT, 1.2)],
  }),
  'friction-model-rough': () => onFloor('model-rough', {
    title: 'A block on a rough surface',
    desc: 'The same block on a rough level surface. An arrow labelled W points down, an arrow labelled R points up and an arrow labelled 12 N points to the right. An arrow labelled F, the friction, points to the left. A shorter dotted arrow labelled a shows a smaller acceleration to the right.',
    bodyLabel: 'block',
    forces: [weight, reaction, push('12 N', 1.3), { label: 'F', angle: LEFT, length: 0.7 }, acceleration('a', RIGHT, 0.7)],
  }),
  'friction-model-slope': () => onSlope('model-slope', {
    title: 'A block at rest on a rough slope',
    desc: 'A block on a slope at 30 degrees to the horizontal, the angle marked at the foot. An arrow labelled W points straight down, an arrow labelled R points away from the slope at a right angle to it, and an arrow labelled F, the friction, points up the slope.',
    angle: 30,
    others: [frictionUpSlope],
  }),
  // ---- flip it ----
  'friction-trolley-flip': () => onFloor('trolley-flip', {
    title: 'A trolley on the point of moving',
    desc: 'A block labelled 50 kilograms on a level floor. An arrow labelled W points down and an arrow labelled R points up. An arrow labelled 147 N points to the right and an arrow labelled F, the friction, points to the left.',
    bodyLabel: '50 kg',
    forces: [weight, reaction, push('147 N', 0.8), frictionLeft],
  }),
  'friction-block-pulled-flip': () => onSlope('block-pulled-flip', {
    title: 'A block on the point of sliding up a slope',
    desc: 'A block on a slope at 30 degrees to the horizontal, the angle marked at the foot. An arrow labelled W points straight down and an arrow labelled R points away from the slope at a right angle to it. An arrow labelled 100 N points up the slope and an arrow labelled F, the friction, points down the slope.',
    angle: 30,
    others: [alongSlope('100 N', 'up', { length: 0.85 }), frictionDownSlope],
  }),
  'friction-q-box-flip': () => onFloor('q-box-flip', {
    title: 'A box on the point of sliding',
    desc: 'A block on a level floor. An arrow labelled W points down and an arrow labelled R points up. An arrow labelled 36 N points to the right and an arrow labelled F, the friction, points to the left.',
    bodyLabel: 'box',
    forces: [weight, unknownReaction, push('36 N', 0.8), frictionLeft],
  }),
  'friction-q-sledge-flip': () => onSlope('q-sledge-flip', {
    title: 'A sledge pulled up a slope',
    desc: 'A block on a slope at 25 degrees to the horizontal, the angle marked at the foot. An arrow labelled W points straight down and an arrow labelled R points away from the slope at a right angle to it. An arrow labelled 40 N points up the slope and an arrow labelled F, the friction, points down the slope. A dotted arrow labelled a equals 1.5 metres per second squared, up the slope, shows the acceleration.',
    angle: 25,
    others: [alongSlope('40 N', 'up', { length: 0.9, labelSide: 'below' }), frictionDownSlope, alongSlope('a = 1.5 m s^-2', 'up', { kind: 'acceleration', length: 0.6, labelSide: 'above' })],
  }),
  // ---- more question figures: the angle is a question mark, or the slope is given ----
  'friction-q-steepest': () => onSlope('q-steepest', {
    title: 'A body resting on a rough slope at an angle to be found',
    desc: 'A block on a slope whose angle at the foot is marked with a question mark. An arrow labelled W points straight down, an arrow labelled R points away from the slope at a right angle to it and an arrow labelled F, the friction, points up the slope.',
    angle: 30,
    angleLabel: '?',
    reaction: 'unknown',
    others: [frictionUpSlope],
  }),
  'friction-q-slide-time': () => onSlope('q-slide-time', {
    title: 'A block released from rest on a rough slope',
    desc: 'A block on a slope at 30 degrees to the horizontal, the angle marked at the foot. An arrow labelled W points straight down, an arrow labelled R points away from the slope at a right angle to it and an arrow labelled F, the friction, points up the slope.',
    angle: 30,
    reaction: 'unknown',
    others: [frictionUpSlope],
  }),
  // ---- exam style ----
  'friction-exam-crate': () => onFloor('exam-crate', {
    title: 'A crate pulled by a rope',
    desc: 'A block labelled 28 kilograms on a level floor. An arrow labelled W points down and an arrow labelled R points up. An arrow labelled T points to the right and upwards at 25 degrees above the horizontal, with the angle marked. An arrow labelled F, the friction, points to the left.',
    bodyLabel: '28 kg',
    forces: [weight, unknownReaction, { label: 'T', angle: 25, unknown: true }, frictionLeft],
    marks: [{ from: 0, to: 25, label: '25\u00b0' }],
  }),
  'friction-exam-parcel': () => onSlope('exam-parcel', {
    title: 'A parcel on a rough slope',
    desc: 'A block on a slope at 26 degrees to the horizontal, the angle marked at the foot. An arrow labelled W points straight down, an arrow labelled R points away from the slope at a right angle to it and an arrow labelled F, the friction, points up the slope.',
    angle: 26,
    reaction: 'unknown', others: [frictionUpSlope],
  }),
  // ---- Low findings: the "Now you finish it" examples of lessons 1 to 4, and limiting friction in lesson 5 ----
  'friction-faded-trunk': () => onFloor('faded-trunk', {
    title: 'A trunk at rest on a rough floor',
    desc: 'A block labelled 40 kilograms on a level floor. An arrow labelled W points down and an arrow labelled R points up. Nothing pushes the trunk along the floor, so no friction is drawn.',
    bodyLabel: '40 kg',
    forces: [weight, reaction],
  }),
  'friction-faded-sled': () => onFloor('faded-sled', {
    title: 'A sled on level snow, pulled by a horizontal rope',
    desc: 'A block labelled 18 kilograms on level snow. An arrow labelled W points down and an arrow labelled R points up. An arrow labelled 30 N points to the right and an arrow labelled F, the friction, points to the left. No motion is drawn.',
    bodyLabel: '18 kg',
    forces: [weight, reaction, push('30 N'), frictionLeft],
  }),
  'friction-faded-wagon': () => onFloor('faded-wagon', {
    title: 'A wagon pushed along rough rails',
    desc: 'A block labelled 40 kilograms on level rails. An arrow labelled W points down and an arrow labelled R points up. A long arrow labelled 150 N points to the right and an arrow labelled F, the friction, points to the left. A dotted arrow labelled a shows the acceleration to the right.',
    bodyLabel: '40 kg',
    forces: [weight, reaction, push('150 N', 1.3), frictionLeft, acceleration('a', RIGHT)],
  }),
  'friction-faded-box-rope': () => onFloor('faded-box-rope', {
    title: 'A box dragged by a rope at 30 degrees above the horizontal',
    desc: 'A block labelled 10 kilograms on a level floor. An arrow labelled W points down and an arrow labelled R points up. An arrow labelled 40 N points to the right and upwards at 30 degrees above the horizontal, with the angle marked.',
    bodyLabel: '10 kg',
    forces: [weight, unknownReaction, { label: '40 N', angle: 30 }],
    marks: [{ from: 0, to: 30, label: '30\u00b0' }],
  }),
  'friction-faded-crate-ramp': () => onSlope('faded-crate-ramp', {
    title: 'A crate on a rough loading ramp',
    desc: 'A block on a ramp at 15 degrees to the horizontal, the angle marked at the foot. An arrow labelled W points straight down, an arrow labelled R points away from the ramp at a right angle to it, and an arrow labelled F, the friction, points up the ramp.',
    angle: 15,
    reaction: 'unknown', others: [frictionUpSlope],
  }),
  'friction-faded-box-ramp': () => onSlope('faded-box-ramp', {
    title: 'A box at rest on a rough ramp at 24 degrees',
    desc: 'A block on a ramp at 24 degrees to the horizontal, the angle marked at the foot. An arrow labelled W points straight down, an arrow labelled R points away from the ramp at a right angle to it, and an arrow labelled F, the friction, points up the ramp.',
    angle: 24,
    reaction: 'unknown', others: [frictionUpSlope],
  }),
  'friction-faded-crate-sliding': () => onSlope('faded-crate-sliding', {
    title: 'A crate sliding down a rough slope',
    desc: 'A block on a slope at 20 degrees to the horizontal, the angle marked at the foot. An arrow labelled W points straight down, an arrow labelled R points away from the slope at a right angle to it and an arrow labelled F, the friction, points up the slope. A dotted arrow labelled a, down the slope, shows the acceleration.',
    angle: 20,
    reaction: 'unknown', others: [frictionUpSlope, alongSlope('a', 'down', { kind: 'acceleration', length: 0.8 })],
  }),
  'friction-faded-steady-speed': () => onSlope('faded-steady-speed', {
    title: 'A box sliding down a rough slope at a constant speed',
    desc: 'A block on a slope at 33 degrees to the horizontal, the angle marked at the foot. An arrow labelled W points straight down, an arrow labelled R points away from the slope at a right angle to it and an arrow labelled F, the friction, points up the slope. A dashed arrow labelled v shows the box moving down the slope. There is no acceleration arrow.',
    angle: 33,
    reaction: 'unknown', others: [frictionUpSlope, alongSlope('v', 'down', { kind: 'velocity', length: 0.8 })],
  }),
  'friction-block-about-to-slide': () => onFloor('block-about-to-slide', {
    title: 'A block on the point of sliding along a rough floor',
    desc: 'A block labelled 4.5 kilograms on a level floor. An arrow labelled W points down and an arrow labelled R points up. An arrow labelled P, the push, points to the right and an arrow labelled F, the friction, points to the left.',
    bodyLabel: '4.5 kg',
    forces: [weight, reaction, unknownPush('P'), frictionLeft],
  }),
};
