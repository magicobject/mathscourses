// Small pictures that explain a glossary term. They appear in the hover / tap pop-up
// and on the glossary page. One picture per term id; all are inline SVG (no requests).
// Angles use degrees measured anticlockwise from the right (like a maths diagram).

import { FIGS as angles } from './term-figures/angles.mjs';
import { FIGS as circles } from './term-figures/circles.mjs';
import { FIGS as triangles } from './term-figures/triangles.mjs';
import { FIGS as solids } from './term-figures/solids.mjs';
import { FIGS as graphs } from './term-figures/graphs.mjs';
import { FIGS as motion } from './term-figures/motion.mjs';
import { FIGS as number } from './term-figures/number.mjs';

const rad = (d) => (d * Math.PI) / 180;
const pt = (cx, cy, r, deg) => [cx + r * Math.cos(rad(deg)), cy - r * Math.sin(rad(deg))];
const f = (n) => n.toFixed(1);

const line = (x1, y1, x2, y2, cls = 'ln') => `<line class="${cls}" x1="${f(x1)}" y1="${f(y1)}" x2="${f(x2)}" y2="${f(y2)}"/>`;
const ray = (cx, cy, len, deg) => { const [x, y] = pt(cx, cy, len, deg); return line(cx, cy, x, y); };
// Arc from angle a0 to a1 (anticlockwise, degrees), radius r, about (cx, cy).
const arc = (cx, cy, r, a0, a1) => {
  const [x0, y0] = pt(cx, cy, r, a0); const [x1, y1] = pt(cx, cy, r, a1);
  const large = ((a1 - a0 + 360) % 360) > 180 ? 1 : 0;
  return `<path class="arc" d="M${f(x0)} ${f(y0)} A${r} ${r} 0 ${large} 0 ${f(x1)} ${f(y1)}"/>`;
};
const text = (x, y, t, anchor = 'middle', size = 13) => `<text class="svg-t" style="font-size:${size}px" x="${f(x)}" y="${f(y)}" text-anchor="${anchor}">${t}</text>`;
const svg = (title, body, w = 160, h = 100) => `<svg viewBox="0 0 ${w} ${h}" class="geo-svg term-svg" role="img" aria-label="${title}">${body}</svg>`;
const rightMark = (x, y, s = 12) => `<polyline class="arrow" points="${x + s},${y} ${x + s},${y - s} ${x},${y - s}"/>`;
const poly = (points, cls = 'tri') => `<polygon class="${cls}" points="${points.map((p) => `${f(p[0])},${f(p[1])}`).join(' ')}"/>`;

const parallelPair = (extra) => svg('Two parallel lines crossed by a third line',
  `${line(10, 30, 150, 30)}${line(10, 72, 150, 72)}<polyline class="arrow" points="22,24 28,30 22,36"/><polyline class="arrow" points="22,66 28,72 22,78"/>`
  + `${line(52, 96, 112, 6)}${extra}`);

// Reflection: the point (1, 2) in x = 3 goes to (5, 2); in y = x it goes to (2, 1). Grid unit = 24 px, origin (24, 142).
const gx = (x) => 24 + x * 24;
const gy = (y) => 142 - y * 24;
const dot = (x, y, fill) => `<circle cx="${gx(x)}" cy="${gy(y)}" r="5" fill="${fill}" stroke="#0f2440" stroke-width="2"/>`;
const reflectionFigure = svg('A grid showing the point (1, 2) reflected in the line x = 3 to (5, 2), and in the line y = x to (2, 1)',
  `${[0, 1, 2, 3, 4, 5, 6, 7].map((x) => line(gx(x), gy(0), gx(x), gy(5), 'grid')).join('')}${[0, 1, 2, 3, 4, 5].map((y) => line(gx(0), gy(y), gx(7), gy(y), 'grid')).join('')}`
  + `${line(gx(0), gy(0), gx(7), gy(0))}${line(gx(0), gy(0), gx(0), gy(5))}`
  + `${[0, 1, 2, 3, 4, 5, 6, 7].map((x) => text(gx(x), gy(0) + 13, String(x), 'middle', 13)).join('')}${[1, 2, 3, 4, 5].map((y) => text(gx(0) - 6, gy(y) + 4, String(y), 'end', 13)).join('')}`
  + `<line x1="${gx(3)}" y1="${gy(0)}" x2="${gx(3)}" y2="${gy(5)}" stroke="#a14400" stroke-width="3" stroke-dasharray="7 4"/>${text(gx(3), gy(5) - 4, 'x = 3', 'middle', 13)}`
  + `<line x1="${gx(0)}" y1="${gy(0)}" x2="${gx(5)}" y2="${gy(5)}" stroke="#0a6a6a" stroke-width="3" stroke-dasharray="7 4"/>${text(gx(5) + 4, gy(5) + 4, 'y = x', 'start', 13)}`
  + `<line x1="${gx(1)}" y1="${gy(2)}" x2="${gx(5)}" y2="${gy(2)}" stroke="#0f2440" stroke-width="1.5" stroke-dasharray="2 3"/><line x1="${gx(1)}" y1="${gy(2)}" x2="${gx(2)}" y2="${gy(1)}" stroke="#0f2440" stroke-width="1.5" stroke-dasharray="2 3"/>`
  + `${dot(1, 2, '#e5679a')}${dot(5, 2, '#4a8fdc')}${dot(2, 1, '#4a8fdc')}`
  + `${text(gx(1) - 4, gy(2) - 9, '(1, 2)', 'middle', 13)}${text(gx(5), gy(2) - 9, '(5, 2)', 'middle', 13)}${text(gx(2) + 8, gy(1) + 17, '(2, 1)', 'middle', 13)}`,
  200, 164);

// The large pictures (class term-big) live in ./term-figures/*.mjs, one file per area. Only the reflection
// picture below is still the older small form.
export const TERM_FIGURES = {
  ...angles,
  ...circles,
  ...triangles,
  ...solids,
  ...graphs,
  ...motion,
  ...number,
  'reflection': reflectionFigure,
};

/** Small pictures for terms that appear on a page: [id, svg] pairs for ids that have one. */
export function figuresFor(ids, figures = TERM_FIGURES) {
  return [...new Set(ids)].filter((id) => figures[id]).map((id) => [id, figures[id]]);
}
