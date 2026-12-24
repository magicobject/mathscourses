import { readdirSync, readFileSync } from 'node:fs';
import { join } from 'node:path';
import AxeBuilder from '@axe-core/playwright';
import { test, expect } from './support/fixtures';

// The lesson starters (docs/starters.md): today's starter, a chosen number, previous and next (wrapping round), arrow
// keys, a random starter, the filters, presenting, accessibility and no request to any other host.
const TAGS = ['wcag2a', 'wcag2aa', 'wcag21a', 'wcag21aa'];
// Every starter page the build wrote (365 for the calendar, plus any extras).
const COUNT = readdirSync(join(__dirname, '..', 'public', 'starters')).filter((name) => /^\d+\.html$/.test(name)).length;

async function axeViolations(page: import('@playwright/test').Page) {
  const results = await new AxeBuilder({ page }).withTags(TAGS).analyze();
  return results.violations.map((v) => `${v.id}: ${v.help} ${v.nodes[0]?.target.join(' ')}`);
}

test('the Teachers page links to the starters', async ({ page }) => {
  await page.goto('/teachers.html');
  await page.getByRole('link', { name: /See the lesson starters/ }).click();
  await expect(page.getByRole('heading', { level: 1 })).toHaveText('Maths lesson starters');
});

test('the front page shows today’s starter and every starter', async ({ page }) => {
  await page.clock.setFixedTime(new Date(2026, 1, 3, 9, 0)); // 3 February: day 34
  await page.goto('/starters/');
  const today = page.locator('.st-today-box');
  await expect(today).toBeVisible();
  await expect(today.getByRole('link')).toHaveAttribute('href', '34.html');
  await expect(page.locator('.st-card')).toHaveCount(COUNT);
  await expect(page.locator('.st-today').first()).toHaveAttribute('href', '34.html');
});

test('a number in the address or the number box goes to that starter; a bad one stays on the front page', async ({ page }) => {
  await page.goto('/starters/?n=42');
  await expect(page).toHaveURL(/\/starters\/42\.html$/);
  await expect(page.locator('.eyebrow')).toHaveText(`Starter 42 of ${COUNT}`);
  await page.getByLabel('Starter number').fill('100');
  await page.getByRole('button', { name: 'Go' }).click();
  await expect(page).toHaveURL(/\/starters\/100\.html$/);
  await page.goto('/starters/?n=9999');
  await expect(page.getByRole('heading', { level: 1 })).toHaveText('Maths lesson starters');
});

test('previous and next wrap round, and the arrow keys follow them', async ({ page }) => {
  await page.goto('/starters/1.html');
  await expect(page.getByRole('link', { name: /Previous/ })).toHaveAttribute('href', `${COUNT}.html`);
  await page.keyboard.press('ArrowRight');
  await expect(page).toHaveURL(/\/starters\/2\.html$/);
  await page.keyboard.press('ArrowLeft');
  await expect(page).toHaveURL(/\/starters\/1\.html$/);
  await page.goto(`/starters/${COUNT}.html`);
  await expect(page.getByRole('link', { name: /Next/ })).toHaveAttribute('href', '1.html');
  // Typing in the number box does not move the page.
  await page.getByLabel('Starter number').press('ArrowLeft');
  await expect(page).toHaveURL(new RegExp(`/starters/${COUNT}\\.html$`));
});

test('the search box finds starters by any word in the title, hook or story, with other filters', async ({ page }) => {
  await page.goto('/starters/');
  const search = page.getByRole('searchbox', { name: 'Search' });
  await search.fill('football');
  const shown = page.locator('.st-card:visible');
  expect(await shown.count()).toBeGreaterThanOrEqual(6);
  await expect(page.locator('.st-card:visible', { hasText: 'Telstar' })).toHaveCount(1);
  await search.fill('nightingale rose');
  await expect(page.locator('.st-card:visible').first()).toContainText(/Nightingale/);
  await search.fill('poincare'); // no accent typed still finds Poincaré
  await expect(page.locator('.st-card:visible', { hasText: /Poincar/ }).first()).toBeVisible();
  await search.fill('zzzqqq');
  await expect(page.locator('.st-shown')).toHaveText('0 starters');
  await search.fill('');
  await expect(page.locator('.st-shown')).toHaveText(`${COUNT} starters`);
});

test('the random button goes to a different starter', async ({ page }) => {
  await page.goto('/starters/5.html');
  await page.getByRole('button', { name: 'Random starter' }).click();
  await expect(page).toHaveURL(/\/starters\/\d+\.html$/);
  expect(page.url()).not.toMatch(/\/5\.html$/);
});

test('the filters narrow the list by topic, theme and stage', async ({ page }) => {
  await page.goto('/starters/');
  await page.getByLabel('Maths topic').selectOption('statistics');
  const visible = page.locator('.st-card:visible');
  const statsCount = await visible.count();
  expect(statsCount).toBeGreaterThanOrEqual(10);
  expect(statsCount).toBeLessThan(COUNT);
  await expect(page.locator('.st-shown')).toHaveText(`${statsCount} starters`);
  for (const topics of await visible.evaluateAll((cards) => cards.map((card) => (card as HTMLElement).dataset.topics ?? ''))) {
    expect(topics.split(' ')).toContain('statistics');
  }
  await page.getByLabel('Theme').selectOption('science');
  await page.getByLabel('My class').selectOption('ks3');
  for (const card of await visible.evaluateAll((cards) => cards.map((c) => ({ ...(c as HTMLElement).dataset })))) {
    expect(card.theme).toBe('science');
    expect(card.level).toBe('ks3');
  }
});

test('every starter page has a button back to the list of all starters', async ({ page }) => {
  await page.goto('/starters/42.html');
  await page.getByRole('link', { name: 'All starters' }).click();
  await expect(page).toHaveURL(/\/starters\/(index\.html)?$/);
  await expect(page.getByRole('heading', { level: 1 })).toHaveText('Maths lesson starters');
});

test('the chosen class is remembered on this device and Next, Previous and the list keep to starters that suit it', async ({ page }) => {
  await page.goto('/starters/');
  const levels = await page.locator('main').getAttribute('data-levels') ?? '';
  expect(levels).toHaveLength(COUNT);
  await page.getByLabel('My class').selectOption('ks3');
  for (const level of await page.locator('.st-card:visible').evaluateAll((cards) => cards.map((c) => (c as HTMLElement).dataset.level))) expect(level).toBe('ks3');
  // A KS3 starter followed directly by a GCSE one: Next must jump over the GCSE run to the next KS3 starter.
  const before = levels.search(/kg/) + 1;
  expect(before).toBeGreaterThan(0);
  const gcseNumber = before + 1;
  let expectedNext = gcseNumber;
  while (levels[expectedNext - 1] !== 'k') expectedNext = (expectedNext % levels.length) + 1;
  await page.goto(`/starters/${before}.html`);
  await expect(page.getByLabel('My class')).toHaveValue('ks3');
  await expect(page.getByRole('link', { name: /Next/ })).toHaveAttribute('href', `${expectedNext}.html`);
  await page.getByLabel('My class').selectOption('');
  await expect(page.getByRole('link', { name: /Next/ })).toHaveAttribute('href', `${gcseNumber}.html`);
});

test('presenting hides the site’s header and footer and the teacher notes, and can be stopped', async ({ page }) => {
  await page.goto('/starters/1.html');
  const present = page.getByRole('button', { name: 'Present full screen' });
  await present.click();
  await expect(page.locator('header.site-header')).toBeHidden();
  await expect(page.locator('.st-teacher')).toBeHidden();
  await expect(page.locator('.st-story')).toBeVisible();
  await expect(page.locator('[data-page-feedback]')).toBeHidden();
  await page.getByRole('button', { name: 'Stop presenting' }).click();
  await expect(page.locator('header.site-header')).toBeVisible();
});

test('the arrow keys do nothing inside the feedback form, so a half-written note is kept', async ({ page }) => {
  await page.goto('/starters/5.html');
  await page.locator('.page-feedback summary').click();
  const liked = page.locator('#pf-liked');
  await liked.fill('A good story');
  await liked.press('ArrowRight');
  await page.locator('#pf-send').focus();
  await page.keyboard.press('ArrowRight');
  await page.locator('.pf-face').first().focus();
  await page.keyboard.press('ArrowLeft');
  await expect(page).toHaveURL(/\/starters\/5\.html$/);
  await expect(liked).toHaveValue('A good story');
});

// The dice-waltz box on the Mozart dice-game starter (public/js/dice-waltz.mjs).
const WALTZ_PAGE = '/starters/347.html';

test('the dice waltz rolls sixteen bars, plays and stops, and its link brings the same waltz back', async ({ page }) => {
  await page.goto(WALTZ_PAGE);
  const box = page.locator('[data-dice-waltz]');
  await expect(box.getByRole('heading', { name: 'Roll and play' })).toBeVisible();
  const play = box.getByRole('button', { name: 'Play the waltz' });
  await expect(play).toBeDisabled();
  await box.getByRole('button', { name: 'Roll the dice' }).click();
  await expect(box.locator('.dw-bars li')).toHaveCount(16);
  await expect(box.locator('.dw-status')).toContainText('Rolled sixteen times');
  await play.click();
  const stop = box.getByRole('button', { name: 'Stop' });
  await expect(stop).toHaveAttribute('aria-pressed', 'true');
  await expect(box.locator('.dw-bars li.dw-now')).toHaveCount(1);
  await stop.click();
  await expect(box.getByRole('button', { name: 'Play the waltz' })).toHaveAttribute('aria-pressed', 'false');
  const bars = await box.locator('.dw-bars li').allTextContents();
  const href = await box.locator('.dw-link').getAttribute('href');
  expect(href).toMatch(/^347\.html\?waltz=(\d{1,2},){15}\d{1,2}$/);
  await page.goto(`/starters/${href}`);
  await expect(page.locator('[data-dice-waltz] .dw-bars li')).toHaveText(bars);
});

test('a broken waltz in the address is ignored', async ({ page }) => {
  await page.goto(`${WALTZ_PAGE}?waltz=1,2,3`);
  await expect(page.locator('[data-dice-waltz] .dw-bars li')).toHaveCount(0);
  await expect(page.getByRole('button', { name: 'Play the waltz' })).toBeDisabled();
});

test('only the dice-waltz starter has the box', async ({ page }) => {
  await page.goto('/starters/1.html');
  await expect(page.locator('[data-dice-waltz]')).toHaveCount(0);
});

test('a starter diagram is a labelled image under the question, and a photo loads with its credit', async ({ page }) => {
  await page.goto('/starters/2.html');
  const diagram = page.locator('.st-task figure svg[role="img"]');
  await expect(diagram).toHaveCount(1);
  await expect(diagram).toHaveAccessibleName(/stick and the pyramid/);
  expect(await diagram.evaluate((svg) => getComputedStyle(svg.querySelector('text')!).fontSize)).not.toBe('14px');
  await page.goto('/starters/5.html');
  const photo = page.locator('.st-task figure img');
  await expect(photo).toHaveAttribute('alt', /.+/);
  await photo.scrollIntoViewIfNeeded();
  await expect.poll(() => photo.evaluate((img) => (img as HTMLImageElement).naturalWidth)).toBeGreaterThan(0);
  await expect(page.locator('.st-task figure figcaption')).toContainText('CC BY-SA');
});

test('"Push it!" is an extra after the task, with its answer folded away until it is opened', async ({ page }) => {
  await page.goto('/starters/197.html');
  const push = page.locator('.st-push');
  await expect(push.getByRole('heading', { level: 2 })).toHaveText('Push it!');
  await expect(push.locator('.st-push-badge')).toHaveText('Extra');
  await expect(push.locator('.st-answer p')).toBeHidden();
  await push.getByText('Show the answer').click();
  await expect(push.locator('.st-answer p')).toBeVisible();
});

for (const path of ['/starters/', '/starters/1.html', '/starters/2.html', '/starters/5.html', '/starters/7.html', '/starters/197.html', `/starters/${COUNT}.html`, `${WALTZ_PAGE}?waltz=7,7,7,7,7,7,7,7,7,7,7,7,7,7,7,7`]) {
  test(`${path} has no axe violations, light and dark, at 320px and with the answer and notes open`, async ({ page }) => {
    await page.setViewportSize({ width: 320, height: 700 });
    for (const scheme of ['light', 'dark'] as const) {
      await page.emulateMedia({ colorScheme: scheme });
      await page.goto(path);
      await page.evaluate(() => document.querySelectorAll('details').forEach((d) => { d.open = true; }));
      expect(await axeViolations(page), `${path} ${scheme}`).toEqual([]);
      expect(await page.evaluate(() => document.documentElement.scrollWidth), 'no sideways scroll').toBeLessThanOrEqual(320);
    }
  });
}

// Every starter with a diagram or photo: it fits a 320px phone without sideways scrolling and passes axe.
const FIGURE_PAGES = readdirSync(join(__dirname, '..', 'public', 'starters'))
  .filter((name) => /^\d+\.html$/.test(name) && readFileSync(join(__dirname, '..', 'public', 'starters', name), 'utf8').includes('st-figure'));
test('most starters have a diagram or photo', () => {
  expect(FIGURE_PAGES.length).toBeGreaterThan(50);
});
for (const name of FIGURE_PAGES) {
  test(`starter ${name} with a figure fits 320px and has no axe violations`, async ({ page }) => {
    await page.setViewportSize({ width: 320, height: 700 });
    await page.goto(`/starters/${name}`);
    expect(await page.evaluate(() => document.documentElement.scrollWidth), `${name}: no sideways scroll`).toBeLessThanOrEqual(320);
    expect(await axeViolations(page), name).toEqual([]);
  });
}

test('starter pages link only inside the site and ask no other host for anything', async ({ page, baseURL }) => {
  const ownHost = new URL(baseURL ?? 'http://localhost').host;
  const otherHosts: string[] = [];
  page.on('request', (request) => {
    const url = new URL(request.url());
    if (/^https?:$/.test(url.protocol) && url.host !== ownHost) otherHosts.push(url.host);
  });
  for (const path of ['/starters/', '/starters/1.html', '/starters/200.html', WALTZ_PAGE]) {
    await page.goto(path, { waitUntil: 'networkidle' });
    const outside = await page.locator('main a[href^="http"]').count();
    expect(outside, path).toBe(0);
  }
  expect(otherHosts).toEqual([]);
});
