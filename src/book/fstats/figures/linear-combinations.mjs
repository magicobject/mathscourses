// Figures for The Combining random variables topic page (src/pages/courses/further-statistics/linear-combinations.html).
// The bars of lesson 3 are the totals of two fair dice, counted from the 36 equally likely pairs, so the picture cannot
// disagree with the text. The three curves of lesson 5 are drawn from their own normal densities, with the mean and
// variance of X minus Y worked out by the rules of lessons 1 and 2. No description gives a number a question asks for.
import { distributionBars, densityCurve } from '../figure-lib.mjs';
import { sketch } from '../diagram-lib.mjs';

/** Lesson 3: P(T = t) for the total t of two fair dice, found by counting the pairs. */
export const DICE_TOTAL_TABLE = Array.from({ length: 11 }, (_, i) => {
  const total = i + 2;
  let pairs = 0;
  for (let first = 1; first <= 6; first += 1) for (let second = 1; second <= 6; second += 1) if (first + second === total) pairs += 1;
  return [total, pairs / 36];
});

/** Lesson 3: P(2X = d) for double the score of one fair die: each of the six doubles is equally likely. */
export const DOUBLED_DIE_TABLE = Array.from({ length: 6 }, (_, i) => [2 * (i + 1), 1 / 6]);

/** Lesson 5: two independent normal variables, as (mean, variance), and their difference. */
export const MACHINE_X = { mean: 12, variance: 4 };
export const MACHINE_Y = { mean: 8, variance: 2.25 };
export const MACHINE_DIFFERENCE = { mean: MACHINE_X.mean - MACHINE_Y.mean, variance: MACHINE_X.variance + MACHINE_Y.variance };
export const normalDensity = ({ mean, variance }) => (x) => Math.exp(-((x - mean) ** 2) / (2 * variance)) / Math.sqrt(2 * Math.PI * variance);

/** Lesson 2's worked example: standard deviations 6 and 8, so the sum has the hypotenuse, 10. */
export const TRIANGLE_SIDES = { first: 6, second: 8, sum: Math.hypot(6, 8) };
/** Lesson 5's worked example: the gap D between a hole and a bolt, in mm. */
export const BOLT_GAP = { mean: 0.1, variance: 0.0052 };

export const FIGURES = {
  // ---- lesson 3: the total of two dice ----
  'linear-combinations-dice-total': () => distributionBars({
    table: DICE_TOTAL_TABLE,
    xlabel: 'Total of two dice, T',
    ylabel: 'Probability',
    id: 'linear-combinations-dice-total',
    title: 'A bar chart of the total of two fair dice',
    desc: 'Eleven bars, at the totals 2 to 12. The bars rise in equal steps from the shortest at 2 up to the tallest in the middle, then fall in equal steps to the shortest at 12. The chart is a triangle with a flat top of a single bar, and it is symmetrical about the middle bar. A total of 2 or 12 is the least likely.',
  }),

  // ---- lesson 3: double the score of one die, on the same two scales as the total of two dice ----
  'linear-combinations-doubled-die': () => distributionBars({
    table: DOUBLED_DIE_TABLE,
    xlabel: 'Double one die, 2X',
    ylabel: 'Probability',
    id: 'linear-combinations-doubled-die',
    title: 'A bar chart of double the score of one fair die',
    desc: 'Six bars of equal height, at the even numbers from 2 to 12, on the same scales as the chart for the total of two dice. There is no peak in the middle: 2 and 12 are as likely as any other value, so the values are more spread out than the totals.',
  }),

  // ---- lesson 5: X, Y and X minus Y ----
  'linear-combinations-difference': () => densityCurve({
    fn: normalDensity(MACHINE_X),
    second: normalDensity(MACHINE_Y),
    third: normalDensity(MACHINE_DIFFERENCE),
    legend: ['X', 'Y', 'X minus Y'],
    domain: [-4, 18],
    xticks: [-4, 0, 4, 8, 12, 16],
    xlabel: 'Value',
    ylabel: 'Density',
    id: 'linear-combinations-difference',
    title: 'Three normal curves: X, Y and the difference X minus Y',
    desc: 'Three bell-shaped curves on one axis. The curve for X is centred at 12 and the curve for Y is centred at 8, and Y is a little narrower and taller. The curve for X minus Y is centred at 4, well to the left of both, and it is the widest and the lowest of the three: the difference varies more than either variable alone.',
  }),

  // ---- why it works: standard deviations combine like the sides of a right-angled triangle ----
  'linear-combinations-triangle': () => {
    const { first, second, sum } = TRIANGLE_SIDES;
    const unit = 22;
    const [cornerX, cornerY] = [280, 318];
    const [topY, rightX] = [cornerY - first * unit, cornerX + second * unit];
    const s = sketch({
      figure: 'spreadTriangle',
      height: cornerY + second * unit + 12,
      data: { first, second, sum },
      id: 'linear-combinations-triangle',
      title: 'A right-angled triangle with the two standard deviations on its shorter sides and a square drawn on each side',
      desc: 'A right-angled triangle with shorter sides 6 and 8 and longest side 10. The square on the side 6 is labelled Var(X) = 36. The square on the side 8 is labelled Var(Y) = 64. The square on the longest side is labelled Var(X + Y) = 100, the other two squares added together.',
    });
    // The square on the longest side is turned: its corners are the ends of that side, moved out at right angles to it.
    const [outX, outY] = [first * unit, -second * unit];
    s.box(cornerX - first * unit, topY, first * unit, first * unit, ['Var(X)', `= ${first ** 2}`], { size: 'small' });
    s.box(cornerX, cornerY, second * unit, second * unit, ['Var(Y)', `= ${second ** 2}`], { size: 'small' });
    s.raw(`<polygon class="axis" fill="none" points="${cornerX},${topY} ${cornerX + outX},${topY + outY} ${rightX + outX},${cornerY + outY} ${rightX},${cornerY}"/>`);
    s.raw(`<polygon class="curve" fill="none" points="${cornerX},${cornerY} ${cornerX},${topY} ${rightX},${cornerY}"/>`);
    s.raw(`<polyline class="tick" fill="none" points="${cornerX},${cornerY - 16} ${cornerX + 16},${cornerY - 16} ${cornerX + 16},${cornerY}"/>`);
    s.text(cornerX + 18, cornerY - 56, String(first)).text(cornerX + 86, cornerY - 10, String(second)).text(cornerX + 72, cornerY - 46, String(sum));
    s.text((cornerX + rightX + outX) / 2, (cornerY + topY + outY) / 2 - 6, 'Var(X + Y)').text((cornerX + rightX + outX) / 2, (cornerY + topY + outY) / 2 + 22, `= ${sum ** 2}`);
    return s.svg();
  },

  // ---- lesson 5: the bolt fits when the difference is above 0 ----
  'linear-combinations-bolt': () => densityCurve({
    fn: normalDensity(BOLT_GAP),
    domain: [-0.2, 0.4],
    shade: [{ from: 0, to: 0.4 }],
    marks: [{ x: 0, label: 'D = 0' }],
    xticks: [-0.2, -0.1, 0, 0.1, 0.2, 0.3, 0.4],
    callouts: [{ x: 0.26, y: 5, text: 'the bolt fits', to: [0.14, 2.6], anchor: 'start' }],
    xlabel: 'Hole less bolt, D mm',
    ylabel: 'Density',
    id: 'linear-combinations-bolt',
    title: 'The normal curve of D, the width of the hole less the width of the bolt, hatched above 0',
    desc: 'A normal curve centred at 0.1. A dashed line marks D = 0, a little to the left of the centre. All the area to the right of 0 is hatched and labelled the bolt fits. Only a small tail to the left of 0 is not hatched.',
  }),
};
