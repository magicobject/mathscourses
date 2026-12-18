// Figures for the Oblique impact of two smooth spheres topic page
// (src/pages/courses/further-mechanics/oblique-impact-spheres.html). Every figure is drawn by obliqueImpact() with
// kind 'spheres' (src/book/fmech/figure-lib.mjs) from the components of the velocities it shows, so a picture cannot
// disagree with the working on the page. A figure on a question carries only the question's given values.
import { obliqueImpact } from '../figure-lib.mjs';

/** The direction, in degrees anticlockwise from the line of centres (from A to B), of a velocity with these components. */
const directionOf = (along, across) => (Math.atan2(across, along) * 180) / Math.PI;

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
};
