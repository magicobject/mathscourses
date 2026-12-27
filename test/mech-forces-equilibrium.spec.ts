import AxeBuilder from '@axe-core/playwright';
import { readFileSync } from 'node:fs';
import { join } from 'node:path';
import type { Page } from '@playwright/test';
import { test, expect } from './support/fixtures';
import { openFresh } from './support/reload-fresh';

// The Mechanics "Forces and equilibrium" page in a real browser: typed answers are marked as the page promises (a right
// answer, a value that is a named slip with its own message, a vector typed in another order), the author's messages
// show, the faded blanks are marked, every figure is drawn with its forces and its labels stay inside the picture and
// off each other at 320, 390 and 1280px, the page is accessible light and dark and at 320px, and nothing is asked of
// another website. Every answer and wrong value is recomputed in test-unit/mech-forces-equilibrium.test.mjs.
const PAGE_PATH = '/courses/a-level-mechanics/forces-equilibrium.html';
const TAGS = ['wcag2a', 'wcag2aa', 'wcag21a', 'wcag21aa'];
const BUILT = readFileSync(join(__dirname, '..', 'public', 'courses', 'a-level-mechanics', 'forces-equilibrium.html'), 'utf8');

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

// a 25 kg parcel (weight 245), forces 64, 90 and 15 along a line (-41), the girder (5880), a vector (-7i+7j)
const WEIGHT = '.q[data-answers="245"]';
const RESULTANT = '.q[data-answers="-41"]';
const GIRDER = '.q[data-answers="5880"]';
const THIRD_FORCE = '.q[data-answers="-7i+7j"]';

test.describe('the forces page marks answers as it promises', () => {
  test.beforeEach(async ({ page }) => { await page.goto(PAGE_PATH); });

  test('the right weight is marked right, and g = 10 gets its own message', async ({ page }) => {
    const q = await answer(page, WEIGHT, '250');
    await expect(q).not.toHaveClass(/q-correct/);
    await expect(q.locator('.q-feedback')).toContainText('g');
    await answer(page, WEIGHT, '245');
    await expect(q).toHaveClass(/q-correct/);
  });

  test('a resultant with the wrong sign is not right, and says the direction matters', async ({ page }) => {
    const q = await answer(page, RESULTANT, '41');
    await expect(q).not.toHaveClass(/q-correct/);
    await expect(q.locator('.q-feedback')).toContainText('sign matters');
    await answer(page, RESULTANT, '-41');
    await expect(q).toHaveClass(/q-correct/);
  });

  test('the mass instead of the weight gets its own message in the exam part', async ({ page }) => {
    const q = await answer(page, GIRDER, '600');
    await expect(q.locator('.q-feedback')).toContainText('mass');
    await answer(page, GIRDER, '5880');
    await expect(q).toHaveClass(/q-correct/);
  });

  test('a force in i and j is accepted in any order, and the unreversed vector gets its own message', async ({ page }) => {
    const q = await answer(page, THIRD_FORCE, '7i-7j');
    await expect(q).not.toHaveClass(/q-correct/);
    await expect(q.locator('.q-feedback')).toContainText('opposite sign');
    await answer(page, THIRD_FORCE, '7j-7i');
    await expect(q).toHaveClass(/q-correct/);
  });

  test('a multiple-choice question explains a wrong option, then marks the right one', async ({ page }) => {
    const q = page.locator('.q[data-type="mc"]', { hasText: 'Ana says:' });
    await q.getByRole('button', { name: /The wall pushes back with less than 50 N/ }).click();
    await expect(q.locator('.q-feedback.oops')).toContainText('always equal');
    await q.getByRole('button', { name: /The two forces act on different bodies/ }).click();
    await expect(q).toHaveClass(/q-correct/);
  });

  test('a "Now you finish it" blank marks a right and a wrong entry, and "Check my answer" opens', async ({ page }) => {
    const faded = page.locator('.worked.faded').first();
    const blanks = faded.locator('input.blank-input');
    await blanks.nth(0).fill('12');
    await blanks.nth(1).fill('left');
    await faded.getByRole('button', { name: 'Check' }).click();
    await expect(blanks.nth(0)).toHaveClass(/blank-wrong/);
    await expect(blanks.nth(1)).toHaveClass(/blank-right/);
    await blanks.nth(0).fill('-12');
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
  const FORCE_COUNTS: Record<string, number> = {
    'two-pushes': 2, sledge: 2, 'bag-weight': 1, 'q-parcel-weight': 1, 'laptop-table': 2, lamp: 2, car: 5, 'q-mug-sliding': 3, 'block-pressed': 3, 'two-rights': 6, bucket: 2, cyclist: 4,
    'crate-steady': 4, lift: 2, 'q-lantern': 2, 'q-sled': 4, 'two-directions': 4, 'q-weight-and-pull': 4, components: 3, 'model-smooth': 3, 'model-rough': 4,
    'not-a-pair': 2, 'contact-pair': 2, 'gravity-pair': 2, 'scales-pair': 2, 'q-painter': 0, 'holding-two': 3, 'holding-three': 4,
  };

  test('each figure is on the page with one arrow for each force, a title and a description', async ({ page }) => {
    await page.goto(PAGE_PATH);
    for (const [name, count] of Object.entries(FORCE_COUNTS)) {
      const id = `forces-equilibrium-${name}`;
      const figure = page.locator(`svg[aria-labelledby="${id}-t ${id}-d"]`);
      await expect(figure, id).toHaveCount(1);
      await expect(figure.locator('[data-force]'), id).toHaveCount(count);
      expect((await figure.locator('desc').textContent())?.length ?? 0, id).toBeGreaterThan(40);
    }
    // a question figure sits inside its question, after the question text
    await expect(page.locator('.q', { hasText: 'sled of mass 16 kg' }).locator('.qtext + figure.qfig-lg svg')).toHaveCount(1);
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
    await expect(page).toHaveURL(/#s-1-the-resultant-force-and-weight$/);
    await expect(page.locator('#s-1-the-resultant-force-and-weight')).toBeVisible();
  });

  test('the A-level Pure topic it builds on is linked and opens', async ({ page }) => {
    await page.goto(PAGE_PATH);
    await expect(page.locator('a[href="../a-level/vectors-2d.html"]').first()).toBeVisible();
    expect((await page.request.get('/courses/a-level/vectors-2d.html')).ok()).toBe(true);
  });

  test('the force 3i + 4j is drawn as maths and read out in words', async ({ page }) => {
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
      const q = await answer(page, RESULTANT, '41');
      await q.getByRole('button', { name: /clue/i }).first().click();
      expect(await violations(page), `${scheme}: wrong answer and a hint`).toEqual([]);
      await answer(page, RESULTANT, '-41');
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
