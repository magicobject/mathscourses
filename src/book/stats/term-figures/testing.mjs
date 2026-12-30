// Glossary pictures for hypothesis testing. { '<term id>': '<svg ...>' }. Critical values come from the normal
// distribution (maths.mjs), so a hatched tail has the area its test gives it.
import { canvas, SYM } from '../../fstats/term-figures/draw.mjs';
import { normalPdf, normalUpper } from '../../fstats/term-figures/maths.mjs';
import { FIGS as shared } from '../../fstats/term-figures/testing.mjs';

const curve = (x) => normalPdf(x);
const LEVEL = 0.05;
function testCanvas(id) {
  return canvas({ id, height: 216, x: [-3.5, 3.5], y: [0, 0.43], pad: { left: 14, right: 14, top: 58, bottom: 44 } });
}
const oneTailed = (() => {
  const c = testCanvas('tf-one-tailed-test');
  const critical = normalUpper(LEVEL);
  c.fill(curve, critical, 3.5).path(curve).seg(critical, 0, critical, 0.16, 'guide');
  c.axisX({ ticks: [[0, 'H_0 value']] });
  c.text(3.5, 0.3, 'the whole level', { cls: 'hi', anchor: 'end' });
  c.pixelText(160, 18, 'H_1 says "bigger"', { cls: 'nv' });
  return c.done('A bell-shaped curve centred on the value in the null hypothesis. Only the right-hand tail is hatched: the alternative hypothesis says bigger, so the whole significance level is in that one tail.');
})();
const twoTailed = (() => {
  const c = testCanvas('tf-two-tailed-test');
  const critical = normalUpper(LEVEL / 2);
  c.fill(curve, critical, 3.5).fill(curve, -3.5, -critical).path(curve);
  for (const at of [-critical, critical]) c.seg(at, 0, at, 0.14, 'guide');
  c.axisX({ ticks: [[0, 'H_0 value']] });
  c.text(2.6, 0.14, 'half', { cls: 'hi', dy: -4 }).text(-2.6, 0.14, 'half', { cls: 'hi', dy: -4 });
  c.pixelText(160, 18, 'H_1 says "different"', { cls: 'nv' });
  return c.done('A bell-shaped curve centred on the value in the null hypothesis. Both tails are hatched, equally: the alternative hypothesis says only that the value is different, so half of the significance level is in each tail.');
})();
const acceptanceRegion = (() => {
  const c = testCanvas('tf-acceptance-region');
  const critical = normalUpper(LEVEL);
  c.fill(curve, critical, 3.5).path(curve).seg(critical, 0, critical, 0.2, 'guide');
  c.axisX({ ticks: [[critical, 'critical value']] });
  c.arrow(-3.4, 0.03, critical, 0.03, { both: true, cls: 'line-red' });
  c.text(0, 0.03, 'acceptance region', { cls: 'hi halo', dy: -12 });
  c.pixelText(160, 18, 'here you do not reject H_0', { cls: 'nv' });
  return c.done('A bell-shaped curve with its right-hand tail hatched. A double-headed arrow covers all the values up to the critical value and is labelled acceptance region: a result there does not reject the null hypothesis.');
})();
const SAMPLE_SIZE = 9;
const sampleMean = (() => {
  const spreadOfMean = 1 / Math.sqrt(SAMPLE_SIZE);
  const peak = normalPdf(0, 0, spreadOfMean);
  const c = canvas({ id: 'tf-distribution-of-the-sample-mean', height: 232, x: [-3.3, 3.3], y: [0, peak * 1.04], pad: { left: 14, right: 14, top: 56, bottom: 44 } });
  c.path(curve, { cls: 'curve-b' }).path((x) => normalPdf(x, 0, spreadOfMean));
  c.axisX({ ticks: [[0, `mean ${SYM.mu}`]] });
  c.legend([{ cls: 'curve', text: `mean of a sample of ${SAMPLE_SIZE}` }, { cls: 'curve-b', text: 'one value' }], 70, 16);
  return c.done('Two normal curves with the same mean. The dashed one, for a single value, is low and wide; the solid one, for the mean of a random sample, is much taller and narrower.');
})();

export const FIGS = {
  'one-tailed-test': oneTailed,
  'two-tailed-test': twoTailed,
  'p-value': shared['p-value'],
  'critical-region': shared['critical-region'],
  'critical-value': shared['critical-value'],
  'acceptance-region': acceptanceRegion,
  'actual-significance-level': shared['actual-significance-level'],
  'distribution-of-the-sample-mean': sampleMean,
};
