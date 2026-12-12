import AxeBuilder from '@axe-core/playwright';
import { execFileSync } from 'node:child_process';
import { join } from 'node:path';
import { pathToFileURL } from 'node:url';
import { test, expect } from './support/fixtures';
import { STATS_BOOK_PATH } from './support/stats-pages';

// Every Statistics figure (src/book/stats/figure-lib.mjs) is put into a real book page before any topic uses it, and
// checked there: no axe violations light and dark, the page does not scroll sideways at 320px, and every label stays
// inside its picture. The samples come from test/support/stats-figure-samples.mjs, read by a child Node process
// (an ES module that Playwright's CommonJS transform must not load).
const samplesUrl = pathToFileURL(join(__dirname, 'support', 'stats-figure-samples.mjs')).href;
const FIGURES: Record<string, string> = JSON.parse(execFileSync(
  process.execPath,
  ['--input-type=module', '-e', `import { SAMPLES } from ${JSON.stringify(samplesUrl)}; console.log(JSON.stringify(Object.fromEntries(Object.entries(SAMPLES).map(([name, draw]) => [name, draw()]))));`],
  { encoding: 'utf8' },
));
const TAGS = ['wcag2a', 'wcag2aa', 'wcag21a', 'wcag21aa'];

test('there is a sample of every figure', () => {
  expect(Object.keys(FIGURES).sort()).toEqual(['boxPlot', 'cumulativeFrequency', 'distributionBars', 'distributionBarsHighlight', 'histogram', 'normalCurve', 'populationGrid', 'populationGridClusters', 'populationGridStrata', 'scatter', 'tree', 'venn']);
});

for (const [name, svg] of Object.entries(FIGURES)) {
  test(`the ${name} figure in a book page: no axe violations light and dark, fits 320px, labels inside the picture`, async ({ page }) => {
    await page.setViewportSize({ width: 320, height: 640 });
    for (const scheme of ['light', 'dark'] as const) {
      await page.emulateMedia({ colorScheme: scheme });
      await page.goto(STATS_BOOK_PATH);
      await page.evaluate((markup) => {
        const figure = document.createElement('figure');
        figure.className = 'figure-lg';
        figure.innerHTML = markup;
        document.querySelector('main section')!.prepend(figure);
      }, svg);
      const results = await new AxeBuilder({ page }).include('figure.figure-lg').withTags(TAGS).analyze();
      expect(results.violations.map((v) => `${v.id}: ${v.help}`), `${name} ${scheme}`).toEqual([]);
      expect(await page.evaluate(() => document.documentElement.scrollWidth), `${name} ${scheme}: no sideways scroll`).toBeLessThanOrEqual(320);
      const outside = await page.evaluate(() => {
        const picture = document.querySelector('figure.figure-lg svg')!.getBoundingClientRect();
        return [...document.querySelectorAll('figure.figure-lg svg text')]
          .map((t) => ({ text: t.textContent, box: t.getBoundingClientRect() }))
          .filter(({ box }) => box.left < picture.left - 1 || box.right > picture.right + 1 || box.top < picture.top - 1 || box.bottom > picture.bottom + 1)
          .map(({ text }) => text);
      });
      expect(outside, `${name} ${scheme}: labels outside the picture`).toEqual([]);
    }
  });
}
