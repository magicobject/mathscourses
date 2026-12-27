// Figures for step-recurrences: the distance from the fixed point, multiplied by the same number each step.
// The terms and distances are computed from the rule.
import { arrow, dot, equal, frame, numline, poly, seg, text } from '../../alevel/term-figures/draw.mjs';

/** The fixed point and first `count` terms of u(n+1) = multiplier * u(n) + added. */
export function recurrenceRun({ multiplier, added, first, count }) {
  const terms = [first];
  while (terms.length < count) terms.push(multiplier * terms[terms.length - 1] + added);
  return { fixedPoint: added / (1 - multiplier), terms };
}

export const SHRINKING = { multiplier: 0.5, added: 3, first: 14, count: 4 };
export const GROWING = { multiplier: 3, added: -2, first: 2, count: 3 };

/** Terms as dots on a number line, the fixed point as a diamond, and one bracket above the line for each distance. */
function distanceLine({ id, rule, min, max, title, desc, caption }) {
  const { fixedPoint, terms } = recurrenceRun(rule);
  const [x0, x1] = [50, 470];
  const X = (value) => x0 + ((value - min) / (max - min)) * (x1 - x0);
  const distances = terms.map((term) => Math.abs(term - fixedPoint)).sort((first, second) => first - second);
  const y = distances.length * 38 + 40;
  let body = numline({ y, min, max, x0, x1 });
  body += seg(X(fixedPoint), y - distances.length * 38 - 6, X(fixedPoint), y, 'guide');
  distances.forEach((distance, index) => {
    const height = y - 30 - index * 38;
    const end = X(fixedPoint + distance);
    body += seg(X(fixedPoint), height, end, height, 'line') + seg(end, height - 8, end, height + 8, 'line');
    body += text((X(fixedPoint) + end) / 2, height - 9, String(distance), { cls: 'small' });
  });
  body += poly([[X(fixedPoint) - 9, y], [X(fixedPoint), y - 12], [X(fixedPoint) + 9, y], [X(fixedPoint), y + 12]], { fill: 'var(--ink)' });
  body += text(X(fixedPoint), y + 66, 'L', { cls: 'small' });
  terms.forEach((term, index) => { body += dot(X(term), y, 9) + text(X(term), y + 66, `u_${index + 1}`, { cls: 'small alt' }); });
  return `<figure class="figure-lg">${frame(id, title, desc, body, { height: y + 86 })}<figcaption>${caption}</figcaption></figure>`;
}

/** The staircase between y = x/2 + 3 and y = x: up (or down) to the rule, across to y = x, and again. */
function cobweb() {
  const { multiplier, added, first } = SHRINKING;
  const { fixedPoint, terms } = recurrenceRun({ ...SHRINKING, count: 7 });
  const [low, high] = [4, 15];
  // the same scale both ways, so that y = x is at 45 degrees
  const p = equal({ xmin: low, xmax: high, cy: (low + high) / 2, left: 40, right: 40, top: 44, bottom: 80, height: 564, grid: false, ticks: false, axes: false });
  p.line(low, low, high, low, { cls: 'axis' });
  p.line(low, low, high, high, { cls: 'curve-b' });
  p.line(low, multiplier * low + added, high, multiplier * high + added, { cls: 'line' });
  const corners = [[first, low]];
  for (let index = 0; index < terms.length - 1; index += 1) corners.push([terms[index], terms[index + 1]], [terms[index + 1], terms[index + 1]]);
  corners.slice(1).forEach(([x, y], index) => p.line(corners[index][0], corners[index][1], x, y, { cls: 'curve' }));
  // an arrow head half way along each of the first four stretches shows which way to go
  corners.slice(0, 4).forEach(([x, y], index) => {
    const [nextX, nextY] = corners[index + 1];
    const length = Math.hypot(p.X(nextX) - p.X(x), p.Y(nextY) - p.Y(y));
    const [ux, uy] = [(p.X(nextX) - p.X(x)) / length, (p.Y(nextY) - p.Y(y)) / length];
    const [middleX, middleY] = [(p.X(x) + p.X(nextX)) / 2, (p.Y(y) + p.Y(nextY)) / 2];
    p.raw(arrow(middleX - ux * 8, middleY - uy * 8, middleX + ux * 10, middleY + uy * 10, { colour: 'strand' }));
  });
  for (const index of [1, 2]) p.line(terms[index], low, terms[index], terms[index + 1], { cls: 'guide' });
  for (const index of [0, 1, 2]) {
    p.text(terms[index], low, String(terms[index]), { cls: 'small', dy: 30 });
    p.text(terms[index], low, `u_${index + 1}`, { cls: 'small alt', dy: 58 });
  }
  p.point(fixedPoint, fixedPoint);
  p.text(fixedPoint, fixedPoint, `(${fixedPoint}, ${fixedPoint})`, { cls: 'small', anchor: 'start', dx: 14, dy: 30 });
  p.text(12.6, 13.2, 'y = x', { cls: 'small', anchor: 'end' });
  p.text(12.2, 7.6, 'y = x/2 + 3', { cls: 'small' });
  return `<figure class="figure-lg">${p.svg({
    id: 'fig-recur-cobweb',
    title: 'A staircase diagram for u(n+1) = u(n)/2 + 3, starting at 14',
    desc: `The dashed line y = x and the solid line y = x/2 + 3 cross at (${fixedPoint}, ${fixedPoint}). From ${first} a thick staircase goes up to the solid line, left to the dashed line, down to the solid line and so on, in ever smaller steps towards the crossing.`,
  })}<figcaption>Go to the line y&nbsp;=&nbsp;x/2&nbsp;+&nbsp;3 to find the next term, then across to y&nbsp;=&nbsp;x to make it the new starting value. The steps close in on the crossing. Both axes start at 4, not at 0.</figcaption></figure>`;
}

export const FIGURES = {
  'step-recurrences-cobweb': cobweb,
  'step-recurrences-growing': () => distanceLine({
    id: 'fig-recur-growing', rule: GROWING, min: 0, max: 11,
    title: 'The first three terms of u(n+1) = 3u(n) − 2, starting at 2',
    desc: 'A number line with the fixed point L marked by a diamond and the three terms as dots, each further from L than the one before. Brackets above the line show the three distances from L.',
    caption: 'Starting at 2, the distance from L = 1 is multiplied by 3 each step: the terms move away.',
  }),
  'step-recurrences-shrinking': () => distanceLine({
    id: 'fig-recur-shrinking', rule: SHRINKING, min: 5, max: 15,
    title: 'The first four terms of u(n+1) = u(n)/2 + 3, starting at 14',
    desc: 'A number line with the fixed point L marked by a diamond and the four terms as dots, each nearer to L than the one before. Brackets above the line show the four distances from L.',
    caption: 'Starting at 14, the distance from L = 6 is halved each step: the terms close in on L.',
  }),
};
