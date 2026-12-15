import AxeBuilder from '@axe-core/playwright';
import { test, expect } from './support/fixtures';
import { ALL_PAGES, SELF_PACED_PAGE } from './support/pages';
import { BOOK_PAGES, LESSON_PAGES } from './support/book-pages';
import { ALEVEL_PAGES } from './support/alevel-pages';
import { FURTHER_PAGES } from './support/further-pages';
import { STATS_PAGES } from './support/stats-pages';
import { MECH_PAGES } from './support/mech-pages';
import { FSTATS_PAGES } from './support/fstats-pages';
import { FMECH_PAGES } from './support/fmech-pages';
import { axeTimeoutMs } from './support/axe-timeout';

// WCAG 2.1 A and AA rules (colour contrast included). Each page is checked as
// it loads; the book pages are also checked in their interactive open states.
const TAGS = ['wcag2a', 'wcag2aa', 'wcag21a', 'wcag21aa'];

async function violations(page: import('@playwright/test').Page, ignore: string[] = []) {
  const results = await new AxeBuilder({ page }).withTags(TAGS).analyze();
  return results.violations
    .filter((v) => !ignore.includes(v.id))
    .map((v) => `${v.id}: ${v.help} (${v.nodes.length}) ${v.nodes[0]?.target.join(' ')}`);
}

// KNOWN, NOT FIXED HERE: the main site's pages have two colour-contrast failures
// that exist in style.css today: the gold ".kicker" labels on the cream sections
// (about 2.4:1) and the footer's first paragraph (grey on navy). Every other axe
// rule is enforced on them. Remove this ignore once style.css is fixed (the owner's call:
// it changes how the live site looks). The book's pages carry their own fixes in
// book.css and are checked with every rule.
const MAIN_SITE_KNOWN = ['color-contrast'];

for (const sitePage of [...ALL_PAGES, { path: '/404.html' }]) {
  test(`${sitePage.path} has no axe violations (colour contrast excepted: see note)`, async ({ page }) => {
    await page.goto(sitePage.path);
    expect(await violations(page, MAIN_SITE_KNOWN)).toEqual([]);
  });
}

// The self-paced learning page and the Introduction page that links to it, light and dark and at a 320px phone width.
for (const sitePage of [SELF_PACED_PAGE, { path: '/introduction.html' }]) {
  test(`${sitePage.path} has no axe violations, light and dark, at 320px wide`, async ({ page }) => {
    await page.setViewportSize({ width: 320, height: 640 });
    for (const scheme of ['light', 'dark'] as const) {
      await page.emulateMedia({ colorScheme: scheme });
      await page.goto(sitePage.path);
      expect(await violations(page, MAIN_SITE_KNOWN), `${sitePage.path} ${scheme}`).toEqual([]);
      expect(await page.evaluate(() => document.documentElement.scrollWidth), `${scheme}: no sideways scroll`).toBeLessThanOrEqual(320);
    }
  });
}

test('the Introduction page links to the self-paced learning page, which shows its photo and credit from this site', async ({ page }) => {
  await page.goto('/introduction.html');
  await page.getByRole('link', { name: 'Self-paced learning' }).click();
  await expect(page).toHaveURL(/\/self-paced-learning\.html$/);
  await expect(page.getByRole('heading', { level: 1 })).toHaveText('Why self-paced learning is important');
  const photo = page.getByRole('img', { name: 'Philip Duffy' });
  await expect(photo).toHaveAttribute('src', 'images/philip-duffy.png');
  expect(await photo.evaluate((image: HTMLImageElement) => image.naturalWidth)).toBe(142);
  await expect(page.getByText('Photo: Nephrolithiasis, CC BY-SA 4.0, via Wikimedia Commons')).toBeVisible();
});

for (const bookPage of [...BOOK_PAGES, ...ALEVEL_PAGES, ...FURTHER_PAGES, ...STATS_PAGES, ...MECH_PAGES, ...FSTATS_PAGES, ...FMECH_PAGES]) {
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
  for (const bookPage of [...BOOK_PAGES, ...ALEVEL_PAGES, ...FURTHER_PAGES, ...STATS_PAGES, ...MECH_PAGES, ...FSTATS_PAGES, ...FMECH_PAGES]) {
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
