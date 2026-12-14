// One sample of each figure the Further Statistics library adds (src/book/fstats/figure-lib.mjs), shared by the unit
// test (test-unit/fstats-figures.test.mjs) and the browser spec (test/fstats-figures.spec.ts).
import { eventLine, barsWithMean, trialStrip } from '../../src/book/fstats/figure-lib.mjs';

const meta = (id) => ({ id, title: 'A figure', desc: 'What it shows, in words.' });

export const SAMPLES = {
  eventLine: () => eventLine({ length: 6, events: [0.4, 1.7, 2.1, 4.9], unitLabel: 'Time (minutes)', ...meta('el') }),
  barsWithMean: () => barsWithMean({ table: [[0, 0.1], [1, 0.3], [2, 0.4], [3, 0.2]], mark: { at: 1.7, label: 'mean 1.7' }, xlabel: 'x', ...meta('bm') }),
  trialStrip: () => trialStrip({ outcomes: ['F', 'F', 'S', '?'], ...meta('ts') }),
};
