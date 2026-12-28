import AxeBuilder from '@axe-core/playwright';
import { servedHref } from '../scripts/clean-links.mjs';
import { readFileSync } from 'node:fs';
import { join } from 'node:path';
import type { Page } from '@playwright/test';
import { test, expect } from './support/fixtures';
import { openFresh } from './support/reload-fresh';

// The Further Pure "Maclaurin series" page in a real browser: typed answers are marked as the page promises (a fraction, a
// decimal and a whole number), the author's own messages show for the common slips, a multiple-choice option (picked by its
// written letter, because the on-screen order is shuffled) explains itself, a faded example marks its blanks, a written
// answer shows its mark scheme, factorials are drawn as maths and not as "not equal" signs, the page is accessible in the
// states a student really sees (hints, wrong-answer messages, the recap, the "check my answer" lines), light and dark and at
// 320px, and nothing is asked of another website. The answers themselves are recomputed in
// test-unit/further-maclaurin.test.mjs.
const PAGE_PATH = '/courses/further-pure/maclaurin.html';
const TAGS = ['wcag2a', 'wcag2aa', 'wcag21a', 'wcag21aa'];
const BUILT = readFileSync(join(__dirname, '..', 'public', 'courses', 'further-pure', 'maclaurin.html'), 'utf8');

async function violations(page: Page) {
  const results = await new AxeBuilder({ page }).withTags(TAGS).analyze();
  return results.violations.map((v) => `${v.id}: ${v.help} (${v.nodes.length}) ${v.nodes[0]?.target.join(' ')}`);
}

async function answer(question: ReturnType<Page['locator']>, typed: string) {
  await question.getByLabel('Your answer').fill(typed);
  await question.getByRole('button', { name: 'Check' }).click();
}

// the x^4 coefficient of e^x (1/24); the x^3 coefficient of (1 + x)^(3/2) (-1/16); 5! over 3!; the coefficient choice; the ln 2.5 choice
const EXPONENTIAL_COEFFICIENT = '.q[data-answers="1/24"]';
const SQUARE_ROOT_COEFFICIENT = '.q[data-answers="-1/16"]';
const FACTORIAL_QUOTIENT = '.q[data-answers="20"]';
const WHICH_COEFFICIENT = { hasText: 'Which is the coefficient of' };
const WHY_NOT_LN_TWO_AND_A_HALF = { hasText: 'not be used with' };

test.describe('the Maclaurin page marks answers as it promises', () => {
  test.beforeEach(async ({ page }) => { await page.goto(PAGE_PATH); });

  test('a fraction is marked right, and dividing by 4 in place of 4 factorial gets its own message', async ({ page }) => {
    const q = page.locator(EXPONENTIAL_COEFFICIENT).first();
    await answer(q, '1/4');
    await expect(q).not.toHaveClass(/q-correct/);
    await expect(q.locator('.q-feedback')).toContainText('divides by 4 only');
    await answer(q, '1/24');
    await expect(q).toHaveClass(/q-correct/);
  });

  test('a decimal is accepted as the same number as a fraction', async ({ page }) => {
    const q = page.locator(SQUARE_ROOT_COEFFICIENT).first();
    await answer(q, '-0.0625');
    await expect(q).toHaveClass(/q-correct/);
  });

  test('a negative fraction is accepted, and the sign slip gets its own message', async ({ page }) => {
    const q = page.locator('.q[data-answers="-35/16"]').first();
    await answer(q, '35/16');
    await expect(q.locator('.q-feedback')).toContainText('wrong sign');
    await answer(q, '-35/16');
    await expect(q).toHaveClass(/q-correct/);
  });

  test('a factorial question with two slips gives the message for the slip typed', async ({ page }) => {
    const q = page.locator(FACTORIAL_QUOTIENT).first();
    await answer(q, '2');
    await expect(q.locator('.q-feedback')).toContainText('not the same as subtracting');
    await answer(q, '40');
    await expect(q.locator('.q-feedback')).toContainText('divides');
    await answer(q, '20');
    await expect(q).toHaveClass(/q-correct/);
  });

  test('a multiple-choice option explains a wrong choice, then the right one is marked', async ({ page }) => {
    const q = page.locator('.q[data-type="mc"]', WHICH_COEFFICIENT).first();
    await q.locator('.mc button[data-letter="B"]').click();
    await expect(q.locator('.q-feedback.oops')).toContainText('divides by r factorial');
    await q.locator('.mc button[data-letter="A"]').click();
    await expect(q).toHaveClass(/q-correct/);
  });

  test('the "x = 1.5 for ln 2.5" question says the problem is the range, not the number of terms', async ({ page }) => {
    const q = page.locator('.q[data-type="mc"]', WHY_NOT_LN_TWO_AND_A_HALF).first();
    await q.locator('.mc button[data-letter="C"]').click();
    await expect(q.locator('.q-feedback.oops')).toContainText('infinitely many terms');
    await q.locator('.mc button[data-letter="A"]').click();
    await expect(q).toHaveClass(/q-correct/);
  });

  test('a "Now you finish it" blank marks a right and a wrong entry, and "Check my answer" opens', async ({ page }) => {
    const faded = page.locator('.worked.faded').first();
    const blanks = faded.locator('input.blank-input');
    await expect(blanks).toHaveCount(4);
    await blanks.nth(0).fill('4');
    await blanks.nth(1).fill('9');
    await faded.getByRole('button', { name: 'Check' }).click();
    await expect(blanks.nth(0)).toHaveClass(/blank-right/);
    await expect(blanks.nth(1)).toHaveClass(/blank-wrong/);
    await blanks.nth(1).fill('8');
    await blanks.nth(2).fill('2');
    await blanks.nth(3).fill('6');
    await faded.getByRole('button', { name: 'Check' }).click();
    await expect(blanks.nth(1)).toHaveClass(/blank-right/);
    await expect(faded.locator('details.check-line')).toHaveAttribute('open', '');
  });

  test('a written answer shows its mark scheme when asked, and every exam part has one with M, A or B marks', async ({ page }) => {
    const written = page.locator('.exam-section .q[data-type="show"]').first();
    await expect(written.locator('.markscheme')).toBeHidden();
    await written.getByRole('button', { name: /show me the mark scheme/ }).click();
    await expect(written.locator('.markscheme')).toBeVisible();
    const schemes = await page.locator('.exam-section .markscheme').evaluateAll((nodes) => nodes.map((node) => node.textContent ?? ''));
    expect(schemes.length).toBeGreaterThanOrEqual(14);
    for (const scheme of schemes) expect(scheme).toMatch(/\b[MAB]1\b/);
  });
});

test.describe('the maths is drawn and the page is navigable', () => {
  test('the sine figure is drawn with a title, a description and a key naming each curve', async ({ page }) => {
    await page.goto(PAGE_PATH);
    const figure = page.locator('figure:has(#maclaurin-sine-t)');
    await expect(figure).toHaveCount(1);
    await expect(figure.locator('svg title')).toHaveText(/sin x/);
    await expect(figure.locator('svg desc')).toHaveText(/degree 5/);
    await expect(figure.locator('svg .key-row')).toHaveCount(4);
  });

  test('a quotient of factorials is drawn as a fraction, and no factorial is drawn as a "not equal" sign', async ({ page }) => {
    await page.goto(PAGE_PATH);
    const quotient = page.locator(FACTORIAL_QUOTIENT).first();
    await expect(quotient.locator('.qtext math mfrac').first()).toBeVisible();
    expect((await quotient.locator('.qtext math').first().getAttribute('alttext')) ?? '').toContain('!');
    expect(BUILT).not.toMatch(new RegExp(`${String.fromCharCode(0x2260)}|&ne;|&#8800;`));
  });

  test('"Skip to the lesson" goes to the first lesson heading', async ({ page }) => {
    await page.goto(PAGE_PATH);
    await page.getByRole('link', { name: 'Skip to the lesson' }).click();
    await expect(page).toHaveURL(/#s-1-building-a-series-from-derivatives$/);
    await expect(page.locator('#s-1-building-a-series-from-derivatives')).toBeVisible();
  });

  test('the topics it builds on are linked and open', async ({ page }) => {
    await page.goto(PAGE_PATH);
    for (const [href, path] of [
      ['../a-level/differentiation-rules.html', '/courses/a-level/differentiation-rules.html'],
      ['../a-level/binomial-general.html', '/courses/a-level/binomial-general.html'],
    ]) {
      await expect(page.locator(`a[href="${servedHref(`${href}`, () => true)}"]`).first()).toBeVisible();
      expect((await page.request.get(path)).ok(), path).toBe(true);
    }
  });

  test('no id is used twice, and the page has no grid for typing a matrix', async ({ page }) => {
    await page.goto(PAGE_PATH);
    await expect(page.locator('.q[data-mode="matrix"]')).toHaveCount(0);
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

  test('every worked solution, series and mark scheme fits a 320px screen without sideways scrolling', async ({ page }) => {
    await page.setViewportSize({ width: 320, height: 640 });
    await page.goto(PAGE_PATH);
    await page.addStyleTag({ content: '.solution,.markscheme{display:block !important}' });
    await page.locator('details').evaluateAll((nodes) => nodes.forEach((node) => node.setAttribute('open', '')));
    expect(await page.evaluate(() => document.documentElement.scrollWidth)).toBeLessThanOrEqual(320);
  });

  test('after a wrong answer, a hint, and a right answer, in light and dark', async ({ page }) => {
    test.setTimeout(150_000);
    for (const scheme of ['light', 'dark'] as const) {
      await page.emulateMedia({ colorScheme: scheme });
      await openFresh(page, PAGE_PATH);
      const q = page.locator(EXPONENTIAL_COEFFICIENT).first();
      await answer(q, '1/4');
      await q.getByRole('button', { name: /clue/i }).first().click();
      expect(await violations(page), `${scheme}: wrong answer and a hint`).toEqual([]);
      await answer(q, '1/24');
      await expect(q).toHaveClass(/q-correct/);
      expect(await violations(page), `${scheme}: right answer`).toEqual([]);
    }
  });

  test('after a wrong multiple-choice option and a revealed mark scheme, in light and dark', async ({ page }) => {
    test.setTimeout(150_000);
    for (const scheme of ['light', 'dark'] as const) {
      await page.emulateMedia({ colorScheme: scheme });
      await openFresh(page, PAGE_PATH);
      const q = page.locator('.q[data-type="mc"]', WHICH_COEFFICIENT).first();
      await q.locator('.mc button[data-letter="B"]').click();
      const written = page.locator('.exam-section .q[data-type="show"]').first();
      await written.getByRole('button', { name: /show me the mark scheme/ }).click();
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
  for (const figureId of ['maclaurin-log-range', 'maclaurin-too-big']) {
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
