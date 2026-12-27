import AxeBuilder from '@axe-core/playwright';
import { readFileSync } from 'node:fs';
import { join } from 'node:path';
import type { Page } from '@playwright/test';
import { test, expect } from './support/fixtures';
import { openFresh } from './support/reload-fresh';

// The Mechanics "Resolving forces" page in a real browser: typed answers are marked as the page promises (a right answer, a
// value that is a named slip with its own message), the author's messages show, the faded blanks are marked, every figure is
// drawn with its forces and its labels stay inside the picture and off each other at 320, 390 and 1280px, the page is
// accessible light and dark and at 320px, and nothing is asked of another website. Every answer and wrong value is
// recomputed in test-unit/mech-resolving-forces.test.mjs.
const PAGE_PATH = '/courses/a-level-mechanics/resolving-forces.html';
const TAGS = ['wcag2a', 'wcag2aa', 'wcag21a', 'wcag21aa'];
const BUILT = readFileSync(join(__dirname, '..', 'public', 'courses', 'a-level-mechanics', 'resolving-forces.html'), 'utf8');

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

// a 45 N force at 60 degrees (vertical component 39.0), the horizontal total of two forces (7.69), the traffic light wire (115)
// and the stage light (76.2)
const VERTICAL_COMPONENT = '.q[data-answers="39.0"]';
const HORIZONTAL_TOTAL = '.q[data-answers="7.69"]';
const TRAFFIC_LIGHT = '.q[data-answers="115"]';
const STAGE_LIGHT = '.q[data-answers="76.2"]';

test.describe('the resolving forces page marks answers as it promises', () => {
  test.beforeEach(async ({ page }) => { await page.goto(PAGE_PATH); });

  test('the vertical component is marked right, and the cosine slip gets its own message', async ({ page }) => {
    const q = await answer(page, VERTICAL_COMPONENT, '22.5');
    await expect(q).not.toHaveClass(/q-correct/);
    await expect(q.locator('.q-feedback')).toContainText('horizontal component');
    await answer(page, VERTICAL_COMPONENT, '39.0');
    await expect(q).toHaveClass(/q-correct/);
  });

  test('the horizontal total with the wrong sign gets its own message', async ({ page }) => {
    const q = await answer(page, HORIZONTAL_TOTAL, '17.7');
    await expect(q).not.toHaveClass(/q-correct/);
    await expect(q.locator('.q-feedback')).toContainText('points left');
    await answer(page, HORIZONTAL_TOTAL, '7.69');
    await expect(q).toHaveClass(/q-correct/);
  });

  test('g = 10 gets its own message on the traffic light', async ({ page }) => {
    const q = await answer(page, TRAFFIC_LIGHT, '117');
    await expect(q.locator('.q-feedback')).toContainText('g');
    await answer(page, TRAFFIC_LIGHT, '115');
    await expect(q).toHaveClass(/q-correct/);
  });

  test('a multiple-choice question explains a wrong option, then marks the right one', async ({ page }) => {
    const q = page.locator('.q[data-type="mc"]', { hasText: 'Ben says:' });
    await q.getByRole('button', { name: /The tensions should be subtracted/ }).click();
    await expect(q.locator('.q-feedback.oops')).toContainText('both pull upwards');
    await q.getByRole('button', { name: /only the vertical parts/ }).click();
    await expect(q).toHaveClass(/q-correct/);
  });

  test('a "Now you finish it" blank marks a right and a wrong entry, and "Check my answer" opens', async ({ page }) => {
    const faded = page.locator('.worked.faded').first();
    const blanks = faded.locator('input.blank-input');
    await blanks.nth(0).fill('10.3');
    await blanks.nth(1).fill('10.3');
    await faded.getByRole('button', { name: 'Check' }).click();
    await expect(blanks.nth(0)).toHaveClass(/blank-wrong/);
    await expect(blanks.nth(1)).toHaveClass(/blank-right/);
    await blanks.nth(0).fill('28.2');
    await faded.getByRole('button', { name: 'Check' }).click();
    await expect(blanks.nth(0)).toHaveClass(/blank-right/);
    await expect(faded.locator('details.check-line')).toHaveAttribute('open', '');
  });

  test('every exam part shows its mark scheme in the solution, with M or B or A marks', async ({ page }) => {
    const schemes = await page.locator('.exam-section .markscheme').evaluateAll((nodes) => nodes.map((node) => node.textContent ?? ''));
    expect(schemes.length).toBe(6);
    for (const scheme of schemes) expect(scheme).toMatch(/\b[MAB]1\b/);
  });

  test('the stage light answer is marked right, and the rounded-S slip is explained in the question', async ({ page }) => {
    const q = await answer(page, STAGE_LIGHT, '113');
    await expect(q.locator('.q-feedback')).toContainText('left cable');
    await answer(page, STAGE_LIGHT, '76.2');
    await expect(q).toHaveClass(/q-correct/);
  });
});

test.describe('the figures are drawn from their forces and fit the screen', () => {
  const FORCE_COUNTS: Record<string, number> = {
    general: 3, trolley: 3, 'from-vertical': 3, 'down-left': 3, 'q-sixty': 1, 'q-angle-to-vertical': 1, 'q-down-right': 1, 'three-forces': 3, 'q-two-angled': 2,
    sack: 3, 'lamp-two-strings': 3, 'lamp-unequal': 3, 'box-rope': 4, 'q-three-forces': 3, 'q-traffic-light': 3, 'q-roller': 4, 'q-which-equation': 4,
    'q-basket': 3, 'q-picture': 3, 'q-stage-light': 3, 'q-three-coplanar': 3, 'ij-forces': 2, 'right-angled-three': 3,
    'head-to-tail': 6, 'no-triangle': 3, 'closing-side': 3, 'q-eighteen': 3, 'six-eight': 3, 'three-totals': 3,
  };

  test('each figure is on the page with one arrow for each force, a title and a description', async ({ page }) => {
    await page.goto(PAGE_PATH);
    for (const [name, count] of Object.entries(FORCE_COUNTS)) {
      const id = `resolving-forces-${name}`;
      const figure = page.locator(`svg[aria-labelledby="${id}-t ${id}-d"]`);
      await expect(figure, id).toHaveCount(1);
      await expect(figure.locator('[data-force]'), id).toHaveCount(count);
      expect((await figure.locator('desc').textContent())?.length ?? 0, id).toBeGreaterThan(40);
    }
    // a question figure sits inside its question, after the question text
    await expect(page.locator('.q', { hasText: 'garden roller of mass 25 kg' }).locator('.qtext + figure.qfig-lg svg')).toHaveCount(1);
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
    await expect(page).toHaveURL(/#s-1-components-of-a-force$/);
    await expect(page.locator('#s-1-components-of-a-force')).toBeVisible();
  });

  test('the A-level Pure topic it builds on is linked and opens', async ({ page }) => {
    await page.goto(PAGE_PATH);
    await expect(page.locator('a[href="../a-level/vectors-2d.html"]').first()).toBeVisible();
    expect((await page.request.get('/courses/a-level/vectors-2d.html')).ok()).toBe(true);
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
      const q = await answer(page, HORIZONTAL_TOTAL, '17.7');
      await q.getByRole('button', { name: /clue/i }).first().click();
      expect(await violations(page), `${scheme}: wrong answer and a hint`).toEqual([]);
      await answer(page, HORIZONTAL_TOTAL, '7.69');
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
