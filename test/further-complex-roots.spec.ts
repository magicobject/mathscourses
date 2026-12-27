import AxeBuilder from '@axe-core/playwright';
import { readFileSync } from 'node:fs';
import { join } from 'node:path';
import type { Page } from '@playwright/test';
import { test, expect } from './support/fixtures';
import { openFresh, reloadFresh } from './support/reload-fresh';

// The Further Pure "nth roots and roots of unity" page in a real browser: modulus-and-argument answers are marked as the
// page promises, a list of roots is accepted in any order, the author's own messages show for common slips, a figure
// question shows one labelled point without giving the answer away, a multiple-choice option (picked by its written
// letter, because the on-screen order is shuffled) explains itself, a written part shows its mark scheme, the page is
// accessible in the states a student really sees, light and dark and at 320px, and nothing is asked of another website.
// The answers themselves are recomputed in test-unit/further-complex-roots.test.mjs.
const PAGE_PATH = '/courses/further-pure/complex-roots.html';
const TAGS = ['wcag2a', 'wcag2aa', 'wcag21a', 'wcag21aa'];
const BUILT = readFileSync(join(__dirname, '..', 'public', 'courses', 'further-pure', 'complex-roots.html'), 'utf8');

async function violations(page: Page) {
  const results = await new AxeBuilder({ page }).withTags(TAGS).analyze();
  return results.violations.map((v) => `${v.id}: ${v.help} (${v.nodes.length}) ${v.nodes[0]?.target.join(' ')}`);
}

async function answer(page: Page, question: ReturnType<Page['locator']>, typed: string) {
  await question.getByLabel('Your answer').fill(typed);
  await question.getByRole('button', { name: 'Check' }).click();
}

// (2e^(i pi/2))^3 in the principal range: 8e^(-i pi/2)
const CUBED = '.q[data-answers="(8, -pi/2)"]';
// z^4 = 81
const FOURTH_ROOTS = '.q[data-answers="3, 3i, -3, -3i"]';
const PICTURE_CHOICE = '.q[data-type="mc"]';

test.describe('the roots page marks answers as it promises', () => {
  test.beforeEach(async ({ page }) => { await page.goto(PAGE_PATH); });

  test('an exponential-form answer is marked right however it is typed, and a slip gets its own message', async ({ page }) => {
    const q = page.locator(CUBED).first();
    for (const typed of ['8e^(-i pi/2)', '(8, -pi/2)', '8(cos(-pi/2)+isin(-pi/2))']) {
      await answer(page, q, typed);
      await expect(q, typed).toHaveClass(/q-correct/);
      await reloadFresh(page);
    }
    await answer(page, q, '6e^(-i pi/2)');
    await expect(q).not.toHaveClass(/q-correct/);
    await expect(q.locator('.q-feedback')).toContainText('You multiplied the modulus by 3');
  });

  test('the right direction in the wrong range gets a message, then the right answer is marked', async ({ page }) => {
    const q = page.locator(CUBED).first();
    await answer(page, q, '8e^(i 3pi/2)');
    await expect(q).not.toHaveClass(/q-correct/);
    await expect(q.locator('.q-feedback')).toContainText(/same direction|right direction|outside the range/);
    await answer(page, q, '8e^(-i pi/2)');
    await expect(q).toHaveClass(/q-correct/);
  });

  test('a list of roots is marked right in any order, and a missing root gets its own message', async ({ page }) => {
    const q = page.locator(FOURTH_ROOTS).first();
    await answer(page, q, '3, -3');
    await expect(q).not.toHaveClass(/q-correct/);
    await expect(q.locator('.q-feedback')).toContainText('real roots');
    await answer(page, q, '-3i, 3, -3, 3i');
    await expect(q).toHaveClass(/q-correct/);
  });

  test('a figure question shows one labelled point and its title does not give the answer away', async ({ page }) => {
    const q = page.locator('.q', { hasText: 'one corner of a regular hexagon whose centre is the origin' }).first();
    await expect(q.locator('.argand-point')).toHaveCount(1);
    expect(await q.locator('svg title').first().textContent()).toBe('An Argand diagram with a circle centred on the origin and one point P on it');
    await answer(page, q, '4e^(i 5pi/6)');
    await expect(q).toHaveClass(/q-correct/);
  });

  test('a multiple-choice option explains itself, then the right one is marked', async ({ page }) => {
    const q = page.locator(PICTURE_CHOICE, { hasText: 'four points on the circle' }).first();
    await q.locator('.mc button[data-letter="A"]').click();
    await expect(q.locator('.q-feedback.oops')).toBeVisible();
    await q.locator('.mc button[data-letter="B"]').click();
    await expect(q).toHaveClass(/q-correct/);
  });

  test('a written part shows its mark scheme when asked, and every exam part has one with M, A or B marks', async ({ page }) => {
    const proof = page.locator('.exam-section .q[data-type="show"]').first();
    await expect(proof.locator('.markscheme')).toBeHidden();
    await proof.getByRole('button', { name: /show me the mark scheme/ }).click();
    await expect(proof.locator('.markscheme')).toBeVisible();
    const schemes = await page.locator('.exam-section .markscheme').evaluateAll((nodes) => nodes.map((node) => node.textContent ?? ''));
    expect(schemes.length).toBeGreaterThanOrEqual(10);
    for (const scheme of schemes) expect(scheme).toMatch(/\b[MAB]1\b/);
  });
});

test.describe('the maths is drawn and the page is navigable', () => {
  test('every equation has a plain-text alternative', async ({ page }) => {
    await page.goto(PAGE_PATH);
    const alternatives = await page.locator('main math').evaluateAll((nodes) => nodes.map((node) => node.getAttribute('alttext') ?? ''));
    expect(alternatives.length).toBeGreaterThan(400);
    expect(alternatives.filter((text) => text.trim() === '')).toEqual([]);
    await expect(page.locator('main math mfrac').first()).toBeAttached();
    await expect(page.locator('main math msup').first()).toBeAttached();
  });

  test('"Skip to the lesson" goes to the first lesson heading', async ({ page }) => {
    await page.goto(PAGE_PATH);
    await page.getByRole('link', { name: 'Skip to the lesson' }).click();
    await expect(page).toHaveURL(/#s-1-nth-roots-of-a-complex-number$/);
    await expect(page.locator('#s-1-nth-roots-of-a-complex-number')).toBeVisible();
  });

  test('the topic it builds on is linked and opens', async ({ page }) => {
    await page.goto(PAGE_PATH);
    await expect(page.locator('a[href="de-moivre.html"]').first()).toBeVisible();
    expect((await page.request.get('/courses/further-pure/de-moivre.html')).ok()).toBe(true);
  });

  test('the "How to type" list comes before the first exponential-form question, and no id is used twice', async ({ page }) => {
    await page.goto(PAGE_PATH);
    const boxTop = (await page.locator('#how-to-type').boundingBox())!.y;
    const firstModArg = (await page.locator('.q[data-mode="modarg"]').first().boundingBox())!.y;
    expect(boxTop).toBeLessThan(firstModArg);
    const seen = new Map<string, number>();
    for (const found of BUILT.matchAll(/\sid="([^"]+)"/g)) seen.set(found[1], (seen.get(found[1]) ?? 0) + 1);
    expect([...seen].filter(([, count]) => count > 1)).toEqual([]);
  });
});

test.describe('the figures are legible', () => {
  // for every label of the lesson pictures of roots and polygons (not the axis names or the O, which sit against the axes by design): no other text box overlaps it, and no sampled point of any line or curve lies inside it
  const figureIds = ['cube-roots', 'fifth-roots', 'sum-zero', 'triangle', 'moved-centre', 'square'].map((name) => `complex-roots-${name}`);
  for (const figureId of figureIds) {
    for (const viewport of [{ width: 1280, height: 800 }, { width: 320, height: 640 }]) {
      test(`${figureId}: no label touches a line, a curve or another label at ${viewport.width}px`, async ({ page }) => {
        await page.setViewportSize(viewport);
        await page.goto(PAGE_PATH);
        const figure = page.locator(`svg[aria-labelledby^="${figureId}-t "]`);
        await expect(figure).toHaveCount(1);
        await figure.scrollIntoViewIfNeeded();
        await figure.screenshot({ path: test.info().outputPath(`${figureId}-${viewport.width}.png`) });
        const problems = await figure.evaluate((svg) => {
          const boxes = [...svg.querySelectorAll('text:not(.small):not(.alt)')].map((node) => {
            const box = (node as SVGTextElement).getBBox();
            return { words: node.textContent ?? '', left: box.x, right: box.x + box.width, top: box.y, bottom: box.y + box.height };
          });
          const found: string[] = [];
          boxes.forEach((box, index) => boxes.slice(index + 1).forEach((other) => {
            if (box.left < other.right && other.left < box.right && box.top < other.bottom && other.top < box.bottom) found.push(`"${box.words}" overlaps "${other.words}"`);
          }));
          for (const geometry of svg.querySelectorAll('path, line:not(.grid)')) { // the light grid runs behind every tick number by design
            const shape = geometry as SVGGeometryElement;
            const length = shape.getTotalLength();
            for (let step = 0; step <= 600; step += 1) {
              const point = shape.getPointAtLength((length * step) / 600);
              for (const box of boxes) {
                if (point.x >= box.left && point.x <= box.right && point.y >= box.top && point.y <= box.bottom) found.push(`"${box.words}" is crossed by a ${shape.getAttribute('class') ?? shape.tagName} near ${Math.round(point.x / 40) * 40},${Math.round(point.y / 40) * 40}`);
              }
            }
          }
          return [...new Set(found)];
        });
        expect(problems).toEqual([]);
      });
    }
  }
});

test.describe('the page is accessible in the states a student sees', () => {
  test('light, dark and 320px wide, with the recap and every faded example open', async ({ page }) => {
    test.setTimeout(150_000);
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

  test('every worked solution, hint and mark scheme fits a 320px screen without sideways scrolling', async ({ page }) => {
    test.setTimeout(150_000);
    await page.setViewportSize({ width: 320, height: 640 });
    await page.goto(PAGE_PATH);
    await page.addStyleTag({ content: '.solution,.markscheme,.ladder,.wrong{display:block !important}' });
    await page.locator('details').evaluateAll((nodes) => nodes.forEach((node) => node.setAttribute('open', '')));
    expect(await page.evaluate(() => document.documentElement.scrollWidth)).toBeLessThanOrEqual(320);
  });

  test('after a wrong answer, a hint, and a right answer, in light and dark', async ({ page }) => {
    test.setTimeout(150_000);
    for (const scheme of ['light', 'dark'] as const) {
      await page.emulateMedia({ colorScheme: scheme });
      await openFresh(page, PAGE_PATH);
      const q = page.locator(CUBED).first();
      await answer(page, q, '8e^(i 3pi/2)');
      await q.getByRole('button', { name: /clue/i }).first().click();
      expect(await violations(page), `${scheme}: wrong range and a hint`).toEqual([]);
      await answer(page, q, '8e^(-i pi/2)');
      await expect(q).toHaveClass(/q-correct/);
      expect(await violations(page), `${scheme}: right answer`).toEqual([]);
    }
  });

  test('after a wrong multiple-choice option and a revealed mark scheme, in light and dark', async ({ page }) => {
    test.setTimeout(150_000);
    for (const scheme of ['light', 'dark'] as const) {
      await page.emulateMedia({ colorScheme: scheme });
      await openFresh(page, PAGE_PATH);
      const q = page.locator(PICTURE_CHOICE, { hasText: 'four points on the circle' }).first();
      await q.locator('.mc button[data-letter="A"]').click();
      const proof = page.locator('.exam-section .q[data-type="show"]').first();
      await proof.getByRole('button', { name: /show me the mark scheme/ }).click();
      expect(await violations(page), `${scheme}: wrong option and a mark scheme`).toEqual([]);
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
