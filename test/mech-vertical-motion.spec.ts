import AxeBuilder from '@axe-core/playwright';
import { readFileSync } from 'node:fs';
import { join } from 'node:path';
import type { Page } from '@playwright/test';
import { test, expect } from './support/fixtures';
import { openFresh } from './support/reload-fresh';

// The Mechanics "Motion under gravity" page in a real browser: typed answers are marked as the page promises (a
// correct answer is right, a value from a named slip gets its own message), the figures are drawn with their data, every
// label stays inside its picture and on no other label at 320px, the page is accessible light and dark in the states a
// student sees, and nothing is asked of another website. Every answer, wrong value and solution number is recomputed in
// test-unit/mech-vertical-motion.test.mjs.
const PAGE_PATH = '/courses/a-level-mechanics/vertical-motion.html';
const TAGS = ['wcag2a', 'wcag2aa', 'wcag21a', 'wcag21aa'];
const BUILT = readFileSync(join(__dirname, '..', 'public', 'courses', 'a-level-mechanics', 'vertical-motion.html'), 'utf8');

async function violations(page: Page) {
  const results = await new AxeBuilder({ page }).withTags(TAGS).analyze();
  return results.violations.map((v) => `${v.id}: ${v.help} (${v.nodes.length}) ${v.nodes[0]?.target.join(' ')}`);
}

// a coin's speed after falling; a ball thrown up (its time to the highest point); a stone thrown up from a platform (speed
// on landing); a planet's slow fall (time, exactly); a ball hit up from just above the ground (the greatest height above it)
const FALL_SPEED = '.q[data-answers="7.84"]';
const SIGNED_VELOCITY = '.q[data-answers="-34.3"]';
const LANDING_SPEED = '.q[data-answers="23.8"]';
const GREATEST_HEIGHT = '.q[data-answers="14.3"]';
const THROWN_UP_TIME = '.q[data-answers="1.71"]';

async function answer(page: Page, selector: string, typedAnswer: string) {
  const q = page.locator(selector);
  await q.getByLabel('Your answer').fill(typedAnswer);
  await q.getByRole('button', { name: 'Check' }).click();
  return q;
}

test.describe('the vertical-motion page marks answers as it promises', () => {
  test.beforeEach(async ({ page }) => { await page.goto(PAGE_PATH); });

  test('the right answer is marked right', async ({ page }) => {
    await expect(await answer(page, FALL_SPEED, '7.84')).toHaveClass(/q-correct/);
  });

  test('adding g and the time instead of multiplying gets its own message', async ({ page }) => {
    const q = await answer(page, FALL_SPEED, '10.6');
    await expect(q).not.toHaveClass(/q-correct/);
    await expect(q.locator('.q-feedback')).toContainText('multiply');
  });

  test('a falling stone with up as positive: the speed without its minus sign is not right and says why', async ({ page }) => {
    const q = await answer(page, SIGNED_VELOCITY, '34.3');
    await expect(q).not.toHaveClass(/q-correct/);
    await expect(q.locator('.q-feedback')).toContainText('negative');
    await expect(await answer(page, SIGNED_VELOCITY, '-34.3')).toHaveClass(/q-correct/);
  });

  test('a stone thrown up at 4 from a platform: treating it as dropped gets its own message', async ({ page }) => {
    const q = await answer(page, LANDING_SPEED, '23.4');
    await expect(q).not.toHaveClass(/q-correct/);
    await expect(q.locator('.q-feedback')).toContainText('dropped');
  });

  test('the height above the ground needs the height of the starting point added', async ({ page }) => {
    const q = await answer(page, GREATEST_HEIGHT, '13.1');
    await expect(q).not.toHaveClass(/q-correct/);
    await expect(q.locator('.q-feedback')).toContainText('1.2 metres');
  });

  test('an answer rounded to a different accuracy is not marked right', async ({ page }) => {
    await expect(await answer(page, THROWN_UP_TIME, '1.7')).not.toHaveClass(/q-correct/);
    await expect(await answer(page, THROWN_UP_TIME, '1.71')).toHaveClass(/q-correct/);
  });

  test('a multiple-choice question explains a wrong option, then marks the right one', async ({ page }) => {
    const q = page.locator('.q[data-type="mc"]', { hasText: 'A ball of mass 2 kilograms and a ball of mass 5 kilograms' });
    await q.getByRole('button', { name: /The 5 kilogram ball lands first/ }).click();
    await expect(q.locator('.q-feedback.oops')).toContainText('more mass to move');
    await q.getByRole('button', { name: /They reach the ground together/ }).click();
    await expect(q).toHaveClass(/q-correct/);
  });

  test('a "Now you finish it" blank marks a right and a wrong entry, accepts a negative number, and "Check my answer" opens', async ({ page }) => {
    // the dart: v = 0, a = -9.8 and the greatest height 40
    const faded = page.locator('.worked.faded', { hasText: 'A dart is thrown straight up' });
    const blanks = faded.locator('input.blank-input');
    await blanks.nth(0).fill('0');
    await blanks.nth(1).fill('9.8');
    await faded.getByRole('button', { name: 'Check' }).click();
    await expect(blanks.nth(0)).toHaveClass(/blank-right/);
    await expect(blanks.nth(1)).toHaveClass(/blank-wrong/);
    await blanks.nth(1).fill('-9.8');
    await blanks.nth(2).fill('40');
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
    const figureIds = [...BUILT.matchAll(/aria-labelledby="(vertical-motion-[a-z0-9-]+)-t /g)].map((found) => found[1]);
    expect(figureIds.length).toBeGreaterThanOrEqual(15);
    for (const id of figureIds) {
      const figure = page.locator(`svg[aria-labelledby="${id}-t ${id}-d"]`);
      await expect(figure, id).toHaveCount(1);
      expect((await figure.locator('desc').textContent())?.length ?? 0, id).toBeGreaterThan(30);
    }
    const dropped = page.locator('svg[data-figure="motionGraph"]').first();
    await expect(dropped.locator('text[data-axis="x"]')).toContainText('t (s)');
    await expect(dropped.locator('text[data-axis="y"]')).toContainText('v (m s');
    await expect(dropped.locator('circle.pt[data-t="3"][data-y="29.4"]')).toHaveCount(1);
  });

  test('the sketch of a ball on its way up has an upward dashed velocity arrow and a downward dotted double-headed acceleration arrow', async ({ page }) => {
    await page.goto(PAGE_PATH);
    const figure = page.locator('svg[aria-labelledby="vertical-motion-going-up-t vertical-motion-going-up-d"]');
    await expect(figure.locator('[data-force="v (up)"][data-angle="90"][data-kind="velocity"]')).toHaveCount(1);
    await expect(figure.locator('[data-force="a (down)"][data-angle="270"][data-kind="acceleration"]')).toHaveCount(1);
    await expect(figure.locator('g[data-force] line.velocity-arrow')).toHaveCount(1);
    await expect(figure.locator('g[data-force] line.acceleration-arrow')).toHaveCount(1);
  });

  test('the weight of a falling apple is a solid force arrow pointing down, not a dashed motion arrow', async ({ page }) => {
    await page.goto(PAGE_PATH);
    const figure = page.locator('svg[aria-labelledby="vertical-motion-apple-t vertical-motion-apple-d"]');
    await expect(figure.locator('[data-force="weight"][data-angle="270"][data-kind="force"]')).toHaveCount(1);
    await expect(figure.locator('line.motion-arrow')).toHaveCount(0);
  });

  test('a question figure sits inside its question, after the question text', async ({ page }) => {
    await page.goto(PAGE_PATH);
    await expect(page.locator(`${GREATEST_HEIGHT} .qtext + figure.qfig-lg svg`)).toHaveCount(1);
  });

  test('"Skip to the lesson" goes to the first lesson heading', async ({ page }) => {
    await page.goto(PAGE_PATH);
    await page.getByRole('link', { name: 'Skip to the lesson' }).click();
    await expect(page).toHaveURL(/#s-1-gravity-g-and-the-signs$/);
    await expect(page.locator('#s-1-gravity-g-and-the-signs')).toBeVisible();
  });

  test('the topic it builds on, Constant acceleration, is linked and opens', async ({ page }) => {
    await page.goto(PAGE_PATH);
    await expect(page.locator('a[href$="suvat.html"]').first()).toBeVisible();
    const response = await page.request.get('/courses/a-level-mechanics/suvat.html');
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
      const q = await answer(page, FALL_SPEED, '10.6');
      await q.getByRole('button', { name: /clue/i }).first().click();
      expect(await violations(page), `${scheme}: wrong answer and a hint`).toEqual([]);
      await answer(page, FALL_SPEED, '7.84');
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
