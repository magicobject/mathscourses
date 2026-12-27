import AxeBuilder from '@axe-core/playwright';
import { readFileSync } from 'node:fs';
import { join } from 'node:path';
import type { Page } from '@playwright/test';
import { test, expect } from './support/fixtures';
import { openFresh } from './support/reload-fresh';

// The Mechanics "Friction" page in a real browser: typed answers are marked as the page promises (a right answer, a value
// that is a named slip with its own message), the author's messages show, the faded blanks are marked, every figure is
// drawn with its forces and its labels stay inside the picture and off each other at 320, 390 and 1280px, the page is
// accessible light and dark and at 320px, and nothing is asked of another website. Every answer and wrong value is
// recomputed in test-unit/mech-friction.test.mjs.
const PAGE_PATH = '/courses/a-level-mechanics/friction.html';
const TAGS = ['wcag2a', 'wcag2aa', 'wcag21a', 'wcag21aa'];
const BUILT = readFileSync(join(__dirname, '..', 'public', 'courses', 'a-level-mechanics', 'friction.html'), 'utf8');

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

// the greatest friction on a 7 kg block (41.2), the acceleration down a slope (5.1), the coefficient of friction from a
// slope (0.389), the exam's constant-speed tension (34.4), the contact force from R and F (74)
const GREATEST_FRICTION = '.q[data-answers="41.2"]';
const SLIDING_DOWN = '.q[data-answers="5.1"]';
const COEFFICIENT_FROM_SLOPE = '.q[data-answers="0.389"]';
const ROPE_TENSION = '.q[data-answers="34.4"]';
const CONTACT_FORCE = '.q[data-answers="74"]';

test.describe('the Friction page marks answers as it promises', () => {
  test.beforeEach(async ({ page }) => { await page.goto(PAGE_PATH); });

  test('the greatest friction is marked right, and using the mass instead of the weight gets its own message', async ({ page }) => {
    const q = await answer(page, GREATEST_FRICTION, '4.2');
    await expect(q).not.toHaveClass(/q-correct/);
    await expect(q.locator('.q-feedback')).toContainText('normal reaction is the weight');
    await answer(page, GREATEST_FRICTION, '41.2');
    await expect(q).toHaveClass(/q-correct/);
  });

  test('leaving the friction out on a slope gets its own message', async ({ page }) => {
    const q = await answer(page, SLIDING_DOWN, '6.56');
    await expect(q).not.toHaveClass(/q-correct/);
    await expect(q.locator('.q-feedback')).toContainText('friction must be taken away');
    await answer(page, SLIDING_DOWN, '5.1');
    await expect(q).toHaveClass(/q-correct/);
  });

  test('tan of the angle is not the coefficient of friction for a body that accelerates', async ({ page }) => {
    const q = await answer(page, COEFFICIENT_FROM_SLOPE, '0.700');
    await expect(q).not.toHaveClass(/q-correct/);
    await expect(q.locator('.q-feedback')).toContainText('on the point of slipping');
    await answer(page, COEFFICIENT_FROM_SLOPE, '0.389');
    await expect(q).toHaveClass(/q-correct/);
  });

  test('ignoring the angle of the rope gets its own message in the exam part', async ({ page }) => {
    const q = await answer(page, ROPE_TENSION, '32.9');
    await expect(q.locator('.q-feedback')).toContainText('ignores the angle');
    await answer(page, ROPE_TENSION, '34.4');
    await expect(q).toHaveClass(/q-correct/);
  });

  test('adding R and F for the contact force gets its own message', async ({ page }) => {
    const q = await answer(page, CONTACT_FORCE, '94');
    await expect(q).not.toHaveClass(/q-correct/);
    await expect(q.locator('.q-feedback')).toContainText('Pythagoras');
    await answer(page, CONTACT_FORCE, '74');
    await expect(q).toHaveClass(/q-correct/);
  });

  test('a multiple-choice question explains a wrong option, then marks the right one', async ({ page }) => {
    const q = page.locator('.q[data-type="mc"]', { hasText: 'Eli says:' });
    await q.getByRole('button', { name: /There is no friction on a body that is being pulled/ }).click();
    await expect(q.locator('.q-feedback.oops')).toContainText('down the slope');
    await q.getByRole('button', { name: /Friction acts against the sliding/ }).click();
    await expect(q).toHaveClass(/q-correct/);
  });

  test('a "Now you finish it" blank marks a right and a wrong entry, and "Check my answer" opens', async ({ page }) => {
    const faded = page.locator('.worked.faded').first();
    const blanks = faded.locator('input.blank-input');
    await blanks.nth(0).fill('40');
    await faded.getByRole('button', { name: 'Check' }).click();
    await expect(blanks.nth(0)).toHaveClass(/blank-wrong/);
    await blanks.nth(0).fill('392');
    await blanks.nth(1).fill('137.2');
    await faded.getByRole('button', { name: 'Check' }).click();
    await expect(blanks.nth(0)).toHaveClass(/blank-right/);
    await expect(blanks.nth(1)).toHaveClass(/blank-right/);
    await expect(faded.locator('details.check-line')).toHaveAttribute('open', '');
  });

  test('a faded blank that is a word, or a rounded value typed two ways, is marked right', async ({ page }) => {
    const sled = page.locator('.worked.faded').nth(1);
    const words = sled.locator('input.blank-input');
    await words.nth(0).fill('176.4');
    await words.nth(1).fill('35.28');
    await words.nth(2).fill('stays');
    await sled.getByRole('button', { name: 'Check' }).click();
    for (const index of [0, 1, 2]) await expect(words.nth(index)).toHaveClass(/blank-right/);
    const crate = page.locator('.worked.faded', { hasText: 'loading ramp' });
    const crateBlanks = crate.locator('input.blank-input');
    await crateBlanks.nth(0).fill('94.66');
    await crateBlanks.nth(1).fill('28.4');
    await crateBlanks.nth(2).fill('25.4');
    await crateBlanks.nth(3).fill('stays');
    await crate.getByRole('button', { name: 'Check' }).click();
    for (const index of [0, 1, 2, 3]) await expect(crateBlanks.nth(index)).toHaveClass(/blank-right/);
  });

  test('every exam part shows its mark scheme in the solution, with M or B or A marks', async ({ page }) => {
    const schemes = await page.locator('.exam-section .markscheme').evaluateAll((nodes) => nodes.map((node) => node.textContent ?? ''));
    expect(schemes.length).toBe(7);
    for (const scheme of schemes) expect(scheme).toMatch(/\b[MAB]1\b/);
  });
});

test.describe('the figures are drawn from their forces and fit the screen', () => {
  const FORCE_COUNTS: Record<string, number> = {
    'crate-pushed': 4, 'box-limiting': 4, 'q-block': 4, 'q-suitcase': 4, 'q-box-pushed': 4, 'trolley-pushed': 5, 'box-sliding': 4, 'sack-pulled': 4,
    'q-block-pushed': 5, 'q-puck': 4, 'q-crate-stopping': 4, 'q-box-shoved': 5, 'q-sled': 5, 'block-slope': 3, 'box-ramp': 3, 'slope-limiting': 3,
    'q-slope-skier': 3, 'q-slope-tray': 3, 'q-slope-limiting': 3, 'q-slope-suitcase': 3, 'block-sliding-down': 4, 'parcel-pulled-up': 5,
    'particle-up-slows': 4, 'q-down-42': 4, 'q-hauled-up': 5, 'q-down-35': 4, 'q-up-20': 4, 'q-released': 3, 'block-components': 4, 'block-contact': 3,
    'block-slope-35': 3, 'model-smooth': 4, 'model-rough': 5, 'model-slope': 3, 'trolley-flip': 4, 'block-pulled-flip': 4,
    'q-box-flip': 4, 'q-sledge-flip': 5, 'exam-crate': 4, 'exam-parcel': 3, 'q-steepest': 3, 'q-slide-time': 3,
    'push-20': 4, 'push-40': 4, 'push-60': 5, 'slope-parts': 5, 'block-slope-contact': 2,
  };

  test('each figure is on the page with one arrow for each force, a title and a description', async ({ page }) => {
    await page.goto(PAGE_PATH);
    for (const [name, count] of Object.entries(FORCE_COUNTS)) {
      const id = `friction-${name}`;
      const figure = page.locator(`svg[aria-labelledby="${id}-t ${id}-d"]`);
      await expect(figure, id).toHaveCount(1);
      await expect(figure.locator('[data-force]'), id).toHaveCount(count);
      expect((await figure.locator('desc').textContent())?.length ?? 0, id).toBeGreaterThan(40);
    }
    await expect(page.locator('.q', { hasText: 'suitcase of mass 30 kg' }).locator('.qtext + figure.qfig-lg svg')).toHaveCount(1);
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
    await expect(page).toHaveURL(/#s-1-limiting-friction-and-the-point-of-sli$/);
    await expect(page.locator('#s-1-limiting-friction-and-the-point-of-sli')).toBeVisible();
  });

  test('the topic it builds on is named in the "builds on" box', async ({ page }) => {
    await page.goto(PAGE_PATH);
    await expect(page.locator('.key').first()).toContainText('Smooth inclined planes');
  });

  test('the model F less than or equal to mu R is drawn as maths and read out in words', async ({ page }) => {
    await page.goto(PAGE_PATH);
    expect(await page.locator('main math').count()).toBeGreaterThan(100);
    expect(await page.locator('main math[alttext]').count()).toBe(await page.locator('main math').count());
    const modelAlttext = await page.locator('.key math[alttext*="mu"]').first().getAttribute('alttext');
    expect(modelAlttext).toBeTruthy();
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
      const q = await answer(page, GREATEST_FRICTION, '4.2');
      await q.getByRole('button', { name: /clue/i }).first().click();
      expect(await violations(page), `${scheme}: wrong answer and a hint`).toEqual([]);
      await answer(page, GREATEST_FRICTION, '41.2');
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
