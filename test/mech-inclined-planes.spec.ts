import AxeBuilder from '@axe-core/playwright';
import { readFileSync } from 'node:fs';
import { join } from 'node:path';
import type { Page } from '@playwright/test';
import { test, expect } from './support/fixtures';
import { openFresh } from './support/reload-fresh';

// The Mechanics "Smooth inclined planes" page in a real browser: typed answers are marked as the page promises (a right
// answer, a value that is a named slip with its own message), the author's messages show, the faded blanks are marked,
// every figure is drawn with its forces and its labels stay inside the picture and off each other at 320, 390 and
// 1280px, the page is accessible light and dark and at 320px, and nothing is asked of another website. Every answer
// and wrong value is recomputed in test-unit/mech-inclined-planes.test.mjs.
const PAGE_PATH = '/courses/a-level-mechanics/inclined-planes.html';
const TAGS = ['wcag2a', 'wcag2aa', 'wcag21a', 'wcag21aa'];
const BUILT = readFileSync(join(__dirname, '..', 'public', 'courses', 'a-level-mechanics', 'inclined-planes.html'), 'utf8');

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

// the part of a 5.5 kg block's weight down a 60 degree slope (46.7), a horizontal force on 6 kg at 25 degrees (27.4),
// the angle that a 24 N force holds 6 kg at (24.1), and the exam tension (32.2)
const DOWN_THE_SLOPE = '.q[data-answers="46.7"]';
const HORIZONTAL_FORCE = '.q[data-answers="27.4"]';
const HOLDING_ANGLE = '.q[data-answers="24.1"]';
const EXAM_TENSION = '.q[data-answers="32.2"]';

test.describe('the inclined planes page marks answers as it promises', () => {
  test.beforeEach(async ({ page }) => { await page.goto(PAGE_PATH); });

  test('cosine used for the part down the slope gets its own message, then the right answer is marked right', async ({ page }) => {
    const q = await answer(page, DOWN_THE_SLOPE, '27');
    await expect(q).not.toHaveClass(/q-correct/);
    await expect(q.locator('.q-feedback')).toContainText('into the slope');
    await answer(page, DOWN_THE_SLOPE, '46.7');
    await expect(q).toHaveClass(/q-correct/);
  });

  test('a horizontal force treated as if it were along the slope gets its own message', async ({ page }) => {
    const q = await answer(page, HORIZONTAL_FORCE, '24.8');
    await expect(q).not.toHaveClass(/q-correct/);
    await expect(q.locator('.q-feedback')).toContainText('horizontal');
    await answer(page, HORIZONTAL_FORCE, '27.4');
    await expect(q).toHaveClass(/q-correct/);
  });

  test('an angle found with the inverse cosine instead of the inverse sine gets its own message', async ({ page }) => {
    const q = await answer(page, HOLDING_ANGLE, '65.9');
    await expect(q).not.toHaveClass(/q-correct/);
    await expect(q.locator('.q-feedback')).toContainText('inverse sine');
    await answer(page, HOLDING_ANGLE, '24.1');
    await expect(q).toHaveClass(/q-correct/);
  });

  test('the weight given as the tension in the exam gets its own message', async ({ page }) => {
    const q = await answer(page, EXAM_TENSION, '73.5');
    await expect(q.locator('.q-feedback')).toContainText('weight');
    await answer(page, EXAM_TENSION, '32.2');
    await expect(q).toHaveClass(/q-correct/);
  });

  test('a multiple-choice question explains a wrong option, then marks the right one', async ({ page }) => {
    const q = page.locator('.q[data-type="mc"]', { hasText: 'Ana says:' });
    await q.getByRole('button', { name: /The tension should be larger than/ }).click();
    await expect(q.locator('.q-feedback.oops')).toContainText('less than the whole weight');
    await q.getByRole('button', { name: /only balances the part of the weight along the slope/ }).click();
    await expect(q).toHaveClass(/q-correct/);
  });

  test('a "Now you finish it" blank marks a right and a wrong entry, and "Check my answer" opens', async ({ page }) => {
    const faded = page.locator('.worked.faded').first();
    const blanks = faded.locator('input.blank-input');
    await blanks.nth(0).fill('1');
    await faded.getByRole('button', { name: 'Check' }).click();
    await expect(blanks.nth(0)).toHaveClass(/blank-wrong/);
    await blanks.nth(0).fill('58.8');
    await blanks.nth(1).fill('36.2');
    await faded.getByRole('button', { name: 'Check' }).click();
    await expect(blanks.nth(0)).toHaveClass(/blank-right/);
    await expect(faded.locator('details.check-line')).toHaveAttribute('open', '');
  });

  test('every exam part shows its mark scheme in the solution, with M or B or A marks', async ({ page }) => {
    const schemes = await page.locator('.exam-section .markscheme').evaluateAll((nodes) => nodes.map((node) => node.textContent ?? ''));
    expect(schemes.length).toBe(9);
    for (const scheme of schemes) expect(scheme).toMatch(/\b[MAB]1\b/);
  });
});

test.describe('the figures are drawn from their forces and fit the screen', () => {
  // arrows drawn for each figure: the forces (and, on lesson 1, the dashed parts of the weight)
  const FORCE_COUNTS: Record<string, number> = {
    'weight-parts': 4, 'angle-theta': 3, 'parts-35': 4, 'gentle-25': 4, 'steep-55': 4, 'faded-parts-38': 4, 'faded-perp-40': 4, 'q-parts-20': 2,
    'hold-30': 3, 'hold-20': 3, 'ratio-37': 3, 'faded-hold-55': 3, 'faded-mass-30': 3, 'q-hold-40': 3, 'q-hold-55': 3, 'q-hold-28': 3, 'q-mass-40': 3,
    'slide-30': 3, 'slide-40': 3, 'pull-up-30': 4, 'pull-up-35': 4, 'faded-slide-32': 3, 'faded-push-20': 3, 'q-slide-55': 3, 'q-pull-40': 4,
    'q-slide-36': 3, 'q-push-30': 4, 'horizontal-parts': 3, 'horizontal-hold': 3, 'rope-angle': 3, 'horizontal-push': 4, 'about-to-leave': 2,
    'faded-horizontal-31': 3, 'faded-rope-15': 4, 'q-horizontal-25': 3, 'q-horizontal-40': 3, 'q-rope-24': 3, 'q-push-20': 4, 'q-leave-40': 2,
    'slide-20': 3, 'up-30': 4, 'faded-slide-35': 3, 'faded-up-25': 4, 'q-slide-15': 3, 'q-slide-22': 3, 'q-up-40': 4, 'q-slide-28': 3, 'q-up-32': 4,
    'model-smooth': 2, 'model-rough': 3, 'model-rope': 3, 'q-slope-12': 3, 'q-pull-38': 3, 'exam-rope-26': 3, 'exam-horizontal': 3,
  };

  test('each figure is on the page with one arrow for each force, a title and a description', async ({ page }) => {
    await page.goto(PAGE_PATH);
    for (const [name, count] of Object.entries(FORCE_COUNTS)) {
      const id = `inclined-planes-${name}`;
      const figure = page.locator(`svg[aria-labelledby="${id}-t ${id}-d"]`);
      await expect(figure, id).toHaveCount(1);
      await expect(figure.locator('[data-force]'), id).toHaveCount(count);
      expect((await figure.locator('desc').textContent())?.length ?? 0, id).toBeGreaterThan(40);
    }
    // a question figure sits inside its question, after the question text
    await expect(page.locator('.q', { hasText: 'mass 16 kg is on a smooth slope at 20' }).locator('.qtext + figure.qfig-lg svg')).toHaveCount(1);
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
      expect(problems).toEqual([]);
      expect(await page.evaluate(() => document.documentElement.scrollWidth), 'no sideways scroll').toBeLessThanOrEqual(width);
      if (process.env.WM_FIGURE_SHOTS) {
        const figures = page.locator('svg.mech-fig');
        for (let index = 0; index < await figures.count(); index += 1) {
          const id = (await figures.nth(index).getAttribute('aria-labelledby'))!.split(' ')[0].replace(/-t$/, '');
          await figures.nth(index).screenshot({ path: join(process.env.WM_FIGURE_SHOTS, `${id}-${width}.png`) });
        }
        void testInfo;
      }
    });
  }
});

test.describe('the page navigation and notation work', () => {
  test('"Skip to the lesson" goes to the first lesson heading', async ({ page }) => {
    await page.goto(PAGE_PATH);
    await page.getByRole('link', { name: 'Skip to the lesson' }).click();
    await expect(page).toHaveURL(/#s-1-weight-down-and-into-the-slope$/);
    await expect(page.locator('#s-1-weight-down-and-into-the-slope')).toBeVisible();
  });

  test('the equations are drawn as maths and read out in words', async ({ page }) => {
    await page.goto(PAGE_PATH);
    expect(await page.locator('main math').count()).toBeGreaterThan(100);
    expect(await page.locator('main math[alttext]').count()).toBe(await page.locator('main math').count());
  });

  test('no id is used twice on the page', async () => {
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
      const q = await answer(page, DOWN_THE_SLOPE, '27');
      await q.getByRole('button', { name: /clue/i }).first().click();
      expect(await violations(page), `${scheme}: wrong answer and a hint`).toEqual([]);
      await answer(page, DOWN_THE_SLOPE, '46.7');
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
