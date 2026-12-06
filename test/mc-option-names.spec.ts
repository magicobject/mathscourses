import AxeBuilder from '@axe-core/playwright';
import { execFileSync } from 'node:child_process';
import { join } from 'node:path';
import { pathToFileURL } from 'node:url';
import type { Page } from '@playwright/test';
import { test, expect } from './support/fixtures';

// Multiple-choice options made only of maths. The button's accessible name must agree with what is drawn on it
// (WCAG 2.5.3 Label in Name; axe rule label-content-name-mismatch), including when the maths holds a fraction
// or the words Re, Im or arg, whose text alternative is not the same characters as the drawn marks. The demo
// question is put into the real hub page by the test (the response is changed in flight): nothing is added to the site.
const TAGS = ['wcag2a', 'wcag2aa', 'wcag21a', 'wcag21aa'];
const HUB = '/courses/further-pure/';
const mathModule = pathToFileURL(join(__dirname, '../scripts/book-math.mjs')).href;
const math = (shorthand: string) => execFileSync(process.execPath, ['--input-type=module', '-e',
  `import { toMathML } from ${JSON.stringify(mathModule)}; process.stdout.write(toMathML(${JSON.stringify(shorthand)}));`], { encoding: 'utf8' });

const OPTIONS = ['frac(1, 2)', '"Re"(z)>2', '"Im"(z)=3', '"arg"~z=frac(pi, 4)', 'frac(n(n+1), 2)', 'x^2+1'];
const DEMO = `<section class="ckw"><div class="wrap narrow">
  <div class="q" data-type="mc" data-fixed-order>
    <p class="qtext">Which option?</p>
    <ul class="options">
      <li data-correct>${math(OPTIONS[0])}</li>
      ${OPTIONS.slice(1).map((option) => `<li data-why="No.">${math(option)}</li>`).join('\n')}
      <li data-why="No.">It is ${math('frac(3, 4)')}</li>
    </ul>
    <ol class="ladder"><li>Look.</li></ol>
    <div class="solution"><p>Just look.</p></div>
  </div>
</div></section>`;

async function openDemo(page: Page) {
  await page.route(`**${HUB}`, async (route) => {
    const response = await route.fetch();
    const html = (await response.text()).replace('</main>', `${DEMO}</main>`);
    await route.fulfill({ response, body: html });
  });
  await page.goto(HUB);
  await page.locator('.mc-option').first().waitFor();
}

test('maths-only options with fractions, Re, Im and arg pass axe, including label-content-name-mismatch', async ({ page }) => {
  await openDemo(page);
  const results = await new AxeBuilder({ page }).withTags(TAGS).include('.mc').analyze();
  expect(results.violations.map((v) => `${v.id}: ${v.nodes.map((n) => n.html.slice(0, 80)).join(' | ')}`)).toEqual([]);
});

test('the label-in-name rule really runs on the options (checked, not skipped)', async ({ page }) => {
  await openDemo(page);
  const results = await new AxeBuilder({ page }).withTags(TAGS).include('.mc').analyze();
  expect([...results.passes, ...results.violations].map((rule) => rule.id)).toContain('label-content-name-mismatch');
});

test('a maths-only option is named with its own text alternative', async ({ page }) => {
  await openDemo(page);
  const names = await page.locator('.mc-option').evaluateAll((buttons) => buttons.map((button) => button.getAttribute('aria-label') ?? button.textContent ?? ''));
  expect(names[1]).toContain('Re');
  expect(names[3]).toContain('arg');
});
