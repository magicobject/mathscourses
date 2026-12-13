import type { Page } from '@playwright/test';
import { test, expect } from './support/fixtures';

// Two things every book shares (public/js/book.mjs, public/css/book.css): the fixed Top and Calculator buttons on a phone,
// and the glossary's search box and "Jump to" strip.

type Box = { x: number; y: number; width: number; height: number };
const intersects = (a: Box, b: Box) => a.x < b.x + b.width && b.x < a.x + a.width && a.y < b.y + b.height && b.y < a.y + a.height;

const PHONE_PAGES = ['/courses/a-level/trig-graphs.html', '/courses/a-level-mechanics/friction.html'];

/** Scroll past the first question (which shows the Calculator button) and three screens down (which shows Top). */
async function scrollUntilBothButtonsShow(page: Page) {
  await page.locator('.q').first().scrollIntoViewIfNeeded();
  await page.evaluate(() => window.scrollBy(0, window.innerHeight * 3));
  await expect(page.locator('.to-top')).toBeVisible();
  await expect(page.locator('.calc-fab')).toBeVisible();
}

const termNames = (page: Page, selector: string) =>
  page.locator(selector).evaluateAll((nodes) => nodes.map((node) => node.firstChild!.textContent!.trim()));

test.describe('Top and Calculator buttons on a phone', () => {
  test.use({ viewport: { width: 320, height: 640 } });

  for (const path of PHONE_PAGES) {
    test(`${path} at 320px: the two buttons do not overlap, and are compact 44px targets`, async ({ page }) => {
      await page.goto(path);
      await scrollUntilBothButtonsShow(page);
      const top = (await page.locator('.to-top').boundingBox())!;
      const calculator = (await page.locator('.calc-fab').boundingBox())!;
      expect(intersects(top, calculator), 'Top and Calculator boxes intersect').toBe(false);
      for (const box of [top, calculator]) {
        expect(box.width).toBeGreaterThanOrEqual(44);
        expect(box.width).toBeLessThanOrEqual(48);
        expect(box.height).toBeGreaterThanOrEqual(44);
      }
      await expect(page.locator('.to-top')).toHaveAccessibleName('Back to top');
      await expect(page.locator('.to-top-word')).toBeHidden();
    });

    test(`${path} at 320px: a focused control is never left under either button`, async ({ page }) => {
      await page.goto(path);
      await scrollUntilBothButtonsShow(page);
      const focusable = page.locator('main a[href], main input, main button, main summary');
      const total = await focusable.count();
      expect(total).toBeGreaterThan(20);
      for (let index = 0; index < total; index += Math.ceil(total / 25)) {
        const target = focusable.nth(index);
        if (!(await target.isVisible())) continue;
        await target.focus();
        await page.evaluate(() => new Promise(requestAnimationFrame));
        const focused = await target.boundingBox();
        if (!focused) continue;
        for (const button of ['.to-top', '.calc-fab']) {
          const buttonBox = await page.locator(button).boundingBox();
          if (buttonBox) expect(intersects(focused, buttonBox), `focused item ${index} is under ${button}`).toBe(false);
        }
      }
    });
  }

  test('Top stays hidden for the first three screens of a phone page', async ({ page }) => {
    await page.goto('/courses/gcse/algebra-basics.html');
    await page.evaluate(() => window.scrollTo(0, window.innerHeight * 2));
    await expect(page.locator('.to-top')).toBeHidden();
    await page.evaluate(() => window.scrollTo(0, window.innerHeight * 3 + 50));
    await expect(page.locator('.to-top')).toBeVisible();
  });
});

const GLOSSARIES = ['/courses/a-level-mechanics/glossary.html', '/courses/gcse/glossary.html'];

test.describe('the glossary search and Jump to strip', () => {
  test('a search for a name lists the term whose name matches before terms that only mention the word', async ({ page }) => {
    await page.goto('/courses/a-level-mechanics/glossary.html');
    await page.getByLabel('Find a word in this glossary').fill('moment');
    const names = await termNames(page, '.g-entry:not([hidden]) h3');
    expect(names.length).toBeGreaterThan(1);
    expect(names[0].toLowerCase()).toBe('moment');
    const isNameMatch = names.map((name) => name.toLowerCase().includes('moment'));
    const firstTextOnlyMatch = isNameMatch.indexOf(false);
    expect(firstTextOnlyMatch === -1 || isNameMatch.lastIndexOf(true) < firstTextOnlyMatch, 'all name matches come first').toBe(true);
    await expect(page.locator('[data-glossary-status]')).toHaveText(`Showing ${names.length} of ${await page.locator('.g-entry').count()} terms.`);
  });

  test('the ranked list has its own heading, so no heading level is skipped', async ({ page }) => {
    await page.goto('/courses/a-level-mechanics/glossary.html');
    await page.getByLabel('Find a word in this glossary').fill('moment');
    await expect(page.locator('.g-results > h2')).toBeVisible();
    await expect(page.locator('.g-results > h2 + .g-entry:not([hidden])')).toHaveCount(1);
  });

  test('an exact name ranks first, and clearing the search restores A to Z order', async ({ page }) => {
    await page.goto('/courses/a-level-mechanics/glossary.html');
    const before = await termNames(page, '.g-entry h3');
    await page.getByLabel('Find a word in this glossary').fill('friction');
    const names = await termNames(page, '.g-entry:not([hidden]) h3');
    expect(names[0].toLowerCase()).toBe('friction');
    await page.getByLabel('Find a word in this glossary').fill('');
    expect(await termNames(page, '.g-entry h3')).toEqual(before);
    await expect(page.locator('.g-letter:not([hidden])').first()).toBeVisible();
  });

  for (const path of GLOSSARIES) {
    test(`${path}: while searching, letters with no results are disabled and not focusable, the rest still jump`, async ({ page }) => {
      await page.goto(path);
      const strip = page.locator('.g-jump');
      const letterCount = await strip.locator('a').count();
      await expect(strip.locator('a[aria-disabled="true"]')).toHaveCount(0);
      await page.getByLabel('Find a word in this glossary').fill('moment');
      const disabled = strip.locator('a[aria-disabled="true"]');
      expect(await disabled.count()).toBeGreaterThan(0);
      expect(await disabled.count()).toBeLessThan(letterCount);
      for (const link of await disabled.all()) {
        expect(await link.getAttribute('href')).toBeNull();
        await expect(link).toHaveAttribute('tabindex', '-1');
      }
      const enabled = strip.locator('a:not([aria-disabled="true"])');
      expect(await enabled.count()).toBeGreaterThan(0);
      const jumpTarget = (await enabled.first().getAttribute('href'))!;
      await expect(page.locator(jumpTarget)).toBeVisible();
      await page.getByLabel('Find a word in this glossary').fill('');
      await expect(disabled).toHaveCount(0);
      await expect(strip.locator('a[href^="#letter-"]')).toHaveCount(letterCount);
    });
  }

  test('the strand filter also disables letters with nothing showing', async ({ page }) => {
    await page.goto('/courses/gcse/glossary.html');
    await page.locator('[data-glossary-filter]').selectOption({ index: 1 });
    expect(await page.locator('.g-jump a[aria-disabled="true"]').count()).toBeGreaterThan(0);
    await page.locator('[data-glossary-filter]').selectOption('all');
    await expect(page.locator('.g-jump a[aria-disabled="true"]')).toHaveCount(0);
  });
});
