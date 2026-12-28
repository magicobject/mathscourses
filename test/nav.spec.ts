import { test, expect } from './support/fixtures';
import type { Page } from '@playwright/test';
import { PAGES } from './support/pages';
import { servedPath } from '../scripts/served-path.mjs';

async function activeNavLabel(page: Page): Promise<string> {
  const active = page.locator('nav.mainnav a[aria-current="page"]');
  await expect(active).toHaveCount(1);
  // "Parents & Carers" uses a non-breaking space so a phone-width flex menu does not drop it (nav-more in src/pages.config.mjs).
  return (await active.textContent())?.replace(/\u00a0/g, ' ').trim() ?? '';
}

test('landing on the site shows the homepage with Home highlighted in the nav', async ({ page }) => {
  await page.goto('/');

  await expect(page).toHaveTitle(/Maths Courses/);
  await expect(page.locator('h1')).toBeVisible();
  await expect(page.locator('nav.mainnav')).toBeVisible();
  expect(await activeNavLabel(page)).toBe('Home');

  // Every nav item should be present, in order, each pointing at a real page.
  const links = page.locator('nav.mainnav a');
  await expect(links).toHaveText(PAGES.map((p) => p.navLabel));
  for (const sitePage of PAGES) {
    await expect(
      page.locator('nav.mainnav').getByRole('link', { name: sitePage.navLabel, exact: true }),
    ).toHaveAttribute('href', servedPath(sitePage.path.slice(1)) || './');
  }
});

for (const target of PAGES) {
  test(`clicking "${target.navLabel}" in the nav opens ${target.path} and highlights only that item`, async ({
    page,
  }) => {
    await page.goto('/');

    await page.locator('nav.mainnav').getByRole('link', { name: target.navLabel, exact: true }).click();

    await expect(page).toHaveURL(new RegExp(`${servedPath(target.path)}$`));
    await expect(page).toHaveTitle(new RegExp(target.titleContains));
    await expect(page.locator('h1')).toHaveText(target.heading);
    expect(await activeNavLabel(page)).toBe(target.navLabel);
  });
}

test('the nav highlight moves correctly when navigating between several pages in sequence', async ({ page }) => {
  await page.goto('/');
  expect(await activeNavLabel(page)).toBe('Home');

  await page.locator('nav.mainnav').getByRole('link', { name: 'Courses', exact: true }).click();
  expect(await activeNavLabel(page)).toBe('Courses');

  await page.locator('nav.mainnav').getByRole('link', { name: 'Teachers', exact: true }).click();
  expect(await activeNavLabel(page)).toBe('Teachers');

  await page.locator('nav.mainnav').getByRole('link', { name: 'Home', exact: true }).click();
  expect(await activeNavLabel(page)).toBe('Home');
  await expect(page).toHaveURL(/\/(index\.html)?$/);
});

test('the brand logo links back to the homepage from every page', async ({ page }) => {
  for (const sitePage of PAGES.filter((p) => p.path !== '/index.html')) {
    await page.goto(sitePage.path);
    await page.locator('a.brand').click();
    await expect(page).toHaveURL(/\/(index\.html)?$/);
    expect(await activeNavLabel(page)).toBe('Home');
  }
});
