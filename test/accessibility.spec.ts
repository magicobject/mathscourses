import { test, expect } from './support/fixtures';
import { BOOK_PAGES, LESSON_PAGES } from './support/book-pages';
import { ALEVEL_PAGES } from './support/alevel-pages';
import { FURTHER_PAGES } from './support/further-pages';
import { STATS_PAGES } from './support/stats-pages';
import { MECH_PAGES } from './support/mech-pages';
import { FSTATS_PAGES } from './support/fstats-pages';
import { FMECH_PAGES } from './support/fmech-pages';
import { BEYOND_PAGES } from './support/beyond-pages';
import { UNIVERSITY_PAGES } from './support/university-pages';
import { axeTimeoutMs } from './support/axe-timeout';
import { violations } from './support/axe-violations';

// The course books: each page is checked as it loads, and the book pages also in their interactive open states.
// The main site's pages are in test/accessibility-site.spec.ts.

for (const bookPage of [...BOOK_PAGES, ...ALEVEL_PAGES, ...FURTHER_PAGES, ...STATS_PAGES, ...MECH_PAGES, ...FSTATS_PAGES, ...FMECH_PAGES, ...BEYOND_PAGES, ...UNIVERSITY_PAGES]) {
  test(`${bookPage.path} has no axe violations`, async ({ page }) => {
    test.setTimeout(axeTimeoutMs(bookPage.path)); // the glossaries and Further Pure topics need more: see axe-timeout.ts
    await page.goto(bookPage.path);
    expect(await violations(page)).toEqual([]);
  });
}

// The teacher lesson plans, light and dark and at a 320px phone width.
for (const lessonPage of LESSON_PAGES) {
  test(`${lessonPage.path} has no axe violations, light and dark, at 320px wide`, async ({ page }) => {
    await page.setViewportSize({ width: 320, height: 640 });
    for (const scheme of ['light', 'dark'] as const) {
      await page.emulateMedia({ colorScheme: scheme });
      await page.goto(lessonPage.path);
      expect(await violations(page), `${lessonPage.path} ${scheme}`).toEqual([]);
      expect(await page.evaluate(() => document.documentElement.scrollWidth), `${scheme}: no sideways scroll`).toBeLessThanOrEqual(320);
    }
  });
}

test.describe('the book in its interactive states', () => {
  test('after answering right and wrong, with hints open, and with a term pop-up open', async ({ page }) => {
    await page.goto('/courses/gcse/fractions.html');
    const first = page.locator('.q').first();
    await first.getByLabel('Your answer').fill('5/16');
    await first.getByRole('button', { name: 'Check' }).click();
    await first.getByRole('button', { name: /Give me a clue/ }).click();
    await page.locator('a.term').first().click();
    await expect(page.locator('.term-pop')).toBeVisible();
    expect(await violations(page)).toEqual([]);
    await page.keyboard.press('Escape');
    await first.getByLabel('Your answer').fill('5/8');
    await first.getByRole('button', { name: 'Check' }).click();
    expect(await violations(page)).toEqual([]);
  });

  test('with the duck open', async ({ page }) => {
    await page.goto('/courses/gcse/solving-equations.html');
    const q = page.locator('.q').first();
    const help = q.getByRole('button', { name: /Give me a clue|Another clue/ });
    await help.click();
    await help.click();
    await help.click();
    await expect(q.locator('.duck-rung')).toBeVisible();
    expect(await violations(page)).toEqual([]);
  });

  test('multiple choice, right and wrong', async ({ page }) => {
    await page.goto('/courses/gcse/raise-your-grade.html');
    const q = page.locator('.q').first();
    await q.getByRole('button', { name: /Nothing: only/ }).click();
    expect(await violations(page)).toEqual([]);
    await q.getByRole('button', { name: /Method marks/ }).click();
    expect(await violations(page)).toEqual([]);
  });

  test('"I want to know more" open, with its puzzle answer showing, light and dark, at 320px', async ({ page }) => {
    for (const scheme of ['light', 'dark'] as const) {
      await page.emulateMedia({ colorScheme: scheme });
      await page.setViewportSize({ width: 320, height: 640 });
      await page.goto('/courses/gcse/pythagoras.html');
      const panel = page.locator('details.know-more');
      await panel.locator('summary').first().click();
      await panel.locator('.know-more-answer summary').click();
      await expect(panel.locator('.know-more-answer p')).toBeVisible();
      expect(await violations(page), scheme).toEqual([]);
      expect(await page.evaluate(() => document.documentElement.scrollWidth), `${scheme}: no sideways scroll`).toBeLessThanOrEqual(320);
    }
  });

  test('the glossary filtered', async ({ page }) => {
    await page.goto('/courses/gcse/glossary.html');
    await page.locator('[data-glossary-filter]').selectOption('algebra');
    expect(await violations(page)).toEqual([]);
  });

  // One test per page (each gets its own time budget): a 320px phone width, as a high-zoom user would see it.
  for (const bookPage of [...BOOK_PAGES, ...ALEVEL_PAGES, ...FURTHER_PAGES, ...STATS_PAGES, ...MECH_PAGES, ...FSTATS_PAGES, ...FMECH_PAGES, ...BEYOND_PAGES, ...UNIVERSITY_PAGES]) {
    test(`${bookPage.path} has no axe violations at 320px wide`, async ({ page }) => {
      test.setTimeout(axeTimeoutMs(bookPage.path)); // the glossaries and Further Pure topics need more: see axe-timeout.ts
      await page.setViewportSize({ width: 320, height: 640 });
      await page.goto(bookPage.path);
      expect(await violations(page), bookPage.path).toEqual([]);
    });
  }
});

test('the calculator, open with a result showing, has no axe violations', async ({ page }) => {
  await page.goto('/courses/gcse/percentages.html');
  const q = page.locator('.q:has(.calc-toggle)').first();
  await q.locator('.calc-toggle').click();
  await page.keyboard.type('6*7=');
  expect(await violations(page)).toEqual([]);
});
