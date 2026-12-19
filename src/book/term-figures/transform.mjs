// Glossary pictures: coordinates, vectors and transformations. Keys are glossary term ids.
import { COL, FILL, line, poly, path, dot, txt, arrow, fig, axes, ticks } from './lib.mjs';

const note = (x, y, s, color = COL.ink, size = 15, anchor = 'middle') => txt(x, y, s, { color, size, anchor, halo: false });

/** A graph with the same 16 pixels to a unit both ways, so shapes keep their true proportions. */
const plane = (o = {}) => axes({ x0: -6, x1: 6, y0: -5, y1: 5, left: 64, right: 256, top: 20, bottom: 180, labels: false, ...o });
const SHAPE = [[2, 1], [5, 1], [2, 3]];
const MIRRORED_SHAPE = [[3, 1], [5, 1], [3, 4]];
const TURNED_SHAPE = [[2, 3], [2, 2], [4, 2]];
const mapPoints = (g, points) => points.map(([x, y]) => [g.X(x), g.Y(y)]);
const triangle = (g, points, fill, stroke = COL.navy) => poly(mapPoints(g, points), { fill, stroke, w: 3 });

export const FIGS = {
  'translation': (() => {
    const g = plane();
    const moved = SHAPE.map(([x, y]) => [x - 7, y - 4]);
    const from = mapPoints(g, SHAPE);
    const to = mapPoints(g, moved);
    return fig('A triangle drawn in one place on a grid and an identical triangle, the same way up, drawn lower and to the left, with a dashed arrow joining each corner to its matching corner and all three arrows the same length and direction',
      `${g.svg}${triangle(g, SHAPE, FILL.blue)}${triangle(g, moved, FILL.green, COL.teal)}${from.map((p, i) => arrow(p, to[i], { stroke: COL.pink, w: 2, dash: '5 4' })).join('')}${note(160, 194, 'every point slides the same way', COL.grey, 14)}`);
  })(),

  'column-vector': (() => {
    const g = plane();
    const start = [g.X(-3), g.Y(-2)];
    const corner = [g.X(2), g.Y(-2)];
    const end = [g.X(2), g.Y(2)];
    return fig('A grid with a thick arrow going up and to the right, drawn as a horizontal dashed step along and a vertical dashed step up, with two numbers stacked in brackets labelling the steps along and up',
      `${g.svg}${arrow(start, corner, { stroke: COL.teal, w: 3, dash: '6 5' })}${arrow(corner, end, { stroke: COL.orange, w: 3, dash: '6 5' })}${arrow(start, end, { stroke: COL.pink, w: 4.5 })}${note((start[0] + corner[0]) / 2, start[1] + 18, 'across', COL.teal, 15)}${note(corner[0] + 10, (corner[1] + end[1]) / 2 + 5, 'up', COL.orange, 15, 'start')}${note(46, 100, '(', COL.navy, 52)}${note(70, 92, 'x', COL.teal, 20)}${note(70, 118, 'y', COL.orange, 20)}${note(94, 100, ')', COL.navy, 52)}${dot(start, COL.navy, 5)}${dot(end, COL.navy, 5)}`);
  })(),

  'vector': (() => {
    const start = [70, 140];
    const end = [250, 60];
    return fig('A thick arrow from a point A to a point B with a lower case letter beside it, showing a vector has a direction given by the arrowhead and a size given by its length',
      `${arrow(start, end, { stroke: COL.pink, w: 5, head: 14 })}${dot(start, COL.navy, 6)}${dot(end, COL.navy, 6)}${note(start[0] - 14, start[1] + 8, 'A', COL.navy, 22, 'end')}${note(end[0] + 14, end[1] - 4, 'B', COL.navy, 22, 'start')}${note(150, 90, 'a', COL.pink, 24)}${note(160, 180, 'direction and length', COL.grey, 15)}`);
  })(),

  'reflection': (() => {
    const g = plane();
    const flipped = MIRRORED_SHAPE.map(([x, y]) => [2 - x, y]);
    const from = mapPoints(g, MIRRORED_SHAPE);
    const to = mapPoints(g, flipped);
    return fig('A grid with a dashed vertical mirror line and a triangle on its right; a matching triangle that is a mirror image sits on the left, each corner the same distance from the mirror line as its partner and joined to it by a thin dotted line',
      `${g.svg}${line([g.X(1), g.Y(-5)], [g.X(1), g.Y(5)], { stroke: COL.pink, w: 3.5, dash: '9 6' })}${triangle(g, MIRRORED_SHAPE, FILL.blue)}${triangle(g, flipped, FILL.green, COL.teal)}${from.map((p, i) => line(p, to[i], { stroke: COL.grey, w: 1.5, dash: '2 4' })).join('')}${note(g.X(1) + 6, g.Y(-4.2), 'mirror line', COL.pink, 14, 'start')}`);
  })(),

  'rotation': (() => {
    const g = plane({ x0: -6, x1: 6 });
    const turned = TURNED_SHAPE.map(([x, y]) => [y, -x]);
    const centre = [g.X(0), g.Y(0)];
    const radius = 3.2 * 16;
    const [startX, startY] = [centre[0] + radius * Math.cos(Math.PI / 4), centre[1] - radius * Math.sin(Math.PI / 4)];
    const [endX, endY] = [centre[0] + radius * Math.cos(-Math.PI / 4), centre[1] - radius * Math.sin(-Math.PI / 4)];
    return fig('A triangle in the top right of a grid and the same triangle turned round a marked centre into the bottom right, with a curved arrow around the centre showing the direction of the turn',
      `${g.svg}${triangle(g, TURNED_SHAPE, FILL.blue)}${triangle(g, turned, FILL.green, COL.teal)}${path(`M${startX.toFixed(1)} ${startY.toFixed(1)} A${radius} ${radius} 0 0 1 ${endX.toFixed(1)} ${endY.toFixed(1)}`, { stroke: COL.pink, w: 3.5 })}${arrow([endX - 4, endY - 6], [endX, endY], { stroke: COL.pink, w: 3.5, head: 11 })}${dot(centre, COL.pink, 7)}${note(centre[0] - 8, centre[1] - 12, 'centre', COL.pink, 14, 'end')}`);
  })(),

  'quadrant': (() => {
    const g = plane({ x0: -4, x1: 4, left: 96, right: 224 });
    const where = [[2, 2.5, '1st'], [-2, 2.5, '2nd'], [-2, -2.5, '3rd'], [2, -2.5, '4th']];
    return fig('A pair of axes crossing at the middle that split the grid into four quarters, numbered 1st, 2nd, 3rd and 4th going anticlockwise starting from the top right',
      `${g.svg}${where.map(([x, y, name]) => note(g.X(x), g.Y(y) + 5, name, COL.pink, 20)).join('')}`);
  })(),

  'coordinates': (() => {
    const g = plane();
    const at = [g.X(3), g.Y(2)];
    return fig('A grid with a point marked, a dashed line across from the vertical axis and a dashed line up from the horizontal axis meeting at it, and a pair of numbers in brackets beside the point',
      `${g.svg}${line([g.X(0), at[1]], at, { stroke: COL.teal, w: 3, dash: '6 5' })}${line([at[0], g.Y(0)], at, { stroke: COL.orange, w: 3, dash: '6 5' })}${dot(at, COL.pink, 7)}${note(at[0] + 12, at[1] - 10, '(x, y)', COL.pink, 19, 'start')}${note((g.X(0) + at[0]) / 2, at[1] - 8, 'across', COL.teal, 14)}${note(at[0] + 8, (at[1] + g.Y(0)) / 2 + 5, 'up', COL.orange, 14, 'start')}`);
  })(),

  'origin': (() => {
    const g = plane();
    return fig('A pair of axes with the point where they cross marked with a large dot and the letter O beside it',
      `${g.svg}${dot([g.X(0), g.Y(0)], COL.pink, 8)}${note(g.X(0) - 12, g.Y(0) + 24, 'O', COL.pink, 24, 'end')}${note(g.X(0) + 14, g.Y(0) - 14, '(0, 0)', COL.navy, 17, 'start')}`);
  })(),

  'midpoint': (() => {
    const g = axes({ x0: 0, x1: 7, y0: 0, y1: 6, left: 40, right: 264, top: 22, bottom: 172, labels: false, xName: 'x', yName: 'y' });
    const a = [g.X(1), g.Y(1)];
    const b = [g.X(6), g.Y(5)];
    const m = [(a[0] + b[0]) / 2, (a[1] + b[1]) / 2];
    return fig('A graph with a straight line segment between two end points A and B and a third point M exactly halfway along it, with matching tick marks showing the two halves are equal',
      `${g.svg}${line(a, b, { stroke: COL.navy, w: 4 })}${ticks(a, m, 1, { stroke: COL.pink, w: 3 })}${ticks(m, b, 1, { stroke: COL.pink, w: 3 })}${dot(a, COL.navy, 6)}${dot(b, COL.navy, 6)}${dot(m, COL.pink, 7)}${note(a[0] - 8, a[1] + 20, 'A', COL.navy, 20, 'end')}${note(b[0] + 10, b[1] - 8, 'B', COL.navy, 20, 'start')}${note(m[0] + 12, m[1] + 22, 'M', COL.pink, 22, 'start')}`);
  })(),
};
