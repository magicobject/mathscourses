import AxeBuilder from '@axe-core/playwright';
import { servedHref } from '../scripts/clean-links.mjs';
import { readFileSync } from 'node:fs';
import { join } from 'node:path';
import type { Page } from '@playwright/test';
import { test, expect } from './support/fixtures';
import { openFresh, reloadFresh } from './support/reload-fresh';

// The Further Pure "First-order linear equations" page in a real browser: typed answers are marked as the page promises (any equal
// number, any accepted way of writing a general solution), the author's own message shows for a common slip, two figures are drawn
// from the solutions, a multiple-choice option (picked by its written letter, because the on-screen order is shuffled) explains
// itself, a "Now you finish it" blank is marked, a written part shows its mark scheme, the page is accessible in the states a
// student really sees, light and dark and at 320px, and nothing is asked of another website.
// The answers themselves are recomputed from the printed questions in test-unit/further-integrating-factor.test.mjs.
const PAGE_PATH = '/courses/further-pure/integrating-factor.html';
const TAGS = ['wcag2a', 'wcag2aa', 'wcag21a', 'wcag21aa'];
const BUILT = readFileSync(join(__dirname, '..', 'public', 'courses', 'further-pure', 'integrating-factor.html'), 'utf8');

async function violations(page: Page) {
  const results = await new AxeBuilder({ page }).withTags(TAGS).analyze();
  return results.violations.map((v) => `${v.id}: ${v.help} (${v.nodes.length}) ${v.nodes[0]?.target.join(' ')}`);
}

async function answer(page: Page, question: ReturnType<Page['locator']>, typed: string) {
  await question.getByLabel('Your answer').fill(typed);
  await question.getByRole('button', { name: 'Check' }).click();
}

// "general solution of dy/dx + 5y = 15" is typed as a formula (3 + c e^(-5x)); the question with the key 8/5 is a fraction;
// the question with the key 2.736 is a decimal; "why does the c come multiplied by" is a multiple-choice question
const GENERAL_SOLUTION = '.q[data-mode="exact"][data-answers^="3+ce^(-5x)"]';
const FRACTION_QUESTION = '.q[data-answers="8/5"]';
const DECIMAL_QUESTION = '.q[data-answers="2.736"]';
const CONSTANT_CHOICE = '.q[data-type="mc"]';

test.describe('the First-order linear equations page marks answers as it promises', () => {
  test.beforeEach(async ({ page }) => { await page.goto(PAGE_PATH); });

  test('a general solution is marked right in each accepted form, and a constant added after dividing gets its own message', async ({ page }) => {
    const q = page.locator(GENERAL_SOLUTION);
    await expect(q).toHaveCount(1);
    await answer(page, q, '3+c');
    await expect(q).not.toHaveClass(/q-correct/);
    await expect(q.locator('.q-feedback')).toContainText('added after dividing');
    for (const typed of ['3+ce^(-5x)', 'ce^(-5x)+3', '3+Ce^(-5x)', '3+Ae^(-5x)']) {
      await answer(page, q, typed);
      await expect(q, typed).toHaveClass(/q-correct/);
      await reloadFresh(page);
    }
    await answer(page, q, '3+ce^(5x)');
    await expect(q).not.toHaveClass(/q-correct/);
    await expect(q.locator('.q-feedback')).toContainText('wrong sign');
  });

  test('a fraction is marked right however it is written, and forgetting to divide gets its own message', async ({ page }) => {
    const q = page.locator(FRACTION_QUESTION);
    await expect(q).toHaveCount(1);
    await answer(page, q, '8');
    await expect(q).not.toHaveClass(/q-correct/);
    await expect(q.locator('.q-feedback')).toContainText('did not divide by the new power');
    for (const typed of ['8/5', '16/10', '1 3/5']) {
      await answer(page, q, typed);
      await expect(q, typed).toHaveClass(/q-correct/);
      await reloadFresh(page);
    }
  });

  test('a decimal is marked right to 3 decimal places, and the constant added after dividing is named', async ({ page }) => {
    const q = page.locator(DECIMAL_QUESTION);
    await expect(q).toHaveCount(1);
    await answer(page, q, '4');
    await expect(q).not.toHaveClass(/q-correct/);
    await expect(q.locator('.q-feedback')).toContainText('added after dividing');
    await answer(page, q, '2.736');
    await expect(q).toHaveClass(/q-correct/);
  });

  test('a multiple-choice question explains a wrong option, then the right one is marked', async ({ page }) => {
    const q = page.locator(CONSTANT_CHOICE, { hasText: 'why does the' }).first();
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
    const first = page.locator('figure', { hasText: 'closing in on the dotted line' }).first();
    await expect(first.locator('svg circle.pt')).toHaveCount(1);
    expect(await first.locator('svg title').first().textContent()).toContain('solution curves');
    const second = page.locator('figure', { hasText: 'steady infusion' }).first();
    await expect(second.locator('svg circle.pt')).toHaveCount(1);
    expect(await second.locator('svg title').first().textContent()).toContain('drug infusion');
  });

  test('a "Now you finish it" blank marks a right and a wrong entry, and "Check my answer" opens', async ({ page }) => {
    const faded = page.locator('.worked.faded').first();
    const blanks = faded.locator('input.blank-input');
    await blanks.nth(0).fill('5');
    await blanks.nth(1).fill('30');
    await faded.getByRole('button', { name: 'Check' }).click();
    await expect(blanks.nth(0)).toHaveClass(/blank-right/);
    await expect(blanks.nth(1)).toHaveClass(/blank-wrong/);
    await blanks.nth(1).fill('32');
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
  test('fractions and powers are drawn as maths and every equation has a plain-text alternative', async ({ page }) => {
    await page.goto(PAGE_PATH);
    const alternatives = await page.locator('main math').evaluateAll((nodes) => nodes.map((node) => node.getAttribute('alttext') ?? ''));
    expect(alternatives.length).toBeGreaterThan(500);
    expect(alternatives.filter((text) => text.trim() === '')).toEqual([]);
    await expect(page.locator('main math mfrac').first()).toBeAttached();
    await expect(page.locator('main math msup').first()).toBeAttached();
  });

  test('ln is drawn as an upright word, not as two separate italic letters', async ({ page }) => {
    await page.goto(PAGE_PATH);
    await expect(page.locator('main math mi[mathvariant="normal"]', { hasText: /^ln$/ }).first()).toBeAttached();
  });

  test('"Skip to the lesson" goes to the first lesson heading', async ({ page }) => {
    await page.goto(PAGE_PATH);
    await page.getByRole('link', { name: 'Skip to the lesson' }).click();
    await expect(page).toHaveURL(/#s-1-standard-form-and-integrating-factor$/);
    await expect(page.locator('#s-1-standard-form-and-integrating-factor')).toBeVisible();
  });

  test('the topics it builds on are linked and open', async ({ page }) => {
    await page.goto(PAGE_PATH);
    for (const [href, path] of [['../a-level/differential-equations.html', '/courses/a-level/differential-equations.html'], ['../a-level/differentiation-rules.html', '/courses/a-level/differentiation-rules.html'], ['../a-level/integration-parts.html', '/courses/a-level/integration-parts.html']]) {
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
      const q = page.locator(FRACTION_QUESTION);
      await answer(page, q, '8');
      await q.getByRole('button', { name: /clue/i }).first().click();
      expect(await violations(page), `${scheme}: wrong answer and a hint`).toEqual([]);
      await answer(page, q, '8/5');
      await expect(q).toHaveClass(/q-correct/);
      expect(await violations(page), `${scheme}: right answer`).toEqual([]);
    }
  });

  test('after a wrong multiple-choice option and a revealed mark scheme, in light and dark', async ({ page }) => {
    test.setTimeout(150_000);
    for (const scheme of ['light', 'dark'] as const) {
      await page.emulateMedia({ colorScheme: scheme });
      await openFresh(page, PAGE_PATH);
      const q = page.locator(CONSTANT_CHOICE, { hasText: 'why does the' }).first();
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

test.describe('the lesson figures are legible', () => {
  // no label may overlap another or be crossed by a line or curve; a tick number may touch its own axis and tick
  for (const figureId of ['integrating-factor-tank']) {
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
