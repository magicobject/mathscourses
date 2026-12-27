// Figures for the Motion in a vertical circle topic page (src/pages/courses/further-mechanics/vertical-circles.html).
// Every circle is drawn by verticalCircle() and every energy picture by energyBars() (src/book/fmech/figure-lib.mjs)
// from the values it shows, so a picture cannot disagree with the working on the page. The particle goes round
// anticlockwise, so at the lowest point it moves to the right. Angles are measured from the downward vertical through
// O. A force is a solid arrow and a velocity a dashed arrow along the tangent.
import { verticalCircle, energyBars } from '../figure-lib.mjs';
import { angleArc, curveThrough, dot, fmt, guideLine, namedArrow, plainAxes, pointAlong, rightAngleMark, sketch, solidLine, toRadians, words } from '../figure-parts.mjs';

const weight = { label: 'mg', along: 'weight' };
const tension = { label: 'T', along: 'centre' };

// ---------- pictures put together in this file ----------

/** Lesson 7's worked example: the tension in newtons at an angle in degrees from the downward vertical. */
export const tensionAt = (degrees) => (0.4 * 5 ** 2) / 0.5 - 0.4 * 9.8 * (2 - 3 * Math.cos(toRadians(degrees)));

/** The tension against the angle, from the lowest point to the highest. */
function tensionGraphFigure(meta) {
  const [originX, originY, perDegree, perNewton] = [80, 330, 2.9, 10.5];
  const at = (degrees) => [originX + degrees * perDegree, originY - tensionAt(degrees) * perNewton];
  const curve = Array.from({ length: 91 }, (_, step) => at(2 * step));
  return sketch('tensionGraph', meta, 720, 420, [
    plainAxes({ origin: [originX, originY], width: 580, height: 270, xName: '', yName: 'T (N)' }),
    [90, 180].map((degrees) => [solidLine([originX + degrees * perDegree, originY - 7], [originX + degrees * perDegree, originY + 7], 'tick'), words([originX + degrees * perDegree, originY + 32], `${degrees}`, { small: true })]),
    curveThrough(curve, 'curve'), dot(at(0), 7), dot(at(180), 7),
    words([at(0)[0] + 36, at(0)[1] - 14], 'greatest: lowest point', { anchor: 'start', small: true }), words([at(180)[0] + 40, at(180)[1] - 104], 'least: highest point', { anchor: 'end', small: true }),
    guideLine([at(180)[0], at(180)[1] - 96], [at(180)[0], at(180)[1] - 10]),
    words([originX + 290, originY + 72], '\u03b8 (degrees)', { small: true, alt: true }),
  ], `data-ends="${fmt(tensionAt(0))},${fmt(tensionAt(180))}"`);
}

/** The particle at 40 degrees on its way up: the weight split along the radius and the tangent, then the two parts of the acceleration. */
export const TANGENT_ANGLE = 40;
function tangentFigure(meta) {
  const angle = TANGENT_ANGLE;
  const [radius, weight] = [170, 150];
  const [outward, inward, onward, back] = [270 + angle, 90 + angle, angle, 180 + angle];
  const panel = (centre) => {
    const particle = pointAlong(centre, radius, outward);
    const path = Array.from({ length: 37 }, (_, step) => pointAlong(centre, radius, 252 + 2.4 * step));
    return { particle, drawing: [curveThrough(path, 'guide'), guideLine(centre, [centre[0], centre[1] + 96]), solidLine(centre, particle, 'string'), dot(centre, 6), words([centre[0] - 14, centre[1] + 6], 'O', { anchor: 'end', small: true }), angleArc(centre, 52, 270, outward, `${angle}\u00b0`, { labelRadius: 80 })] };
  };
  const [left, right] = [panel([112, 50]), panel([452, 50])];
  const radialTip = pointAlong(left.particle, weight * Math.cos(toRadians(angle)), outward);
  const tangentTip = pointAlong(left.particle, weight * Math.sin(toRadians(angle)), back);
  const weightTip = [left.particle[0], left.particle[1] + weight];
  return sketch('tangentParts', meta, 720, 390, [
    left.drawing, right.drawing,
    guideLine(left.particle, radialTip), guideLine(left.particle, tangentTip), guideLine(radialTip, weightTip), guideLine(tangentTip, weightTip),
    namedArrow(left.particle, 270, weight, 'mg', [0, 32, 'middle']),
    words([radialTip[0] + 12, radialTip[1] + 10], 'mg cos \u03b8', { anchor: 'start', small: true }), words([tangentTip[0] - 10, tangentTip[1] + 20], 'mg sin \u03b8', { anchor: 'end', small: true }),
    dot(left.particle, 12),
    namedArrow(pointAlong(pointAlong(right.particle, 14, inward), 11, onward), inward, 74, 'v^2/r', [28, 4, 'start'], { kind: 'acceleration', small: true }),
    namedArrow(pointAlong(right.particle, 14, back), back, 84, 'g sin \u03b8', [0, 60, 'middle'], { kind: 'acceleration', small: true }),
    namedArrow(pointAlong(right.particle, 14, onward), onward, 70, 'v', [8, -8, 'start'], { kind: 'velocity', small: true }),
    rightAngleMark(right.particle, inward, 24), dot(right.particle, 12),
  ], `data-tangent-angle="${angle}"`);
}

export const FIGURES = {
  // ---- lesson 1: not constant speed ----
  'vertical-circles-bars': () => energyBars({
    id: 'vertical-circles-bars',
    title: 'The energy of a particle on a string at the lowest point, level with the centre and at the highest point, to one scale',
    desc: 'Three bars of the same total height, 2.5 joules. At the lowest point: kinetic energy 2.5 joules. Level with the centre: kinetic energy 1.52 joules and gravitational potential energy 0.98 joules. At the highest point: kinetic energy 0.54 joules and gravitational potential energy 1.96 joules.',
    states: [
      { label: 'Lowest', parts: [{ kind: 'kinetic', value: 2.5 }] },
      { label: 'Side', parts: [{ kind: 'kinetic', value: 1.52 }, { kind: 'gravitational', value: 0.98 }] },
      { label: 'Highest', parts: [{ kind: 'kinetic', value: 0.54 }, { kind: 'gravitational', value: 1.96 }] },
    ],
  }),

  // ---- lesson 2: speed from energy ----
  'vertical-circles-heights': () => verticalCircle({
    id: 'vertical-circles-heights',
    title: 'How high a particle on a vertical circle is above the lowest point',
    desc: 'A circle in a vertical plane with centre O and radius r. A particle on a string is at the lowest point A, moving to the right at speed u, and again at B, at an angle theta from the downward vertical through O, moving at speed v along the tangent. Dashed horizontal lines through A and B are joined by a height marked r times one minus cos theta.',
    support: 'string',
    radiusLabel: 'r',
    positions: [
      { angle: 0, label: 'A', speedLabel: 'u' },
      { angle: 65, label: 'B', angleLabel: 'θ', speedLabel: 'v' },
    ],
    levels: { from: 0, to: 65, label: 'r(1 - cos θ)' },
  }),

  // ---- lesson 3: the lowest point ----
  'vertical-circles-bottom': () => verticalCircle({
    id: 'vertical-circles-bottom',
    title: 'The forces on a particle at the lowest point of a vertical circle',
    desc: 'A circle in a vertical plane with centre O and radius 0.8 metres. A particle on a string is at the lowest point, moving to the right at 6 metres per second. The tension T points up, along the string to O. The weight mg points down.',
    support: 'string',
    radiusLabel: '0.8 m',
    positions: [{ angle: 0, speedLabel: '6 m s^-1', forces: [tension, weight] }],
  }),

  // ---- lesson 4: the highest point ----
  'vertical-circles-top': () => verticalCircle({
    id: 'vertical-circles-top',
    title: 'The forces on a particle at the highest point of a vertical circle',
    desc: 'A circle in a vertical plane with centre O and radius 0.5 metres. A particle on a string is at the highest point, moving to the left at 4 metres per second. The tension T points down, along the string to O, and the weight mg also points down, side by side with it.',
    support: 'string',
    radiusLabel: '0.5 m',
    positions: [{ angle: 180, speedLabel: '4 m s^-1', forces: [tension, weight] }],
  }),

  // ---- lesson 5: level with the centre ----
  'vertical-circles-side': () => verticalCircle({
    id: 'vertical-circles-side',
    title: 'The forces on a particle level with the centre of a vertical circle',
    desc: 'A circle in a vertical plane with centre O and radius r. A particle on a horizontal string is level with O on the right, moving straight up at speed v. The tension T points left, along the string to O. The weight mg points down, along the tangent.',
    support: 'string',
    radiusLabel: 'r',
    positions: [{ angle: 90, speedLabel: 'v', forces: [tension, weight] }],
  }),

  // ---- lesson 6: any angle ----
  'vertical-circles-angle': () => verticalCircle({
    id: 'vertical-circles-angle',
    title: 'The forces on a particle at an angle theta from the downward vertical, in the lower half',
    desc: 'A circle in a vertical plane with centre O and radius r. A particle on a string is at an angle theta from the downward vertical through O, in the lower half of the circle, moving at speed v along the tangent. The tension T points along the string to O. The weight mg points straight down, at the angle theta to the line of the string.',
    support: 'string',
    radiusLabel: 'r',
    positions: [{ angle: 60, angleLabel: 'θ', speedLabel: 'v', forces: [tension, weight] }],
  }),
  'vertical-circles-upper': () => verticalCircle({
    id: 'vertical-circles-upper',
    title: 'The forces on a particle in the upper half of a vertical circle',
    desc: 'A circle in a vertical plane with centre O and radius r. A particle on a string is at an angle theta from the downward vertical, more than 90 degrees, so it is above the level of O, moving at speed v along the tangent. The tension T points along the string to O. The weight mg points straight down, so it has a part towards O.',
    support: 'string',
    radiusLabel: 'r',
    positions: [{ angle: 120, angleLabel: 'θ', speedLabel: 'v', forces: [tension, weight] }],
  }),
  'vertical-circles-hoop': () => verticalCircle({
    id: 'vertical-circles-hoop',
    title: 'A ball running round the inside of a smooth vertical hoop',
    desc: 'A smooth circular hoop in a vertical plane with centre O and radius 1.4 metres. A ball on its inside is at 120 degrees from the downward vertical, moving at speed v along the tangent. The normal reaction R of the hoop points to O. The weight mg points down.',
    support: 'inside',
    radiusLabel: '1.4 m',
    positions: [{ angle: 120, angleLabel: '120°', speedLabel: 'v', forces: [{ label: 'R', along: 'centre' }, weight] }],
  }),

  // ---- lesson 7: tension in terms of the angle ----
  'vertical-circles-tension': () => tensionGraphFigure({
    id: 'vertical-circles-tension',
    title: 'The tension in the string against the angle from the downward vertical',
    desc: 'A graph of the tension T in newtons against the angle theta in degrees, from 0 to 180. The curve is half of a cosine wave. It starts at its greatest value at 0 degrees, the lowest point of the circle, falls slowly, then quickly near 90 degrees, then slowly again, and reaches its least value, just above zero, at 180 degrees, the highest point.',
  }),

  // ---- lesson 8: along the tangent ----
  'vertical-circles-tangent': () => tangentFigure({
    id: 'vertical-circles-tangent',
    title: 'The weight split along the radius and along the tangent, and the two parts of the acceleration',
    desc: 'Two pictures of a particle on a string from O, at 40 degrees from the downward vertical, on its way up. On the left a solid arrow is the weight mg, straight down. Thin dashed lines split it into m g cosine theta, along the string and away from O, and m g sine theta, along the tangent and back down the circle. On the right a dashed arrow v points up along the tangent. Two dotted arrows at a right angle are the parts of the acceleration: v squared over r towards O, and g sine theta along the tangent, against the motion.',
  }),
};
