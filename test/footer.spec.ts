import { test, expect } from './support/fixtures';
import { ALL_PAGES } from './support/pages';

const ALL_PATHS = [...ALL_PAGES.map((p) => p.path), '/404.html'];

for (const path of ALL_PATHS) {
  test(`${path} has no build number or DBS claim in the footer`, async ({ page }) => {
    await page.goto(path);

    await expect(page.locator('footer')).toBeVisible();
    await expect(page.locator('footer .build-number')).toHaveCount(0);
    await expect(page.locator('footer')).not.toContainText(/build \d{4}\./i);
    await expect(page.locator('footer')).not.toContainText(/DBS/i);
  });
}

// Owner's request (9 Dec 2026): the YouTube channel in the footer, with the YouTube logo. The logo is drawn inline,
// so nothing is fetched from YouTube; the share-tracking "?si=" part of the link is left off.
test('the footer links to the YouTube channel with an inline YouTube logo', async ({ page }) => {
  const thirdParty: string[] = [];
  page.on('request', (r) => { if (!r.url().startsWith('http://localhost') && !r.url().startsWith('http://127.0.0.1')) thirdParty.push(r.url()); });
  await page.goto('/');
  const link = page.locator('footer').getByRole('link', { name: /YouTube/ });
  await expect(link).toHaveAttribute('href', 'https://www.youtube.com/@mathscoursesuk');
  await expect(link).toHaveAttribute('rel', /noopener/);
  await expect(link.locator('svg')).toHaveCount(1);
  await expect(link.locator('svg')).toHaveAttribute('aria-hidden', 'true');
  const box = await link.boundingBox();
  expect(box?.height ?? 0).toBeGreaterThanOrEqual(24);
  expect(thirdParty).toEqual([]);
});

// Owner's wording (9 Dec 2026): the footer names A level as well; and KS1 (30 Dec 2026).
test('the footer says the courses run from KS1 to A level', async ({ page }) => {
  await page.goto('/');
  await expect(page.locator('footer')).toContainText('Free online maths courses for KS1, KS2, KS3, GCSE and A level, with a page for teachers on every course.');
});

// Owner's decision (24 Dec 2026): a way to the contact page from every footer.
test('the footer\u2019s Contact us link opens the contact page', async ({ page }) => {
  await page.goto('/courses/');
  await page.locator('footer').getByRole('link', { name: 'Contact us' }).click();
  await expect(page.getByRole('heading', { level: 1 })).toHaveText(/Contact us/i);
});
