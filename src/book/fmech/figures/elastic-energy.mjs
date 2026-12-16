// Figures for the Elastic potential energy topic page (src/pages/courses/further-mechanics/elastic-energy.html). Every
// figure is drawn by forceGraph(), springLine() or energyBars() (src/book/fmech/figure-lib.mjs) from the numbers and
// letters it shows, so a picture cannot disagree with the working on the page. Every figure here belongs to a lesson's
// teaching, not to a question.
import { energyBars, forceGraph, springLine } from '../figure-lib.mjs';

export const FIGURES = {
  // ---- lesson 1: stretching in four equal steps; the area under the tension graph ----
  'elastic-energy-steps': () => forceGraph({
    id: 'elastic-energy-steps',
    against: 'distance',
    forceName: 'T',
    points: [[0, 0], [0.4, 80]],
    x: [0, 0.4, 0.1],
    y: [0, 80, 20],
    shade: { from: 0, to: 0.4, split: [0.1, 0.2, 0.3] },
    lineLabel: 'T',
    title: 'The tension in a spring of stiffness 200 newtons per metre against its extension, with the area under the line split into four strips',
    desc: 'A graph of tension in newtons against extension in metres. A straight line labelled T rises from the origin to 80 newtons at an extension of 0.4 metres. The triangle under the line is hatched and split by vertical lines at 0.1, 0.2 and 0.3 metres into four strips, one for each step of the stretch. Each strip is taller than the one before, because the tension grows as the spring stretches.',
  }),

  // ---- lesson 4: vertical, released at the natural length ----
  'elastic-energy-vertical': () => springLine({
    id: 'elastic-energy-vertical',
    kind: 'spring',
    naturalLabel: 'l',
    rows: [
      { label: 'released', length: 1, bodyLabel: 'A' },
      { label: 'lowest point', length: 1.4, extensionLabel: 'x', bodyLabel: 'A' },
    ],
    zeroLevel: { at: 1, label: 'zero level' },
    title: 'A particle on a vertical spring, released at the natural length and at its lowest point',
    desc: 'Two vertical springs hang from a ceiling side by side. On the left the spring has its natural length l and a particle A at its end; a solid line across the picture at that end is labelled zero level. On the right the same spring is longer, with A at its lowest point below the zero level, and the length below the dashed natural-length line is labelled x: the extension, measured from the natural length.',
  }),

  // ---- lesson 5: slack, then taut ----
  'elastic-energy-bungee': () => springLine({
    id: 'elastic-energy-bungee',
    kind: 'string',
    naturalLabel: 'l',
    rows: [
      { label: 'falling: slack', length: 0.6, bodyLabel: 'A' },
      { label: 'natural length', length: 1, bodyLabel: 'A' },
      { label: 'lowest point', length: 2, extensionLabel: 'x', bodyLabel: 'A' },
    ],
    zeroLevel: { at: 2, label: 'zero level' },
    title: 'A particle falling on an elastic string from the fixed point: slack, at the natural length and at the lowest point',
    desc: 'Three strings hang from a ceiling side by side, with a dashed line across the picture at the natural length l. On the left the string is shorter than its natural length and drawn as a wave: it is slack while particle A falls. In the middle the string is straight and has its natural length, so it is about to become taut. On the right A is at its lowest point and the extra length below the dashed line is labelled x: the extension. A solid line across the picture at the lowest point is labelled zero level.',
  }),

  // ---- lesson 7: greatest speed at the equilibrium position ----
  'elastic-energy-three-positions': () => springLine({
    id: 'elastic-energy-three-positions',
    kind: 'spring',
    naturalLabel: '1 m',
    rows: [
      { label: 'released', length: 1, bodyLabel: 'A' },
      { label: 'equilibrium', length: 1.2, extensionLabel: '0.2 m', bodyLabel: 'A' },
      { label: 'lowest point', length: 1.4, extensionLabel: '0.4 m', bodyLabel: 'A' },
    ],
    zeroLevel: { at: 1.4, label: 'zero level' },
    title: 'A 2 kilogram particle on a vertical spring: released at the natural length, at the equilibrium position and at the lowest point',
    desc: 'Three vertical springs hang from a ceiling side by side, with a dashed line across the picture at the natural length, 1 metre. On the left particle A is at the end of the spring at its natural length, where it is released. In the middle A is at the equilibrium position, with an extension of 0.2 metres. On the right A is at its lowest point, with an extension of 0.4 metres. A solid line across the picture at the lowest point is labelled zero level.',
  }),
  'elastic-energy-bars': () => energyBars({
    id: 'elastic-energy-bars',
    states: [
      { label: 'Released', parts: [{ kind: 'gravitational', value: 7.84 }] },
      { label: 'Equilibrium', parts: [{ kind: 'kinetic', value: 1.96 }, { kind: 'gravitational', value: 3.92 }, { kind: 'elastic', value: 1.96 }] },
      { label: 'Lowest point', parts: [{ kind: 'elastic', value: 7.84 }] },
    ],
    title: 'The 2 kilogram particle on the spring: kinetic, gravitational and elastic energy at three positions, to one scale',
    desc: 'Three bars of the same total height, 7.84 joules, with the zero level at the lowest point. Released: gravitational potential energy 7.84 joules. Equilibrium: kinetic energy 1.96 joules, gravitational potential energy 3.92 joules and elastic potential energy 1.96 joules. Lowest point: elastic potential energy 7.84 joules.',
  }),
};
