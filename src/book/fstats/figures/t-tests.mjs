// Figures for The t-distribution: small samples topic page (src/pages/courses/further-statistics/t-tests.html).
// Lesson 1: the standard normal curve against the t-distribution with 2 and with 8 degrees of freedom, in three line
// styles, so the heavier tails of a small sample show. Lesson 2: the t-distribution with 9 degrees of freedom with its
// upper 5% tail hatched. The densities and the marked value come from the engine (scripts/fstats-distributions.mjs), so
// the picture cannot disagree with the table. No description gives the answer to a question.
import { densityCurve } from '../figure-lib.mjs';
import { sketch } from '../diagram-lib.mjs';
import { logGamma, tUpper } from '../../../../scripts/fstats-distributions.mjs';

/** The degrees of freedom of the two t curves of lesson 1, and of the hatched curve of lesson 2. */
export const FEW_DEGREES = 2;
export const MORE_DEGREES = 8;
export const TAIL_DEGREES = 9;
/** The value with 5% above it for 9 degrees of freedom: the hatched tail of lesson 2. */
export const TAIL_CRITICAL_VALUE = tUpper(0.05, TAIL_DEGREES);

/** The density of the t-distribution with nu degrees of freedom. */
export function tDensity(x, nu) {
  const constant = Math.exp(logGamma((nu + 1) / 2) - logGamma(nu / 2)) / Math.sqrt(nu * Math.PI);
  return constant * (1 + (x * x) / nu) ** (-(nu + 1) / 2);
}

const standardNormalDensity = (x) => Math.exp(-(x * x) / 2) / Math.sqrt(2 * Math.PI);

/** Lesson 2's worked example: 7 degrees of freedom with 2.5% in each tail, against the normal value. */
export const CHEMIST_DEGREES = 7;
export const CHEMIST_CRITICAL_VALUE = tUpper(0.025, CHEMIST_DEGREES);
export const NORMAL_CRITICAL_VALUE = 1.96;
/** Lesson 4's worked example: the ten cress seeds, 9 degrees of freedom. */
export const CRESS_STATISTIC = (28.9 - 30) / (1.6 / Math.sqrt(10));

export const FIGURES = {
  't-tests-curves': () => densityCurve({
    fn: standardNormalDensity,
    second: (x) => tDensity(x, MORE_DEGREES),
    third: (x) => tDensity(x, FEW_DEGREES),
    legend: ['Normal N(0, 1)', `t, ${MORE_DEGREES} degrees of freedom`, `t, ${FEW_DEGREES} degrees of freedom`],
    domain: [-4, 4],
    ymax: 0.56, // room for the legend above the curves
    xticks: [-4, -2, 0, 2, 4],
    xlabel: 'Value of the variable',
    id: 't-tests-curves',
    title: 'The standard normal curve against two t-distributions, with 8 and with 2 degrees of freedom',
    desc: 'Three symmetrical bell-shaped curves centred on zero. The solid normal curve has the highest peak and the thinnest tails. The dashed curve, with 8 degrees of freedom, is a little lower in the middle and a little higher in the tails. The dotted curve, with 2 degrees of freedom, has the lowest peak and the heaviest tails. With fewer degrees of freedom, values far from zero are more likely.',
  }),
  't-tests-upper-tail': () => densityCurve({
    fn: (x) => tDensity(x, TAIL_DEGREES),
    domain: [-4, 4],
    shade: [{ from: TAIL_CRITICAL_VALUE, to: 4 }],
    marks: [{ x: TAIL_CRITICAL_VALUE, label: 'critical value', height: 0.7 }],
    xticks: [-4, -2, 0, 2, 4],
    xlabel: 'Value of t',
    id: 't-tests-upper-tail',
    title: 'The t-distribution with 9 degrees of freedom, with its upper tail hatched',
    desc: 'A symmetrical bell-shaped curve centred on zero. A marked value on the right cuts off a small hatched area in the upper tail. The hatched area is 5% of the whole area, the critical region of a one-tailed test at the 5% level.',
  }),

  // ---- lesson 2: the t critical values are further out than the normal ones ----
  't-tests-further-out': () => densityCurve({
    fn: (x) => tDensity(x, CHEMIST_DEGREES),
    domain: [-4, 4],
    shade: [{ from: -4, to: -CHEMIST_CRITICAL_VALUE }, { from: CHEMIST_CRITICAL_VALUE, to: 4 }],
    marks: [{ x: -CHEMIST_CRITICAL_VALUE, label: `\u2212${CHEMIST_CRITICAL_VALUE.toFixed(3)}` }, { x: CHEMIST_CRITICAL_VALUE, label: CHEMIST_CRITICAL_VALUE.toFixed(3) }],
    axisBands: [{ axis: 'x', from: -NORMAL_CRITICAL_VALUE, to: NORMAL_CRITICAL_VALUE, label: 'normal: \u22121.96 to 1.96' }],
    xticks: [-4, -2, 0, 2, 4],
    xlabel: 'Value of t, 7 degrees of freedom',
    id: 't-tests-further-out',
    title: 'The t-distribution with 7 degrees of freedom, with 2.5% hatched in each tail, and the normal values inside',
    desc: 'A bell-shaped curve centred at 0. Dashed lines mark minus 2.365 and 2.365, and the tail beyond each is hatched. A thick band along the axis runs only from minus 1.96 to 1.96, the normal values, so each dashed line stands a little further out than the end of the band.',
  }),

  // ---- lesson 4: the lower-tailed test of the cress seeds ----
  't-tests-lower-tail': () => densityCurve({
    fn: (x) => tDensity(x, TAIL_DEGREES),
    domain: [-4, 4],
    shade: [{ from: -4, to: -TAIL_CRITICAL_VALUE }],
    marks: [{ x: -TAIL_CRITICAL_VALUE, label: `\u2212${TAIL_CRITICAL_VALUE.toFixed(3)}` }],
    points: [CRESS_STATISTIC],
    xticks: [-4, -2, 0, 2, 4],
    callouts: [{ x: -3.05, y: 0.18, text: `t = \u2212${Math.abs(CRESS_STATISTIC).toFixed(3)}`, to: [CRESS_STATISTIC, 0.055] }],
    xlabel: 'Value of t, 9 degrees of freedom',
    id: 't-tests-lower-tail',
    title: 'The t-distribution with 9 degrees of freedom, with its lower tail hatched and the test statistic inside it',
    desc: 'A bell-shaped curve centred at 0. A dashed line marks the critical value, minus 1.833, and the area to the left of it is hatched. A dot for the test statistic, minus 2.174, lies inside the hatched tail.',
  }),

  // ---- lesson 5: which method? ----
  't-tests-which-method': () => {
    const s = sketch({
      figure: 'decisionTree',
      height: 476,
      id: 't-tests-which-method',
      title: 'A decision tree for choosing z, t or neither',
      desc: 'Start at the question: is the population normal? If yes, ask: is sigma known? If yes, use z. If no, use t. If the population is not known to be normal, ask: is the sample large? If yes, use z, which is approximate. If no, use neither.',
    });
    s.box(10, 4, 236, 88, ['Normal', 'population?'], { size: 'small' });
    s.box(322, 16, 176, 64, 'Is \u03c3 known?', { size: 'small' });
    s.box(574, 16, 136, 64, 'use z', { look: 'strong' });
    s.box(342, 156, 136, 64, 'use t', { look: 'strong' });
    s.box(10, 260, 236, 64, 'Large sample?', { size: 'small' });
    s.box(322, 248, 220, 88, ['use z', '(approximate)'], { look: 'strong' });
    s.box(48, 400, 160, 64, 'neither', { look: 'strong' });
    const branches = [
      [246, 48, 322, 48, 'yes'], [498, 48, 574, 48, 'yes'], [246, 292, 322, 292, 'yes'],
      [410, 80, 410, 156, 'no'], [128, 92, 128, 260, 'no'], [128, 324, 128, 400, 'no'],
    ];
    for (const [x1, y1, x2, y2, answer] of branches) {
      s.arrow(x1, y1, x2, y2, { data: { answer } });
      if (answer === 'yes') s.text((x1 + x2) / 2 - 4, y1 - 12, answer); else s.text(x1 + 24, (y1 + y2) / 2 + 6, answer);
    }
    return s.svg();
  },
};
