// Figures for the Circular motion at constant speed topic page
// (src/pages/courses/further-mechanics/circular-motion.html). Every figure is drawn by circleFromAbove()
// (src/book/fmech/figure-lib.mjs) from the values it shows, so a picture cannot disagree with the working on the page.
// A figure on a question carries only the question's given values and a letter for what is asked: no title or
// description gives an answer. The particle goes round anticlockwise in every figure.
import { circleFromAbove } from '../figure-lib.mjs';

export const FIGURES = {
  // ---- lesson 2: speed and angular speed ----
  'circular-motion-record': () => circleFromAbove({
    id: 'circular-motion-record',
    title: 'A point on a turning record, seen from above',
    desc: 'A circle with centre O, dashed. A point on it, 0.15 metres from O, moves anticlockwise. Its velocity v is a dashed arrow along the tangent, at a right angle to the radius.',
    radiusLabel: '0.15 m',
    speedLabel: 'v',
  }),

  // ---- lesson 3: constant speed, changing velocity ----
  'circular-motion-change': () => circleFromAbove({
    id: 'circular-motion-change',
    title: 'Two velocities a short time apart, and their difference',
    desc: 'On the left, a circle with centre O and a particle moving anticlockwise, shown in two positions 40 degrees apart. Each has a dashed velocity arrow along the tangent, v_1 and v_2, of the same length. On the right, the two velocity arrows are drawn from one point, and a dotted arrow from the end of v_1 to the end of v_2 shows the change in velocity. It is short, and points towards the centre of the circle.',
    radiusLabel: 'r',
    speedLabel: 'v',
    angleSwept: 40,
    changeLabel: 'v_2 - v_1',
  }),

  // ---- lesson 4: the acceleration points to the centre ----
  'circular-motion-acceleration': () => circleFromAbove({
    id: 'circular-motion-acceleration',
    title: 'A particle going round a circle at constant speed, with its acceleration',
    desc: 'A circle with centre O, dashed. A particle moves anticlockwise at speed v. Its velocity is a dashed arrow along the tangent. Its acceleration, v squared over r, is a dotted arrow pointing from the particle to the centre. The radius r is marked.',
    radiusLabel: 'r',
    speedLabel: 'v',
    accelerationLabel: 'v^2/r',
  }),

  // ---- lesson 5: the force that keeps it turning ----
  'circular-motion-string': () => circleFromAbove({
    id: 'circular-motion-string',
    title: 'A ball on a string on a smooth table, seen from above',
    desc: 'A circle with centre O, the fixed end of the string. A ball moves anticlockwise at 3 metres per second, 0.5 metres from O. The tension T, a solid arrow, and the acceleration a, a dotted arrow, both point from the ball to the centre. The velocity is a dashed arrow along the tangent.',
    radiusLabel: '0.5 m',
    speedLabel: '3 m s^-1',
    accelerationLabel: 'a',
    forces: [{ label: 'T' }],
  }),
  'circular-motion-q-skater': () => circleFromAbove({
    id: 'circular-motion-q-skater',
    title: 'A skater tied to a post by a rope, going round on smooth ice, seen from above',
    desc: 'A circle with centre O, the post. A skater moves anticlockwise at 2.5 metres per second, 3 metres from O. The tension T in the rope is a solid arrow pointing from the skater to the post. The velocity is a dashed arrow along the tangent.',
    radiusLabel: '3 m',
    speedLabel: '2.5 m s^-1',
    forces: [{ label: 'T' }],
  }),

  // ---- lesson 6: what provides the force ----
  'circular-motion-friction': () => circleFromAbove({
    id: 'circular-motion-friction',
    title: 'A box on a turning platform, seen from above',
    desc: 'A circle with centre O, the axis of the platform. A box moves anticlockwise with the platform. The friction force F, a solid arrow, and the acceleration a, a dotted arrow, both point from the box to the centre. The velocity is a dashed arrow along the tangent.',
    radiusLabel: 'r',
    speedLabel: 'v',
    accelerationLabel: 'a',
    forces: [{ label: 'F' }],
  }),
};
