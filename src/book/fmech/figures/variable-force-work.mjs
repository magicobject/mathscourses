// Figures for the Work and impulse from a variable force topic page
// (src/pages/courses/further-mechanics/variable-force-work.html). Every figure is drawn by forceGraph()
// (src/book/fmech/figure-lib.mjs) from the numbers it shows, so a picture cannot disagree with the working on the page.
// The hatched area is the work done (against distance) or the impulse (against time). A figure on a question carries
// only the question's given values: no title or description gives an answer, and no area is hatched.
import { forceGraph } from '../figure-lib.mjs';

/** The dividing lines that cut the area from `from` to `to` into strips of width `width`. */
const stripsOf = (from, to, width) => Array.from({ length: Math.round((to - from) / width) - 1 }, (_, i) => Number((from + (i + 1) * width).toFixed(6)));

export const FIGURES = {
  // ---- lesson 1: a force in steps ----
  'variable-force-work-steps': () => forceGraph({
    id: 'variable-force-work-steps',
    against: 'distance',
    points: [[0, 20], [3, 20], [3.01, 12], [5, 12]],
    x: [0, 6, 1],
    y: [0, 24, 4],
    shade: { from: 0, to: 5, split: 3 },
    title: 'A force of 20 newtons for the first 3 metres, then 12 newtons for the next 2 metres',
    desc: 'A graph of force in newtons against distance in metres. The force is 20 newtons from 0 to 3 metres, then drops to 12 newtons from 3 to 5 metres. The area under the graph is hatched and cut by a line at 3 metres into two rectangles: one 3 metres wide and 20 newtons high, and one 2 metres wide and 12 newtons high.',
  }),

  // ---- lesson 2: straight-line graphs ----
  'variable-force-work-triangle': () => forceGraph({
    id: 'variable-force-work-triangle',
    against: 'distance',
    points: [[0, 0], [4, 12]],
    x: [0, 5, 1],
    y: [0, 14, 2],
    shade: { from: 0, to: 4 },
    title: 'A force that rises steadily from 0 to 12 newtons over 4 metres',
    desc: 'A graph of force in newtons against distance in metres. A straight line rises from the origin to 12 newtons at 4 metres. The triangle under it is hatched: its base is 4 metres and its height is 12 newtons.',
  }),
  'variable-force-work-sections': () => forceGraph({
    id: 'variable-force-work-sections',
    against: 'distance',
    points: [[0, 0], [2, 10], [5, 10], [7, 0]],
    x: [0, 8, 1],
    y: [0, 12, 2],
    shade: { from: 0, to: 7, split: [2, 5] },
    title: 'A force that rises to 10 newtons, stays there, then falls back to zero',
    desc: 'A graph of force in newtons against distance in metres, in three straight sections. The force rises steadily from 0 to 10 newtons between 0 and 2 metres, stays at 10 newtons until 5 metres, then falls steadily to 0 at 7 metres. The area under it is hatched and cut at 2 and 5 metres into a triangle, a rectangle and a triangle.',
  }),
  'variable-force-work-q-sections': () => forceGraph({
    id: 'variable-force-work-q-sections',
    against: 'distance',
    points: [[0, 0], [1, 8], [4, 8], [5, 0]],
    x: [0, 6, 1],
    y: [0, 10, 2],
    title: 'A force that rises to 8 newtons, stays there, then falls back to zero',
    desc: 'A graph of force in newtons against distance in metres, in three straight sections. The force rises steadily from 0 to 8 newtons between 0 and 1 metre, stays at 8 newtons until 4 metres, then falls steadily to 0 at 5 metres.',
  }),

  // ---- lesson 3: the integral ----
  'variable-force-work-three-ways': () => forceGraph({
    id: 'variable-force-work-three-ways',
    against: 'distance',
    points: [[0, 3], [3, 9]],
    x: [0, 4, 1],
    y: [0, 10, 1],
    shade: { from: 0, to: 3, split: [1, 2] },
    title: 'The force F = 3 + 2x from x = 0 to x = 3, with the area cut into three columns 1 metre wide',
    desc: 'A graph of force in newtons against distance in metres. A straight line rises from 3 newtons at 0 metres to 9 newtons at 3 metres. The area under it is hatched and cut at 1 and 2 metres into three columns. Each column is a rectangle with a small triangle on top, and the triangle is 1 metre wide and 2 newtons high.',
  }),
  'variable-force-work-strips': () => forceGraph({
    id: 'variable-force-work-strips',
    against: 'distance',
    curve: (x) => 10 - x * x,
    domain: [0, 3],
    x: [0, 4, 1],
    y: [0, 12, 2],
    shade: { from: 0, to: 3, split: stripsOf(0, 3, 0.25) },
    title: 'The curved force F = 10 − x² from x = 0 to x = 3, with the area cut into thin strips',
    desc: 'A graph of force in newtons against distance in metres. A curve starts at 10 newtons at 0 metres and falls ever more steeply to 1 newton at 3 metres. The area under it is hatched and cut into twelve thin strips, each a quarter of a metre wide. Over one thin strip the force hardly changes, so each strip is nearly a rectangle.',
  }),
  'variable-force-work-sign-change': () => forceGraph({
    id: 'variable-force-work-sign-change',
    against: 'distance',
    points: [[0, 6], [5, -4]],
    x: [0, 6, 1],
    y: [-6, 8, 2],
    shade: { from: 0, to: 5, split: 3 },
    title: 'The force F = 6 − 2x from x = 0 to x = 5: positive at first, then negative',
    desc: 'A graph of force in newtons against distance in metres. A straight line falls from 6 newtons at 0 metres, crosses the distance axis at 3 metres, and reaches minus 4 newtons at 5 metres. The area is hatched in two triangles: one above the axis from 0 to 3 metres, and one below the axis from 3 to 5 metres.',
  }),

  // ---- lesson 5: impulse from a force and time graph ----
  'variable-force-work-push': () => forceGraph({
    id: 'variable-force-work-push',
    against: 'time',
    points: [[0, 0], [0.5, 60], [1.5, 60], [2, 0]],
    x: [0, 2.5, 0.5],
    y: [0, 70, 10],
    shade: { from: 0, to: 2, split: [0.5, 1.5] },
    title: 'A push that rises to 60 newtons in half a second, stays there for a second, then dies away',
    desc: 'A graph of force in newtons against time in seconds. The force rises steadily from 0 to 60 newtons between 0 and 0.5 seconds, stays at 60 newtons until 1.5 seconds, then falls steadily to 0 at 2 seconds. The area under it is hatched and cut at 0.5 and 1.5 seconds into a triangle, a rectangle and a triangle.',
  }),
  'variable-force-work-hit': () => forceGraph({
    id: 'variable-force-work-hit',
    against: 'time',
    points: [[0, 0], [0.025, 240], [0.05, 0]],
    x: [0, 0.055, 0.01],
    y: [0, 280, 40],
    shade: { from: 0, to: 0.05 },
    title: 'A blow that rises to 240 newtons and falls back to zero in 0.05 seconds',
    desc: 'A graph of force in newtons against time in seconds. The force rises steadily from 0 to 240 newtons at 0.025 seconds, then falls steadily to 0 at 0.05 seconds. The triangle under it is hatched.',
  }),
  'variable-force-work-q-push': () => forceGraph({
    id: 'variable-force-work-q-push',
    against: 'time',
    points: [[0, 0], [1, 20], [3, 20], [4, 0]],
    x: [0, 5, 1],
    y: [0, 24, 4],
    title: 'A force that rises to 20 newtons, stays there, then falls back to zero',
    desc: 'A graph of force in newtons against time in seconds, in three straight sections. The force rises steadily from 0 to 20 newtons between 0 and 1 second, stays at 20 newtons until 3 seconds, then falls steadily to 0 at 4 seconds.',
  }),

  // ---- exam question 1 ----
  'variable-force-work-q-exam': () => forceGraph({
    id: 'variable-force-work-q-exam',
    against: 'distance',
    points: [[0, 4], [3, 10], [6, 10], [8, 0]],
    x: [0, 9, 1],
    y: [0, 12, 2],
    title: 'A force on a particle in three straight sections, against the distance from O',
    desc: 'A graph of force in newtons against distance in metres, in three straight sections. The force rises steadily from 4 newtons at 0 metres to 10 newtons at 3 metres, stays at 10 newtons until 6 metres, then falls steadily to 0 at 8 metres.',
  }),
};
