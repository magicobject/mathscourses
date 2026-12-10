import type { Page } from '@playwright/test';
import { test, expect } from './support/fixtures';

// The floating calculator is a sheet across the bottom of a phone screen. When it opens, the answer box the student was
// typing into must stay in view just above it (backlog item 4, decided 9 Dec 2026). The icon stays where it is.
// Only these two courses have the floating sheet (<main data-calc="scientific">); the GCSE, KS2 and KS3 calculators sit
// inline under their question and cannot cover it.
const PAGES = [
  { course: 'A-level', path: '/courses/a-level/trig-graphs.html' },
  { course: 'Further Pure', path: '/courses/further-pure/argand-modulus-argument.html' },
];
const PHONES = [
  { width: 320, height: 640 },
  { width: 375, height: 667 },
];

const fab = (page: Page) => page.getByRole('button', { name: 'Calculator', exact: true });
const sheet = (page: Page) => page.getByRole('dialog', { name: 'Calculator' });

// An answer box re-centres itself 250 ms after it gets focus, with a smooth scroll (book.mjs). Opening the sheet straight
// after focusing a box is the awkward case, so tests open at once and then wait out that timer and the scroll before measuring.
const LATE_SCROLL_SETTLED_MS = 800;

/** The last typed question on the page, scrolled into view, with its answer box focused. */
async function focusLowAnswerBox(page: Page, path: string) {
  await page.goto(path);
  const answerBox = page.locator('.q-input:visible').last();
  await answerBox.scrollIntoViewIfNeeded();
  await answerBox.focus();
  await page.evaluate(() => { (window as unknown as { answerBoxInUse: Element }).answerBoxInUse = document.activeElement!; });
  return answerBox;
}

for (const { course, path } of PAGES) {
  for (const { width, height } of PHONES) {
    test.describe(`${course} at ${width}x${height}`, () => {
      test.use({ viewport: { width, height } });

      test('opening the calculator leaves the focused answer box fully in view above the sheet', async ({ page }) => {
        const answerBox = await focusLowAnswerBox(page, path);
        await fab(page).click();
        await expect(sheet(page)).toBeVisible();
        await page.waitForTimeout(LATE_SCROLL_SETTLED_MS);
        const box = (await answerBox.boundingBox())!;
        const sheetTop = (await sheet(page).boundingBox())!.y;
        expect(box.y, 'answer box top is on screen').toBeGreaterThanOrEqual(0);
        expect(box.y + box.height, 'answer box sits above the sheet').toBeLessThanOrEqual(sheetTop);
        expect(box.x).toBeGreaterThanOrEqual(0);
        expect(box.x + box.width).toBeLessThanOrEqual(width);
      });

      test('closing the sheet puts focus back in the answer box, which is still in view', async ({ page }) => {
        const answerBox = await focusLowAnswerBox(page, path);
        await fab(page).click();
        await sheet(page).getByRole('button', { name: 'Close calculator' }).click();
        await expect(sheet(page)).toBeHidden();
        await expect(answerBox).toBeFocused();
        await page.waitForTimeout(LATE_SCROLL_SETTLED_MS);
        const box = (await answerBox.boundingBox())!;
        expect(box.y).toBeGreaterThanOrEqual(0);
        expect(box.y + box.height).toBeLessThanOrEqual(height);
      });
    });
  }
}

/** Opens the sheet from inside the page and measures in the same task, so a smooth scroll (which has not moved yet) would fail. */
const openAndMeasureAtOnce = (page: Page) => page.evaluate(async () => {
  document.querySelector<HTMLElement>('.calc-fab')!.click();
  await Promise.resolve();
  const box = (window as unknown as { answerBoxInUse: Element }).answerBoxInUse.getBoundingClientRect();
  return { boxBottom: box.bottom, sheetTop: document.querySelector('.calc-floating')!.getBoundingClientRect().top };
});

test.describe('reduced motion', () => {
  test.use({ viewport: { width: 375, height: 667 }, reducedMotion: 'reduce' });

  test('the page jumps straight to the answer box, in the same task as the click', async ({ page }) => {
    await focusLowAnswerBox(page, PAGES[1].path);
    const placed = await openAndMeasureAtOnce(page);
    expect(placed.boxBottom).toBeLessThanOrEqual(placed.sheetTop);
    await page.waitForTimeout(LATE_SCROLL_SETTLED_MS);
    const settled = await page.evaluate(() => (window as unknown as { answerBoxInUse: Element }).answerBoxInUse.getBoundingClientRect().bottom - document.querySelector('.calc-floating')!.getBoundingClientRect().top);
    expect(settled).toBeLessThanOrEqual(0);
  });
});

test.describe('motion allowed', () => {
  test.use({ viewport: { width: 375, height: 667 } });

  test('even when the page asks for smooth scrolling, the answer box is placed at once', async ({ page }) => {
    await focusLowAnswerBox(page, PAGES[1].path);
    expect(await page.evaluate(() => getComputedStyle(document.documentElement).scrollBehavior)).toBe('smooth');
    const placed = await openAndMeasureAtOnce(page);
    expect(placed.boxBottom).toBeLessThanOrEqual(placed.sheetTop);
  });
});

test.describe('wide screens', () => {
  test.use({ viewport: { width: 1280, height: 800 } });

  test('nothing changes at 1280px: the page does not scroll, the panel stays at the right and focus behaves as before', async ({ page }) => {
    await focusLowAnswerBox(page, PAGES[1].path);
    const scrollBefore = await page.evaluate(() => window.scrollY);
    await fab(page).click();
    await expect(sheet(page)).toBeVisible();
    await expect(sheet(page)).toBeFocused();
    expect(await page.evaluate(() => window.scrollY)).toBe(scrollBefore);
    expect(await page.evaluate(() => document.body.style.paddingBottom)).toBe('');
    expect((await sheet(page).boundingBox())!.x, 'panel sits at the right, not across the bottom').toBeGreaterThan(800);
    await sheet(page).getByRole('button', { name: 'Close calculator' }).click();
    await expect(fab(page)).toBeFocused();
  });
});
