import { test, expect } from './support/fixtures';

// The privacy page's role address is joined up by public/js/main.js on the domain the page is served from, so it is a
// working link in a browser while the page source never holds the whole address.
test('the privacy page shows privacy@ as a working email link on its own domain', async ({ page }) => {
  await page.goto('/privacy.html');
  const link = page.locator('a.js-email[data-user="privacy"]');
  await expect(link).toHaveText('privacy@localhost');
  await expect(link).toHaveAttribute('href', 'mailto:privacy@localhost');
});

test('security.txt is served from /.well-known/', async ({ request }) => {
  const response = await request.get('/.well-known/security.txt');
  expect(response.status()).toBe(200);
  expect(await response.text()).toContain('Contact: mailto:security@mathscourses.uk');
});
