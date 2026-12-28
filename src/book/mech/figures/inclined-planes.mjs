// Figures for the Smooth inclined planes topic page (src/pages/courses/a-level-mechanics/inclined-planes.html).
// Every figure is drawn by inclinedPlane() or forceDiagram() in src/book/mech/figure-lib.mjs from the numbers it shows,
// so a picture cannot disagree with the working on the page. A force is a solid arrow that starts on the block. A part
// (component) of the weight is a dashed arrow, drawn to the same scale as the weight, so the parts really are
// W sin(theta) and W cos(theta) of it. Acceleration is dotted with a double head and velocity is dashed, each beside
// the forces, so neither is mistaken for a force. A figure on a question carries only the question's given values: an
// unknown force is drawn at one neutral length with a letter, never a number. The slope rises to the right. In the
// slope's own frame an angle of 0 is up the slope, 90 away from it, 180 down the slope and 270 into it.
import { inclinedPlane, forceDiagram, DRAWING_HELPERS } from '../figure-lib.mjs';

const radians = (degrees) => (degrees * Math.PI) / 180;
/** An arrow length for the library: a multiple of its standard length, to two decimal places, kept between 0.5 and 1.4. */
const drawn = (length) => Math.min(1.4, Math.max(0.5, Math.round(length * 100) / 100));
const sinOf = (degrees) => Math.sin(radians(degrees));
const cosOf = (degrees) => Math.cos(radians(degrees));

const UP_SLOPE = 0;
const AWAY_FROM_SLOPE = 90;
const DOWN_SLOPE = 180;
const INTO_SLOPE = 270;
const HORIZONTAL = 0;
const VERTICAL_DOWN = 270;

const weight = (length, label = 'W', extra = {}) => ({ label, angle: VERTICAL_DOWN, ...(length === undefined ? {} : { length }), ...extra });
const reaction = (length, extra = {}) => ({ label: 'R', angle: AWAY_FROM_SLOPE, frame: 'slope', rightAngle: true, ...(length === undefined ? {} : { length }), ...extra });
const alongSlope = (label, direction, length, extra = {}) => ({ label, angle: direction, frame: 'slope', ...(length === undefined ? {} : { length }), ...extra });
const horizontalPush = (label, length, extra = {}) => ({ label, angle: HORIZONTAL, ...(length === undefined ? {} : { length }), ...extra });
const acceleration = (direction, label = 'a') => ({ label, angle: direction, frame: 'slope', kind: 'acceleration' });
const velocity = (direction, label) => ({ label, angle: direction, frame: 'slope', kind: 'velocity' });
/** The two parts of a weight drawn with length `weightLength`: along the slope and into it, dashed, to the same scale. */
// A number for the weight (49) is a force in newtons, so its parts carry the unit too; a letter (W) does not.
const partsOfWeight = (angle, weightLength, weightText = 'W', { sinSide } = {}) => {
  const unit = /^\d/.test(weightText) ? ' N' : '';
  return [
    alongSlope(`${weightText} sin ${angle}\u00b0${unit}`, DOWN_SLOPE, drawn(weightLength * sinOf(angle)), { kind: 'motion', ...(sinSide ? { labelSide: sinSide } : {}) }),
    alongSlope(`${weightText} cos ${angle}\u00b0${unit}`, INTO_SLOPE, drawn(weightLength * cosOf(angle)), { kind: 'motion' }),
  ];
};
const unknown = { unknown: true };

/** Slopes drawn longer, or with the block elsewhere on them, so the labels around the block are clear of the lines. */
const SLOPE_ROOM = Object.freeze({
  'faded-parts-38': { blockAlong: 0.72 }, 'q-horizontal-40': { blockAlong: 0.64 }, 'ratio-37': { blockAlong: 0.68 },
  'faded-perp-40': { slopeLength: 540, blockAlong: 0.55 }, 'gentle-25': { slopeLength: 600, blockAlong: 0.55 }, 'steep-55': { slopeLength: 600, headroom: 60, blockAlong: 0.45 }, 'weight-parts': { slopeLength: 680, blockAlong: 0.5 },
});
const slope = (name, angle, forces, title, desc, extra = {}) => inclinedPlane({ id: `inclined-planes-${name}`, angle, forces, title, desc, ...SLOPE_ROOM[name], ...extra });

/** The right-angled triangle for an angle given by its sine, `opposite` over `longest`. The third side is written as a question mark. */
function sineTriangle({ id, title, desc, opposite, longest }) {
  const [unit, footX, footY] = [70, 190, 250];
  const [cornerX, topY] = [footX + Math.sqrt(longest ** 2 - opposite ** 2) * unit, footY - opposite * unit];
  const [arcRadius, square] = [70, 26];
  const angle = Math.asin(opposite / longest);
  const { fmt, wrap } = DRAWING_HELPERS;
  const words = (x, y, text, anchor = 'middle') => `<text class="svg-t" x="${fmt(x)}" y="${fmt(y)}" text-anchor="${anchor}">${text}</text>`;
  return wrap('sineTriangle', { id, title, desc }, 720, footY + 56, [
    `<path class="body-block" data-opposite="${opposite}" data-longest="${longest}" d="M${footX} ${footY} L${fmt(cornerX)} ${footY} L${fmt(cornerX)} ${topY} Z"/>`,
    `<polyline class="angle-mark" data-corner="right" points="${fmt(cornerX - square)},${footY} ${fmt(cornerX - square)},${footY - square} ${fmt(cornerX)},${footY - square}"/>`,
    `<path class="angle-mark" d="M${footX + arcRadius} ${footY} A${arcRadius} ${arcRadius} 0 0 0 ${fmt(footX + arcRadius * Math.cos(angle))} ${fmt(footY - arcRadius * Math.sin(angle))}"/>`,
    words(footX + 92, footY - 18, '\u03b8'), words((footX + cornerX) / 2 - 18, (footY + topY) / 2 - 14, longest, 'end'), words(cornerX + 18, (footY + topY) / 2 + 8, opposite, 'start'), words((footX + cornerX) / 2, footY + 36, '?'),
  ].join(''));
}

export const FIGURES = {
  'inclined-planes-ratio-triangle': () => sineTriangle({
    id: 'inclined-planes-ratio-triangle', opposite: 3, longest: 5,
    title: 'A right-angled triangle with the angle theta, where sin theta is 3 over 5',
    desc: 'A right-angled triangle with the angle theta at its left foot and the right angle at its right foot. The side opposite theta, which is upright, is 3. The longest side, which slopes, is 5. The level side at the bottom is labelled with a question mark.',
  }),
  // ---- lesson 1: the weight along and across a slope ----
  'inclined-planes-weight-parts': () => slope('weight-parts', 30, [weight(1.2, '49 N'), reaction(drawn(1.2 * cosOf(30))), ...partsOfWeight(30, 1.2, '49')],
    'A block on a smooth slope at 30 degrees, with its weight split into two parts',
    'A slope at 30 degrees with a block on it. A solid arrow labelled 49 N points straight down and a solid arrow labelled R points away from the slope at a right angle to it. Two dashed arrows show the parts of the weight: one labelled 49 sin 30 degrees newtons points down the slope, and one labelled 49 cos 30 degrees newtons points into the slope, as long as R.'),
  'inclined-planes-angle-theta': () => forceDiagram({
    id: 'inclined-planes-angle-theta',
    body: 'particle',
    forces: [{ label: 'W', angle: 270, length: 1.2 }, { label: 'W sin \u03b8', angle: 210, kind: 'motion', length: drawn(1.2 * sinOf(30)) }, { label: 'W cos \u03b8', angle: 300, kind: 'motion', length: drawn(1.2 * cosOf(30)) }],
    marks: [{ from: 210, to: 300, label: '', right: true }, { from: 270, to: 300, label: '\u03b8' }],
    title: 'The weight and its two parts, with the angle theta between the weight and the part into the slope',
    desc: 'A dot with a solid arrow labelled W pointing straight down. Two dashed arrows leave the dot at a right angle to each other: one labelled W sin theta points down and to the left, along a slope, and one labelled W cos theta points down and to the right, into the slope. A small square marks their right angle, and an arc labelled theta marks the angle between the weight and the arrow labelled W cos theta.',
  }),
  'inclined-planes-parts-35': () => slope('parts-35', 35, [weight(1.3, 'W', { labelSide: 'left' }), reaction(drawn(1.3 * cosOf(35))), ...partsOfWeight(35, 1.3).map((part) => (part.angle === INTO_SLOPE ? { ...part, labelSide: 'below' } : part))], // the cos label goes below its tip: to the right it would touch the slope's upright edge
    'A box on a smooth slope at 35 degrees, with the two parts of its weight',
    'A slope at 35 degrees with a box on it. Solid arrows: W straight down, and R away from the slope at a right angle. Dashed arrows for the parts of the weight: W sin 35 degrees down the slope and W cos 35 degrees into the slope.'),
  'inclined-planes-gentle-25': () => slope('gentle-25', 25, [weight(1.4, '30 N', { labelSide: 'below' }), reaction(drawn(1.4 * cosOf(25))), ...partsOfWeight(25, 1.4, '30')],
    'A weight of 30 newtons on a slope at 25 degrees',
    'A slope at 25 degrees with a block on it. A solid arrow labelled 30 N points straight down, and R points away from the slope. Dashed arrows show the two parts of the weight: a short one down the slope and a long one into the slope.'),
  'inclined-planes-steep-55': () => slope('steep-55', 55, [weight(1.4, '30 N'), reaction(drawn(1.4 * cosOf(55))), ...partsOfWeight(55, 1.4, '30', { sinSide: 'above' }).map((part) => (part.angle === INTO_SLOPE ? { ...part, labelSide: 'below', labelNudge: 20 } : part))],
    'A weight of 30 newtons on a slope at 55 degrees',
    'A slope at 55 degrees with a block on it. A solid arrow labelled 30 N points straight down, and R points away from the slope. Dashed arrows show the two parts of the weight: a long one down the slope and a short one into the slope.'),
  'inclined-planes-faded-parts-38': () => slope('faded-parts-38', 38, [weight(1.4), reaction(drawn(1.4 * cosOf(38))), ...partsOfWeight(38, 1.4, 'W', { sinSide: 'below' })],
    'A block on a smooth slope at 38 degrees, with the two parts of its weight',
    'A slope at 38 degrees with a block on it. Solid arrows: W straight down and R away from the slope. Dashed arrows: W sin 38 degrees down the slope and W cos 38 degrees into the slope.'),
  'inclined-planes-faded-perp-40': () => slope('faded-perp-40', 40, [weight(0.8), reaction(drawn(0.8 * cosOf(40))), ...partsOfWeight(40, 0.8, 'W')],
    'A crate on a smooth slope at 40 degrees, with the two parts of its weight',
    'A slope at 40 degrees with a crate on it. Solid arrows: W straight down and R away from the slope. Dashed arrows: W sin 40 degrees down the slope and W cos 40 degrees into the slope.'),
  'inclined-planes-q-parts-20': () => slope('q-parts-20', 20, [weight(1.4), reaction(drawn(1.4 * cosOf(20)))],
    'A block on a smooth slope at 20 degrees',
    'A slope at 20 degrees with a block on it. A solid arrow labelled W points straight down, and a solid arrow labelled R points away from the slope at a right angle to it.'),

  // ---- lesson 2: at rest on a smooth slope ----
  'inclined-planes-hold-30': () => slope('hold-30', 30, [weight(1.4), reaction(drawn(1.4 * cosOf(30))), alongSlope('T', UP_SLOPE, drawn(1.4 * sinOf(30)))],
    'A block held at rest on a smooth slope at 30 degrees by a rope along the slope',
    'A slope at 30 degrees with a block on it. Solid arrows: W straight down, R away from the slope at a right angle, and T up the slope along the rope.'),
  'inclined-planes-hold-20': () => slope('hold-20', 20, [weight(1.4), reaction(drawn(1.4 * cosOf(20))), alongSlope('P', UP_SLOPE, drawn(1.4 * sinOf(20)))],
    'A block held at rest on a smooth slope at 20 degrees by a force up the slope',
    'A slope at 20 degrees with a block on it. Solid arrows: W straight down, R away from the slope at a right angle, and P up the slope.'),
  'inclined-planes-faded-hold-55': () => slope('faded-hold-55', 55, [weight(1.2), reaction(drawn(1.2 * cosOf(55))), alongSlope('P', UP_SLOPE, drawn(1.2 * sinOf(55)))],
    'A block held at rest on a smooth slope at 55 degrees by a force up the slope',
    'A slope at 55 degrees with a block on it. Solid arrows: W straight down, R away from the slope at a right angle, and P up the slope.'),
  'inclined-planes-faded-mass-30': () => slope('faded-mass-30', 30, [weight(undefined, 'W', unknown), reaction(0.6), alongSlope('14.7 N', UP_SLOPE, 0.5)],
    'A block held at rest on a smooth slope at 30 degrees by a force of 14.7 newtons up the slope',
    'A slope at 30 degrees with a block on it. Solid arrows: W straight down, R away from the slope at a right angle, and a force of 14.7 N up the slope.'),
  'inclined-planes-q-hold-40': () => slope('q-hold-40', 40, [weight(1.3), reaction(1.0), alongSlope('P', UP_SLOPE, undefined, unknown)],
    'A block held at rest on a smooth slope at 40 degrees by a force P up the slope',
    'A slope at 40 degrees with a block on it. Solid arrows: W straight down, R away from the slope at a right angle, and P up the slope along the surface.'),
  'inclined-planes-q-hold-55': () => slope('q-hold-55', 55, [weight(1.3), reaction(drawn(1.3 * cosOf(55))), alongSlope('T', UP_SLOPE, undefined, unknown)],
    'A block held at rest on a smooth slope at 55 degrees by a string along the slope',
    'A slope at 55 degrees with a block on it. Solid arrows: W straight down, R away from the slope at a right angle, and T up the slope along the string.'),
  'inclined-planes-q-hold-28': () => slope('q-hold-28', 28, [weight(1.3), reaction(undefined, unknown), alongSlope('T', UP_SLOPE, 0.6)],
    'A block held at rest on a smooth slope at 28 degrees by a rope along the slope',
    'A slope at 28 degrees with a block on it. Solid arrows: W straight down, R away from the slope at a right angle, and T up the slope along the rope.'),
  'inclined-planes-q-mass-40': () => slope('q-mass-40', 40, [weight(undefined, 'W', unknown), reaction(0.6), alongSlope('24.5 N', UP_SLOPE, 0.5)],
    'A block held at rest on a smooth slope at 40 degrees by a force of 24.5 newtons up the slope',
    'A slope at 40 degrees with a block on it. Solid arrows: W straight down, R away from the slope at a right angle, and a force of 24.5 N up the slope.'),

  'inclined-planes-ratio-37': () => slope('ratio-37', 36.87, [weight(1.4, '50 N'), reaction(drawn(1.4 * 0.8)), alongSlope('P', UP_SLOPE, drawn(1.4 * 0.6))],
    'A body of weight 50 newtons held at rest on a smooth slope where sin theta is 3 over 5',
    'A slope at 36.87 degrees, where the sine of the angle is 3 over 5, with a block on it. Solid arrows: a force of 50 N straight down, R away from the slope at a right angle, and P up the slope.'),
  'inclined-planes-exam-horizontal': () => slope('exam-horizontal', 22.62, [weight(0.6), reaction(undefined, unknown), horizontalPush('X', undefined, unknown)],
    'A particle held at rest on a smooth slope, where tan theta is 5 over 12, by a horizontal force',
    'A slope at 22.62 degrees, where the tangent of the angle is 5 over 12, with a particle on it. Solid arrows: W straight down, R away from the slope at a right angle, and a horizontal arrow labelled X pointing to the right, towards the slope.', { angleLabel: '\u03b8' }),

  // ---- lesson 3: acceleration on a smooth slope ----
  'inclined-planes-slide-30': () => slope('slide-30', 30, [weight(1.4), reaction(drawn(1.4 * cosOf(30))), acceleration(DOWN_SLOPE)],
    'A block sliding down a smooth slope at 30 degrees',
    'A slope at 30 degrees with a block on it. Solid arrows: W straight down and R away from the slope at a right angle. A dotted arrow with two heads, labelled a, points down the slope: it is the acceleration, not a force.'),
  'inclined-planes-slide-40': () => slope('slide-40', 40, [weight(1.4), reaction(drawn(1.4 * cosOf(40))), acceleration(DOWN_SLOPE)],
    'A box released on a smooth slope at 40 degrees',
    'A slope at 40 degrees with a box on it. Solid arrows: W straight down and R away from the slope at a right angle. A dotted arrow with two heads, labelled a, points down the slope.'),
  'inclined-planes-pull-up-30': () => slope('pull-up-30', 30, [weight(1.4), reaction(drawn(1.4 * cosOf(30))), alongSlope('10 N', UP_SLOPE, 0.5), acceleration(DOWN_SLOPE)],
    'A block on a smooth slope at 30 degrees, pulled up the slope by a force of 10 newtons',
    'A slope at 30 degrees with a block on it. Solid arrows: W straight down, R away from the slope at a right angle, and a force of 10 N up the slope. A dotted arrow with two heads, labelled a, points down the slope.'),
  'inclined-planes-pull-up-35': () => slope('pull-up-35', 35, [weight(1.0), reaction(drawn(1.0 * cosOf(35))), alongSlope('40 N', UP_SLOPE, 1.36), { ...acceleration(UP_SLOPE), offset: 20 }],
    'A particle on a smooth slope at 35 degrees, pulled up the slope by a force of 40 newtons',
    'A slope at 35 degrees with a block on it. Solid arrows: W straight down, R away from the slope at a right angle, and a long arrow of 40 N up the slope. A dotted arrow with two heads, labelled a, also points up the slope.'),
  'inclined-planes-faded-slide-32': () => slope('faded-slide-32', 32, [weight(1.4), reaction(drawn(1.4 * cosOf(32))), acceleration(DOWN_SLOPE)],
    'A sledge released on a smooth slope at 32 degrees',
    'A slope at 32 degrees with a sledge on it. Solid arrows: W straight down and R away from the slope at a right angle. A dotted arrow with two heads, labelled a, points down the slope.'),
  'inclined-planes-faded-push-20': () => slope('faded-push-20', 20, [weight(1.0), reaction(drawn(1.0 * cosOf(20))), alongSlope('50 N', UP_SLOPE, drawn(1.0 * 50 / 78.4))],
    'A trolley on a smooth slope at 20 degrees, pushed up the slope by a force of 50 newtons',
    'A slope at 20 degrees with a trolley on it. Solid arrows: W straight down, R away from the slope at a right angle, and a force of 50 N up the slope.'),
  'inclined-planes-q-slide-55': () => slope('q-slide-55', 55, [weight(1.4), reaction(drawn(1.4 * cosOf(55))), acceleration(DOWN_SLOPE)],
    'A particle released on a smooth slope at 55 degrees',
    'A slope at 55 degrees with a block on it. Solid arrows: W straight down and R away from the slope at a right angle. A dotted arrow with two heads, labelled a, points down the slope.'),
  'inclined-planes-q-pull-40': () => slope('q-pull-40', 40, [weight(1.3), reaction(drawn(1.3 * cosOf(40))), alongSlope('20 N', UP_SLOPE, 0.5), acceleration(DOWN_SLOPE)],
    'A block on a smooth slope at 40 degrees, with a force of 20 newtons pulling it up the slope',
    'A slope at 40 degrees with a block on it. Solid arrows: W straight down, R away from the slope at a right angle, and a force of 20 N up the slope. A dotted arrow with two heads, labelled a, points down the slope.'),
  'inclined-planes-q-slide-36': () => slope('q-slide-36', 36, [weight(1.4), reaction(undefined, unknown), acceleration(DOWN_SLOPE)],
    'A box sliding down a smooth slope at 36 degrees',
    'A slope at 36 degrees with a box on it. Solid arrows: W straight down and R away from the slope at a right angle. A dotted arrow with two heads, labelled a, points down the slope.'),
  'inclined-planes-q-push-30': () => slope('q-push-30', 30, [weight(0.86), reaction(drawn(0.86 * cosOf(30))), alongSlope('40 N', UP_SLOPE, 1.4), { ...acceleration(UP_SLOPE), offset: 20 }],
    'A particle on a smooth slope at 30 degrees, pushed up the slope by a force of 40 newtons',
    'A slope at 30 degrees with a block on it. Solid arrows: W straight down, R away from the slope at a right angle, and a long arrow of 40 N up the slope. A dotted arrow with two heads, labelled a, also points up the slope.'),

  // ---- lesson 4: a force that is not along the slope ----
  'inclined-planes-horizontal-parts': () => forceDiagram({
    id: 'inclined-planes-horizontal-parts',
    body: 'particle',
    forces: [{ label: 'X', angle: 0, length: 1.2 }, { label: 'X cos \u03b8', angle: 30, kind: 'motion', length: drawn(1.2 * cosOf(30)) }, { label: 'X sin \u03b8', angle: 300, kind: 'motion', length: drawn(1.2 * sinOf(30)) }],
    marks: [{ from: 30, to: 300, label: '', right: true }, { from: 0, to: 30, label: '\u03b8' }],
    title: 'A horizontal force and its two parts, along a slope and into it, with the slope angle theta marked',
    desc: 'A dot with a solid arrow labelled X pointing to the right. Two dashed arrows leave the dot at a right angle to each other: one labelled X cos theta points up and to the right, along a slope, and one labelled X sin theta points down and to the right, into the slope. A small square marks their right angle, and an arc labelled theta marks the angle between the horizontal force and the arrow along the slope.',
  }),
  'inclined-planes-horizontal-hold': () => slope('horizontal-hold', 33, [weight(1.0), reaction(drawn(1.0 / cosOf(33))), horizontalPush('X', drawn(Math.tan(radians(33))))],
    'A block held at rest on a smooth slope at 33 degrees by a horizontal force',
    'A slope at 33 degrees with a block on it. Solid arrows: W straight down, R away from the slope at a right angle, and a horizontal arrow labelled X pointing to the right, towards the slope. An arc marks the 33 degrees between R and the vertical.', { marks: [{ from: 90, to: 123, frame: 'page', label: '33\u00b0' }] }),
  'inclined-planes-rope-angle': () => slope('rope-angle', 20, [weight(1.4), reaction(drawn(1.4 * 47.28 / 63.7)), alongSlope('T', 30, drawn(1.4 * 25.157 / 63.7))],
    'A box held at rest on a smooth slope at 20 degrees by a rope at 30 degrees above the slope',
    'A slope at 20 degrees with a box on it. Solid arrows: W straight down, R away from the slope at a right angle, and T pointing up and away from the slope along a rope. An arc marks the 30 degrees between the rope and the slope.', { marks: [{ from: UP_SLOPE, to: 30, label: '30\u00b0' }] }),
  'inclined-planes-horizontal-push': () => slope('horizontal-push', 30, [weight(0.9), reaction(drawn(63.19 / 49)), horizontalPush('50 N', drawn(50 / 49), { labelSide: 'above' }), acceleration(UP_SLOPE)],
    'A block on a smooth slope at 30 degrees, pushed by a horizontal force of 50 newtons',
    'A slope at 30 degrees with a block on it. Solid arrows: W straight down, R away from the slope at a right angle, and a horizontal arrow labelled 50 N pointing to the right, towards the slope. A dotted arrow with two heads, labelled a, points up the slope.'),
  'inclined-planes-about-to-leave': () => slope('about-to-leave', 30, [weight(0.8), alongSlope('T', 40, drawn(0.8 * 39.61 / 29.4))],
    'A particle on a smooth slope at 30 degrees, pulled by a rope at 40 degrees above the slope, about to leave the slope',
    'A slope at 30 degrees with a particle on it. A solid arrow labelled W points straight down and a solid arrow labelled T points up and away from the slope along a rope, at 40 degrees to the slope. There is no arrow R, because the slope is not pushing on the block at this moment. An arc marks the 40 degrees between the rope and the slope.', { marks: [{ from: UP_SLOPE, to: 40, label: '40\u00b0' }] }),
  'inclined-planes-faded-horizontal-31': () => slope('faded-horizontal-31', 31, [weight(0.9), reaction(drawn(0.9 / cosOf(31))), horizontalPush('X', drawn(0.9 * Math.tan(radians(31))))],
    'A block held at rest on a smooth slope at 31 degrees by a horizontal force',
    'A slope at 31 degrees with a block on it. Solid arrows: W straight down, R away from the slope at a right angle, and a horizontal arrow labelled X pointing to the right, towards the slope.'),
  'inclined-planes-faded-rope-15': () => slope('faded-rope-15', 15, [weight(1.4), reaction(drawn(74.14 / 70)), alongSlope('60 N', 20, drawn(60 / 70)), acceleration(UP_SLOPE)],
    'A sledge on a smooth slope at 15 degrees, pulled by a rope at 20 degrees above the slope',
    'A slope at 15 degrees with a sledge on it. Solid arrows: W straight down, R away from the slope at a right angle, and an arrow of 60 N pointing up and away from the slope along a rope, at 20 degrees to the slope. A dotted arrow with two heads, labelled a, points up the slope. An arc marks the 20 degrees between the rope and the slope.', { marks: [{ from: UP_SLOPE, to: 20, label: '20\u00b0' }] }),
  'inclined-planes-q-horizontal-25': () => slope('q-horizontal-25', 25, [weight(1.0), reaction(1.1), horizontalPush('X', undefined, unknown)],
    'A block held at rest on a smooth slope at 25 degrees by a horizontal force X',
    'A slope at 25 degrees with a block on it. Solid arrows: W straight down, R away from the slope at a right angle, and a horizontal arrow labelled X pointing to the right, towards the slope.'),
  'inclined-planes-q-horizontal-40': () => slope('q-horizontal-40', 40, [weight(0.6), reaction(undefined, unknown), horizontalPush('X', undefined, unknown)],
    'A block held at rest on a smooth slope at 40 degrees by a horizontal force',
    'A slope at 40 degrees with a block on it. Solid arrows: W straight down, R away from the slope at a right angle, and a horizontal arrow labelled X pointing to the right, towards the slope.'),
  'inclined-planes-q-rope-24': () => slope('q-rope-24', 24, [weight(1.2), reaction(0.87), alongSlope('T', 25, undefined, unknown)],
    'A block held at rest on a smooth slope at 24 degrees by a rope at 25 degrees above the slope',
    'A slope at 24 degrees with a block on it. Solid arrows: W straight down, R away from the slope at a right angle, and T pointing up and away from the slope along a rope, at 25 degrees to the slope. An arc marks the 25 degrees between the rope and the slope.', { marks: [{ from: UP_SLOPE, to: 25, label: '25\u00b0', radius: 130 }] }),
  'inclined-planes-q-push-20': () => slope('q-push-20', 20, [weight(0.8), reaction(drawn(0.8 * 32.4 / 23.52)), horizontalPush('30 N', drawn(0.8 * 30 / 23.52)), acceleration(UP_SLOPE)],
    'A block on a smooth slope at 20 degrees, pushed by a horizontal force of 30 newtons',
    'A slope at 20 degrees with a block on it. Solid arrows: W straight down, R away from the slope at a right angle, and a horizontal arrow labelled 30 N pointing to the right, towards the slope. A dotted arrow with two heads, labelled a, points up the slope.'),
  'inclined-planes-q-leave-40': () => slope('q-leave-40', 40, [weight(0.6), alongSlope('T', 35, undefined, unknown)],
    'A particle on a smooth slope at 40 degrees, pulled by a rope at 35 degrees above the slope, about to leave the slope',
    'A slope at 40 degrees with a block on it. A solid arrow labelled W points straight down and a solid arrow labelled T points up and away from the slope along a rope, at 35 degrees to the slope. There is no arrow R, because the slope is not pushing on the block at this moment. An arc marks the 35 degrees between the rope and the slope.', { marks: [{ from: UP_SLOPE, to: 35, label: '35\u00b0' }] }),

  // ---- lesson 5: sliding on a slope, with the constant acceleration formulae ----
  'inclined-planes-slide-20': () => slope('slide-20', 20, [weight(1.4), reaction(drawn(1.4 * cosOf(20))), acceleration(DOWN_SLOPE)],
    'A box released from rest at the top of a smooth slope at 20 degrees',
    'A slope at 20 degrees with a box on it. Solid arrows: W straight down and R away from the slope at a right angle. A dotted arrow with two heads, labelled a, points down the slope.'),
  'inclined-planes-up-30': () => slope('up-30', 30, [weight(1.4), reaction(drawn(1.4 * cosOf(30))), velocity(UP_SLOPE, 'u'), acceleration(DOWN_SLOPE)],
    'A particle projected up a smooth slope at 30 degrees',
    'A slope at 30 degrees with a block on it. Solid arrows: W straight down and R away from the slope at a right angle. A dashed arrow labelled u points up the slope: the starting speed. A dotted arrow with two heads, labelled a, points down the slope.'),
  'inclined-planes-faded-slide-35': () => slope('faded-slide-35', 35, [weight(1.4), reaction(drawn(1.4 * cosOf(35))), acceleration(DOWN_SLOPE)],
    'A block released from rest on a smooth slope at 35 degrees',
    'A slope at 35 degrees with a block on it. Solid arrows: W straight down and R away from the slope at a right angle. A dotted arrow with two heads, labelled a, points down the slope.'),
  'inclined-planes-faded-up-25': () => slope('faded-up-25', 25, [weight(1.4), reaction(drawn(1.4 * cosOf(25))), velocity(UP_SLOPE, 'u'), acceleration(DOWN_SLOPE)],
    'A puck projected up a smooth slope at 25 degrees',
    'A slope at 25 degrees with a puck on it. Solid arrows: W straight down and R away from the slope at a right angle. A dashed arrow labelled u points up the slope, and a dotted arrow with two heads, labelled a, points down the slope.'),
  'inclined-planes-q-slide-15': () => slope('q-slide-15', 15, [weight(1.4), reaction(drawn(1.4 * cosOf(15))), acceleration(DOWN_SLOPE)],
    'A block released from rest on a smooth slope at 15 degrees',
    'A slope at 15 degrees with a block on it. Solid arrows: W straight down and R away from the slope at a right angle. A dotted arrow with two heads, labelled a, points down the slope.'),
  'inclined-planes-q-slide-22': () => slope('q-slide-22', 22, [weight(1.4), reaction(drawn(1.4 * cosOf(22))), acceleration(DOWN_SLOPE)],
    'A crate released from rest on a smooth slope at 22 degrees',
    'A slope at 22 degrees with a crate on it. Solid arrows: W straight down and R away from the slope at a right angle. A dotted arrow with two heads, labelled a, points down the slope.'),
  'inclined-planes-q-up-40': () => slope('q-up-40', 40, [weight(1.4), reaction(drawn(1.4 * cosOf(40))), velocity(UP_SLOPE, 'u = 9 m s^-1'), acceleration(DOWN_SLOPE)],
    'A puck pushed up a smooth slope at 40 degrees with a speed of 9 metres per second',
    'A slope at 40 degrees with a puck on it. Solid arrows: W straight down and R away from the slope at a right angle. A dashed arrow labelled u = 9 m s to the minus 1 points up the slope, and a dotted arrow with two heads, labelled a, points down the slope.'),
  'inclined-planes-q-slide-28': () => slope('q-slide-28', 28, [weight(1.4), reaction(drawn(1.4 * cosOf(28))), acceleration(DOWN_SLOPE)],
    'A block released from rest on a smooth slope at 28 degrees',
    'A slope at 28 degrees with a block on it. Solid arrows: W straight down and R away from the slope at a right angle. A dotted arrow with two heads, labelled a, points down the slope.'),
  'inclined-planes-q-up-32': () => slope('q-up-32', 32, [weight(1.4), reaction(drawn(1.4 * cosOf(32))), velocity(UP_SLOPE, 'u = 6 m s^-1'), acceleration(DOWN_SLOPE)],
    'A puck rolled up a smooth slope at 32 degrees with a speed of 6 metres per second',
    'A slope at 32 degrees with a puck on it. Solid arrows: W straight down and R away from the slope at a right angle. A dashed arrow labelled u = 6 m s to the minus 1 points up the slope, and a dotted arrow with two heads, labelled a, points down the slope.'),

  // ---- the modelling assumptions ----
  'inclined-planes-model-smooth': () => slope('model-smooth', 30, [weight(1.4), reaction(drawn(1.4 * cosOf(30)))],
    'A smooth slope: only the weight and the normal reaction act on the block',
    'A slope at 30 degrees with a block on it. A solid arrow labelled W points straight down and a solid arrow labelled R points away from the slope at a right angle. There is no arrow along the slope.'),
  'inclined-planes-model-rough': () => slope('model-rough', 30, [weight(1.4), reaction(drawn(1.4 * cosOf(30))), alongSlope('friction', UP_SLOPE, 0.8)],
    'A rough slope: friction acts up the slope on a block that slides down',
    'The same slope at 30 degrees with the same block. W points straight down, R points away from the slope at a right angle, and a third solid arrow labelled friction points up the slope, against the sliding.'),
  'inclined-planes-model-rope': () => slope('model-rope', 30, [weight(1.4), reaction(drawn(1.4 * cosOf(30))), alongSlope('T', UP_SLOPE, 0.8)],
    'A light rope parallel to a smooth slope holds a block',
    'The same slope at 30 degrees. W points straight down, R points away from the slope at a right angle, and T points up the slope along a light rope that lies parallel to the line of greatest slope.'),

  // ---- mixed review and the exam questions ----
  'inclined-planes-q-slope-12': () => slope('q-slope-12', 12, [weight(1.4), reaction(drawn(1.4 * cosOf(12))), acceleration(DOWN_SLOPE)],
    'A trolley released from rest on a smooth slope at 12 degrees',
    'A slope at 12 degrees with a trolley on it. Solid arrows: W straight down and R away from the slope at a right angle. A dotted arrow with two heads, labelled a, points down the slope.'),
  'inclined-planes-q-pull-38': () => slope('q-pull-38', 38, [weight(0.9), reaction(drawn(0.9 * cosOf(38))), alongSlope('70 N', UP_SLOPE, drawn(0.9 * 70 / 78.4))],
    'A block on a smooth slope at 38 degrees, pulled up the slope by a rope with a force of 70 newtons',
    'A slope at 38 degrees with a block on it. Solid arrows: W straight down, R away from the slope at a right angle, and a force of 70 N up the slope.'),
  'inclined-planes-exam-rope-26': () => slope('exam-rope-26', 26, [weight(1.4), reaction(undefined, unknown), alongSlope('T', UP_SLOPE, undefined, unknown)],
    'A box held at rest on a smooth slope at 26 degrees by a light rope parallel to the slope',
    'A slope at 26 degrees with a box on it. Solid arrows: W straight down, R away from the slope at a right angle, and T up the slope along the rope.'),
};
