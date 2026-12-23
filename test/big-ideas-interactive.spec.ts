import AxeBuilder from '@axe-core/playwright';
import { test, expect } from './support/fixtures';

// The two interactive pieces of the Big Ideas strand (public/js/big-ideas-interactive.mjs): the square builder on the
// odd-numbers page and the number maker on the biggest-prime page. The arithmetic is unit tested
// (test-unit/big-ideas-interactive.test.mjs); this checks the pieces on the page, by keyboard, and without JavaScript.
const TAGS = ['wcag2a', 'wcag2aa', 'wcag21a', 'wcag21aa'];

test.describe('the square builder on /big-ideas/odd-numbers.html', () => {
  test('starts at 3 layers, redraws as the slider moves, and says the sum in words', async ({ page }) => {
    await page.goto('/big-ideas/odd-numbers.html');
    const builder = page.locator('[data-bi="square-builder"]');
    await builder.scrollIntoViewIfNeeded();
    await expect(builder.locator('.bi-says')).toHaveText('3 layers: 1 + 3 + 5 = 9, which is a 3 by 3 square holding 9 squares.');
    await expect(builder.locator('svg rect')).toHaveCount(9);
    await builder.getByRole('slider', { name: /How many layers/ }).fill('8');
    await expect(builder.locator('.bi-says')).toHaveText('8 layers: 1 + 3 + 5 + 7 + 9 + 11 + 13 + 15 = 64, which is an 8 by 8 square holding 64 squares.');
    await expect(builder.locator('svg rect')).toHaveCount(64);
    await builder.getByRole('slider').fill('1');
    await expect(builder.locator('svg rect')).toHaveCount(1);
  });

  test('works from the keyboard alone and offers no more than 8 layers', async ({ page }) => {
    await page.goto('/big-ideas/odd-numbers.html');
    const slider = page.locator('[data-bi="square-builder"]').getByRole('slider');
    await slider.focus();
    await page.keyboard.press('ArrowRight');
    await expect(page.locator('[data-bi="square-builder"] .bi-says')).toContainText('4 layers');
    await page.keyboard.press('End');
    await expect(page.locator('[data-bi="square-builder"] .bi-says')).toContainText('8 layers');
  });
});

test.describe('the number maker on /big-ideas/infinite-primes.html', () => {
  test('starts with 2, 3 and 5 ticked and shows the page\'s own example, 31', async ({ page }) => {
    await page.goto('/big-ideas/infinite-primes.html');
    const maker = page.locator('[data-bi="number-maker"]');
    await maker.scrollIntoViewIfNeeded();
    await expect(maker.getByRole('checkbox', { name: '2', exact: true })).toBeChecked();
    await expect(maker.getByRole('checkbox', { name: '7', exact: true })).not.toBeChecked();
    await expect(maker.locator('.bi-steps')).toContainText('2 \u00d7 3 \u00d7 5 = 30');
    await expect(maker.locator('.bi-steps')).toContainText('31 is itself a prime');
    await expect(maker.locator('.bi-result')).toHaveText('Not on your list: 31.');
  });

  test('all six primes give 30031 = 59 \u00d7 509, and a keyboard can tick them', async ({ page }) => {
    await page.goto('/big-ideas/infinite-primes.html');
    const maker = page.locator('[data-bi="number-maker"]');
    for (const prime of ['7', '11', '13']) {
      await maker.getByRole('checkbox', { name: prime, exact: true }).focus();
      await page.keyboard.press('Space');
    }
    await expect(maker.locator('.bi-steps')).toContainText('30031 = 59 \u00d7 509');
    await expect(maker.locator('.bi-result')).toHaveText('Not on your list: 59 and 509.');
  });

  test('the checkboxes are big enough to tap, and each piece has one status line and unique ids', async ({ page }) => {
    await page.goto('/big-ideas/infinite-primes.html');
    const maker = page.locator('[data-bi="number-maker"]');
    for (const label of await maker.locator('label.bi-prime').all()) {
      const box = await label.boundingBox();
      expect(box?.width, 'label width').toBeGreaterThanOrEqual(44);
      expect(box?.height, 'label height').toBeGreaterThanOrEqual(44);
    }
    await expect(maker.locator('[role="status"], [aria-live]')).toHaveCount(1);
    await expect(maker.locator('ol[aria-live]')).toHaveCount(0);
    const ids = await page.locator('[id]').evaluateAll((elements) => elements.map((element) => element.id));
    expect(new Set(ids).size, 'ids are unique').toBe(ids.length);
  });

  test('says the whole result once per change, and nothing on load', async ({ page }) => {
    await page.goto('/big-ideas/infinite-primes.html');
    const maker = page.locator('[data-bi="number-maker"]');
    await expect(maker.getByRole('status')).toHaveText('');
    await maker.getByRole('checkbox', { name: '7', exact: true }).check();
    await expect(maker.getByRole('status')).toContainText('Your list is 2, 3, 5, 7.');
  });

  test('every list of the six primes gives a prime that is not on it, and an empty list asks for a tick', async ({ page }) => {
    await page.goto('/big-ideas/infinite-primes.html');
    const maker = page.locator('[data-bi="number-maker"]');
    for (const prime of ['2', '3', '5']) await maker.getByRole('checkbox', { name: prime, exact: true }).uncheck();
    await expect(maker.locator('.bi-steps')).toHaveText('Tick at least one prime to start your list.');
    for (const prime of ['2', '3', '5', '7', '11', '13']) {
      await maker.getByRole('checkbox', { name: prime, exact: true }).check();
      await expect(maker.locator('.bi-result')).toContainText('Not on your list: ');
    }
  });
});

test.describe('without JavaScript', () => {
  test.use({ javaScriptEnabled: false });
  for (const path of ['/big-ideas/odd-numbers.html', '/big-ideas/infinite-primes.html']) {
    test(`${path} still reads in full and says what is missing`, async ({ page }) => {
      await page.goto(path);
      await expect(page.getByRole('heading', { level: 1 })).toBeVisible();
      await expect(page.locator('.bi-box')).toContainText('needs JavaScript');
    });
  }
});

test.describe('accessibility with the pieces mounted', () => {
  for (const path of ['/big-ideas/odd-numbers.html', '/big-ideas/infinite-primes.html']) {
    test(`${path} has no axe violations in the interactive piece, at 320px`, async ({ page }) => {
      await page.setViewportSize({ width: 320, height: 800 });
      await page.goto(path);
      await page.locator('.bi-box .bi-says, .bi-box .bi-steps').first().waitFor();
      const results = await new AxeBuilder({ page }).withTags(TAGS).include('.bi-box').analyze();
      expect(results.violations.map((violation) => `${violation.id}: ${violation.help}`)).toEqual([]);
      expect(await page.evaluate(() => document.documentElement.scrollWidth)).toBeLessThanOrEqual(320);
    });
  }
});

test.describe('the corner cutter on /big-ideas/triangle-angles.html', () => {
  const PATH = '/big-ideas/triangle-angles.html';
  const APART = 'The three corners are still in the triangle.';
  const TOGETHER = 'The three corners sit side by side and make a straight line. That is half a turn, or 180 degrees.';

  test('moves the corners to the line and back by keyboard, and draws a new triangle', async ({ page }) => {
    await page.goto(PATH);
    const cutter = page.locator('[data-bi="corner-cutter"]');
    const corners = cutter.locator('path.bi-wedge');
    await expect(corners).toHaveCount(3);
    await expect(cutter.getByRole('status')).toHaveText(APART);
    const home = await corners.first().getAttribute('d');
    await cutter.getByRole('button', { name: 'Cut off the corners' }).focus();
    await page.keyboard.press('Enter');
    await expect(cutter.getByRole('status')).toHaveText(TOGETHER);
    expect(await corners.first().getAttribute('d')).not.toBe(home);
    await cutter.getByRole('button', { name: 'Put the corners back' }).click();
    await expect(cutter.getByRole('status')).toHaveText(APART);
    await expect(corners.first()).toHaveAttribute('d', home ?? '');
    await cutter.getByRole('button', { name: 'New triangle' }).click();
    await expect(corners.first()).not.toHaveAttribute('d', home ?? '');
  });

  test('jumps straight to the end for a reader who has asked for reduced motion', async ({ page }) => {
    await page.emulateMedia({ reducedMotion: 'reduce' });
    await page.goto(PATH);
    const cutter = page.locator('[data-bi="corner-cutter"]');
    await cutter.getByRole('button', { name: 'Cut off the corners' }).click();
    expect(await cutter.getByRole('status').textContent()).toBe(TOGETHER);
  });

  test('has no axe violations and fits 320px, before and after the move', async ({ page }) => {
    await page.emulateMedia({ reducedMotion: 'reduce' });
    await page.setViewportSize({ width: 320, height: 800 });
    await page.goto(PATH);
    const scan = async () => (await new AxeBuilder({ page }).withTags(TAGS).include('.bi-box').analyze()).violations.map((violation) => violation.id);
    expect(await scan()).toEqual([]);
    await page.getByRole('button', { name: 'Cut off the corners' }).click();
    expect(await scan()).toEqual([]);
    expect(await page.evaluate(() => document.documentElement.scrollWidth)).toBeLessThanOrEqual(320);
  });
});

test.describe('finding a page on the hub', () => {
  test('search and age narrow the cards, say how many match, and clearing brings them all back', async ({ page }) => {
    await page.goto('/big-ideas/');
    const cards = page.locator('.bi-page');
    const total = await cards.count();
    await page.getByRole('searchbox', { name: 'Search the Big Ideas' }).fill('binary');
    await expect(page.getByRole('link', { name: 'Five Cards That Make Every Number' })).toBeVisible();
    await expect(page.locator('.bi-page:visible')).not.toHaveCount(total);
    await expect(page.getByRole('status')).toContainText('match');
    await page.getByRole('searchbox').fill('zzzz');
    await expect(page.locator('.bi-page:visible')).toHaveCount(0);
    await expect(page.getByRole('status')).toContainText('No pages match');
    await page.getByRole('searchbox').fill('');
    await page.getByRole('combobox', { name: 'Age' }).selectOption('younger');
    await expect(page.locator('.bi-page:visible:not([data-band="younger"])')).toHaveCount(0);
    await page.getByRole('combobox', { name: 'Age' }).selectOption('');
    await expect(page.locator('.bi-page:visible')).toHaveCount(total);
  });
});
