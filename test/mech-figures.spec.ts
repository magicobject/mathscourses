import AxeBuilder from '@axe-core/playwright';
import { execFileSync } from 'node:child_process';
import { join } from 'node:path';
import { pathToFileURL } from 'node:url';
import { test, expect } from './support/fixtures';
import { MECH_BOOK_PATH } from './support/mech-pages';

// Every Mechanics figure (src/book/mech/figure-lib.mjs) is put into a real book page before any topic uses it, and
// checked there: no axe violations light and dark, the page does not scroll sideways at 320px, and every label stays
// inside its picture. The samples come from test/support/mech-figure-samples.mjs, read by a child Node process
// (an ES module that Playwright's CommonJS transform must not load).
const samplesUrl = pathToFileURL(join(__dirname, 'support', 'mech-figure-samples.mjs')).href;
const FIGURES: Record<string, string> = JSON.parse(execFileSync(
  process.execPath,
  ['--input-type=module', '-e', `import { SAMPLES } from ${JSON.stringify(samplesUrl)}; console.log(JSON.stringify(Object.fromEntries(Object.entries(SAMPLES).map(([name, draw]) => [name, draw()]))));`],
  { encoding: 'utf8' },
));
const TAGS = ['wcag2a', 'wcag2aa', 'wcag21a', 'wcag21aa'];

test('there is a sample of every figure', () => {
  expect(Object.keys(FIGURES).sort()).toEqual(['beam', 'beamReactions', 'displacementTime', 'forceDiagramBlock', 'forceDiagramParticle', 'inclinedPlane', 'inclinedPlaneShallow', 'projectileCliff', 'projectileLevel', 'pulleyHanging', 'pulleyTable', 'velocityTime']);
});

for (const [name, svg] of Object.entries(FIGURES)) {
  test(`the ${name} figure in a book page: no axe violations light and dark, fits 320px, labels inside the picture`, async ({ page }) => {
    await page.setViewportSize({ width: 320, height: 640 });
    for (const scheme of ['light', 'dark'] as const) {
      await page.emulateMedia({ colorScheme: scheme });
      await page.goto(MECH_BOOK_PATH);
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
      // No label sits on another label: the diagram standard (docs/alevel-mechanics-plan.md, section 8).
      const overlapping = await page.evaluate(() => {
        const texts = [...document.querySelectorAll('figure.figure-lg svg text')].filter((t) => t.textContent!.trim() !== '');
        const boxes = texts.map((t) => t.getBoundingClientRect());
        const found: string[] = [];
        boxes.forEach((box, i) => {
          for (let j = i + 1; j < boxes.length; j += 1) {
            const across = Math.min(box.right, boxes[j].right) - Math.max(box.left, boxes[j].left);
            const down = Math.min(box.bottom, boxes[j].bottom) - Math.max(box.top, boxes[j].top);
            if (across > 1 && down > 3) found.push(`"${texts[i].textContent}" overlaps "${texts[j].textContent}"`);
          }
        });
        return found;
      });
      expect(overlapping, `${name} ${scheme}: labels on other labels`).toEqual([]);
    }
  });
}
