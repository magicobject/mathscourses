import AxeBuilder from '@axe-core/playwright';
import { readFileSync } from 'node:fs';
import { join } from 'node:path';
import type { Page } from '@playwright/test';
import { test, expect } from './support/fixtures';
import { openFresh } from './support/reload-fresh';

// The Mechanics "Constant acceleration" page in a real browser: typed answers are marked as the page promises (a
// correct answer is right, a value from a named slip gets its own message), the figures are drawn with their data, every
// label stays inside its picture and on no other label at 320px, the page is accessible light and dark in the states a
// student sees, and nothing is asked of another website. Every answer, wrong value and solution number is recomputed in
// test-unit/mech-suvat.test.mjs.
const PAGE_PATH = '/courses/a-level-mechanics/suvat.html';
const TAGS = ['wcag2a', 'wcag2aa', 'wcag21a', 'wcag21aa'];
const BUILT = readFileSync(join(__dirname, '..', 'public', 'courses', 'a-level-mechanics', 'suvat.html'), 'utf8');

async function violations(page: Page) {
  const results = await new AxeBuilder({ page }).withTags(TAGS).analyze();
  return results.violations.map((v) => `${v.id}: ${v.help} (${v.nodes.length}) ${v.nodes[0]?.target.join(' ')}`);
}

// a skater's final velocity; a car's acceleration from two velocities; a braking car's stopping distance
const FINAL_VELOCITY = '.q[data-answers="5.5"]';
const ACCELERATION = '.q[data-answers="1.75"]';
const STOPPING = '.q[data-answers="90"]';
const TIME_ROOT = '.q[data-answers="31.6"]';

async function answer(page: Page, selector: string, typedAnswer: string) {
  const q = page.locator(selector);
  await q.getByLabel('Your answer').fill(typedAnswer);
  await q.getByRole('button', { name: 'Check' }).click();
  return q;
}

test.describe('the suvat page marks answers as it promises', () => {
  test.beforeEach(async ({ page }) => { await page.goto(PAGE_PATH); });

  test('the right answer is marked right', async ({ page }) => {
    await expect(await answer(page, FINAL_VELOCITY, '5.5')).toHaveClass(/q-correct/);
  });

  test('forgetting to multiply by the time gets its own message', async ({ page }) => {
    const q = await answer(page, FINAL_VELOCITY, '2.7');
    await expect(q).not.toHaveClass(/q-correct/);
    await expect(q.locator('.q-feedback')).toContainText('multiply it by');
  });

  test('subtracting the velocities the wrong way round, a negative acceleration, gets its own message', async ({ page }) => {
    const q = await answer(page, ACCELERATION, '-1.75');
    await expect(q).not.toHaveClass(/q-correct/);
    await expect(q.locator('.q-feedback')).toContainText('the final velocity take away the initial one');
  });

  test('a stopping distance with the wrong sign for a deceleration is not marked right and says why', async ({ page }) => {
    const q = await answer(page, STOPPING, '-90');
    await expect(q).not.toHaveClass(/q-correct/);
    await expect(q.locator('.q-feedback')).toContainText('A deceleration is');
  });

  test('an answer rounded to a different accuracy is not marked right', async ({ page }) => {
    await expect(await answer(page, TIME_ROOT, '31.62')).not.toHaveClass(/q-correct/);
    await expect(await answer(page, TIME_ROOT, '31.6')).toHaveClass(/q-correct/);
  });

  test('a multiple-choice question explains a wrong option, then marks the right one', async ({ page }) => {
    const q = page.locator('.q[data-type="mc"]', { hasText: 'Which phrase tells you that the initial velocity' });
    await q.getByRole('button', { name: /A ball comes to rest/ }).click();
    await expect(q.locator('.q-feedback.oops')).toContainText('final velocity');
    await q.getByRole('button', { name: /A ball is released from rest/ }).click();
    await expect(q).toHaveClass(/q-correct/);
  });

  test('a "Now you finish it" blank marks a right and a wrong entry, accepts a negative number, and "Check my answer" opens', async ({ page }) => {
    // the boat: v = 0 and a = -1.5
    const faded = page.locator('.worked.faded').first();
    const blanks = faded.locator('input.blank-input');
    await blanks.nth(0).fill('0');
    await blanks.nth(1).fill('1.5');
    await faded.getByRole('button', { name: 'Check' }).click();
    await expect(blanks.nth(0)).toHaveClass(/blank-right/);
    await expect(blanks.nth(1)).toHaveClass(/blank-wrong/);
    await blanks.nth(1).fill('-1.5');
    await faded.getByRole('button', { name: 'Check' }).click();
    await expect(blanks.nth(1)).toHaveClass(/blank-right/);
    await expect(faded.locator('details.check-line')).toHaveAttribute('open', '');
  });

  test('every exam part shows its mark scheme in the solution, with M or B or A marks', async ({ page }) => {
    const schemes = await page.locator('.exam-section .markscheme').evaluateAll((nodes) => nodes.map((node) => node.textContent ?? ''));
    expect(schemes.length).toBeGreaterThanOrEqual(9);
    for (const scheme of schemes) expect(scheme).toMatch(/\b[MAB]1\b/);
  });
});

test.describe('the figures and the links are drawn', () => {
  test('every figure is drawn, with a title and description, and the velocity-time graphs carry their axes and units', async ({ page }) => {
    await page.goto(PAGE_PATH);
    const figureIds = [...BUILT.matchAll(/aria-labelledby="(suvat-[a-z0-9-]+)-t /g)].map((found) => found[1]);
    expect(figureIds.length).toBeGreaterThanOrEqual(20);
    for (const id of figureIds) {
      const figure = page.locator(`svg[aria-labelledby="${id}-t ${id}-d"]`);
      await expect(figure, id).toHaveCount(1);
      expect((await figure.locator('desc').textContent())?.length ?? 0, id).toBeGreaterThan(30);
    }
    const cyclist = page.locator('svg[data-figure="motionGraph"]').first();
    await expect(cyclist.locator('text[data-axis="x"]')).toContainText('t (s)');
    await expect(cyclist.locator('text[data-axis="y"]')).toContainText('v (m s');
    await expect(cyclist.locator('circle.pt[data-t="4"][data-y="11"]')).toHaveCount(1);
  });

  test('the sketch of the braking car has a forward velocity arrow and a backward acceleration arrow, the velocity dashed and the acceleration dotted', async ({ page }) => {
    await page.goto(PAGE_PATH);
    const figure = page.locator('svg[aria-labelledby="suvat-braking-car-t suvat-braking-car-d"]');
    await expect(figure.locator('[data-force="u = 20 m s^-1"][data-angle="0"][data-kind="velocity"]')).toHaveCount(1);
    await expect(figure.locator('[data-force="a = -4 m s^-2"][data-angle="180"][data-kind="acceleration"]')).toHaveCount(1);
    await expect(figure.locator('.motion-arrow-group[data-force] line.velocity-arrow')).toHaveCount(1);
    await expect(figure.locator('.motion-arrow-group[data-force] line.acceleration-arrow')).toHaveCount(1);
    // the key names both styles, so a student can tell them apart without colour
    await expect(figure.locator('line.velocity-arrow')).toHaveCount(2);
    await expect(figure.locator('line.acceleration-arrow')).toHaveCount(2);
  });

  test('a question figure sits inside its question, after the question text', async ({ page }) => {
    await page.goto(PAGE_PATH);
    await expect(page.locator(`${STOPPING} .qtext + figure.qfig-lg svg`)).toHaveCount(1);
  });

  test('"Skip to the lesson" goes to the first lesson heading', async ({ page }) => {
    await page.goto(PAGE_PATH);
    await page.getByRole('link', { name: 'Skip to the lesson' }).click();
    await expect(page).toHaveURL(/#s-1-the-five-quantities-and-their-signs$/);
    await expect(page.locator('#s-1-the-five-quantities-and-their-signs')).toBeVisible();
  });

  test('the A-level Pure topic it builds on is linked and opens', async ({ page }) => {
    await page.goto(PAGE_PATH);
    await expect(page.locator('a[href="../a-level/quadratics.html"]').first()).toBeVisible();
    const response = await page.request.get('/courses/a-level/quadratics.html');
    expect(response.ok()).toBe(true);
  });

  test('no id is used twice on the page', async () => {
    const seen = new Map<string, number>();
    for (const found of BUILT.matchAll(/\sid="([^"]+)"/g)) seen.set(found[1], (seen.get(found[1]) ?? 0) + 1);
    expect([...seen].filter(([, count]) => count > 1)).toEqual([]);
  });
});

test.describe('the page is accessible and its figures fit, in the states a student sees', () => {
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

  test('every label in every figure stays inside its picture and on no other label, at 320px, light and dark', async ({ page }) => {
    test.setTimeout(90_000);
    await page.setViewportSize({ width: 320, height: 640 });
    for (const scheme of ['light', 'dark'] as const) {
      await page.emulateMedia({ colorScheme: scheme });
      await page.goto(PAGE_PATH);
      const problems = await page.evaluate(() => {
        const found: string[] = [];
        document.querySelectorAll('svg.mech-fig').forEach((svg) => {
          const picture = svg.getBoundingClientRect();
          const texts = [...svg.querySelectorAll('text')].filter((t) => (t.textContent ?? '').trim() !== '');
          const boxes = texts.map((t) => t.getBoundingClientRect());
          const name = svg.getAttribute('aria-labelledby')?.split(' ')[0] ?? 'figure';
          boxes.forEach((box, i) => {
            if (box.left < picture.left - 1 || box.right > picture.right + 1 || box.top < picture.top - 1 || box.bottom > picture.bottom + 1) found.push(`${name}: "${texts[i].textContent}" is outside the picture`);
            for (let j = i + 1; j < boxes.length; j += 1) {
              const across = Math.min(box.right, boxes[j].right) - Math.max(box.left, boxes[j].left);
              const down = Math.min(box.bottom, boxes[j].bottom) - Math.max(box.top, boxes[j].top);
              if (across > 1 && down > 3) found.push(`${name}: "${texts[i].textContent}" overlaps "${texts[j].textContent}"`);
            }
          });
        });
        return found;
      });
      expect(problems, scheme).toEqual([]);
    }
  });

  test('after a wrong answer, a hint, and a right answer, in light and dark', async ({ page }) => {
    test.setTimeout(150_000);
    for (const scheme of ['light', 'dark'] as const) {
      await page.emulateMedia({ colorScheme: scheme });
      await openFresh(page, PAGE_PATH);
      const q = await answer(page, FINAL_VELOCITY, '2.7');
      await q.getByRole('button', { name: /clue/i }).first().click();
      expect(await violations(page), `${scheme}: wrong answer and a hint`).toEqual([]);
      await answer(page, FINAL_VELOCITY, '5.5');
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
