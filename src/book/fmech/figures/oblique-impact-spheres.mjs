// Figures for the Oblique impact of two smooth spheres topic page
// (src/pages/courses/further-mechanics/oblique-impact-spheres.html). Figures are drawn by obliqueImpact() with
// kind 'spheres' (src/book/fmech/figure-lib.mjs) or by the functions in this file, from the components of the velocities it shows, so a picture cannot
// disagree with the working on the page. A figure on a question carries only the question's given values.
import { collisionLine, obliqueImpact } from '../figure-lib.mjs';
import { angleArc, arrowSvg, dot, fmt, guideLine, pointAlong, rightAngleMark, sketch, solidLine, toDegrees, words } from '../figure-parts.mjs';

/** The direction, in degrees anticlockwise from the line of centres (from A to B), of a velocity with these components. */
const directionOf = (along, across) => (Math.atan2(across, along) * 180) / Math.PI;

// ---------- pictures put together in this file ----------

/** The page's running example (0.3 kg each, e = 0.5): parts along and across the line of centres, in metres per second. */
export const RUNNING = Object.freeze({ before: { along: 12, across: 5 }, after: { along: 3, across: 5, along_B: 9 } });
const SPEED_UNIT = 16; // drawing units for 1 m s^-1
const BALL = 36;
const CLEAR_OF_BALL = 44; // an arrow stops, or starts, this far from the centre of its sphere

/** The spheres of lesson 1's worked example at the moment they touch: the path of A's centre, d and the line of centres. */
function contactTriangleFigure(meta, { radius, pathDistance }) {
  const unit = 40; // drawing units for a centimetre
  const apart = 2 * radius * unit;
  const centreA = [250, 150];
  const alpha = toDegrees(Math.asin(pathDistance / (2 * radius)));
  const centreB = pointAlong(centreA, apart, -alpha);
  const foot = [centreB[0], centreA[1]];
  const middle = [(centreA[0] + centreB[0]) / 2, (centreA[1] + centreB[1]) / 2];
  const ball = ([x, y], name) => `<circle class="body-block" data-ball="${name}" cx="${fmt(x)}" cy="${fmt(y)}" r="${fmt(radius * unit)}"/>`;
  return sketch('contactTriangle', meta, 720, 436, [
    ball(centreA, 'A'), ball(centreB, 'B'),
    guideLine([30, centreA[1]], [690, centreA[1]]),
    arrowSvg(34, centreA[1], 128, centreA[1], { kind: 'velocity', data: ' data-path-of="A"' }),
    solidLine(centreA, centreB, 'line'), solidLine(foot, centreB, 'line'),
    rightAngleMark(foot, 180, 18), angleArc(centreA, 48, 0, -alpha, '\u03b1', { labelRadius: 72 }),
    dot(centreA, 7), dot(centreB, 7),
    words([centreA[0] - 12, centreA[1] - 16], 'A', { anchor: 'end' }), words([centreB[0] + 4, centreB[1] + 42], 'B'),
    words([middle[0] - 30, middle[1] - 6], '5.2 cm', { anchor: 'end', small: true }),
    words([foot[0] + 14, foot[1] + 38], 'd = 3.9 cm', { anchor: 'start', small: true }),
    words([690, centreA[1] - 16], 'path of A\u2019s centre', { anchor: 'end', small: true }),
  ], `data-alpha="${fmt(alpha)}"`);
}

/** An arrow for one part of a velocity, drawn to the page's scale and carrying its size. */
const partArrow = (from, angle, size, part, sphere, row) => arrowSvg(...from, ...pointAlong(from, size * SPEED_UNIT, angle), { kind: 'velocity', data: ` data-part="${part}" data-size="${size}" data-of="${sphere}" data-row="${row}"` });

/**
 * The running example split into parts, in a "Before" row and an "Immediately after" row. `showAlongAfter` is false in
 * lesson 2, where the parts along the line of centres after the impact are not known yet.
 */
function partsFigure(meta, { showAlongAfter }) {
  const [ax, bx] = [392, 392 + 2 * BALL];
  const row = (y, name, heading, lineEnd = 690) => [
    `<line class="guide" data-line-of-centres="${name}" x1="30" y1="${y}" x2="${lineEnd}" y2="${y}"/>`,
    [['A', ax], ['B', bx]].map(([sphere, x]) => [`<circle class="body-block" cx="${x}" cy="${y}" r="${BALL}"/>`, words([x, y + 9], sphere)]),
    words([24, y - 92], heading, { anchor: 'start' }),
  ];
  const [beforeY, afterY] = [130, 390];
  const { before, after } = RUNNING;
  const arrival = toDegrees(Math.atan2(before.across, before.along));
  const tip = pointAlong([ax, beforeY], CLEAR_OF_BALL, arrival + 180);
  const tail = [tip[0] - before.along * SPEED_UNIT, tip[1] + before.across * SPEED_UNIT];
  const parts = [
    row(beforeY, 'before', 'Before'), row(afterY, 'after', 'Immediately after', showAlongAfter ? bx : 690), // B's arrow takes the place of the line on its right
    guideLine([tip[0], tail[1]], tip),
    arrowSvg(...tail, ...tip, { kind: 'velocity', data: ' data-whole="13" data-of="A" data-row="before"' }),
    partArrow(tail, 0, before.along, 'along', 'A', 'before'), partArrow(tail, 90, before.across, 'across', 'A', 'before'),
    words([tail[0] + 96, tail[1] + 34], '12 along', { small: true }), words([tail[0] - 14, tail[1] - 32], '5 across', { anchor: 'end', small: true }),
    words([(tail[0] + tip[0]) / 2 + 6, (tail[1] + tip[1]) / 2 - 26], '13 m s^-1', { small: true }),
    words([bx + 6, beforeY - BALL - 16], 'at rest', { anchor: 'start', small: true }),
  ];
  if (!showAlongAfter) {
    const start = [ax, afterY - CLEAR_OF_BALL];
    parts.push(partArrow(start, 90, after.across, 'across', 'A', 'after'), words([ax - 14, start[1] - 32], '5 across', { anchor: 'end', small: true }),
      words([bx + 6, afterY - BALL - 16], '0 across', { anchor: 'start', small: true }));
  } else {
    const start = [ax, afterY - CLEAR_OF_BALL];
    parts.push(partArrow(start, 90, after.across, 'across', 'A', 'after'), words([start[0] - 14, start[1] - 32], '5 across', { anchor: 'end', small: true }),
      partArrow(start, 0, after.along, 'along', 'A', 'after'), words([start[0] + 12, start[1] - 16], 'A: 3 along', { anchor: 'start', small: true }),
      partArrow([bx + CLEAR_OF_BALL, afterY], 0, after.along_B, 'along', 'B', 'after'), words([bx + CLEAR_OF_BALL + 72, afterY + 34], 'B: 9 along', { small: true }));
  }
  return sketch('sphereParts', meta, 720, 450, parts);
}

/** A's path before and after the impact drawn from one point, with alpha, theta and the angle of deflection between them. */
function deflectionFigure(meta) {
  const from = [70, 390];
  const alpha = directionOf(RUNNING.before.along, RUNNING.before.across);
  const theta = directionOf(RUNNING.after.along, RUNNING.after.across);
  const pathLength = 350;
  const path = (angle, name) => arrowSvg(...from, ...pointAlong(from, pathLength, angle), { kind: 'velocity', data: ` data-path="${name}" data-angle="${fmt(angle)}"` });
  const [endBefore, endAfter] = [pointAlong(from, pathLength, alpha), pointAlong(from, pathLength, theta)];
  return sketch('deflection', meta, 720, 440, [
    guideLine([from[0] - 40, from[1]], [690, from[1]]),
    path(alpha, 'before'), path(theta, 'after'),
    angleArc(from, 118, 0, alpha, '\u03b1', { labelRadius: 146 }),
    angleArc(from, 204, 0, theta, '\u03b8', { labelRadius: 232, labelAngle: 9 }),
    angleArc(from, 276, alpha, theta, 'deflection \u03b8 - \u03b1', { labelRadius: 294, anchor: 'start' }),
    words([endBefore[0] + 14, endBefore[1] + 8], 'path before', { anchor: 'start', small: true }),
    words([endAfter[0] + 14, endAfter[1] + 8], 'path after', { anchor: 'start', small: true }),
    words([690, from[1] + 34], 'line of centres', { anchor: 'end', small: true }),
    dot(from, 7),
  ], `data-alpha="${fmt(alpha)}" data-theta="${fmt(theta)}"`);
}

/** Lesson 4's unequal masses (1 kg and 3 kg, e = 0.5): parts along and across the line of centres, in metres per second. */
export const UNEQUAL = Object.freeze({ before: { along: 5, across: 8.66 }, after: { along: -0.625, across: 8.66, along_B: 1.875 } });

/** The unequal spheres before and after, side by side, with A's parts after the impact as thin dashed legs. */
function bouncesBackFigure(meta) {
  const scale = 22; // drawing units for 1 m s^-1
  const { before, after } = UNEQUAL;
  const pair = (x, y, name) => [
    `<line class="guide" data-line-of-centres="${name}" x1="${x - 90}" y1="${y}" x2="${x + 190}" y2="${y}"/>`,
    [['A', x], ['B', x + 2 * BALL]].map(([sphere, at]) => [`<circle class="body-block" cx="${at}" cy="${y}" r="${BALL}"/>`, words([at, y + 9], sphere)]),
  ];
  const [beforeA, afterA] = [[180, 110], [460, 340]];
  const arrival = directionOf(before.along, before.across);
  const tip = pointAlong(beforeA, CLEAR_OF_BALL, arrival + 180);
  const tail = [tip[0] - before.along * scale, tip[1] + before.across * scale];
  const start = [afterA[0], afterA[1] - CLEAR_OF_BALL];
  const corner = [start[0], start[1] - after.across * scale];
  const end = [corner[0] + after.along * scale, corner[1]];
  const startB = [afterA[0] + 2 * BALL + CLEAR_OF_BALL, afterA[1]];
  return sketch('bouncesBack', meta, 720, 440, [
    pair(...beforeA, 'before'), pair(...afterA, 'after'),
    words([beforeA[0], beforeA[1] - BALL - 14], '1 kg', { small: true }), words([beforeA[0] + 2 * BALL, beforeA[1] - BALL - 14], '3 kg', { small: true }),
    words([24, 34], 'Before', { anchor: 'start' }), words([370, 34], 'After', { anchor: 'start' }),
    arrowSvg(...tail, ...tip, { kind: 'velocity', data: ' data-whole="10" data-of="A" data-row="before"' }), words([(tail[0] + tip[0]) / 2 + 18, (tail[1] + tip[1]) / 2 + 24], '10 m s^-1', { anchor: 'start', small: true }),
    guideLine(start, corner), guideLine(corner, end),
    arrowSvg(...start, ...end, { kind: 'velocity', data: ` data-of="A" data-row="after" data-along="${after.along}" data-across="${after.across}"` }),
    words([start[0] + 14, (start[1] + corner[1]) / 2 + 8], `${after.across} across`, { anchor: 'start', small: true }), words([end[0] - 2, end[1] - 16], `${-after.along} back`, { small: true }),
    arrowSvg(...startB, startB[0] + after.along_B * scale, startB[1], { kind: 'velocity', data: ` data-of="B" data-row="after" data-along="${after.along_B}"` }), words([startB[0] + 24, startB[1] + 62], `B: ${after.along_B} along`, { small: true }),
  ]);
}

export const FIGURES = {
  // ---- lesson 1: the running example before the impact (12 along the line of centres and 5 across it) ----
  'oblique-impact-spheres-line': () => obliqueImpact({
    id: 'oblique-impact-spheres-line',
    kind: 'spheres',
    title: 'Two smooth spheres at the moment they touch, with the line of centres through them',
    desc: 'Seen from above, sphere A of mass 0.3 kilograms touches sphere B of mass 0.3 kilograms. A dashed line, the line of centres, runs through both centres. A arrives from the lower left at 13 metres per second, at an angle alpha to the line of centres. B is at rest.',
    spheres: [
      { label: 'A', mass: '0.3 kg', before: { angle: directionOf(12, 5), label: '13 m s^-1', angleLabel: 'α' } },
      { label: 'B', mass: '0.3 kg', before: null },
    ],
  }),

  // ---- lesson 1's worked example: where the line of centres points ----
  'oblique-impact-spheres-contact': () => contactTriangleFigure({
    id: 'oblique-impact-spheres-contact',
    title: 'Two balls touching, with the path of the centre of A passing to one side of the centre of B',
    desc: 'Ball A and ball B, each of radius 2.6 centimetres, at the moment they touch. The path of A\u2019s centre is a dashed line going to the right through A and on past B. The line of centres joins A to B and is labelled 5.2 centimetres, two radii. A line from the centre of B meets the path at a right angle and is labelled d, 3.9 centimetres. These make a right-angled triangle whose longest side is the line of centres. The angle alpha is marked at A, between the path and the line of centres.',
  }, { radius: 2.6, pathDistance: 3.9 }),

  // ---- lessons 2 to 4: the running example, one step at a time ----
  'oblique-impact-spheres-across': () => partsFigure({
    id: 'oblique-impact-spheres-across',
    title: 'The part of each velocity across the line of centres, before and after the impact',
    desc: 'Two rows, each with the spheres A and B touching and the line of centres dashed through them. Before: A arrives from the lower left at 13 metres per second, split into a part of 12 along the line of centres and a part of 5 across it, and B is at rest. Immediately after: A still has a part of 5 across the line, drawn the same length as before, and B has 0 across it. The parts along the line after the impact are not shown, because they are not known yet.',
  }, { showAlongAfter: false }),
  'oblique-impact-spheres-along': () => collisionLine({
    id: 'oblique-impact-spheres-along',
    title: 'Along the line of centres only: a direct collision',
    desc: 'The parts of the velocities along the line of centres, on a straight track with the positive direction to the right. Before: A, of mass 0.3 kilograms, moves at 12 metres per second towards B, of mass 0.3 kilograms, which is at rest. After: A has velocity x and B has velocity y, both drawn in the positive direction.',
    positive: 'right',
    bodies: [
      { label: 'A', mass: '0.3 kg', before: { label: '12 m s^-1' }, after: { label: 'x' } },
      { label: 'B', mass: '0.3 kg', before: null, after: { label: 'y' } },
    ],
  }),
  'oblique-impact-spheres-parts': () => partsFigure({
    id: 'oblique-impact-spheres-parts',
    title: 'The whole table as a picture: every part of each velocity before and after the impact',
    desc: 'Two rows, each with the spheres A and B touching and the line of centres dashed through them. Before: A arrives from the lower left at 13 metres per second, split into 12 along the line of centres and 5 across it, and B is at rest. Immediately after: A has 3 along the line and still 5 across it, and B has 9 along the line and nothing across it. The arrows are drawn to one scale.',
  }, { showAlongAfter: true }),

  // ---- lesson 7: the angle of deflection ----
  'oblique-impact-spheres-deflection': () => deflectionFigure({
    id: 'oblique-impact-spheres-deflection',
    title: 'The path of A before and after the impact, drawn from one point, with the angle of deflection between them',
    desc: 'The line of centres is a dashed line across the picture. Two dashed arrows start from one point on it. The path before the impact rises to the right at the angle alpha to the line of centres. The path after rises more steeply, at the angle theta to the same line. The angle between the two paths is marked as the deflection, theta minus alpha.',
  }),

  // ---- lesson 6: the running example before and after (e = 0.5) ----
  'oblique-impact-spheres-running': () => obliqueImpact({
    id: 'oblique-impact-spheres-running',
    kind: 'spheres',
    title: 'The two spheres before and immediately after the impact',
    desc: 'Before: A arrives at 13 metres per second at an angle alpha to the line of centres, and B is at rest. Immediately after: A leaves with velocity v A at an angle theta to the line of centres, steeper than before, and B moves off along the line of centres at 9 metres per second.',
    spheres: [
      { label: 'A', mass: '0.3 kg', before: { angle: directionOf(12, 5), label: '13 m s^-1', angleLabel: 'α' }, after: { angle: directionOf(3, 5), label: 'v_A', angleLabel: 'θ' } },
      { label: 'B', mass: '0.3 kg', before: null, after: { angle: 0, label: '9 m s^-1' } },
    ],
  }),

  // ---- lesson 5: both spheres moving (A 1 kg: 6 along, 8 across; B 2 kg: -1.5 along, -2 across; e = 0.5) ----
  'oblique-impact-spheres-both': () => obliqueImpact({
    id: 'oblique-impact-spheres-both',
    kind: 'spheres',
    title: 'Two moving spheres before and immediately after an oblique impact',
    desc: 'Before: A, of mass 1 kilogram, arrives from the lower left at 10 metres per second. B, of mass 2 kilograms, arrives from the upper right at 2.5 metres per second. Immediately after: A moves up and slightly back to the left with velocity v A, and B moves down and to the right with velocity v B.',
    spheres: [
      { label: 'A', mass: '1 kg', before: { angle: directionOf(6, 8), label: '10 m s^-1' }, after: { angle: directionOf(-1.5, 8), label: 'v_A' } },
      { label: 'B', mass: '2 kg', before: { angle: directionOf(-1.5, -2), label: '2.5 m s^-1' }, after: { angle: directionOf(2.25, -2), label: 'v_B' } },
    ],
  }),

  // ---- exam question 4: given values only ----
  'oblique-impact-spheres-q-both': () => obliqueImpact({
    id: 'oblique-impact-spheres-q-both',
    kind: 'spheres',
    title: 'Two equal smooth spheres moving towards each other just before an oblique impact',
    desc: 'Seen from above, spheres A and B, each of mass 0.5 kilograms, touch. A arrives at 6 metres per second at 60 degrees to the line of centres. B moves along the line of centres towards A at 2 metres per second.',
    spheres: [
      { label: 'A', mass: '0.5 kg', before: { angle: 60, label: '6 m s^-1', angleLabel: '60°' } },
      { label: 'B', mass: '0.5 kg', before: { angle: 180, label: '2 m s^-1' } },
    ],
  }),

  // ---- lesson 4: unequal masses, A bounces back along the line of centres ----
  'oblique-impact-spheres-bounces-back': () => bouncesBackFigure({
    id: 'oblique-impact-spheres-bounces-back',
    title: 'A light sphere hitting a heavier one: it bounces back along the line of centres and keeps its part across it',
    desc: 'Two pictures side by side, each with the spheres A and B touching and the line of centres dashed through them. Before: A arrives from the lower left at 10 metres per second and B is at rest. After: A moves up the page and slightly back to the left. Thin dashed lines show its two parts, 8.66 across the line of centres and 0.625 back along it. B moves to the right along the line of centres at 1.875 metres per second.',
  }),
};
