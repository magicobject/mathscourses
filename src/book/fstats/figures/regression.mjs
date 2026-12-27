// Figures for the Least squares regression lines topic page (src/pages/courses/further-statistics/regression.html).
// Each figure is drawn from the data printed on the page, and each line from the data's own sums (worked out here,
// not typed), so a picture cannot disagree with the working. No description gives an answer to a question.
import { scatter, scatterWithGuides } from '../figure-lib.mjs';
import { sketch } from '../diagram-lib.mjs';
import { frame, finish } from '../../stats/figure-lib.mjs';

const sum = (values) => values.reduce((total, value) => total + value, 0);
const mean = (values) => sum(values) / values.length;
const S = (xs, ys) => sum(xs.map((x, i) => (x - mean(xs)) * (ys[i] - mean(ys))));
const pairs = (xs, ys) => xs.map((x, i) => [x, ys[i]]);
/** The least squares line of ys on xs as [intercept, gradient]. */
export const lineOf = (xs, ys) => {
  const gradient = S(xs, ys) / S(xs, xs);
  return [mean(ys) - gradient * mean(xs), gradient];
};

// Lesson 1: four points and their least squares line.
export const FOUR_X = [1, 2, 3, 4];
export const FOUR_Y = [3, 4, 8, 9];
// Lesson 4: parcels on six rounds and the minutes each round took.
export const PARCELS = [2, 4, 6, 8, 10, 12];
export const ROUND_MINUTES = [26, 32, 38, 37, 48, 53];
// Lesson 5: the masses of five loaves in grams and their baking times in minutes, and the coding.
export const LOAF_GRAMS = [210, 220, 240, 250, 280];
export const BAKE_MINUTES = [34, 36, 37, 36, 39];
// Lesson 6: six adults' heights and arm spans in centimetres.
export const HEIGHTS = [171, 169, 178, 165, 167, 170];
export const ARM_SPANS = [170, 167, 173, 164, 161, 173];

const round6 = (value) => Math.round(value * 1e6) / 1e6;
// Where the two line names sit on the lesson 6 figure: each nearer its own line (checked in the topic's unit test).
export const LINE_LABELS = [{ at: [161, 163.5], text: 'y on x' }, { at: [175.5, 176.5], text: 'x on y' }];
const [roundA, roundB] = lineOf(PARCELS, ROUND_MINUTES).map(round6);
const residuals = ROUND_MINUTES.map((y, i) => round6(y - (roundA + roundB * PARCELS[i])));

/** Lesson 1: Asha's line, as [intercept, gradient]. */
export const ASHA_LINE = [1, 2];
// Lesson 3: the farmer's five plots, and the two values of x where she thinks of using the line.
export const FERTILISER = [10, 20, 30, 40, 50];
export const YIELD = [3.1, 3.8, 4.2, 5.0, 5.4];
const [INSIDE_X, OUTSIDE_X] = [25, 200];
// Lesson 4: eight points on a gentle arch, for which a straight line is the wrong model.
export const ARCH_X = [1, 2, 3, 4, 5, 6, 7, 8];
export const ARCH_Y = [6, 12, 15, 19, 20, 22, 21, 21];

/** The four points beside each of two lines, with a square drawn on each vertical distance, so that the sum of the
 * squares is an area. One unit across is as long as one unit up, or the squares would not be square. */
function squaresOnDistances({ panels, ...meta }) {
  const unit = 56;
  const s = sketch({ figure: 'squaresOnDistances', height: 580, data: { panels: panels.length }, ...meta });
  panels.forEach(({ name, line: [a, b] }, i) => {
    const left = 60 + i * 350;
    const X = (x) => left + x * unit;
    const Y = (y) => 500 - (y - 2) * unit;
    s.text(left + 2.5 * unit, 28, name, { size: 'normal', tone: 'alt' });
    s.line(X(0), Y(2), X(5), Y(2));
    s.line(X(0), Y(2), X(0), Y(10));
    for (const x of [1, 2, 3, 4]) s.line(X(x), Y(2), X(x), Y(2) + 8, { look: 'tick' }).text(X(x), Y(2) + 32, x);
    for (const y of [2, 4, 6, 8, 10]) s.line(X(0) - 8, Y(y), X(0), Y(y), { look: 'tick' }).text(X(0) - 14, Y(y) + 7, y, { anchor: 'end' });
    let total = 0;
    FOUR_X.forEach((x, j) => {
      const distance = round6(FOUR_Y[j] - (a + b * x));
      if (distance === 0) return;
      total += distance * distance;
      const side = Math.abs(distance) * unit;
      // a point above the line has its square to the left, a point below it to the right, clear of the line both times
      const squareLeft = distance > 0 ? X(x) - side : X(x);
      s.raw(`<rect class="bar-hatch" fill="url(#hatch)" data-panel="${i + 1}" data-distance="${distance}" x="${round6(squareLeft)}" y="${round6(Y(Math.max(FOUR_Y[j], a + b * x)))}" width="${round6(side)}" height="${round6(side)}"/>`);
    });
    const [from, to] = [Math.max(0, (2 - a) / b), Math.min(5, (10 - a) / b)];
    s.line(X(from), Y(a + b * from), X(to), Y(a + b * to), { look: 'line', data: { 'line-a': a, 'line-b': b } });
    FOUR_X.forEach((x, j) => s.marker(X(x), Y(FOUR_Y[j]), 'dot', { data: { x, y: FOUR_Y[j] } }));
    s.text(left + 2.5 * unit, 566, `total area ${round6(total)}`, { size: 'normal' });
  });
  return s.svg();
}

export const FIGURES = {
  // ---- lesson 1: two lines for the same four points ----
  'regression-squares': () => squaresOnDistances({
    panels: [{ name: 'Asha\u2019s line', line: ASHA_LINE }, { name: 'The best line', line: lineOf(FOUR_X, FOUR_Y).map(round6) }],
    id: 'regression-squares',
    title: 'The same four points with two lines, and a square drawn on each vertical distance',
    desc: 'Two graphs side by side, each with points at x = 1, 2, 3 and 4 rising from left to right and a straight line through them. A hatched square sits on the vertical distance from a point to the line. With the first line the points at 1 and 4 are on it, and there are two equal squares, at 2 and 3. With the second line the squares at 2 and 3 are a little smaller, and there is a tiny square at 1 and at 4. The total area is printed under each: 2 for the first line and 1.8 for the second.',
  }),

  'regression-residual-plot': () => scatter({
    points: pairs(PARCELS, residuals),
    x: [0, 14, 2],
    y: [-6, 4, 2],
    xlabel: 'Parcels, x',
    ylabel: 'Residual in minutes',
    id: 'regression-residual-plot',
    title: 'The residual of each of the six delivery rounds, plotted against the number of parcels',
    desc: 'Six points, one for each round. Five of them are close to the zero line, all within 2 minutes of it, with no pattern. The point at 8 parcels is far below the zero line, on its own.',
  }),

  'regression-decoded': () => scatter({
    points: pairs(LOAF_GRAMS, BAKE_MINUTES),
    line: lineOf(LOAF_GRAMS, BAKE_MINUTES).map(round6),
    x: [200, 290, 10],
    y: [30, 42, 2],
    xlabel: 'Mass in grams, x',
    ylabel: 'Baking time in minutes, y',
    id: 'regression-decoded',
    title: 'Five loaves\u2019 masses and baking times, with the regression line drawn in the original units',
    desc: 'Five points with masses from 210 to 280 grams and baking times from 34 to 39 minutes, rising gently from left to right. A dashed straight line runs through the middle of them.',
  }),

  'regression-both-lines': () => scatterWithGuides({
    points: pairs(HEIGHTS, ARM_SPANS),
    line: lineOf(HEIGHTS, ARM_SPANS).map(round6),
    lineOfXOnY: lineOf(ARM_SPANS, HEIGHTS).map(round6),
    meanLines: { x: mean(HEIGHTS), y: mean(ARM_SPANS) },
    meanPoint: true,
    lineLabels: LINE_LABELS,
    x: [160, 180, 5],
    y: [158, 178, 5],
    xlabel: 'Height in cm, x',
    ylabel: 'Arm span in cm, y',
    id: 'regression-both-lines',
    title: 'Six adults\u2019 heights and arm spans, with the two regression lines',
    desc: 'Six points rising from left to right. A dashed line, the line of y on x, and a solid line, the line of x on y, cross at the point marked with a square, where the dashed mean lines meet. The line of x on y is the steeper of the two.',
  }),

  // ---- lesson 3: where the data stop ----
  'regression-beyond-the-data': () => {
    const [a, b] = lineOf(FERTILISER, YIELD).map(round6);
    const at = (x) => a + b * x;
    const p = frame('regressionRange', { xmin: 0, xmax: 220, ymax: 16, xticks: [0, 50, 100, 150, 200], yticks: [4, 8, 12, 16], xlabel: 'Fertiliser in grams per square metre, x', ylabel: 'Yield in kg, y' });
    const [first, last] = [FERTILISER[0], FERTILISER[FERTILISER.length - 1]];
    p.line(0, at(0), first, at(first), { cls: 'curve-b' });
    p.line(last, at(last), 220, at(220), { cls: 'curve-b' });
    p.line(first, at(first), last, at(last), { cls: 'curve' });
    p.raw(`<line class="curve" style="stroke-width:12" data-range="${first},${last}" x1="${p.X(first)}" y1="${p.Y(0)}" x2="${p.X(last)}" y2="${p.Y(0)}"/>`);
    p.text(last, 0, 'the data', { cls: 'small', anchor: 'start', dx: 14, dy: -10 });
    for (const x of [INSIDE_X, OUTSIDE_X]) p.line(x, 0, x, at(x), { cls: 'guide' });
    FERTILISER.forEach((x, i) => p.raw(`<circle class="pt" data-x="${x}" data-y="${YIELD[i]}" cx="${p.X(x)}" cy="${p.Y(YIELD[i])}" r="6"/>`));
    for (const [x, name, dx, dy, anchor] of [[INSIDE_X, 'inside, x = 25', 10, 42, 'start'], [OUTSIDE_X, 'outside, x = 200', -14, -20, 'end']]) {
      p.point(x, at(x), { open: true });
      p.text(x, at(x), name, { cls: 'small', anchor, dx, dy });
    }
    return finish('regressionRange', p, {
      id: 'regression-beyond-the-data',
      title: 'The farmer\u2019s regression line, solid where there are data and dashed where there are none',
      desc: 'Five points for 10 to 50 grams lie close to a rising line, which is solid over that range. A thick stretch of the axis marks the range, at the left of a scale that runs to 220. Outside it the line is dashed. A ring on the solid part is at 25, among the points. A second ring, on the dashed part, is at 200, far to the right of every point.',
    });
  },

  // ---- lesson 4: residuals on the scatter diagram, and a residual plot with a curve in it ----
  'regression-courier': () => scatterWithGuides({
    points: pairs(PARCELS, ROUND_MINUTES),
    line: [roundA, roundB],
    residuals: true,
    lineLabels: [{ at: [9.8, 33], text: '4.6 minutes below' }],
    x: [0, 14, 2],
    y: [20, 60, 10],
    xlabel: 'Parcels, x',
    ylabel: 'Minutes, y',
    id: 'regression-courier',
    title: 'The six delivery rounds with the regression line, and the vertical distance from each point to the line',
    desc: 'Six points rising from left to right, with a dashed straight line. Five of the points are on the line or a little above it. The point for 8 parcels is well below it, and the dotted distance up to the line is labelled 4.6 minutes.',
  }),
  'regression-residual-arch': () => {
    const [a, b] = lineOf(ARCH_X, ARCH_Y);
    return scatter({
      points: pairs(ARCH_X, ARCH_Y.map((y, i) => round6(y - (a + b * ARCH_X[i])))),
      x: [0, 9, 1],
      y: [-6, 4, 2],
      xlabel: 'x',
      ylabel: 'Residual',
      id: 'regression-residual-arch',
      title: 'A residual plot for another data set, whose points make an arch',
      desc: 'Eight points. The residuals start well below zero, rise above zero in the middle and fall below zero again at the right, making an arch and not a random scatter.',
    });
  },
};
