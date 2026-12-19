// Pictures for the moments terms of the A-level Mechanics glossary: moment, perpendicular distance, uniform rod, centre of
// mass and about to tilt, and the triangle of forces. See draw.mjs.
import {
  picture, text, line, arrow, ceiling, dot, rightAngleMark, dimension, labelledForce, labelBeyond, turnArrow, pivot, polar, round,
} from './draw.mjs';

const rod = (x0, x1, y) => `<line class="rod" x1="${x0}" y1="${y}" x2="${x1}" y2="${y}"/>`;

export const STATICS_FIGURES = {
  moment: picture({
    id: 'moment',
    height: 214,
    description: 'A spanner shown as a horizontal bar turning about a point O at its left end. A force F pushes down at the right end, at right angles to the bar. A double-headed dimension line above the bar, labelled d, shows the distance from O to the force. A curved clockwise arrow around O shows the turning effect.',
    body: [
      line(80, 100, 80, 62, 'guide'), line(250, 100, 250, 62, 'guide'), dimension(80, 68, 250, 68), text(165, 56, 'd', { cls: 'big' }),
      rod(80, 250, 108), dot(80, 108, 7), text(66, 138, 'O', { anchor: 'end' }),
      turnArrow(80, 108, 34, 130, -40, { clockwise: true }),
      labelledForce(250, 108, 270, 62, 'F', 'force', 'right'),
      text(110, 168, 'turning effect', { anchor: 'start', cls: 'small' }), text(160, 204, 'moment = F \u00d7 d', { cls: 'big' }),
    ],
  }),

  'perpendicular-distance': (() => {
    const O = [60, 126];
    const A = [212, 96];
    const angle = 35;
    const direction = [Math.cos((angle * Math.PI) / 180), -Math.sin((angle * Math.PI) / 180)];
    const along = (O[0] - A[0]) * direction[0] + (O[1] - A[1]) * direction[1];
    const foot = [A[0] + direction[0] * along, A[1] + direction[1] * along];
    const toward = (Math.atan2(foot[1] - O[1], O[0] - foot[0]) * 180) / Math.PI; // direction from the foot back to O
    const [tipX, tipY] = polar(A[0], A[1], 62, angle);
    const [farX, farY] = polar(A[0], A[1], 78, angle);
    return picture({
      id: 'perpendicular-distance',
      height: 214,
      description: 'A point O on the left and a force F acting at a point to its right, pointing up and to the right. The long dashed line through the force is its line of action. A second dashed line runs from O to the line of action and meets it at a right angle, marked with a small square, and is labelled d: the perpendicular distance.',
      body: [
        line(foot[0] - direction[0] * 30, foot[1] - direction[1] * 30, farX, farY, 'guide'),
        line(O[0], O[1], foot[0], foot[1], 'line'), rightAngleMark(foot[0], foot[1], angle, toward, 12),
        arrow(A[0], A[1], tipX, tipY, 'force'), dot(A[0], A[1], 5), text(tipX - 8, tipY - 14, 'F', { anchor: 'end' }),
        dot(O[0], O[1], 6.5), text(O[0] - 10, O[1] - 10, 'O', { anchor: 'end' }),
        text((O[0] + foot[0]) / 2 - 12, (O[1] + foot[1]) / 2 + 6, 'd', { anchor: 'end', cls: 'big' }),
        text(foot[0] + 70, foot[1] + 4, 'line of action', { anchor: 'start', cls: 'small' }),
      ],
    });
  })(),

  'uniform-rod': picture({
    id: 'uniform-rod',
    height: 196,
    description: 'A horizontal rod with two equal dimension lines below it, one from each end to the middle, each labelled half the length. The weight W is a single arrow pointing straight down from the exact middle of the rod.',
    body: [
      text(160, 40, 'the weight acts at the middle', { cls: 'small' }),
      rod(40, 280, 80), labelledForce(160, 80, 270, 44, 'W', 'force', 'right'),
      line(40, 88, 40, 156, 'guide'), line(160, 134, 160, 156, 'guide'), line(280, 88, 280, 156, 'guide'),
      dimension(40, 148, 160, 148), dimension(160, 148, 280, 148),
      text(100, 174, 'half the length', { cls: 'small' }), text(220, 174, 'half the length', { cls: 'small' }),
    ],
  }),

  'centre-of-mass': picture({
    id: 'centre-of-mass',
    height: 214,
    description: 'A rod with a heavy block fixed on its right-hand end, hanging level from a string attached to a ceiling. The string is attached much nearer the heavy end, at the point marked centre of mass. The weight W is one arrow straight down from that point.',
    body: [
      ceiling(140, 260, 22), line(200, 22, 200, 96, 'string'),
      rod(44, 280, 100), `<rect class="rod-heavy" x="234" y="80" width="46" height="40"/>`,
      dot(200, 100, 6.5), labelledForce(200, 100, 270, 54, 'W', 'force', 'right'),
      text(188, 82, 'centre of mass', { anchor: 'end' }),
      text(160, 196, 'it hangs level from the centre of mass', { cls: 'small' }),
    ],
  }),

  'about-to-tilt': picture({
    id: 'about-to-tilt',
    height: 214,
    description: 'A beam resting on two supports, A on the left and B on the right, with a heavy load pressing down near its right-hand end, beyond B. The reaction at B points up. At A the beam is just lifting off the support, so A is labelled reaction equals 0. The weight W acts down from the middle of the beam.',
    body: [
      pivot(70, 112, 14), pivot(204, 102, 14),
      rod(30, 292, 96),
      labelledForce(204, 96, 90, 56, 'R'), labelledForce(160, 96, 270, 38, 'W', 'force', 'right'), labelledForce(272, 96, 270, 56, 'load', 'force', 'left'),
      text(70, 148, 'A'), text(70, 174, 'R = 0'), text(204, 148, 'B'),
      text(160, 208, 'lifting off at A: about to tilt about B', { cls: 'small' }),
    ],
  }),

  'triangle-of-forces': (() => {
    const [ax, ay, bx, cy] = [34, 150, 106, 96]; // legs 72 and 54: forces 12 and 9, hypotenuse 90 for 15
    const [px, py] = [236, 128];
    return picture({
      id: 'triangle-of-forces',
      height: 196,
      description: 'On the left, three arrows drawn head to tail form a closed right-angled triangle: 12 N to the right along the base, 9 N upward, then 15 N along the sloping side back to the start. On the right, the same three forces are drawn from one particle in equilibrium.',
      body: [
        arrow(ax, ay, bx, ay, 'force'), text((ax + bx) / 2, ay + 24, '12 N'),
        arrow(bx, ay, bx, cy, 'force'), text(bx + 12, (ay + cy) / 2 + 5, '9 N', { anchor: 'start' }),
        arrow(bx, cy, ax, ay, 'force'), text((ax + bx) / 2 - 10, (ay + cy) / 2 - 12, '15 N', { anchor: 'end' }),
        dot(px, py, 6), labelledForce(px, py, 0, 36, '12 N'), labelledForce(px, py, 90, 27, '9 N'), labelledForce(px, py, 216.87, 45, '15 N'),
        text(160, 16, 'head to tail: they close up', { cls: 'small' }),
      ],
    });
  })(),
};
