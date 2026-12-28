// Figures for the Oblique impact with a smooth surface topic page
// (src/pages/courses/further-mechanics/oblique-impact-surface.html). Every figure is drawn by obliqueImpact()
// (src/book/fmech/figure-lib.mjs) from the angles it shows, so a picture cannot disagree with the working on the page.
// A figure on a question carries only the question's given values: no title or description gives an answer.
import { obliqueImpact } from '../figure-lib.mjs';
import { angleArc, arrowSvg, dot, fmt, guideLine, pointAlong, rightAngleMark, sketch, solidLine, squaredPaper, surface, toRadians, words } from '../figure-parts.mjs';

/** The angle, in degrees, whose tangent is `ratio`. */
const angleWithTangent = (ratio) => (Math.atan(ratio) * 180) / Math.PI;

// ---------- pictures put together in this file ----------

/** The page's running example (e = 0.5): the parts of the velocity along the wall and at right angles to it, in metres per second. */
export const RUNNING = Object.freeze({ along: 3, into: 4, away: 2 });
const SPEED_UNIT = 45; // drawing units for 1 m s^-1
const BALL_RADIUS = 14;
const CLEAR_OF_BALL = BALL_RADIUS + 6;

const partArrow = (from, to, part, size) => arrowSvg(...from, ...to, { kind: 'velocity', data: ` data-part="${part}" data-size="${size}"` });
const wall = (y, from = 40, to = 680) => surface([from, y], [to, y], [-12, 14]);

/** Lesson 2: the part along the wall before and after, and the wall's impulse, which has no part along the wall. */
function alongWallFigure(meta) {
  const wallY = 260;
  const ball = [360, wallY - BALL_RADIUS];
  const reach = RUNNING.along * SPEED_UNIT;
  return sketch('wallParts', meta, 720, 300, [
    wall(wallY), dot(ball, BALL_RADIUS),
    partArrow([ball[0] - CLEAR_OF_BALL - reach, ball[1]], [ball[0] - CLEAR_OF_BALL, ball[1]], 'along-before', RUNNING.along),
    partArrow([ball[0] + CLEAR_OF_BALL, ball[1]], [ball[0] + CLEAR_OF_BALL + reach, ball[1]], 'along-after', RUNNING.along),
    arrowSvg(ball[0], ball[1] - CLEAR_OF_BALL, ball[0], ball[1] - CLEAR_OF_BALL - 130, { data: ' data-force="impulse" data-angle="90"' }),
    words([ball[0] - CLEAR_OF_BALL - reach / 2, ball[1] - 22], `before: ${RUNNING.along}`, { small: true }), words([ball[0] + CLEAR_OF_BALL + reach / 2, ball[1] - 22], `after: ${RUNNING.along}`, { small: true }),
    words([ball[0] + 18, ball[1] - 128], 'impulse of the wall', { anchor: 'start', small: true }),
  ]);
}

/** Lesson 3: only the parts at right angles to the wall, as in a direct impact. */
function perpendicularPartsFigure(meta) {
  const wallY = 280;
  const [before, after] = [[190, wallY - BALL_RADIUS], [520, wallY - BALL_RADIUS]];
  return sketch('wallParts', meta, 720, 320, [
    wall(wallY, 60, 320), wall(wallY, 390, 650), dot(before, BALL_RADIUS), dot(after, BALL_RADIUS),
    partArrow([before[0], before[1] - CLEAR_OF_BALL - RUNNING.into * SPEED_UNIT], [before[0], before[1] - CLEAR_OF_BALL], 'into', RUNNING.into),
    partArrow([after[0], after[1] - CLEAR_OF_BALL], [after[0], after[1] - CLEAR_OF_BALL - RUNNING.away * SPEED_UNIT], 'away', RUNNING.away),
    words([24, 34], 'Before', { anchor: 'start' }), words([390, 34], 'After', { anchor: 'start' }),
    words([before[0] + 18, before[1] - CLEAR_OF_BALL - 80], `${RUNNING.into} m s^-1`, { anchor: 'start', small: true }), words([after[0] + 18, after[1] - CLEAR_OF_BALL - 36], `${RUNNING.away} m s^-1`, { anchor: 'start', small: true }),
  ]);
}

/** Lesson 6: both paths with their parts, and the impulse of the wall at a right angle to it. */
function impulseFigure(meta) {
  const wallY = 300;
  const ball = [330, wallY - BALL_RADIUS];
  const { along, into, away } = RUNNING;
  const path = (across, up, isArriving, name) => {
    const length = Math.hypot(across, up);
    const [near, far] = [CLEAR_OF_BALL, CLEAR_OF_BALL + length * SPEED_UNIT].map((distance) => [ball[0] + (across / length) * distance, ball[1] - (up / length) * distance]);
    const corner = [far[0], near[1]];
    return { near, far, corner, drawing: [guideLine(near, corner), guideLine(corner, far), isArriving ? partArrow(far, near, name, length.toFixed(4)) : partArrow(near, far, name, length.toFixed(4))] };
  };
  const [arrival, departure] = [path(-along, into, true, 'before'), path(along, away, false, 'after')];
  return sketch('wallParts', meta, 720, 340, [
    wall(wallY), dot(ball, BALL_RADIUS), arrival.drawing, departure.drawing,
    arrowSvg(ball[0], ball[1] - CLEAR_OF_BALL, ball[0], ball[1] - CLEAR_OF_BALL - 190, { data: ' data-force="impulse" data-angle="90"' }),
    words([ball[0] + 18, ball[1] - CLEAR_OF_BALL - 186], 'impulse, 1.2 N s', { anchor: 'start', small: true }),
    words([arrival.far[0] - 14, (arrival.far[1] + arrival.corner[1]) / 2 + 8], `${into} in`, { anchor: 'end', small: true }),
    words([departure.far[0] + 14, (departure.far[1] + departure.corner[1]) / 2 + 8], `${away} out`, { anchor: 'start', small: true }),
  ]);
}

/** Lesson 5: the same two paths measured from the normal and from the wall. */
export const FROM_NORMAL = Object.freeze({ before: 35, after: 60 });
function normalAnglesFigure(meta) {
  const wallY = 330;
  const meeting = [360, wallY];
  const [inDirection, outDirection] = [90 + FROM_NORMAL.before, 90 - FROM_NORMAL.after];
  const degrees = (value) => `${value}\u00b0`;
  const lengthIn = 300;
  const lengthOut = (lengthIn * Math.sin(toRadians(FROM_NORMAL.before))) / Math.sin(toRadians(FROM_NORMAL.after)); // the part along the wall does not change
  return sketch('normalAngles', meta, 720, 370, [
    wall(wallY), guideLine(meeting, [meeting[0], 48]), words([meeting[0], 36], 'normal', { small: true }),
    arrowSvg(...pointAlong(meeting, lengthIn, inDirection), ...pointAlong(meeting, 6, inDirection), { kind: 'velocity', data: ` data-path="before" data-direction="${inDirection}"` }),
    arrowSvg(...pointAlong(meeting, 6, outDirection), ...pointAlong(meeting, lengthOut, outDirection), { kind: 'velocity', data: ` data-path="after" data-direction="${outDirection}"` }),
    angleArc(meeting, 150, 90, inDirection, degrees(FROM_NORMAL.before), { labelRadius: 180 }), angleArc(meeting, 90, inDirection, 180, degrees(90 - FROM_NORMAL.before), { labelRadius: 122 }),
    angleArc(meeting, 110, outDirection, 90, degrees(FROM_NORMAL.after), { labelRadius: 144 }), angleArc(meeting, 130, 0, outDirection, degrees(90 - FROM_NORMAL.after), { labelRadius: 166 }),
  ]);
}

/** Lesson 7: a barrier along i + j, the arriving velocity split along it and at right angles to it, and the velocity after. */
export const DIAGONAL_BARRIER = Object.freeze({ before: [6, -2], along: 2, across: 4, restitution: 0.5 });
function diagonalBarrierFigure(meta) {
  const { before, along, across, restitution } = DIAGONAL_BARRIER;
  const after = [along - restitution * across, along + restitution * across];
  const { at, drawing } = squaredPaper({ origin: [424, 300], unit: 52, x: [-7, 4], y: [-2, 5] });
  const [tail, corner, impact] = [at([-before[0], -before[1]]), at([along - before[0], along - before[1]]), at([0, 0])];
  return sketch('diagonalBarrier', meta, 720, 420, [
    drawing, surface(at([-2, -2]), at([4, 4]), [16, 0]),
    guideLine(tail, corner), guideLine(corner, impact), rightAngleMark(corner, 225, 18),
    arrowSvg(...tail, ...impact, { kind: 'velocity', data: ` data-vector="before" data-x="${before[0]}" data-y="${before[1]}"` }),
    arrowSvg(...impact, ...at(after), { kind: 'velocity', data: ` data-vector="after" data-x="${after[0]}" data-y="${after[1]}"` }),
    dot(impact, 6),
    words([(tail[0] + corner[0]) / 2 - 14, (tail[1] + corner[1]) / 2 - 10], `${along}(i + j)`, { anchor: 'end', small: true }),
    words([corner[0] + 28, corner[1] + 10], `${across}(i \u2212 j)`, { anchor: 'start', small: true }),
    words([(tail[0] + impact[0]) / 2 - 16, (tail[1] + impact[1]) / 2 + 38], '6i \u2212 2j', { small: true }),
    words([at(after)[0] + 16, at(after)[1] + 22], '4j', { anchor: 'start', small: true }), words([at([4, 4])[0] - 4, at([4, 4])[1] - 14], 'barrier', { small: true }),
  ]);
}

export const FIGURES = {
  // ---- lesson 1: two directions (the running example: 3 along the wall and 4 into it) ----
  'oblique-impact-surface-parts': () => obliqueImpact({
    id: 'oblique-impact-surface-parts',
    title: 'A ball meeting a smooth wall at an angle, with its velocity split into two parts',
    desc: 'A smooth wall is drawn as a hatched horizontal line with a ball on it. A dashed arrow comes down to the ball from the upper left, labelled 5 metres per second, at an angle alpha to the wall. A right-angled triangle is drawn on the arrow with thin dashed legs: the leg along the wall is labelled 3 and the leg towards the wall is labelled 4.',
    approach: { angle: angleWithTangent(4 / 3), label: '5 m s^-1', angleLabel: 'α', components: ['3', '4'] },
  }),

  // ---- lesson 4: the velocity after, rebuilt from its two parts ----
  'oblique-impact-surface-bounce': () => obliqueImpact({
    id: 'oblique-impact-surface-bounce',
    title: 'The ball before and after it bounces off the smooth wall, with the two parts of each velocity',
    desc: 'A smooth wall is drawn as a hatched horizontal line with a ball on it. The velocity before comes down from the upper left at 5 metres per second, at angle alpha to the wall, with parts 3 along the wall and 4 into it. The velocity after, v, leaves up and to the right at angle beta to the wall, closer to the wall than the path before. Its parts are 3 along the wall and 2 away from it.',
    approach: { angle: angleWithTangent(4 / 3), label: '5 m s^-1', angleLabel: 'α', components: ['3', '4'] },
    rebound: { angle: angleWithTangent(2 / 3), label: 'v', angleLabel: 'β', components: ['3', '2'] },
  }),

  // ---- lesson 7: a sloping surface (a ball falling at 6 m/s onto a smooth slope at 25 degrees, e = 0.5) ----
  'oblique-impact-surface-slope': () => obliqueImpact({
    id: 'oblique-impact-surface-slope',
    title: 'A ball falling vertically onto a smooth slope and bouncing off it',
    desc: 'A smooth slope falls to the right at 25 degrees to a dashed horizontal line. A ball falls straight down onto it at 6 metres per second, so its path makes 65 degrees with the slope. It bounces off with velocity v at an angle beta to the slope, measured from the slope on the downhill side.',
    slope: 25,
    slopeLabel: '25°',
    approach: { angle: 65, label: '6 m s^-1', angleLabel: '65°' },
    rebound: { angle: angleWithTangent(0.5 * Math.tan((65 * Math.PI) / 180)), label: 'v', angleLabel: 'β' },
  }),

  // ---- lesson 8: two cushions at right angles ----
  'oblique-impact-surface-corner': () => obliqueImpact({
    id: 'oblique-impact-surface-corner',
    kind: 'corner',
    title: 'A snooker ball, seen from above, bouncing off two cushions that meet at a right angle',
    desc: 'Two cushions meet at a right angle in the lower right corner. A ball comes down from the upper left at 2 metres per second, at 30 degrees to the lower cushion, and bounces off it with velocity v1. It then hits the right-hand cushion and bounces off with velocity v2, moving up and to the left, parallel to its first path.',
    approach: { angle: 30, label: '2 m s^-1', angleLabel: '30°' },
    restitution: [0.8, 0.8],
    afterLabels: ['v_1', 'v_2'],
  }),

  // ---- exam question 2: a ball falling onto a smooth slope (given values only) ----
  'oblique-impact-surface-q-slope': () => obliqueImpact({
    id: 'oblique-impact-surface-q-slope',
    title: 'A ball falling vertically onto a smooth plane inclined at 20 degrees',
    desc: 'A smooth plane falls to the right at 20 degrees to a dashed horizontal line. A ball falls straight down onto it at 7 metres per second.',
    slope: 20,
    slopeLabel: '20°',
    slopeLabelBelow: true,
    approach: { angle: 70, label: '7 m s^-1' },
  }),

  // ---- lesson 2: the part along the wall ----
  'oblique-impact-surface-along': () => alongWallFigure({
    id: 'oblique-impact-surface-along',
    title: 'The part of the ball\u2019s velocity along the wall before and after the impact, and the impulse of the wall',
    desc: 'A smooth wall is drawn as a hatched horizontal line with a ball on it. A dashed arrow along the wall reaches the ball from the left, labelled before: 3. A dashed arrow of the same length leaves it to the right, labelled after: 3. A solid arrow, the impulse of the wall, points straight away from the wall, at a right angle to both.',
  }),

  // ---- lesson 3: the part at right angles to the wall ----
  'oblique-impact-surface-into': () => perpendicularPartsFigure({
    id: 'oblique-impact-surface-into',
    title: 'Only the parts at right angles to the wall: into it before the impact and away from it after',
    desc: 'Two pictures of a ball on a smooth wall, drawn as a hatched horizontal line. Before: a dashed arrow points straight into the wall, 4 metres per second. After: a dashed arrow half as long points straight away from the wall, 2 metres per second.',
  }),

  // ---- lesson 5: angles given from the normal ----
  'oblique-impact-surface-normal': () => normalAnglesFigure({
    id: 'oblique-impact-surface-normal',
    title: 'A path into a wall and a path away from it, with each angle measured from the normal and from the wall',
    desc: 'A smooth wall is drawn as a hatched horizontal line, with a dashed line at a right angle to it, the normal, where the ball hits. The path in comes down from the upper left, 35 degrees from the normal and 55 degrees from the wall. The path out goes up to the right, 60 degrees from the normal and 30 degrees from the wall.',
  }),

  // ---- lesson 6: the impulse of the wall ----
  'oblique-impact-surface-impulse': () => impulseFigure({
    id: 'oblique-impact-surface-impulse',
    title: 'The ball before and after the impact, with the impulse of the wall',
    desc: 'A smooth wall is drawn as a hatched horizontal line with a ball on it. The path before comes down from the upper left, and its part at right angles to the wall is labelled 4 in. The path after goes up to the right, and its part at right angles to the wall is labelled 2 out. A solid arrow, the impulse of 1.2 newton seconds, points straight away from the wall.',
  }),

  // ---- lesson 7: a wall along i + j ----
  'oblique-impact-surface-diagonal': () => diagonalBarrierFigure({
    id: 'oblique-impact-surface-diagonal',
    title: 'A puck meeting a barrier that lies along i + j, with its velocity split along the barrier and at right angles to it',
    desc: 'A grid with the i direction to the right and the j direction up. A hatched line, the barrier, lies along the diagonal of the squares, in the direction of i + j. A dashed arrow, the velocity 6 i minus 2 j, reaches the barrier from the upper left. Thin dashed lines split it into 2 lots of i + j, along the barrier, and 4 lots of i minus j, at a right angle to it. The velocity after is a dashed arrow straight up the page, 4 j.',
  }),
};
