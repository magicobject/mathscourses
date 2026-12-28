import AxeBuilder from '@axe-core/playwright';
import { servedHref } from '../scripts/clean-links.mjs';
import { readFileSync } from 'node:fs';
import { join } from 'node:path';
import type { Page } from '@playwright/test';
import { test, expect } from './support/fixtures';
import { openFresh } from './support/reload-fresh';

// The Further Pure "Induction beyond the three standard contexts" page in a real browser: typed answers are marked as the
// page promises (a fraction, a decimal and a whole number), the author's own messages show for the common slips, a
// multiple-choice option (picked by its written letter, because the on-screen order is shuffled) explains itself, a faded
// example marks its blanks, a written proof shows its mark scheme, factorials and sums are drawn as maths and not as "not
// equal" signs, the page is accessible in the states a student really sees (hints, wrong-answer messages, the recap, the
// "check my answer" lines), light and dark and at 320px, and nothing is asked of another website. The answers themselves are
// recomputed in test-unit/further-induction-further.test.mjs.
const PAGE_PATH = '/courses/further-pure/induction-further.html';
const TAGS = ['wcag2a', 'wcag2aa', 'wcag21a', 'wcag21aa'];
const BUILT = readFileSync(join(__dirname, '..', 'public', 'courses', 'further-pure', 'induction-further.html'), 'utf8');

async function violations(page: Page) {
  const results = await new AxeBuilder({ page }).withTags(TAGS).analyze();
  return results.violations.map((v) => `${v.id}: ${v.help} (${v.nodes.length}) ${v.nodes[0]?.target.join(' ')}`);
}

async function answer(question: ReturnType<Page['locator']>, typed: string) {
  await question.getByLabel('Your answer').fill(typed);
  await question.getByRole('button', { name: 'Check' }).click();
}

// 8! given 7! = 5040; the bound 2 - 1/4; (1 + x)^4 at x = -1/2; and the "why start at 5" choice
const EIGHT_FACTORIAL = '.q[data-answers="40320"]';
const BOUND = '.q[data-answers="7/4"]';
const FOURTH_POWER = '.q[data-answers="1/16"]';
const WHY_FIVE = { hasText: 'Why does the proof of' };

test.describe('the induction page marks answers as it promises', () => {
  test.beforeEach(async ({ page }) => { await page.goto(PAGE_PATH); });

  test('the right number is marked right, and adding 8 in place of multiplying by 8 gets its own message', async ({ page }) => {
    const q = page.locator(EIGHT_FACTORIAL).first();
    await answer(q, '5048');
    await expect(q).not.toHaveClass(/q-correct/);
    await expect(q.locator('.q-feedback')).toContainText('adds 8');
    await answer(q, '40320');
    await expect(q).toHaveClass(/q-correct/);
  });

  test('a fraction is accepted as a fraction, and the bound for another n gets its own message', async ({ page }) => {
    const q = page.locator(BOUND).first();
    await answer(q, '3/2');
    await expect(q.locator('.q-feedback')).toContainText('bound for');
    await answer(q, '7/4');
    await expect(q).toHaveClass(/q-correct/);
  });

  test('a decimal is accepted as the same number as a fraction', async ({ page }) => {
    const q = page.locator(FOURTH_POWER).first();
    await answer(q, '0.0625');
    await expect(q).toHaveClass(/q-correct/);
  });

  test('a factorial question with two slips gives the message for the slip typed', async ({ page }) => {
    const q = page.locator('.q[data-answers="120"]').first();
    await answer(q, '25');
    await expect(q.locator('.q-feedback')).toContainText('multiplies all the whole numbers');
    await answer(q, '15');
    await expect(q.locator('.q-feedback')).toContainText('does not add');
    await answer(q, '120');
    await expect(q).toHaveClass(/q-correct/);
  });

  test('a multiple-choice option explains a wrong choice, then the right one is marked', async ({ page }) => {
    const q = page.locator('.q[data-type="mc"]', WHY_FIVE).first();
    await q.locator('.mc button[data-letter="B"]').click();
    await expect(q.locator('.q-feedback.oops')).toContainText('prime');
    await q.locator('.mc button[data-letter="A"]').click();
    await expect(q).toHaveClass(/q-correct/);
  });

  test('the broken-base-case question says a working step cannot rescue a false first case', async ({ page }) => {
    const q = page.locator('.q[data-type="mc"]', { hasText: 'is true if it is true for' }).first();
    await q.locator('.mc button[data-letter="C"]').click();
    await expect(q.locator('.q-feedback.oops')).toContainText('first case');
    await q.locator('.mc button[data-letter="A"]').click();
    await expect(q).toHaveClass(/q-correct/);
  });

  test('a "Now you finish it" blank marks a right and a wrong entry, and "Check my answer" opens', async ({ page }) => {
    const faded = page.locator('.worked.faded').first();
    const blanks = faded.locator('input.blank-input');
    await expect(blanks).toHaveCount(4);
    await blanks.nth(0).fill('16');
    await blanks.nth(1).fill('8');
    await faded.getByRole('button', { name: 'Check' }).click();
    await expect(blanks.nth(0)).toHaveClass(/blank-right/);
    await expect(blanks.nth(1)).toHaveClass(/blank-wrong/);
    await blanks.nth(1).fill('9');
    await blanks.nth(2).fill('25');
    await blanks.nth(3).fill('11');
    await faded.getByRole('button', { name: 'Check' }).click();
    await expect(blanks.nth(1)).toHaveClass(/blank-right/);
    await expect(faded.locator('details.check-line')).toHaveAttribute('open', '');
  });

  test('a written proof shows its mark scheme when asked, and every exam part has one with M, A or B marks', async ({ page }) => {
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
  test('a sum is drawn as sigma with limits, a factorial keeps its mark, and no factorial is drawn as a "not equal" sign', async ({ page }) => {
    await page.goto(PAGE_PATH);
    const sum = page.locator('.q[data-answers="23"]').first();
    await expect(sum.locator('.qtext math munderover').first()).toBeVisible();
    expect((await sum.locator('.qtext math').first().getAttribute('alttext')) ?? '').toContain('sum from');
    expect((await sum.locator('.qtext math').first().getAttribute('alttext')) ?? '').toContain('!');
    expect(BUILT).not.toMatch(new RegExp(`${String.fromCharCode(0x2260)}|&ne;|&#8800;`));
  });

  test('"Skip to the lesson" goes to the first lesson heading', async ({ page }) => {
    await page.goto(PAGE_PATH);
    await page.getByRole('link', { name: 'Skip to the lesson' }).click();
    await expect(page).toHaveURL(/#s-1-inequalities-with-powers$/);
    await expect(page.locator('#s-1-inequalities-with-powers')).toBeVisible();
  });

  test('the topics it builds on are linked and open', async ({ page }) => {
    await page.goto(PAGE_PATH);
    for (const [href, path] of [
      ['induction.html', '/courses/further-pure/induction.html'],
      ['../a-level/differentiation-rules.html', '/courses/a-level/differentiation-rules.html'],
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

test.describe('the figures are legible', () => {
  // for every text element of each figure: no other text box overlaps it, and no sampled point of any line or curve lies inside it
  for (const figureId of ['induction-further-start', 'induction-further-curve-and-line']) {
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

  test('every worked solution, proof step and mark scheme fits a 320px screen without sideways scrolling', async ({ page }) => {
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
      const q = page.locator(EIGHT_FACTORIAL).first();
      await answer(q, '5048');
      await q.getByRole('button', { name: /clue/i }).first().click();
      expect(await violations(page), `${scheme}: wrong answer and a hint`).toEqual([]);
      await answer(q, '40320');
      await expect(q).toHaveClass(/q-correct/);
      expect(await violations(page), `${scheme}: right answer`).toEqual([]);
    }
  });

  test('after a wrong multiple-choice option and a revealed mark scheme, in light and dark', async ({ page }) => {
    test.setTimeout(150_000);
    for (const scheme of ['light', 'dark'] as const) {
      await page.emulateMedia({ colorScheme: scheme });
      await openFresh(page, PAGE_PATH);
      const q = page.locator('.q[data-type="mc"]', WHY_FIVE).first();
      await q.locator('.mc button[data-letter="B"]').click();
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
