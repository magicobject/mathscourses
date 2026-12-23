import AxeBuilder from '@axe-core/playwright';
import { readFileSync } from 'node:fs';
import { join } from 'node:path';
import type { Page } from '@playwright/test';
import { test, expect } from './support/fixtures';
import { openFresh, reloadFresh } from './support/reload-fresh';

// The Further Pure "Complex numbers" page in a real browser: the answers are marked as the page promises, the Argand figures
// agree with the questions they sit in, and the page is accessible in the states a student really sees (hints, wrong-answer
// messages, the recap, the "check my answer" lines), light and dark and at 320px. The answers themselves are recomputed in
// test-unit/further-complex-arithmetic.test.mjs.
const PAGE_PATH = '/courses/further-pure/complex-arithmetic.html';
const TAGS = ['wcag2a', 'wcag2aa', 'wcag21a', 'wcag21aa'];
const BUILT = readFileSync(join(__dirname, '..', 'public', 'courses', 'further-pure', 'complex-arithmetic.html'), 'utf8');

async function violations(page: Page) {
  const results = await new AxeBuilder({ page }).withTags(TAGS).analyze();
  return results.violations.map((v) => `${v.id}: ${v.help} (${v.nodes.length}) ${v.nodes[0]?.target.join(' ')}`);
}

test.describe('the Complex numbers page marks answers as it promises', () => {
  test.beforeEach(async ({ page }) => { await page.goto(PAGE_PATH); });

  test('a complex answer in any equivalent written form is right', async ({ page }) => {
    const q = page.locator('.q[data-answers="3-i"]').first();
    for (const typed of ['3-i', '-i+3', 'z = 3 - i', '3 − i', '(3-i)', '3.0-1i']) {
      await q.getByLabel('Your answer').fill(typed);
      await q.getByRole('button', { name: 'Check' }).click();
      await expect(q, typed).toHaveClass(/q-correct/);
      await reloadFresh(page);
    }
  });

  test('a fraction answer is right as 3/10+i/10, as (3/10)+(1/10)i and as decimals, and 3/10+1/10i is refused with a reason', async ({ page }) => {
    const q = page.locator('.q[data-answers="3/10+i/10"]').first();
    for (const typed of ['3/10+i/10', '(3/10)+(1/10)i', '0.3+0.1i', '3/10+(1/10)i']) {
      await q.getByLabel('Your answer').fill(typed);
      await q.getByRole('button', { name: 'Check' }).click();
      await expect(q, typed).toHaveClass(/q-correct/);
      await reloadFresh(page);
    }
    await q.getByLabel('Your answer').fill('3/10+1/10i');
    await q.getByRole('button', { name: 'Check' }).click();
    await expect(q).not.toHaveClass(/q-correct/);
    await expect(q.locator('.q-feedback')).toContainText('cannot be misread');
  });

  test('the author\'s own message shows for a common slip, and a wrong answer is not marked right', async ({ page }) => {
    const q = page.locator('.q[data-answers="3-i"]').first();
    await q.getByLabel('Your answer').fill('6-2i');
    await q.getByRole('button', { name: 'Check' }).click();
    await expect(q).not.toHaveClass(/q-correct/);
    await expect(q.locator('.q-feedback')).toContainText('forgot to divide by the denominator');
  });

  test('both roots are needed, in any order, and one root gets its own message', async ({ page }) => {
    const q = page.locator('.q[data-answers="4+3i, 4-3i"]').first();
    await q.getByLabel('Your answer').fill('4-3i and 4+3i');
    await q.getByRole('button', { name: 'Check' }).click();
    await expect(q).toHaveClass(/q-correct/);
    await reloadFresh(page);
    await q.getByLabel('Your answer').fill('4+3i');
    await q.getByRole('button', { name: 'Check' }).click();
    await expect(q.locator('.q-feedback')).toContainText('one of the two numbers');
  });

  test('a real-number question (the imaginary part) marks -9 right and -9i wrong, with a message', async ({ page }) => {
    const q = page.locator('.q[data-answers="-9"]').first();
    await q.getByLabel('Your answer').fill('-9i');
    await q.getByRole('button', { name: 'Check' }).click();
    await expect(q).not.toHaveClass(/q-correct/);
    await expect(q.locator('.q-feedback')).toContainText('Leave the i off');
    await q.getByLabel('Your answer').fill('-9');
    await q.getByRole('button', { name: 'Check' }).click();
    await expect(q).toHaveClass(/q-correct/);
  });

  test('a multiple-choice question explains a wrong option and then marks the right one', async ({ page }) => {
    const q = page.locator('.q[data-type="mc"]', { hasText: 'What is the imaginary part of z?' });
    await q.getByRole('button', { name: '3i', exact: true }).click();
    await expect(q.locator('.q-feedback')).toContainText('imaginary term');
    await q.getByRole('button', { name: '3', exact: true }).click();
    await expect(q).toHaveClass(/q-correct/);
  });

  test('the symbol row has an i key', async ({ page }) => {
    const q = page.locator('.q[data-mode="complex"]').first();
    await expect(q.locator('.sym-row .sym-btn').first()).toHaveAttribute('aria-label', 'Type the imaginary unit i');
  });

  test('a "Now you finish it" blank marks a right and a wrong entry, and "Check my answer" opens', async ({ page }) => {
    const faded = page.locator('.worked.faded').first();
    const blanks = faded.locator('input.blank-input');
    await blanks.nth(0).fill('6');
    await blanks.nth(1).fill('1');
    await faded.getByRole('button', { name: 'Check' }).click();
    await expect(blanks.nth(0)).toHaveClass(/blank-right/);
    await expect(blanks.nth(1)).toHaveClass(/blank-wrong/);
    await blanks.nth(1).fill('-1');
    await faded.getByRole('button', { name: 'Check' }).click();
    await expect(blanks.nth(1)).toHaveClass(/blank-right/);
    await expect(faded.locator('details.check-line')).toHaveAttribute('open', '');
  });
});

test.describe('the Argand figures agree with the questions they sit in, and do not give the answer away', () => {
  const readPoints = (page: Page, figureId: string) => page.locator(`svg[aria-labelledby*="${figureId}"] .argand-point`).evaluateAll((nodes) => nodes.map((node) => (node as SVGElement).dataset.z));

  test('each figure draws the numbers the page says it does', async ({ page }) => {
    await page.goto(PAGE_PATH);
    expect(await readPoints(page, 'complex-arithmetic-plot')).toEqual(['3,2', '-2,1', '0,-2']);
    expect(await readPoints(page, 'complex-arithmetic-conjugate')).toEqual(['3,2', '3,-2']);
    expect(await readPoints(page, 'complex-arithmetic-find-z')).toEqual(['-2,3']);
    expect(await readPoints(page, 'complex-arithmetic-find-w')).toEqual(['-3,-2']);
    expect(await readPoints(page, 'complex-arithmetic-choose')).toEqual(['2,3', '2,-3', '-2,3', '-2,-3']);
  });

  test('the figures beside the questions have a title and description with no number from the answer in them', async ({ page }) => {
    await page.goto(PAGE_PATH);
    for (const figureId of ['complex-arithmetic-find-z', 'complex-arithmetic-find-w', 'complex-arithmetic-choose']) {
      const figure = page.locator(`svg[aria-labelledby*="${figureId}"]`);
      await expect(figure).toHaveCount(1);
      const words = (await figure.locator('title, desc').allTextContents()).join(' ');
      expect(words, figureId).toMatch(/\S{5}/);
      // the only numbers allowed are the axis range, -4 and 4, and "one unit"
      expect(words.replace(/-?4|one unit|Re|Im/g, '').match(/\d/g) ?? [], `${figureId}: ${words}`).toEqual([]);
    }
  });

  test('no id is used twice on the page', async () => {
    const seen = new Map<string, number>();
    for (const found of BUILT.matchAll(/\sid="([^"]+)"/g)) seen.set(found[1], (seen.get(found[1]) ?? 0) + 1);
    expect([...seen].filter(([, count]) => count > 1)).toEqual([]);
  });
});

test.describe('the page is accessible in the states a student sees', () => {
  test('light, dark and 320px wide, with the recap and every faded example open', async ({ page }) => {
    test.setTimeout(90_000);
    await page.setViewportSize({ width: 320, height: 640 });
    for (const scheme of ['light', 'dark'] as const) {
      await page.emulateMedia({ colorScheme: scheme });
      await page.goto(PAGE_PATH);
      await page.locator('details.recap').evaluateAll((nodes) => nodes.forEach((node) => node.setAttribute('open', '')));
      await page.locator('details.check-line').evaluateAll((nodes) => nodes.forEach((node) => node.setAttribute('open', '')));
      expect(await violations(page), `${scheme}: opened`).toEqual([]);
      expect(await page.evaluate(() => document.documentElement.scrollWidth), `${scheme}: no sideways scroll`).toBeLessThanOrEqual(320);
    }
  });

  test('after a wrong answer, a hint, and a right answer', async ({ page }) => {
    test.setTimeout(60_000);
    for (const scheme of ['light', 'dark'] as const) {
      await page.emulateMedia({ colorScheme: scheme });
      await openFresh(page, PAGE_PATH);
      const q = page.locator('.q[data-answers="3-i"]').first();
      await q.getByLabel('Your answer').fill('6-2i');
      await q.getByRole('button', { name: 'Check' }).click();
      await q.getByRole('button', { name: /clue/i }).first().click();
      expect(await violations(page), `${scheme}: wrong answer and a hint`).toEqual([]);
      await q.getByLabel('Your answer').fill('3-i');
      await q.getByRole('button', { name: 'Check' }).click();
      await expect(q).toHaveClass(/q-correct/);
      expect(await violations(page), `${scheme}: right answer`).toEqual([]);
    }
  });

  test('the console has no errors and nothing is asked of another website', async ({ page }) => {
    const errors: string[] = [];
    const outside: string[] = [];
    page.on('console', (message) => { if (message.type() === 'error') errors.push(message.text()); });
    page.on('request', (request) => { if (!request.url().startsWith('http://localhost') && !request.url().startsWith('data:')) outside.push(request.url()); });
    await page.goto(PAGE_PATH);
    await page.waitForLoadState('networkidle');
    expect(errors).toEqual([]);
    expect(outside).toEqual([]);
  });
});

test.describe('typing and reading the Complex numbers page', () => {
  test('the keys under a complex answer box type brackets and a root', async ({ page }) => {
    await page.goto(PAGE_PATH);
    const q = page.locator('.q[data-mode="complex"]').first();
    const box = q.getByLabel('Your answer');
    await box.fill('');
    await q.getByRole('button', { name: 'open bracket' }).click();
    await q.getByRole('button', { name: 'square root' }).click();
    await expect(box).toHaveValue('(sqrt(');
  });

  test('the Argand figures beside questions are wide and their labels readable', async ({ page }) => {
    await page.goto(PAGE_PATH);
    const figure = page.locator('.qfig svg.argand').first();
    await figure.scrollIntoViewIfNeeded();
    expect((await figure.boundingBox())!.width).toBeGreaterThan(400);
    const labelSize = await figure.locator('.svg-t').first().evaluate((node) => parseFloat(getComputedStyle(node).fontSize));
    expect(labelSize).toBeGreaterThanOrEqual(26);
  });

  test('the "Re" axis label of an Argand figure is not clipped at the right edge on a 375px phone', async ({ page }) => {
    await page.setViewportSize({ width: 375, height: 700 });
    await page.goto(PAGE_PATH);
    const figures = page.locator('.qfig svg.argand');
    for (let index = 0; index < await figures.count(); index += 1) {
      const figure = figures.nth(index);
      await figure.scrollIntoViewIfNeeded();
      const label = figure.locator('text', { hasText: /^Re$/ });
      const [figureBox, labelBox] = [await figure.boundingBox(), await label.boundingBox()];
      expect(labelBox!.x + labelBox!.width, `figure ${index}: the label ends inside the picture`).toBeLessThanOrEqual(figureBox!.x + figureBox!.width);
    }
  });

  test('an example to type never breaks across lines', async ({ page }) => {
    await page.goto(PAGE_PATH);
    expect(await page.locator('.typed').first().evaluate((node) => getComputedStyle(node).whiteSpace)).toBe('nowrap');
  });
});
