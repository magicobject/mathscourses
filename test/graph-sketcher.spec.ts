// The graph sketcher (docs/graph-sketcher.md): an app from its own repo, where it is fully tested. These tests check
// what belongs to this site: the one link to it, and that it runs here under this site's own security policy.
import { readFileSync } from 'node:fs';
import { join } from 'node:path';
import type { Page } from '@playwright/test';
import { test, expect } from './support/fixtures';
import { ALL_PAGES } from './support/pages';
import { violations } from './support/axe-violations';

const APP = '/graph-sketcher/';
const TO_APP = 'a[href*="graph-sketcher"]';
const sitePolicy = /Content-Security-Policy: (.+)/.exec(readFileSync(join(__dirname, '../public/_headers'), 'utf8'))?.[1] ?? '';

/** Opens the app under the site's security policy, which the test server does not send, and notes anything that goes wrong. */
async function openApp(page: Page, hash = ''): Promise<string[]> {
  const trouble: string[] = [];
  page.on('pageerror', (error) => trouble.push(error.message));
  page.on('console', (message) => { if (message.type() === 'error') trouble.push(message.text()); });
  page.on('request', (request) => { if (!/^https?:\/\/(localhost|127\.0\.0\.1)[:/]/.test(request.url())) trouble.push(`asked for ${request.url()}`); });
  await page.route((url) => url.pathname === APP, async (route) => {
    const response = await route.fetch();
    await route.fulfill({ response, headers: { ...response.headers(), 'content-security-policy': sitePolicy } });
  });
  await page.goto(APP + hash);
  return trouble;
}

test('/graph-sketcher/ is linked once, from the Courses page, and opens in a tab of its own that is used again', { tag: '@site-links' }, async ({ page, context }) => {
  for (const { path } of ALL_PAGES.filter((candidate) => candidate.path !== '/courses/')) {
    await page.goto(path);
    await expect(page.locator(TO_APP), `${path} links to the graph sketcher`).toHaveCount(0);
  }
  await page.goto('/courses/');
  await expect(page.locator(TO_APP)).toHaveCount(1);
  const opening = context.waitForEvent('page');
  await page.getByRole('link', { name: 'Open the graph sketcher (new tab)' }).click();
  const app = await opening;
  await expect(app).toHaveURL(/\/graph-sketcher\//);
  await expect(app).toHaveTitle(/Graph sketcher/);
  await page.getByRole('link', { name: 'Open the graph sketcher (new tab)' }).click();
  await expect(app).toHaveURL(/\/graph-sketcher\//);
  expect(context.pages()).toHaveLength(2);
});

test('/graph-sketcher/ draws what is typed under the security policy of this site, and asks no other site for anything', async ({ page }) => {
  expect(sitePolicy).toContain("default-src 'self'");
  const trouble = await openApp(page);
  const box = page.getByRole('textbox', { name: 'Equation', exact: true });
  await box.fill('y = x^2 + c');
  await box.press('Enter');
  await expect(page.getByRole('slider', { name: 'c', exact: true })).toBeVisible();
  await expect(page).toHaveURL(/#.*x\^2/);
  expect(trouble).toEqual([]);
});

test('/graph-sketcher/ opens with the graph that its address names', async ({ page }) => {
  const trouble = await openApp(page, '#line=y=x^2-4x+3');
  await expect(page.getByRole('textbox', { name: 'Equation', exact: true })).toHaveValue(/x\^2\s*-\s*4x\s*\+\s*3/);
  // in the table of key points, which is closed until it is asked for
  await expect(page.locator('td', { hasText: 'Root (3, 0)' })).toBeAttached();
  expect(trouble).toEqual([]);
});

test('/graph-sketcher/ keeps nothing on the device', async ({ page, context }) => {
  await openApp(page, '#line=y=sin x');
  await expect(page.locator('h1')).toBeVisible();
  expect(await page.evaluate(() => [localStorage.length, sessionStorage.length])).toEqual([0, 0]);
  expect(await context.cookies()).toEqual([]);
});

for (const width of [320, 1280]) {
  test(`/graph-sketcher/ has no axe violations and does not scroll sideways at ${width}px`, async ({ page }) => {
    await page.setViewportSize({ width, height: 720 });
    await openApp(page, '#line=y=x^2-4x+3');
    await expect(page.locator('h1')).toBeVisible();
    expect(await page.evaluate(() => document.documentElement.scrollWidth)).toBeLessThanOrEqual(width);
    expect(await violations(page)).toEqual([]);
  });
}
