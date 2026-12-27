// Figures for the Further Pure "Further induction" page (src/pages/courses/further-pure/induction-further.html).
//
// Lesson 1: 2^n beside n^2 for n = 1 to 6, as pairs of columns whose heights are worked out here. Columns, and not dots at one place,
// because at n = 2 and n = 4 the two numbers are equal and at n = 3 they differ by 1: dots would hide each other.
// Lesson 4: the curve y = (1 + x)^3 and the straight line y = 1 + 3x, for Bernoulli's inequality with n = 3.
import { plane } from '../../alevel/figure-lib.mjs';
import { numbersAtEdges } from '../graph-marks.mjs';

/** The values of n drawn, and the first n from which 2^n > n^2 holds for good (the basis of the proof on the page). */
export const VALUES = Object.freeze([1, 2, 3, 4, 5, 6].map((n) => Object.freeze({ n, power: 2 ** n, square: n ** 2 })));
export const BASIS = 5;

/** Lesson 4: the power and the line it is compared with, for n = 3. They touch at x = 0 and cross at x = -3. */
export const powerOfBracket = (x) => (1 + x) ** 3;
export const lineBelow = (x) => 1 + 3 * x;
export const CROSSING_X = -3;

const FLOOR = 370;
const UNIT = 4.6; // pixels for 1
const COLUMN_WIDTH = 30;
const centreOf = (n) => 50 + (n - 1) * 84;

export const FIGURES = {
  'induction-further-start': () => {
    const p = plane({ width: 540, height: 510, left: 0, right: 0, top: 0, bottom: 0, grid: false, axes: false, ticks: false });
    const column = (x, value, kind) => {
      const box = `x="${x - COLUMN_WIDTH / 2}" y="${(FLOOR - value * UNIT).toFixed(1)}" width="${COLUMN_WIDTH}" height="${(value * UNIT).toFixed(1)}"`;
      p.raw(`<rect class="${kind === 'power' ? 'shade' : 'shade-hatch'}"${kind === 'power' ? '' : ' fill="url(#hatch)"'} ${box}/><rect class="line" fill="none" data-kind="${kind}" data-value="${value}" ${box}/>`);
      p.note(x, FLOOR - value * UNIT - 10, String(value), { anchor: 'middle' });
    };
    for (const { n, power, square } of VALUES) {
      column(centreOf(n) - 20, power, 'power');
      column(centreOf(n) + 20, square, 'square');
      p.note(centreOf(n), FLOOR + 34, n === 1 ? 'n = 1' : String(n), { anchor: 'middle' });
    }
    p.raw(`<line class="line" x1="6" y1="${FLOOR}" x2="530" y2="${FLOOR}"/>`);
    // which pictures belong to which list
    p.raw('<rect class="shade" x="16" y="18" width="34" height="26"/><rect class="line" fill="none" x="16" y="18" width="34" height="26"/>');
    p.note(62, 40, '2^n');
    p.raw('<rect class="shade-hatch" fill="url(#hatch)" x="16" y="66" width="34" height="26"/><rect class="line" fill="none" x="16" y="66" width="34" height="26"/>');
    p.note(62, 88, 'n^2');
    // the values of n where 2^n > n^2 is not true, and where it is true for good
    const notTrue = VALUES.filter(({ power, square }) => !(power > square)).map(({ n }) => n);
    const [left, right] = [centreOf(notTrue[0]) - 34, centreOf(notTrue.at(-1)) + 34];
    const y = FLOOR + 48;
    p.raw(`<path class="line" fill="none" data-not-true="${notTrue.join(',')}" d="M${left} ${y} v10 H${right} v-10"/>`);
    p.note((left + right) / 2, y + 46, 'not true', { anchor: 'middle' });
    const edge = (centreOf(BASIS - 1) + centreOf(BASIS)) / 2;
    p.raw(`<line class="curve-b" data-basis="${BASIS}" x1="${edge}" y1="60" x2="${edge}" y2="${y - 8}"/>`);
    p.raw(`<path class="line" fill="none" d="M${edge + 8} ${y} v10 H518"/><polygon class="arrowhead" points="532,${y + 10} 518,${y + 4} 518,${y + 16}"/>`);
    p.note(438, y + 46, 'true from here', { anchor: 'middle' });
    p.note(438, y + 86, `basis: n = ${BASIS}`, { anchor: 'middle' });
    return p.svg({
      id: 'induction-further-start',
      title: 'Pairs of columns that compare 2 to the power n with n squared, for n from 1 to 6',
      desc: `For each n there are two columns side by side, a shaded one for 2 to the power n and a hatched one for n squared. ${VALUES.map(({ n, power, square }) => `For n = ${n} the heights are ${power} and ${square}.`).join(' ')} Under n = ${notTrue.join(', ')} is written: not true. A dashed line stands before n = ${BASIS}. After it an arrow points to the right, with the words: true from here, basis: n = ${BASIS}.`,
    });
  },

  // ---- lesson 4: a power of a bracket against a straight line ----
  'induction-further-curve-and-line': () => {
    const graph = plane({ width: 540, height: 600, left: 66, right: 40, top: 48, bottom: 62, xmin: -4, xmax: 1.5, ymin: -20, ymax: 12, xstep: 1, ystep: 4, tickLabels: false });
    numbersAtEdges(graph, { xstep: 1, ystep: 4 });
    graph.vline(-1, { cls: 'guide-dot' });
    graph.curve(powerOfBracket);
    graph.straight(3, 1, { cls: 'curve-b' });
    graph.point(0, 1);
    graph.text(0.18, -2.9, '(0, 1)', { anchor: 'start' });
    graph.text(-1.2, 2.4, 'y = (1 + x)^3', { anchor: 'end' });
    graph.text(-1.2, -17, 'x = -1', { anchor: 'end' });
    graph.text(-1.2, -10.4, 'y = 1 + 3x', { anchor: 'end' });
    return graph.svg({
      id: 'induction-further-curve-and-line',
      title: 'The curve y equals (1 plus x) cubed and the straight line y equals 1 plus 3x, which touch at (0, 1)',
      desc: 'A graph with x from minus 4 to 1.5 and y from minus 20 to 12. The solid curve y equals (1 plus x) cubed and the dashed straight line y equals 1 plus 3x touch at the dot at (0, 1). A dotted vertical line stands at x equals minus 1. Everywhere to the right of it the curve is on or above the straight line. Far to the left of it, at x equals minus 3, the curve crosses the straight line, and further left it is below.',
    });
  },
};
