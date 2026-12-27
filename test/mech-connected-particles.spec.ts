import AxeBuilder from '@axe-core/playwright';
import { readFileSync } from 'node:fs';
import { join } from 'node:path';
import type { Page } from '@playwright/test';
import { test, expect } from './support/fixtures';
import { openFresh } from './support/reload-fresh';

// The Mechanics "Connected particles and pulleys" page in a real browser: typed answers are marked as the page
// promises (a right answer, a value that is a named slip with its own message), the author's messages show, the faded
// blanks are marked, every figure is drawn with its arrows and its labels stay inside the picture and off each other at
// 320, 390 and 1280px, the page is accessible light and dark and at 320px, and nothing is asked of another website.
// Every answer and wrong value is recomputed in test-unit/mech-connected-particles.test.mjs.
const PAGE_PATH = '/courses/a-level-mechanics/connected-particles.html';
const TAGS = ['wcag2a', 'wcag2aa', 'wcag21a', 'wcag21aa'];
const BUILT = readFileSync(join(__dirname, '..', 'public', 'courses', 'a-level-mechanics', 'connected-particles.html'), 'utf8');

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

// block A of 14 kg lifted by 230 N with a 6 kg block below (acceleration 1.7), the 8 kg and 2 kg parcels over a pulley
// (tension 31.4), and the 23 kg and 17 kg particles over a pulley (acceleration 1.47)
const LIFT = '.q[data-answers="1.70"]:has-text("block A of mass 14 kg")';
const PARCELS = '.q[data-answers="31.4"]';
const PULLEY_ACCELERATION = '.q[data-answers="1.47"]';
const EXAM_ACCELERATION = '.q[data-answers="7.00"]';

test.describe('the connected particles page marks answers as it promises', () => {
  test.beforeEach(async ({ page }) => { await page.goto(PAGE_PATH); });

  test('the right acceleration is marked right, and g = 10 gets its own message', async ({ page }) => {
    const q = await answer(page, LIFT, '1.5');
    await expect(q).not.toHaveClass(/q-correct/);
    await expect(q.locator('.q-feedback')).toContainText('g');
    await expect(q.locator('.q-feedback')).toContainText('9.8');
    await answer(page, LIFT, '1.7');
    await expect(q).toHaveClass(/q-correct/);
  });

  test('leaving out the weights gets a message about the weights', async ({ page }) => {
    const q = await answer(page, LIFT, '11.5');
    await expect(q).not.toHaveClass(/q-correct/);
    await expect(q.locator('.q-feedback')).toContainText('weights');
  });

  test('a tension equal to the heavier weight is not right, and is told it must be less', async ({ page }) => {
    const q = await answer(page, PARCELS, '78.4');
    await expect(q).not.toHaveClass(/q-correct/);
    await expect(q.locator('.q-feedback')).toContainText('less than that');
    await answer(page, PARCELS, '31.4');
    await expect(q).toHaveClass(/q-correct/);
  });

  test('dividing by only the heavier mass gets its own message, and the right answer is accepted', async ({ page }) => {
    const q = await answer(page, PULLEY_ACCELERATION, '2.56');
    await expect(q).not.toHaveClass(/q-correct/);
    await expect(q.locator('.q-feedback')).toContainText('only the mass');
    await answer(page, PULLEY_ACCELERATION, '1.47');
    await expect(q).toHaveClass(/q-correct/);
  });

  test('the first exam part gives the free-fall slip its own message, then accepts 7', async ({ page }) => {
    const q = await answer(page, EXAM_ACCELERATION, '9.8');
    await expect(q.locator('.q-feedback')).toContainText('less than');
    await answer(page, EXAM_ACCELERATION, '7');
    await expect(q).toHaveClass(/q-correct/);
  });

  test('a multiple-choice question explains a wrong option, then marks the right one', async ({ page }) => {
    const q = page.locator('.q[data-type="mc"]', { hasText: 'Ana says:' });
    await q.getByRole('button', { name: /The tension should be zero, because the table is smooth/ }).click();
    await expect(q.locator('.q-feedback.oops')).toContainText('no friction on the particle');
    await q.getByRole('button', { name: /accelerating downwards, so the tension is less than its weight/ }).click();
    await expect(q).toHaveClass(/q-correct/);
  });

  test('a "Now you finish it" blank marks a right and a wrong entry, and "Check my answer" opens', async ({ page }) => {
    const faded = page.locator('.worked.faded').first();
    const blanks = faded.locator('input.blank-input');
    await blanks.nth(0).fill('4');
    await blanks.nth(1).fill('15');
    await faded.getByRole('button', { name: 'Check' }).click();
    await expect(blanks.nth(0)).toHaveClass(/blank-wrong/);
    await expect(blanks.nth(1)).toHaveClass(/blank-right/);
    await blanks.nth(0).fill('5');
    await faded.getByRole('button', { name: 'Check' }).click();
    await expect(blanks.nth(0)).toHaveClass(/blank-right/);
    await expect(faded.locator('details.check-line')).toHaveAttribute('open', '');
  });

  test('every exam part shows its mark scheme in the solution, with M or B or A marks', async ({ page }) => {
    const schemes = await page.locator('.exam-section .markscheme').evaluateAll((nodes) => nodes.map((node) => node.textContent ?? ''));
    expect(schemes.length).toBe(7);
    for (const scheme of schemes) expect(scheme).toMatch(/\b[MAB]1\b/);
  });
});

test.describe('the figures are drawn from their forces and fit the screen', () => {
  const ARROW_COUNTS: Record<string, number> = {
    'table-a': 5, 'table-b': 4, lorry: 5, trailer: 5, 'q-dinghy': 5, 'lift-a': 4, 'lift-b': 3, 'lower-a': 4, 'lower-b': 3, 'q-pot': 4,
    'pulley-hanging': 6, 'pulley-hanging-second': 6, 'q-pulley-hanging': 4, 'pulley-table': 7, 'pulley-table-second': 7, 'q-pulley-table': 7,
    'table-line': 4, 'lorry-line': 5, 'boxes-line': 4, 'van-line': 5, 'sledges-line': 6, 'tractor-line': 4,
    'q-pulley-equations': 7, sledges: 4, 'system-table': 2, 'sledge-last': 4, 'sledges-behind': 4, 'flip-pulley': 4, 'q-flip-table': 4,
    'lift-chain': 6, 'lower-chain': 6, 'ex-chain': 2, 'ex-table-floor': 0, 'table-landed': 3, 'string-path': 1, 'string-straight': 4, 'string-straight-hanging': 5,
  };

  test('each figure is on the page with one arrow for each force and acceleration, a title and a description', async ({ page }) => {
    await page.goto(PAGE_PATH);
    for (const [name, count] of Object.entries(ARROW_COUNTS)) {
      const id = `connected-particles-${name}`;
      const figure = page.locator(`svg[aria-labelledby="${id}-t ${id}-d"]`);
      await expect(figure, id).toHaveCount(1);
      await expect(figure.locator('[data-force]'), id).toHaveCount(count);
      expect((await figure.locator('desc').textContent())?.length ?? 0, id).toBeGreaterThan(40);
    }
    // a question figure sits inside its question, after the question text
    await expect(page.locator('.q', { hasText: 'speedboat of mass 500 kg' }).locator('.qtext + figure.qfig-lg svg')).toHaveCount(1);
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
    await expect(page).toHaveURL(/#s-1-particles-joined-along-a-line$/);
    await expect(page.locator('#s-1-particles-joined-along-a-line')).toBeVisible();
  });

  test('the GCSE topic it builds on is linked and opens', async ({ page }) => {
    await page.goto(PAGE_PATH);
    await expect(page.locator('a[href="../gcse/simultaneous-equations.html"]').first()).toBeVisible();
    expect((await page.request.get('/courses/gcse/simultaneous-equations.html')).ok()).toBe(true);
  });

  test('the equations are drawn as maths and read out in words', async ({ page }) => {
    await page.goto(PAGE_PATH);
    expect(await page.locator('main math').count()).toBeGreaterThan(200);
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
      const q = await answer(page, PULLEY_ACCELERATION, '2.56');
      await q.getByRole('button', { name: /clue/i }).first().click();
      expect(await violations(page), `${scheme}: wrong answer and a hint`).toEqual([]);
      await answer(page, PULLEY_ACCELERATION, '1.47');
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
