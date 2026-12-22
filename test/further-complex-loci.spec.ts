import AxeBuilder from '@axe-core/playwright';
import { readFileSync } from 'node:fs';
import { join } from 'node:path';
import type { Page } from '@playwright/test';
import { test, expect } from './support/fixtures';
import { openFresh, reloadFresh } from './support/reload-fresh';

// The Further Pure "Loci and regions" page in a real browser: a centre, a start, an angle and a gradient are marked as the page
// promises, the author's own messages show for the common slips (the sign of the centre, the angle in the wrong quadrant, the
// gradient of the segment for the bisector, r squared for r), a figure question draws one locus without giving the answer away
// and says in words which side is shaded and whether its boundary is dashed, a multiple-choice option explains itself, a
// written part shows its mark scheme, the page is accessible in the states a student really sees (figures, hints, wrong-answer
// messages, the recap, the "check my answer" lines), light and dark and at 320px, and nothing is asked of another website.
// The answers themselves are recomputed in test-unit/further-complex-loci.test.mjs.
const PAGE_PATH = '/courses/further-pure/complex-loci.html';
const TAGS = ['wcag2a', 'wcag2aa', 'wcag21a', 'wcag21aa'];
const BUILT = readFileSync(join(__dirname, '..', 'public', 'courses', 'further-pure', 'complex-loci.html'), 'utf8');

async function violations(page: Page) {
  const results = await new AxeBuilder({ page }).withTags(TAGS).analyze();
  return results.violations.map((v) => `${v.id}: ${v.help} (${v.nodes.length}) ${v.nodes[0]?.target.join(' ')}`);
}

async function answer(page: Page, question: ReturnType<Page['locator']>, typed: string) {
  await question.getByLabel('Your answer').fill(typed);
  await question.getByRole('button', { name: 'Check' }).click();
}

// the centre of |z - 4 - 3i| = 5
const CENTRE_WITH_SIGNS = '.q[data-mode="complex"][data-answers="4+3i"]';
// a half-line from 3 through 2 - i: the angle is -3pi/4
const ANGLE_QUESTION = '.q[data-mode="modarg"][data-answers="-3pi/4"]';
// the bisector of 0 and 6 + 8i: the gradient is -3/4
const BISECTOR_GRADIENT = '.q[data-mode="value"][data-answers="-3/4;-0.75"]';
// (x - 1)^2 + (y + 2)^2 = 20: the radius is 2 root 5
const RADIUS_FROM_EQUATION = '.q[data-mode="value"][data-answers="2sqrt(5);sqrt(20)"]';

test.describe('the loci page marks answers as it promises', () => {
  test.beforeEach(async ({ page }) => { await page.goto(PAGE_PATH); });

  test('a centre is the number being subtracted, and copying the signs gets its own message', async ({ page }) => {
    const q = page.locator(CENTRE_WITH_SIGNS, { hasText: 'Find the centre of the circle' }).first();
    await answer(page, q, '-4-3i');
    await expect(q).not.toHaveClass(/q-correct/);
    await expect(q.locator('.q-feedback')).toContainText('copied with their signs');
    await answer(page, q, '4-3i');
    await expect(q.locator('.q-feedback')).toContainText('imaginary part only');
    await answer(page, q, '4+3i');
    await expect(q).toHaveClass(/q-correct/);
  });

  test('a radius is marked in any equivalent exact form, and r squared is named as the slip', async ({ page }) => {
    const q = page.locator(RADIUS_FROM_EQUATION).first();
    await answer(page, q, '20');
    await expect(q).not.toHaveClass(/q-correct/);
    await expect(q.locator('.q-feedback')).toContainText('square root');
    for (const typed of ['2sqrt(5)', 'sqrt(20)']) {
      await answer(page, q, typed);
      await expect(q, typed).toHaveClass(/q-correct/);
      await reloadFresh(page);
    }
  });

  test('a half-line angle in the wrong quadrant is refused, and the same direction a turn later is told so', async ({ page }) => {
    const q = page.locator(ANGLE_QUESTION).first();
    await answer(page, q, '5pi/4');
    await expect(q).not.toHaveClass(/q-correct/);
    await expect(q.locator('.q-feedback')).toContainText('same direction');
    await answer(page, q, 'pi/4');
    await expect(q.locator('.q-feedback')).toContainText('acute angle');
    await answer(page, q, '-3pi/4');
    await expect(q).toHaveClass(/q-correct/);
  });

  test('the gradient of a bisector is the negative reciprocal, and the gradient of the segment is named as the slip', async ({ page }) => {
    const q = page.locator(BISECTOR_GRADIENT).first();
    await answer(page, q, '4/3');
    await expect(q).not.toHaveClass(/q-correct/);
    await expect(q.locator('.q-feedback')).toContainText('gradient of the segment');
    await answer(page, q, '-3/4');
    await expect(q).toHaveClass(/q-correct/);
  });

  test('a figure question draws one circle, says nothing of its size in the title, and is answered from the picture', async ({ page }) => {
    const q = page.locator('.q', { hasText: 'The Argand diagram shows a circle. Find its centre' }).first();
    await expect(q.locator('.argand-locus[data-kind="circle"]')).toHaveCount(1);
    const title = await q.locator('svg title').first().textContent();
    expect(title ?? '').not.toMatch(/\d/);
    await answer(page, q, '-2+i');
    await expect(q).toHaveClass(/q-correct/);
  });

  test('a region figure says in words which side is shaded and whether the boundary is dashed, and its key agrees', async ({ page }) => {
    const q = page.locator('.q[data-type="mc"]', { hasText: 'Which inequality describes the shaded region?' }).first();
    const description = await q.locator('svg desc').first().textContent();
    expect(description).toMatch(/dashed/);
    expect(description).toMatch(/shaded/);
    await expect(q.locator('.argand-locus[data-strict="true"]')).toHaveCount(1);
    await expect(q.locator('.argand-legend')).toContainText('dashed: not included');
  });

  test('a multiple-choice question explains a wrong option, then marks the right one', async ({ page }) => {
    const q = page.locator('.q[data-type="mc"]', { hasText: 'Ben says' });
    await q.getByRole('button', { name: /The locus is not a circle/ }).click();
    await expect(q.locator('.q-feedback.oops')).toContainText('The mistake is the centre');
    await q.getByRole('button', { name: /so the centre is/ }).click();
    await expect(q).toHaveClass(/q-correct/);
  });

  test('a written part shows its mark scheme when asked, and every exam part has one with M, A or B marks', async ({ page }) => {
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
  test('every equation has a plain-text alternative', async ({ page }) => {
    await page.goto(PAGE_PATH);
    const alternatives = await page.locator('main math').evaluateAll((nodes) => nodes.map((node) => node.getAttribute('alttext') ?? ''));
    expect(alternatives.length).toBeGreaterThan(400);
    expect(alternatives.filter((text) => text.trim() === '')).toEqual([]);
    await expect(page.locator('main math mfrac').first()).toBeAttached();
  });

  test('"Skip to the lesson" goes to the first lesson heading', async ({ page }) => {
    await page.goto(PAGE_PATH);
    await page.getByRole('link', { name: 'Skip to the lesson' }).click();
    await expect(page).toHaveURL(/#s-1-loci-that-are-circles$/);
    await expect(page.locator('#s-1-loci-that-are-circles')).toBeVisible();
  });

  test('the topic it builds on is linked and opens', async ({ page }) => {
    await page.goto(PAGE_PATH);
    await expect(page.locator('a[href="argand-modulus-argument.html"]').first()).toBeVisible();
    expect((await page.request.get('/courses/further-pure/argand-modulus-argument.html')).ok()).toBe(true);
  });

  test('the "How to type" list comes before the first question of its section, and no id is used twice', async ({ page }) => {
    await page.goto(PAGE_PATH);
    const boxTop = (await page.locator('#how-to-type').boundingBox())!.y;
    const firstChecked = (await page.locator('.ckw:has(#how-to-type) .q').first().boundingBox())!.y;
    expect(boxTop).toBeLessThan(firstChecked);
    const seen = new Map<string, number>();
    for (const found of BUILT.matchAll(/\sid="([^"]+)"/g)) seen.set(found[1], (seen.get(found[1]) ?? 0) + 1);
    expect([...seen].filter(([, count]) => count > 1)).toEqual([]);
  });

  test('every figure has a title and a description, and every dashed boundary is named as dashed', async ({ page }) => {
    await page.goto(PAGE_PATH);
    const figures = await page.locator('main svg.argand').evaluateAll((nodes) => nodes.map((node) => ({
      title: node.querySelector('title')?.textContent ?? '',
      description: node.querySelector('desc')?.textContent ?? '',
      dashed: node.querySelector('.argand-locus[data-strict="true"]') !== null,
    })));
    expect(figures.length).toBeGreaterThanOrEqual(20);
    for (const figure of figures) {
      expect(figure.title.length).toBeGreaterThan(0);
      expect(figure.description.length).toBeGreaterThan(0);
      if (figure.dashed) expect(figure.description).toMatch(/dashed/);
    }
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
      const q = page.locator(ANGLE_QUESTION).first();
      await answer(page, q, '5pi/4');
      await q.getByRole('button', { name: /clue/i }).first().click();
      expect(await violations(page), `${scheme}: wrong quadrant and a hint`).toEqual([]);
      await answer(page, q, '-3pi/4');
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
      await q.getByRole('button', { name: /The locus is not a circle/ }).click();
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
