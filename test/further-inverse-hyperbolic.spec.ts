import AxeBuilder from '@axe-core/playwright';
import { servedHref } from '../scripts/clean-links.mjs';
import { readFileSync } from 'node:fs';
import { join } from 'node:path';
import type { Page } from '@playwright/test';
import { test, expect } from './support/fixtures';
import { openFresh, reloadFresh } from './support/reload-fresh';

// The Further Pure "Inverse hyperbolic functions" page in a real browser: typed answers are marked as the page promises (any equal
// number, any spelling of an inverse function), the author's own message shows for a common slip, two figures are drawn from the
// inverse functions, a multiple-choice option (picked by its written letter, because the on-screen order is shuffled) explains
// itself, a "Now you finish it" blank is marked, a written part shows its mark scheme, the page is accessible in the states a
// student really sees, light and dark and at 320px, and nothing is asked of another website.
// The answers themselves are recomputed from the printed questions in test-unit/further-inverse-hyperbolic.test.mjs.
const PAGE_PATH = '/courses/further-pure/inverse-hyperbolic.html';
const TAGS = ['wcag2a', 'wcag2aa', 'wcag21a', 'wcag21aa'];
const BUILT = readFileSync(join(__dirname, '..', 'public', 'courses', 'further-pure', 'inverse-hyperbolic.html'), 'utf8');

async function violations(page: Page) {
  const results = await new AxeBuilder({ page }).withTags(TAGS).analyze();
  return results.violations.map((v) => `${v.id}: ${v.help} (${v.nodes.length}) ${v.nodes[0]?.target.join(' ')}`);
}

async function answer(page: Page, question: ReturnType<Page['locator']>, typed: string) {
  await question.getByLabel('Your answer').fill(typed);
  await question.getByRole('button', { name: 'Check' }).click();
}

// arsinh(x) = ln(7/2) gives x = 45/28 (and 45/14 forgets to halve); arsinh(sqrt 35) is 2.478; "x = 3cosh(t), write t in terms of x" is the one
// question that is typed as a formula; "Which statement about arcosh(x) is true?" is a multiple-choice question
const ARSINH_OF_X_IS_LN_SEVEN_HALVES = '.q[data-answers="45/28"]';
const ARSINH_SQRT_THIRTY_FIVE = '.q[data-answers="2.478"]';
const NAME_QUESTION = '.q[data-mode="exact"]';
const ARCOSH_CHOICE = '.q[data-type="mc"]';

test.describe('the Inverse hyperbolic functions page marks answers as it promises', () => {
  test.beforeEach(async ({ page }) => { await page.goto(PAGE_PATH); });

  test('a value is marked right however it is written, and a forgotten halving gets its own message', async ({ page }) => {
    const q = page.locator(ARSINH_OF_X_IS_LN_SEVEN_HALVES);
    await expect(q).toHaveCount(1);
    await answer(page, q, '45/14');
    await expect(q).not.toHaveClass(/q-correct/);
    await expect(q.locator('.q-feedback')).toContainText('did not halve');
    for (const typed of ['45/28', '90/56', '1 17/28']) {
      await answer(page, q, typed);
      await expect(q, typed).toHaveClass(/q-correct/);
      await reloadFresh(page);
    }
  });

  test('an inverse function is marked right in each spelling, and a different function gets its message', async ({ page }) => {
    const q = page.locator(NAME_QUESTION);
    await expect(q).toHaveCount(1);
    await answer(page, q, 'sinh^-1(x/3)');
    await expect(q).not.toHaveClass(/q-correct/);
    await expect(q.locator('.q-feedback')).toContainText('undoes');
    for (const typed of ['cosh^-1(x/3)', 'cosh^(-1)(x/3)', 'arcosh(x/3)', 'arccosh(x/3)', 'cosh^-1 (x/3)']) {
      await answer(page, q, typed);
      await expect(q, typed).toHaveClass(/q-correct/);
      await reloadFresh(page);
    }
    await answer(page, q, '1/cosh(x/3)');
    await expect(q).not.toHaveClass(/q-correct/);
    await expect(q.locator('.q-feedback')).toContainText('reciprocal');
  });

  test('a decimal is marked right to 3 decimal places, and a wrong one is not', async ({ page }) => {
    const q = page.locator(ARSINH_SQRT_THIRTY_FIVE);
    await expect(q).toHaveCount(1);
    await answer(page, q, '1.778');
    await expect(q).not.toHaveClass(/q-correct/);
    await expect(q.locator('.q-feedback')).toContainText('logarithm of the input alone');
    await answer(page, q, '2.478');
    await expect(q).toHaveClass(/q-correct/);
  });

  test('a multiple-choice question explains a wrong option, then the right one is marked', async ({ page }) => {
    const q = page.locator(ARCOSH_CHOICE, { hasText: 'Which statement about' }).first();
    let wrongClicks = 0;
    for (const letter of ['A', 'B', 'C']) {
      await q.locator(`.mc button[data-letter="${letter}"]`).click();
      if (await q.evaluate((node) => node.classList.contains('q-correct'))) break;
      wrongClicks += 1;
      await expect(q.locator('.q-feedback.oops')).toBeVisible();
      await expect(q.locator('.q-feedback.oops')).not.toBeEmpty();
    }
    await expect(q).toHaveClass(/q-correct/);
    expect(wrongClicks).toBeLessThanOrEqual(2);
  });

  test('the two graphs are drawn, with their marked points and titles that say what they are', async ({ page }) => {
    const first = page.locator('figure', { hasText: 'is the reflection of' }).first();
    await expect(first.locator('svg circle.pt')).toHaveCount(2);
    expect(await first.locator('svg title').first().textContent()).toContain('inverse sinh');
    const second = page.locator('figure', { hasText: 'is not part of' }).first();
    await expect(second.locator('svg circle.pt')).toHaveCount(1);
    expect(await second.locator('svg title').first().textContent()).toContain('inverse cosh');
  });

  test('a "Now you finish it" blank marks a right and a wrong entry, and "Check my answer" opens', async ({ page }) => {
    const faded = page.locator('.worked.faded').first();
    const blanks = faded.locator('input.blank-input');
    await blanks.nth(0).fill('1/4');
    await blanks.nth(1).fill('2');
    await faded.getByRole('button', { name: 'Check' }).click();
    await expect(blanks.nth(0)).toHaveClass(/blank-right/);
    await expect(blanks.nth(1)).toHaveClass(/blank-wrong/);
    await blanks.nth(1).fill('4');
    await faded.getByRole('button', { name: 'Check' }).click();
    await expect(blanks.nth(1)).toHaveClass(/blank-right/);
    await expect(faded.locator('details.check-line')).toHaveAttribute('open', '');
  });

  test('a written part shows its mark scheme when asked, and every exam part has one with M, A or B marks', async ({ page }) => {
    const proof = page.locator('.exam-section .q[data-type="show"]').first();
    await expect(proof.locator('.markscheme')).toBeHidden();
    await proof.getByRole('button', { name: /show me the mark scheme/ }).click();
    await expect(proof.locator('.markscheme')).toBeVisible();
    const schemes = await page.locator('.exam-section .markscheme').evaluateAll((nodes) => nodes.map((node) => node.textContent ?? ''));
    expect(schemes.length).toBeGreaterThanOrEqual(12);
    for (const scheme of schemes) expect(scheme).toMatch(/\b[MAB]1\b/);
  });
});

test.describe('the maths is drawn and the page is navigable', () => {
  test('fractions and roots are drawn as maths and every equation has a plain-text alternative', async ({ page }) => {
    await page.goto(PAGE_PATH);
    const alternatives = await page.locator('main math').evaluateAll((nodes) => nodes.map((node) => node.getAttribute('alttext') ?? ''));
    expect(alternatives.length).toBeGreaterThan(500);
    expect(alternatives.filter((text) => text.trim() === '')).toEqual([]);
    await expect(page.locator('main math mfrac').first()).toBeAttached();
    await expect(page.locator('main math msqrt').first()).toBeAttached();
  });

  test('sinh, cosh, tanh, arsinh and arcsinh are drawn as upright words, not as separate italic letters', async ({ page }) => {
    await page.goto(PAGE_PATH);
    for (const word of ['sinh', 'cosh', 'tanh', 'arsinh', 'arcsinh']) await expect(page.locator('main math mi[mathvariant="normal"]', { hasText: new RegExp(`^${word}$`) }).first()).toBeAttached();
  });

  test('"Skip to the lesson" goes to the first lesson heading', async ({ page }) => {
    await page.goto(PAGE_PATH);
    await page.getByRole('link', { name: 'Skip to the lesson' }).click();
    await expect(page).toHaveURL(/#s-1-inverse-sinh-cosh-and-tanh$/);
    await expect(page.locator('#s-1-inverse-sinh-cosh-and-tanh')).toBeVisible();
  });

  test('the topics it builds on are linked and open', async ({ page }) => {
    await page.goto(PAGE_PATH);
    for (const [href, path] of [['hyperbolic-functions.html', '/courses/further-pure/hyperbolic-functions.html'], ['../a-level/quadratics.html', '/courses/a-level/quadratics.html']]) {
      await expect(page.locator(`a[href="${servedHref(`${href}`, () => true)}"]`).first()).toBeVisible();
      expect((await page.request.get(path)).ok(), path).toBe(true);
    }
  });

  test('the "How to type" list comes before the first typed question, and no id is used twice', async ({ page }) => {
    await page.goto(PAGE_PATH);
    const boxTop = (await page.locator('#how-to-type').boundingBox())!.y;
    const firstTyped = (await page.locator('.q[data-answers]').first().boundingBox())!.y;
    expect(boxTop).toBeLessThan(firstTyped);
    const seen = new Map<string, number>();
    for (const found of BUILT.matchAll(/\sid="([^"]+)"/g)) seen.set(found[1], (seen.get(found[1]) ?? 0) + 1);
    expect([...seen].filter(([, count]) => count > 1)).toEqual([]);
  });
});

test.describe('the figures are legible', () => {
  // for every text element of each figure: no other text box overlaps it, and no sampled point of any line or curve lies inside it
  for (const figureId of ['inverse-hyperbolic-cosh-twice', 'inverse-hyperbolic-kept-half', 'inverse-hyperbolic-arcosh-graph', 'inverse-hyperbolic-artanh-graph']) {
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
          for (const geometry of svg.querySelectorAll('path, line:not(.grid)')) { // the light grid runs behind every tick number by design
            const shape = geometry as SVGGeometryElement;
            const length = shape.getTotalLength();
            for (let step = 0; step <= 600; step += 1) {
              const point = shape.getPointAtLength((length * step) / 600);
              for (const box of boxes) {
                if (point.x >= box.left && point.x <= box.right && point.y >= box.top && point.y <= box.bottom) found.push(`"${box.words}" is crossed by a ${shape.getAttribute("class") ?? shape.tagName} near ${Math.round(point.x / 40) * 40},${Math.round(point.y / 40) * 40}`);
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
      const q = page.locator(ARSINH_OF_X_IS_LN_SEVEN_HALVES);
      await answer(page, q, '45/14');
      await q.getByRole('button', { name: /clue/i }).first().click();
      expect(await violations(page), `${scheme}: wrong answer and a hint`).toEqual([]);
      await answer(page, q, '45/28');
      await expect(q).toHaveClass(/q-correct/);
      expect(await violations(page), `${scheme}: right answer`).toEqual([]);
    }
  });

  test('after a wrong multiple-choice option and a revealed mark scheme, in light and dark', async ({ page }) => {
    test.setTimeout(150_000);
    for (const scheme of ['light', 'dark'] as const) {
      await page.emulateMedia({ colorScheme: scheme });
      await openFresh(page, PAGE_PATH);
      const q = page.locator(ARCOSH_CHOICE, { hasText: 'Which statement about' }).first();
      for (const letter of ['A', 'B', 'C']) {
        await q.locator(`.mc button[data-letter="${letter}"]`).click();
        if (await q.locator('.q-feedback.oops').isVisible()) break;
        if (await q.evaluate((node) => node.classList.contains('q-correct'))) break;
      }
      const proof = page.locator('.exam-section .q[data-type="show"]').first();
      await proof.getByRole('button', { name: /show me the mark scheme/ }).click();
      expect(await violations(page), `${scheme}: an option and a mark scheme`).toEqual([]);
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
