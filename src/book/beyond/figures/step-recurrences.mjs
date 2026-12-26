// Figures for step-recurrences: the distance from the fixed point, multiplied by the same number each step.
// The terms and distances are computed from the rule.
import { dot, frame, numline, poly, seg, text } from '../../alevel/term-figures/draw.mjs';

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

export const FIGURES = {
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
