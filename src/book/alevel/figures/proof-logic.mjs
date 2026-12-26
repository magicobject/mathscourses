// Figures for the Logic topic page (src/pages/courses/a-level/proof-logic.html).
//
// Pictures: "and", "or" and "not (A and B)" as shaded ovals; the four kinds of case of one "if, then" statement in a
// grid; and sets inside sets, the positive integers as a rectangle, the even numbers as an oval inside it, and the
// multiples of 6 (or of 8) as a smaller oval inside that. It shows "sufficient" and "necessary" as one set sitting inside another. The sample
// numbers written in each region are chosen FROM the rule for that region (REGIONS below), and
// test-unit/proof-logic.test.mjs checks each one, so the picture cannot put a number in the wrong place.
// The lessons on "for all" and "there exists" are about sentences and have no natural picture.
import { plane } from '../figure-lib.mjs';

const isEven = (n) => n % 2 === 0;
const isMultipleOfSix = (n) => n % 6 === 0;

/** The three regions of the nested-sets picture, each with the rule a number in it must satisfy and the numbers shown. */
export const REGIONS = {
  inner: { rule: (n) => isMultipleOfSix(n), shown: [6, 12, 18] },
  outerOnly: { rule: (n) => isEven(n) && !isMultipleOfSix(n), shown: [2, 4, 8, 10] },
  outside: { rule: (n) => !isEven(n), shown: [1, 3, 5, 7] },
};

/** The numbers in the grid for "if n is a multiple of 10, then n is even": one per kind of case that can happen. */
export const FOUR_CASES = { multipleAndEven: 30, notMultipleAndEven: 4, notMultipleAndOdd: 7 };

/** The numbers in the picture for "if n is a multiple of 8, then n is even". */
export const EIGHTS = { inner: [8, 16], outerOnly: [2, 6], outside: 7 };

/** Two overlapping circles, A (solid) and B (dashed), in a rectangle of all cases, with one region hatched. */
const VENN = { r: 100, ax: 180, bx: 300, cy: 165 };
const vennFigure = (region, meta) => {
  const { r, ax, bx, cy } = VENN;
  const p = plane({ grid: false, ticks: false, tickLabels: false, axes: false, width: 480, height: 300 });
  const disc = (cx) => `M${cx - r} ${cy}a${r} ${r} 0 1 0 ${2 * r} 0a${r} ${r} 0 1 0 ${-2 * r} 0Z`;
  const midX = (ax + bx) / 2;
  const half = Math.sqrt(r * r - ((bx - ax) / 2) ** 2);
  const lens = `M${midX} ${cy - half}A${r} ${r} 0 0 1 ${midX} ${cy + half}A${r} ${r} 0 0 1 ${midX} ${cy - half}Z`;
  const box = 'M10 10H470V290H10Z';
  const hatched = (d, rule = 'nonzero') => p.raw(`<path class="shade-hatch" fill="url(#hatch)" fill-rule="${rule}" d="${d}"/>`);
  if (region === 'and') hatched(lens);
  if (region === 'or') { hatched(disc(ax)); hatched(disc(bx)); }
  if (region === 'not-and') hatched(`${box}${lens}`, 'evenodd');
  p.raw(`<path class="line" fill="none" d="${box}"/>`);
  p.raw(`<circle class="curve" cx="${ax}" cy="${cy}" r="${r}"/>`);
  p.raw(`<circle class="curve-b" cx="${bx}" cy="${cy}" r="${r}"/>`);
  p.note(ax - 40, cy + 8, 'A', { cls: 'big', anchor: 'middle' });
  p.note(bx + 40, cy + 8, 'B', { cls: 'big', anchor: 'middle' });
  p.note(24, 44, 'all cases');
  return finish(p, meta);
};

/** Labels get a halo in the page colour, so a label that crosses a line stays readable. */
const finish = (p, meta) => p.svg(meta).replaceAll('<text class="svg-t', '<text style="paint-order:stroke;stroke:var(--paper);stroke-width:8px;stroke-linejoin:round" class="svg-t');

/** Points round an oval with centre (cx, cy) and half-widths rx, ry, in graph coordinates. */
const ovalPoints = (cx, cy, rx, ry, samples = 120) => Array.from({ length: samples + 1 }, (_, i) => {
  const angle = (2 * Math.PI * i) / samples;
  return [cx + rx * Math.cos(angle), cy + ry * Math.sin(angle)];
});

export const FIGURES = {
  'proof-logic-and': () => vennFigure('and', {
    id: 'proof-logic-and',
    title: 'A and B: the overlap is shaded',
    desc: 'A rectangle stands for all cases. Inside it are two overlapping circles, A with a solid edge and B with a dashed edge. Only the overlap, where both are true, is shaded.',
  }),
  'proof-logic-or': () => vennFigure('or', {
    id: 'proof-logic-or',
    title: 'A or B: everything inside either circle is shaded',
    desc: 'The same two overlapping circles in a rectangle of all cases. All of both circles is shaded, the overlap included. The part of the rectangle outside both circles is not shaded.',
  }),
  'proof-logic-not-and': () => vennFigure('not-and', {
    id: 'proof-logic-not-and',
    title: 'Not (A and B): everything except the overlap is shaded',
    desc: 'The same two overlapping circles in a rectangle of all cases. Everything is shaded except the overlap: the rest of A, the rest of B, and the part outside both circles. These are the cases where A is false or B is false.',
  }),

  'proof-logic-four-cases': () => {
    const { multipleAndEven, notMultipleAndEven, notMultipleAndOdd } = FOUR_CASES;
    const p = plane({ grid: false, ticks: false, tickLabels: false, axes: false, width: 540, height: 340 });
    const x = [180, 355, 530];
    const yRows = [60, 195, 330];
    for (const at of x) p.raw(`<line class="line" x1="${at}" y1="${yRows[0]}" x2="${at}" y2="${yRows[2]}"/>`);
    for (const at of yRows) p.raw(`<line class="line" x1="${x[0]}" y1="${at}" x2="${x[2]}" y2="${at}"/>`);
    p.note(267, 40, 'even', { cls: 'alt', anchor: 'middle' });
    p.note(442, 40, 'odd', { cls: 'alt', anchor: 'middle' });
    ['multiple', 'of 10'].forEach((word, i) => p.note(90, 120 + 34 * i, word, { cls: 'alt', anchor: 'middle' }));
    ['not a', 'multiple', 'of 10'].forEach((word, i) => p.note(90, 232 + 36 * i, word, { cls: 'alt', anchor: 'middle' }));
    p.note(267, 138, String(multipleAndEven), { cls: 'big', anchor: 'middle' });
    p.note(267, 273, String(notMultipleAndEven), { cls: 'big', anchor: 'middle' });
    p.note(442, 273, String(notMultipleAndOdd), { cls: 'big', anchor: 'middle' });
    ['empty: only', 'a case here', 'could break it'].forEach((line, i) => p.note(442, 100 + 34 * i, line, { cls: 'small', anchor: 'middle' }));
    return finish(p, {
      id: 'proof-logic-four-cases',
      title: 'The four kinds of case for: if n is a multiple of 10, then n is even',
      desc: `A grid with two rows, multiple of 10 and not a multiple of 10, and two columns, even and odd. ${multipleAndEven} is a multiple of 10 and even. ${notMultipleAndEven} is even and not a multiple of 10. ${notMultipleAndOdd} is odd and not a multiple of 10. The cell for a multiple of 10 that is odd is empty, and only a number there could break the statement.`,
    });
  },

  'proof-logic-contrapositive': () => {
    const { inner, outerOnly, outside } = EIGHTS;
    const p = plane({ grid: false, ticks: false, tickLabels: false, axes: false, width: 540, height: 440 });
    p.raw('<rect class="line" fill="none" x="10" y="10" width="520" height="420"/>');
    p.raw('<ellipse class="curve-b" cx="270" cy="265" rx="240" ry="150"/>');
    p.raw('<ellipse class="curve" cx="340" cy="290" rx="140" ry="85"/>');
    p.note(200, 160, 'even', { cls: 'alt', anchor: 'middle' });
    p.note(340, 265, 'multiple of 8', { cls: 'alt', anchor: 'middle' });
    p.note(340, 312, inner.join(', '), { anchor: 'middle' });
    p.note(110, 278, outerOnly.join(', '), { anchor: 'middle' });
    p.raw('<circle class="pt" cx="50" cy="70" r="7"/>');
    p.note(68, 58, `${outside} is not even: outside the big`);
    p.note(68, 92, 'oval, so outside the small one');
    return finish(p, {
      id: 'proof-logic-contrapositive',
      title: 'The multiples of 8 sit inside the even numbers, and 7 is outside both',
      desc: `A rectangle stands for all positive integers. Inside it, a dashed oval holds the even numbers, such as ${outerOnly.join(' and ')}. Inside that, a solid oval holds the multiples of 8, such as ${inner.join(' and ')}. The odd number ${outside} is marked outside the big oval, so it is outside the small one too.`,
    });
  },

  'proof-logic-nested-sets': () => {
    const p = plane({ grid: false, ticks: false, tickLabels: false, axes: false, width: 720, height: 460, top: 24, bottom: 24, left: 24, right: 24, xmin: 0, xmax: 12, ymin: 0, ymax: 9 });
    const inner = { cx: 7.7, cy: 3.4, rx: 2.9, ry: 1.9 };
    const outer = { cx: 6.4, cy: 3.9, rx: 5.2, ry: 3.4 };
    // the inner oval is shaded, so "inside" reads at a glance
    const shadePoints = ovalPoints(inner.cx, inner.cy, inner.rx, inner.ry).map(([x, y]) => `${p.X(x).toFixed(2)},${p.Y(y).toFixed(2)}`).join(' ');
    p.raw(`<polygon class="shade" points="${shadePoints}"/>`);
    // the rectangle for all positive integers
    p.line(0.1, 0.1, 11.9, 0.1, { cls: 'line', clip: false });
    p.line(11.9, 0.1, 11.9, 8.9, { cls: 'line', clip: false });
    p.line(11.9, 8.9, 0.1, 8.9, { cls: 'line', clip: false });
    p.line(0.1, 8.9, 0.1, 0.1, { cls: 'line', clip: false });
    p.parametric((t) => outer.cx + outer.rx * Math.cos(t), (t) => outer.cy + outer.ry * Math.sin(t), 0, 2 * Math.PI, { cls: 'curve-b' });
    p.parametric((t) => inner.cx + inner.rx * Math.cos(t), (t) => inner.cy + inner.ry * Math.sin(t), 0, 2 * Math.PI, { cls: 'curve' });
    p.text(0.5, 8.3, 'all positive integers n', { anchor: 'start', cls: 'alt' });
    p.text(3.6, 5.6, 'n is even', { cls: 'alt' });
    p.text(7.7, 4.2, 'n is a multiple of 6', { cls: 'alt' });
    p.text(7.7, 2.8, REGIONS.inner.shown.join(', '));
    p.text(3.4, 3.4, REGIONS.outerOnly.shown.slice(0, 2).join(', '));
    p.text(3.4, 2.2, REGIONS.outerOnly.shown.slice(2).join(', '));
    p.text(2.0, 7.6, `odd: ${REGIONS.outside.shown.join(', ')}`, { anchor: 'start' });
    return finish(p, {
      id: 'proof-logic-nested-sets',
      title: 'The multiples of 6 sit inside the even numbers',
      desc: `A rectangle stands for all positive integers n. Inside it, a dashed oval holds the even numbers, such as ${REGIONS.outerOnly.shown.join(', ')}. Inside that oval, a smaller shaded oval holds the multiples of 6: ${REGIONS.inner.shown.join(', ')}. The odd numbers, such as ${REGIONS.outside.shown.join(', ')}, are outside both ovals.`,
    });
  },
};
