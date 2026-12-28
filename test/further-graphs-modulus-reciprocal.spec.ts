import AxeBuilder from '@axe-core/playwright';
import { servedHref } from '../scripts/clean-links.mjs';
import { readFileSync } from 'node:fs';
import { join } from 'node:path';
import type { Page } from '@playwright/test';
import { test, expect } from './support/fixtures';
import { openFresh, reloadFresh } from './support/reload-fresh';

// The Further Pure "Graphs of modulus and reciprocal functions" page in a real browser: typed answers are marked as the page promises
// (any accepted way of writing a solution set, any equal number), the author's own message shows for a common slip, a multiple-choice
// option (picked by its written letter, because the on-screen order is shuffled) explains itself, a "Now you finish it" blank is
// marked, a written part shows its mark scheme, every figure keeps a clear gap round each label, the page is accessible in the states a
// student really sees, light and dark and at 320px, and nothing is asked of another website.
// The answers themselves are recomputed from the printed questions in test-unit/further-graphs-modulus-reciprocal.test.mjs.
const PAGE_PATH = '/courses/further-pure/graphs-modulus-reciprocal.html';
const TAGS = ['wcag2a', 'wcag2aa', 'wcag21a', 'wcag21aa'];
const BUILT = readFileSync(join(__dirname, '..', 'public', 'courses', 'further-pure', 'graphs-modulus-reciprocal.html'), 'utf8');

async function violations(page: Page) {
  const results = await new AxeBuilder({ page }).withTags(TAGS).analyze();
  return results.violations.map((v) => `${v.id}: ${v.help} (${v.nodes.length}) ${v.nodes[0]?.target.join(' ')}`);
}

async function answer(page: Page, question: ReturnType<Page['locator']>, typed: string) {
  await question.getByLabel('Your answer').fill(typed);
  await question.getByRole('button', { name: 'Check' }).click();
}

// the comparison of two moduli has the key "x>3"; the decimal question has the key 0.57; exam question 4(d) has the key
// "-4<x<-2 or 2<x<4"; "Which description fits the graph" is a multiple-choice question
const REGION_QUESTION = '.q[data-mode="exact"][data-answers="x>3"]';
const DECIMAL_QUESTION = '.q[data-answers="0.57"]';
const EXAM_QUESTION = '.q[data-mode="exact"][data-answers="-4<x<-2 or 2<x<4;2<x<4 or -4<x<-2"][data-marks="3"]';
const CHOICE_QUESTION = '.q[data-type="mc"]';
const CHOICE_TEXT = 'Which description fits the graph of';

test.describe('the Graphs of modulus and reciprocal functions page marks answers as it promises', () => {
  test.beforeEach(async ({ page }) => { await page.goto(PAGE_PATH); });

  test('a comparison of two moduli is marked right, and the wrong direction gets its own message', async ({ page }) => {
    const q = page.locator(REGION_QUESTION);
    await expect(q).toHaveCount(1);
    await answer(page, q, 'x<3');
    await expect(q).not.toHaveClass(/q-correct/);
    await expect(q.locator('.q-feedback')).toContainText('wrong way round');
    await answer(page, q, 'x>3');
    await expect(q).toHaveClass(/q-correct/);
  });

  test('exam question 4(d) is marked right in either order, and half the answer gets its own message', async ({ page }) => {
    const q = page.locator(EXAM_QUESTION);
    await expect(q).toHaveCount(1);
    await answer(page, q, '2<x<4');
    await expect(q).not.toHaveClass(/q-correct/);
    await expect(q.locator('.q-feedback')).toContainText('mirror image');
    for (const typed of ['-4<x<-2 or 2<x<4', '2<x<4 or -4<x<-2']) {
      await answer(page, q, typed);
      await expect(q, typed).toHaveClass(/q-correct/);
      await reloadFresh(page);
    }
  });

  test('a decimal answer is marked right, and giving the least value of the denominator is named', async ({ page }) => {
    const q = page.locator(DECIMAL_QUESTION);
    await expect(q).toHaveCount(1);
    await answer(page, q, '1.75');
    await expect(q).not.toHaveClass(/q-correct/);
    await expect(q.locator('.q-feedback')).toContainText('least value');
    await answer(page, q, '0.57');
    await expect(q).toHaveClass(/q-correct/);
  });

  test('a multiple-choice question explains a wrong option, then the right one is marked', async ({ page }) => {
    const q = page.locator(CHOICE_QUESTION, { hasText: CHOICE_TEXT });
    await expect(q).toHaveCount(1);
    let wrongClicks = 0;
    for (const letter of ['A', 'B', 'C']) {
      await q.locator(`.mc button[data-letter="${letter}"]`).click();
      if (await q.evaluate((node) => node.classList.contains('q-correct'))) break;
      wrongClicks += 1;
      await expect(q.locator('.q-feedback.oops')).toBeVisible();
      await expect(q.locator('.q-feedback.oops')).not.toBeEmpty();
    }
    await expect(q).toHaveClass(/q-correct/);
    expect(wrongClicks).toBeLessThanOrEqual(2);
  });

  test('a "Now you finish it" blank marks a right and a wrong entry, and "Check my answer" opens', async ({ page }) => {
    const faded = page.locator('.worked.faded').first();
    const blanks = faded.locator('input.blank-input');
    await blanks.nth(0).fill('4');
    await blanks.nth(1).fill('5');
    await faded.getByRole('button', { name: 'Check' }).click();
    await expect(blanks.nth(0)).toHaveClass(/blank-right/);
    await expect(blanks.nth(1)).toHaveClass(/blank-wrong/);
    await blanks.nth(1).fill('4');
    await blanks.nth(2).fill('3');
    await faded.getByRole('button', { name: 'Check' }).click();
    await expect(blanks.nth(1)).toHaveClass(/blank-right/);
    await expect(faded.locator('details.check-line')).toHaveAttribute('open', '');
  });

  test('a written part shows its mark scheme when asked, and every exam part has one with M, A or B marks', async ({ page }) => {
    const proof = page.locator('.exam-section .q[data-type="show"]').first();
    await expect(proof.locator('.markscheme')).toBeHidden();
    await proof.getByRole('button', { name: /show me the mark scheme/ }).click();
    await expect(proof.locator('.markscheme')).toBeVisible();
    const schemes = await page.locator('.exam-section .markscheme').evaluateAll((nodes) => nodes.map((node) => node.textContent ?? ''));
    expect(schemes.length).toBe(16);
    for (const scheme of schemes) expect(scheme).toMatch(/\b[MAB]1\b/);
    await expect(page.locator('.exam-section h3', { hasText: /^Question \d/ })).toHaveCount(4);
  });
});

test.describe('the maths is drawn and the page is navigable', () => {
  test('fractions and powers are drawn as maths and every equation has a plain-text alternative', async ({ page }) => {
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
    await expect(page).toHaveURL(/#s-1-the-modulus-of-a-function$/);
    await expect(page.locator('#s-1-the-modulus-of-a-function')).toBeVisible();
  });

  test('the topics it builds on are linked and open', async ({ page }) => {
    await page.goto(PAGE_PATH);
    for (const [href, address] of [['rational-graphs.html', '/courses/further-pure/rational-graphs.html'], ['../a-level/modulus.html', '/courses/a-level/modulus.html']]) {
      await expect(page.locator(`a[href="${servedHref(`${href}`, () => true)}"]`).first()).toBeVisible();
      expect((await page.request.get(address)).ok(), href).toBe(true);
    }
  });

  test('the "How to type" list comes before the first typed question, and no id is used twice', async ({ page }) => {
    await page.goto(PAGE_PATH);
    const boxTop = (await page.locator('#how-to-type').boundingBox())!.y;
    const firstTyped = (await page.locator('.q[data-answers]').first().boundingBox())!.y;
    expect(boxTop).toBeLessThan(firstTyped);
    const seen = new Map<string, number>();
    for (const found of BUILT.matchAll(/\sid="([^"]+)"/g)) seen.set(found[1], (seen.get(found[1]) ?? 0) + 1);
    expect([...seen].filter(([, count]) => count > 1)).toEqual([]);
  });
});

test.describe('the figures are legible', () => {
  // For every text element of each figure: no other text box comes near it, and no sampled point of any line, curve, tick, axis or dot
  // comes near it. "Near" is a margin of 6 units all round plus 12 percent of the label's width on each side, so that a font that is a
  // little wider than this machine's (CI draws on Linux) still leaves a gap. The light grid runs behind every scale number by design.
  const MARGIN = 6;
  const WIDER = 0.12;
  const ids = ['abs-quadratic', 'abs-fraction', 'abs-inside', 'reciprocal-line', 'reciprocal-quadratic', 'reciprocal-no-roots', 'reciprocal-fraction', 'reciprocal-touching', 'solve-line', 'rejected', 'which-parabola', 'which-cubic', 'which-values'];
  for (const name of ids) {
    const figureId = `graphs-modulus-reciprocal-${name}`;
    for (const viewport of [{ width: 1280, height: 800 }, { width: 320, height: 640 }]) {
      test(`${figureId}: no label touches a line, a curve, a dot or another label at ${viewport.width}px`, async ({ page }) => {
        await page.setViewportSize(viewport);
        await page.goto(PAGE_PATH);
        const figure = page.locator(`svg[aria-labelledby^="${figureId}-t "]`);
        await expect(figure).toHaveCount(1);
        await figure.scrollIntoViewIfNeeded();
        await figure.screenshot({ path: test.info().outputPath(`${figureId}-${viewport.width}.png`) });
        const problems = await figure.evaluate((svg, [margin, wider]) => {
          const frame = (svg as SVGSVGElement).viewBox.baseVal;
          const boxes = [...svg.querySelectorAll('text')].map((node) => {
            const box = (node as SVGTextElement).getBBox();
            const sideways = margin + wider * box.width;
            return { words: node.textContent ?? '', isAxisLetter: node.classList.contains('alt'), plainLeft: box.x, plainRight: box.x + box.width, plainTop: box.y, plainBottom: box.y + box.height, left: box.x - sideways, right: box.x + box.width + sideways, top: box.y - margin, bottom: box.y + box.height + margin };
          });
          const found: string[] = [];
          for (const box of boxes) {
            // the axis letters x and y are placed by the shared figure library, and their empty line-height may reach past the edge
            if (!box.isAxisLetter && (box.plainLeft < 0 || box.plainTop < 0 || box.plainRight > frame.width || box.plainBottom > frame.height)) found.push(`"${box.words}" is outside the picture`);
          }
          boxes.forEach((box, index) => boxes.slice(index + 1).forEach((other) => {
            if (box.left < other.right && other.left < box.right && box.top < other.bottom && other.top < box.bottom) found.push(`"${box.words}" is too close to "${other.words}"`);
          }));
          for (const geometry of svg.querySelectorAll('path, line:not(.grid), circle')) {
            const shape = geometry as SVGGeometryElement;
            const length = shape.getTotalLength();
            const steps = Math.max(2, Math.ceil(length / 2));
            for (let step = 0; step <= steps; step += 1) {
              const point = shape.getPointAtLength((length * step) / steps);
              for (const box of boxes) {
                if (point.x >= box.left && point.x <= box.right && point.y >= box.top && point.y <= box.bottom) found.push(`"${box.words}" is too close to a ${shape.getAttribute('class') ?? shape.tagName} near ${Math.round(point.x / 40) * 40},${Math.round(point.y / 40) * 40}`);
              }
            }
          }
          return [...new Set(found)];
        }, [MARGIN, WIDER]);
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
      const q = page.locator(REGION_QUESTION);
      await answer(page, q, 'x<3');
      await q.getByRole('button', { name: /clue/i }).first().click();
      expect(await violations(page), `${scheme}: wrong answer and a hint`).toEqual([]);
      await answer(page, q, 'x>3');
      await expect(q).toHaveClass(/q-correct/);
      expect(await violations(page), `${scheme}: right answer`).toEqual([]);
    }
  });

  test('after a wrong multiple-choice option and a revealed mark scheme, in light and dark', async ({ page }) => {
    test.setTimeout(150_000);
    for (const scheme of ['light', 'dark'] as const) {
      await page.emulateMedia({ colorScheme: scheme });
      await openFresh(page, PAGE_PATH);
      const q = page.locator(CHOICE_QUESTION, { hasText: CHOICE_TEXT });
      for (const letter of ['A', 'B', 'C']) {
        await q.locator(`.mc button[data-letter="${letter}"]`).click();
        if (await q.locator('.q-feedback.oops').isVisible()) break;
        if (await q.evaluate((node) => node.classList.contains('q-correct'))) break;
      }
      const proof = page.locator('.exam-section .q[data-type="show"]').first();
      await proof.getByRole('button', { name: /show me the mark scheme/ }).click();
      expect(await violations(page), `${scheme}: an option and a mark scheme`).toEqual([]);
    }
  });

  test('no question sits inside another question', async ({ page }) => {
    await page.goto(PAGE_PATH);
    await expect(page.locator('.q .q')).toHaveCount(0);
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
