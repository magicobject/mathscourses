// Figures for the Momentum and impulse in a straight line topic page (src/pages/courses/further-mechanics/momentum-impulse.html).
// Every figure is drawn by collisionLine(), forceDiagram() or forceGraph() (src/book/fmech/figure-lib.mjs) from the
// numbers it shows, so a picture cannot disagree with the working on the page. The positive direction is drawn on every
// collision figure; a velocity is dashed and a force solid. A figure on a question carries only the question's given
// values: a title or description never gives an answer.
import { collisionLine, forceDiagram, forceGraph } from '../figure-lib.mjs';

const RIGHT = 0;
const UP = 90;
const DOWN = 270;

export const FIGURES = {
  // ---- lesson 1: momentum has a sign ----
  'momentum-impulse-trolleys': () => collisionLine({
    id: 'momentum-impulse-trolleys',
    title: 'Two trolleys on a straight track, one moving right and one moving left',
    desc: 'A track with the positive direction marked to the right. Trolley A, mass 2.5 kilograms, moves to the right at 6 metres per second. Trolley B, mass 4 kilograms, moves to the left at 3 metres per second.',
    bodies: [
      { label: 'A', mass: '2.5 kg', before: { label: '6 m s^-1', direction: 'right' } },
      { label: 'B', mass: '4 kg', before: { label: '3 m s^-1', direction: 'left' } },
    ],
    positive: 'right',
  }),

  // ---- lesson 2: a force acting for a time ----
  'momentum-impulse-sledge-push': () => forceDiagram({
    id: 'momentum-impulse-sledge-push',
    title: 'A sledge on level ice pushed by a horizontal force',
    desc: 'A block labelled sledge on a level surface. An arrow labelled W points down and an arrow labelled R points up. An arrow labelled 35 N points to the right: the push, which acts for 4 seconds.',
    body: 'block',
    bodyLabel: 'sledge',
    surface: 'below',
    forces: [{ label: 'W', angle: DOWN }, { label: 'R', angle: UP, rightAngle: true }, { label: '35 N', angle: RIGHT, length: 0.8 }],
  }),

  // ---- lesson 3: impulse equals the change in momentum ----
  'momentum-impulse-ball-caught': () => collisionLine({
    id: 'momentum-impulse-ball-caught',
    title: 'A ball moving to the right and then at rest after it is caught',
    desc: 'A track with the positive direction marked to the right. In the Before row a ball of mass 0.45 kilograms moves to the right at 18 metres per second. In the After row the ball is at rest.',
    bodies: [{ label: 'B', mass: '0.45 kg', before: { label: '18 m s^-1', direction: 'right' }, after: null }],
    positive: 'right',
  }),

  // ---- lesson 4: a rebound ----
  'momentum-impulse-squash-ball': () => collisionLine({
    id: 'momentum-impulse-squash-ball',
    title: 'A ball hitting a wall and bouncing back, with the impulse of the wall on the ball',
    desc: 'A track with the positive direction marked to the right and a fixed wall on the right. Before: a ball of mass 0.3 kilograms moves to the right, towards the wall, at 14 metres per second. During the impact: the wall pushes the ball back with an impulse I to the left. After: the ball moves to the left at 9 metres per second.',
    bodies: [{ label: 'B', mass: '0.3 kg', before: { label: '14 m s^-1', direction: 'right' }, after: { label: '9 m s^-1', direction: 'left' } }],
    positive: 'right',
    wall: 'right',
    impulses: true,
    key: true,
  }),
  'momentum-impulse-q-buffer': () => collisionLine({
    id: 'momentum-impulse-q-buffer',
    title: 'A trolley hitting a buffer and moving away',
    desc: 'A track with the positive direction marked to the right and a fixed buffer on the right. Before: a trolley of mass 6 kilograms moves to the right, towards the buffer, at 2.5 metres per second. After: the trolley moves to the left at 1.5 metres per second.',
    bodies: [{ label: 'T', mass: '6 kg', before: { label: '2.5 m s^-1', direction: 'right' }, after: { label: '1.5 m s^-1', direction: 'left' } }],
    positive: 'right',
    wall: 'right',
  }),

  // ---- lesson 5: the area under a force and time graph ----
  'momentum-impulse-graph-hovercraft': () => forceGraph({
    id: 'momentum-impulse-graph-hovercraft',
    title: 'A force and time graph in the shape of a trapezium, with the area hatched',
    desc: 'Force F in newtons against time t in seconds. The force rises in a straight line from 0 at t = 0 to 10 newtons at t = 2, stays at 10 newtons until t = 6, then falls in a straight line to 0 at t = 8. The area between the graph and the time axis is hatched.',
    points: [[0, 0], [2, 10], [6, 10], [8, 0]],
    x: [0, 9, 1],
    y: [0, 12, 2],
    shade: { from: 0, to: 8 },
  }),
  'momentum-impulse-graph-negative': () => forceGraph({
    id: 'momentum-impulse-graph-negative',
    title: 'A force and time graph that goes below the time axis, with the area hatched',
    desc: 'Force F in newtons against time t in seconds. The force rises from 0 at t = 0 to 6 newtons at t = 1, stays at 6 newtons until t = 3, then falls to 0 at t = 4. It then goes below the axis, to minus 3 newtons at t = 6, and returns to 0 at t = 7. The area between the graph and the time axis is hatched, above and below.',
    points: [[0, 0], [1, 6], [3, 6], [4, 0], [6, -3], [7, 0]],
    x: [0, 8, 1],
    y: [-6, 9, 3],
    shade: { from: 0, to: 7 },
  }),
  'momentum-impulse-q-trapezium': () => forceGraph({
    id: 'momentum-impulse-q-trapezium',
    title: 'A force and time graph in the shape of a trapezium',
    desc: 'Force F in newtons against time t in seconds. The force rises in a straight line from 0 at t = 0 to 9 newtons at t = 1, stays at 9 newtons until t = 4, then falls in a straight line to 0 at t = 5.',
    points: [[0, 0], [1, 9], [4, 9], [5, 0]],
    x: [0, 6, 1],
    y: [0, 12, 3],
    shade: { from: 0, to: 5 },
  }),
  'momentum-impulse-q-two-areas': () => forceGraph({
    id: 'momentum-impulse-q-two-areas',
    title: 'A force and time graph with a part above the time axis and a part below it',
    desc: 'Force F in newtons against time t in seconds. The force rises from 0 at t = 0 to 6 newtons at t = 3 and falls to 0 at t = 5. It then goes below the axis, to minus 4 newtons at t = 6, and returns to 0 at t = 7.',
    points: [[0, 0], [3, 6], [5, 0], [6, -4], [7, 0]],
    x: [0, 8, 1],
    y: [-6, 8, 2],
    shade: { from: 0, to: 7 },
  }),
  'momentum-impulse-q-exam-graph': () => forceGraph({
    id: 'momentum-impulse-q-exam-graph',
    title: 'A force and time graph in the shape of a trapezium',
    desc: 'Force F in newtons against time t in seconds. The force rises in a straight line from 0 at t = 0 to 15 newtons at t = 3, stays at 15 newtons until t = 8, then falls in a straight line to 0 at t = 10.',
    points: [[0, 0], [3, 15], [8, 15], [10, 0]],
    x: [0, 11, 1],
    y: [0, 18, 3],
    shade: { from: 0, to: 10 },
  }),
};
