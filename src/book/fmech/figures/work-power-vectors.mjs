// Figures for the Work and power with vectors topic page (src/pages/courses/further-mechanics/work-power-vectors.html).
// Both are drawn by momentumTriangle() in its 'turn' mode (src/book/fmech/figure-lib.mjs): two dashed arrows from one
// point with the angle between them marked, from the numbers the page states. That mode's key says "velocity", so the
// key here is renamed for a force and a displacement. A figure carries only values the page has already given.
import { momentumTriangle } from '../figure-lib.mjs';

/** momentumTriangle's key names the two dashed arrows "velocity"; say what they are on this page instead. */
const withKeyText = (svg, keyText) => svg.replace('data-key="velocity"', `data-key="${keyText}"`).replace('>velocity</text>', `>${keyText}</text>`);

export const FIGURES = {
  // ---- lesson 1: work as a scalar product ----
  'work-power-vectors-angle': () => withKeyText(momentumTriangle({
    id: 'work-power-vectors-angle',
    title: 'A force and a displacement drawn from one point, with the angle between them',
    desc: 'A grid with the i direction to the right and the j direction up. A dashed arrow from the origin to the point (3, 4) shows the force, in newtons. A second dashed arrow from the origin to the point (8, 6) shows the displacement, in metres. The two are drawn from one point so that the angle between them can be seen, and they are not to the same scale. The angle between the arrows is marked as 16.3 degrees.',
    mode: 'turn',
    before: { x: 3, y: 4, label: 'F' },
    after: { x: 8, y: 6, label: 'd' },
    angleLabel: '16.3°',
    step: 2,
  }), 'force and displacement'),

  // ---- lesson 4: power as a scalar product ----
  'work-power-vectors-power': () => withKeyText(momentumTriangle({
    id: 'work-power-vectors-power',
    title: 'A force and a velocity drawn from one point, with the angle between them',
    desc: 'A grid with the i direction to the right and the j direction up. A dashed arrow from the origin to the point (2, 6) shows the force, in newtons. A second dashed arrow from the origin to the point (3, 1) shows the velocity, in metres per second. The two are drawn from one point so that the angle between them can be seen, and they are not to the same scale. The angle between the arrows is marked as 53.1 degrees.',
    mode: 'turn',
    before: { x: 2, y: 6, label: 'F' },
    after: { x: 3, y: 1, label: 'v' },
    angleLabel: '53.1°',
    step: 1,
  }), 'force and velocity'),

  // ---- lesson 5: a force that does no work ----
  'work-power-vectors-perpendicular': () => withKeyText(momentumTriangle({
    id: 'work-power-vectors-perpendicular',
    title: 'A string’s pull at right angles to the velocity of a puck',
    desc: 'A grid with the i direction to the right and the j direction up. A dashed arrow from the origin to the point (−3, 4) shows the pull of a string, in newtons. A second dashed arrow from the origin to the point (4, 3) shows the velocity of a puck, in metres per second. The angle between the two arrows is a right angle, marked as 90 degrees.',
    mode: 'turn',
    before: { x: -3, y: 4, label: 'T' },
    after: { x: 4, y: 3, label: 'v' },
    angleLabel: '90°',
    step: 1,
  }), 'tension and velocity'),
};
