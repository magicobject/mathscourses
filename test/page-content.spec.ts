import { test, expect } from './support/fixtures';
import { ALL_PAGES, PAGES } from './support/pages';
import { servedPath } from '../scripts/served-path.mjs';

// Regression guard: each page's file once served the wrong page's content
// entirely (e.g. lessons.html rendered the Contact form, contact.html
// rendered the 404 page). These specs check every page directly, by its
// own URL, so a future mix-up fails immediately.
for (const page of PAGES) {
  test(`${page.path} shows its own title, heading and active nav item`, async ({ page: browserPage }) => {
    await browserPage.goto(page.path);

    await expect(browserPage).toHaveTitle(new RegExp(page.titleContains));
    await expect(browserPage.locator('h1')).toHaveText(page.heading);

    const active = browserPage.locator('nav.mainnav a[aria-current="page"]');
    await expect(active).toHaveCount(1);
    await expect(active).toHaveText(page.navLabel);
  });
}

// The home page's hero lists every course, so a visitor can reach each course hub from the first screen.
test('the home page hero links to each of the four course hubs, and links Further Pure', async ({ page }) => {
  await page.goto('/');
  const hero = page.locator('section.hero');
  await expect(hero.locator('a[href="courses/ks2/"]')).toHaveText('KS2 Maths Missions, Years 3 to 6');
  await expect(hero.locator('a[href="courses/ks3/"]')).toHaveText('KS3 Maths, Years 7 to 9');
  await expect(hero.locator('a[href="courses/gcse/"]')).toHaveText('GCSE Maths Course');
  await expect(hero.locator('a[href="courses/a-level/"]')).toHaveText('A-level Pure Maths, Years 1 and 2');
  await expect(hero.locator('a[href="courses/further-pure/"]')).toHaveText('Further Pure Maths');
  await expect(hero).not.toContainText(/in progress/i);
});

// There is no /updates page and no build number any more (they caused constant merge conflicts).
// The ?v= on css and js links is a random token made at build time, never a committed version number.
test('there is no /updates page, and css and js links carry a build-time token', async ({ page }) => {
  const response = await page.goto('/updates.html');
  expect(response?.status()).toBe(404);
  await page.goto('/');
  await expect(page.locator('link[rel="stylesheet"][href^="css/style.css?v="]')).toHaveAttribute('href', /\?v=[0-9a-f]{8}$/);
  await expect(page.locator('script[src^="js/main.js?v="]')).toHaveAttribute('src', /\?v=[0-9a-f]{8}$/);
});

test('every page links to a unique canonical URL matching its own filename', async ({ page }) => {
  for (const sitePage of ALL_PAGES) {
    await page.goto(sitePage.path);
    const canonical = page.locator('link[rel="canonical"]');
    await expect(canonical).toHaveAttribute('href', `https://mathscourses.uk${servedPath(sitePage.path)}`);
  }
});
