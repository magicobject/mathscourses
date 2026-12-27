// Figures for habit-symmetry: odd and even functions, a sum paired from both ends, and a line of symmetry. Points are
// computed from each curve.
import { graph, arrow, frame, rect, seg, text } from '../../alevel/term-figures/draw.mjs';

const wrap = (body, caption) => `<figure class="figure-lg">${body}<figcaption>${caption}</figcaption></figure>`;
const signed = (value) => String(value).replace('-', '−');

function oddGraph() {
  const fn = (x) => x ** 3 - x;
  const at = 2;
  const p = graph({ xmin: -2.6, xmax: 2.6, ymin: -7, ymax: 7, grid: false, ticks: false, height: 380 });
  p.curve(fn, { from: -2.05, to: 2.05 });
  p.line(-at, fn(-at), at, fn(at), { cls: 'guide' });
  p.point(at, fn(at)).point(-at, fn(-at)).point(0, 0);
  // the half turn that carries one marked point to the other, drawn round the origin
  const [centreX, centreY, radius] = [p.X(0), p.Y(0), 44];
  const from = Math.atan2(centreY - p.Y(fn(at)), p.X(at) - centreX);
  const on = (angle) => [centreX + radius * Math.cos(angle), centreY - radius * Math.sin(angle)];
  const [startX, startY] = on(from);
  const [endX, endY] = on(from + Math.PI);
  const [tangentX, tangentY] = [-Math.sin(from + Math.PI), -Math.cos(from + Math.PI)];
  p.raw(`<path class="line" d="M${startX.toFixed(2)} ${startY.toFixed(2)} A${radius} ${radius} 0 0 0 ${endX.toFixed(2)} ${endY.toFixed(2)}"/>`);
  p.raw(arrow(endX - tangentX * 12, endY - tangentY * 12, endX + tangentX * 6, endY + tangentY * 6));
  p.text(-1.4, 3, 'half turn');
  p.text(at, fn(at), `(${at}, ${fn(at)})`, { anchor: 'end', dx: -24, dy: -2 });
  p.text(-at, fn(-at), `(${signed(-at)}, ${signed(fn(-at))})`, { anchor: 'start', dx: 24, dy: 16 });
  p.text(1.4, -4, 'y = x^3 - x', { cls: 'alt' });
  return p.svg({
    id: 'fig-sym-odd',
    title: 'An odd function: y = x cubed − x',
    desc: `The curve with the points (${at}, ${fn(at)}) and (${signed(-at)}, ${signed(fn(-at))}) marked, joined by a dashed line through the origin. An arrow shows a half turn about the origin.`,
  });
}

function evenGraph() {
  const fn = (x) => x * x;
  const at = 2;
  const p = graph({ xmin: -3, xmax: 3, ymin: -0.8, ymax: 5.4, grid: false, ticks: false, axes: false, height: 360 });
  p.line(-3, 0, 3, 0, { cls: 'axis' });
  p.line(0, -0.8, 0, 5.4, { cls: 'curve-b' }); // the y-axis, dashed as the mirror
  p.curve(fn, { from: -2.3, to: 2.3 });
  p.line(-at, fn(-at), at, fn(at), { cls: 'guide' });
  p.point(-at, fn(-at)).point(at, fn(at));
  p.text(-at / 2, fn(at), String(at), { dy: -10 }).text(at / 2, fn(at), String(at), { dy: -10 });
  p.text(-at, fn(-at), `(${signed(-at)}, ${fn(-at)})`, { anchor: 'end', dx: -14, dy: 8 });
  p.text(at, fn(at), `(${at}, ${fn(at)})`, { anchor: 'start', dx: 14, dy: 8 });
  p.text(0, 4.9, 'mirror', { anchor: 'start', dx: 12 });
  p.text(2, 0.8, 'y = x^2', { cls: 'alt' });
  return p.svg({
    id: 'fig-sym-even',
    title: 'An even function: y = x squared',
    desc: `The curve with the points (${signed(-at)}, ${fn(-at)}) and (${at}, ${fn(at)}) marked at the same height, each ${at} from the y-axis, which is dashed as a mirror line.`,
  });
}

const oddAndEven = () => wrap(oddGraph() + evenGraph(),
  'Top: odd, so a half turn about the origin gives the same graph. Bottom: even, so the y-axis is a mirror.');

/** A curve with a mirror line at x = 3: two inputs the same distance away share a height (no value given). */
function mirrorLine() {
  const axis = 3;
  const fn = (x) => 2 + (x - axis) ** 2 / 2;
  const distance = 2;
  const [left, right] = [axis - distance, axis + distance];
  const p = graph({ xmin: 0, xmax: 6, ymin: 0, ymax: 5.5, grid: false, ticks: false, height: 360 });
  p.curve(fn, { from: 0.6, to: 5.4 });
  p.line(axis, 0, axis, 5.3, { cls: 'curve-b' });
  p.line(left, 0, left, fn(left), { cls: 'guide' }).line(right, 0, right, fn(right), { cls: 'guide' });
  p.line(left, fn(left), right, fn(right), { cls: 'guide' });
  const arrowHeight = 1;
  for (const end of [left, right]) p.raw(arrow(p.X(axis), p.Y(arrowHeight), p.X(end), p.Y(arrowHeight)));
  for (const end of [left, right]) p.text((axis + end) / 2, arrowHeight, String(distance), { dy: -12 });
  p.point(left, fn(left)).point(right, fn(right));
  for (const x of [left, axis, right]) p.text(x, 0, String(x), { dy: 30 });
  p.text(axis, 5.1, `x = ${axis}`, { anchor: 'start', dx: 12 });
  return wrap(p.svg({
    id: 'fig-sym-line',
    title: `A graph symmetric about the line x = ${axis}`,
    desc: `A curve with a dashed mirror line at x = ${axis}. The points on the curve at x = ${left} and x = ${right} are at the same height, and each is ${distance} from the mirror line.`,
  }), 'Equal distances either side of the mirror line give equal heights.');
}

/** The numbers 1 to 60 written forwards over the same numbers backwards, with each column's total under it. */
function pairedSum() {
  const last = 60;
  const columns = [1, 2, 3, null, last - 2, last - 1, last]; // null is the column of dots
  let body = text(260, 24, 'forwards') + text(260, 164, 'backwards');
  columns.forEach((term, index) => {
    const x = 56 + index * 68;
    if (term === null) { body += text(x, 68, '…') + text(x, 124, '…') + text(x, 214, '…'); return; }
    for (const [top, value] of [[36, term], [92, last + 1 - term]]) body += rect(x - 30, top, 60, 48) + text(x, top + 33, String(value));
  });
  columns.forEach((term, index) => {
    if (term === null) return;
    const x = 56 + index * 68;
    body += seg(x - 28, 188, x + 28, 188) + seg(x - 28, 178, x - 28, 188) + seg(x + 28, 178, x + 28, 188);
    body += text(x, 222, String(term + (last + 1 - term)));
  });
  return wrap(frame('fig-sym-pairs', `The numbers 1 to ${last} written forwards and, underneath, backwards`,
    `Two rows of boxes: 1, 2, 3 and on to ${last}, above ${last}, ${last - 1}, ${last - 2} and back to 1. A bracket under each column shown gives its total, ${last + 1} every time.`,
    body, { height: 236 }),
  `Every column adds to ${last + 1}. There are ${last} columns, and the two rows together hold the sum twice.`);
}

export const FIGURES = {
  'habit-symmetry-odd-even': oddAndEven,
  'habit-symmetry-pairs': pairedSum,
  'habit-symmetry-mirror-line': mirrorLine,
};
