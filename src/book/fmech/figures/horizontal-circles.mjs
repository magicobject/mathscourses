// Figures for the Horizontal circles topic page (src/pages/courses/further-mechanics/horizontal-circles.html). Side
// views are drawn by conicalPendulum() and views from above by circleFromAbove() (src/book/fmech/figure-lib.mjs), from
// the values they show. Every side view marks the centre C of the circle on the vertical axis, draws only the real
// forces as solid arrows and the acceleration as one dotted arrow, horizontal, towards C. A figure on a question carries
// only the question's given values and letters: no title or description gives an answer.
import { conicalPendulum, circleFromAbove } from '../figure-lib.mjs';
import { angleArc, curveThrough, dimension, dot, fmt, guideLine, namedArrow, pointAlong, sketch, solidLine, toDegrees, toRadians, words } from '../figure-parts.mjs';

const WEIGHT = { label: 'mg', along: 'weight' };

/** Lesson 7's bowl: its radius in metres and the angle, in degrees, that the radius to the particle makes with the vertical. */
export const BOWL = Object.freeze({ radius: 0.5, angle: toDegrees(Math.acos((0.1 * 9.8) / (0.1 * 0.5 * 6 ** 2))) });

/** The bowl cut through its centre: R along the radius to the centre of the sphere, the weight, and the acceleration to C. */
function bowlFigure(meta) {
  const { radius, angle } = BOWL;
  const unit = 520; // drawing units for a metre
  const sphereCentre = [330, 112];
  const reaction = 150; // drawing units; the weight is R cos \u03b8, as the vertical equation says
  const particle = pointAlong(sphereCentre, radius * unit, 270 + angle);
  const circleCentre = [sphereCentre[0], particle[1]];
  const wall = Array.from({ length: 61 }, (_, step) => pointAlong(sphereCentre, radius * unit + 13, 180 + 3 * step));
  return sketch('bowl', meta, 720, 420, [
    curveThrough(wall, 'ground'), guideLine([40, sphereCentre[1]], [640, sphereCentre[1]]), guideLine(sphereCentre, [sphereCentre[0], 368]),
    guideLine(sphereCentre, particle), guideLine(circleCentre, particle),
    angleArc(sphereCentre, 48, 270, 270 + angle, '\u03b8', { labelRadius: 72 }),
    namedArrow(particle, 90 + angle, reaction, 'R', [-14, 34, 'middle']), namedArrow(particle, 270, reaction * Math.cos(toRadians(angle)), 'mg', [16, 0, 'start']),
    namedArrow([particle[0] - 16, particle[1]], 180, 78, 'a', [0, 32, 'middle'], { kind: 'acceleration' }),
    dot(sphereCentre, 6), dot(circleCentre, 6), dot(particle, 13),
    words([(sphereCentre[0] + particle[0]) / 2 - 24, (sphereCentre[1] + particle[1]) / 2 - 44], `${radius} m`, { anchor: 'start', small: true }), words([circleCentre[0] + 14, circleCentre[1] + 30], 'C', { anchor: 'start' }),
    words([sphereCentre[0] - 14, sphereCentre[1] - 16], 'centre of sphere', { anchor: 'end', small: true }),
    dimension([sphereCentre[0] - 40, sphereCentre[1]], [sphereCentre[0] - 40, circleCentre[1]], 0, 'depth', [-14, 8, 'end'], { guides: false }), guideLine([sphereCentre[0] - 48, circleCentre[1]], circleCentre),
    guideLine(particle, [particle[0], sphereCentre[1] - 48]), dimension([sphereCentre[0], sphereCentre[1] - 40], [particle[0], sphereCentre[1] - 40], 0, `${radius} sin \u03b8`, [0, -14, 'middle'], { guides: false }), guideLine(sphereCentre, [sphereCentre[0], sphereCentre[1] - 48]),
  ], `data-angle="${fmt(angle)}"`);
}

export const FIGURES = {
  // ---- lesson 1: the two equations ----
  'horizontal-circles-table': () => conicalPendulum({
    id: 'horizontal-circles-table',
    title: 'A particle on a smooth table, held by a string to a point above the table, seen from the side',
    desc: 'A fixed point O is 0.3 metres above a smooth horizontal table. A string 0.5 metres long runs from O down to a particle on the table, at an angle theta to the vertical. The particle goes round a circle on the table whose centre C is on the table directly below O, not at O. The radius r runs from C to the particle. The forces on the particle are the tension T along the string towards O, the normal reaction R of the table straight up, and the weight mg straight down. The acceleration is a dotted arrow, horizontal, from the particle towards C.',
    angle: 53,
    angleLabel: 'θ',
    lengthLabel: '0.5 m',
    depthLabel: '0.3 m',
    radiusLabel: 'r',
    table: true,
    forces: [{ label: 'T', along: 'string' }, { label: 'R', along: 'normal' }, WEIGHT],
    accelerationLabel: 'a',
  }),
  'horizontal-circles-from-above': () => circleFromAbove({
    id: 'horizontal-circles-from-above',
    title: 'The same circle seen from above',
    desc: 'A circle with centre C, dashed: seen from above, the fixed point is directly over the centre of the circle. The particle moves anticlockwise at speed v. Its velocity is a dashed arrow along the tangent. The horizontal part of the tension, T sin theta, is a solid arrow from the particle towards C, and the acceleration, v squared over r, is a dotted arrow beside it, also towards C. The radius r is marked.',
    centreLabel: 'C',
    radiusLabel: 'r',
    speedLabel: 'v',
    accelerationLabel: 'v^2/r',
    forces: [{ label: 'T sin θ' }],
  }),

  // ---- lesson 2: the conical pendulum ----
  'horizontal-circles-pendulum': () => conicalPendulum({
    id: 'horizontal-circles-pendulum',
    title: 'A conical pendulum, seen from the side',
    desc: 'A string of length l hangs from a fixed point O and makes an angle theta with the downward vertical. The particle on its end goes round a horizontal circle whose centre C is on the vertical through O, level with the particle. The radius r runs from C to the particle. The forces are the tension T along the string towards O and the weight mg straight down. The acceleration a is a dotted arrow, horizontal, towards C.',
    angle: 40,
    angleLabel: 'θ',
    lengthLabel: 'l',
    radiusLabel: 'r',
    forces: [{ label: 'T', along: 'string' }, WEIGHT],
    accelerationLabel: 'a',
  }),

  // ---- lesson 3: letters ----
  'horizontal-circles-depth': () => conicalPendulum({
    id: 'horizontal-circles-depth',
    title: 'The depth of the circle below the fixed point',
    desc: 'A conical pendulum seen from the side. The string of length l makes an angle theta with the downward vertical through O. The centre C of the circle is a distance h below O, on that vertical, and the radius r runs from C to the particle. So h is l cos theta and r is l sin theta. The forces are the tension T and the weight mg, and the acceleration is a dotted arrow towards C.',
    angle: 50,
    angleLabel: 'θ',
    lengthLabel: 'l',
    depthLabel: 'h',
    radiusLabel: 'r',
    forces: [{ label: 'T', along: 'string' }, WEIGHT],
    accelerationLabel: 'a',
  }),

  // ---- lesson 4: a car on a level bend ----
  'horizontal-circles-level-bend': () => circleFromAbove({
    id: 'horizontal-circles-level-bend',
    title: 'A car on a level bend, seen from above',
    desc: 'A circle with centre C, dashed, the centre of the bend. The car moves anticlockwise at speed v. Its velocity is a dashed arrow along the tangent. The friction F of the road on the tyres is a solid arrow towards C, and the acceleration, v squared over r, is a dotted arrow beside it, also towards C. The radius r is marked.',
    centreLabel: 'C',
    radiusLabel: 'r',
    speedLabel: 'v',
    accelerationLabel: 'v^2/r',
    forces: [{ label: 'F' }],
  }),

  // ---- lesson 5: banked tracks ----
  'horizontal-circles-banked': () => conicalPendulum({
    id: 'horizontal-circles-banked',
    variant: 'banked',
    title: 'A car on a smooth banked track, seen from behind',
    desc: 'A road slopes up to the right at an angle theta to the horizontal. The centre of the bend is to the left, on the low side. On the car act the normal reaction R, at a right angle to the road, and the weight mg straight down. There is no friction. The acceleration, v squared over r, is a dotted arrow pointing horizontally to the left, towards the centre of the bend, not down the slope.',
    angle: 20,
    angleLabel: 'θ',
    forces: [{ label: 'R', along: 'normal' }, WEIGHT],
    accelerationLabel: 'v^2/r',
  }),

  // ---- lesson 6: banked and rough ----
  'horizontal-circles-banked-fast': () => conicalPendulum({
    id: 'horizontal-circles-banked-fast',
    variant: 'banked',
    title: 'At the greatest speed on a rough banked track, friction acts down the slope',
    desc: 'A road slopes up to the right at an angle theta, with the centre of the bend to the left. On the car act the normal reaction R at a right angle to the road, the weight mg straight down, and the friction F down the slope, because going fast the car would slide up the slope without it. The acceleration, v squared over r, is a dotted arrow pointing horizontally to the left.',
    angle: 20,
    angleLabel: 'θ',
    forces: [{ label: 'R', along: 'normal' }, WEIGHT, { label: 'F', along: 'down-slope' }],
    accelerationLabel: 'v^2/r',
  }),
  'horizontal-circles-banked-slow': () => conicalPendulum({
    id: 'horizontal-circles-banked-slow',
    variant: 'banked',
    title: 'At the least speed on a rough banked track, friction acts up the slope',
    desc: 'A road slopes up to the right at an angle theta, with the centre of the bend to the left. On the car act the normal reaction R at a right angle to the road, the weight mg straight down, and the friction F up the slope, because going slowly the car would slide down the slope without it. The acceleration, v squared over r, is a dotted arrow pointing horizontally to the left.',
    angle: 20,
    angleLabel: 'θ',
    forces: [{ label: 'R', along: 'normal' }, WEIGHT, { label: 'F', along: 'up-slope' }],
    accelerationLabel: 'v^2/r',
  }),

  // ---- lesson 7: cones and bowls ----
  'horizontal-circles-cone': () => conicalPendulum({
    id: 'horizontal-circles-cone',
    variant: 'bead-on-cone',
    title: 'A particle on the smooth inside of a cone, seen from the side',
    desc: 'A hollow cone stands with its vertex V down and its axis vertical. Its wall makes an angle alpha with the axis. A particle goes round a horizontal circle on the inside of the wall, a height h above V. The centre C of the circle is on the axis, level with the particle, and r is the radius. The forces are the normal reaction R, at a right angle to the wall and pointing up and in, and the weight mg. The acceleration a is a dotted arrow, horizontal, towards C.',
    angle: 40,
    angleLabel: 'α',
    depthLabel: 'h',
    radiusLabel: 'r',
    forces: [{ label: 'R', along: 'normal' }, WEIGHT],
    accelerationLabel: 'a',
  }),

  // ---- lesson 8: two strings ----
  'horizontal-circles-two-strings': () => conicalPendulum({
    id: 'horizontal-circles-two-strings',
    variant: 'two-strings',
    title: 'A particle held by two strings to a turning vertical rod',
    desc: 'A vertical rod has two points A and B on it, A above B. A particle is tied to A by one string and to B by another, and both strings are taut. It goes round a horizontal circle whose centre C is on the rod, level with the particle. The forces are the tension T_1 in the upper string towards A, the tension T_2 in the lower string towards B, and the weight mg. The acceleration a is a dotted arrow, horizontal, towards C.',
    angle: 53,
    angleLabel: 'θ',
    lowerAngle: 53,
    lowerAngleLabel: 'θ',
    radiusLabel: 'r',
    forces: [{ label: 'T_1', along: 'string' }, { label: 'T_2', along: 'lower-string' }, WEIGHT],
    accelerationLabel: 'a',
  }),
  'horizontal-circles-ring': () => conicalPendulum({
    id: 'horizontal-circles-ring',
    variant: 'two-strings',
    title: 'A small smooth ring threaded on one string whose ends are fixed at A and B',
    desc: 'A vertical rod has two points A and B on it, A 0.3 metres above B. One string runs from A through a small smooth ring and on to B. The part from the ring to B is horizontal, 0.4 metres long, and the part from A to the ring is 0.5 metres long. The ring goes round a horizontal circle with centre B. Both parts of the string pull on the ring with the same tension T, one towards A and one towards B, and its weight mg acts down. The acceleration is a dotted arrow, horizontal, towards B.',
    angle: 53,
    angleLabel: 'θ',
    lengthLabel: '0.5 m',
    lowerAngle: 90,
    forces: [{ label: 'T', along: 'string' }, { label: 'T', along: 'lower-string' }, WEIGHT],
    accelerationLabel: 'a',
  }),

  // ---- exam question 3 ----
  'horizontal-circles-q-cone': () => conicalPendulum({
    id: 'horizontal-circles-q-cone',
    variant: 'bead-on-cone',
    title: 'A particle on the smooth inside of a fixed cone',
    desc: 'A hollow cone with its vertex V down and its axis vertical. Its wall makes an angle of 35 degrees with the axis. A particle goes round a horizontal circle on the inside of the wall, 0.8 metres above V. The centre C of the circle is on the axis, level with the particle.',
    angle: 35,
    angleLabel: '35°',
    depthLabel: '0.8 m',
  }),

  // ---- lesson 7: a particle in a bowl ----
  'horizontal-circles-bowl': () => bowlFigure({
    id: 'horizontal-circles-bowl',
    title: 'A particle moving in a horizontal circle on the inside of a hemispherical bowl, seen from the side',
    desc: 'A bowl drawn in section as the lower half of a circle, with a dashed line across its rim. The centre of the sphere is on that line. A dashed radius of 0.5 metres runs from it down to the particle on the inside of the bowl, at an angle theta to the vertical. The normal reaction R points along that radius, up to the centre of the sphere. The weight mg points down. C, the centre of the particle\u2019s circle, is straight below the centre of the sphere and level with the particle, and a dotted arrow, the acceleration a, points to it. The distance from the rim line down to C is labelled depth, and the distance from C to the particle is labelled 0.5 sine theta.',
  }),
};
