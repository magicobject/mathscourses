import AxeBuilder from '@axe-core/playwright';
import { readFileSync } from 'node:fs';
import { join } from 'node:path';
import type { Page } from '@playwright/test';
import { test, expect } from './support/fixtures';
import { openFresh } from './support/reload-fresh';

// The Mechanics "Connected particles on slopes and rough surfaces" page in a real browser: typed answers are marked as
// the page promises (a right answer, a value that is a named slip with its own message), the faded blanks are marked,
// the mark schemes show, every figure is drawn with its arrows and its labels stay inside the picture and off each
// other at 320, 390 and 1280px, the page is accessible light and dark and at 320px, and nothing is asked of another
// website. Every answer and wrong value is recomputed in test-unit/mech-connected-resolved.test.mjs.
const PAGE_PATH = '/courses/a-level-mechanics/connected-resolved.html';
const TAGS = ['wcag2a', 'wcag2aa', 'wcag21a', 'wcag21aa'];
const BUILT = readFileSync(join(__dirname, '..', 'public', 'courses', 'a-level-mechanics', 'connected-resolved.html'), 'utf8');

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

// A 13 kg on a rough table with B 8 kg (acceleration 2.40), the exam slope part (acceleration 1.19) and the exam
// table part (further distance 0.440)
const ROUGH_TABLE = '.q[data-answers="2.40"]';
const EXAM_SLOPE_ACCELERATION = '.q[data-answers="1.19"]';
const EXAM_FURTHER_DISTANCE = '.q[data-answers="0.375;0.376"]';

test.describe('the connected particles on slopes page marks answers as it promises', () => {
  test.beforeEach(async ({ page }) => { await page.goto(PAGE_PATH); });

  test('the right acceleration is marked right, and a value that ignores the friction gets a message about friction', async ({ page }) => {
    const q = await answer(page, ROUGH_TABLE, '3.73');
    await expect(q).not.toHaveClass(/q-correct/);
    await expect(q.locator('.q-feedback')).toContainText('friction');
    await answer(page, ROUGH_TABLE, '2.4');
    await expect(q).toHaveClass(/q-correct/);
  });

  test('on the rough slope, leaving out the friction gets its own message, and the right answer is accepted', async ({ page }) => {
    const q = await answer(page, EXAM_SLOPE_ACCELERATION, '2.13');
    await expect(q).not.toHaveClass(/q-correct/);
    await expect(q.locator('.q-feedback')).toContainText('friction');
    await answer(page, EXAM_SLOPE_ACCELERATION, '1.19');
    await expect(q).toHaveClass(/q-correct/);
  });

  test('the distance after the string goes slack: the distance B fell is not right, and 0.375 (or 0.376 from the rounded acceleration) is', async ({ page }) => {
    const q = await answer(page, EXAM_FURTHER_DISTANCE, '0.6');
    await expect(q).not.toHaveClass(/q-correct/);
    await expect(q.locator('.q-feedback')).toContainText('distance B fell');
    await answer(page, EXAM_FURTHER_DISTANCE, '0.376');
    await expect(q).toHaveClass(/q-correct/);
  });

  test('a multiple-choice question explains a wrong option, then marks the right one', async ({ page }) => {
    const q = page.locator('.q[data-type="mc"]', { hasText: 'Which condition makes A move up the slope' });
    await q.getByRole('button', { name: /The mass of B is greater than the mass of A/ }).click();
    await expect(q).not.toHaveClass(/q-correct/);
    await expect(q.locator('.q-feedback')).not.toBeEmpty();
    await q.getByRole('button', { name: /The weight of B is greater than the component of the weight of A that acts down the slope/ }).click();
    await expect(q).toHaveClass(/q-correct/);
  });

  test('a "Now you finish it" box marks a right and a wrong entry, and "Check my answer" opens when all are right', async ({ page }) => {
    const faded = page.locator('.worked.faded').first();
    const blanks = faded.locator('input.blank-input');
    const keys = [...(/<div class="worked faded">([\s\S]*?)<\/details>/.exec(BUILT)?.[1] ?? '').matchAll(/class="blank" data-answers="([^"]*)"/g)].map((m) => m[1]);
    expect(keys.length).toBe(await blanks.count());
    await blanks.nth(0).fill('1');
    for (let index = 1; index < keys.length; index += 1) await blanks.nth(index).fill(keys[index].split(';')[0]);
    await faded.getByRole('button', { name: 'Check' }).click();
    await expect(blanks.nth(0)).toHaveClass(/blank-wrong/);
    await expect(blanks.nth(1)).toHaveClass(/blank-right/);
    await blanks.nth(0).fill('118'); // 117.6 to 3 significant figures is also marked right
    await faded.getByRole('button', { name: 'Check' }).click();
    await expect(blanks.nth(0)).toHaveClass(/blank-right/);
    await expect(faded.locator('details.check-line')).toHaveAttribute('open', '');
  });

  test('every exam part shows its mark scheme in the solution, with M or B or A marks', async ({ page }) => {
    const schemes = await page.locator('.exam-section .markscheme').evaluateAll((nodes) => nodes.map((node) => node.textContent ?? ''));
    expect(schemes.length).toBe(8);
    for (const scheme of schemes) expect(scheme).toMatch(/\b[MAB]1\b/);
  });
});

test.describe('the figures are drawn from their forces and fit the screen', () => {
  // force and acceleration arrows in each figure that has any; the slope-and-pulley pictures draw none (see the unit test)
  const ARROW_COUNTS: Record<string, number> = {
    's1-w1-a': 4, 's1-w1-b': 3, 's1-w2-a': 4,
    's2-w1-system': 8, 's2-w2-system': 6, 's2-q1-system': 6, 's2-q3-system': 6,
    's3-w1-a': 5, 's3-w2-a': 5, 's3-w3-a': 4,
    's4-w1-system': 8, 's4-w1-after': 4, 's4-w1-stages': 1, 's4-w2-after': 4, 's4-f2-system': 5, 's4-q2-system': 5,
    'flip-q1-system': 6, 'mix-q4-after': 4, 'ex2-system': 6, 'model-rough': 8, 'model-slack': 4,
  };
  const SLOPE_PICTURES = ['s1-w1-system', 's1-q1-system', 's3-q1-system', 'flip-q3-system', 'ex1-system'];

  test('each figure is on the page with one arrow for each force and acceleration, a title and a description', async ({ page }) => {
    await page.goto(PAGE_PATH);
    for (const [name, count] of Object.entries(ARROW_COUNTS)) {
      const id = `connected-resolved-${name}`;
      const figure = page.locator(`svg[aria-labelledby="${id}-t ${id}-d"]`);
      await expect(figure, id).toHaveCount(1);
      await expect(figure.locator('[data-force]'), id).toHaveCount(count);
      expect((await figure.locator('desc').textContent())?.length ?? 0, id).toBeGreaterThan(40);
    }
    for (const name of SLOPE_PICTURES) {
      const id = `connected-resolved-${name}`;
      const figure = page.locator(`svg[aria-labelledby="${id}-t ${id}-d"]`);
      await expect(figure, id).toHaveCount(1);
      await expect(figure.locator('[data-force]'), id).toHaveCount(0);
    }
    // a question figure sits inside its question, after the question text
    await expect(page.locator('.q[data-answers="2.40"] .qtext ~ figure svg, .q[data-answers="2.40"] figure svg')).toHaveCount(1);
  });

  for (const width of [320, 390, 1280]) {
    test(`at ${width}px every label is inside its picture and no label sits on another, and the page does not scroll sideways`, async ({ page }) => {
      await page.setViewportSize({ width, height: 800 });
      await page.goto(PAGE_PATH);
      const problems = await page.evaluate(() => {
        const found: string[] = [];
        for (const svg of document.querySelectorAll('svg.mech-fig, svg[data-figure="slopePulley"]')) {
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
        const figures = page.locator('main svg[aria-labelledby]');
        for (let index = 0; index < await figures.count(); index += 1) {
          const id = (await figures.nth(index).getAttribute('aria-labelledby'))!.split(' ')[0].replace(/-t$/, '');
          if (id.startsWith('connected-resolved-')) await figures.nth(index).screenshot({ path: join(process.env.WM_FIGURE_SHOTS, `${id}-${width}.png`) });
        }
      }
    });
  }
});

test.describe('the page navigation and notation work', () => {
  test('"Skip to the lesson" goes to the first lesson heading', async ({ page }) => {
    await page.goto(PAGE_PATH);
    await page.getByRole('link', { name: 'Skip to the lesson' }).click();
    await expect(page).toHaveURL(/#s-1-a-smooth-slope-and-a-hanging-particle$/);
    await expect(page.locator('#s-1-a-smooth-slope-and-a-hanging-particle')).toBeVisible();
  });

  test('the earlier topics it builds on are linked', async ({ page }) => {
    await page.goto(PAGE_PATH);
    await expect(page.locator('a[href$="connected-particles.html"]').first()).toBeVisible();
    await expect(page.locator('a[href$="friction.html"]').first()).toBeVisible();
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
    test.setTimeout(150_000);
    for (const scheme of ['light', 'dark'] as const) {
      await page.emulateMedia({ colorScheme: scheme });
      await openFresh(page, PAGE_PATH);
      const q = await answer(page, ROUGH_TABLE, '3.73');
      await q.getByRole('button', { name: /clue/i }).first().click();
      expect(await violations(page), `${scheme}: wrong answer and a hint`).toEqual([]);
      await answer(page, ROUGH_TABLE, '2.4');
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
