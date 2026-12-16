// Figures for the Momentum and impulse in two dimensions topic page
// (src/pages/courses/further-mechanics/momentum-vectors.html). Every figure is drawn by momentumTriangle()
// (src/book/fmech/figure-lib.mjs) from the numbers it shows, so a picture cannot disagree with the working on the page.
// A figure on a question carries only the question's given values: no title or description gives an answer.
import { momentumTriangle } from '../figure-lib.mjs';

export const FIGURES = {
  // ---- lesson 2: impulse as a vector ----
  'momentum-vectors-triangle': () => momentumTriangle({
    id: 'momentum-vectors-triangle',
    title: 'The momentum triangle for a cart that is hit by a mallet',
    desc: 'A grid with the i direction to the right and the j direction up. A dashed arrow from the origin to the point (6, 4) shows the cart’s momentum before the hit, in kilogram metres per second. A second dashed arrow from the origin to the point (−2, 10) shows its momentum after. A solid arrow from the end of the first to the end of the second shows the impulse, which is the vector (−8, 6) in newton seconds.',
    before: { x: 6, y: 4, label: 'mu' },
    after: { x: -2, y: 10, label: 'mv' },
    impulseLabel: 'I',
    step: 2,
  }),

  // ---- lesson 3: the size and direction of an impulse ----
  'momentum-vectors-components': () => momentumTriangle({
    id: 'momentum-vectors-components',
    title: 'An impulse of minus 8 i plus 6 j, with its two components and its angle',
    desc: 'A grid with the i direction to the right and the j direction up. A solid arrow from the origin points up and to the left to the point (−8, 6). A dashed line runs 8 units along the i axis to the left of the origin and a dashed line goes 6 units up from its end, making a right-angled triangle. The acute angle between the arrow and the i axis is marked as 36.9 degrees.',
    mode: 'components',
    before: { x: -8, y: 6, label: 'I' },
    legLabels: ['8', '6'],
    angleLabel: '36.9°',
    step: 2,
  }),

  // ---- lesson 6: the angle a path turns through ----
  'momentum-vectors-turn': () => momentumTriangle({
    id: 'momentum-vectors-turn',
    title: 'A puck’s velocity before and after, drawn from one point, with the angle between them',
    desc: 'A grid with the i direction to the right and the j direction up. Two dashed arrows start at the origin. The velocity before, u, goes to the point (5, 2). The velocity after, v, goes to the point (4, 4). The angle between the two arrows is marked as 23.2 degrees.',
    mode: 'turn',
    before: { x: 5, y: 2, label: 'u' },
    after: { x: 4, y: 4, label: 'v' },
    angleLabel: '23.2°',
    step: 1,
  }),
  'momentum-vectors-q-puck': () => momentumTriangle({
    id: 'momentum-vectors-q-puck',
    title: 'An ice hockey puck that is deflected through a right angle',
    desc: 'The i direction is to the right and the j direction is up. Two dashed arrows start at one point. The velocity before points along i and its speed is 24 metres per second. The velocity after points along j and its speed is 7 metres per second. The angle between the two arrows is a right angle.',
    mode: 'turn',
    before: { x: 24, y: 0, label: '24 m s^-1' },
    after: { x: 0, y: 7, label: '7 m s^-1' },
    angleLabel: '90°',
    step: 3,
    hideTickLabels: true,
  }),
};
