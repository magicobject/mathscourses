import AxeBuilder from '@axe-core/playwright';
import { servedHref } from '../scripts/clean-links.mjs';
import { readFileSync } from 'node:fs';
import { join } from 'node:path';
import type { Page } from '@playwright/test';
import { test, expect } from './support/fixtures';
import { openFresh, reloadFresh } from './support/reload-fresh';

// The Further Pure "Polynomial equations with complex roots" page in a real browser: typed answers and lists of roots are
// marked as the page promises, the author's own messages show for the common slips, a multiple-choice option explains
// itself, a written proof shows its mark scheme, the page is accessible in the states a student really sees (hints,
// wrong-answer messages, the recap, the "check my answer" lines), light and dark and at 320px, and nothing is asked of
// another website. The answers themselves are recomputed in test-unit/further-complex-equations.test.mjs.
const PAGE_PATH = '/courses/further-pure/complex-equations.html';
const TAGS = ['wcag2a', 'wcag2aa', 'wcag21a', 'wcag21aa'];
const BUILT = readFileSync(join(__dirname, '..', 'public', 'courses', 'further-pure', 'complex-equations.html'), 'utf8');

async function violations(page: Page) {
  const results = await new AxeBuilder({ page }).withTags(TAGS).analyze();
  return results.violations.map((v) => `${v.id}: ${v.help} (${v.nodes.length}) ${v.nodes[0]?.target.join(' ')}`);
}

// z^2 - 2z + 5 = 0 (roots 1 +- 2i), and the discriminant of x^2 - 6x + 13 (-16)
const TWO_ROOTS = '.q[data-answers="1+2i, 1-2i"]';
const DISCRIMINANT = '.q[data-answers="-16"]';

test.describe('the Polynomial equations with complex roots page marks answers as it promises', () => {
  test.beforeEach(async ({ page }) => { await page.goto(PAGE_PATH); });

  test('a plain number is marked right, and the author\'s message shows for the common slip', async ({ page }) => {
    const q = page.locator(DISCRIMINANT).first();
    await q.getByLabel('Your answer').fill('16');
    await q.getByRole('button', { name: 'Check' }).click();
    await expect(q).not.toHaveClass(/q-correct/);
    await expect(q.locator('.q-feedback')).toContainText('negative');
    await q.getByLabel('Your answer').fill('-16');
    await q.getByRole('button', { name: 'Check' }).click();
    await expect(q).toHaveClass(/q-correct/);
  });

  test('both roots are needed, in any order and in any equivalent form', async ({ page }) => {
    const q = page.locator(TWO_ROOTS).first();
    for (const typed of ['1+2i, 1-2i', '1-2i and 1+2i', '1-2i, 1+2i', '1+2i or 1-2i', '(1+2i), (1-2i)']) {
      await q.getByLabel('Your answer').fill(typed);
      await q.getByRole('button', { name: 'Check' }).click();
      await expect(q, typed).toHaveClass(/q-correct/);
      await reloadFresh(page);
    }
  });

  test('one root gets its own message, and a part left undivided gets another', async ({ page }) => {
    const q = page.locator(TWO_ROOTS).first();
    await q.getByLabel('Your answer').fill('1+2i');
    await q.getByRole('button', { name: 'Check' }).click();
    await expect(q).not.toHaveClass(/q-correct/);
    await expect(q.locator('.q-feedback')).toContainText('That is one root');
    await q.getByLabel('Your answer').fill('2+4i, 2-4i');
    await q.getByRole('button', { name: 'Check' }).click();
    await expect(q.locator('.q-feedback')).toContainText('did not divide');
  });

  test('purely imaginary roots are accepted, and the real answer is refused with a reason', async ({ page }) => {
    const q = page.locator('.q[data-answers="3i, -3i"]').first();
    await q.getByLabel('Your answer').fill('3, -3');
    await q.getByRole('button', { name: 'Check' }).click();
    await expect(q).not.toHaveClass(/q-correct/);
    await expect(q.locator('.q-feedback')).toContainText('never negative');
    await q.getByLabel('Your answer').fill('-3i, 3i');
    await q.getByRole('button', { name: 'Check' }).click();
    await expect(q).toHaveClass(/q-correct/);
  });

  test('a fraction and a root in an answer are accepted as written, and a fraction before the i that could be misread is refused with a reason', async ({ page }) => {
    const q = page.locator('.q[data-answers="-1/2+3i/2, -1/2-3i/2"]').first();
    await q.getByLabel('Your answer').fill('-1/2+3i/2, -1/2-3i/2');
    await q.getByRole('button', { name: 'Check' }).click();
    await expect(q).toHaveClass(/q-correct/);
    await reloadFresh(page);
    await q.getByLabel('Your answer').fill('-0.5+1.5i, -0.5-1.5i');
    await q.getByRole('button', { name: 'Check' }).click();
    await expect(q).toHaveClass(/q-correct/);
    await reloadFresh(page);
    await q.getByLabel('Your answer').fill('-1/2+3/2i, -1/2-3/2i');
    await q.getByRole('button', { name: 'Check' }).click();
    await expect(q).not.toHaveClass(/q-correct/);
    await expect(q.locator('.q-feedback')).toContainText('cannot be misread');
    const root = page.locator('.q[data-answers="-1+sqrt(2)i, -1-sqrt(2)i"]').first();
    await root.getByLabel('Your answer').fill('-1+sqrt(2)i, -1-sqrt(2)i');
    await root.getByRole('button', { name: 'Check' }).click();
    await expect(root).toHaveClass(/q-correct/);
  });

  test('a cubic needs all three roots, and a square root needs both signs', async ({ page }) => {
    const cubic = page.locator('.q[data-answers="1, 2+3i, 2-3i"]').first();
    await cubic.getByLabel('Your answer').fill('2+3i, 2-3i');
    await cubic.getByRole('button', { name: 'Check' }).click();
    await expect(cubic).not.toHaveClass(/q-correct/);
    await expect(cubic.locator('.q-feedback')).toContainText('three roots');
    await cubic.getByLabel('Your answer').fill('2-3i, 1, 2+3i');
    await cubic.getByRole('button', { name: 'Check' }).click();
    await expect(cubic).toHaveClass(/q-correct/);
    const roots = page.locator('.q[data-answers="2-i, -2+i"]').first();
    await roots.getByLabel('Your answer').fill('2-i');
    await roots.getByRole('button', { name: 'Check' }).click();
    await expect(roots).not.toHaveClass(/q-correct/);
    await expect(roots.locator('.q-feedback')).toContainText('one square root');
    await roots.getByLabel('Your answer').fill('-2+i, 2-i');
    await roots.getByRole('button', { name: 'Check' }).click();
    await expect(roots).toHaveClass(/q-correct/);
  });

  test('a multiple-choice question explains a wrong option, then marks the right one', async ({ page }) => {
    const q = page.locator('.q[data-type="mc"]', { hasText: 'Ben says' });
    await q.getByRole('button', { name: /Nothing: the other root is minus the first root/ }).click();
    await expect(q.locator('.q-feedback.oops')).toContainText('Negating a root');
    await q.getByRole('button', { name: /The other root is the conjugate/ }).click();
    await expect(q).toHaveClass(/q-correct/);
  });

  test('a "Now you finish it" blank marks a right and a wrong entry, and "Check my answer" opens', async ({ page }) => {
    const faded = page.locator('.worked.faded').first();
    const blanks = faded.locator('input.blank-input');
    await expect(blanks).toHaveCount(4);
    await blanks.nth(0).fill('-4');
    await blanks.nth(1).fill('3');
    await faded.getByRole('button', { name: 'Check' }).click();
    await expect(blanks.nth(0)).toHaveClass(/blank-right/);
    await expect(blanks.nth(1)).toHaveClass(/blank-wrong/);
    await blanks.nth(1).fill('2');
    await blanks.nth(2).fill('3');
    await blanks.nth(3).fill('1');
    await faded.getByRole('button', { name: 'Check' }).click();
    await expect(blanks.nth(1)).toHaveClass(/blank-right/);
    await expect(faded.locator('details.check-line')).toHaveAttribute('open', '');
  });

  test('a written proof shows its mark scheme when asked, and every exam part has one with M, A or B marks', async ({ page }) => {
    const proof = page.locator('.exam-section .q[data-type="show"]').first();
    await expect(proof.locator('.markscheme')).toBeHidden();
    await proof.getByRole('button', { name: /show me the mark scheme/ }).click();
    await expect(proof.locator('.markscheme')).toBeVisible();
    const schemes = await page.locator('.exam-section .markscheme').evaluateAll((nodes) => nodes.map((node) => node.textContent ?? ''));
    expect(schemes.length).toBeGreaterThanOrEqual(12);
    for (const scheme of schemes) expect(scheme).toMatch(/\b[MAB]1\b/);
  });
});

test.describe('the maths is drawn and the page is navigable', () => {
  test('every equation has a plain-text alternative, and a root and a fraction are drawn as such', async ({ page }) => {
    await page.goto(PAGE_PATH);
    const alternatives = await page.locator('main math').evaluateAll((nodes) => nodes.map((node) => node.getAttribute('alttext') ?? ''));
    expect(alternatives.length).toBeGreaterThan(500);
    expect(alternatives.filter((text) => text.trim() === '')).toEqual([]);
    const q = page.locator('.q[data-answers="-1/2+3i/2, -1/2-3i/2"]').first();
    expect((await q.locator('.qtext math').first().getAttribute('alttext')) ?? '').toContain('2z');
    await expect(page.locator('main math msqrt').first()).toBeAttached();
    await expect(page.locator('main math mfrac').first()).toBeAttached();
  });

  test('"Skip to the lesson" goes to the first lesson heading', async ({ page }) => {
    await page.goto(PAGE_PATH);
    await page.getByRole('link', { name: 'Skip to the lesson' }).click();
    await expect(page).toHaveURL(/#s-1-quadratics-with-no-real-roots$/);
    await expect(page.locator('#s-1-quadratics-with-no-real-roots')).toBeVisible();
  });

  test('the topics it builds on are linked and open', async ({ page }) => {
    await page.goto(PAGE_PATH);
    for (const [href, path] of [
      ['../a-level/quadratics.html', '/courses/a-level/quadratics.html'],
      ['../a-level/polynomials.html', '/courses/a-level/polynomials.html'],
      ['complex-arithmetic.html', '/courses/further-pure/complex-arithmetic.html'],
    ]) {
      await expect(page.locator(`a[href="${servedHref(`${href}`, () => true)}"]`).first()).toBeVisible();
      expect((await page.request.get(path)).ok(), path).toBe(true);
    }
  });

  test('the "How to type a complex answer" list comes before the first complex question, and no id is used twice', async ({ page }) => {
    await page.goto(PAGE_PATH);
    const boxTop = (await page.locator('#how-to-type').boundingBox())!.y;
    const firstComplex = (await page.locator('.q[data-mode="complex"]').first().boundingBox())!.y;
    expect(boxTop).toBeLessThan(firstComplex);
    const seen = new Map<string, number>();
    for (const found of BUILT.matchAll(/\sid="([^"]+)"/g)) seen.set(found[1], (seen.get(found[1]) ?? 0) + 1);
    expect([...seen].filter(([, count]) => count > 1)).toEqual([]);
  });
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
      const q = page.locator(TWO_ROOTS).first();
      await q.getByLabel('Your answer').fill('2+4i, 2-4i');
      await q.getByRole('button', { name: 'Check' }).click();
      await q.getByRole('button', { name: /clue/i }).first().click();
      expect(await violations(page), `${scheme}: wrong answer and a hint`).toEqual([]);
      await q.getByLabel('Your answer').fill('1+2i, 1-2i');
      await q.getByRole('button', { name: 'Check' }).click();
      await expect(q).toHaveClass(/q-correct/);
      expect(await violations(page), `${scheme}: right answer`).toEqual([]);
    }
  });

  test('after a wrong multiple-choice option and a revealed mark scheme, in light and dark', async ({ page }) => {
    test.setTimeout(150_000);
    for (const scheme of ['light', 'dark'] as const) {
      await page.emulateMedia({ colorScheme: scheme });
      await openFresh(page, PAGE_PATH);
      const q = page.locator('.q[data-type="mc"]', { hasText: 'Ben says' });
      await q.getByRole('button', { name: /Nothing: the other root is minus the first root/ }).click();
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

test.describe('the lesson figures are legible', () => {
  // no label may overlap another or be crossed by a line or curve; a tick number may touch its own axis and tick
  for (const figureId of ['complex-equations-cubic-roots']) {
    for (const viewport of [{ width: 1280, height: 800 }, { width: 320, height: 640 }]) {
      test(`${figureId}: no label touches a line, a curve or another label at ${viewport.width}px`, async ({ page }) => {
        await page.setViewportSize(viewport);
        await page.goto(PAGE_PATH);
        const figure = page.locator(`svg[aria-labelledby^="${figureId}-t "]`);
        await expect(figure).toHaveCount(1);
        await figure.scrollIntoViewIfNeeded();
        await figure.screenshot({ path: test.info().outputPath(`${figureId}-${viewport.width}.png`) });
        const problems = await figure.evaluate((svg) => {
          const boxes = [...svg.querySelectorAll('text')].map((node) => {
            const box = (node as SVGTextElement).getBBox();
            return { words: node.textContent ?? '', left: box.x, right: box.x + box.width, top: box.y, bottom: box.y + box.height };
          });
          const found: string[] = [];
          boxes.forEach((box, index) => boxes.slice(index + 1).forEach((other) => {
            if (box.left < other.right && other.left < box.right && box.top < other.bottom && other.top < box.bottom) found.push(`"${box.words}" overlaps "${other.words}"`);
          }));
          for (const geometry of svg.querySelectorAll('path, line:not(.grid)')) {
            const shape = geometry as SVGGeometryElement;
            const length = shape.getTotalLength();
            const ownAxis = shape.classList.contains('tick') || shape.classList.contains('axis');
            for (let step = 0; step <= 600; step += 1) {
              const point = shape.getPointAtLength((length * step) / 600);
              for (const box of boxes) {
                if (ownAxis && /^(\u2212?[0-9]+i?|\u2212?i|O)$/.test(box.words)) continue;
                if (point.x >= box.left && point.x <= box.right && point.y >= box.top && point.y <= box.bottom) found.push(`"${box.words}" is crossed by a ${shape.getAttribute('class') ?? shape.tagName}`);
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
