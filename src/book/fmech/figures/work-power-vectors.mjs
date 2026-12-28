// Figures for the Work and power with vectors topic page (src/pages/courses/further-mechanics/work-power-vectors.html).
// Both are drawn by momentumTriangle() in its 'turn' mode (src/book/fmech/figure-lib.mjs): two dashed arrows from one
// point with the angle between them marked, from the numbers the page states. That mode's key says "velocity", so the
// key here is renamed for a force and a displacement. A figure carries only values the page has already given.
import { momentumTriangle } from '../figure-lib.mjs';
import { arrowSvg, pointAlong, sketch, squaredPaper, words } from '../figure-parts.mjs';

/** momentumTriangle's key names the two dashed arrows "velocity"; say what they are on this page instead. */
const withKeyText = (svg, keyText) => svg.replace('data-key="velocity"', `data-key="${keyText}"`).replace('>velocity</text>', `>${keyText}</text>`);

/** Lesson 2's sledge: the two forces (newtons) and the displacement (metres), as [i, j]. */
export const SLEDGE = Object.freeze({ rope: [10, 4], skater: [-3, 6], displacement: [5, 2] });

/** The skater's force and then the rope's, end to end; their resultant; and the displacement from the same point. */
function sledgeFigure(meta) {
  const { rope, skater, displacement } = SLEDGE;
  const resultant = [rope[0] + skater[0], rope[1] + skater[1]];
  const { at, drawing } = squaredPaper({ origin: [230, 506], unit: 42, x: [-4, 9], y: [0, 11] });
  const vector = (from, to, name, kind = 'force') => arrowSvg(...at(from), ...at(to), { kind, data: ` data-vector="${name}" data-from="${from.join()}" data-to="${to.join()}"` });
  const beside = ([x, y], [dx, dy], text, anchor) => words([at([x, y])[0] + dx, at([x, y])[1] + dy], text, { anchor, small: true });
  return sketch('sledge', meta, 720, 536, [
    drawing,
    vector([0, 0], skater, 'skater'), vector(skater, resultant, 'rope'), vector([0, 0], resultant, 'resultant'), vector([0, 0], displacement, 'displacement', 'velocity'),
    beside([-1.5, 3], [-16, 8], 'skater', 'end'), beside([1, 7.6], [0, -22], 'rope', 'middle'), beside([4, 5.7], [16, 14], 'resultant', 'start'), beside(displacement, [14, 10], 'displacement', 'start'),
  ], `data-resultant="${resultant.join()}"`);
}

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
    angleLabelRadius: 230,
    angleLabelLeader: true,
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

  // ---- lesson 2: the resultant of two forces, and the displacement ----
  'work-power-vectors-sledge': () => sledgeFigure({
    id: 'work-power-vectors-sledge',
    title: 'Two forces on a sledge drawn end to end, their resultant, and the displacement',
    desc: 'A grid with the i direction to the right and the j direction up. A solid arrow labelled skater goes from the origin to the point (−3, 6). A solid arrow labelled rope goes on from there, 10 to the right and 4 up, to the point (7, 10). A solid arrow labelled resultant goes straight from the origin to (7, 10). A dashed arrow labelled displacement goes from the origin to the point (5, 2).',
  }),
};
