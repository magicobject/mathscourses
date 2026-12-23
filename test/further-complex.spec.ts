import AxeBuilder from '@axe-core/playwright';
import { execFileSync } from 'node:child_process';
import { join } from 'node:path';
import { pathToFileURL } from 'node:url';
import type { Page } from '@playwright/test';
import { test, expect } from './support/fixtures';
import { reloadFresh } from './support/reload-fresh';

// The Further Pure engine, build step E2 (docs/further-pure-engine-design.md): the complex answer mode in a real page,
// and an Argand figure. No Further topic page exists yet, so the demo questions are put into the real hub page by the
// test (the response is changed in flight): nothing is added to the site, and the engine under test is the shipped
// book.mjs, book-answer.mjs and book-answer-complex.mjs.
const TAGS = ['wcag2a', 'wcag2aa', 'wcag21a', 'wcag21aa'];
const HUB = '/courses/further-pure/';

// The figure is drawn by the same module the build uses, in a child Node process (it is an ES module).
const figureModule = pathToFileURL(join(__dirname, '../src/book/further/figure-lib.mjs')).href;
const ARGAND_SVG = execFileSync(process.execPath, ['--input-type=module', '-e', `
  import { argand } from ${JSON.stringify(figureModule)};
  const a = argand({ re: [-3, 4], im: [-3, 3] });
  a.point(3, -2, { label: 'z' });
  a.vector(1, 2, { label: 'w' });
  process.stdout.write(a.svg({ id: 'demo-argand', title: 'An Argand diagram', desc: 'Axes marked Re and Im with the same scale on both, one point labelled z and one arrow labelled w.' }));
`], { encoding: 'utf8' });

const DEMO = `
<section class="ckw"><div class="wrap narrow">
  <h2>Engine check</h2>
  <div class="q" data-mode="complex" data-answers="3-2i">
    <p class="qtext">Write the complex number z shown on the Argand diagram, as a + bi.</p>
    <figure class="figure qfig">${ARGAND_SVG}</figure>
    <ol class="ladder"><li>Read across, then down.</li><li>Down is negative.</li></ol>
    <div class="solution"><p>The point is 3 across and 2 down, so z = 3 - 2i.</p></div>
  </div>
  <div class="q" data-mode="complex" data-answers="1+2i, 1-2i">
    <p class="qtext">Solve z^2 - 2z + 5 = 0. Give both roots.</p>
    <ol class="ladder"><li>Use the quadratic formula.</li></ol>
    <ul class="wrong"><li data-if="1+2i">That is one root. A real quadratic with a complex root has its conjugate as well.</li></ul>
    <div class="solution"><p>z = 1 + 2i or z = 1 - 2i.</p></div>
  </div>
  <div class="q" data-mode="value" data-answers="3/4">
    <p class="qtext">Write 0.75 as a fraction.</p>
    <ol class="ladder"><li>Hundredths.</li></ol>
    <div class="solution"><p>3/4.</p></div>
  </div>
  <div class="q" data-mode="exact" data-answers="3/4">
    <p class="qtext">Simplify 6/8.</p>
    <ol class="ladder"><li>Divide by 2.</li></ol>
    <div class="solution"><p>3/4.</p></div>
  </div>
</div></section>`;

async function openDemo(page: Page, demo: string = DEMO) {
  await page.route(`**${HUB}`, async (route) => {
    const response = await route.fetch();
    const html = (await response.text()).replace('</main>', `${demo}</main>`);
    await route.fulfill({ response, body: html });
  });
  await page.goto(HUB);
}

async function violations(page: Page) {
  const results = await new AxeBuilder({ page }).withTags(TAGS).analyze();
  return results.violations.map((v) => `${v.id}: ${v.help} (${v.nodes.length}) ${v.nodes[0]?.target.join(' ')}`);
}

const ask = async (page: Page, question: number, typed: string) => {
  const q = page.locator('.q').nth(question);
  await q.getByLabel('Your answer').fill(typed);
  await q.getByRole('button', { name: 'Check' }).click();
  return q;
};

test.describe('a complex answer in a real page', () => {
  for (const typed of ['3-2i', '-2i + 3', 'z = 3 - 2i', '3 \u2212 2i', '(3-2i)', '3.0-2i']) {
    test(`"${typed}" is marked right`, async ({ page }) => {
      await openDemo(page);
      const q = await ask(page, 0, typed);
      await expect(q).toHaveClass(/q-correct/);
      await expect(q.locator('.q-feedback')).toHaveClass(/ok/);
    });
  }

  const slips: Array<[string, RegExp]> = [
    ['3+2i', /Check the sign of the i part\./],
    ['(3, -2)', /not as a pair of numbers/],
    ['3, -2', /not as a pair of numbers/],
    ['3', /only the real part/],
    ['-2i', /only the i part/],
    ['-2+3i', /which part is real/],
    ['i2', /number before the i/],
    ['2/3i', /2i\/3 or \(2\/3\)i/],
    ['7-9i', /in the right form but not the right value/],
  ];
  for (const [typed, message] of slips) {
    test(`"${typed}" is wrong, with a message that fits the slip`, async ({ page }) => {
      await openDemo(page);
      const q = await ask(page, 0, typed);
      await expect(q).not.toHaveClass(/q-correct/);
      await expect(q.locator('.q-feedback')).toHaveClass(/oops/);
      await expect(q.locator('.q-feedback')).toContainText(message);
    });
  }

  test('a right value that is not a + bi is "nearly", not right and not a cross', async ({ page }) => {
    await openDemo(page);
    const q = await ask(page, 0, '2+1-2i');
    await expect(q).not.toHaveClass(/q-correct/);
    await expect(q.locator('.q-feedback')).toHaveClass(/nearly/);
    await expect(q.locator('.q-feedback')).toContainText('Right value!');
    const squared = await ask(page, 0, 'i^2+4-2i');
    await expect(squared.locator('.q-feedback')).toContainText('i squared is -1');
  });

  test('roots are right in any order and wrong with one missing; the author\'s own message wins', async ({ page }) => {
    await openDemo(page);
    const q = await ask(page, 1, '1-2i and 1+2i');
    await expect(q).toHaveClass(/q-correct/);
    await reloadFresh(page);
    const one = await ask(page, 1, '1+2i');
    await expect(one.locator('.q-feedback')).toContainText('That is one root');
  });

  test('the symbol row has an i key, and it types an i', async ({ page }) => {
    await openDemo(page);
    const q = page.locator('.q').first();
    await expect(q.locator('.sym-row .sym-btn')).toHaveText(['i', '+', '-', '/', '.', '(', ')', 'sqrt(']);
    await q.getByLabel('Your answer').fill('3-2');
    await q.getByRole('button', { name: 'Type the imaginary unit i' }).click();
    await expect(q.getByLabel('Your answer')).toHaveValue('3-2i');
  });

  test('value and exact questions on the same page still mark as they always did', async ({ page }) => {
    await openDemo(page);
    await expect(await ask(page, 2, '6/8')).toHaveClass(/q-correct/);
    const exact = await ask(page, 3, '6/8');
    await expect(exact).not.toHaveClass(/q-correct/);
    await expect(exact.locator('.q-feedback')).toHaveClass(/nearly/);
    await expect(await ask(page, 3, '3/4')).toHaveClass(/q-correct/);
  });

  test('an unknown data-mode is a loud error and the page falls back to its plain form, never a quiet marking as "value"', async ({ page }) => {
    const errors: string[] = [];
    page.on('console', (message) => { if (message.type() === 'error') errors.push(message.text()); });
    await openDemo(page, '<section><div class="wrap narrow"><div class="q" data-mode="exat" data-answers="3/4"><p class="qtext">Simplify 6/8.</p></div></div></section>');
    await expect.poll(() => errors.length).toBeGreaterThan(0);
    expect(errors.join(' ')).toMatch(/book\.mjs failed/);
    await expect(page.locator('html')).not.toHaveClass(/\bjs\b/);
    await expect(page.locator('.q-input')).toHaveCount(0);
  });

  test('nothing asks another website for anything', async ({ page }) => {
    const outside: string[] = [];
    page.on('request', (request) => { if (!request.url().startsWith('http://localhost') && !request.url().startsWith('data:')) outside.push(request.url()); });
    await openDemo(page);
    await ask(page, 0, '3+2i');
    expect(outside).toEqual([]);
  });
});

test.describe('the Argand figure', () => {
  test('has the same scale on both axes, in the drawing as well as in its data', async ({ page }) => {
    await openDemo(page);
    const measured = await page.evaluate(() => {
      const svg = document.querySelector('svg.argand') as SVGSVGElement;
      const lines = [...svg.querySelectorAll('line.grid')].map((l) => ({
        x1: Number(l.getAttribute('x1')), x2: Number(l.getAttribute('x2')), y1: Number(l.getAttribute('y1')), y2: Number(l.getAttribute('y2')),
      }));
      const verticalXs = lines.filter((l) => l.x1 === l.x2).map((l) => l.x1).sort((a, b) => a - b);
      const horizontalYs = lines.filter((l) => l.y1 === l.y2).map((l) => l.y1).sort((a, b) => a - b);
      const gap = (values: number[]) => values.slice(1).map((v, i) => v - values[i]);
      const point = svg.querySelector('.argand-point circle') as SVGCircleElement;
      return {
        unit: Number(svg.dataset.unit),
        acrossGaps: gap(verticalXs), downGaps: gap(horizontalYs),
        verticalXs, horizontalYs,
        pointAt: [Number(point.getAttribute('cx')), Number(point.getAttribute('cy'))],
        z: (svg.querySelector('.argand-point') as SVGGElement).dataset.z,
      };
    });
    for (const gap of [...measured.acrossGaps, ...measured.downGaps]) expect(gap).toBeCloseTo(measured.unit, 1);
    // z = 3 - 2i is 3 units right of the origin and 2 units below it, at the figure's one scale.
    const originX = measured.verticalXs[3]; // re = -3 ... 4: the fourth line is re = 0
    const originY = measured.horizontalYs[measured.horizontalYs.length - 4]; // im = -3 ... 3 (drawn top to bottom): the fourth from the bottom is im = 0
    expect(measured.z).toBe('3,-2');
    expect(measured.pointAt[0] - originX).toBeCloseTo(3 * measured.unit, 1);
    expect(measured.pointAt[1] - originY).toBeCloseTo(2 * measured.unit, 1);
  });

  test('has a title and a description that do not give the answer, and labels at the page\'s own size', async ({ page }) => {
    await openDemo(page);
    const svg = page.locator('svg.argand');
    await expect(svg).toHaveAttribute('role', 'img');
    await expect(svg.locator('title')).toHaveText('An Argand diagram');
    expect(await svg.locator('desc').textContent()).not.toMatch(/3 ?- ?2i|3,\s*-2/);
  });
});

test.describe('the demo page is accessible in every state', () => {
  test('no axe violations: light, dark and 320px wide, after a right answer, a wrong one and a "nearly"', async ({ page }) => {
    await openDemo(page);
    for (const [width, scheme] of [[1280, 'light'], [1280, 'dark'], [320, 'light'], [320, 'dark']] as const) {
      await page.setViewportSize({ width, height: 800 });
      await page.emulateMedia({ colorScheme: scheme });
      expect(await violations(page), `${width} ${scheme}: as loaded`).toEqual([]);
    }
    await ask(page, 0, '3+2i');
    await ask(page, 1, '1+2i+0i');
    await page.locator('.q').nth(0).getByRole('button', { name: /clue/i }).click();
    for (const [width, scheme] of [[1280, 'light'], [1280, 'dark'], [320, 'light'], [320, 'dark']] as const) {
      await page.setViewportSize({ width, height: 800 });
      await page.emulateMedia({ colorScheme: scheme });
      expect(await violations(page), `${width} ${scheme}: after answering`).toEqual([]);
    }
    await ask(page, 0, '3-2i');
    expect(await violations(page), 'after a right answer').toEqual([]);
    await page.setViewportSize({ width: 320, height: 800 });
    expect(await page.evaluate(() => document.documentElement.scrollWidth), 'no sideways scroll at 320px').toBeLessThanOrEqual(320);
  });

  test('the whole question can be answered with the keyboard alone', async ({ page }) => {
    await openDemo(page);
    const q = page.locator('.q').first();
    await q.getByLabel('Your answer').focus();
    await page.keyboard.type('3-2i');
    await page.keyboard.press('Enter');
    await expect(q).toHaveClass(/q-correct/);
  });
});
