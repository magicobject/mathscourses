// Glossary pictures for the hypothesis-testing terms of Further Statistics (critical regions, errors, power, the test
// distributions, tables, ranks and the non-parametric tests). { '<term id>': '<svg ...>' }.
// The Poisson bars, the normal, chi-squared, t and F curves and every critical value come from the same library that
// prints the statistical tables (scripts/fstats-distributions.mjs), so a hatched tail really has the area it claims.
// Letters (c, z, alpha, beta) mark values on the axes; the aria-labels never state a value a question could ask for.
import { canvas, compose, SYM } from './draw.mjs';
import { poissonPmf, normalPdf, normalCdf, chiSquaredPdf, chiSquaredUpper, tPdf, fPdf, fUpper } from './maths.mjs';

const { alpha, beta, minus, times, divide } = SYM;
const range = (from, to) => Array.from({ length: to - from + 1 }, (_, i) => from + i);
const tickList = (values) => values.map((v) => [v, String(v)]);

// ---------- a critical region on Poisson bars: Po(6), X at least 11 ----------
const POISSON_MEAN = 6;
const FIRST_IN_REGION = 11;
const LAST_BAR = 16;
function poissonRegion({ id, ariaLabel, decorate }) {
  const c = canvas({ id, height: 226, x: [-0.7, LAST_BAR + 0.7], y: [0, 0.2], pad: { left: 14, bottom: 52, top: 62 } });
  for (const x of range(0, LAST_BAR)) c.bar(x, poissonPmf(x, POISSON_MEAN), { halfWidth: 0.4, kind: x >= FIRST_IN_REGION ? 'a' : '' });
  c.axisX({ ticks: tickList(range(0, LAST_BAR).filter((x) => x % 2 === 0)), name: 'value of the test statistic', nameGap: 42 });
  decorate(c);
  return c.done(ariaLabel);
}

const criticalRegion = poissonRegion({
  id: 'tf-critical-region',
  ariaLabel: 'Bars for the distribution of a test statistic when the null hypothesis is true. The bars in the far right-hand tail are hatched and labelled as the critical region: values there lead to rejecting the null hypothesis.',
  decorate: (c) => {
    c.arrow(FIRST_IN_REGION - 0.4, 0.075, LAST_BAR + 0.4, 0.075, { both: true, cls: 'line-red' });
    c.text((FIRST_IN_REGION + LAST_BAR) / 2, 0.075, 'critical region', { cls: 'hi', dy: -12 });
    c.pixelText(160, 16, 'results that lead to rejecting H_0', { cls: 'nv' });
    c.pixelText(160, 42, 'are very unlikely if H_0 is true', { cls: 'nv' });
  },
});

const criticalValue = poissonRegion({
  id: 'tf-critical-value',
  ariaLabel: 'Bars for the distribution of a test statistic with the far right-hand bars hatched as the critical region. An arrow points at the first hatched bar, the one at the edge of the region, and labels it the critical value.',
  decorate: (c) => {
    c.arrow(14.2, 0.105, FIRST_IN_REGION + 0.1, 0.034, { cls: 'line-red' });
    c.text(LAST_BAR + 0.6, 0.145, 'critical value:', { cls: 'hi', anchor: 'end', dy: -4 });
    c.text(LAST_BAR + 0.6, 0.145, 'first value inside', { cls: 'hi', anchor: 'end', dy: 14 });
    c.seg(FIRST_IN_REGION - 0.5, 0, FIRST_IN_REGION - 0.5, 0.05, 'guide');
    c.pixelText(160, 16, 'the edge of the critical region', { cls: 'nv' });
  },
});

const actualSignificanceLevel = poissonRegion({
  id: 'tf-actual-significance-level',
  ariaLabel: 'Bars for a discrete test statistic with the right-hand tail bars hatched. A bracket over the hatched bars says that their probabilities added together give the actual significance level, which is usually a little below the level asked for.',
  decorate: (c) => {
    c.seg(FIRST_IN_REGION - 0.45, 0.04, LAST_BAR + 0.45, 0.04, 'line-red');
    c.text((FIRST_IN_REGION + LAST_BAR) / 2, 0.04, 'add these bars', { cls: 'hi', dy: -10 });
    c.pixelText(160, 16, 'actual significance level =', { cls: 'nv' });
    c.pixelText(160, 37, 'total probability of the hatched bars', { cls: 'nv' });
  },
});

// ---------- a p-value, on a normal curve ----------
const pValue = (() => {
  const observed = 1.7;
  const c = canvas({ id: 'tf-p-value', height: 232, x: [-3.4, 3.4], y: [0, 0.46], pad: { left: 14, bottom: 62, top: 56 } });
  c.fill((x) => normalPdf(x), observed, 3.4);
  c.path((x) => normalPdf(x));
  c.axisX({ ticks: [[0, 'H_0 value'], [observed, 'observed']], name: 'test statistic', nameGap: 50 });
  c.seg(observed, 0, observed, normalPdf(observed), 'guide');
  c.arrow(2.8, 0.19, 2.05, 0.05, { cls: 'line-red' });
  c.text(3.3, 0.32, 'p-value:', { cls: 'hi', anchor: 'end' });
  c.text(3.3, 0.245, 'this area', { cls: 'hi', anchor: 'end' });
  c.pixelText(160, 16, 'if H_0 is true, how likely is a result', { cls: 'nv' });
  c.pixelText(160, 42, 'at least this extreme?', { cls: 'nv' });
  return c.done('A bell-shaped curve for the test statistic when the null hypothesis is true, with a dashed line at the observed value and the area under the curve beyond it hatched. An arrow labels that hatched tail area as the p-value.');
})();

// ---------- the errors and power: two normal curves, H0 solid and H1 dashed ----------
const CRITICAL_Z = 1.6449;
const ALTERNATIVE_MEAN = 3;
function twoCurves({ id, ariaLabel, decorate }) {
  const c = canvas({ id, height: 232, x: [-3, 6.2], y: [0, 0.45], pad: { left: 14, bottom: 58, top: 62 } });
  decorate.before(c);
  c.path((x) => normalPdf(x, 0, 1));
  c.path((x) => normalPdf(x, ALTERNATIVE_MEAN, 1), { cls: 'curve-b' });
  c.axisX({ ticks: [[CRITICAL_Z, 'critical value']], nameGap: 44 });
  c.seg(CRITICAL_Z, 0, CRITICAL_Z, 0.44, 'guide');
  c.text(0, 0.42, 'H_0 true', { cls: 'nv', dy: -5 });
  c.text(ALTERNATIVE_MEAN, 0.42, 'H_1 true', { cls: 'nv', dy: -5 });
  decorate.after(c);
  return c.done(ariaLabel);
}
const typeIError = twoCurves({
  id: 'tf-type-i-error',
  ariaLabel: 'Two bell-shaped curves, one centred where the null hypothesis says (solid) and one centred further right where the alternative says (dashed), with a dashed vertical line at the critical value. The small tail of the null curve to the right of the line is hatched and labelled with the Greek letter alpha: rejecting although the null hypothesis is true.',
  decorate: {
    before: (c) => c.fill((x) => normalPdf(x, 0, 1), CRITICAL_Z, 4),
    after: (c) => {
      c.arrow(2.9, 0.105, 2.0, 0.015, { cls: 'line-red' });
      c.text(2.9, 0.13, alpha, { cls: 'hi big halo' });
      c.pixelText(160, 16, 'Type I error: reject H_0', { cls: 'hi' });
      c.pixelText(160, 42, 'although H_0 is true', { cls: 'hi' });
    },
  },
});
const typeIIError = twoCurves({
  id: 'tf-type-ii-error',
  ariaLabel: 'Two bell-shaped curves, a solid one for the null hypothesis and a dashed one centred further right for the alternative, with a dashed vertical line at the critical value. The part of the alternative curve to the left of the line is hatched the other way and labelled with the Greek letter beta: failing to reject although the null hypothesis is false.',
  decorate: {
    before: (c) => c.fill((x) => normalPdf(x, ALTERNATIVE_MEAN, 1), -2, CRITICAL_Z, { kind: 'b' }),
    after: (c) => {
      c.text(1.05, 0.03, beta, { cls: 'hi big halo' });
      c.pixelText(160, 16, 'Type II error: do not reject H_0', { cls: 'hi' });
      c.pixelText(160, 42, 'although H_0 is false', { cls: 'hi' });
    },
  },
});
const powerOfATest = twoCurves({
  id: 'tf-power-of-a-test',
  ariaLabel: 'Two bell-shaped curves, a solid one for the null hypothesis and a dashed one centred further right for the alternative, with a dashed vertical line at the critical value. The large part of the alternative curve to the right of the line is hatched and labelled as the power: correctly rejecting the null hypothesis when it is false.',
  decorate: {
    before: (c) => c.fill((x) => normalPdf(x, ALTERNATIVE_MEAN, 1), CRITICAL_Z, 6.2),
    after: (c) => {
      c.text(3.0, 0.09, 'power', { cls: 'hi big halo' });
      c.pixelText(160, 16, 'power: reject H_0', { cls: 'hi' });
      c.pixelText(160, 42, 'when H_0 is false', { cls: 'hi' });
    },
  },
});

// ---------- the power function ----------
const POWER_SPREAD = 0.75;
const powerAt = (shift) => 1 - normalCdf(CRITICAL_Z - shift / POWER_SPREAD);
function powerCurve({ id, ariaLabel, decorate, top = 68 }) {
  const c = canvas({ id, height: 248, x: [-1.2, 3.6], y: [0, 1.1], pad: { left: 40, bottom: 58, top } });
  c.path(powerAt, { from: -1.2, to: 3.6 });
  c.axisX({ ticks: [[0, 'H_0 value']], name: 'true value of the parameter', nameGap: 44 });
  c.axisY({ name: 'P(reject H_0)', ticks: [[0, '0'], [1, '1']] });
  decorate(c);
  return c.done(ariaLabel);
}
const powerFunction = powerCurve({
  id: 'tf-power-function',
  ariaLabel: 'A graph with the true value of the parameter along the horizontal axis and the probability of rejecting the null hypothesis up the vertical axis. The curve starts near zero on the left, passes a low point at the null hypothesis value and climbs steadily towards certainty. A dot at a chosen true value has dashed lines to both axes.',
  decorate: (c) => {
    const at = 1.7;
    c.seg(0, 0, 0, powerAt(0), 'guide');
    c.seg(at, 0, at, powerAt(at), 'guide');
    c.seg(-1.2, powerAt(at), at, powerAt(at), 'guide');
    c.dot(at, powerAt(at));
    c.text(at + 0.1, 0.42, 'power at that', { cls: 'hi', anchor: 'start' });
    c.text(at + 0.1, 0.42, 'true value', { cls: 'hi', anchor: 'start', dy: 20 });
    c.pixelText(160, 16, 'the power of the test for every', { cls: 'nv' });
    c.pixelText(160, 37, 'possible true value', { cls: 'nv' });
  },
});
const sizeOfATest = powerCurve({
  id: 'tf-size-of-a-test',
  ariaLabel: 'The power function graph: the probability of rejecting the null hypothesis against the true value of the parameter. A dot on the curve exactly at the null hypothesis value, where the curve is low, has a dashed line across to the vertical axis and is labelled as the size of the test.',
  decorate: (c) => {
    c.seg(0, 0, 0, powerAt(0), 'guide');
    c.seg(-1.2, powerAt(0), 0, powerAt(0), 'guide');
    c.dot(0, powerAt(0));
    c.arrow(1.4, 0.17, 0.2, 0.07, { cls: 'line-red' });
    c.text(1.55, 0.40, 'size = P(reject H_0)', { cls: 'hi', anchor: 'start' });
    c.text(1.55, 0.40, 'when H_0 is true', { cls: 'hi', anchor: 'start', dy: 26 });
    c.pixelText(160, 16, 'size: the curve at the', { cls: 'nv' });
    c.pixelText(160, 37, 'value in the null hypothesis', { cls: 'nv' });
  },
});

// ---------- the chi-squared statistic and the other test distributions ----------
const chiSquaredStatistic = (() => {
  const nu = 4;
  const critical = chiSquaredUpper(0.05, nu);
  const c = canvas({ id: 'tf-chi-squared-statistic', height: 226, x: [-0.5, 15], y: [0, 0.2], pad: { left: 14, bottom: 52, top: 58 } });
  c.fill((x) => chiSquaredPdf(x, nu), critical, 15);
  c.path((x) => chiSquaredPdf(x, nu), { from: 0.001, to: 15 });
  c.axisX({ ticks: [[0, '0'], [critical, 'critical value']], name: 'X^2 (never negative)', nameGap: 42 });
  c.seg(critical, 0, critical, chiSquaredPdf(critical, nu), 'guide');
  c.text(11.8, 0.165, 'big X^2:', { cls: 'hi', anchor: 'middle' });
  c.text(11.8, 0.125, 'reject H_0', { cls: 'hi', anchor: 'middle' });
  c.arrow(13.4, 0.065, 12.3, 0.008, { cls: 'line-red' });
  c.text(13.4, 0.065, '5%', { cls: 'hi', dy: -6 });
  c.pixelText(160, 21, 'X^2 measures how far the data are', { cls: 'nv' });
  c.pixelText(160, 42, 'from what H_0 predicts', { cls: 'nv' });
  return c.done('A curve for the chi-squared statistic that starts at zero, rises to a peak close to the left and then tails off to the right; it is skewed and never goes below zero. Its right-hand tail beyond a marked critical value is hatched as the rejection region.');
})();

const tDistribution = (() => {
  const nu = 3;
  const c = canvas({ id: 'tf-t-distribution', height: 224, x: [-5, 5], y: [0, 0.45], pad: { left: 14, bottom: 52, top: 56 } });
  c.path((x) => normalPdf(x), { cls: 'curve-b' });
  c.path((x) => tPdf(x, nu));
  c.axisX({ ticks: [[0, '0']], name: 't', nameGap: 40 });
  c.legend([{ cls: 'curve', text: 't: small sample, fatter tails' }, { cls: 'curve-b', text: 'normal curve for comparison' }], 16, 16);
  c.arrow(-3.5, 0.17, -3.2, 0.03, { cls: 'line-red' });
  c.text(-3.5, 0.17, 'fatter tail', { cls: 'hi small', dy: -8 });
  return c.done('A solid bell-shaped t curve with a dashed normal curve behind it. The t curve is a little lower at the centre and higher in both tails, so extreme values are more likely, and an arrow points to its heavier tail.');
})();

const fDistribution = (() => {
  const [d1, d2] = [5, 12];
  const critical = fUpper(0.05, d1, d2);
  const c = canvas({ id: 'tf-f-distribution', height: 224, x: [-0.3, 6], y: [0, 0.82], pad: { left: 14, bottom: 52, top: 58 } });
  c.fill((x) => fPdf(x, d1, d2), critical, 6);
  c.path((x) => fPdf(x, d1, d2), { from: 0.001, to: 6 });
  c.axisX({ ticks: [[0, '0'], [critical, 'critical value']], name: 'F (never negative)', nameGap: 42 });
  c.seg(critical, 0, critical, fPdf(critical, d1, d2), 'guide');
  c.text(3.9, 0.34, 'F large:', { cls: 'hi' });
  c.text(3.9, 0.20, 'reject H_0', { cls: 'hi' });
  c.arrow(5.4, 0.1, 4.5, 0.012, { cls: 'line-red' });
  c.text(5.4, 0.1, '5%', { cls: 'hi', dy: -6 });
  c.pixelText(160, 16, 'the ratio of two variance estimates:', { cls: 'nv' });
  c.pixelText(160, 37, 'close to 1 if the variances are equal', { cls: 'nv' });
  return c.done('A curve for the F distribution that starts at zero, rises to a peak near the left and tails off slowly to the right, never going below zero. Its right-hand tail beyond a marked critical value is hatched as the rejection region.');
})();

// ---------- tables ----------
/** A grid of cells at pixel positions; returns the helper used by the table pictures. */
function tableCells(c, { left, top, cellWidth, cellHeight }) {
  const at = (column, row) => [left + column * cellWidth, top + row * cellHeight];
  const cell = (column, row, text, { look = 'tf-box', cls = '' } = {}) => {
    const [x, y] = at(column, row);
    c.raw(`<rect class="${look}" x="${x}" y="${y}" width="${cellWidth}" height="${cellHeight}"/>`);
    if (text !== '') c.pixelText(x + cellWidth / 2, y + cellHeight / 2 + 5, text, { cls });
  };
  return { at, cell };
}

const contingencyTable = (() => {
  const counts = [[18, 24, 8], [12, 16, 22]];
  const rowTotals = counts.map((row) => row.reduce((a, b) => a + b, 0));
  const columnTotals = counts[0].map((_, j) => counts[0][j] + counts[1][j]);
  const grandTotal = rowTotals[0] + rowTotals[1];
  const c = canvas({ id: 'tf-contingency-table', height: 228, x: [0, 320], y: [0, 228], pad: { left: 0, right: 0, top: 0, bottom: 0 } });
  const { cell } = tableCells(c, { left: 20, top: 54, cellWidth: 56, cellHeight: 34 });
  c.pixelText(160, 16, 'each person counted once,', { cls: 'nv' });
  c.pixelText(160, 37, 'sorted two ways at once', { cls: 'nv' });
  ['walk', 'bus', 'car', 'total'].forEach((name, j) => cell(j + 1, 0, name, { look: 'tf-wash', cls: 'small nv' }));
  ['Year 7', 'Year 11', 'total'].forEach((name, i) => cell(0, i + 1, name, { look: 'tf-wash', cls: 'small nv' }));
  counts.forEach((row, i) => row.forEach((count, j) => cell(j + 1, i + 1, String(count), { look: 'tf-box-hi', cls: 'big' })));
  rowTotals.forEach((total, i) => cell(4, i + 1, String(total), { cls: 'big' }));
  columnTotals.forEach((total, j) => cell(j + 1, 3, String(total), { cls: 'big' }));
  cell(4, 3, String(grandTotal), { cls: 'big' });
  cell(0, 0, '', { look: 'tf-box' });
  c.pixelText(160, 212, 'each shaded cell holds one count', { cls: 'small' });
  return c.done('A table of counts with two rows for year groups and three columns for ways of travelling to school, plus a total for every row and column and a grand total. The six cells of counts are shaded.');
})();

const degreesOfFreedom = (() => {
  const dataRows = 3;
  const dataColumns = 4;
  const freeRows = dataRows - 1;
  const freeColumns = dataColumns - 1;
  const c = canvas({ id: 'tf-degrees-of-freedom', height: 244, x: [0, 320], y: [0, 244], pad: { left: 0, right: 0, top: 0, bottom: 0 } });
  const { cell } = tableCells(c, { left: 40, top: 54, cellWidth: 48, cellHeight: 32 });
  c.pixelText(160, 16, 'the totals are fixed, so only', { cls: 'nv' });
  c.pixelText(160, 37, 'the shaded cells can be chosen freely', { cls: 'nv' });
  for (let row = 0; row <= dataRows; row += 1) {
    for (let column = 0; column <= dataColumns; column += 1) {
      const isTotal = row === dataRows || column === dataColumns;
      const isFree = row < freeRows && column < freeColumns;
      if (isFree) cell(column, row, 'free', { look: 'tf-box-hi', cls: 'small nv' });
      else cell(column, row, isTotal ? 'total' : 'fixed', { look: 'tf-box', cls: 'small' });
    }
  }
  c.pixelText(160, 206, `(rows ${minus} 1) ${times} (columns ${minus} 1) cells are free`, { cls: 'hi' });
  c.pixelText(160, 228, 'the rest follow from the totals', { cls: 'small' });
  return c.done('A table with three rows and four columns of cells plus a row and a column of totals. Only the block of cells in the top left, one row and one column short of the full table, is shaded and marked free; the last row, the last column and the totals are marked fixed, because they follow from the totals once the free cells are chosen.');
})();

const expectedFrequency = (() => {
  const c = canvas({ id: 'tf-expected-frequency', height: 246, x: [0, 320], y: [0, 246], pad: { left: 0, right: 0, top: 0, bottom: 0 } });
  const { cell } = tableCells(c, { left: 20, top: 40, cellWidth: 56, cellHeight: 32 });
  const headers = ['', 'col 1', 'col 2', 'col 3', 'total'];
  headers.forEach((name, j) => cell(j, 0, name, { look: 'tf-wash', cls: 'small nv' }));
  ['row 1', 'row 2', 'total'].forEach((name, i) => cell(0, i + 1, name, { look: 'tf-wash', cls: 'small nv' }));
  for (let row = 1; row <= 2; row += 1) for (let column = 1; column <= 3; column += 1) cell(column, row, '', {});
  cell(2, 1, 'E', { look: 'tf-box-red', cls: 'big hi' });
  cell(4, 1, 'R', { look: 'tf-box-hi', cls: 'big' });
  cell(4, 2, '', { look: 'tf-box' });
  cell(2, 3, 'C', { look: 'tf-box-hi', cls: 'big' });
  cell(1, 3, '', {});
  cell(3, 3, '', {});
  cell(4, 3, 'N', { look: 'tf-box-hi', cls: 'big' });
  c.pixelText(160, 16, 'the expected count in one cell', { cls: 'nv' });
  c.pixelText(160, 198, `E = R ${times} C ${divide} N`, { cls: 'hi big' });
  c.pixelText(160, 220, 'R: its row total     C: its column total', { cls: 'small' });
  c.pixelText(160, 238, 'N: the grand total of all the counts', { cls: 'small' });
  return c.done('A table with three columns and two rows plus a row of column totals and a column of row totals. One cell is outlined in red and marked E; the total at the end of its row, the total at the foot of its column and the grand total are shaded and lettered, with the formula for E written beneath.');
})();

const association = (() => {
  const c = canvas({ id: 'tf-association', height: 262, x: [0, 320], y: [0, 262], pad: { left: 0, right: 0, top: 0, bottom: 0 } });
  const barLeft = 70;
  const barWidth = 236;
  const block = (title, top, shares) => {
    c.pixelText(188, top, title, { cls: 'nv' });
    shares.forEach(([name, share], i) => {
      const y = top + 14 + i * 38;
      c.pixelText(barLeft - 8, y + 24, name, { cls: 'small', anchor: 'end' });
      c.rectRegion(barLeft, y, barWidth * share, 30, 'a');
      c.raw(`<rect class="tf-bar" x="${barLeft + barWidth * share}" y="${y}" width="${barWidth * (1 - share)}" height="30"/>`);
    });
  };
  block('no association: same split', 18, [['Group A', 0.4], ['Group B', 0.4]]);
  block('association: split depends on group', 150, [['Group A', 0.2], ['Group B', 0.65]]);
  c.pixelText(188, 122, 'hatched = one answer, plain = the other', { cls: 'small' });
  return c.done('Two pairs of horizontal bars, each bar split into a hatched part and a plain part. In the upper pair both bars are split in the same proportions, which is no association; in the lower pair the two bars are split differently, which is an association.');
})();

const goodnessOfFit = (() => {
  const total = 50;
  const observed = [9, 18, 11, 7, 3, 2];
  const expected = [...range(0, 4).map((x) => total * poissonPmf(x, 1.6)), 0];
  expected[5] = total - expected.slice(0, 5).reduce((a, b) => a + b, 0);
  const c = canvas({ id: 'tf-goodness-of-fit', height: 232, x: [-0.6, 5.6], y: [0, 20], pad: { left: 14, bottom: 52, top: 58 } });
  observed.forEach((count, x) => c.bar(x, count, { halfWidth: 0.34 }));
  expected.forEach((count, x) => c.seg(x - 0.46, count, x + 0.46, count, 'line-red'));
  c.axisX({ ticks: [...tickList(range(0, 4)), [5, '5+']], name: 'class', nameGap: 42 });
  c.legend([{ cls: 'line', text: 'bars: observed counts' }, { cls: 'line-red', text: 'red lines: expected if the model fits' }], 14, 16);
  return c.done('Bars of observed counts for six classes with a short red line across each bar at the count the model expects. Where the red lines sit close to the tops of the bars the model fits well.');
})();

// ---------- non-parametric tests and ranks ----------
const signTest = (() => {
  const median = 6;
  const values = [3.4, 4.1, 4.8, 5.3, 6.6, 7.2, 7.9, 8.8];
  const c = canvas({ id: 'tf-sign-test', height: 190, x: [2.5, 9.7], y: [0, 1], pad: { left: 14, right: 14, top: 50, bottom: 40 } });
  c.seg(2.5, 0.35, 9.7, 0.35, 'axis');
  c.seg(median, 0.2, median, 0.85, 'guide');
  c.text(median, 0.85, 'median in H_0', { cls: 'hi', dy: -8 });
  values.forEach((value) => {
    c.dot(value, 0.35);
    c.text(value, 0.35, value > median ? '+' : minus, { cls: 'big nv', dy: -14 });
  });
  c.pixelText(160, 160, `+ above the median,  ${minus} below it`, { cls: 'nv' });
  c.pixelText(160, 16, 'the test only counts the signs', { cls: 'nv' });
  return c.done('Eight dots on a number line, each with a plus or a minus sign above it according to whether it lies to the right or the left of a dashed vertical line marking the median in the null hypothesis. Only the signs are used by the test.');
})();

const wilcoxonSignedRank = (() => {
  const differences = [0.4, -0.6, 0.9, -1.3, 1.7, -2.1, 2.8];
  const c = canvas({ id: 'tf-wilcoxon-signed-rank-test', height: 262, x: [-3.4, 3.4], y: [0, 8], pad: { left: 34, right: 14, top: 44, bottom: 56 } });
  c.seg(0, 0.2, 0, 7.5, 'guide');
  differences.forEach((d, i) => {
    const row = 7 - i;
    c.seg(0, row, d, row, 'line');
    if (d > 0) c.dot(d, row); else c.square(d, row, { open: true });
    c.text(-3.4, row, String(i + 1), { cls: 'hi big', anchor: 'middle', dx: -20, dy: 5 });
  });
  c.pixelText(14, 44, 'rank', { cls: 'hi small', anchor: 'start' });
  c.pixelText(160, 16, 'rank the gaps from the median', { cls: 'nv' });
  c.pixelText(160, 37, 'by size, ignoring the signs', { cls: 'nv' });
  c.axisX({ ticks: [[0, 'median in H_0']], name: '', nameGap: 40 });
  c.pixelDot(64, 242);
  c.pixelText(76, 247, 'above median', { cls: 'small', anchor: 'start' });
  c.pixelSquare(190, 242, { open: true });
  c.pixelText(202, 247, 'below median', { cls: 'small', anchor: 'start' });
  return c.done('Seven horizontal bars hanging from a dashed vertical line that marks the median in the null hypothesis, ordered from shortest at the top to longest at the bottom and numbered by rank. Bars to the right end in a filled dot and bars to the left in an open square.');
})();

const rankSumTest = (() => {
  const first = [2.1, 3.4, 4.8, 6.1];
  const second = [2.9, 4.1, 5.3, 6.9, 7.7];
  const all = [...first.map((v) => [v, 0]), ...second.map((v) => [v, 1])].sort((a, b) => a[0] - b[0]);
  const c = canvas({ id: 'tf-wilcoxon-rank-sum-test', height: 190, x: [1.4, 8.4], y: [0, 1], pad: { left: 14, right: 14, top: 50, bottom: 56 } });
  c.seg(1.4, 0.35, 8.4, 0.35, 'axis');
  all.forEach(([value, group], i) => {
    if (group === 0) c.dot(value, 0.35); else c.square(value, 0.35, { open: true });
    c.text(value, 0.35, String(i + 1), { cls: 'hi big', dy: -14 });
  });
  c.pixelText(160, 16, 'both samples ranked together', { cls: 'nv' });
  c.pixelText(160, 37, 'rank 1 = smallest value overall', { cls: 'small' });
  c.pixelDot(76, 166);
  c.pixelText(88, 171, 'first sample', { cls: 'small', anchor: 'start' });
  c.pixelSquare(186, 166, { open: true });
  c.pixelText(198, 171, 'second sample', { cls: 'small', anchor: 'start' });
  return c.done('Nine values from two samples shown on one number line, the first sample as filled dots and the second as open squares, with a rank number above each from the smallest value overall to the largest, so the ranks of one sample can be added up.');
})();

const rank = (() => {
  const values = [12, 7, 15, 9, 21];
  const sorted = [...values].sort((a, b) => a - b);
  const c = canvas({ id: 'tf-rank', height: 204, x: [4, 24], y: [0, 1], pad: { left: 14, right: 14, top: 50, bottom: 70 } });
  c.seg(4, 0.35, 24, 0.35, 'axis');
  values.forEach((value) => {
    c.dot(value, 0.35);
    c.text(value, 0.35, String(value), { cls: 'small', dy: 28 });
    c.text(value, 0.35, String(sorted.indexOf(value) + 1), { cls: 'hi big', dy: -14 });
  });
  c.arrow(5, -0.25, 23, -0.25, { cls: 'line-red' });
  c.text(14, -0.25, 'smaller to larger', { cls: 'small hi', dy: 22 });
  c.pixelText(160, 16, 'rank = place in the order', { cls: 'nv' });
  c.pixelText(160, 37, 'smallest value gets rank 1', { cls: 'small' });
  return c.done('Five values marked as dots on a number line with each value written beneath its dot and its rank above, numbered from the smallest value upwards, with an arrow beneath pointing from smaller to larger.');
})();

const tiedRanks = (() => {
  const c = canvas({ id: 'tf-tied-ranks', height: 214, x: [2, 11], y: [0, 1], pad: { left: 14, right: 14, top: 50, bottom: 40 } });
  c.seg(2, 0.3, 11, 0.3, 'axis');
  const values = [[4, 1, ['1']], [6, 3, ['3', '3', '3']], [9, 1, ['5']]];
  values.forEach(([value, count, ranks]) => {
    for (let i = 0; i < count; i += 1) c.dot(value, 0.3 + i * 0.14);
    c.text(value, 0.3, ranks.length === 3 ? '3 each' : ranks[0], { cls: 'hi big', dy: -(14 + (count - 1) * 0.14 * 130) });
    c.text(value, 0.3, String(value), { cls: 'small', dy: 28 });
  });
  c.pixelText(160, 16, 'equal values share their places', { cls: 'nv' });
  c.pixelText(160, 37, 'and each gets the mean rank', { cls: 'nv' });
  c.pixelText(160, 196, 'places 2, 3 and 4 shared: mean is 3', { cls: 'small hi' });
  return c.done('Five values on a number line, where three of them are equal and are drawn as a stack of dots at one position. The single values have their own ranks written above them, and the stack has one shared rank written above it.');
})();

function monotonicPanel({ id, fn, caption, second, keep }) {
  const c = canvas({ id, width: 158, height: 190, x: [0, 8], y: [0, 8.5], pad: { left: 12, right: 8, top: 14, bottom: 62 } });
  c.axisX({ ticks: [] });
  c.axisY({});
  c.path(fn, { from: 0.2, to: 7.8, cls: 'curve-b' });
  for (let x = 1; x <= 7; x += 1) c.dot(x, fn(x), { size: 3.6 });
  c.pixelText(79, 150, caption, { cls: 'small nv' });
  c.pixelText(79, 168, second, { cls: 'small' });
  void keep;
  return c;
}
const monotonic = compose({
  height: 190,
  placed: [
    { canvas: monotonicPanel({ id: 'tf-monotonic-1', fn: (x) => 2.6 * Math.sqrt(x), caption: 'monotonic', second: 'always rising' }) },
    { canvas: monotonicPanel({ id: 'tf-monotonic-2', fn: (x) => 8 - 0.5 * (x - 4) ** 2 + 0.5, caption: 'not monotonic', second: 'rises, then falls' }), dx: 162 },
  ],
  ariaLabel: 'Two small graphs of dots. In the left one the dots always rise as you go to the right, following a curve that bends but never turns downwards. In the right one the dots rise and then fall, so the pattern is not in one direction only.',
});

// ---------- pairs, samples and classes ----------
const pairedSample = (() => {
  const before = [5.1, 6.3, 4.4, 7.0, 5.8];
  const after = [6.0, 6.9, 5.3, 7.4, 6.9];
  const c = canvas({ id: 'tf-paired-sample', height: 218, x: [3.6, 8.4], y: [0, 6], pad: { left: 14, right: 14, top: 52, bottom: 50 } });
  c.axisX({ ticks: tickList(range(4, 8)), name: 'value', nameGap: 42 });
  before.forEach((value, i) => {
    const row = 5.3 - i;
    c.seg(value, row, after[i], row, 'line');
    c.dot(value, row);
    c.square(after[i], row, { open: true });
  });
  c.pixelText(160, 16, 'each value is linked to one other:', { cls: 'nv' });
  c.pixelText(160, 37, 'the same subject, measured twice', { cls: 'nv' });
  return c.done('Five rows, each with a filled dot and an open square joined by a line, showing the first and second measurement on the same subject. The linking lines make the pairs clear; the differences along each line are what a paired test analyses.');
})();

const twoSampleTest = (() => {
  const first = [4.2, 4.9, 5.4, 5.8, 6.3, 6.9];
  const second = [5.5, 6.1, 6.6, 7.0, 7.3, 7.8, 8.2, 8.7];
  const meanOf = (list) => list.reduce((a, b) => a + b, 0) / list.length;
  const c = canvas({ id: 'tf-two-sample-test', height: 224, x: [3.6, 9.2], y: [0, 6], pad: { left: 14, right: 14, top: 54, bottom: 52 } });
  c.axisX({ ticks: tickList(range(4, 9)), name: 'value', nameGap: 42 });
  const strip = (list, row, open) => {
    c.seg(3.7, row, 9.1, row, 'guide');
    list.forEach((value) => (open ? c.square(value, row, { open: true }) : c.dot(value, row)));
    c.seg(meanOf(list), row - 0.55, meanOf(list), row + 0.55, 'line-red');
  };
  strip(first, 4.4, false);
  strip(second, 2.2, true);
  c.text(3.7, 4.4, 'sample 1', { cls: 'small nv', anchor: 'start', dy: -18 });
  c.text(3.7, 2.2, 'sample 2', { cls: 'small nv', anchor: 'start', dy: -18 });
  c.pixelText(160, 16, 'two separate samples, with no link', { cls: 'nv' });
  c.pixelText(160, 37, 'between values (red mark = sample mean)', { cls: 'small' });
  return c.done('Two rows of values on the same scale, six filled dots for the first sample and eight open squares for the second, with no lines joining them. A short red mark across each row shows the mean of that sample, and the test asks whether the two means really differ.');
})();

const classBoundary = (() => {
  const c = canvas({ id: 'tf-class-boundary', height: 206, x: [9, 20], y: [0, 1], pad: { left: 14, right: 14, top: 50, bottom: 50 } });
  c.seg(9, 0.4, 20, 0.4, 'axis');
  for (let x = 10; x <= 19; x += 1) {
    c.dot(x, 0.4, { size: 3.6 });
    c.text(x, 0.4, String(x), { cls: 'small', dy: 26 });
  }
  c.seg(14.5, 0.2, 14.5, 0.85, 'line-red');
  c.text(14.5, 0.85, 'class boundary', { cls: 'hi', dy: -8 });
  c.text(11.7, 0.7, 'class 1', { cls: 'nv small' });
  c.text(17.2, 0.7, 'class 2', { cls: 'nv small' });
  c.pixelText(160, 188, 'half a unit past the last value in a class', { cls: 'small hi' });
  c.pixelText(160, 16, 'values rounded to whole numbers', { cls: 'nv' });
  return c.done('A number line with dots at the whole numbers, divided into two classes by an upright red line placed halfway between two neighbouring whole numbers. The line is labelled as the class boundary, half a unit beyond the last value of the first class.');
})();

const openClass = (() => {
  const c = canvas({ id: 'tf-open-class', height: 188, x: [0, 80], y: [0, 1], pad: { left: 14, right: 14, top: 40, bottom: 20 } });
  const edges = [20, 35, 50, 65];
  c.seg(0, 0.4, 80, 0.4, 'axis');
  edges.forEach((edge) => c.seg(edge, 0.4, edge, 0.58, 'line'));
  c.arrow(edges[0], 0.65, 1.5, 0.65, { cls: 'line-red' });
  c.arrow(edges[3], 0.65, 78.5, 0.65, { cls: 'line-red' });
  c.seg(edges[0], 0.65, edges[3], 0.65, 'line');
  c.text(0, 0.65, 'no lower limit', { cls: 'small hi', anchor: 'start', dy: -12 });
  c.text(80, 0.65, 'no upper limit', { cls: 'small hi', anchor: 'end', dy: -12 });
  c.text(42.5, 0.65, 'closed classes', { cls: 'small nv', dy: -12 });
  edges.forEach((edge) => c.text(edge, 0.4, String(edge), { cls: 'small', dy: 22 }));
  c.pixelText(160, 16, 'open classes have no limit at one end', { cls: 'nv' });
  c.pixelText(160, 176, 'they catch every value out in the tails', { cls: 'small' });
  return c.done('A number line cut by four upright marks into three closed classes in the middle, with a red arrow running off each end of the line to show an open class at each end that has no limit on its outer side.');
})();

export const FIGS = {
  'critical-region': criticalRegion,
  'critical-value': criticalValue,
  'actual-significance-level': actualSignificanceLevel,
  'p-value': pValue,
  'type-i-error': typeIError,
  'type-ii-error': typeIIError,
  'power-of-a-test': powerOfATest,
  'power-function': powerFunction,
  'size-of-a-test': sizeOfATest,
  'chi-squared-statistic': chiSquaredStatistic,
  't-distribution': tDistribution,
  'f-distribution': fDistribution,
  'contingency-table': contingencyTable,
  'degrees-of-freedom': degreesOfFreedom,
  'expected-frequency': expectedFrequency,
  association,
  'goodness-of-fit': goodnessOfFit,
  'sign-test': signTest,
  'wilcoxon-signed-rank-test': wilcoxonSignedRank,
  'wilcoxon-rank-sum-test': rankSumTest,
  rank,
  'tied-ranks': tiedRanks,
  monotonic,
  'paired-sample': pairedSample,
  'two-sample-test': twoSampleTest,
  'class-boundary': classBoundary,
  'open-class': openClass,
};
