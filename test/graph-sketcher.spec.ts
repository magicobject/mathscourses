// The graph sketcher (docs/graph-sketcher.md): an app from its own repo, where it is fully tested. These tests check
// what belongs to this site: the one link to it, and that it runs here under this site's own security policy.
import { readdirSync, readFileSync } from 'node:fs';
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

test('/graph-sketcher/ is linked once, from the Courses page, and opens in a new tab each time, so a graph already drawn is kept', { tag: '@site-links' }, async ({ page, context }) => {
  for (const { path } of ALL_PAGES.filter((candidate) => candidate.path !== '/courses/')) {
    const html = await (await page.request.get(path)).text();
    expect(html, `${path} links to the graph sketcher`).not.toMatch(/href="[^"]*graph-sketcher/);
  }
  await page.goto('/courses/');
  await expect(page.locator(TO_APP)).toHaveCount(1);
  const link = page.getByRole('link', { name: 'Open the graph sketcher (new tab)' });
  const opening = context.waitForEvent('page');
  await link.click();
  const app = await opening;
  await expect(app).toHaveURL(/\/graph-sketcher\//);
  await expect(app).toHaveTitle(/Graph sketcher/);
  await app.getByRole('textbox', { name: 'Equation', exact: true }).fill('y = 7x - 3');
  await expect(app).toHaveURL(/7x/);
  const openingAgain = context.waitForEvent('page');
  await link.click();
  await expect((await openingAgain).locator('h1')).toBeVisible();
  expect(context.pages()).toHaveLength(3);
  await expect(app).toHaveURL(/7x/);
  await expect(app.getByRole('textbox', { name: 'Equation', exact: true })).toHaveValue('y = 7x - 3');
  // and the way back, for anyone who came from a shared link
  await app.getByRole('button', { name: 'Menu', exact: true }).click();
  await expect(app.getByRole('link', { name: 'Free maths courses (new tab)' })).toHaveAttribute('href', 'https://mathscourses.uk/courses/');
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

test('/graph-sketcher/ sends nothing that is typed, and keeps it only in the address, as the Courses and privacy pages say', async ({ page, context }) => {
  const sent: string[] = [];
  page.on('request', (request) => sent.push(`${request.method()} ${new URL(request.url()).pathname}${new URL(request.url()).search}`));
  await openApp(page);
  await page.getByRole('textbox', { name: 'Equation', exact: true }).fill('y = 31415x');
  await expect(page).toHaveURL(/#.*31415/);
  await page.reload();
  await expect(page.locator('h1')).toBeVisible();
  expect(sent.length).toBeGreaterThan(2);
  const ownFiles = readdirSync(join(__dirname, '../vendor/graph-sketcher'), { recursive: true }).map((file) => `GET ${APP}${String(file).replaceAll('\\', '/')}`);
  for (const request of sent) expect([`GET ${APP}`, ...ownFiles]).toContain(request);
  expect(await page.evaluate(() => [localStorage.length, sessionStorage.length])).toEqual([0, 0]);
  expect(await context.cookies()).toEqual([]);
  await page.goto('/courses/');
  await expect(page.locator('.card', { hasText: 'Graph sketcher' })).toContainText('Nothing you type is sent to us. Your graph is kept in the page’s address, so your browser’s history may remember it.');
  await page.goto('/privacy.html');
  await expect(page.locator('body')).toContainText('What you type in the graph sketcher is kept in that page’s address');
  await expect(page.locator('body')).toContainText('To remove that, clear your browser’s history too.');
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
