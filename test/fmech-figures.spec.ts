import AxeBuilder from '@axe-core/playwright';
import { execFileSync } from 'node:child_process';
import { join } from 'node:path';
import { pathToFileURL } from 'node:url';
import { test, expect } from './support/fixtures';
import { FMECH_BOOK_PATH } from './support/fmech-pages';

// The figures the Further Mechanics library adds (src/book/fmech/figure-lib.mjs) are put into a real book page and
// checked there: no axe violations light and dark, no sideways scroll at 320px, every label inside its picture. The
// samples are read by a child Node process (an ES module that Playwright's CommonJS transform must not load).
const samplesUrl = pathToFileURL(join(__dirname, 'support', 'fmech-figure-samples.mjs')).href;
const FIGURES: Record<string, string> = JSON.parse(execFileSync(
  process.execPath,
  ['--input-type=module', '-e', `import { SAMPLES } from ${JSON.stringify(samplesUrl)}; console.log(JSON.stringify(Object.fromEntries(Object.entries(SAMPLES).map(([name, draw]) => [name, draw()]))));`],
  { encoding: 'utf8' },
));
const TAGS = ['wcag2a', 'wcag2aa', 'wcag21a', 'wcag21aa'];

test('there is a sample of every added figure', () => {
  expect(Object.keys(FIGURES).sort()).toEqual(['circleFromAbove', 'circleFromAboveCentreC', 'circleFromAboveChange', 'collisionLine', 'collisionLineImpulses', 'collisionLineRelative', 'collisionLineStages', 'collisionLineWall', 'collisionLineWallRelative', 'conicalPendulum', 'conicalPendulumBanked', 'conicalPendulumCone', 'conicalPendulumRing', 'conicalPendulumTable', 'conicalPendulumTwoStrings', 'energyBars', 'energyBarsHidden', 'forceGraph', 'forceGraphDistance', 'forceGraphSpeed', 'lamina', 'laminaLine', 'laminaTilted', 'laminaTriangle', 'momentumTriangle', 'momentumTriangleComponents', 'momentumTriangleTurn', 'obliqueImpact', 'obliqueImpactCorner', 'obliqueImpactSlope', 'obliqueImpactSpheres', 'planetLine', 'planetLineRising', 'referenceCircle', 'referenceCircleSweep', 'springLine', 'springLineHorizontal', 'springLineSlack', 'springLineSpring', 'springLineZeroLevel', 'verticalCircle', 'verticalCircleHoop', 'verticalCircleLeaves', 'verticalCircleTop', 'verticalOutcomes']);
});

for (const [name, svg] of Object.entries(FIGURES)) {
  test(`the ${name} figure in a book page: no axe violations light and dark, fits 320px, labels inside the picture`, async ({ page }) => {
    await page.setViewportSize({ width: 320, height: 640 });
    for (const scheme of ['light', 'dark'] as const) {
      await page.emulateMedia({ colorScheme: scheme });
      await page.goto(FMECH_BOOK_PATH);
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
