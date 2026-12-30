// The KS2 book (public from the start, the owner 30 Nov 2026). Run on its own with `npx playwright test ks2`.
// The page list is derived from the mission folders, so a mission PR never edits this file (docs/ks2-plan.md section 7).
import AxeBuilder from '@axe-core/playwright';
import { servedHref } from '../scripts/clean-links.mjs';
import { existsSync, readdirSync, readFileSync } from 'node:fs';
import { join } from 'node:path';
import { test, expect } from './support/fixtures';
import { KS2_PRAISE } from '../public/js/book-praise.mjs';
import { openFresh } from './support/reload-fresh';
import { servedPath } from '../scripts/served-path.mjs';

const ROOT = join(__dirname, '..');
const MISSIONS = join(ROOT, 'src/book/ks2/missions');
const ALL = readdirSync(MISSIONS);
const LIVE = ALL.filter((id) => existsSync(join(MISSIONS, id, 'page.html')));
const YEARS = [3, 4, 5, 6];
const ADULT_PAGES = ['parents', 'teachers'].map((name) => `/courses/ks2/${name}.html`);
const KEY_PAGES = YEARS.map((year) => `/courses/ks2/key/y${year}.html`);
const PAGES = ['/courses/ks2/', '/courses/ks2/glossary.html', ...ADULT_PAGES, ...KEY_PAGES, ...LIVE.map((id) => `/courses/ks2/${id}.html`)];
const TAGS = ['wcag2a', 'wcag2aa', 'wcag21a', 'wcag21aa'];

const axe = async (page: import('@playwright/test').Page) =>
  (await new AxeBuilder({ page }).withTags(TAGS).analyze()).violations.map((v) => `${v.id}: ${v.help} ${v.nodes[0]?.target.join(' ')}`);

test('the KS2 hub is public: in the sitemap, linked from Courses, indexable', async ({ page }) => {
  expect(readFileSync(join(ROOT, 'public/sitemap.xml'), 'utf8')).toContain('<loc>https://mathscourses.uk/courses/ks2/</loc>');
  await page.goto('/courses/');
  await expect(page.locator('a[href="ks2/"]')).toHaveCount(1);
  await page.goto('/courses/ks2/');
  await expect(page.locator('meta[name="robots"]')).toHaveCount(0);
  await expect(page.locator('h1')).toHaveText(/Maths missions/);
});

test('the hub shows every mission, live or coming soon, under its year', async ({ page }) => {
  await page.goto('/courses/ks2/');
  await expect(page.locator('[data-mission]')).toHaveCount(ALL.length);
  await expect(page.locator('.ks2-card.planned .ks2-soon')).toHaveCount(ALL.length - LIVE.length);
  for (const y of [3, 4, 5, 6]) await expect(page.locator(`#year-${y}`)).toHaveText(`Year ${y}`);
});

for (const path of PAGES) {
  test(`${path}: no third-party requests and no axe violations, light, dark and at 320px`, async ({ page }) => {
    const foreign: string[] = [];
    page.on('request', (r) => { if (!r.url().startsWith('http://localhost') && !r.url().startsWith('data:')) foreign.push(r.url()); });
    await page.goto(path);
    await page.waitForLoadState('networkidle');
    expect(foreign).toEqual([]);
    expect(await axe(page)).toEqual([]);
    await page.emulateMedia({ colorScheme: 'dark' });
    expect(await axe(page)).toEqual([]);
    await page.setViewportSize({ width: 320, height: 800 });
    expect(await page.evaluate(() => document.documentElement.scrollWidth)).toBeLessThanOrEqual(320);
  });
}

test('the parents and teachers pages are public: in the sitemap, indexable, linked from the hub', async ({ page }) => {
  const sitemap = readFileSync(join(ROOT, 'public/sitemap.xml'), 'utf8');
  for (const path of ADULT_PAGES) {
    expect(sitemap, path).toContain(`<loc>https://mathscourses.uk${servedPath(path)}</loc>`);
    await page.goto('/courses/ks2/');
    await expect(page.locator(`a[href="${servedHref(`${path.split('/').pop()}`, () => true)}"]`).first()).toBeVisible();
    await page.goto(path);
    await expect(page.locator('meta[name="robots"]')).toHaveCount(0);
    await expect(page.locator('h1')).toBeVisible();
    const words = (await page.locator('main').innerText()).match(/(just|simply|easy|obviously)/gi);
    expect(words, 'banned words').toBeNull();
    expect(await page.locator('main').innerText(), 'stray entity or token text').not.toMatch(/(ldquo|rdquo|rsquo|&[a-z]+;|{[a-z-]+})/);
  }
});

test('the glossary page works without JavaScript: every word link in a mission lands on an entry', async ({ page }) => {
  await page.goto('/courses/ks2/glossary.html');
  await expect(page.locator('meta[name="robots"]')).toHaveCount(0);
  expect(await page.locator('.g-entry').count()).toBeGreaterThanOrEqual(100);
  await page.goto(`/courses/ks2/${LIVE[0]}.html`);
  const target = await page.locator('a.term').first().getAttribute('href');
  await page.goto(`/courses/ks2/${target}`);
  await expect(page.locator(`#${target!.split('#')[1]}`)).toBeVisible();
  expect(await axe(page)).toEqual([]);
});

test('the parents page names the real storage keys, and the teachers page links every year key', async ({ page }) => {
  await page.goto('/courses/ks2/parents.html');
  const text = await page.locator('main').innerText();
  for (const name of ['mc-ks2-v1', 'mc-ks2-read', 'online']) expect(text).toContain(name);
  await page.goto('/courses/ks2/teachers.html');
  for (const year of YEARS) await expect(page.locator(`a[href="key/y${year}"]`)).toHaveCount(1);
  expect(await page.locator('[data-mission]').count()).toBe(ALL.length);
  expect(await page.locator('main').innerText()).not.toMatch(/audio-review|recordings/i);
});

for (const year of YEARS) {
  test(`Year ${year} answer key: noindex, not in the sitemap, linked only from the teachers page, one row per question`, async ({ page, request }) => {
    const path = `/courses/ks2/key/y${year}.html`;
    expect(readFileSync(join(ROOT, 'public/sitemap.xml'), 'utf8')).not.toContain('/key/');
    expect(readFileSync(join(ROOT, 'public/courses/ks2/search-index.json'), 'utf8')).not.toContain('/key/');
    const yearMissions = LIVE.filter((id) => id.startsWith(`y${year}-`));
    let expected = 0;
    for (const id of yearMissions) {
      await page.goto(`/courses/ks2/${id}.html`);
      const count = await page.locator('.q').count();
      expected += count;
      await expect(page.locator(`a[href*="key/"]`), `${id} must not link to a key`).toHaveCount(0);
    }
    const foreign: string[] = [];
    page.on('request', (r) => { if (!r.url().startsWith('http://localhost') && !r.url().startsWith('data:')) foreign.push(r.url()); });
    await page.goto(path);
    await page.waitForLoadState('networkidle');
    expect(foreign).toEqual([]);
    await expect(page.locator('meta[name="robots"]')).toHaveAttribute('content', /noindex, nofollow/);
    await expect(page.locator('[data-key-mission]')).toHaveCount(yearMissions.length);
    await expect(page.locator('.key-table > tbody > tr')).toHaveCount(expected);
    expect(expected).toBeGreaterThan(yearMissions.length * 10);
    for (const row of await page.locator('.key-table > tbody > tr').all()) expect((await row.locator(':scope > td').nth(1).innerText()).trim().length, 'every question has an answer').toBeGreaterThan(0);
    expect((await request.get('/courses/ks2/teachers.html')).ok()).toBe(true);
  });
}

// The hands-on tools (public/js/ks2.mjs), on the first live mission that has each one.
const firstWith = (tool: string) => LIVE.find((id) => readFileSync(join(MISSIONS, id, 'page.html'), 'utf8').includes(`data-manip="${tool}"`));

test('place-value blocks: + adds, exchange keeps the number, and it is said in words', async ({ page }) => {
  const id = firstWith('place-value');
  test.skip(!id, 'no live mission uses it yet');
  await page.goto(`/courses/ks2/${id}.html`);
  const tool = page.locator('.manip[data-manip="place-value"]').first();
  const before = Number((await tool.locator('.manip-total').textContent())!.match(/make ([\d,]+)/)![1].replace(/,/g, ''));
  for (let i = 0; i < 10; i += 1) await tool.getByRole('button', { name: 'Add one one' }).click();
  await expect(tool.locator('.manip-total')).toContainText(`make ${(before + 10).toLocaleString('en-GB')}`);
  await tool.getByRole('button', { name: 'Exchange ten ones for one ten' }).click();
  await expect(tool.locator('.manip-say')).toContainText(`still ${(before + 10).toLocaleString('en-GB')}`);
});

test('counters: Flip it swaps groups and counters, keeps the total, and says so by keyboard and in the live region', async ({ page }) => {
  const id = 'y3-tables-3-4-8';
  test.skip(!LIVE.includes(id), 'mission not live');
  await page.goto(`/courses/ks2/${id}.html`);
  const tool = page.locator('.manip[data-manip="counters"]').first();
  await tool.getByRole('button', { name: 'One more group' }).click();
  await tool.getByRole('button', { name: 'One more counter in each group' }).click();
  const groupCount = await tool.locator('.ct-group').count();
  const dotsInFirstGroup = await tool.locator('.ct-group').first().locator('.ct-dot').count();
  const total = groupCount * dotsInFirstGroup;
  const flip = tool.getByRole('button', { name: `Flip it: ${dotsInFirstGroup} groups of ${groupCount}` });
  await expect(tool.locator('.manip-total')).toContainText(`${groupCount} groups of ${dotsInFirstGroup} make ${total}. That is ${groupCount} × ${dotsInFirstGroup} = ${total}.`);
  await flip.focus();
  await page.keyboard.press('Enter');
  await expect(tool.locator('.ct-group')).toHaveCount(dotsInFirstGroup);
  await expect(tool.locator('.ct-group').first().locator('.ct-dot')).toHaveCount(groupCount);
  await expect(tool.locator('.manip-total')).toContainText(`${dotsInFirstGroup} groups of ${groupCount} make ${total}. That is ${dotsInFirstGroup} × ${groupCount} = ${total}.`);
  await expect(tool.locator('.manip-say')).toContainText(`The total is still ${total}.`);
  await expect(tool.getByRole('button', { name: `Flip it: ${groupCount} groups of ${dotsInFirstGroup}` })).toBeFocused();
  // Flipping back gives the start again.
  await page.keyboard.press('Space');
  await expect(tool.locator('.ct-group')).toHaveCount(groupCount);
  for (const scheme of ['light', 'dark'] as const) {
    await page.emulateMedia({ colorScheme: scheme, reducedMotion: 'reduce' });
    expect(await axe(page), scheme).toEqual([]);
  }
  await page.setViewportSize({ width: 320, height: 800 });
  expect(await axe(page)).toEqual([]);
  expect(await page.evaluate(() => document.documentElement.scrollWidth <= window.innerWidth)).toBe(true);
});

test('number line: arrow keys move the marker and it reports its value', async ({ page }) => {
  const id = firstWith('number-line');
  test.skip(!id, 'no live mission uses it yet');
  await page.goto(`/courses/ks2/${id}.html`);
  const slider = page.getByRole('slider').first();
  const start = Number(await slider.getAttribute('aria-valuenow'));
  await slider.focus();
  await page.keyboard.press('ArrowRight');
  expect(Number(await slider.getAttribute('aria-valuenow'))).toBeGreaterThan(start);
  await page.keyboard.press('Home');
  await expect(slider).toHaveAttribute('aria-valuenow', await slider.getAttribute('aria-valuemin') ?? '0');
});

test('Voice on/off: the hero switch hides every Listen button, stays off on the next page, and agrees with Reading options', async ({ page }) => {
  test.skip(LIVE.length < 2, 'needs two live missions');
  await page.goto(`/courses/ks2/${LIVE[0]}.html`);
  const voice = page.locator('.hero .voice-switch');
  await expect(voice).toHaveText('Voice: on');
  await expect(voice).toHaveAttribute('aria-pressed', 'true');
  await expect(page.locator('.listen').first()).toBeVisible();
  await voice.click();
  await expect(voice).toHaveText('Voice: off');
  await expect(voice).toHaveAttribute('aria-pressed', 'false');
  await expect(page.locator('.listen').first()).toBeHidden();
  await page.locator('details.read-tools > summary').click();
  await expect(page.getByRole('button', { name: 'Hide the Listen buttons' })).toHaveAttribute('aria-pressed', 'true');
  await page.goto(`/courses/ks2/${LIVE[1]}.html`);
  await expect(page.locator('.hero .voice-switch')).toHaveText('Voice: off');
  await page.locator('details.read-tools > summary').click();
  await page.locator('.read-reset').click();
  await expect(page.locator('.hero .voice-switch')).toHaveText('Voice: on');
  await expect(page.locator('.hero .voice-switch')).toHaveAttribute('aria-pressed', 'true');
  await page.locator('.hero .voice-switch').click();
  await expect(page.locator('.listen').first()).toBeHidden();
  expect(await axe(page)).toEqual([]);
});

test('every KS2 Listen sentence has a recording', async ({ page }) => {
  const manifest = JSON.parse(readFileSync(join(ROOT, 'public/audio/book/manifest.json'), 'utf8')) as Record<string, string>;
  const missing: string[] = [];
  for (const id of LIVE) {
    await page.goto(`/courses/ks2/${id}.html`);
    const units = await page.evaluate(async () => (await import('/js/book-audio.mjs')).speechUnits(document) as { hash: string; text: string }[]);
    for (const u of units) if (!manifest[u.hash]) missing.push(`${id}: ${u.text}`);
  }
  expect(missing, 'run npm run book:audio -- todo, then scripts/piper-batch.py (docs/book-authoring.md)').toEqual([]);
});

test('the KS2 recordings review page is private and lists only KS2 clips', async ({ page }) => {
  const sitemap = readFileSync(join(ROOT, 'public/sitemap.xml'), 'utf8');
  expect(sitemap).not.toContain('ks2/audio-review');
  await page.goto('/courses/ks2/audio-review.html');
  await expect(page.locator('meta[name="robots"]')).toHaveAttribute('content', /noindex/);
  await expect(page.locator('#ar-count')).not.toContainText('Loading');
  const review = JSON.parse(readFileSync(join(ROOT, 'public/audio/book/review.json'), 'utf8')) as { b?: string[] }[];
  const ks2Count = review.filter((r) => r.b?.includes('ks2')).length;
  expect(ks2Count).toBeGreaterThan(0);
  await expect(page.locator('#ar-count')).toContainText(`of ${ks2Count} reviewed`);
});

test('Tinted page (reading options) tints a KS2 mission, and it still passes axe', async ({ page }) => {
  test.skip(!LIVE.length, 'no live mission yet');
  await page.emulateMedia({ colorScheme: 'light' });
  await page.goto(`/courses/ks2/${LIVE[0]}.html`);
  await page.evaluate(() => document.documentElement.classList.add('read-tint'));
  const bg = (sel: string) => page.locator(sel).first().evaluate((el) => getComputedStyle(el).backgroundColor);
  expect(await bg('main.ks2')).toBe('rgb(253, 241, 214)');
  expect(await bg('main.ks2 .q')).toBe('rgb(255, 250, 240)');
  expect(await axe(page)).toEqual([]);
});

for (const id of LIVE) {
  test(`${id}: the number pad types into the answer box, and the page passes axe with tools in use and the pad open`, async ({ page }) => {
    await page.goto(`/courses/ks2/${id}.html`);
    const q = page.locator('.q').filter({ has: page.locator('.ks2-pad-toggle') }).first();
    await q.locator('.ks2-pad-toggle').click();
    await q.locator('.ks2-key', { hasText: '7' }).click();
    await expect(q.locator('.q-form input')).toHaveValue('7');
    await q.getByRole('button', { name: 'Check' }).click();
    const plus = page.locator('.manip .manip-btn:not([aria-disabled="true"])').first(); // "Build it" starts at 0, so its − is off
    if (await plus.count()) await plus.click();
    expect(await axe(page)).toEqual([]);
    await page.emulateMedia({ colorScheme: 'dark' });
    expect(await axe(page)).toEqual([]);
  });
}

// ---- Backlog 8a: phone folds, Start button, hub cards, tool help, big screens, success state (docs/ks2-backlog.md) ----
const hasTypedAnswer = (html: string) => /<div class="q" data-answers="\d+" data-mode="value"/.test(html);

test('every mission hero has a Start button that points at the first lesson section and moves focus there', async ({ page }) => {
  test.skip(!LIVE.length, 'no live mission yet');
  await page.goto(`/courses/ks2/${LIVE[0]}.html`);
  const start = page.locator('.hero a.ks2-start');
  await expect(start).toHaveText(/Start the mission/);
  const firstLesson = await page.locator('main h2').filter({ hasText: /^1\./ }).first().getAttribute('id');
  await expect(start).toHaveAttribute('href', `#${firstLesson}`);
  expect((await start.boundingBox())!.height).toBeGreaterThanOrEqual(44);
  await start.click();
  await expect.poll(() => page.evaluate(() => document.activeElement?.id)).toBe(firstLesson);
  expect(await axe(page)).toEqual([]);
});

test('on a phone, Before you start, Words you need and the skip/print bar are closed; on a big screen they are open', async ({ page }) => {
  test.skip(!LIVE.length, 'no live mission yet');
  await page.setViewportSize({ width: 375, height: 800 });
  await page.goto(`/courses/ks2/${LIVE[0]}.html`);
  const folds = page.locator('main.ks2 details.ks2-fold');
  await expect(folds).toHaveCount(3);
  for (const fold of await folds.all()) {
    await expect(fold).not.toHaveAttribute('open', '');
    await expect(fold.locator('> summary')).toBeVisible();
  }
  await expect(page.locator('.bys:not(.unlocks) summary')).toHaveText('What to know first');
  await expect(page.locator('.words-strip summary')).toHaveText(/^Words you need \(\d+\)$/);
  // The real headings stay in the page for the outline, visually hidden on a phone.
  await expect(page.locator('.words-strip > h2')).toHaveText('Words you need');
  expect((await page.locator('.words-strip > h2').boundingBox())!.width).toBeLessThanOrEqual(1);
  await page.locator('.words-strip summary').click();
  await expect(page.locator('.words-strip details')).toHaveAttribute('open', '');
  expect(await axe(page)).toEqual([]);
  await page.setViewportSize({ width: 1280, height: 900 });
  for (const fold of await folds.all()) await expect(fold).toHaveAttribute('open', '');
  await expect(page.locator('.words-strip summary')).toBeHidden();
});

test('answer row: Check sits beside the answer box, Give me a clue is 44px tall or more, and inline links are easy to hit', async ({ page }) => {
  test.skip(!LIVE.length, 'no live mission yet');
  for (const width of [375, 1280]) {
    await page.setViewportSize({ width, height: 900 });
    await page.goto(`/courses/ks2/${LIVE[0]}.html`);
    const form = page.locator('.q-form').first();
    const input = (await form.locator('input').boundingBox())!;
    const check = (await form.getByRole('button', { name: 'Check' }).boundingBox())!;
    expect(Math.abs((input.y + input.height / 2) - (check.y + check.height / 2)), `${width}px: Check beside the box`).toBeLessThan(8);
    expect((await page.getByRole('button', { name: 'Give me a clue' }).first().boundingBox())!.height).toBeGreaterThanOrEqual(44);
    for (const link of await page.locator('.crumbs a, .needs a').all()) expect((await link.boundingBox())!.height).toBeGreaterThanOrEqual(44);
  }
});

test('hub: every live card is one whole-card link with a child-friendly line; the curriculum wording is behind one switch', async ({ page }) => {
  test.skip(!LIVE.length, 'no live mission yet');
  await page.goto('/courses/ks2/');
  const cards = page.locator('.ks2-card.live');
  await expect(cards).toHaveCount(LIVE.length);
  for (const card of await cards.all()) {
    await expect(card.locator('a')).toHaveCount(1);
    await expect(card.locator('button, input, summary, select, textarea')).toHaveCount(0);
    await expect(card.locator('.ks2-kid')).toContainText(/\S/);
  }
  const first = cards.first();
  await expect(first.locator('.ks2-covers')).toBeHidden();
  const toggle = page.getByRole('button', { name: /curriculum wording/ });
  await expect(toggle).toHaveAttribute('aria-pressed', 'false');
  await toggle.click();
  await expect(toggle).toHaveAttribute('aria-pressed', 'true');
  await expect(toggle).toHaveText('Grown-ups: hide curriculum wording');
  await expect(first.locator('.ks2-covers')).toBeVisible();
  await expect(first.locator('.ks2-covers')).toContainText('For grown-ups:');
  expect(await axe(page)).toEqual([]);
  // A click anywhere on the card, not just on the title, opens the mission.
  const id = await first.getAttribute('data-mission');
  await first.click({ position: { x: 8, y: 8 } });
  await expect(page).toHaveURL(new RegExp(`${id}\(\.html)?$`));
});

test('every hands-on tool has a one-line instruction above it', async ({ page }) => {
  for (const tool of ['place-value', 'number-line', 'counters', 'fraction-bar', 'bar-model']) {
    const id = firstWith(tool);
    if (!id) continue;
    await page.goto(`/courses/ks2/${id}.html`);
    const box = page.locator(`.manip[data-manip="${tool}"]`).first();
    const help = box.locator('> .manip-help').first();
    await expect(help, tool).toBeVisible();
    await expect(help).toContainText(/\w{3,} .*\w{3,}/);
    expect(await box.evaluate((el) => el.firstElementChild?.classList.contains('manip-help'))).toBe(true);
  }
});

test('a right answer shows a green border and a tick badge, announced in the live region, and animates only if motion is allowed', async ({ page }) => {
  const id = LIVE.find((m) => hasTypedAnswer(readFileSync(join(MISSIONS, m, 'page.html'), 'utf8')));
  test.skip(!id, 'no live mission with a typed warm-up question');
  await page.goto(`/courses/ks2/${id}.html`);
  const q = page.locator('.q[data-mode="value"]').filter({ has: page.locator('.q-form') }).first();
  const answer = (await q.getAttribute('data-answers'))!.split(';')[0].trim();
  const feedback = q.locator('.q-feedback');
  await expect(feedback).toHaveAttribute('role', 'status');
  const badge = (name: string) => q.evaluate((el, prop) => getComputedStyle(el, '::after').getPropertyValue(prop), name);
  expect(await badge('content')).not.toContain('Right');
  await q.locator('.q-form input').fill(answer);
  await q.getByRole('button', { name: 'Check' }).click();
  await expect(q).toHaveClass(/q-correct/);
  await expect(feedback).toHaveClass(/ok/);
  await expect(feedback).toContainText(/\S/);
  expect(await badge('content')).toContain('Right!');
  expect(await q.evaluate((el) => getComputedStyle(el).borderTopWidth)).toBe('4px');
  expect(await badge('animation-name')).toBe('ks2-pop');
  expect(await axe(page)).toEqual([]);
  await page.emulateMedia({ reducedMotion: 'reduce', colorScheme: 'dark' });
  expect(await badge('animation-name')).toBe('none');
  expect(await axe(page)).toEqual([]);
});

test('big screens (1200px and up): bigger text, 72px place-value blocks, a taller number line, bigger number pad keys', async ({ page }) => {
  const pv = firstWith('place-value');
  const nl = firstWith('number-line');
  test.skip(!pv || !nl, 'needs a live place-value and a live number-line mission');
  const measure = async (width: number) => {
    await page.setViewportSize({ width, height: 900 });
    await page.goto(`/courses/ks2/${pv}.html`);
    const tool = page.locator('.manip[data-manip="place-value"]').first();
    await tool.getByRole('button', { name: 'Add one hundred' }).click();
    const block = (await tool.locator('.pv-block-h').first().boundingBox())!;
    const q = page.locator('.q').filter({ has: page.locator('.ks2-pad-toggle') }).first();
    await q.locator('.ks2-pad-toggle').click();
    const padKey = (await q.locator('.ks2-key').first().boundingBox())!;
    const fontSize = await page.locator('main.ks2').evaluate((el) => parseFloat(getComputedStyle(el).fontSize));
    await page.goto(`/courses/ks2/${nl}.html`);
    const line = (await page.locator('.nl-svg').first().boundingBox())!;
    return { block: block.height, padKey: padKey.height, fontSize, line: line.height };
  };
  const small = await measure(1000);
  const big = await measure(1280);
  expect(big.block).toBe(72);
  expect(small.block).toBeLessThan(72);
  expect(big.padKey).toBeGreaterThan(small.padKey);
  expect(big.fontSize).toBeGreaterThan(small.fontSize);
  expect(big.line).toBeGreaterThan(small.line);
});

// ---- UX review round 2 (30 Nov 2026) ----
test('phone answer row: the box stays 9rem or wider, the symbol keys sit under it, and the page never scrolls sideways', async ({ page }) => {
  test.skip(!LIVE.length, 'no live mission yet');
  for (const width of [320, 375]) {
    await page.setViewportSize({ width, height: 800 });
    await page.goto(`/courses/ks2/${LIVE[0]}.html`);
    const form = page.locator('.q-form', { has: page.locator('.sym-row') }).first(); // only questions that can need a key have a row
    await form.locator('input').focus();
    await page.waitForTimeout(700); // the page scrolls the box into view
    const symbols = form.locator('.sym-row');
    await expect(symbols).toBeVisible();
    const input = (await form.locator('input').boundingBox())!;
    const keys = (await symbols.boundingBox())!;
    expect(input.width, `${width}px: answer box`).toBeGreaterThanOrEqual(144);
    expect(keys.x + keys.width, `${width}px: symbol keys inside the screen`).toBeLessThanOrEqual(width);
    expect(keys.y, 'symbol keys under the box').toBeGreaterThan(input.y + input.height - 1);
    expect(await page.evaluate(() => document.documentElement.scrollWidth)).toBeLessThanOrEqual(width);
    const barBackground = await form.evaluate((el) => getComputedStyle(el).backgroundColor);
    const cardBackground = await form.locator('xpath=ancestor::*[contains(@class,"q ")][1]').evaluate((el) => getComputedStyle(el).backgroundColor);
    expect(barBackground).toBe(cardBackground);
  }
});

test('hero on a phone: Start comes first and is on the first screen, then Voice, then the progress line on its own row with a visible track', async ({ page }) => {
  test.skip(!LIVE.length, 'no live mission yet');
  await page.emulateMedia({ colorScheme: 'light' });
  await page.setViewportSize({ width: 375, height: 740 });
  await page.goto(`/courses/ks2/${LIVE[0]}.html`);
  const start = (await page.locator('.hero .ks2-start').boundingBox())!;
  const voice = (await page.locator('.hero .voice-switch').boundingBox())!;
  const progress = (await page.locator('.hero .progress-line').boundingBox())!;
  expect(start.y + start.height, 'Start inside 375x740').toBeLessThanOrEqual(740);
  expect(voice.y).toBeGreaterThanOrEqual(start.y + start.height);
  expect(progress.y).toBeGreaterThanOrEqual(voice.y + voice.height + 11);
  expect(await page.locator('.hero .bar').evaluate((el) => getComputedStyle(el).borderTopColor)).toBe('rgb(255, 255, 255)');
  // The ring on the hero's controls shows against the navy.
  await page.locator('.hero .voice-switch').focus();
  await page.keyboard.press('Shift+Tab');
  await page.keyboard.press('Tab');
  expect(await page.locator('.hero .voice-switch').evaluate((el) => `${getComputedStyle(el).outlineWidth} ${getComputedStyle(el).outlineColor}`)).toBe('3px rgb(255, 255, 255)');
  await page.keyboard.press('Shift+Tab');
  expect(await page.locator('.hero .ks2-start').evaluate((el) => `${getComputedStyle(el).outlineWidth} ${getComputedStyle(el).outlineColor}`)).toBe('3px rgb(255, 255, 255)');
});

test('a right answer gets warm KS2 praise ending "Here is why:", switches Check off and leaves room for the badge', async ({ page }) => {
  const id = LIVE.find((m) => hasTypedAnswer(readFileSync(join(MISSIONS, m, 'page.html'), 'utf8')));
  test.skip(!id, 'no live mission with a typed warm-up question');
  await page.setViewportSize({ width: 320, height: 800 });
  await page.goto(`/courses/ks2/${id}.html`);
  const q = page.locator('.q[data-mode="value"]').filter({ has: page.locator('.q-form') }).first();
  await q.locator('.q-form input').fill((await q.getAttribute('data-answers'))!.split(';')[0].trim());
  await q.getByRole('button', { name: 'Check' }).click();
  await expect(q.locator('.q-feedback')).toHaveText(new RegExp(` Here is why:$`));
  expect(KS2_PRAISE['first-go'].map((line) => `${line} Here is why:`)).toContain(await q.locator('.q-feedback').textContent());
  await expect(q.locator('.btn-check')).toBeDisabled();
  expect(await q.evaluate((el) => parseFloat(getComputedStyle(el).paddingTop))).toBeGreaterThanOrEqual(32);
  expect(await page.evaluate(() => document.documentElement.scrollWidth)).toBeLessThanOrEqual(320);
});

// Owner's request, 16 Dec 2026 (public/js/book-praise.mjs): praise only on a right answer, true to how the child got there,
// in the polite live region and with a tick (not colour alone), and varied from one right answer to the next.
test('praise is said only after a right answer, is true to how the child got there, and varies', async ({ page }) => {
  await page.goto('/courses/ks2/y6-equations.html');
  const allPraise = Object.values(KS2_PRAISE).flat();
  const warmUp = (answer: string) => page.locator(`.q[data-answers="${answer}"]`).first();
  const feedbackOf = (q: import('@playwright/test').Locator) => q.locator('.q-feedback');
  const answer = async (q: import('@playwright/test').Locator, typed: string) => {
    await q.locator('.q-form input').fill(typed);
    await q.getByRole('button', { name: 'Check' }).click();
  };

  // A slip first: its own message, no praise, no tick.
  const slipped = warmUp('17');
  await answer(slipped, '35');
  await expect(feedbackOf(slipped)).toContainText('Multiplication comes before addition');
  for (const line of allPraise) await expect(feedbackOf(slipped)).not.toContainText(line);
  await expect(feedbackOf(slipped)).not.toHaveClass(/\bok\b/);
  // Then right: praise for keeping going, in the live region, with a tick drawn before it.
  await answer(slipped, '17');
  await expect(feedbackOf(slipped)).toHaveText(/Here is why:$/);
  await expect(feedbackOf(slipped)).toHaveClass(/\bok\b/);
  await expect(feedbackOf(slipped)).toHaveAttribute('aria-live', 'polite');
  expect(KS2_PRAISE['after-a-slip'].map((line) => `${line} Here is why:`)).toContain(await feedbackOf(slipped).textContent());
  expect(await feedbackOf(slipped).evaluate((el) => getComputedStyle(el, '::before').content)).toContain('✓');

  // A clue opened, then right: praise for using the clues.
  const withClue = warmUp('12');
  await withClue.getByRole('button', { name: 'Give me a clue' }).click();
  await answer(withClue, '12');
  await expect(feedbackOf(withClue)).toHaveText(/Here is why:$/);
  expect(KS2_PRAISE['after-clues'].map((line) => `${line} Here is why:`)).toContain(await feedbackOf(withClue).textContent());

  // Two clean right answers in a row: first-go praise, and not the same line twice.
  const clean = warmUp('6');
  await answer(clean, '6');
  await expect(feedbackOf(clean)).toHaveText(/Here is why:$/);
  const firstLine = await feedbackOf(clean).textContent();
  expect(KS2_PRAISE['first-go'].map((line) => `${line} Here is why:`)).toContain(firstLine);
  const next = page.locator('.q').nth(3);
  await answer(next, (await next.getAttribute('data-answers'))!.split(';')[0].trim());
  await expect(feedbackOf(next)).toHaveText(/Here is why:$/);
  const secondLine = await feedbackOf(next).textContent();
  expect(KS2_PRAISE['first-go'].map((line) => `${line} Here is why:`)).toContain(secondLine);
  expect(secondLine).not.toBe(firstLine);
});

// Tester finding (16 Dec 2026): after the worked answer has been shown, "I'm ready to try again" must not lead to "first go" praise.
test('a second go after seeing the worked answer is never praised as a first go', async ({ page }) => {
  await page.goto('/courses/ks2/y6-equations.html');
  const q = page.locator('.q', { hasText: 'How many pairs have 3x' });
  await q.locator('.q-form input').fill('4');
  await q.getByRole('button', { name: 'Check' }).click();
  await expect(q.locator('.q-feedback')).toHaveText(/Here is why:$/);
  const tryAgain = q.getByRole('button', { name: "I'm ready to try again" });
  for (let i = 0; i < 6 && !(await tryAgain.isVisible()); i += 1) await q.locator('.btn-stuck').click();
  await tryAgain.click();
  await q.locator('.q-form input').fill('4');
  await q.getByRole('button', { name: 'Check' }).click();
  await expect(q.locator('.q-feedback')).toHaveText(/Here is why:$/);
  await expect(q.locator('.q-feedback')).not.toContainText(/first go|on your own/i);
});

// Owner's request, 16 Dec 2026: every KS2 clue ladder ends with "Explain it to the duck" (public/js/book.mjs). The written
// clues are all kept before it, and it replaces the "think it through" and "show a friend" steps the other books have.
test('the last clue on a KS2 question is "Talk it through" (with the duck), after every written clue', async ({ page }) => {
  await page.goto('/courses/ks2/y6-equations.html');
  const q = page.locator('.q', { hasText: 'How many pairs have 3x + 2y = 26?' });
  const help = q.locator('.btn-stuck');
  for (let i = 0; i < 3; i += 1) await help.click();
  const rungs = q.locator('.rungs li');
  await expect(rungs).toHaveCount(3);
  await expect(rungs.nth(0)).toContainText('so 3x is less than 26');
  await expect(rungs.nth(1)).toContainText('Is what is left an even number?');
  await expect(rungs.nth(2)).toContainText('Be systematic and count them');
  await expect(help).toHaveText('Another clue');
  await help.click();
  const duck = rungs.nth(3);
  await expect(duck).toHaveClass(/duck-rung/);
  await expect(duck.locator('.sr-only').first()).toHaveText('Clue D: ');
  await expect(duck.locator('.duck-title')).toContainText('Talk it through');
  await expect(duck).toContainText('Tell the duck');
  await expect(duck).toContainText('a grown-up, a brother or sister, or a friend');
  await expect(duck).toContainText('What could I try first?');
  await expect(duck.locator('textarea')).toHaveCount(0); // KS2 is spoken only (owner, 22 Dec 2026)
  const icon = duck.locator('svg.duck-icon');
  await expect(icon).toBeVisible();
  await expect(icon).toHaveAttribute('aria-hidden', 'true');
  await expect(icon.locator('title')).toHaveCount(0);
  await expect(q.locator('.ask-rung')).toHaveCount(0);
  await expect(help).toHaveText('Show me the answer');
  await help.click();
  await expect(q.locator('.solution')).toBeVisible();

  // A question with one written clue still ends with the duck, as Clue B.
  // (The page takes the written ladder out when it builds the clues, so the question is found from its source.)
  const source = readFileSync(join(MISSIONS, 'y3-compare-order', 'page.html'), 'utf8').split('<div class="q"').slice(1);
  const oneClueNumber = source.findIndex((q) => (q.match(/<ol class="ladder">[\s\S]*?<\/ol>/)?.[0].match(/<li[ >]/g) ?? []).length === 1) + 1;
  expect(oneClueNumber).toBeGreaterThan(0);
  await page.goto('/courses/ks2/y3-compare-order.html');
  const oneClue = page.locator(`.q[data-qid="y3-compare-order-${oneClueNumber}"]`);
  await oneClue.locator('.btn-stuck').click();
  await oneClue.locator('.btn-stuck').click();
  await expect(oneClue.locator('.rungs li')).toHaveCount(2);
  await expect(oneClue.locator('.rungs li').last()).toHaveClass(/duck-rung/);
  await expect(oneClue.locator('.rungs li .sr-only').last()).toHaveText('Clue B: ');
  await expect(oneClue.locator('.btn-stuck')).toHaveText('Show me the answer');
});

test('the Challenge section stands out in words and colour, light and dark, at 320px, and passes axe with the duck and praise showing', async ({ page }) => {
  await page.setViewportSize({ width: 320, height: 800 });
  for (const scheme of ['light', 'dark'] as const) {
    await page.emulateMedia({ colorScheme: scheme });
    await openFresh(page, '/courses/ks2/y6-equations.html');
    const challenge = page.locator('section.ks2-challenge[data-challenge]');
    await expect(challenge).toHaveCount(1);
    await expect(challenge.getByRole('heading', { level: 2 })).toHaveText('Challenge');
    const note = challenge.locator('.ks2-challenge-note');
    await expect(note).toBeVisible();
    await expect(note).toContainText('Extra hard These are genuinely tricky. Take your time: it is fine to need the clues.');
    // The badge and the note are text on a solid colour: work out their contrast from the page's own colours.
    const ratios = await challenge.evaluate((section) => {
      const rgb = (css: string) => (css.match(/\d+(\.\d+)?/g) ?? []).slice(0, 3).map(Number);
      const lum = ([r, g, b]: number[]) => {
        const [R, G, B] = [r, g, b].map((v) => { const c = v / 255; return c <= 0.03928 ? c / 12.92 : ((c + 0.055) / 1.055) ** 2.4; });
        return 0.2126 * R + 0.7152 * G + 0.0722 * B;
      };
      const ratio = (a: string, b: string) => { const [x, y] = [lum(rgb(a)), lum(rgb(b))].sort((p, q) => q - p); return (x + 0.05) / (y + 0.05); };
      const badge = getComputedStyle(section.querySelector('.ks2-challenge-badge')!);
      const note = getComputedStyle(section.querySelector('.ks2-challenge-note')!);
      const heading = getComputedStyle(section.querySelector('h2')!);
      const sectionStyle = getComputedStyle(section);
      return { badge: ratio(badge.color, badge.backgroundColor), note: ratio(note.color, note.backgroundColor), heading: ratio(heading.color, sectionStyle.backgroundColor) };
    });
    expect(ratios.badge, `${scheme} badge`).toBeGreaterThanOrEqual(4.5);
    expect(ratios.note, `${scheme} note`).toBeGreaterThanOrEqual(4.5);
    expect(ratios.heading, `${scheme} heading`).toBeGreaterThanOrEqual(4.5);
    // Open the duck on the last Challenge question and answer a warm-up right, then check axe and the width.
    const q = challenge.locator('.q').last();
    for (let i = 0; i < 4; i += 1) await q.locator('.btn-stuck').click();
    await expect(q.locator('.duck-rung')).toBeVisible();
    const warmUp = page.locator('.q[data-answers="17"]').first();
    await warmUp.locator('.q-form input').fill('17');
    await warmUp.getByRole('button', { name: 'Check' }).click();
    await expect(warmUp.locator('.q-feedback')).toHaveText(/Here is why:$/);
    expect(await axe(page), scheme).toEqual([]);
    expect(await page.evaluate(() => document.documentElement.scrollWidth), `${scheme}: no sideways scroll`).toBeLessThanOrEqual(320);
  }
});

test('tool instructions are readable and not repeated by the page; the number line marker never covers a label', async ({ page }) => {
  const angles = LIVE.find((m) => m === 'y5-angles-measure');
  if (angles) {
    await page.goto(`/courses/ks2/${angles}.html`);
    const help = (await page.locator('.manip-help').first().textContent())!;
    const sentences = (await page.locator('.manip').first().evaluate((el) => el.previousElementSibling?.textContent ?? ''))!;
    expect(sentences).toContain('Hop the marker along.');
    expect(help).not.toContain('Hop the marker');
  }
  const nl = firstWith('number-line');
  test.skip(!nl, 'no live number line');
  await page.setViewportSize({ width: 1280, height: 900 });
  await page.goto(`/courses/ks2/${nl}.html`);
  const help = page.locator('.manip-help').first();
  expect(await help.evaluate((el) => parseFloat(getComputedStyle(el).fontSize) / parseFloat(getComputedStyle(document.documentElement).fontSize))).toBeGreaterThanOrEqual(1.05);
  expect(await help.evaluate((el) => getComputedStyle(el).color)).toBe('rgb(29, 27, 46)');
  const tool = page.locator('.manip[data-manip="number-line"]').first();
  await tool.getByRole('slider').focus();
  await page.keyboard.press('Home');
  // In the picture's own units: the marker's bottom edge is above the top of the label's letters (about 0.72 of its font size above the baseline).
  const gap = await tool.evaluate((el) => {
    const marker = el.querySelector('.nl-marker')!;
    const label = el.querySelector('.nl-label')!;
    const markerBottom = Number(marker.getAttribute('cy')) + parseFloat(getComputedStyle(marker).r);
    const lettersTop = Number(label.getAttribute('y')) - 0.72 * parseFloat(getComputedStyle(label).fontSize);
    return lettersTop - markerBottom;
  });
  expect(gap, 'label letters start below the marker').toBeGreaterThanOrEqual(4);
});

test('every summary on a phone is a 44px target, and grown-ups wording is plain', async ({ page }) => {
  test.skip(!LIVE.length, 'no live mission yet');
  await page.setViewportSize({ width: 375, height: 800 });
  await page.goto(`/courses/ks2/${LIVE[0]}.html`);
  for (const summary of await page.locator('main.ks2 summary:visible').all()) expect((await summary.boundingBox())!.height, await summary.textContent() ?? '').toBeGreaterThanOrEqual(44);
  for (const m of ALL) {
    const source = readFileSync(join(MISSIONS, m, 'mission.mjs'), 'utf8');
    const covers = source.match(/covers: "([^"]*)"/)![1];
    expect(covers, m).not.toMatch(/KS1|incl\./);
  }
});

test('a wrong multiple-choice option is readable in dark mode and its label sits on its own line', async ({ page }) => {
  await page.emulateMedia({ colorScheme: 'dark' });
  const q = page.locator('.q[data-type="mc"]').first();
  // The options are shuffled, and a right answer locks the question (aria-disabled, which Playwright waits on), so
  // click the first option and, if it was the right one, reload for a fresh shuffle until a wrong one is clicked.
  for (let attempt = 0; attempt < 20; attempt += 1) {
    await openFresh(page, '/courses/ks2/y6-equations.html');
    await q.locator('.mc-option').first().click();
    if (await q.locator('.mc-option.is-wrong').count()) break;
  }
  const wrong = q.locator('.mc-option.is-wrong');
  await expect(wrong).toHaveCount(1);
  const rgb = (css: string) => (css.match(/[\d.]+/g) ?? []).slice(0, 3).map(Number);
  const lum = ([r, g, b]: number[]) => { const l = (v: number) => { const c = v / 255; return c <= 0.03928 ? c / 12.92 : ((c + 0.055) / 1.055) ** 2.4; }; return 0.2126 * l(r) + 0.7152 * l(g) + 0.0722 * l(b); };
  const ratio = (a: number[], b: number[]) => { const [hi, lo] = [lum(a), lum(b)].sort((x, y) => y - x); return (hi + 0.05) / (lo + 0.05); };
  const fill = rgb(await wrong.evaluate((el) => getComputedStyle(el).backgroundColor));
  expect(ratio(rgb(await wrong.evaluate((el) => getComputedStyle(el).color)), fill)).toBeGreaterThanOrEqual(4.5);
  expect(ratio(rgb(await wrong.evaluate((el) => getComputedStyle(el, '::after').color)), fill)).toBeGreaterThanOrEqual(4.5);
  expect(await wrong.evaluate((el) => getComputedStyle(el, '::after').display)).toBe('block');
  expect(await axe(page)).toEqual([]);
});

// ---------- backlog 15: stickers, the filled-in map and gentle confetti ----------
const STICKER_MISSION = 'y3-compare-order';
const STICKER_TITLE = 'Compare and order to 1000';

/** Opens the mission with every required question already finished except the first (a warm-up whose answer is 5). */
async function openAlmostFinished(page: import('@playwright/test').Page) {
  await page.goto(`/courses/ks2/${STICKER_MISSION}.html`);
  const ids = await page.locator('.q[data-qid]').evaluateAll((qs) => qs
    .filter((q) => !q.closest('section')?.querySelector('h2')?.textContent?.trim().startsWith('Challenge'))
    .map((q) => (q as HTMLElement).dataset.qid as string));
  await page.evaluate((done) => window.localStorage.setItem('mc-ks2-v1', JSON.stringify({ done })), Object.fromEntries(ids.slice(1).map((id) => [id, 1])));
  await page.reload();
  return ids;
}

async function answerLastQuestion(page: import('@playwright/test').Page) {
  const q = page.locator('.q').first();
  await q.locator('.q-form input').fill('5');
  await q.getByRole('button', { name: 'Check' }).click();
  await expect(q).toHaveClass(/q-correct/);
}

test('finishing a mission earns its sticker: a message, confetti when motion is allowed, and a named badge in the panel', async ({ page }) => {
  const ids = await openAlmostFinished(page);
  expect(ids.length).toBeGreaterThan(15);
  const panel = page.locator('.ks2-sticker-panel');
  // Year 3: the panel counts down the next part, not the whole mission.
  await expect(panel).toContainText(/Next: ".+", 1 question to go\./);
  await expect(panel.getByRole('img')).toHaveCount(0);
  await answerLastQuestion(page);
  const banner = page.locator('.ks2-earned');
  await expect(banner).toContainText('Mission done! You won a sticker. The Challenge is extra, if you want it.');
  await expect(banner).toHaveAttribute('role', 'status');
  // Directly under the "Well done" line, before the worked answer, and scrolled into view.
  expect(await banner.evaluate((el) => [el.previousElementSibling?.classList.contains('q-feedback'), Boolean(el.compareDocumentPosition(el.closest('.q')!.querySelector('.solution')!) & Node.DOCUMENT_POSITION_FOLLOWING)])).toEqual([true, true]);
  await expect(banner.getByRole('link', { name: 'See my sticker' })).toBeVisible();
  expect(await banner.evaluate((el) => { const r = el.getBoundingClientRect(); return r.top >= 0 && r.bottom <= window.innerHeight; })).toBe(true);
  await expect(panel.getByRole('img', { name: new RegExp(`^Sticker: ${STICKER_TITLE}, with `) })).toHaveCount(1);
  await expect(panel).toContainText('won its sticker');
  const confetti = page.locator('.ks2-confetti');
  await expect(confetti).toHaveCount(1);
  expect(await confetti.evaluate((el) => [el.getAttribute('aria-hidden'), getComputedStyle(el).pointerEvents])).toEqual(['true', 'none']);
  expect(await confetti.locator('.ks2-confetti-piece').first().evaluate((el) => getComputedStyle(el).animationName)).toBe('ks2-confetti-fall');
  expect(await page.evaluate(() => JSON.parse(window.localStorage.getItem('mc-ks2-stickers-v1') ?? '{}').earned)).toEqual([STICKER_MISSION]);
  // Back later: the sticker is still there and nothing celebrates a second time.
  await page.reload();
  await expect(page.locator('.ks2-sticker-panel')).toContainText('won its sticker');
  await expect(page.locator('.ks2-earned, .ks2-confetti')).toHaveCount(0);
});

test('a mission that is not finished earns nothing, and the Challenge is not required', async ({ page }) => {
  await page.goto(`/courses/ks2/${STICKER_MISSION}.html`);
  await expect(page.locator('.ks2-sticker-panel')).toContainText(/except the Challenge|the Challenge is extra/i);
  await expect(page.locator('.ks2-sticker-panel')).not.toContainText('won its sticker');
  expect(await page.evaluate(() => window.localStorage.getItem('mc-ks2-stickers-v1'))).toBeNull();
  await openAlmostFinished(page);
  const challenge = page.locator('section.ckw', { has: page.getByRole('heading', { name: 'Challenge' }) }).locator('.q');
  expect(await challenge.count()).toBeGreaterThan(0);
  await answerLastQuestion(page);
  await expect(page.locator('.ks2-sticker-panel')).toContainText('won its sticker');
});

test('with reduced motion there is no confetti at all, only the static message', async ({ page }) => {
  await page.emulateMedia({ reducedMotion: 'reduce' });
  await openAlmostFinished(page);
  await answerLastQuestion(page);
  await expect(page.locator('.ks2-earned')).toContainText('Mission done! You won a sticker.');
  await expect(page.locator('.ks2-confetti')).toHaveCount(0);
  const animated = await page.evaluate(() => document.getAnimations().map((a) => (a as CSSAnimation).animationName).filter((n) => n.includes('confetti')));
  expect(animated).toEqual([]);
});

test('the hub fills finished missions with colour and shows the sticker collection; Start again clears it', async ({ page }) => {
  await page.goto('/courses/ks2/');
  await page.evaluate((id) => window.localStorage.setItem('mc-ks2-stickers-v1', JSON.stringify({ earned: [id, '<img src=x>', 'y9-nope'] })), STICKER_MISSION);
  await page.reload();
  const section = page.locator('#my-stickers');
  await expect(section.getByRole('heading', { name: 'My stickers' })).toBeVisible();
  await expect(section.locator('.ks2-sticker-count')).toHaveText('You have 1 sticker. Finish a mission to win another.');
  await expect(section.getByRole('img', { name: new RegExp(`^Sticker: ${STICKER_TITLE}`) })).toHaveCount(1);
  const done = page.locator(`.ks2-card[data-mission="${STICKER_MISSION}"]`);
  const other = page.locator('.ks2-card.live:not(.is-finished)').first();
  await expect(done).toHaveClass(/is-finished/);
  await expect(done.locator('.ks2-finished')).toHaveText('✓ Finished');
  await expect(page.locator('.is-finished')).toHaveCount(1);
  // Not by colour alone: a tick and the word, a thicker double border, and the card's own colour fill.
  const look = (loc: import('@playwright/test').Locator) => loc.evaluate((el) => { const s = getComputedStyle(el); return { bg: s.backgroundColor, style: s.borderTopStyle, width: s.borderTopWidth }; });
  const finished = await look(done);
  const plain = await look(other);
  expect(finished.style).toBe('double');
  expect(plain.style).toBe('solid');
  expect(finished.bg).not.toBe(plain.bg);
  expect(plain.bg).toBe('rgb(255, 255, 255)');
  // The collection sits under the last year and is in the jump list; the map has its one-line hint.
  expect(await section.evaluate((el) => el.previousElementSibling?.querySelector('h2')?.id)).toBe('year-6');
  await expect(page.locator('nav[aria-label="Jump to a year"] a[href="#my-stickers"]')).toHaveText('My stickers');
  await expect(page.locator('.ks2-map-hint')).toHaveText('Finish a mission to colour in its card.');
  // Clear my stickers and answers: a two-step in the page (no pop-up). "No" keeps everything; "Yes" clears both keys.
  await page.evaluate(() => window.localStorage.setItem('mc-ks2-v1', JSON.stringify({ done: { 'y3-compare-order-1': 1 } })));
  page.on('dialog', (dialog) => { throw new Error(`unexpected pop-up: ${dialog.message()}`); });
  await expect(section).toContainText('This only changes this device. A grown-up may want to do this.');
  await section.getByRole('button', { name: 'Clear my stickers and answers' }).click();
  await expect(section.getByRole('group')).toContainText('Delete all your stickers and answers on this device? You cannot get them back.');
  await expect(section.getByRole('button', { name: 'No, keep them' })).toBeFocused();
  await section.getByRole('button', { name: 'No, keep them' }).click();
  await expect(page.locator('.is-finished')).toHaveCount(1);
  await expect(section.getByRole('button', { name: 'Clear my stickers and answers' })).toBeFocused();
  await section.getByRole('button', { name: 'Clear my stickers and answers' }).click();
  await Promise.all([page.waitForNavigation(), section.getByRole('button', { name: 'Yes, delete them' }).click()]);
  expect(await page.evaluate(() => [window.localStorage.getItem('mc-ks2-stickers-v1'), window.localStorage.getItem('mc-ks2-v1')])).toEqual([null, null]);
  await expect(page.locator('.is-finished')).toHaveCount(0);
  await expect(page.locator('.ks2-sticker-count')).toHaveText('You have no stickers yet. Finish a mission to win your first one.');
});

test('stickers shown on the hub and on a finished mission: no third-party requests, no axe violations, light, dark and 320px', async ({ page }) => {
  const foreign: string[] = [];
  page.on('request', (r) => { if (!r.url().startsWith('http://localhost') && !r.url().startsWith('data:')) foreign.push(r.url()); });
  await openAlmostFinished(page);
  await answerLastQuestion(page);
  await expect(page.locator('.ks2-earned')).toContainText('Mission done');
  for (const scheme of ['light', 'dark'] as const) {
    await page.emulateMedia({ colorScheme: scheme });
    expect(await axe(page), `mission ${scheme}`).toEqual([]);
  }
  await page.goto('/courses/ks2/');
  for (const scheme of ['light', 'dark'] as const) {
    await page.emulateMedia({ colorScheme: scheme });
    await expect(page.locator('.ks2-sticker-list li')).toHaveCount(1);
    expect(await axe(page), `hub ${scheme}`).toEqual([]);
  }
  await page.setViewportSize({ width: 320, height: 800 });
  expect(await page.evaluate(() => document.documentElement.scrollWidth)).toBeLessThanOrEqual(320);
  expect(await page.locator('.ks2-reset').first().evaluate((el) => el.getBoundingClientRect().height)).toBeGreaterThanOrEqual(44);
  // Three stickers to a row on a phone.
  await page.setViewportSize({ width: 390, height: 800 });
  expect(await page.locator('.ks2-sticker-list').evaluate((el) => getComputedStyle(el).gridTemplateColumns.split(' ').length)).toBe(3);
  expect(foreign).toEqual([]);
});

// ---------- backlog 7a: the put-in-order answer (drag, buttons or keyboard) ----------
const ORDER_PAGE = '/courses/ks2/y3-compare-order.html';
const SMALLEST_FIRST = '.q[data-answers="83, 308, 380, 803"]';
const GREATEST_FIRST = '.q[data-answers="612, 261, 216, 126"]';
type Pg = import('@playwright/test').Page;
const orderOf = (page: Pg, selector: string) => page.locator(`${selector} .ord-grab`).allTextContents();

async function dragRow(page: Pg, selector: string, value: string, target: number) {
  const rows = page.locator(`${selector} .ord-item`);
  const grab = page.locator(`${selector} .ord-grab`, { hasText: new RegExp(`^${value}$`) });
  const from = (await grab.boundingBox())!;
  const dest = (await rows.nth(target).boundingBox())!;
  await page.mouse.move(from.x + from.width / 2, from.y + from.height / 2);
  await page.mouse.down();
  // Aim at the far edge of the target row so the pointer ends past the middle of the rows it must cross.
  const y = from.y > dest.y ? dest.y + 2 : dest.y + dest.height - 2;
  await page.mouse.move(from.x + 20, from.y + from.height / 2 + (y > from.y ? 12 : -12), { steps: 4 });
  await page.mouse.move(from.x + 20, y, { steps: 8 });
  await page.mouse.up();
}

test('order answer: drag with the pointer, then Check; right answers lock it', async ({ page }) => {
  await page.goto(ORDER_PAGE);
  const q = page.locator(SMALLEST_FIRST);
  await q.scrollIntoViewIfNeeded();
  expect(await orderOf(page, SMALLEST_FIRST)).toEqual(['380', '83', '803', '308']);
  await expect(q.locator('.ord-rule')).toHaveText('Top = smallest. Bottom = greatest.');
  await expect(q.locator('.ord-list')).toHaveAttribute('aria-label', 'Your order. Top = smallest. Bottom = greatest.');
  // While dragging, a thin line marks where it would land.
  const grab = q.locator('.ord-grab', { hasText: /^83$/ });
  const from = (await grab.boundingBox())!;
  const top = (await q.locator('.ord-item').first().boundingBox())!;
  await page.mouse.move(from.x + from.width / 2, from.y + from.height / 2);
  await page.mouse.down();
  await page.mouse.move(from.x + 20, top.y + 2, { steps: 8 });
  await expect(q.locator('.ord-drop-before')).toHaveCount(1);
  await page.mouse.up();
  await expect(q.locator('.ord-drop-before, .ord-drop-after')).toHaveCount(0);
  expect(await orderOf(page, SMALLEST_FIRST)).toEqual(['83', '380', '803', '308']);
  await expect(q.locator('.manip-say')).toContainText('83 moved to position 1 of 4. The order is now 83, 380, 803 and 308.');
  await dragRow(page, SMALLEST_FIRST, '803', 3);
  expect(await orderOf(page, SMALLEST_FIRST)).toEqual(['83', '380', '308', '803']);
  // A wrong arrangement is a normal wrong answer, with its own message from the page.
  await q.getByRole('button', { name: 'Check' }).click();
  await expect(q.locator('.q-feedback')).toContainText('308 has 0 tens and 380 has 8 tens');
  await expect(q).not.toHaveClass(/q-correct/);
  await dragRow(page, SMALLEST_FIRST, '308', 1);
  expect(await orderOf(page, SMALLEST_FIRST)).toEqual(['83', '308', '380', '803']);
  await q.getByRole('button', { name: 'Check' }).click();
  await expect(q).toHaveClass(/q-correct/);
  await expect(q.locator('.ord-grab').first()).toBeDisabled();
  await expect(q.locator('.solution')).toHaveClass(/open/);
});

test('order answer: with the keyboard alone (arrow keys and the Up and Down buttons), said in words', async ({ page }) => {
  await page.goto(ORDER_PAGE);
  const q = page.locator(GREATEST_FIRST);
  await q.scrollIntoViewIfNeeded();
  const say = q.locator('.manip-say');
  await expect(say).toHaveAttribute('aria-live', 'polite');
  expect(await orderOf(page, GREATEST_FIRST)).toEqual(['126', '612', '216', '261']);
  // Tab reaches the first number; its name says where it is and what to do.
  await page.locator(`${GREATEST_FIRST} .ord-grab`).first().focus();
  await expect(page.locator(`${GREATEST_FIRST} .ord-grab`).first()).toHaveAttribute('aria-label', '126, place 1 of 4');
  await page.keyboard.press('End');
  await expect(say).toHaveText('126 moved to position 4 of 4. The order is now 612, 216, 261 and 126.');
  await expect(page.locator(`${GREATEST_FIRST} .ord-grab`).last()).toBeFocused(); // focus follows the moved number
  await page.keyboard.press('ArrowUp'); // 126 above 261
  expect(await orderOf(page, GREATEST_FIRST)).toEqual(['612', '216', '126', '261']);
  // Tab to the Up button of 261 (the last row's Up) and press Enter; then Space on a Down button.
  await page.locator(`${GREATEST_FIRST} .ord-item`).last().locator('.ord-up').focus();
  await page.keyboard.press('Enter');
  expect(await orderOf(page, GREATEST_FIRST)).toEqual(['612', '216', '261', '126']);
  await expect(say).toContainText('261 moved to position 3 of 4');
  await page.locator(`${GREATEST_FIRST} .ord-item`).nth(1).locator('.ord-down').focus();
  await page.keyboard.press('Space');
  expect(await orderOf(page, GREATEST_FIRST)).toEqual(['612', '261', '216', '126']);
  // At an end, a move does nothing but says so.
  await page.locator(`${GREATEST_FIRST} .ord-item`).first().locator('.ord-up').focus();
  await expect(page.locator(`${GREATEST_FIRST} .ord-item`).first().locator('.ord-up')).toHaveAttribute('aria-disabled', 'true');
  await page.keyboard.press('Enter');
  expect(await orderOf(page, GREATEST_FIRST)).toEqual(['612', '261', '216', '126']);
  await expect(say).toHaveText('612 stays in position 1 of 4.');
  await page.keyboard.press('Enter'); // the same message twice is announced again
  await expect(say).toHaveText('612 stays in position 1 of 4.');
  // Check by keyboard.
  await q.getByRole('button', { name: 'Check' }).focus();
  await page.keyboard.press('Enter');
  await expect(q).toHaveClass(/q-correct/);
});

test('order answer: a slip written on the page gets its own message, any other mistake the usual nudge, and the clues still work', async ({ page }) => {
  await page.goto(ORDER_PAGE);
  const q = page.locator(GREATEST_FIRST);
  await q.scrollIntoViewIfNeeded();
  // Smallest first is the slip "126, 216, 261, 612": press the buttons until the column reads that.
  const press = async (value: string, direction: 'up' | 'down', times: number) => {
    for (let i = 0; i < times; i += 1) await q.locator('.ord-item', { has: page.locator('.ord-grab', { hasText: new RegExp(`^${value}$`) }) }).locator(`.ord-${direction}`).click({ timeout: 4000 });
  };
  await press('612', 'down', 2); // 126, 216, 261, 612
  expect(await orderOf(page, GREATEST_FIRST)).toEqual(['126', '216', '261', '612']);
  await q.getByRole('button', { name: 'Check' }).click();
  await expect(q.locator('.q-feedback')).toContainText('That list goes from smallest to greatest. We want greatest first.');
  await press('126', 'down', 3); // 216, 261, 612, 126
  await q.getByRole('button', { name: 'Check' }).click();
  await expect(q.locator('.q-feedback')).toContainText('Good, you are still trying. Here is a clue.');
  await expect(q.locator('.rungs li')).toHaveCount(1); // the second wrong answer opens it (docs/ks2-visual-challenges-plan.md)
  await expect(q.locator('.rungs li').first()).toContainText('Greatest first');
});

test('order answer: 44px targets on a phone, no sideways scroll, no third-party requests, axe light, dark and 320px', async ({ page }) => {
  const foreign: string[] = [];
  page.on('request', (r) => { if (!r.url().startsWith('http://localhost') && !r.url().startsWith('data:')) foreign.push(r.url()); });
  await page.setViewportSize({ width: 320, height: 800 });
  await page.goto(ORDER_PAGE);
  await page.locator(SMALLEST_FIRST).scrollIntoViewIfNeeded();
  for (const control of await page.locator(`${SMALLEST_FIRST} .ord-grab, ${SMALLEST_FIRST} .ord-up, ${SMALLEST_FIRST} .ord-down`).all()) {
    const box = (await control.boundingBox())!;
    expect(box.height, await control.innerText()).toBeGreaterThanOrEqual(44);
    expect(box.width).toBeGreaterThanOrEqual(44);
  }
  expect(await page.evaluate(() => document.documentElement.scrollWidth)).toBeLessThanOrEqual(320);
  await expect(page.locator(`${SMALLEST_FIRST} .q-input`)).toBeHidden();
  expect(await axe(page)).toEqual([]);
  await page.emulateMedia({ colorScheme: 'dark' });
  expect(await axe(page)).toEqual([]);
  expect(foreign).toEqual([]);
});

test('order answer: without the KS2 script the list is shown and the typed answer box still works', async ({ page }) => {
  await page.route('**/js/built/ks2.mjs*', (route) => route.abort());
  await page.goto(ORDER_PAGE);
  const q = page.locator(SMALLEST_FIRST);
  await expect(q.locator('.ord-list')).toHaveCount(0);
  await expect(q.locator('ul.order-items')).toBeVisible();
  await expect(q.locator('.q-input')).toBeVisible();
  await q.locator('.q-input').fill('83, 308, 380, 803');
  await q.getByRole('button', { name: 'Check' }).click();
  await expect(q).toHaveClass(/q-correct/);
});

test('order answer: touch (tap the Up and Down buttons) works on a tablet-sized screen', async ({ browser, baseURL }) => {
  const context = await browser.newContext({ hasTouch: true, viewport: { width: 768, height: 1024 }, baseURL });
  const page = await context.newPage();
  await page.goto(ORDER_PAGE);
  const q = page.locator(SMALLEST_FIRST);
  await q.scrollIntoViewIfNeeded();
  await q.locator('.ord-item').last().locator('.ord-up').tap();
  expect(await orderOf(page, SMALLEST_FIRST)).toEqual(['380', '83', '308', '803']);
  await context.close();
});

// ---------- tester review, 1 Dec 2026 ----------
test('the hub says "Coming soon" only while a mission is still coming soon', async ({ page }) => {
  await page.goto('/courses/ks2/');
  const comingSoonCards = await page.locator('.ks2-card', { hasText: 'Coming soon' }).count();
  await expect(page.locator('.ks2-note', { hasText: 'Coming soon' })).toHaveCount(comingSoonCards > 0 ? 1 : 0);
});

test('Escape closes an open number pad and puts focus back on its button', async ({ page }) => {
  await page.goto('/courses/ks2/y4-negative.html');
  const toggle = page.locator('.ks2-pad-toggle').first();
  await toggle.click();
  await expect(toggle).toHaveAttribute('aria-expanded', 'true');
  const firstKey = page.locator('.ks2-pad:not([hidden]) .ks2-key').first();
  await firstKey.focus();
  await page.keyboard.press('Escape');
  await expect(toggle).toHaveAttribute('aria-expanded', 'false');
  await expect(toggle).toBeFocused();
  await expect(page.locator('.ks2-pad:not([hidden])')).toHaveCount(0);
});

// ---------- Years 3 and 4 read like they are for children (decision, 1 Dec 2026) ----------
test('Year 3 and 4 missions open in a child’s words; Years 5 and 6 keep the fuller wording', async ({ page }) => {
  for (const mission of ['y3-compare-order', 'y4-negative']) {
    await page.goto(`/courses/ks2/${mission}.html`);
    const top = page.locator('main');
    await expect(top).not.toContainText('pyramid');
    await expect(top).not.toContainText('Get this secure');
    await expect(top).not.toContainText('"Last time"');
    await expect(page.locator('#bys-title')).toHaveText('Before you start');
    await expect(page.locator('.ks2-sticker-panel')).toContainText(/Next: ".+", \d+ questions? to go\./);
    await expect(page.locator('.words-strip')).toContainText('Tap a teal word to see what it means.');
    await expect(page.locator('.ks2-sticker-panel')).not.toContainText('Finish every question');
  }
  await page.goto('/courses/ks2/y3-compare-order.html');
  await expect(page.locator('.bys.unlocks')).toContainText('When you are good at this, you can try:');
  await page.goto('/courses/ks2/y3-ready.html'); // the very first mission: nothing underneath it
  await expect(page.locator('.bys:not(.unlocks)')).toContainText('you can start straight away');
  await expect(page.locator('main')).not.toContainText('pyramid');
  await page.goto('/courses/ks2/y5-percentages.html');
  await expect(page.locator('#bys-title')).toHaveText('Before you start: what this stands on');
  await expect(page.locator('.ks2-sticker-panel')).toContainText('Finish every question except the Challenge to win this sticker.');
});

// Step 3 of docs/clue-c-plan.md (22 Dec 2026): the talk-it-through clue links back to the worked example and helps the listener.
test('the KS2 talk-it-through clue has a look-back link that moves focus to the worked example, and a fold-out for the listener', async ({ page }) => {
  await page.goto('/courses/ks2/y6-equations.html');
  const q = page.locator('.q', { hasText: 'How many pairs have 3x + 2y = 26?' });
  const help = q.locator('.btn-stuck');
  while (!(await q.locator('.duck-rung').isVisible())) await help.click();
  const clue = q.locator('.duck-rung');
  await clue.getByRole('link', { name: 'Look back at the worked example' }).click();
  await expect(page.locator('.worked:focus')).toHaveCount(1);
  await clue.getByText('If you are the one listening').click();
  await expect(clue.locator('.duck-listener')).toContainText('Please do not give the answer');
  await expect(clue.locator('.duck-listener .duck-listener-q')).toHaveCount(4);
});
