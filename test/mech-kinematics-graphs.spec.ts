import AxeBuilder from '@axe-core/playwright';
import { readFileSync } from 'node:fs';
import { join } from 'node:path';
import type { Page } from '@playwright/test';
import { test, expect } from './support/fixtures';
import { openFresh } from './support/reload-fresh';

// The Mechanics "Motion in a straight line: language and graphs" page in a real browser: typed answers are marked as the
// page promises (a right value, and the author's own message for a named slip), multiple-choice reasons show, the faded
// blanks mark, every graph is drawn with its data and its labels stay inside the picture and off each other, the page is
// accessible in the states a student sees (light, dark, 320px) and nothing is asked of another website.
// Every key, wrong value and figure is recomputed in test-unit/mech-kinematics-graphs.test.mjs.
const PAGE_PATH = '/courses/a-level-mechanics/kinematics-graphs.html';
const TAGS = ['wcag2a', 'wcag2aa', 'wcag21a', 'wcag21aa'];
const BUILT = readFileSync(join(__dirname, '..', 'public', 'courses', 'a-level-mechanics', 'kinematics-graphs.html'), 'utf8');

async function violations(page: Page) {
  const results = await new AxeBuilder({ page }).withTags(TAGS).analyze();
  return results.violations.map((v) => `${v.id}: ${v.help} (${v.nodes.length}) ${v.nodes[0]?.target.join(' ')}`);
}

async function answer(page: Page, questionText: string, typed: string) {
  const q = page.locator('.q', { hasText: questionText });
  await expect(q).toHaveCount(1);
  await q.getByLabel('Your answer').fill(typed);
  await q.getByRole('button', { name: 'Check' }).click();
  return q;
}

const DISTANCE = 'starts at position +2 metres, moves to position +9 metres';
const SKATER = 'A skater is at position +14 metres';

test.describe('the page marks answers as it promises', () => {
  test.beforeEach(async ({ page }) => { await page.goto(PAGE_PATH); });

  test('a right answer is marked right', async ({ page }) => {
    await expect(await answer(page, DISTANCE, '17')).toHaveClass(/q-correct/);
  });

  test('the displacement given as the distance gets its own message, then the right answer is marked right', async ({ page }) => {
    const q = await answer(page, DISTANCE, '-3');
    await expect(q).not.toHaveClass(/q-correct/);
    await expect(q.locator('.q-feedback')).toContainText('size of the overall displacement');
    await answer(page, DISTANCE, '17');
    await expect(q).toHaveClass(/q-correct/);
  });

  test('a negative velocity is accepted with its sign, and the same size without it gets its own message', async ({ page }) => {
    const q = await answer(page, SKATER, '2.6');
    await expect(q).not.toHaveClass(/q-correct/);
    await expect(q.locator('.q-feedback')).toContainText('negative');
    await answer(page, SKATER, '-2.6');
    await expect(q).toHaveClass(/q-correct/);
  });

  test('a speed typed with the velocity\'s minus sign gets its own message', async ({ page }) => {
    const q = await answer(page, 'Find its speed between 4 seconds and 10 seconds', '-2');
    await expect(q).not.toHaveClass(/q-correct/);
    await expect(q.locator('.q-feedback')).toContainText('never negative');
    await answer(page, 'Find its speed between 4 seconds and 10 seconds', '2');
    await expect(q).toHaveClass(/q-correct/);
  });

  test('an area below the axis that is added instead of subtracted gets its own message', async ({ page }) => {
    const q = await answer(page, 'Find its displacement over the 9 seconds', '54');
    await expect(q.locator('.q-feedback')).toContainText('subtract');
    await answer(page, 'Find its displacement over the 9 seconds', '6');
    await expect(q).toHaveClass(/q-correct/);
  });

  test('a total distance read as a displacement, and an answer rounded to 3 significant figures', async ({ page }) => {
    const q = await answer(page, 'Find the average speed of the train for the whole journey', '15.71');
    await expect(q).not.toHaveClass(/q-correct/);
    await answer(page, 'Find the average speed of the train for the whole journey', '15.7');
    await expect(q).toHaveClass(/q-correct/);
  });

  test('a multiple-choice question explains a wrong option, then marks the right one', async ({ page }) => {
    const q = page.locator('.q[data-type="mc"]', { hasText: 'Ben says' });
    await q.getByRole('button', { name: /slowing down, and it has stopped/ }).click();
    await expect(q.locator('.q-feedback.oops')).toContainText('still above the time axis');
    await q.getByRole('button', { name: /slowing down, not going backwards/ }).click();
    await expect(q).toHaveClass(/q-correct/);
  });

  test('a "Now you finish it" blank marks a right and a wrong entry, and "Check my answer" opens', async ({ page }) => {
    // the first faded example: positions +4, -3, +2
    const faded = page.locator('.worked.faded').nth(0);
    const blanks = faded.locator('input.blank-input');
    await blanks.nth(0).fill('7');
    await blanks.nth(1).fill('5');
    await blanks.nth(2).fill('-2');
    await blanks.nth(3).fill('12');
    await faded.getByRole('button', { name: 'Check' }).click();
    await expect(blanks.nth(0)).toHaveClass(/blank-wrong/);
    await expect(blanks.nth(1)).toHaveClass(/blank-right/);
    await blanks.nth(0).fill('-7');
    await faded.getByRole('button', { name: 'Check' }).click();
    await expect(blanks.nth(0)).toHaveClass(/blank-right/);
    await expect(faded.locator('details.check-line')).toHaveAttribute('open', '');
  });

  test('every exam part shows its mark scheme in the solution, with M or B or A marks', async ({ page }) => {
    const schemes = await page.locator('.exam-section .markscheme').evaluateAll((nodes) => nodes.map((node) => node.textContent ?? ''));
    expect(schemes.length).toBe(11);
    for (const scheme of schemes) expect(scheme).toMatch(/\b[MAB]1\b/);
  });
});

test.describe('the graphs are drawn from their data', () => {
  test('every graph is a figure on the page, with a title, a description, named axes with units, and its points', async ({ page }) => {
    await page.goto(PAGE_PATH);
    const figures = page.locator('main svg.mech-fig[data-figure="motionGraph"]');
    const total = (BUILT.match(/data-figure="motionGraph"/g) ?? []).length;
    expect(total).toBeGreaterThanOrEqual(40);
    await expect(figures).toHaveCount(total);
    await expect(page.locator('main svg.mech-fig[data-figure="journey"] .journey-leg')).toHaveCount(2);
    const problems = await figures.evaluateAll((nodes) => nodes.flatMap((svg) => {
      const id = svg.getAttribute('aria-labelledby') ?? '';
      const bad: string[] = [];
      if (!svg.querySelector('title')?.textContent?.trim() || !svg.querySelector('desc')?.textContent?.trim()) bad.push(`${id}: no title or desc`);
      const axisNames = [...svg.querySelectorAll('text[data-axis]')].map((text) => text.textContent ?? '');
      if (axisNames.length !== 2 || !axisNames.every((name) => /\(.+\)/.test(name))) bad.push(`${id}: axes ${axisNames.join(' | ')}`);
      if (!svg.querySelector('polyline.curve')) bad.push(`${id}: no graph line`);
      return bad;
    }));
    expect(problems).toEqual([]);
  });

  test('the runner\'s graph has its two marked points, A and B, at the points the text describes', async ({ page }) => {
    await page.goto(PAGE_PATH);
    const figure = page.locator('svg[aria-labelledby="kinematics-graphs-runner-t kinematics-graphs-runner-d"]');
    await expect(figure.locator('circle.pt')).toHaveCount(2);
    await expect(figure.locator('circle.pt').nth(0)).toHaveAttribute('data-t', '6');
    await expect(figure.locator('circle.pt').nth(0)).toHaveAttribute('data-y', '30');
    await expect(figure.locator('circle.pt').nth(1)).toHaveAttribute('data-t', '10');
    await expect(figure.locator('circle.pt').nth(1)).toHaveAttribute('data-y', '20');
  });

  test('the area examples are hatched, so a pattern and not only a colour marks the region', async ({ page }) => {
    await page.goto(PAGE_PATH);
    for (const id of ['area-rectangle', 'area-triangle', 'area-trapezium', 'train-journey', 'tram-velocity']) {
      const figure = page.locator(`svg[aria-labelledby="kinematics-graphs-${id}-t kinematics-graphs-${id}-d"]`);
      await expect(figure.locator('polygon.shade-hatch'), id).toHaveCount(1);
    }
  });

  test('a question figure sits inside its question, after the question text', async ({ page }) => {
    await page.goto(PAGE_PATH);
    const q = page.locator('.q', { hasText: DISTANCE });
    await expect(q.locator('.qtext + figure.qfig-lg svg.mech-fig')).toHaveCount(1);
  });

  test('on a phone and on a desktop, every label stays inside its picture and no label sits on another label', async ({ page }) => {
    test.setTimeout(120_000);
    for (const width of [320, 1280]) {
      await page.setViewportSize({ width, height: 800 });
      await page.goto(PAGE_PATH);
      const found = await page.evaluate(() => {
        const problems: string[] = [];
        document.querySelectorAll('main svg.mech-fig').forEach((svg) => {
          const picture = svg.getBoundingClientRect();
          const id = svg.getAttribute('aria-labelledby') ?? '';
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
      });
      expect(found, `at ${width}px`).toEqual([]);
    }
  });
});

test.describe('the page reads as the lesson says', () => {
  test('"Skip to the lesson" goes to the first lesson heading', async ({ page }) => {
    await page.goto(PAGE_PATH);
    await page.getByRole('link', { name: 'Skip to the lesson' }).click();
    await expect(page).toHaveURL(/#s-1-position-displacement-and-distance$/);
    await expect(page.locator('#s-1-position-displacement-and-distance')).toBeVisible();
  });

  test('the A-level Pure topic it builds on is linked and opens', async ({ page }) => {
    await page.goto(PAGE_PATH);
    await expect(page.locator('a[href="../a-level/straight-lines.html"]').first()).toBeVisible();
    const response = await page.request.get('/courses/a-level/straight-lines.html');
    expect(response.ok()).toBe(true);
  });

  test('the sections come in order: warm-up, five lessons, flip it, modelling assumptions, spot the mistake, mixed review, exam style', async ({ page }) => {
    await page.goto(PAGE_PATH);
    const headings = await page.locator('main h2').allTextContents();
    const order = ['Warm-up', '1. ', 'Check your knowledge: position', '2. ', 'Check your knowledge: speed', '3. ', 'Check your knowledge: the gradient of a displacement', '4. ', 'Check your knowledge: gradient and area of a velocity', '5. ', 'Check your knowledge: matching the two graphs and a story', 'Flip it', 'Check your knowledge: flip it', 'Modelling assumptions', 'Spot the mistake', 'Check your knowledge: mixed review', 'Exam style'];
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
      const q = await answer(page, DISTANCE, '-3');
      await q.getByRole('button', { name: /clue/i }).first().click();
      expect(await violations(page), `${scheme}: wrong answer and a hint`).toEqual([]);
      await answer(page, DISTANCE, '17');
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
