import { test, expect } from './support/fixtures';
import { ALL_PAGES, SELF_PACED_PAGE } from './support/pages';
import { violations } from './support/axe-violations';

// The main site's pages (everything outside the course books), each checked as it loads. They are in their own file so
// that a change to one simple page can run these checks without the course books' (scripts/test-scope.mjs, the "site"
// scope). The books are in test/accessibility.spec.ts.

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
  await expect(page).toHaveURL(/\/self-paced-learning(\.html)?$/);
  await expect(page.getByRole('heading', { level: 1 })).toHaveText('Why self-paced learning is important');
  const photo = page.getByRole('img', { name: 'Philip Duffy' });
  await expect(photo).toHaveAttribute('src', 'images/philip-duffy.png');
  expect(await photo.evaluate((image: HTMLImageElement) => image.naturalWidth)).toBe(142);
  await expect(page.getByText('Photo: Nephrolithiasis, CC BY-SA 4.0, via Wikimedia Commons')).toBeVisible();
});
