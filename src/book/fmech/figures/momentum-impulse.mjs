// Figures for the Momentum and impulse in a straight line topic page (src/pages/courses/further-mechanics/momentum-impulse.html).
// Every figure is drawn by collisionLine() or forceDiagram() (src/book/fmech/figure-lib.mjs) from the
// numbers it shows, so a picture cannot disagree with the working on the page. The positive direction is drawn on every
// collision figure; a velocity is dashed and a force solid. A figure on a question carries only the question's given
// values: a title or description never gives an answer.
import { collisionLine, forceDiagram } from '../figure-lib.mjs';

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
    bodies: [{ label: 'ball', mass: '0.45 kg', before: { label: '18 m s^-1', direction: 'right' }, after: null }],
    positive: 'right',
  }),

  // ---- lesson 4: a rebound ----
  'momentum-impulse-squash-ball': () => collisionLine({
    id: 'momentum-impulse-squash-ball',
    title: 'A ball hitting a wall and bouncing back, with the impulse of the wall on the ball',
    desc: 'A track with the positive direction marked to the right and a fixed wall on the right. Before: a ball of mass 0.3 kilograms moves to the right, towards the wall, at 14 metres per second. During the impact: the wall pushes the ball back with an impulse I to the left. After: the ball moves to the left at 9 metres per second.',
    bodies: [{ label: 'ball', mass: '0.3 kg', before: { label: '14 m s^-1', direction: 'right' }, after: { label: '9 m s^-1', direction: 'left' } }],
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
};
