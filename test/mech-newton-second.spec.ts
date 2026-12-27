import AxeBuilder from '@axe-core/playwright';
import { readFileSync } from 'node:fs';
import { join } from 'node:path';
import type { Page } from '@playwright/test';
import { test, expect } from './support/fixtures';
import { openFresh } from './support/reload-fresh';

// The Mechanics "Newton's second law" page in a real browser: typed answers are marked as the page promises (a right
// answer, a value that is a named slip with its own message, a vector typed in another order), the author's messages
// show, the faded blanks are marked, every figure is drawn with its forces and its labels stay inside the picture and
// off each other at 320, 390 and 1280px, the page is accessible light and dark and at 320px, and nothing is asked of
// another website. Every answer and wrong value is recomputed in test-unit/mech-newton-second.test.mjs.
const PAGE_PATH = '/courses/a-level-mechanics/newton-second.html';
const TAGS = ['wcag2a', 'wcag2aa', 'wcag21a', 'wcag21aa'];
const BUILT = readFileSync(join(__dirname, '..', 'public', 'courses', 'a-level-mechanics', 'newton-second.html'), 'utf8');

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

// a 15 kg sack (weight 147), a skater slowing (-0.25), a bucket on a rope (255), the passenger's reaction (832), a vector (2i+3j)
const WEIGHT = '.q[data-answers="147"]';
const SKATER = '.q[data-answers="-0.25"]';
const BUCKET = '.q[data-answers="255"]';
const PASSENGER = '.q[data-answers="832"]';
const ACCELERATION_VECTOR = '.q[data-answers="2i+3j"]';

test.describe('the Newton second law page marks answers as it promises', () => {
  test.beforeEach(async ({ page }) => { await page.goto(PAGE_PATH); });

  test('the right weight is marked right, and g = 10 gets its own message', async ({ page }) => {
    const q = await answer(page, WEIGHT, '150');
    await expect(q).not.toHaveClass(/q-correct/);
    await expect(q.locator('.q-feedback')).toContainText('g');
    await answer(page, WEIGHT, '147');
    await expect(q).toHaveClass(/q-correct/);
  });

  test('an acceleration with the wrong sign is not right, and says the sign matters', async ({ page }) => {
    const q = await answer(page, SKATER, '0.25');
    await expect(q).not.toHaveClass(/q-correct/);
    await expect(q.locator('.q-feedback')).toContainText('sign');
    await answer(page, SKATER, '-0.25');
    await expect(q).toHaveClass(/q-correct/);
  });

  test('forgetting the acceleration in a vertical problem gets its own message', async ({ page }) => {
    const q = await answer(page, BUCKET, '245');
    await expect(q).not.toHaveClass(/q-correct/);
    await expect(q.locator('.q-feedback')).toContainText('weight alone');
    await answer(page, BUCKET, '255');
    await expect(q).toHaveClass(/q-correct/);
  });

  test('the weight instead of the reaction gets its own message in the exam part', async ({ page }) => {
    const q = await answer(page, PASSENGER, '784');
    await expect(q.locator('.q-feedback')).toContainText('weight');
    await answer(page, PASSENGER, '832');
    await expect(q).toHaveClass(/q-correct/);
  });

  test('an acceleration in i and j is accepted in any order, and the resultant force gets its own message', async ({ page }) => {
    const q = await answer(page, ACCELERATION_VECTOR, '6i+9j');
    await expect(q).not.toHaveClass(/q-correct/);
    await expect(q.locator('.q-feedback')).toContainText('divided by the mass');
    await answer(page, ACCELERATION_VECTOR, '3j+2i');
    await expect(q).toHaveClass(/q-correct/);
  });

  test('a multiple-choice question explains a wrong option, then marks the right one', async ({ page }) => {
    const q = page.locator('.q[data-type="mc"]', { hasText: 'Eli says:' });
    await q.getByRole('button', { name: /The weights of the stones are equal/ }).click();
    await expect(q.locator('.q-feedback.oops')).toContainText('5 times as large');
    await q.getByRole('button', { name: /The heavy stone also has 5 times the mass/ }).click();
    await expect(q).toHaveClass(/q-correct/);
  });

  test('a "Now you finish it" blank marks a right and a wrong entry, and "Check my answer" opens', async ({ page }) => {
    const faded = page.locator('.worked.faded').first();
    const blanks = faded.locator('input.blank-input');
    await blanks.nth(0).fill('6');
    await faded.getByRole('button', { name: 'Check' }).click();
    await expect(blanks.nth(0)).toHaveClass(/blank-wrong/);
    await blanks.nth(0).fill('60');
    await faded.getByRole('button', { name: 'Check' }).click();
    await expect(blanks.nth(0)).toHaveClass(/blank-right/);
    await expect(faded.locator('details.check-line')).toHaveAttribute('open', '');
  });

  test('a faded blank that may be negative or a word is marked right', async ({ page }) => {
    const faded = page.locator('.worked.faded').nth(1);
    const blanks = faded.locator('input.blank-input');
    await blanks.nth(0).fill('-15');
    await blanks.nth(1).fill('-3');
    await blanks.nth(2).fill('left');
    await faded.getByRole('button', { name: 'Check' }).click();
    for (const index of [0, 1, 2]) await expect(blanks.nth(index)).toHaveClass(/blank-right/);
  });

  test('every exam part shows its mark scheme in the solution, with M or B or A marks', async ({ page }) => {
    const schemes = await page.locator('.exam-section .markscheme').evaluateAll((nodes) => nodes.map((node) => node.textContent ?? ''));
    expect(schemes.length).toBe(8);
    for (const scheme of schemes) expect(scheme).toMatch(/\b[MAB]1\b/);
  });
});

test.describe('the figures are drawn from their forces and fit the screen', () => {
  const FORCE_COUNTS: Record<string, number> = {
    'crate-pushed': 4, 'trolley-track': 3, 'car-driving': 5, 'lorry-driving': 5, 'box-sliding': 4, 'q-cyclist': 5, 'q-wagon': 4, 'q-skater': 4, 'q-car-mass': 5,
    'crate-cable': 3, 'woman-lift': 3, 'stone-falling': 2, 'load-winched': 2, 'q-bucket': 3, 'q-cage': 3, minibus: 4, 'sledge-slowing': 4, 'lift-from-rest': 2,
    'q-box-from-rest': 3, 'q-truck-braking': 4, 'q-car-speeding': 4, 'vector-forces': 2, 'vector-unknown': 2, 'vector-weight': 3, 'q-vector-weight': 2,
    'car-and-trailer': 5, 'trailer-alone': 5, train: 5, 'q-caravan': 5, 'model-smooth': 4, 'model-rough': 5, 'model-trailer': 5, 'tow-bar': 4, 'tow-bar-system': 4, 'train-bodies': 7, coaches: 5,
    'trolley-first': 2, 'trolley-double-force': 2, 'trolley-double-mass': 2,
  };

  test('each figure is on the page with one arrow for each force, a title and a description', async ({ page }) => {
    await page.goto(PAGE_PATH);
    for (const [name, count] of Object.entries(FORCE_COUNTS)) {
      const id = `newton-second-${name}`;
      const figure = page.locator(`svg[aria-labelledby="${id}-t ${id}-d"]`);
      await expect(figure, id).toHaveCount(1);
      await expect(figure.locator('[data-force]'), id).toHaveCount(count);
      expect((await figure.locator('desc').textContent())?.length ?? 0, id).toBeGreaterThan(40);
    }
    // a question figure sits inside its question, after the question text
    await expect(page.locator('.q', { hasText: 'cyclist and bicycle have a total mass of 80 kg' }).locator('.qtext + figure.qfig-lg svg')).toHaveCount(1);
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
    await expect(page).toHaveURL(/#s-1-force-mass-and-acceleration$/);
    await expect(page.locator('#s-1-force-mass-and-acceleration')).toBeVisible();
  });

  test('the topics it builds on are named in the "builds on" box and listed as prerequisites', async ({ page }) => {
    await page.goto(PAGE_PATH);
    await expect(page.locator('.key').first()).toContainText('Forces and equilibrium');
    await expect(page.locator('.key').first()).toContainText('Constant acceleration');
  });

  test('the equation F = ma and the vectors are drawn as maths and read out in words', async ({ page }) => {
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
      const q = await answer(page, SKATER, '0.25');
      await q.getByRole('button', { name: /clue/i }).first().click();
      expect(await violations(page), `${scheme}: wrong answer and a hint`).toEqual([]);
      await answer(page, SKATER, '-0.25');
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
