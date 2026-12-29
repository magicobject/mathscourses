// Pictures of the glossary words of Linear algebra: arrows in the plane, drawn with the same scale on both axes
// (docs/glossary-structure.md, section 4).
import { equal, garrow, opts } from '../../alevel/term-figures/draw.mjs';

const ORIGIN = [0, 0];
/** The shared plane writes "O" below and left of the origin, where a line along a diagonal runs through it. */
const withoutOriginLetter = (svg) => svg.replace(/<text class="svg-t small"[^>]*>O<\/text>/, '');
const arrowFrom = (picture, [x1, y1], [x2, y2], options) => garrow(picture, x1, y1, x2, y2, options);

/** (5, 1) made from three lots of (1, 1) and two lots of (1, -1). */
function basisDiagram() {
  const picture = equal({ xmin: -1, xmax: 6, cy: 1.2, height: 380 });
  const corner = [3, 3];
  arrowFrom(picture, ORIGIN, corner, { colour: 'soft', dash: '8 7', width: 3 });
  arrowFrom(picture, corner, [5, 1], { colour: 'soft', dash: '8 7', width: 3 });
  arrowFrom(picture, ORIGIN, [5, 1], { colour: 'ink' });
  arrowFrom(picture, ORIGIN, [1, 1], { colour: 'strand', width: 6 });
  arrowFrom(picture, ORIGIN, [1, -1], { colour: 'strand', width: 6 });
  picture.text(1.8, 2.6, '3 of (1, 1)', { cls: 'small', anchor: 'end' }).text(4.2, 2.4, '2 of (1, -1)', { cls: 'small', anchor: 'start' });
  return picture.svg(opts('basis', 'One arrow made from two basis arrows', 'Two short thick arrows from the origin, to (1, 1) and (1, minus 1), are the basis. A dashed path goes along three lots of the first and then two lots of the second. A solid arrow goes straight from the origin to the end of the path, at (5, 1).'));
}

/** The map that swaps the coordinates: (1, 1) stays, (1, -1) turns right round, and (2, 0) is moved to a new line. */
function eigenvectorDiagram() {
  const picture = equal({ xmin: -3, xmax: 3, cy: 0, height: 440 });
  picture.straight(1, 0, { cls: 'guide' }).straight(-1, 0, { cls: 'guide' });
  arrowFrom(picture, ORIGIN, [1.5, 1.5], { colour: 'strand', width: 6 });
  arrowFrom(picture, ORIGIN, [1.5, -1.5], { colour: 'strand', width: 6 });
  arrowFrom(picture, ORIGIN, [-1.5, 1.5], { colour: 'strand', dash: '8 7' });
  arrowFrom(picture, ORIGIN, [2, 0.5], { colour: 'ink' });
  arrowFrom(picture, ORIGIN, [0.5, 2], { colour: 'ink', dash: '8 7' });
  return withoutOriginLetter(picture.svg(opts('eigenvector', 'Which arrows keep to their own line?', 'The map swaps the two coordinates. Solid arrows are before and dashed arrows are after. A thick arrow along the line y = x does not move. A thick arrow along the line y = minus x is turned right round and stays on that line. A thin arrow on neither line is moved to a different line.')));
}

/** The kernel of (x, y) -> x - y: every arrow along the line y = x goes to zero. */
function kernelDiagram() {
  const picture = equal({ xmin: -3, xmax: 3, cy: 0, height: 440 });
  picture.straight(1, 0, { cls: 'curve' });
  for (const [x, y] of [[2, 2], [1, 1], [0, 0], [-1, -1], [-2, -2]]) picture.point(x, y);
  picture.text(1.1, 0.4, 'all sent to 0', { anchor: 'start' });
  // Below and right of the origin, the one corner that the line y = x does not cross.
  picture.text(0, 0, 'O', { cls: 'small', anchor: 'start', dx: 12, dy: 32 });
  const svg = picture.svg(opts('kernel', 'The kernel of the map that sends (x, y) to x minus y', 'Axes with the line y = x drawn thickly through the origin, and dots on it at (minus 2, minus 2), (minus 1, minus 1), the origin, (1, 1) and (2, 2). Every point of the line is sent to 0.'));
  return svg.replace(/<text class="svg-t small"[^>]*text-anchor="end"[^>]*>O<\/text>/, '');
}

export const FIGS = { basis: basisDiagram(), eigenvector: eigenvectorDiagram(), kernel: kernelDiagram() };
