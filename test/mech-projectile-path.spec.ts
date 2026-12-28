import AxeBuilder from '@axe-core/playwright';
import { servedHref } from '../scripts/clean-links.mjs';
import { readFileSync } from 'node:fs';
import { join } from 'node:path';
import type { Page } from '@playwright/test';
import { test, expect } from './support/fixtures';
import { openFresh } from './support/reload-fresh';

// The Mechanics "The path of a projectile" page in a real browser: typed answers are marked as the page promises (a right
// answer, a value from a named slip with its own message, an answer to a different accuracy), multiple-choice reasons show,
// the faded blanks mark, every figure is drawn with its title and description, labels stay inside the picture and off each
// other at 320 and 1280 pixels, the page is accessible in the states a student sees (light, dark, 320px) and nothing is
// asked of another website. Every key, wrong value and figure is recomputed in test-unit/mech-projectile-path.test.mjs.
const PAGE_PATH = '/courses/a-level-mechanics/projectile-path.html';
const TAGS = ['wcag2a', 'wcag2aa', 'wcag21a', 'wcag21aa'];
const BUILT = readFileSync(join(__dirname, '..', 'public', 'courses', 'a-level-mechanics', 'projectile-path.html'), 'utf8');

async function violations(page: Page) {
  const results = await new AxeBuilder({ page }).withTags(TAGS).analyze();
  return results.violations.map((v) => `${v.id}: ${v.help} (${v.nodes.length}) ${v.nodes[0]?.target.join(' ')}`);
}

/** The one question with this answer key that also contains this text. */
async function answer(page: Page, key: string, questionText: string, typed: string) {
  const q = page.locator(`.q[data-answers="${key}"]`, { hasText: questionText });
  await expect(q).toHaveCount(1);
  await q.getByLabel('Your answer').fill(typed);
  await q.getByRole('button', { name: 'Check' }).click();
  return q;
}

// the smaller of two launch angles for a target (35.4); a height from the equation of the path (6.37); a range (52.4); a
// landing distance from a bridge (34.8)
const SMALLER_ANGLE = ['35.4', 'hit at 17 metres per second towards a target'] as const;
const PATH_HEIGHT = ['6.37', 'hit from level ground at 25 metres per second'] as const;
const RANGE = ['52.4', 'hit from level ground at 23 metres per second'] as const;
const BRIDGE = ['34.8', 'bridge 12 metres above a river'] as const;

test.describe('the page marks answers as it promises', () => {
  test.beforeEach(async ({ page }) => { await page.goto(PAGE_PATH); });

  test('the right answer is marked right', async ({ page }) => {
    await expect(await answer(page, ...SMALLER_ANGLE, '35.4')).toHaveClass(/q-correct/);
  });

  test('giving the larger angle, or the tangent, gets its own message', async ({ page }) => {
    const larger = await answer(page, ...SMALLER_ANGLE, '65.9');
    await expect(larger).not.toHaveClass(/q-correct/);
    await expect(larger.locator('.q-feedback')).toContainText('larger angle');
    const tangent = await answer(page, ...SMALLER_ANGLE, '0.710');
    await expect(tangent.locator('.q-feedback')).toContainText('tan');
  });

  test('using the cosine instead of its square in the path, and using g = 10, each get their own message', async ({ page }) => {
    const unsquared = await answer(page, ...PATH_HEIGHT, '8.61');
    await expect(unsquared.locator('.q-feedback')).toContainText('squared');
    const gravity = await answer(page, ...PATH_HEIGHT, '6.03');
    await expect(gravity.locator('.q-feedback')).toContainText('g=10');
    await expect(await answer(page, ...PATH_HEIGHT, '6.37')).toHaveClass(/q-correct/);
  });

  test('giving the greatest range for an angle that is not 45 degrees says why that is wrong', async ({ page }) => {
    const q = await answer(page, ...RANGE, '54.0');
    await expect(q).not.toHaveClass(/q-correct/);
    await expect(q.locator('.q-feedback')).toContainText('greatest range');
  });

  test('treating a landing below the launch point as a landing at the launch level says the stone goes further', async ({ page }) => {
    const q = await answer(page, ...BRIDGE, '20.0');
    await expect(q).not.toHaveClass(/q-correct/);
    await expect(q.locator('.q-feedback')).toContainText('launch level');
  });

  test('an answer rounded to a different accuracy is not marked right', async ({ page }) => {
    await expect(await answer(page, ...RANGE, '52.41')).not.toHaveClass(/q-correct/);
    await expect(await answer(page, ...RANGE, '52.4')).toHaveClass(/q-correct/);
  });

  test('a multiple-choice question explains a wrong option, then marks the right one', async ({ page }) => {
    const q = page.locator('.q[data-type="mc"]', { hasText: 'Two launch angles, 24' });
    await q.getByRole('button', { name: /15/ }).click();
    await expect(q.locator('.q-feedback.oops')).toContainText('lower than the top of the wall');
    await q.getByRole('button', { name: /between the two angles/ }).click();
    await expect(q).toHaveClass(/q-correct/);
  });

  test('a "Now you finish it" blank marks a right and a wrong entry, and "Check my answer" opens', async ({ page }) => {
    const faded = page.locator('.worked.faded', { hasText: 'A ball is hit at 23 metres per second' });
    const blanks = faded.locator('input.blank-input');
    await blanks.nth(0).fill('10');
    await blanks.nth(1).fill('15.71');
    await faded.getByRole('button', { name: 'Check' }).click();
    await expect(blanks.nth(0)).toHaveClass(/blank-wrong/);
    await expect(blanks.nth(1)).toHaveClass(/blank-right/);
    await blanks.nth(0).fill('10.71');
    await blanks.nth(2).fill('69.1');
    await blanks.nth(3).fill('29.3');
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

test.describe('the figures are drawn', () => {
  test('every figure is drawn, with a title and description, and the graphs carry their axes and units', async ({ page }) => {
    await page.goto(PAGE_PATH);
    const figureIds = [...BUILT.matchAll(/aria-labelledby="(projectile-path-[a-z0-9-]+)-t /g)].map((found) => found[1]);
    expect(figureIds.length).toBeGreaterThanOrEqual(25);
    for (const id of figureIds) {
      const figure = page.locator(`svg[aria-labelledby="${id}-t ${id}-d"]`);
      await expect(figure, id).toHaveCount(1);
      expect((await figure.locator('desc').textContent())?.length ?? 0, id).toBeGreaterThan(30);
    }
    const graph = page.locator('svg[data-figure="motionGraph"]').first();
    await expect(graph.locator('text[data-axis="x"]')).toContainText('x (m)');
    await expect(graph.locator('text[data-axis="y"]')).toContainText('y (m)');
  });

  test('a path figure marks the launch angle and the true shape of the path, and the two-path graph has a dashed second path', async ({ page }) => {
    await page.goto(PAGE_PATH);
    const figure = page.locator('svg[data-figure="projectilePath"][data-speed="18"][data-angle="40"]');
    await expect(figure).toHaveCount(1);
    await expect(figure.locator('.angle-group')).toHaveCount(1);
    await expect(figure.locator('path.curve')).toHaveCount(1);
    const twoPaths = page.locator('svg[aria-labelledby="projectile-path-worked-two-angles-t projectile-path-worked-two-angles-d"]');
    await expect(twoPaths.locator('polyline.curve')).toHaveCount(2);
    await expect(twoPaths.locator('polyline.curve-b')).toHaveCount(1);
  });

  test('a question figure sits inside its question, after the question text', async ({ page }) => {
    await page.goto(PAGE_PATH);
    const q = page.locator(`.q[data-answers="${PATH_HEIGHT[0]}"]`, { hasText: PATH_HEIGHT[1] });
    await expect(q.locator('.qtext + figure.qfig-lg svg.mech-fig')).toHaveCount(1);
  });

  test('on a phone and on a desktop, every figure fits, every label stays inside its picture and no label sits on another label', async ({ page }) => {
    test.setTimeout(120_000);
    for (const width of [320, 1280]) {
      await page.setViewportSize({ width, height: 800 });
      await page.goto(PAGE_PATH);
      const found = await page.evaluate((viewportWidth) => {
        const problems: string[] = [];
        document.querySelectorAll('main svg.mech-fig').forEach((svg) => {
          const picture = svg.getBoundingClientRect();
          const id = svg.getAttribute('aria-labelledby') ?? '';
          if (picture.right > viewportWidth + 1) problems.push(`${id}: wider than the screen`);
          const texts = [...svg.querySelectorAll('text')].filter((t) => (t.textContent ?? '').trim() !== '');
          const boxes = texts.map((t) => t.getBoundingClientRect());
          boxes.forEach((box, i) => {
            if (box.left < picture.left - 1 || box.right > picture.right + 1 || box.top < picture.top - 1 || box.bottom > picture.bottom + 1) problems.push(`${id}: "${texts[i].textContent}" is outside the picture`);
            for (let j = i + 1; j < boxes.length; j += 1) {
              const across = Math.min(box.right, boxes[j].right) - Math.max(box.left, boxes[j].left);
              const down = Math.min(box.bottom, boxes[j].bottom) - Math.max(box.top, boxes[j].top);
              if (across > 1 && down > 3) problems.push(`${id}: "${texts[i].textContent}" overlaps "${texts[j].textContent}"`);
            }
          });
        });
        return problems;
      }, width);
      expect(found, `at ${width}px`).toEqual([]);
    }
  });
});

test.describe('the page reads as the lesson says', () => {
  test('"Skip to the lesson" goes to the first lesson heading', async ({ page }) => {
    await page.goto(PAGE_PATH);
    await page.getByRole('link', { name: 'Skip to the lesson' }).click();
    await expect(page).toHaveURL(/#s-1-the-equation-of-the-path$/);
    await expect(page.locator('#s-1-the-equation-of-the-path')).toBeVisible();
  });

  test('the topics it builds on are linked and open', async ({ page }) => {
    await page.goto(PAGE_PATH);
    for (const href of ['../a-level/trig-identities.html', '../a-level/quadratics.html']) {
      await expect(page.locator(`a[href="${servedHref(`${href}`, () => true)}"]`).first()).toBeVisible();
      const response = await page.request.get(new URL(href, `http://localhost${PAGE_PATH}`).pathname);
      expect(response.ok()).toBe(true);
    }
  });

  test('the sections come in order: warm-up, four lessons, flip it, modelling assumptions, spot the mistake, mixed review, exam style', async ({ page }) => {
    await page.goto(PAGE_PATH);
    const headings = await page.locator('main h2').allTextContents();
    const order = ['Warm-up', '1. ', 'Check your knowledge: the equation of the path', '2. ', 'Check your knowledge: the launch angle', '3. ', 'Check your knowledge: range, greatest height', '4. ', 'Check your knowledge: clearing a wall', 'Flip it', 'Check your knowledge: flip it', 'Modelling assumptions', 'Spot the mistake', 'Check your knowledge: mixed', 'Exam style'];
    let from = 0;
    for (const start of order) {
      const at = headings.findIndex((text, index) => index >= from && text.startsWith(start));
      expect(at, `"${start}" comes after the heading before it`).toBeGreaterThanOrEqual(from);
      from = at + 1;
    }
  });

  test('no id is used twice on the page', async () => {
    const seen = new Map<string, number>();
    for (const found of BUILT.matchAll(/\sid="([^"]+)"/g)) seen.set(found[1], (seen.get(found[1]) ?? 0) + 1);
    expect([...seen].filter(([, count]) => count > 1)).toEqual([]);
  });
});

test.describe('the page is accessible in the states a student sees', () => {
  test('light, dark and 320px wide, with every check line open, and no sideways scroll', async ({ page }) => {
    test.setTimeout(120_000);
    await page.setViewportSize({ width: 320, height: 640 });
    for (const scheme of ['light', 'dark'] as const) {
      await page.emulateMedia({ colorScheme: scheme });
      await page.goto(PAGE_PATH);
      await page.locator('details.check-line').evaluateAll((nodes) => nodes.forEach((node) => node.setAttribute('open', '')));
      expect(await violations(page), `${scheme}: opened`).toEqual([]);
      expect(await page.evaluate(() => document.documentElement.scrollWidth), `${scheme}: no sideways scroll`).toBeLessThanOrEqual(320);
    }
  });

  test('after a wrong answer, a hint, and a right answer, in light and dark', async ({ page }) => {
    test.setTimeout(180_000);
    for (const scheme of ['light', 'dark'] as const) {
      await page.emulateMedia({ colorScheme: scheme });
      await openFresh(page, PAGE_PATH);
      const q = await answer(page, ...SMALLER_ANGLE, '65.9');
      await q.getByRole('button', { name: /clue/i }).first().click();
      expect(await violations(page), `${scheme}: wrong answer and a hint`).toEqual([]);
      await answer(page, ...SMALLER_ANGLE, '35.4');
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
