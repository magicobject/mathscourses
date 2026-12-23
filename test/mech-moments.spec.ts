import AxeBuilder from '@axe-core/playwright';
import { readFileSync } from 'node:fs';
import { join } from 'node:path';
import type { Page } from '@playwright/test';
import { test, expect } from './support/fixtures';
import { openFresh } from './support/reload-fresh';

// The Mechanics "Moments and rigid bodies" page in a real browser: typed answers are marked as the page promises (a right answer, a
// value that is a named slip with its own message), the author's messages show, the faded blanks are marked, every figure is
// drawn with its forces and its labels stay inside the picture and off each other at 320, 390 and 1280px, the page is
// accessible light and dark and at 320px, and nothing is asked of another website. Every answer and wrong value is
// recomputed in test-unit/mech-moments.test.mjs.
const PAGE_PATH = '/courses/a-level-mechanics/moments.html';
const TAGS = ['wcag2a', 'wcag2aa', 'wcag21a', 'wcag21aa'];
const BUILT = readFileSync(join(__dirname, '..', 'public', 'courses', 'a-level-mechanics', 'moments.html'), 'utf8');

async function violations(page: Page) {
  const results = await new AxeBuilder({ page }).withTags(TAGS).analyze();
  return results.violations.map((v) => `${v.id}: ${v.help} (${v.nodes.length}) ${v.nodes[0]?.target.join(' ')}`);
}

async function answer(page: Page, selector: string, typed: string) {
  const q = page.locator(selector);
  await q.getByLabel('Your answer').fill(typed);
  await q.getByRole('button', { name: 'Check' }).click();
  return q;
}

const MOMENT = '.q[data-answers="12"]';
const LIGHT_ROD = '.q[data-answers="16"]';
const CHILD = '.q[data-answers="441"]';
const LADDER_WALL = '.q[data-answers="60"]:has-text("288 N")';

test.describe('the moments page marks answers as it promises', () => {
  test.beforeEach(async ({ page }) => { await page.goto(PAGE_PATH); });

  test('a moment is marked right, and dividing instead of multiplying gets its own message', async ({ page }) => {
    const q = await answer(page, MOMENT, '75');
    await expect(q).not.toHaveClass(/q-correct/);
    await expect(q.locator('.q-feedback')).toContainText('times');
    await answer(page, MOMENT, '12');
    await expect(q).toHaveClass(/q-correct/);
  });

  test('the reaction of the other support gets its own message on the light rod', async ({ page }) => {
    const q = await answer(page, LIGHT_ROD, '32');
    await expect(q.locator('.q-feedback')).toContainText('reaction at B');
    await answer(page, LIGHT_ROD, '16');
    await expect(q).toHaveClass(/q-correct/);
  });

  test('g = 10 gets its own message on the seesaw child', async ({ page }) => {
    const q = await answer(page, CHILD, '450');
    await expect(q.locator('.q-feedback')).toContainText('g');
    await answer(page, CHILD, '441');
    await expect(q).toHaveClass(/q-correct/);
  });

  test('using half the ladder length for the weight on a ladder gets its own message', async ({ page }) => {
    const q = await answer(page, LADDER_WALL, '156');
    await expect(q.locator('.q-feedback')).toContainText('horizontal distance');
    await answer(page, LADDER_WALL, '60');
    await expect(q).toHaveClass(/q-correct/);
  });

  test('a multiple-choice question explains a wrong option, then marks the right one', async ({ page }) => {
    const q = page.locator('.q[data-type="mc"]', { hasText: 'Ana says:' });
    await q.getByRole('button', { name: /should be taken about B instead/ }).click();
    await expect(q.locator('.q-feedback.oops')).toContainText('good choice');
    await q.getByRole('button', { name: /acts at its midpoint/ }).click();
    await expect(q).toHaveClass(/q-correct/);
  });

  test('a "Now you finish it" blank marks a right and a wrong entry, and "Check my answer" opens', async ({ page }) => {
    const faded = page.locator('.worked.faded').first();
    const blank = faded.locator('input.blank-input').first();
    await blank.fill('1.4');
    await faded.getByRole('button', { name: 'Check' }).click();
    await expect(blank).toHaveClass(/blank-wrong/);
    await blank.fill('14');
    await faded.getByRole('button', { name: 'Check' }).click();
    await expect(blank).toHaveClass(/blank-right/);
    await expect(faded.locator('details.check-line')).toHaveAttribute('open', '');
  });

  test('every exam part shows its mark scheme in the solution, with M or B or A marks', async ({ page }) => {
    const schemes = await page.locator('.exam-section .markscheme').evaluateAll((nodes) => nodes.map((node) => node.textContent ?? ''));
    expect(schemes.length).toBe(9);
    for (const scheme of schemes) expect(scheme).toMatch(/\b[MAB]1\b/);
  });
});

test.describe('the figures are drawn from their forces and fit the screen', () => {
  const PAGE_SOURCE = readFileSync(join(__dirname, '..', 'src', 'pages', 'courses', 'a-level-mechanics', 'moments.html'), 'utf8');
  const FIGURE_IDS = (PAGE_SOURCE.match(/\{fig:[a-z0-9-]+\}/g) ?? []).map((token) => token.slice(5, -1));

  test('each figure is on the page once, with a title, a description and at least one drawn force, load or support', async ({ page }) => {
    await page.goto(PAGE_PATH);
    expect(FIGURE_IDS.length).toBeGreaterThanOrEqual(30);
    for (const id of FIGURE_IDS) {
      const figure = page.locator(`svg[aria-labelledby="${id}-t ${id}-d"]`);
      await expect(figure, id).toHaveCount(1);
      expect(await figure.locator('.load, .beam-support, [data-force]').count(), id).toBeGreaterThan(0);
      expect((await figure.locator('desc').textContent())?.length ?? 0, id).toBeGreaterThan(40);
    }
    // a question figure sits inside its question, after the question text
    await expect(page.locator('.q', { hasText: 'ladder of weight 288 N' }).locator('.qtext + figure.qfig-lg svg')).toHaveCount(1);
  });

  for (const width of [320, 390, 1280]) {
    test(`at ${width}px every label is inside its picture and no label sits on another, and the page does not scroll sideways`, async ({ page }, testInfo) => {
      await page.setViewportSize({ width, height: 800 });
      await page.goto(PAGE_PATH);
      const problems = await page.evaluate(() => {
        const found: string[] = [];
        for (const svg of document.querySelectorAll('svg.mech-fig')) {
          const picture = svg.getBoundingClientRect();
          const texts = [...svg.querySelectorAll('text')].filter((t) => (t.textContent ?? '').trim() !== '');
          const boxes = texts.map((t) => t.getBoundingClientRect());
          boxes.forEach((box, i) => {
            if (box.left < picture.left - 1 || box.right > picture.right + 1 || box.top < picture.top - 1 || box.bottom > picture.bottom + 1) found.push(`${svg.getAttribute('aria-labelledby')}: "${texts[i].textContent}" is outside the picture`);
            for (let j = i + 1; j < boxes.length; j += 1) {
              const across = Math.min(box.right, boxes[j].right) - Math.max(box.left, boxes[j].left);
              const down = Math.min(box.bottom, boxes[j].bottom) - Math.max(box.top, boxes[j].top);
              if (across > 1 && down > 3) found.push(`${svg.getAttribute('aria-labelledby')}: "${texts[i].textContent}" overlaps "${texts[j].textContent}"`);
            }
          });
        }
        return found;
      });
      if (process.env.WM_FIGURE_SHOTS) {
        const figures = page.locator('svg.mech-fig');
        for (let index = 0; index < await figures.count(); index += 1) {
          const id = (await figures.nth(index).getAttribute('aria-labelledby'))!.split(' ')[0].replace(/-t$/, '');
          await figures.nth(index).screenshot({ path: join(process.env.WM_FIGURE_SHOTS, `${id}-${width}.png`) });
        }
        void testInfo;
      }
      expect(problems).toEqual([]);
      expect(await page.evaluate(() => document.documentElement.scrollWidth), 'no sideways scroll').toBeLessThanOrEqual(width);
    });
  }
});

test.describe('the page navigation and notation work', () => {
  test('"Skip to the lesson" goes to the first lesson heading', async ({ page }) => {
    await page.goto(PAGE_PATH);
    await page.getByRole('link', { name: 'Skip to the lesson' }).click();
    await expect(page).toHaveURL(/#s-1-the-moment-of-a-force$/);
    await expect(page.locator('#s-1-the-moment-of-a-force')).toBeVisible();
  });

  test('the topics it builds on are linked and open', async ({ page }) => {
    await page.goto(PAGE_PATH);
    await expect(page.locator('main a[href="resolving-forces.html"]').first()).toBeVisible();
    expect((await page.request.get('/courses/a-level-mechanics/resolving-forces.html')).ok()).toBe(true);
  });

  test('the maths is drawn as maths with a spoken alternative, and no id is used twice', async ({ page }) => {
    await page.goto(PAGE_PATH);
    expect(await page.locator('main math').count()).toBeGreaterThan(100);
    expect(await page.locator('main math[alttext]').count()).toBe(await page.locator('main math').count());
    const seen = new Map<string, number>();
    for (const found of BUILT.matchAll(/\sid="([^"]+)"/g)) seen.set(found[1], (seen.get(found[1]) ?? 0) + 1);
    expect([...seen].filter(([, count]) => count > 1)).toEqual([]);
  });
});

test.describe('the page is accessible in the states a student sees', () => {
  test('light, dark and 320px wide, with the recap and every check line open, and no sideways scroll', async ({ page }) => {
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

  test('after a wrong answer, a hint, and a right answer, in light and dark', async ({ page }) => {
    test.setTimeout(150_000);
    for (const scheme of ['light', 'dark'] as const) {
      await page.emulateMedia({ colorScheme: scheme });
      await openFresh(page, PAGE_PATH);
      const q = await answer(page, LIGHT_ROD, '32');
      await q.getByRole('button', { name: /clue/i }).first().click();
      expect(await violations(page), `${scheme}: wrong answer and a hint`).toEqual([]);
      await answer(page, LIGHT_ROD, '16');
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
