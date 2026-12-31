import { readFileSync } from 'node:fs';
import { openOptions } from './support/ks1-options';
import { join } from 'node:path';
import { test, expect } from './support/fixtures';
import { violations } from './support/axe-violations';

// The KS1 page for teachers (/courses/ks1/teachers.html, source src/pages/courses/ks1/teachers.html; owner's request,
// 30 Dec 2026). Every statement in it has to be true of the course as built, so what can be checked is checked here.

const PAGE = '/courses/ks1/teachers.html';
const ROOT = join(__dirname, '..');

test(`${PAGE}: indexable, in the sitemap, and linked once from the hub and once from the Teachers page`, async ({ page }) => {
  expect(readFileSync(join(ROOT, 'public/sitemap.xml'), 'utf8')).toContain('<loc>https://mathscourses.uk/courses/ks1/teachers</loc>');
  await page.goto('/teachers.html');
  await expect(page.locator('a[href="courses/ks1/teachers"]')).toHaveCount(1);
  await page.goto('/courses/ks1/');
  const link = page.locator('main a[href="teachers"]');
  await expect(link).toHaveCount(1);
  await link.click();
  await expect(page).toHaveURL(/\/courses\/ks1\/teachers(\.html)?$/);
  await expect(page.locator('h1')).toHaveText('Using the missions in a classroom');
  await expect(page.locator('meta[name="robots"]')).toHaveCount(0);
  await expect(page).toHaveTitle('For teachers | KS1 Maths Missions | Maths Courses');
});

test(`${PAGE}: axe clean at 320px, light and dark, with no sideways scroll of the page`, async ({ page }) => {
  for (const scheme of ['light', 'dark'] as const) {
    await page.emulateMedia({ colorScheme: scheme });
    await page.setViewportSize({ width: 320, height: 640 });
    await page.goto(PAGE);
    expect(await violations(page), scheme).toEqual([]);
    expect(await page.evaluate(() => document.documentElement.scrollWidth), `${scheme}: no sideways scroll`).toBeLessThanOrEqual(320);
  }
});

test(`${PAGE}: plain words, no stray markup or mission codes, no feedback box, and every link stays on this site`, async ({ page }) => {
  const outside: string[] = [];
  page.on('request', (request) => { if (!/^(data:|https?:\/\/(localhost|127\.0\.0\.1))/.test(request.url())) outside.push(request.url()); });
  await page.goto(PAGE);
  await page.waitForLoadState('networkidle');
  expect(outside).toEqual([]);
  const text = await page.locator('main').innerText();
  expect(text.match(/\b(just|simply|easy|obviously)\b/gi), 'banned words').toBeNull();
  expect(text, 'stray entity, token or mission code').not.toMatch(/(ldquo|rdquo|rsquo|&[a-z]+;|{[a-z0-9-]+}|\by[12]-[a-z])/);
  expect(text, 'no em dash').not.toContain('\u2014');
  await expect(page.locator('[data-storage-key]')).toHaveCount(0);
  for (const href of await page.locator('main a').evaluateAll((links) => links.map((a) => a.getAttribute('href') ?? ''))) expect(href).not.toMatch(/^(https?:)?\/\//);
});

test(`${PAGE}: the tables list every mission on the hub once, and nothing comes before a mission it builds on`, async ({ page }) => {
  await page.goto('/courses/ks1/');
  const onHub = await page.locator('[data-mission]').evaluateAll((cards) => cards.map((card) => (card as HTMLElement).dataset.mission ?? ''));
  await page.goto(PAGE);
  const rows = await page.locator('tr[data-mission]').evaluateAll((all) => all.map((row) => ({
    id: (row as HTMLElement).dataset.mission ?? '',
    covers: row.querySelectorAll('td')[1].textContent?.trim() ?? '',
    needs: [...row.querySelectorAll('td')[2].querySelectorAll('a')].map((a) => (a.getAttribute('href') ?? '').replace(/\.html$/, '')),
  })));
  expect(rows.map((row) => row.id).sort()).toEqual([...onHub].sort());
  const seen = new Set<string>();
  for (const row of rows) {
    expect(row.covers.length, `${row.id}: what it covers`).toBeGreaterThan(5);
    for (const need of row.needs) expect(seen.has(need), `${row.id} comes after ${need}`).toBe(true);
    seen.add(row.id);
  }
  const perYear = [1, 2].map((year) => onHub.filter((id) => id.startsWith(`y${year}-`)).length);
  await expect(page.locator('main')).toContainText(`There are ${onHub.length} missions, ${perYear[0]} for Year 1 and ${perYear[1]} for Year 2`);
});

test(`${PAGE}: what it says about printing and shared devices is what a mission does`, async ({ page }) => {
  await page.goto('/courses/ks1/y1-welcome.html');
  await openOptions(page);
  for (const name of ['Print worksheet (questions only)', 'Print with answers', 'Show the whole page', 'Play: on', 'Calm: off']) await expect(page.getByRole('button', { name, exact: true })).toHaveCount(1);
  for (let step = 0; step < 4; step += 1) await page.getByRole('button', { name: 'Next', exact: true }).click();
  const question = page.locator('.ks1-step:not([hidden]) .q:not([hidden])');
  await question.locator('.ks1-key', { hasText: /^8$/ }).click();
  await question.getByRole('button', { name: 'Check' }).click();
  await expect(page.locator('.q.q-correct')).toHaveCount(1);
  // Reloaded: the same step, a fresh question, and a line that still counts what was finished.
  await page.reload();
  await expect(page.locator('.ks1-step:not([hidden]) h2')).toHaveText('Try it');
  await expect(page.locator('.q.q-correct')).toHaveCount(0);
  await expect(page.locator('[data-topic-progress]')).toContainText('You have finished 1 of');
  // "Print with answers" shows a solution under every question, one answered with a tool or "Is it true?" too.
  // The print buttons are always on the first screen (they stand aside while Back and Next are in view).
  for (let step = 0; step < 4; step += 1) await page.getByRole('button', { name: 'Back', exact: true }).click();
  await page.evaluate(() => { window.scrollTo(0, 0); window.print = () => undefined; });
  await page.getByRole('button', { name: 'Print with answers' }).click();
  await page.emulateMedia({ media: 'print' });
  await page.evaluate(() => window.dispatchEvent(new Event('beforeprint')));
  const typed = page.locator('main .q');
  for (let index = 0; index < await typed.count(); index += 1) await expect(typed.nth(index).locator('.solution')).toBeVisible();
  const other = page.locator('main .ks1-q');
  for (let index = 0; index < await other.count(); index += 1) await expect(other.nth(index).locator('.solution')).toBeVisible();
  await expect(page.locator('main .ks1-step h2:visible').first()).not.toHaveText('Try it');
});

test(`${PAGE}: the worksheet prints the "Try it" questions and nothing else, and a tool question has no "Show me the answer"`, async ({ page }) => {
  await page.goto('/courses/ks1/y1-bonds-10.html');
  await page.evaluate(() => { window.print = () => undefined; });
  await page.getByRole('button', { name: 'Print worksheet (questions only)' }).click();
  await page.emulateMedia({ media: 'print' });
  await page.evaluate(() => window.dispatchEvent(new Event('beforeprint')));
  await expect(page.locator('main .ks1-step h2:visible')).toHaveText(['Try it']);
  await expect(page.locator('main .solution:visible')).toHaveCount(0);
  await page.emulateMedia({ media: 'screen' });
  await page.reload();
  await openOptions(page);
  await page.getByRole('button', { name: 'Show the whole page' }).click();
  const tool = page.locator('[data-ks1-answer="property"]');
  for (let clue = 0; clue < 6; clue += 1) { const more = tool.getByRole('button', { name: /clue/i }); if (await more.count() && await more.isEnabled()) await more.click(); }
  await expect(tool.locator('.ladder li').first()).toBeVisible();
  await expect(tool.getByRole('button', { name: 'Show me the answer' })).toHaveCount(0);
});
