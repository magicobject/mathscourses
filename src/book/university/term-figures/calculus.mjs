// Pictures of the glossary words of Calculus and differential equations, seen from above
// (docs/glossary-structure.md, section 4).
import { equal, garrow, opts } from '../../alevel/term-figures/draw.mjs';

const wholeCircle = (picture, radius, cls = 'line') => picture.parametric((t) => radius * Math.cos(t), (t) => radius * Math.sin(t), 0, 2 * Math.PI, { cls });

/** Contour circles of x^2 + y^2 with the gradient at one point, crossing its circle at right angles. */
function gradientDiagram() {
  const picture = equal({ xmin: -4, xmax: 4, cy: 0, height: 460, grid: false, ticks: false });
  for (const radius of [1, 2, 3]) wholeCircle(picture, radius);
  const [x, y] = [1.2, 1.6];
  garrow(picture, x, y, 1.75 * x, 1.75 * y, { colour: 'strand', width: 6 });
  picture.point(x, y);
  picture.text(4.4, 3, 'steepest way up', { cls: 'small', anchor: 'end', dy: -8 });
  return picture.svg(opts('gradient-vector', 'The gradient crosses the contour lines at right angles', 'Three circles around the origin are the contour lines of a bowl. At a point on the middle circle, a thick arrow points straight outwards, at right angles to the circle.'));
}

/** The level curves of x^2 - y^2, with the ways up and down marked. */
function saddleDiagram() {
  const picture = equal({ xmin: -4, xmax: 4, cy: 0, height: 460, grid: false, ticks: false });
  picture.straight(1, 0, { cls: 'guide' }).straight(-1, 0, { cls: 'guide' });
  for (const side of [1, -1]) for (const size of [1, 2]) {
    picture.parametric((t) => side * size * Math.cosh(t), (t) => size * Math.sinh(t), -Math.asinh(3 / size), Math.asinh(3 / size), { cls: 'line' });
    picture.parametric((t) => size * Math.sinh(t), (t) => side * size * Math.cosh(t), -Math.acosh(3 / size), Math.acosh(3 / size), { cls: 'line' });
  }
  for (const side of [1, -1]) {
    garrow(picture, 0, 0, side * 1.7, 0, { colour: 'strand', width: 6 });
    garrow(picture, 0, 0, 0, side * 1.7, { colour: 'ink', dash: '8 7' });
  }
  picture.point(0, 0);
  picture.text(2.6, 0, 'up', { dy: -12 }).text(-2.6, 0, 'up', { dy: -12 }).text(0, 2.4, 'down', { dx: 40 }).text(0, -2.5, 'down', { dx: 40 });
  return picture.svg(opts('saddle-point', 'A saddle point, seen from above', 'Contour lines curve away from the origin on all four sides. Solid arrows to the left and right are labelled up. Dashed arrows forwards and backwards are labelled down.'));
}

/** The vector field (-y, x), drawn at a grid of points and scaled to fit between them. */
function fieldDiagram() {
  const picture = equal({ xmin: -3, xmax: 3, cy: 0, height: 480, ticks: false, grid: false });
  const scale = 0.27;
  for (let x = -2; x <= 2; x += 1) for (let y = -2; y <= 2; y += 1) {
    if (x === 0 && y === 0) continue;
    garrow(picture, x, y, x - scale * y, y + scale * x, { colour: 'strand', width: 3 });
  }
  picture.point(0, 0);
  return picture.svg(opts('field-of-values', 'A vector field that goes round the origin', 'A grid of points, each with a small arrow. The arrows go anticlockwise round the origin, and they are longer further out. There is a dot at the origin, where the arrow has no length.'));
}

export const FIGS = { 'gradient-vector': gradientDiagram(), 'saddle-point': saddleDiagram(), 'field-of-values': fieldDiagram() };
