// Figures for the Centre of mass of particles topic page (src/pages/courses/further-mechanics/centre-of-mass-particles.html).
// Each is drawn by beam() or lamina() (src/book/fmech/figure-lib.mjs) from the numbers it shows, so a picture cannot
// disagree with the working on the page. A centre of mass G is marked only on a figure that belongs to a worked
// example; a figure on a question carries the given masses and positions and never G.
import { beam, lamina } from '../figure-lib.mjs';
import { cross, dimension, dot, fmt, namedArrow, sketch, solidLine, words } from '../figure-parts.mjs';

/** Lesson 2's example: the particles (kilograms, and metres from O) and the one weight that replaces theirs. */
export const TWO_WEIGHTS = Object.freeze({ particles: [{ mass: 2, at: 1 }, { mass: 3, at: 5 }], total: { mass: 5, at: 17 / 5 } });

/** The two weights above and the single total weight below, on one scale for the distances and one for the arrows. */
function oneWeightForTwoFigure(meta) {
  const [originX, metre, newtonsOfG] = [70, 98, 34];
  const x = (metres) => originX + metres * metre;
  const line = (y) => [solidLine([originX, y], [x(6.2), y]), solidLine([originX, y - 10], [originX, y + 10], 'tick'), words([originX - 14, y + 8], 'O', { anchor: 'end' })];
  const weightOf = ({ mass, at }, y) => namedArrow([x(at), y], 270, mass * newtonsOfG, `${mass}g`, [14, 0, 'start']);
  const [top, bottom] = [80, 330];
  const { particles, total } = TWO_WEIGHTS;
  return sketch('oneWeightForTwo', meta, 720, 540, [
    line(top), line(bottom),
    particles.map((particle) => [weightOf(particle, top), dot([x(particle.at), top], 11), words([x(particle.at), top - 26], `${particle.mass} kg`, { small: true })]),
    dimension([originX, top], [x(particles[0].at), top], -32, '1 m', [0, 32, 'middle'], { guideGap: [14, 32] }),
    dimension([originX, top], [x(particles[1].at), top], -134, '5 m', [0, -12, 'middle'], { guideGap: [14, particles[1].mass * newtonsOfG + 6] }),
    weightOf(total, bottom), cross([x(total.at), bottom], 'G'), words([x(total.at), bottom - 22], 'G'),
    dimension([originX, bottom], [x(total.at), bottom], -60, 'x\u0304', [0, -12, 'middle'], { guideGap: [14, 60] }),
  ], `data-weights="${particles.map(({ mass, at }) => `${mass}@${at}`).join(' ')}" data-total="${total.mass}@${fmt(total.at)}"`);
}

export const FIGURES = {
  // ---- lesson 1: the balance point ----
  'centre-of-mass-particles-seesaw': () => beam({
    id: 'centre-of-mass-particles-seesaw',
    title: 'A light rod balanced on a support, with a 4 kilogram mass at one end and a 1 kilogram mass at the other',
    desc: 'A horizontal light rod 5 metres long. A 4 kilogram mass hangs at the left end and a 1 kilogram mass at the right end. The rod rests on a support 1 metre from the left end, and the distance of 1 metre is marked.',
    length: 5,
    loads: [{ at: 0, label: '4 kg', direction: 'down' }, { at: 5, label: '1 kg', direction: 'down' }],
    supports: [{ at: 1, kind: 'pin', label: 'G' }],
    distances: [{ from: 0, to: 1, label: '1 m' }],
  }),
  'centre-of-mass-particles-q-rod': () => beam({
    id: 'centre-of-mass-particles-q-rod',
    title: 'A light rod 2 metres long with a 10 kilogram mass at one end and a 15 kilogram mass at the other',
    desc: 'A horizontal light rod 2 metres long. A 10 kilogram mass hangs at the left end and a 15 kilogram mass at the right end. There is no support.',
    length: 2,
    loads: [{ at: 0, label: '10 kg', direction: 'down' }, { at: 2, label: '15 kg', direction: 'down' }],
  }),

  // ---- lesson 2: particles on a line ----
  'centre-of-mass-particles-line': () => lamina({
    id: 'centre-of-mass-particles-line',
    title: 'Three particles on the x-axis, with the centre of mass marked',
    desc: 'The x-axis from minus 5 to 6 metres. Particle A, mass 6 kilograms, is at x = −4. Particle B, mass 2 kilograms, is at x = 3. Particle C, mass 2 kilograms, is at x = 5. The centre of mass G is marked just to the left of the origin, at x = −0.8.',
    axes: { xmin: -5, xmax: 6, ymin: -2, ymax: 2, xLabel: 'x (m)', yLabel: 'y' },
    particles: [
      { at: [-4, 0], label: 'A', mass: '6 kg' },
      { at: [3, 0], label: 'B', mass: '2 kg', side: 'below' },
      { at: [5, 0], label: 'C', mass: '2 kg' },
    ],
    marks: [{ at: [-0.8, 0], label: 'G', side: 'above' }],
  }),

  // ---- lesson 4: particles in a plane ----
  'centre-of-mass-particles-rectangle': () => lamina({
    id: 'centre-of-mass-particles-rectangle',
    title: 'Four particles at the corners of a rectangle, with the centre of mass marked',
    desc: 'A rectangle 6 metres wide and 4 metres high with a corner at the origin. Particle A, 1 kilogram, is at (0, 0). Particle B, 2 kilograms, is at (6, 0). Particle C, 3 kilograms, is at (6, 4). Particle D, 4 kilograms, is at (0, 4). The centre of mass G is marked at (3, 2.8).',
    axes: { xmin: -1, xmax: 7, ymin: -1, ymax: 5, xLabel: 'x (m)', yLabel: 'y (m)' },
    shapes: [{ kind: 'rectangle', from: [0, 0], to: [6, 4] }],
    particles: [
      { at: [0, 0], label: 'A', mass: '1 kg', side: 'above' },
      { at: [6, 0], label: 'B', mass: '2 kg', side: 'above' },
      { at: [6, 4], label: 'C', mass: '3 kg', side: 'below' },
      { at: [0, 4], label: 'D', mass: '4 kg', side: 'below-right' },
    ],
    marks: [{ at: [3, 2.8], label: 'G' }],
  }),
  'centre-of-mass-particles-q-frame': () => lamina({
    id: 'centre-of-mass-particles-q-frame',
    title: 'Four particles at the corners of a rectangular frame',
    desc: 'A rectangle 5 metres wide and 3 metres high with a corner at the origin. Particle A, 1 kilogram, is at (0, 0). Particle B, 5 kilograms, is at (5, 0). Particle C, 2 kilograms, is at (5, 3). Particle D, 2 kilograms, is at (0, 3).',
    axes: { xmin: -1, xmax: 6, ymin: -1, ymax: 4, xLabel: 'x (m)', yLabel: 'y (m)' },
    shapes: [{ kind: 'rectangle', from: [0, 0], to: [5, 3] }],
    particles: [
      { at: [0, 0], label: 'A', mass: '1 kg', side: 'above' },
      { at: [5, 0], label: 'B', mass: '5 kg', side: 'above' },
      { at: [5, 3], label: 'C', mass: '2 kg', side: 'below' },
      { at: [0, 3], label: 'D', mass: '2 kg', side: 'below-right' },
    ],
  }),

  // ---- lesson 5: adding a particle ----
  'centre-of-mass-particles-added': () => lamina({
    id: 'centre-of-mass-particles-added',
    title: 'Two particles, and a third added to move the centre of mass',
    desc: 'Axes from minus 1 to 6 metres across and minus 1 to 5 metres up. Particle A, 2 kilograms, is at (1, 1). Particle B, 3 kilograms, is at (4, 2). Particle C, 5 kilograms, is at (3.2, 3.6). The centre of mass G of all three is marked at (3, 2.6).',
    axes: { xmin: -1, xmax: 6, ymin: -1, ymax: 5, xLabel: 'x (m)', yLabel: 'y (m)' },
    particles: [
      { at: [1, 1], label: 'A', mass: '2 kg', side: 'below' },
      { at: [4, 2], label: 'B', mass: '3 kg', side: 'below' },
      { at: [3.2, 3.6], label: 'C', mass: '5 kg', side: 'above' },
    ],
    marks: [{ at: [3, 2.6], label: 'G', side: 'left' }],
  }),

  // ---- lesson 2: one weight with the same turning effect as two ----
  'centre-of-mass-particles-one-weight': () => oneWeightForTwoFigure({
    id: 'centre-of-mass-particles-one-weight',
    title: 'Two weights on a line, and the one weight with the same turning effect about O',
    desc: 'Two pictures of the x-axis from O, one above the other, to the same scale. In the upper one a 2 kilogram particle is 1 metre from O with a downward arrow labelled 2g, and a 3 kilogram particle is 5 metres from O with a longer downward arrow labelled 3g. In the lower one there is a single downward arrow labelled 5g, as long as the other two together, at the point G. Its distance from O is labelled x-bar. G is between the two particles and nearer the 3 kilogram one.',
  }),
};
