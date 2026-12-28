import AxeBuilder from '@axe-core/playwright';
import { servedHref } from '../scripts/clean-links.mjs';
import { readFileSync } from 'node:fs';
import { join } from 'node:path';
import type { Page } from '@playwright/test';
import { test, expect } from './support/fixtures';
import { openFresh } from './support/reload-fresh';

// The Mechanics "Kinematics with vectors" page in a real browser: typed vectors and numbers are marked as the page
// promises (a right answer, a vector typed in i, j form, and the author's own message for a named slip), multiple-choice
// reasons show, the faded blanks mark, every figure is drawn with its title and description, labels stay inside the picture
// and off each other at 320 and 1280 pixels, the page is accessible in the states a student sees (light, dark, 320px) and
// nothing is asked of another website. Every key, wrong value and figure is recomputed in
// test-unit/mech-vectors-kinematics.test.mjs.
const PAGE_PATH = '/courses/a-level-mechanics/vectors-kinematics.html';
const TAGS = ['wcag2a', 'wcag2aa', 'wcag21a', 'wcag21aa'];
const BUILT = readFileSync(join(__dirname, '..', 'public', 'courses', 'a-level-mechanics', 'vectors-kinematics.html'), 'utf8');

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

// the position after a constant velocity (10, 8); the speed of 9i - 40j (41); the velocity after a constant acceleration (11, 1)
const POSITION = ['10,8', 'Find its position vector when'] as const;
const SPEED = ['41', 'Find its speed'] as const;
const VELOCITY = ['11,1', 'Find its velocity'] as const;

test.describe('the page marks answers as it promises', () => {
  test.beforeEach(async ({ page }) => { await page.goto(PAGE_PATH); });

  test('a right vector, typed as a pair, is marked right', async ({ page }) => {
    await expect(await answer(page, ...POSITION, '(10, 8)')).toHaveClass(/q-correct/);
  });

  test('forgetting the starting position, and forgetting to multiply by the time, each get their own message', async ({ page }) => {
    const q = await answer(page, ...POSITION, '(6, 9)');
    await expect(q).not.toHaveClass(/q-correct/);
    await expect(q.locator('.q-feedback')).toContainText('did not start at');
    await answer(page, ...POSITION, '(6, 2)');
    await expect(q.locator('.q-feedback')).toContainText('multiply it by 3');
    await answer(page, ...POSITION, '(10, 8)');
    await expect(q).toHaveClass(/q-correct/);
  });

  test('a wrong vector that is not a named slip is not marked right', async ({ page }) => {
    const q = await answer(page, ...POSITION, '(10, 9)');
    await expect(q).not.toHaveClass(/q-correct/);
  });

  test('adding the two parts of a vector for its speed gets its own message, then the right answer is marked right', async ({ page }) => {
    const q = await answer(page, ...SPEED, '49');
    await expect(q).not.toHaveClass(/q-correct/);
    await expect(q.locator('.q-feedback')).toContainText('Pythagoras');
    await answer(page, ...SPEED, '41');
    await expect(q).toHaveClass(/q-correct/);
  });

  test('a vector typed with an added acceleration slip is told what went wrong', async ({ page }) => {
    const q = await answer(page, ...VELOCITY, '(7, 3)');
    await expect(q).not.toHaveClass(/q-correct/);
    await expect(q.locator('.q-feedback')).not.toBeEmpty();
    await answer(page, ...VELOCITY, '(11, 1)');
    await expect(q).toHaveClass(/q-correct/);
  });

  test('a vector typed in i, j form is right, in either order', async ({ page }) => {
    const q = page.locator('.q[data-answers="7i+2j;2j+7i"]');
    await q.getByLabel('Your answer').fill('2j + 7i');
    await q.getByRole('button', { name: 'Check' }).click();
    await expect(q).toHaveClass(/q-correct/);
  });

  test('a multiple-choice question explains a wrong option, then marks the right one', async ({ page }) => {
    const q = page.locator('.q[data-type="mc"]', { hasText: 'Ben says' });
    await q.getByRole('button', { name: /The velocity should be/ }).click();
    await expect(q.locator('.q-feedback.oops')).toContainText('first derivative is correct');
    await q.getByRole('button', { name: /did not differentiate the j part the second time/ }).click();
    await expect(q).toHaveClass(/q-correct/);
  });

  test('a "Now you finish it" blank marks a right and a wrong entry, and "Check my answer" opens', async ({ page }) => {
    // the first faded example (lesson 1): the movement in 6 seconds, with blanks 12 and 30 first
    const faded = page.locator('.worked.faded').nth(0);
    const blanks = faded.locator('input.blank-input');
    await blanks.nth(0).fill('13');
    await blanks.nth(1).fill('30');
    await faded.getByRole('button', { name: 'Check' }).click();
    await expect(blanks.nth(0)).toHaveClass(/blank-wrong/);
    await expect(blanks.nth(1)).toHaveClass(/blank-right/);
    await blanks.nth(0).fill('12');
    await faded.getByRole('button', { name: 'Check' }).click();
    await expect(blanks.nth(0)).toHaveClass(/blank-right/);
    for (const [index, entry] of [['2', '9'], ['3', '34']]) await blanks.nth(Number(index)).fill(entry);
    await faded.getByRole('button', { name: 'Check' }).click();
    await expect(faded.locator('details.check-line')).toHaveAttribute('open', '');
  });

  test('every exam part shows its mark scheme in the solution, with M or B or A marks', async ({ page }) => {
    const schemes = await page.locator('.exam-section .markscheme').evaluateAll((nodes) => nodes.map((node) => node.textContent ?? ''));
    expect(schemes.length).toBe(11);
    for (const scheme of schemes) expect(scheme).toMatch(/\b[MAB]1\b/);
  });
});

test.describe('the figures are drawn from their data', () => {
  test('every figure is on the page with a title, a description and its drawing', async ({ page }) => {
    await page.goto(PAGE_PATH);
    const figures = page.locator('main svg.mech-fig');
    const total = (BUILT.match(/data-figure="(xyPlane|motionGraph|forceDiagram)"/g) ?? []).length;
    expect(total).toBeGreaterThanOrEqual(30);
    await expect(figures).toHaveCount(total);
    const problems = await figures.evaluateAll((nodes) => nodes.flatMap((svg) => {
      const id = svg.getAttribute('aria-labelledby') ?? '';
      const bad: string[] = [];
      if (!svg.querySelector('title')?.textContent?.trim() || !svg.querySelector('desc')?.textContent?.trim()) bad.push(`${id}: no title or desc`);
      if (svg.getAttribute('data-figure') === 'xyPlane') {
        const words = [...svg.querySelectorAll('text')].map((text) => text.textContent ?? '');
        if (!words.some((word) => /^x( \(m\))?$/.test(word)) || !words.some((word) => /^y( \(m\))?$/.test(word))) bad.push(`${id}: axes are not named`);
        if (!svg.querySelector('[data-vector], polyline[data-path], circle.pt')) bad.push(`${id}: nothing drawn`);
      }
      if (svg.getAttribute('data-figure') === 'motionGraph' && !svg.querySelector('polyline.curve')) bad.push(`${id}: no graph line`);
      return bad;
    }));
    expect(problems).toEqual([]);
  });

  test('the first worked example\'s figure marks the starting point and the velocity arrow', async ({ page }) => {
    await page.goto(PAGE_PATH);
    const figure = page.locator('svg[data-figure="xyPlane"]', { has: page.locator('[data-vector="v"][data-across="3"][data-up="-2"]') }).first();
    await expect(figure.locator('circle.pt[data-x="2"][data-y="7"]')).toHaveCount(1);
  });

  test('a question figure sits inside its question, after the question text', async ({ page }) => {
    await page.goto(PAGE_PATH);
    const q = page.locator('.q[data-answers="10,8"]', { hasText: 'Find its position vector when' });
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
    await expect(page).toHaveURL(/#s-1-position-velocity-and-speed$/);
    await expect(page.locator('#s-1-position-velocity-and-speed')).toBeVisible();
  });

  test('the topics it builds on are linked and open', async ({ page }) => {
    await page.goto(PAGE_PATH);
    for (const href of ['suvat.html', 'kinematics-calculus.html', '../a-level/vectors-2d.html']) {
      await expect(page.locator(`a[href="${servedHref(`${href}`, () => true)}"]`).first()).toBeVisible();
      const response = await page.request.get(new URL(href, `http://localhost${PAGE_PATH}`).pathname);
      expect(response.ok()).toBe(true);
    }
  });

  test('the sections come in order: warm-up, five lessons, flip it, modelling assumptions, spot the mistake, mixed review, exam style', async ({ page }) => {
    await page.goto(PAGE_PATH);
    const headings = await page.locator('main h2').allTextContents();
    const order = ['Warm-up', '1. ', 'Check your knowledge: position', '2. ', 'Check your knowledge: constant', '3. ', 'Check your knowledge: variable', '4. ', 'Check your knowledge: force', '5. ', 'Check your knowledge: the path', 'Flip it', 'Check your knowledge: flip it', 'Modelling assumptions', 'Spot the mistake', 'Check your knowledge: mixed review', 'Exam style', 'Why it works', 'Common traps'];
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
  test('light, dark and 320px wide, with the recap and every check line open, and no sideways scroll', async ({ page }) => {
    test.setTimeout(120_000);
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
    test.setTimeout(180_000);
    for (const scheme of ['light', 'dark'] as const) {
      await page.emulateMedia({ colorScheme: scheme });
      await openFresh(page, PAGE_PATH);
      const q = await answer(page, ...SPEED, '49');
      await q.getByRole('button', { name: /clue/i }).first().click();
      expect(await violations(page), `${scheme}: wrong answer and a hint`).toEqual([]);
      await answer(page, ...SPEED, '41');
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
