import AxeBuilder from '@axe-core/playwright';
import { servedHref } from '../scripts/clean-links.mjs';
import { readFileSync } from 'node:fs';
import { join } from 'node:path';
import type { Page } from '@playwright/test';
import { test, expect } from './support/fixtures';
import { openFresh } from './support/reload-fresh';

// The Mechanics "Variable acceleration" page in a real browser: typed answers are marked as the page promises (a right
// value, an expression typed in another order, and the author's own message for a named slip), multiple-choice reasons
// show, the faded blanks mark, every graph is drawn with its data and its labels stay inside the picture and off each
// other, the page is accessible in the states a student sees (light, dark, 320px) and nothing is asked of another website.
// Every key, wrong value and figure is recomputed in test-unit/mech-kinematics-calculus.test.mjs.
const PAGE_PATH = '/courses/a-level-mechanics/kinematics-calculus.html';
const TAGS = ['wcag2a', 'wcag2aa', 'wcag21a', 'wcag21aa'];
const BUILT = readFileSync(join(__dirname, '..', 'public', 'courses', 'a-level-mechanics', 'kinematics-calculus.html'), 'utf8');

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

// the velocity of a particle with displacement 3t^2 + 2t at 4 s (26); the position after a velocity 3t^2 + 8 and a start
// 7 metres out (31); the distance when the velocity changes sign (54); a velocity after two stages (3); the velocity
// from an acceleration 4t - 3 (an expression)
const VELOCITY = ['26', 'Find its velocity when'] as const;
const POSITION = ['31', 'Find its displacement from'] as const;
const DISTANCE = ['54', 'Find the distance it travels'] as const;
const TWO_STAGES = ['3', 'onwards'] as const;
const EXPRESSION = ['2t^2-3t+5', 'Find its velocity'] as const;

test.describe('the page marks answers as it promises', () => {
  test.beforeEach(async ({ page }) => { await page.goto(PAGE_PATH); });

  test('a right answer is marked right', async ({ page }) => {
    await expect(await answer(page, ...VELOCITY, '26')).toHaveClass(/q-correct/);
  });

  test('the displacement given as the velocity gets its own message, then the right answer is marked right', async ({ page }) => {
    const q = await answer(page, ...VELOCITY, '56');
    await expect(q).not.toHaveClass(/q-correct/);
    await expect(q.locator('.q-feedback')).toContainText('displacement');
    await answer(page, ...VELOCITY, '26');
    await expect(q).toHaveClass(/q-correct/);
  });

  test('a forgotten starting position gets its own message', async ({ page }) => {
    const q = await answer(page, ...POSITION, '24');
    await expect(q).not.toHaveClass(/q-correct/);
    await expect(q.locator('.q-feedback')).toContainText('starting position');
    await answer(page, ...POSITION, '31');
    await expect(q).toHaveClass(/q-correct/);
  });

  test('a net displacement given as a distance gets its own message', async ({ page }) => {
    const q = await answer(page, ...DISTANCE, '18');
    await expect(q).not.toHaveClass(/q-correct/);
    await expect(q.locator('.q-feedback')).toContainText('goes backwards at first');
    await answer(page, ...DISTANCE, '54');
    await expect(q).toHaveClass(/q-correct/);
  });

  test('using the first stage\'s constant acceleration for the whole time gets its own message', async ({ page }) => {
    const q = await answer(page, ...TWO_STAGES, '28');
    await expect(q).not.toHaveClass(/q-correct/);
    await expect(q.locator('.q-feedback')).toContainText('constant acceleration of the first stage');
    await answer(page, ...TWO_STAGES, '3');
    await expect(q).toHaveClass(/q-correct/);
  });

  test('a velocity typed in another order is right, and a missing constant gets its own message', async ({ page }) => {
    const q = await answer(page, ...EXPRESSION, '2t^2-3t');
    await expect(q).not.toHaveClass(/q-correct/);
    await expect(q.locator('.q-feedback')).toContainText('constant');
    await answer(page, ...EXPRESSION, '5-3t+2t^2');
    await expect(q).toHaveClass(/q-correct/);
  });

  test('a multiple-choice question explains a wrong option, then marks the right one', async ({ page }) => {
    const q = page.locator('.q[data-type="mc"]', { hasText: 'Ben says' });
    await q.getByRole('button', { name: /integrated wrongly/ }).click();
    await expect(q.locator('.q-feedback.oops')).toContainText('That step is right');
    await q.getByRole('button', { name: /left out the constant of integration/ }).click();
    await expect(q).toHaveClass(/q-correct/);
  });

  test('a "Now you finish it" blank marks a right and a wrong entry, and "Check my answer" opens', async ({ page }) => {
    // the first faded example: s = 4t^3 - 3t^2 + 5, with blanks 6, 36, 24 and 42
    const faded = page.locator('.worked.faded').nth(0);
    const blanks = faded.locator('input.blank-input');
    await blanks.nth(0).fill('3');
    await blanks.nth(1).fill('36');
    await blanks.nth(2).fill('24');
    await blanks.nth(3).fill('42');
    await faded.getByRole('button', { name: 'Check' }).click();
    await expect(blanks.nth(0)).toHaveClass(/blank-wrong/);
    await expect(blanks.nth(1)).toHaveClass(/blank-right/);
    await blanks.nth(0).fill('6');
    await faded.getByRole('button', { name: 'Check' }).click();
    await expect(blanks.nth(0)).toHaveClass(/blank-right/);
    await expect(faded.locator('details.check-line')).toHaveAttribute('open', '');
  });

  test('a faded blank that asks for an expression accepts it, and the rest of that example marks right', async ({ page }) => {
    // the fourth faded example: a = 4 + 3t^2, with blanks t^3, 0, 16, t^4/4 and 12
    const faded = page.locator('.worked.faded').nth(3);
    const blanks = faded.locator('input.blank-input');
    const entries = ['t^3', '0', '16', 't^4/4', '12'];
    for (const [index, entry] of entries.entries()) await blanks.nth(index).fill(entry);
    await faded.getByRole('button', { name: 'Check' }).click();
    for (let index = 0; index < entries.length; index += 1) await expect(blanks.nth(index)).toHaveClass(/blank-right/);
  });

  test('every exam part shows its mark scheme in the solution, with M or B or A marks', async ({ page }) => {
    const schemes = await page.locator('.exam-section .markscheme').evaluateAll((nodes) => nodes.map((node) => node.textContent ?? ''));
    expect(schemes.length).toBe(10);
    for (const scheme of schemes) expect(scheme).toMatch(/\b[MAB]1\b/);
  });
});

test.describe('the graphs are drawn from their data', () => {
  test('every graph is a figure on the page, with a title, a description, named axes with units, and its graph line', async ({ page }) => {
    await page.goto(PAGE_PATH);
    const figures = page.locator('main svg.mech-fig[data-figure="motionGraph"]');
    const total = (BUILT.match(/data-figure="motionGraph"/g) ?? []).length;
    expect(total).toBeGreaterThanOrEqual(20);
    await expect(figures).toHaveCount(total);
    await expect(page.locator('main svg.mech-fig[data-figure="journey"] .journey-leg')).toHaveCount(6); // two journeys of three legs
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

  test('the first worked example\'s graph marks the point at 4 seconds, and the flip it graph marks the given point', async ({ page }) => {
    await page.goto(PAGE_PATH);
    const cubic = page.locator('svg[aria-labelledby="kinematics-calculus-cubic-displacement-t kinematics-calculus-cubic-displacement-d"]');
    await expect(cubic.locator('circle.pt')).toHaveCount(1);
    await expect(cubic.locator('circle.pt')).toHaveAttribute('data-t', '4');
    await expect(cubic.locator('circle.pt')).toHaveAttribute('data-y', '4');
    const flip = page.locator('svg[aria-labelledby="kinematics-calculus-flip-velocity-t kinematics-calculus-flip-velocity-d"]');
    await expect(flip.locator('circle.pt')).toHaveAttribute('data-t', '3');
    await expect(flip.locator('circle.pt')).toHaveAttribute('data-y', '18');
  });

  test('the area examples are hatched, so a pattern and not only a colour marks the region', async ({ page }) => {
    await page.goto(PAGE_PATH);
    for (const id of ['intro-velocity', 'crossing-velocity', 'faded-velocity', 'question-velocity', 'cyclist-velocity']) {
      const figure = page.locator(`svg[aria-labelledby="kinematics-calculus-${id}-t kinematics-calculus-${id}-d"]`);
      await expect(figure.locator('polygon.shade-hatch'), id).toHaveCount(1);
    }
  });

  test('a question figure sits inside its question, after the question text', async ({ page }) => {
    await page.goto(PAGE_PATH);
    const q = page.locator('.q[data-answers="26"]', { hasText: 'Find its velocity when' });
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

  test('no graph line is drawn across a time-axis number: at every tick label the line is clear of the label', async ({ page }) => {
    await page.setViewportSize({ width: 320, height: 800 });
    await page.goto(PAGE_PATH);
    const touching = await page.evaluate(() => {
      const problems: string[] = [];
      document.querySelectorAll('main svg.mech-fig').forEach((svg) => {
        const id = svg.getAttribute('aria-labelledby') ?? '';
        const line = svg.querySelector('polyline.curve');
        if (!line) return;
        const points = (line.getAttribute('points') ?? '').trim().split(/\s+/).map((pair) => pair.split(',').map(Number));
        svg.querySelectorAll('text[data-tick-x]').forEach((label) => {
          const box = (label as SVGGraphicsElement).getBBox();
          for (let index = 1; index < points.length; index += 1) {
            for (let step = 0; step <= 10; step += 1) {
              const x = points[index - 1][0] + ((points[index][0] - points[index - 1][0]) * step) / 10;
              const y = points[index - 1][1] + ((points[index][1] - points[index - 1][1]) * step) / 10;
              // the box is the text's own: its top and bottom allow for letters that rise and drop, so they are trimmed
              if (x >= box.x && x <= box.x + box.width && y >= box.y + 3 && y <= box.y + box.height - 3) {
                problems.push(`${id}: the graph line crosses the label "${label.textContent}"`);
                return;
              }
            }
          }
        });
      });
      return problems;
    });
    expect(touching).toEqual([]);
  });
});

test.describe('the page reads as the lesson says', () => {
  test('"Skip to the lesson" goes to the first lesson heading', async ({ page }) => {
    await page.goto(PAGE_PATH);
    await page.getByRole('link', { name: 'Skip to the lesson' }).click();
    await expect(page).toHaveURL(/#s-1-from-displacement-to-velocity-to-accel$/);
    await expect(page.locator('#s-1-from-displacement-to-velocity-to-accel')).toBeVisible();
  });

  test('the A-level Pure topics it builds on are linked and open', async ({ page }) => {
    await page.goto(PAGE_PATH);
    for (const topic of ['differentiation-basics', 'definite-integrals']) {
      await expect(page.locator(`a[href="${servedHref(`../a-level/${topic}`, () => true)}"]`).first()).toBeVisible();
      const response = await page.request.get(`/courses/a-level/${topic}.html`);
      expect(response.ok()).toBe(true);
    }
  });

  test('the sections come in order: warm-up, four lessons, flip it, modelling assumptions, spot the mistake, mixed review, exam style', async ({ page }) => {
    await page.goto(PAGE_PATH);
    const headings = await page.locator('main h2').allTextContents();
    const order = ['Warm-up', '1. ', 'Check your knowledge: from displacement', '2. ', 'Check your knowledge: from acceleration', '3. ', 'Check your knowledge: displacement between', '4. ', 'Check your knowledge: when the constant', 'Flip it', 'Check your knowledge: flip it', 'Modelling assumptions', 'Spot the mistake', 'Check your knowledge: mixed review', 'Exam style', 'Why it works', 'Common traps'];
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
      const q = await answer(page, ...VELOCITY, '56');
      await q.getByRole('button', { name: /clue/i }).first().click();
      expect(await violations(page), `${scheme}: wrong answer and a hint`).toEqual([]);
      await answer(page, ...VELOCITY, '26');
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
