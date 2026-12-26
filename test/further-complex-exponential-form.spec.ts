import AxeBuilder from '@axe-core/playwright';
import { readFileSync } from 'node:fs';
import { join } from 'node:path';
import type { Page } from '@playwright/test';
import { test, expect } from './support/fixtures';
import { openFresh, reloadFresh } from './support/reload-fresh';

// The Further Pure "Exponential form and Euler's formula" page in a real browser: exponential-form answers are marked as
// the page promises (typed as r e^(i theta), as a pair, or as r(cos + i sin)), the author's own messages show for the
// common slips (including "right angle, wrong range"), a figure question shows one labelled point without giving the
// answer away, a multiple-choice option explains itself, a written part shows its mark scheme, the page is accessible in
// the states a student really sees, light and dark and at 320px, and nothing is asked of another website. The answers
// themselves are recomputed in test-unit/further-complex-exponential-form.test.mjs.
const PAGE_PATH = '/courses/further-pure/complex-exponential-form.html';
const TAGS = ['wcag2a', 'wcag2aa', 'wcag21a', 'wcag21aa'];
const BUILT = readFileSync(join(__dirname, '..', 'public', 'courses', 'further-pure', 'complex-exponential-form.html'), 'utf8');

async function violations(page: Page) {
  const results = await new AxeBuilder({ page }).withTags(TAGS).analyze();
  return results.violations.map((v) => `${v.id}: ${v.help} (${v.nodes.length}) ${v.nodes[0]?.target.join(' ')}`);
}

async function answer(page: Page, question: ReturnType<Page['locator']>, typed: string) {
  await question.getByLabel('Your answer').fill(typed);
  await question.getByRole('button', { name: 'Check' }).click();
}

// z = 3sqrt(3) + 3i, principal range: 6e^(i pi/6)
const SQRT3_PLUS_I = '.q[data-answers="(6, pi/6)"]';
// z = 2 - 2i with 0 <= theta < 2 pi: 2sqrt(2) e^(i 7pi/4)
const POSITIVE_RANGE = '.q[data-answers="(2sqrt(2), 7pi/4)"]';
// z = -4: 4 e^(i pi)
const NEGATIVE_REAL = '.q[data-answers="(4, pi)"]';
// every argument of -1: pi + 2k pi
const GENERAL_ARGUMENT = '.q[data-angle-range="general"][data-answers="pi"]';

test.describe('the exponential form page marks answers as it promises', () => {
  test.beforeEach(async ({ page }) => { await page.goto(PAGE_PATH); });

  test('an exponential-form answer is marked right however it is typed, and a slip gets its own message', async ({ page }) => {
    const q = page.locator(SQRT3_PLUS_I).first();
    for (const typed of ['6e^(i pi/6)', '(6, pi/6)', '6(cos(pi/6)+isin(pi/6))']) {
      await answer(page, q, typed);
      await expect(q, typed).toHaveClass(/q-correct/);
      await reloadFresh(page);
    }
    await answer(page, q, '6e^(i pi/3)');
    await expect(q).not.toHaveClass(/q-correct/);
    await expect(q.locator('.q-feedback')).toContainText('divided the real part by the imaginary part');
  });

  test('the right angle in the wrong range gets the page\'s own message', async ({ page }) => {
    const negativeReal = page.locator(NEGATIVE_REAL).first();
    await answer(page, negativeReal, '4e^(-i pi)');
    await expect(negativeReal).not.toHaveClass(/q-correct/);
    await expect(negativeReal.locator('.q-feedback')).toContainText('is not in the range');
    await answer(page, negativeReal, '4e^(i pi)');
    await expect(negativeReal).toHaveClass(/q-correct/);
    const positive = page.locator(POSITIVE_RANGE).first();
    await answer(page, positive, '2sqrt(2)e^(-i pi/4)');
    await expect(positive).not.toHaveClass(/q-correct/);
    await expect(positive.locator('.q-feedback')).toContainText('Add a whole turn');
    await answer(page, positive, '2sqrt(2)e^(i 7pi/4)');
    await expect(positive).toHaveClass(/q-correct/);
  });

  test('every argument is typed with its whole turns', async ({ page }) => {
    const q = page.locator(GENERAL_ARGUMENT).first();
    await answer(page, q, 'pi');
    await expect(q).not.toHaveClass(/q-correct/);
    await answer(page, q, 'pi+2kpi');
    await expect(q).toHaveClass(/q-correct/);
  });

  test('a figure question shows one labelled point and its title does not give the answer away', async ({ page }) => {
    const q = page.locator('.q', { hasText: 'The Argand diagram shows the complex number' }).first();
    await expect(q.locator('.argand-point')).toHaveCount(1);
    expect(await q.locator('svg title').first().textContent()).toBe('An Argand diagram with one point labelled z');
    await answer(page, q, '2sqrt(2)e^(-i 3pi/4)');
    await expect(q).toHaveClass(/q-correct/);
  });

  test('a multiple-choice option explains itself, then the right one is marked', async ({ page }) => {
    const q = page.locator('.q[data-type="mc"]', { hasText: 'Which labelled point is' }).first();
    await q.getByRole('button', { name: 'B', exact: true }).click();
    await expect(q.locator('.q-feedback.oops')).toContainText('below the real axis');
    await q.getByRole('button', { name: 'C', exact: true }).click();
    await expect(q).toHaveClass(/q-correct/);
  });

  test('a written part shows its mark scheme when asked, and every exam part has one with M, A or B marks', async ({ page }) => {
    const proof = page.locator('.exam-section .q[data-type="show"]').first();
    await expect(proof.locator('.markscheme')).toBeHidden();
    await proof.getByRole('button', { name: /show me the mark scheme/ }).click();
    await expect(proof.locator('.markscheme')).toBeVisible();
    const schemes = await page.locator('.exam-section .markscheme').evaluateAll((nodes) => nodes.map((node) => node.textContent ?? ''));
    expect(schemes.length).toBeGreaterThanOrEqual(10);
    for (const scheme of schemes) expect(scheme).toMatch(/\b[MAB]1\b/);
  });
});

test.describe('the maths is drawn and the page is navigable', () => {
  test('every equation has a plain-text alternative', async ({ page }) => {
    await page.goto(PAGE_PATH);
    const alternatives = await page.locator('main math').evaluateAll((nodes) => nodes.map((node) => node.getAttribute('alttext') ?? ''));
    expect(alternatives.length).toBeGreaterThan(400);
    expect(alternatives.filter((text) => text.trim() === '')).toEqual([]);
    await expect(page.locator('main math mfrac').first()).toBeAttached();
    await expect(page.locator('main math msup').first()).toBeAttached();
  });

  test('"Skip to the lesson" goes to the first lesson heading', async ({ page }) => {
    await page.goto(PAGE_PATH);
    await page.getByRole('link', { name: 'Skip to the lesson' }).click();
    await expect(page).toHaveURL(/#s-1-euler-s-formula$/);
    await expect(page.locator('#s-1-euler-s-formula')).toBeVisible();
  });

  test('the topic it builds on is linked and opens', async ({ page }) => {
    await page.goto(PAGE_PATH);
    await expect(page.locator('a[href="argand-modulus-argument.html"]').first()).toBeVisible();
    expect((await page.request.get('/courses/further-pure/argand-modulus-argument.html')).ok()).toBe(true);
  });

  test('the "How to type" list comes before the first exponential-form question, and no id is used twice', async ({ page }) => {
    await page.goto(PAGE_PATH);
    const boxTop = (await page.locator('#how-to-type').boundingBox())!.y;
    const firstModArg = (await page.locator('.q[data-mode="modarg"]').first().boundingBox())!.y;
    expect(boxTop).toBeLessThan(firstModArg);
    const seen = new Map<string, number>();
    for (const found of BUILT.matchAll(/\sid="([^"]+)"/g)) seen.set(found[1], (seen.get(found[1]) ?? 0) + 1);
    expect([...seen].filter(([, count]) => count > 1)).toEqual([]);
  });
});

test.describe('the page is accessible in the states a student sees', () => {
  test('light, dark and 320px wide, with the recap and every faded example open', async ({ page }) => {
    test.setTimeout(150_000);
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

  test('every worked solution, hint and mark scheme fits a 320px screen without sideways scrolling', async ({ page }) => {
    test.setTimeout(150_000);
    await page.setViewportSize({ width: 320, height: 640 });
    await page.goto(PAGE_PATH);
    await page.addStyleTag({ content: '.solution,.markscheme,.ladder,.wrong{display:block !important}' });
    await page.locator('details').evaluateAll((nodes) => nodes.forEach((node) => node.setAttribute('open', '')));
    expect(await page.evaluate(() => document.documentElement.scrollWidth)).toBeLessThanOrEqual(320);
  });

  test('after a wrong answer, a hint, and a right answer, in light and dark', async ({ page }) => {
    test.setTimeout(150_000);
    for (const scheme of ['light', 'dark'] as const) {
      await page.emulateMedia({ colorScheme: scheme });
      await openFresh(page, PAGE_PATH);
      const q = page.locator(POSITIVE_RANGE).first();
      await answer(page, q, '2sqrt(2)e^(-i pi/4)');
      await q.getByRole('button', { name: /clue/i }).first().click();
      expect(await violations(page), `${scheme}: wrong range and a hint`).toEqual([]);
      await answer(page, q, '2sqrt(2)e^(i 7pi/4)');
      await expect(q).toHaveClass(/q-correct/);
      expect(await violations(page), `${scheme}: right answer`).toEqual([]);
    }
  });

  test('after a wrong multiple-choice option and a revealed mark scheme, in light and dark', async ({ page }) => {
    test.setTimeout(150_000);
    for (const scheme of ['light', 'dark'] as const) {
      await page.emulateMedia({ colorScheme: scheme });
      await openFresh(page, PAGE_PATH);
      const q = page.locator('.q[data-type="mc"]', { hasText: 'Which labelled point is' }).first();
      await q.getByRole('button', { name: 'B', exact: true }).click();
      const proof = page.locator('.exam-section .q[data-type="show"]').first();
      await proof.getByRole('button', { name: /show me the mark scheme/ }).click();
      expect(await violations(page), `${scheme}: wrong option and a mark scheme`).toEqual([]);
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

test.describe('the lesson figures are legible', () => {
  // no label may overlap another or be crossed by a line or curve; a tick number may touch its own axis and tick
  for (const figureId of ['complex-exponential-form-half-angle']) {
    for (const viewport of [{ width: 1280, height: 800 }, { width: 320, height: 640 }]) {
      test(`${figureId}: no label touches a line, a curve or another label at ${viewport.width}px`, async ({ page }) => {
        await page.setViewportSize(viewport);
        await page.goto(PAGE_PATH);
        const figure = page.locator(`svg[aria-labelledby^="${figureId}-t "]`);
        await expect(figure).toHaveCount(1);
        await figure.scrollIntoViewIfNeeded();
        await figure.screenshot({ path: test.info().outputPath(`${figureId}-${viewport.width}.png`) });
        const problems = await figure.evaluate((svg) => {
          const boxes = [...svg.querySelectorAll('text')].map((node) => {
            const box = (node as SVGTextElement).getBBox();
            return { words: node.textContent ?? '', left: box.x, right: box.x + box.width, top: box.y, bottom: box.y + box.height };
          });
          const found: string[] = [];
          boxes.forEach((box, index) => boxes.slice(index + 1).forEach((other) => {
            if (box.left < other.right && other.left < box.right && box.top < other.bottom && other.top < box.bottom) found.push(`"${box.words}" overlaps "${other.words}"`);
          }));
          for (const geometry of svg.querySelectorAll('path, line:not(.grid)')) {
            const shape = geometry as SVGGeometryElement;
            const length = shape.getTotalLength();
            const ownAxis = shape.classList.contains('tick') || shape.classList.contains('axis');
            for (let step = 0; step <= 600; step += 1) {
              const point = shape.getPointAtLength((length * step) / 600);
              for (const box of boxes) {
                if (ownAxis && /^(\u2212?[0-9]+i?|\u2212?i|O)$/.test(box.words)) continue;
                if (point.x >= box.left && point.x <= box.right && point.y >= box.top && point.y <= box.bottom) found.push(`"${box.words}" is crossed by a ${shape.getAttribute('class') ?? shape.tagName}`);
              }
            }
          }
          return [...new Set(found)];
        });
        expect(problems).toEqual([]);
      });
    }
  }
});
