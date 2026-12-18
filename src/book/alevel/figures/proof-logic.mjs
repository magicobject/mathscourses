// Figures for the Logic topic page (src/pages/courses/a-level/proof-logic.html).
//
// One picture: the positive integers as a rectangle, the even numbers as an oval inside it, and the multiples of 6 as
// a smaller oval inside that. It shows "sufficient" and "necessary" as one set sitting inside another. The sample
// numbers written in each region are chosen FROM the rule for that region (REGIONS below), and
// test-unit/proof-logic.test.mjs checks each one, so the picture cannot put a number in the wrong place.
// The other lessons are about sentences (and, or, if, for all), which have no natural picture, so they have no figure.
import { plane } from '../figure-lib.mjs';

const isEven = (n) => n % 2 === 0;
const isMultipleOfSix = (n) => n % 6 === 0;

/** The three regions of the nested-sets picture, each with the rule a number in it must satisfy and the numbers shown. */
export const REGIONS = {
  inner: { rule: (n) => isMultipleOfSix(n), shown: [6, 12, 18] },
  outerOnly: { rule: (n) => isEven(n) && !isMultipleOfSix(n), shown: [2, 4, 8, 10] },
  outside: { rule: (n) => !isEven(n), shown: [1, 3, 5, 7] },
};

/** Labels get a halo in the page colour, so a label that crosses a line stays readable. */
const finish = (p, meta) => p.svg(meta).replaceAll('<text class="svg-t', '<text style="paint-order:stroke;stroke:var(--paper);stroke-width:8px;stroke-linejoin:round" class="svg-t');

/** Points round an oval with centre (cx, cy) and half-widths rx, ry, in graph coordinates. */
const ovalPoints = (cx, cy, rx, ry, samples = 120) => Array.from({ length: samples + 1 }, (_, i) => {
  const angle = (2 * Math.PI * i) / samples;
  return [cx + rx * Math.cos(angle), cy + ry * Math.sin(angle)];
});

export const FIGURES = {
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
