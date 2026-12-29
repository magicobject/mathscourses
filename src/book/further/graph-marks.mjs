// Marks added to a graph drawn with plane() from ../alevel/figure-lib.mjs: scale numbers outside the grid, a heavier stretch of a
// curve, and a stretch of the x-axis with its two ends. A heavier stroke is always named in words on the picture or in its caption.
import { label } from '../alevel/figure-lib.mjs';
import { argand } from './figure-lib.mjs';
import { withoutOriginLabel } from './term-figures/tick-labels.mjs';

const px = (value) => value.toFixed(2);

/**
 * The scale numbers along the lower and left edges of the grid, at the full label size, where no curve can run through them. The lowest
 * number up the side is left out, because it would run into the first number along the lower edge.
 */
export function numbersAtEdges(graph, { xstep, ystep, skipX = [], skipY = [] }) {
  const lower = graph.Y(graph.ymin) + 42;
  const write = (x, y, value, anchor) => graph.raw(`<text class="svg-t" x="${px(x)}" y="${px(y)}" text-anchor="${anchor}">${label(String(value))}</text>`);
  // up the side first: the stylesheet lowers a centred number that follows a tick
  for (let y = Math.ceil(graph.ymin / ystep) * ystep; y <= graph.ymax + 1e-9; y += ystep) if (y > graph.ymin && !skipY.includes(y)) write(graph.X(graph.xmin) - 10, graph.Y(y) + 9, y + 0, 'end');
  for (let x = Math.ceil(graph.xmin / xstep) * xstep; x <= graph.xmax + 1e-9; x += xstep) if (!skipX.includes(x)) write(graph.X(x), lower, x + 0, 'middle');
}

/** A tick format for plane() that leaves out the numbers that would collide with a curve or with another label. */
export const ticksWithout = (...hidden) => (value) => (hidden.includes(value) ? '' : String(Math.round(value * 1000) / 1000));

/** The finished picture without the empty text elements that ticksWithout() leaves behind. */
export const withoutEmptyText = (svg) => svg.replace(/<text[^>]*><\/text>/g, '');

/** The finished picture with the name "y" moved from above the axis to beside it, clear of the top scale number. */
export const yNameBesideAxis = (svg) => svg.replace(/(<text class="svg-t alt" x=")([\d.]+)(" y="[\d.]+" text-anchor=")middle(">y<\/text>)/,
  (_, open, x, anchor, close) => `${open}${px(Number(x) + 14)}${anchor}start${close}`);

/** The finished picture with the origin's name "O" moved by dx and dy pixels, off the curve that runs through its usual place. */
export const moveOriginName = (svg, { dx = 0, dy = 0 }) => svg.replace(/(<text class="svg-t small" x=")([\d.]+)(" y=")([\d.]+)(" text-anchor="end">O<\/text>)/,
  (_, open, x, between, y, close) => `${open}${px(Number(x) + dx)}${between}${px(Number(y) + dy)}${close}`);

/** The part of y = fn(x) from `from` to `to`, drawn heavier than the curve under it and cut where it leaves the picture. */
export function heavyCurve(graph, fn, from, to, { strokeWidth = 10 } = {}) {
  const samples = 400;
  let path = '';
  let isDrawing = false;
  for (let index = 0; index <= samples; index += 1) {
    const x = from + ((to - from) * index) / samples;
    const y = fn(x);
    const isInside = Number.isFinite(y) && y >= graph.ymin && y <= graph.ymax;
    if (isInside) path += `${isDrawing ? 'L' : 'M'}${px(graph.X(x))} ${px(graph.Y(y))} `;
    isDrawing = isInside;
  }
  graph.raw(`<path class="curve" style="stroke-width:${strokeWidth}" data-heavy="${from},${to}" d="${path.trim()}"/>`);
}

/** A heavy stretch of the x-axis. An end is 'included' (a solid dot), 'left out' (an open circle) or 'goes on' (no mark, at the edge). */
export function axisStretch(graph, from, to, { fromEnd, toEnd, strokeWidth = 10 }) {
  graph.raw(`<line class="curve" style="stroke-width:${strokeWidth}" data-stretch="${from},${to}" x1="${px(graph.X(from))}" y1="${px(graph.Y(0))}" x2="${px(graph.X(to))}" y2="${px(graph.Y(0))}"/>`);
  for (const [x, end] of [[from, fromEnd], [to, toEnd]]) if (end !== 'goes on') graph.point(x, 0, { open: end === 'left out' });
}

/**
 * An Argand diagram with its scale numbers along the lower and left edges of the grid instead of beside the axes, where a dot, a line
 * or a circle of the picture would run through them. Takes the options of argand(); the ranges must be whole numbers. `keepOriginName`
 * leaves the O at the origin, and `keepLowestName` writes the lowest number up the side as well.
 */
export function argandWithEdgeNumbers({ re, im, keepOriginName = false, keepLowestName = false, ...options }) {
  const wholeNumbers = ([from, to]) => Array.from({ length: to - from + 1 }, (_, index) => from + index);
  const imaginaryName = (value) => ({ '-1': '-i', 0: '0', 1: 'i' })[value] ?? `${value}i`;
  const diagram = argand({ re, im, ...options, hideTicks: { re: wholeNumbers(re), im: wholeNumbers(im) } });
  for (const y of wholeNumbers(im).slice(keepLowestName ? 0 : 1)) diagram.text(re[0], y, imaginaryName(y), { dx: -10, dy: 9, anchor: 'end' });
  for (const x of wholeNumbers(re)) diagram.text(x, im[0], String(x), { dy: 42 });
  const drawWithOriginName = diagram.svg;
  if (!keepOriginName) diagram.svg = (meta) => withoutOriginLabel(drawWithOriginName(meta));
  return diagram;
}
