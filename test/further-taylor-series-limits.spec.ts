import AxeBuilder from '@axe-core/playwright';
import { readFileSync } from 'node:fs';
import { join } from 'node:path';
import type { Page } from '@playwright/test';
import { test, expect } from './support/fixtures';
import { openFresh, reloadFresh } from './support/reload-fresh';

// The Further Pure "Taylor series and limits" page in a real browser: typed answers are marked as the page promises (any equal number,
// a fraction or its decimal), the author's own message shows for a common slip, a multiple-choice option (picked by its written letter,
// because the on-screen order is shuffled) explains itself, a "Now you finish it" blank is marked, a written part shows its mark scheme,
// the page is accessible in the states a student really sees, light and dark and at 320px, and nothing is asked of another website.
// The answers themselves are recomputed from the printed questions in test-unit/further-taylor-series-limits.test.mjs.
const PAGE_PATH = '/courses/further-pure/taylor-series-limits.html';
const TAGS = ['wcag2a', 'wcag2aa', 'wcag21a', 'wcag21aa'];
const BUILT = readFileSync(join(__dirname, '..', 'public', 'courses', 'further-pure', 'taylor-series-limits.html'), 'utf8');

async function violations(page: Page) {
  const results = await new AxeBuilder({ page }).withTags(TAGS).analyze();
  return results.violations.map((v) => `${v.id}: ${v.help} (${v.nodes.length}) ${v.nodes[0]?.target.join(' ')}`);
}

async function answer(page: Page, question: ReturnType<Page['locator']>, typed: string) {
  await question.getByLabel('Your answer').fill(typed);
  await question.getByRole('button', { name: 'Check' }).click();
}

// the fraction question has the key -1/18 (the coefficient of (x-3)^2 for ln x about 3), the decimal question has the key 3.098
// (the estimate of the square root of 9.6), the limit question has the key 9/2, and "Why does" is a multiple-choice question
const FRACTION_QUESTION = '.q[data-answers="-1/18"]';
const DECIMAL_QUESTION = '.q[data-answers="3.098"]';
const LIMIT_QUESTION = '.q[data-answers="9/2"]';
const CHOICE_QUESTION = '.q[data-type="mc"]';
const CHOICE_TEXT = 'Why does';

test.describe('the Taylor series and limits page marks answers as it promises', () => {
  test.beforeEach(async ({ page }) => { await page.goto(PAGE_PATH); });

  test('a fraction is marked right however it is written, and the lost sign gets its own message', async ({ page }) => {
    const q = page.locator(FRACTION_QUESTION);
    await expect(q).toHaveCount(1);
    await answer(page, q, '1/18');
    await expect(q).not.toHaveClass(/q-correct/);
    await expect(q.locator('.q-feedback')).toContainText('The sign is lost');
    for (const typed of ['-1/18', '-2/36']) {
      await answer(page, q, typed);
      await expect(q, typed).toHaveClass(/q-correct/);
      await reloadFresh(page);
    }
  });

  test('a limit is marked right as a fraction or a decimal, and the lost 2 factorial is named', async ({ page }) => {
    const q = page.locator(LIMIT_QUESTION);
    await expect(q).toHaveCount(1);
    await answer(page, q, '9');
    await expect(q).not.toHaveClass(/q-correct/);
    await expect(q.locator('.q-feedback')).toContainText('left out the');
    for (const typed of ['9/2', '4.5']) {
      await answer(page, q, typed);
      await expect(q, typed).toHaveClass(/q-correct/);
      await reloadFresh(page);
    }
  });

  test('a decimal is marked right to 3 decimal places, and stopping after the linear term is named', async ({ page }) => {
    const q = page.locator(DECIMAL_QUESTION);
    await expect(q).toHaveCount(1);
    await answer(page, q, '3.1');
    await expect(q).not.toHaveClass(/q-correct/);
    await expect(q.locator('.q-feedback')).toContainText('linear term');
    await answer(page, q, '3.098');
    await expect(q).toHaveClass(/q-correct/);
  });

  test('a multiple-choice question explains a wrong option, then the right one is marked', async ({ page }) => {
    const q = page.locator(CHOICE_QUESTION, { hasText: CHOICE_TEXT });
    await expect(q).toHaveCount(1);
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

  test('a "Now you finish it" blank marks a right and a wrong entry, and "Check my answer" opens', async ({ page }) => {
    // the first faded example is the series of x cubed about 1: the blanks are 6, 3 and 1
    const faded = page.locator('.worked.faded').first();
    const blanks = faded.locator('input.blank-input');
    await blanks.nth(0).fill('6');
    await blanks.nth(1).fill('5');
    await faded.getByRole('button', { name: 'Check' }).click();
    await expect(blanks.nth(0)).toHaveClass(/blank-right/);
    await expect(blanks.nth(1)).toHaveClass(/blank-wrong/);
    await blanks.nth(1).fill('3');
    await blanks.nth(2).fill('1');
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
    expect(schemes.length).toBeGreaterThanOrEqual(16);
    for (const scheme of schemes) expect(scheme).toMatch(/\b[MAB]1\b/);
    await expect(page.locator('.exam-section h3', { hasText: /^Question \d/ })).toHaveCount(4);
  });
});

test.describe('the maths is drawn and the page is navigable', () => {
  test('fractions and powers are drawn as maths and every equation has a plain-text alternative', async ({ page }) => {
    await page.goto(PAGE_PATH);
    const alternatives = await page.locator('main math').evaluateAll((nodes) => nodes.map((node) => node.getAttribute('alttext') ?? ''));
    expect(alternatives.length).toBeGreaterThan(400);
    expect(alternatives.filter((text) => text.trim() === '')).toEqual([]);
    await expect(page.locator('main math mfrac').first()).toBeAttached();
    await expect(page.locator('main math msup').first()).toBeAttached();
  });

  test('the figure is drawn, with a title and a description', async ({ page }) => {
    await page.goto(PAGE_PATH);
    const figure = page.locator('svg[aria-labelledby], figure svg').first();
    await expect(figure).toBeVisible();
    await expect(page.locator('figure svg title').first()).toContainText('Taylor polynomials');
    await expect(page.locator('figure svg desc').first()).toContainText('degree 3 polynomial');
  });

  test('"Skip to the lesson" goes to the first lesson heading', async ({ page }) => {
    await page.goto(PAGE_PATH);
    await page.getByRole('link', { name: 'Skip to the lesson' }).click();
    await expect(page).toHaveURL(/#s-1-taylor-series-about-a-point$/);
    await expect(page.locator('#s-1-taylor-series-about-a-point')).toBeVisible();
  });

  test('the topic it builds on is linked and opens', async ({ page }) => {
    await page.goto(PAGE_PATH);
    await expect(page.locator('a[href="maclaurin.html"]').first()).toBeVisible();
    expect((await page.request.get('/courses/further-pure/maclaurin.html')).ok()).toBe(true);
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
      await answer(page, q, '1/18');
      await q.getByRole('button', { name: /clue/i }).first().click();
      expect(await violations(page), `${scheme}: wrong answer and a hint`).toEqual([]);
      await answer(page, q, '-1/18');
      await expect(q).toHaveClass(/q-correct/);
      expect(await violations(page), `${scheme}: right answer`).toEqual([]);
    }
  });

  test('after a wrong multiple-choice option and a revealed mark scheme, in light and dark', async ({ page }) => {
    test.setTimeout(150_000);
    for (const scheme of ['light', 'dark'] as const) {
      await page.emulateMedia({ colorScheme: scheme });
      await openFresh(page, PAGE_PATH);
      const q = page.locator(CHOICE_QUESTION, { hasText: CHOICE_TEXT });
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
  for (const figureId of ['taylor-series-limits-slopes']) {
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
