// Figures for the Proof topic page (src/pages/courses/a-level/proof-methods.html).
// The completed-square form (x - 3)^2 + 1 as a curve above the x-axis, the two sets of the union and intersection
// example, and the integers sorted by their remainder on division by 3. Every number drawn is worked out in code.
import { clearPlane as plane, numberLine } from '../figure-lib.mjs';

/** The expression the page proves is always positive: x^2 - 6x + 10 = (x - 3)^2 + 1. A test checks the page text against it. */
export const ALWAYS_POSITIVE = { a: 1, b: -6, c: 10, p: -3, q: 1 };

/** The two sets of the worked example "union and intersection". */
export const VENN_SETS = { A: [1, 2, 3, 4, 5, 6], B: [2, 4, 6, 8, 10] };

/** The stretch of integers drawn in the three-cases picture, and the values of k whose run of three is bracketed. */
export const CASES_LINE = { from: 9, to: 17, bracketed: [4, 5] };

/** The interval the set-language box names, [-1, 4), and the stretch of the number line drawn round it. */
export const INTERVAL = { from: -1, to: 4, min: -3, max: 6 };

/** Labels get a halo in the page colour, so a label that crosses an axis or a line stays readable. */
const finish = (p, meta) => p.svg(meta).replaceAll('<text class="svg-t', '<text style="paint-order:stroke;stroke:var(--paper);stroke-width:8px;stroke-linejoin:round" class="svg-t');

export const FIGURES = {
  'proof-methods-always-positive': () => {
    const { a, b, c } = ALWAYS_POSITIVE;
    const vx = -b / (2 * a);
    const vy = c - (b * b) / (4 * a);
    const p = plane({ grid: false, ticks: false, tickLabels: false, top: 96, height: 500, xmin: -1, xmax: 7, ymin: -2, ymax: 14 });
    p.note(64, 50, 'y = x^2 - 6x + 10 = (x - 3)^2 + 1', { cls: 'alt' });
    p.curve((x) => a * x * x + b * x + c);
    p.line(vx, vy + 0.4, vx, 6, { cls: 'guide' }); // a guide up the axis of symmetry to the label, which sits in the clear space inside the curve
    p.point(vx, vy);
    p.text(vx, 6.6, `lowest point (${vx}, ${vy})`, { cls: 'alt', anchor: 'middle' });
    return finish(p, {
      id: 'proof-methods-always-positive',
      title: 'The graph of y = x squared minus 6x plus 10',
      desc: `An upward-opening parabola whose lowest point is (${vx}, ${vy}). The whole curve is above the x-axis, so the expression is positive for every value of x.`,
    });
  },

  // ---- sets: an interval as a stretch of the number line ----
  'proof-methods-interval': () => {
    const { from, to, min, max } = INTERVAL;
    const width = 520;
    const svg = numberLine({
      min, max, step: 1, width, height: 150,
      ranges: [{ from, to }],
      marks: [{ at: from }, { at: to, open: true }],
      id: 'proof-methods-interval',
      title: 'The interval [-1, 4) on a number line',
      desc: `A number line from ${min} to ${max}. A thick line runs from ${from} to ${to}. The dot at ${from} is filled, so ${from} is included. The circle at ${to} is open, so ${to} is not included.`,
    });
    const middle = 40 + (((from + to) / 2 - min) / (max - min)) * (width - 80);
    return svg.replace('</svg>', `<text class="svg-t alt" x="${middle.toFixed(2)}" y="46" text-anchor="middle">[\u2212${-from}, ${to})</text></svg>`);
  },

  // ---- sets: the union and intersection example ----
  'proof-methods-venn': () => {
    const { A, B } = VENN_SETS;
    const both = A.filter((n) => B.includes(n));
    const onlyA = A.filter((n) => !B.includes(n));
    const onlyB = B.filter((n) => !A.includes(n));
    const p = plane({ grid: false, ticks: false, tickLabels: false, axes: false, width: 520, height: 430 });
    const oval = (cx, cls) => p.raw(`<ellipse class="${cls}" cx="${cx}" cy="190" rx="165" ry="120"/>`);
    oval(190, 'curve');
    oval(330, 'curve-b');
    const column = (x, numbers) => numbers.forEach((n, i) => p.note(x, 198 + 46 * (i - (numbers.length - 1) / 2), String(n), { anchor: 'middle' }));
    column(95, onlyA);
    column(260, both);
    column(425, onlyB);
    p.note(70, 60, 'A', { cls: 'alt', anchor: 'middle' });
    p.note(450, 60, 'B', { cls: 'alt', anchor: 'middle' });
    p.note(260, 32, 'A \u2229 B: in both', { cls: 'alt', anchor: 'middle' });
    p.raw('<line class="guide" x1="260" y1="44" x2="260" y2="112"/>');
    // a bracket under both ovals: everything it spans is in the union
    p.raw('<polyline class="line" fill="none" points="25,332 25,352 495,352 495,332"/>');
    p.note(260, 396, 'A \u222a B: everything in either', { cls: 'alt', anchor: 'middle' });
    return finish(p, {
      id: 'proof-methods-venn',
      title: 'The sets A and B as two overlapping ovals',
      desc: `Two overlapping ovals. A has a solid edge and B a dashed edge. ${onlyA.join(', ')} are in A only, ${both.join(', ')} are in the overlap, which is A intersection B, and ${onlyB.join(', ')} are in B only. A bracket under both ovals marks everything in either of them, which is A union B.`,
    });
  },

  // ---- exhaustion: the three forms 3k, 3k + 1, 3k + 2 ----
  'proof-methods-three-cases': () => {
    const { from, to, bracketed } = CASES_LINE;
    const p = plane({ grid: false, ticks: false, tickLabels: false, axes: false, width: 520, height: 350 });
    const X = (n) => 36 + ((n - from) * 448) / (to - from);
    const y = 170;
    // a marker shape for each remainder: circle, square, triangle
    const marker = (r, x, at) => {
      if (r === 0) return `<circle class="pt" cx="${x}" cy="${at}" r="12"/>`;
      if (r === 1) return `<rect class="pt" x="${x - 11}" y="${at - 11}" width="22" height="22"/>`;
      return `<polygon class="pt" points="${x},${at - 14} ${x - 14},${at + 11} ${x + 14},${at + 11}"/>`;
    };
    ['3k', '3k + 1', '3k + 2'].forEach((name, r) => {
      const x = 56 + 170 * r;
      p.raw(marker(r, x, 40));
      p.note(x + 22, 49, name, { cls: 'alt' });
    });
    p.raw(`<line class="axis" x1="12" y1="${y}" x2="508" y2="${y}"/>`);
    for (let n = from; n <= to; n += 1) {
      p.raw(marker(n % 3, X(n), y));
      p.note(X(n), y - 30, String(n), { anchor: 'middle' });
    }
    for (const k of bracketed) {
      const left = X(3 * k) - 18;
      const right = X(3 * k + 2) + 18;
      p.raw(`<polyline class="line" fill="none" points="${left},${y + 30} ${left},${y + 48} ${right},${y + 48} ${right},${y + 30}"/>`);
      p.note((left + right) / 2, y + 90, `k = ${k}`, { anchor: 'middle' });
    }
    p.note(260, 320, 'the same three shapes, again', { cls: 'alt', anchor: 'middle' });
    return finish(p, {
      id: 'proof-methods-three-cases',
      title: 'The integers from 9 to 17 sorted into 3k, 3k + 1 and 3k + 2',
      desc: `A number line of the integers from ${from} to ${to}. Each has a marker: a circle for 3k, a square for 3k + 1, a triangle for 3k + 2. The markers run circle, square, triangle again and again with no gaps. Brackets mark ${bracketed.map((k) => `${3 * k} to ${3 * k + 2}, where k is ${k}`).join(', and ')}.`,
    });
  },
};
