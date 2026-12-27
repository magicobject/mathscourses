// Figures for the Newton's law of restitution topic page (src/pages/courses/further-mechanics/restitution.html). Every
// figure is drawn by collisionLine() (src/book/fmech/figure-lib.mjs) from the numbers it shows, so a picture cannot
// disagree with the working on the page. The relative speeds are drawn as brackets labelled "approach" and "separation"
// (the topic's scaffolding plan, docs/further-mechanics-plan.md section 11: name the two speeds on a figure before the
// signed equation). An unknown velocity after a collision is a letter, drawn in the positive direction. A figure on a
// question carries only the question's given values and a letter for what is asked.
import { collisionLine } from '../figure-lib.mjs';
import { dimension, dot, fmt, guideLine, namedArrow, sketch, surface, words } from '../figure-parts.mjs';

const speed = (text, direction) => (direction ? { label: `${text} m s^-1`, direction } : { label: `${text} m s^-1` });

/** The bounce on a floor is drawn for this value of e, so the rebound height is e squared times the drop. */
export const DRAWN_E = 0.7;

/** A ball dropped onto a floor at three moments: at rest at height h, at the floor, and at its rebound height. */
function floorBounceFigure(meta) {
  const [floorY, drop, radius] = [370, 280, 13];
  const rebound = DRAWN_E ** 2 * drop;
  const ballAt = (x, height) => dot([x, floorY - height - radius], radius);
  const heightLine = (x, height, name) => [guideLine([x, floorY - height], [x + 64, floorY - height]), dimension([x + 56, floorY - height], [x + 56, floorY], 0, name, [14, 8, 'start'], { guides: false })];
  const arrivalSpeed = 150;
  return sketch('floorBounce', meta, 720, 430, [
    surface([30, floorY], [690, floorY], [-12, 14]),
    ballAt(110, drop), heightLine(110, drop, 'h'), words([110, floorY - drop - 44], 'at rest', { small: true }),
    ballAt(350, 0),
    namedArrow([330, floorY - 34 - arrivalSpeed], 270, arrivalSpeed, 'u', [-14, -70, 'end'], { kind: 'velocity', small: true }),
    namedArrow([370, floorY - 34], 90, DRAWN_E * arrivalSpeed, 'e u', [14, 40, 'start'], { kind: 'velocity', small: true }),
    ballAt(570, rebound), heightLine(570, rebound, 'e^2 h'), words([570, floorY - rebound - 44], 'at rest', { small: true }),
    words([120, floorY + 46], 'dropped', { small: true }), words([350, floorY + 46], 'at the floor', { small: true }), words([590, floorY + 46], 'highest point', { small: true }),
  ], `data-heights="${fmt(drop)},${fmt(rebound)}"`);
}

export const FIGURES = {
  // ---- lesson 1: how bouncy? ----
  'restitution-wall-bounce': () => collisionLine({
    id: 'restitution-wall-bounce',
    title: 'A tennis ball hits a fixed wall and bounces back more slowly',
    desc: 'Two rows on one track, with a fixed wall at the right and right as the positive direction. Before: the ball moves right, towards the wall, at 12 metres per second, and a bracket between the ball and the wall is labelled approach 12 metres per second. After: the ball moves left, away from the wall, at 9 metres per second, and the bracket is labelled separation 9 metres per second.',
    positive: 'right',
    wall: 'right',
    relative: { approach: '12 m s^-1', separation: '9 m s^-1' },
    bodies: [{ label: 'A', mass: '0.06 kg', before: speed('12'), after: speed('9', 'left') }],
  }),
  'restitution-same-way': () => collisionLine({
    id: 'restitution-same-way',
    title: 'A catches B, both moving the same way, with the speed of approach and the speed of separation',
    desc: 'Two rows on one track, with right as the positive direction. Before: A, 2 kg, moves right at 7 metres per second, behind B, 2 kg, which moves right at 3 metres per second; the bracket between them is labelled approach 4 metres per second. After: A moves right at 4.5 metres per second and B moves right at 5.5 metres per second; the bracket is labelled separation 1 metre per second.',
    positive: 'right',
    relative: { approach: '4 m s^-1', separation: '1 m s^-1' },
    bodies: [
      { label: 'A', mass: '2 kg', before: speed('7'), after: speed('4.5') },
      { label: 'B', mass: '2 kg', before: speed('3'), after: speed('5.5') },
    ],
  }),
  'restitution-head-on': () => collisionLine({
    id: 'restitution-head-on',
    title: 'A and B meet head-on, with the speed of approach and the speed of separation',
    desc: 'Two rows on one track, with right as the positive direction. Before: A, 1 kg, moves right at 5 metres per second and B, 2 kg, moves left at 3 metres per second, towards each other; the bracket between them is labelled approach 8 metres per second. After: A moves left at 3 metres per second and B moves right at 1 metre per second, away from each other; the bracket is labelled separation 4 metres per second.',
    positive: 'right',
    relative: { approach: '8 m s^-1', separation: '4 m s^-1' },
    bodies: [
      { label: 'A', mass: '1 kg', before: speed('5'), after: speed('3', 'left') },
      { label: 'B', mass: '2 kg', before: speed('3', 'left'), after: speed('1') },
    ],
  }),

  // ---- lesson 2: a ball and a wall ----
  'restitution-wall': () => collisionLine({
    id: 'restitution-wall',
    title: 'A ball hits a fixed wall at speed u and rebounds at speed v',
    desc: 'Two rows on one track, with a fixed wall at the right and right as the positive direction. Before: the ball, 0.25 kg, moves right towards the wall at 8 metres per second; the bracket between the ball and the wall is labelled approach 8 metres per second. After: the ball moves left at a speed v that is not known; the bracket is labelled separation v.',
    positive: 'right',
    wall: 'right',
    relative: { approach: '8 m s^-1', separation: 'v' },
    bodies: [{ label: 'A', mass: '0.25 kg', before: speed('8'), after: { label: 'v', direction: 'left' } }],
  }),

  // ---- lesson 3: the signed equation ----
  'restitution-signed': () => collisionLine({
    id: 'restitution-signed',
    title: 'The four velocities of a direct collision, all measured in the positive direction',
    desc: 'Two rows on one track, with right as the positive direction. Before: A, of mass m_A, has velocity u_A and B, of mass m_B, has velocity u_B, both drawn to the right; the bracket between them is labelled approach u_A minus u_B. After: A has velocity v_A and B has velocity v_B, both drawn to the right; the bracket is labelled separation v_B minus v_A.',
    positive: 'right',
    relative: { approach: 'u_A - u_B', separation: 'v_B - v_A' },
    key: true, // the key row below also gives the subscripted masses of the After row room inside the picture
    bodies: [
      { label: 'A', mass: 'm_A', before: { label: 'u_A' }, after: { label: 'v_A' } },
      { label: 'B', mass: 'm_B', before: { label: 'u_B' }, after: { label: 'v_B' } },
    ],
  }),

  // ---- lesson 4: two equations, two unknowns ----
  'restitution-at-rest': () => collisionLine({
    id: 'restitution-at-rest',
    title: 'A moving particle strikes a particle at rest; both velocities after are unknown',
    desc: 'Two rows on one track, with right as the positive direction. Before: A, 3 kg, moves right at 5 metres per second and B, 2 kg, is at rest. After: A and B move with velocities v_A and v_B that are not known, both drawn to the right.',
    positive: 'right',
    bodies: [
      { label: 'A', mass: '3 kg', before: speed('5'), after: { label: 'v_A' } },
      { label: 'B', mass: '2 kg', before: null, after: { label: 'v_B' } },
    ],
  }),

  // ---- lesson 5: perfectly elastic and perfectly inelastic ----
  'restitution-cradle': () => collisionLine({
    id: 'restitution-cradle',
    title: 'Two equal balls in a perfectly elastic collision swap their velocities',
    desc: 'Two rows on one track, with right as the positive direction. Before: A, 1 kg, moves right at 3 metres per second and B, 1 kg, is at rest. After: A is at rest and B moves right at 3 metres per second.',
    positive: 'right',
    relative: { approach: '3 m s^-1', separation: '3 m s^-1' },
    bodies: [
      { label: 'A', mass: '1 kg', before: speed('3'), after: null },
      { label: 'B', mass: '1 kg', before: null, after: speed('3') },
    ],
  }),

  // ---- lesson 6: kinetic energy lost ----
  'restitution-energy': () => collisionLine({
    id: 'restitution-energy',
    title: 'A head-on collision in which both particles turn round',
    desc: 'Two rows on one track, with right as the positive direction. Before: A, 2 kg, moves right at 4 metres per second and B, 3 kg, moves left at 2 metres per second. After: A moves left at 1.4 metres per second and B moves right at 1.6 metres per second.',
    positive: 'right',
    bodies: [
      { label: 'A', mass: '2 kg', before: speed('4'), after: speed('1.4', 'left') },
      { label: 'B', mass: '3 kg', before: speed('2', 'left'), after: speed('1.6') },
    ],
  }),

  // ---- lesson 7: finding e, and conditions on e ----
  'restitution-reverse': () => collisionLine({
    id: 'restitution-reverse',
    title: 'A strikes a heavier particle at rest: does A turn round?',
    desc: 'Two rows on one track, with right as the positive direction. Before: A, 2 kg, moves right at speed u and B, 5 kg, is at rest. After: A and B move with velocities v_A and v_B that are not known, both drawn to the right.',
    positive: 'right',
    bodies: [
      { label: 'A', mass: '2 kg', before: { label: 'u' }, after: { label: 'v_A' } },
      { label: 'B', mass: '5 kg', before: null, after: { label: 'v_B' } },
    ],
  }),

  // ---- exam question 3: a collision, then a wall ----
  'restitution-q-wall-after': () => collisionLine({
    id: 'restitution-q-wall-after',
    title: 'A strikes B, which is at rest, and B then moves on towards a fixed wall',
    desc: 'One row on one track, with a fixed wall at the right and right as the positive direction. Before: A, 4 kg, moves right at 2.5 metres per second and B, 1 kg, is at rest between A and the wall.',
    positive: 'right',
    wall: 'right',
    bodies: [
      { label: 'A', mass: '4 kg', before: speed('2.5') },
      { label: 'B', mass: '1 kg', before: null },
    ],
  }),

  // ---- lesson 2: a floor is a wall lying down ----
  'restitution-floor-bounce': () => floorBounceFigure({
    id: 'restitution-floor-bounce',
    title: 'A ball dropped onto a floor: at its starting height, at the floor, and at its rebound height',
    desc: 'Three stages of one bounce, side by side above a floor. First the ball is at rest at a height h. Next it is at the floor, with a dashed arrow pointing down labelled u, its speed as it hits the floor, and a shorter dashed arrow pointing up labelled e u, its speed as it leaves. Last it is at rest at its highest point, at a smaller height labelled e squared h.',
  }),
};
