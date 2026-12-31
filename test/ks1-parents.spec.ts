import { DONE_KEY, STARS_KEY } from '../public/js/ks1-done.mjs';
import { readFileSync } from 'node:fs';
import { openOptions } from './support/ks1-options';
import { join } from 'node:path';
import { test, expect } from './support/fixtures';
import { violations } from './support/axe-violations';
import { STAGE_KEY, PLAIN_KEY } from '../public/js/ks1-stage.mjs';
import { CALM_KEY } from '../public/js/ks1-motion.mjs';
import { SOUND_KEY } from '../public/js/ks1-sounds.mjs';

// The KS1 guide for parents and carers (/courses/ks1/parents.html, source src/pages/courses/ks1/parents.html).
// Every statement in it has to be true of the course as built, so the facts that can be checked are checked here
// against the course itself: the storage keys, the number of missions, the buttons it names.

const GUIDE = '/courses/ks1/parents.html';
const ROOT = join(__dirname, '..');
// book.mjs makes these two from the book id (`mc-${BOOK_ID}-v1`, `mc-${BOOK_ID}-read`), so they are not exported.
const BOOK_KEYS = ['mc-ks1-v1', 'mc-ks1-read'];

test(`${GUIDE}: one heading, indexable, in the sitemap, and linked once from the hub`, async ({ page }) => {
  expect(readFileSync(join(ROOT, 'public/sitemap.xml'), 'utf8')).toContain('<loc>https://mathscourses.uk/courses/ks1/parents</loc>');
  await page.goto('/courses/ks1/');
  const link = page.locator('main a[href="parents"], main a[href="parents.html"]');
  await expect(link).toHaveCount(1);
  await link.click();
  await expect(page).toHaveURL(/\/courses\/ks1\/parents(\.html)?$/);
  await expect(page.locator('h1')).toHaveCount(1);
  await expect(page.locator('h1')).toHaveText('A guide for parents and carers');
  await expect(page.locator('meta[name="robots"]')).toHaveCount(0);
  await expect(page).toHaveTitle('For parents and carers | KS1 Maths Missions | Maths Courses');
});

test(`${GUIDE}: axe clean at 320px, light and dark, with no sideways scroll`, async ({ page }) => {
  for (const scheme of ['light', 'dark'] as const) {
    await page.emulateMedia({ colorScheme: scheme });
    await page.setViewportSize({ width: 320, height: 640 });
    await page.goto(GUIDE);
    expect(await violations(page), scheme).toEqual([]);
    expect(await page.evaluate(() => document.documentElement.scrollWidth), `${scheme}: no sideways scroll`).toBeLessThanOrEqual(320);
  }
});

test(`${GUIDE}: makes no request to another site`, async ({ page }) => {
  const outside: string[] = [];
  page.on('request', (request) => { if (/^https?:/.test(request.url()) && new URL(request.url()).hostname !== new URL(page.url() || 'http://localhost').hostname && !/localhost|127\.0\.0\.1/.test(request.url())) outside.push(request.url()); });
  await page.goto(GUIDE);
  await page.waitForLoadState('networkidle');
  expect(outside).toEqual([]);
});

test(`${GUIDE}: plain words, no stray markup, no feedback box, and every link stays on this site`, async ({ page }) => {
  await page.goto(GUIDE);
  const text = await page.locator('main').innerText();
  expect(text.match(/\b(just|simply|easy|obviously)\b/gi), 'banned words').toBeNull();
  expect(text, 'stray entity or token text').not.toMatch(/(ldquo|rdquo|rsquo|&[a-z]+;|{[a-z0-9-]+})/);
  expect(text, 'no em dash').not.toContain('\u2014');
  // The KS1 pages have no "Tell us about this page" box and no faces, and the guide says so: neither may appear on it.
  await expect(page.locator('[data-storage-key]')).toHaveCount(0);
  expect(text).not.toContain('Tell us about this page');
  const hrefs = await page.locator('main a').evaluateAll((links) => links.map((a) => a.getAttribute('href') ?? ''));
  for (const href of hrefs) expect(href, 'a link inside this site').not.toMatch(/^(https?:)?\/\//);
});

test(`${GUIDE}: the number of missions it gives is the number on the hub`, async ({ page }) => {
  await page.goto('/courses/ks1/');
  const all = await page.locator('[data-mission]').count();
  const perYear = [await page.locator('.ks1-y1 [data-mission]').count(), await page.locator('.ks1-y2 [data-mission]').count()];
  await page.goto(GUIDE);
  await expect(page.locator('main')).toContainText(`split into ${all} short missions`);
  await expect(page.locator('main')).toContainText(`${perYear[0]} for Year 1 and ${perYear[1]} for Year 2`);
});

test(`${GUIDE}: names every storage key the course uses, and the course writes no other`, async ({ page }) => {
  // Use a mission as a child would, and every control that keeps a choice, then read what the browser now holds.
  await page.goto('/courses/ks1/y1-welcome.html');
  await openOptions(page);
  await page.getByRole('button', { name: /^Calm:/ }).click();
  await openOptions(page);
  await page.getByRole('button', { name: /^Play:/ }).click();
  await openOptions(page);
  await page.locator('summary', { hasText: 'Reading options' }).click();
  await page.getByRole('button', { name: 'A+, bigger text' }).click();
  for (let step = 0; step < 4; step += 1) await page.getByRole('button', { name: 'Next', exact: true }).click();
  const question = page.locator('.ks1-step:not([hidden]) .q:not([hidden])');
  await question.locator('.ks1-key', { hasText: /^8$/ }).click();
  await question.getByRole('button', { name: 'Check' }).click();
  await expect(page.locator('.q.q-correct')).toHaveCount(1);
  await openOptions(page);
  await page.getByRole('button', { name: 'Show the whole page' }).click();
  const written = await page.evaluate(() => Object.keys(window.localStorage).sort());
  const known = [STAGE_KEY, STARS_KEY, PLAIN_KEY, CALM_KEY, SOUND_KEY, ...BOOK_KEYS].sort();
  // The finished-missions key is written when a mission is finished (test/ks1-done.spec.ts), which this visit does not do.
  expect(written, 'the keys a mission writes').toEqual(known);

  await page.goto(GUIDE);
  const named = await page.locator('main code').allInnerTexts();
  expect([...named].sort(), 'the keys the guide names').toEqual([...known, DONE_KEY].sort());
});

test(`${GUIDE}: the buttons and messages it names are the ones a mission shows`, async ({ page }) => {
  await page.goto(GUIDE);
  const guide = await page.locator('main').innerText();
  await page.goto('/courses/ks1/y1-welcome.html');
  await openOptions(page);
  for (const name of ['Calm: off', 'Play: on', 'Show the whole page', 'Back', 'Next', 'Print worksheet (questions only)', 'Print with answers']) {
    expect(guide, name).toContain(name.replace(/: (off|on)$/, ''));
    await expect(page.getByRole('button', { name, exact: true })).toHaveCount(1);
  }
  await openOptions(page);
  await expect(page.locator('summary', { hasText: 'Reading options' })).toHaveCount(1);
  expect(guide).toContain('Reading options');
  for (let step = 0; step < 4; step += 1) await page.getByRole('button', { name: 'Next', exact: true }).click();
  const question = page.locator('.ks1-step:not([hidden]) .q:not([hidden])');
  await expect(question.getByRole('button', { name: 'Give me a clue' })).toBeVisible();
  // Two wrong answers with no clue open: the first clue opens by itself.
  await question.locator('.ks1-key', { hasText: /^7$/ }).click();
  await question.getByRole('button', { name: 'Check' }).click();
  await expect(question.locator('.q-feedback')).toHaveText('Count again. Point to each apple once.');
  expect(guide).toContain('Count again. Point to each apple once.');
  await question.locator('.ks1-key', { hasText: /^2$/ }).click();
  await question.getByRole('button', { name: 'Check' }).click();
  await expect(question.locator('.q-help .rungs li')).toHaveCount(1);
  await question.getByRole('button', { name: 'Another clue' }).click();
  await question.getByRole('button', { name: 'Another clue' }).click();
  await expect(question.locator('.q-help .rungs li').last()).toHaveText('Need more help? Ask a friend.');
  await expect(question.getByRole('button', { name: 'Show me the answer' })).toBeVisible();
  for (const words of ['Give me a clue', 'Need more help? Ask a friend.', 'Show me the answer', 'Have another go.', 'Here is why.']) expect(guide, words).toContain(words);
});
