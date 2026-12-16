// Figures for the Successive collisions topic page (src/pages/courses/further-mechanics/successive-collisions.html).
// Every figure is drawn from the numbers it shows. A chain of collisions is a collisionLine with one row per stage
// (src/book/fmech/figure-lib.mjs, `stages`): the rows are the columns of the page's velocity table, so the picture and
// the table say the same thing (the topic's scaffolding plan, docs/further-mechanics-plan.md section 11, step (a)).
// "Who is behind, and are they faster?" is a motionLine (step (b)); the bouncing ball is a motionGraph of height
// against time (step (e)). A figure on a question carries only the question's given values.
import { collisionLine, motionGraph, motionLine } from '../figure-lib.mjs';

const G = 9.8;
const speed = (text, direction) => (direction ? { label: `${text} m s^-1`, direction } : { label: `${text} m s^-1` });

/** Height of a ball dropped from rest from `height` metres, bouncing with coefficient `e`, at time t (g = 9.8). */
export function bounceHeight(height, e, t) {
  const firstFall = Math.sqrt((2 * height) / G);
  if (t <= firstFall) return height - 0.5 * G * t * t;
  let start = firstFall;
  let launch = e * G * firstFall; // the speed it leaves the floor with after the first bounce
  for (let bounce = 0; bounce < 60; bounce += 1) {
    const flight = (2 * launch) / G;
    if (t <= start + flight) {
      const s = t - start;
      return Math.max(0, launch * s - 0.5 * G * s * s);
    }
    start += flight;
    launch *= e;
  }
  return 0;
}

export const FIGURES = {
  // ---- lesson 1: one collision at a time ----
  'successive-collisions-chain': () => collisionLine({
    id: 'successive-collisions-chain',
    title: 'A hits B, then B hits C: the velocities at each stage',
    desc: 'Three rows on one track, with right as the positive direction; each row is one column of the velocity table. Start: A, 1 kg, moves right at 8 metres per second; B, 1 kg, and C, 2 kg, are at rest. After A hits B: A moves right at 2 metres per second, B moves right at 6 metres per second and C is still at rest. After B hits C: A still moves right at 2 metres per second, B is at rest and C moves right at 3 metres per second.',
    positive: 'right',
    stages: ['Start', 'After A hits B', 'After B hits C'],
    bodies: [
      { label: 'A', mass: '1 kg', velocities: [speed('8'), speed('2'), speed('2')] },
      { label: 'B', mass: '1 kg', velocities: [null, speed('6'), null] },
      { label: 'C', mass: '2 kg', velocities: [null, null, speed('3')] },
    ],
  }),

  // ---- lesson 2: will they collide again? ----
  'successive-collisions-catch-up': () => motionLine({
    id: 'successive-collisions-catch-up',
    title: 'Who is behind, and are they faster? A, B and C after B hits C',
    desc: 'A straight line with right as the positive direction (the x direction) and a fixed point O marked on it. A, B and C sit on the line in that order from left to right. A moves right at 2 metres per second, B is at rest and C moves right at 3 metres per second.',
    range: [0, 9],
    axisLabel: 'x',
    bodies: [
      { label: 'A', at: 1.5, velocity: { label: '2 m s^-1', direction: 'right' } },
      { label: 'B', at: 4.5 },
      { label: 'C', at: 6.5, velocity: { label: '3 m s^-1', direction: 'right' } },
    ],
  }),

  // ---- lesson 3: three particles in a line ----
  'successive-collisions-three': () => collisionLine({
    id: 'successive-collisions-three',
    title: 'A hits B, then B meets C coming the other way',
    desc: 'Three rows on one track, with right as the positive direction. Start: A, 1 kg, moves right at 6 metres per second; B, 2 kg, is at rest; C, 1 kg, moves left at 3 metres per second. After A hits B: A is at rest, B moves right at 3 metres per second and C still moves left at 3 metres per second. After B hits C: A is at rest, B moves right at 0.5 metres per second and C moves right at 2 metres per second.',
    positive: 'right',
    stages: ['Start', 'After A hits B', 'After B hits C'],
    bodies: [
      { label: 'A', mass: '1 kg', velocities: [speed('6'), null, null] },
      { label: 'B', mass: '2 kg', velocities: [null, speed('3'), speed('0.5')] },
      { label: 'C', mass: '1 kg', velocities: [speed('3', 'left'), speed('3', 'left'), speed('2')] },
    ],
  }),

  // ---- lesson 4: a wall that sends a particle back ----
  'successive-collisions-wall': () => collisionLine({
    id: 'successive-collisions-wall',
    title: 'A hits B, B bounces off a wall, and B meets A again',
    desc: 'Four rows on one track, with a fixed wall at the right and right as the positive direction. Start: A, 1 kg, moves right at 9 metres per second and B, 2 kg, is at rest between A and the wall. After A hits B: A moves right at 0.6 metres per second and B moves right at 4.2 metres per second. After B hits the wall: A still moves right at 0.6 metres per second and B moves left at 2.1 metres per second. After A hits B again: A moves left at 1.92 metres per second and B moves left at 0.84 metres per second.',
    positive: 'right',
    wall: 'right',
    stages: ['Start', 'After A hits B', 'After B hits the wall', 'After A hits B again'],
    bodies: [
      { label: 'A', mass: '1 kg', velocities: [speed('9'), speed('0.6'), speed('0.6'), speed('1.92', 'left')] },
      { label: 'B', mass: '2 kg', velocities: [null, speed('4.2'), speed('2.1', 'left'), speed('0.84', 'left')] },
    ],
  }),
  'successive-collisions-meeting': () => motionLine({
    id: 'successive-collisions-meeting',
    title: 'Where A and B are at the moment B hits the wall',
    desc: 'A straight line marked in metres from O, the point where A and B first collided, with right as the positive direction. The wall is 3 metres from O. At the moment B hits the wall, A is 0.75 metres from O moving right at 1 metre per second, and B is at the wall, moving left at 2 metres per second after it bounces.',
    range: [0, 3.5],
    positions: [{ at: 0.75, label: '0.75 m' }, { at: 3, label: 'wall, 3 m' }],
    bodies: [
      { label: 'A', at: 0.75, velocity: { label: '1 m s^-1', direction: 'right' } },
      { label: 'B', at: 3, velocity: { label: '2 m s^-1', direction: 'left' } },
    ],
  }),

  // ---- lesson 6: a bouncing ball ----
  'successive-collisions-bounces': () => motionGraph({
    id: 'successive-collisions-bounces',
    title: 'The height of a ball dropped from 3 metres with e = 0.5, against time',
    desc: 'A graph of height in metres against time in seconds. The ball starts at a height of 3 metres and falls to the floor. It bounces up to 0.75 metres, falls back, bounces up to 0.1875 metres, and so on: each peak is a quarter of the one before, and each flight takes half as long as the one before.',
    kind: 'displacement-time',
    yName: 'h',
    curve: (t) => bounceHeight(3, 0.5, t),
    domain: [0, 2.3],
    x: [0, 2.5, 0.5],
    y: [0, 3.5, 0.5],
    marks: [
      { t: 0, y: 3, label: '3 m' },
      { t: Math.sqrt(6 / G) * 1.5, y: 0.75, label: '0.75 m' },
      { t: Math.sqrt(6 / G) * 2.25, y: 0.1875, label: '0.1875 m', dy: -22 },
    ],
  }),
};
