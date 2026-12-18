// Figures for the Oblique impact with a smooth surface topic page
// (src/pages/courses/further-mechanics/oblique-impact-surface.html). Every figure is drawn by obliqueImpact()
// (src/book/fmech/figure-lib.mjs) from the angles it shows, so a picture cannot disagree with the working on the page.
// A figure on a question carries only the question's given values: no title or description gives an answer.
import { obliqueImpact } from '../figure-lib.mjs';

/** The angle, in degrees, whose tangent is `ratio`. */
const angleWithTangent = (ratio) => (Math.atan(ratio) * 180) / Math.PI;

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
    approach: { angle: 70, label: '7 m s^-1' },
  }),
};
