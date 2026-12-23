// KS3 UX review, round 3a (9 Dec 2026): S1, S7, S9, C5, C6, C7 of docs/ks3-ux-review-2026-12-09.md.
// Run on its own with `npx playwright test ks3-ux-round3a`.
import AxeBuilder from '@axe-core/playwright';
import type { Page } from '@playwright/test';
import { test, expect } from './support/fixtures';
import { openFresh } from './support/reload-fresh';

const HUB = '/courses/ks3/';
const PLOTTER_UNIT = '/courses/ks3/y9-line-equations.html';
const NEGATIVES_UNIT = '/courses/ks3/y7-negatives-calc.html';
const OPTIONAL_UNIT = '/courses/ks3/y9-surds.html';
const TAGS = ['wcag2a', 'wcag2aa', 'wcag21a', 'wcag21aa'];
const STORE = 'mc-ks3-v1';

const axeViolations = async (page: Page) => (await new AxeBuilder({ page }).withTags(TAGS).analyze()).violations.map((v) => `${v.id}: ${v.help} ${v.nodes[0]?.target.join(' ')}`);
const saveProgress = (page: Page, done: Record<string, boolean>) => page.addInitScript(([key, value]) => window.localStorage.setItem(key as string, JSON.stringify({ done: value })), [STORE, done] as const);
const box = async (page: Page, selector: string) => (await page.locator(selector).first().boundingBox())!;

// ---------- S1: the graph plotter keeps its controls on screen ----------

test('S1: at 1280px the plotter controls sit beside the graph and all of it fits on one screen', async ({ page }) => {
  await page.setViewportSize({ width: 1280, height: 800 });
  await page.goto(PLOTTER_UNIT);
  await page.locator('.gp-wrap').first().scrollIntoViewIfNeeded();
  const graph = await box(page, '.gp-wrap');
  for (const selector of ['.gp-input', '.gp-trace']) {
    const control = await box(page, selector);
    expect(control.x, `${selector} is right of the graph`).toBeGreaterThanOrEqual(graph.x + graph.width - 1);
    expect(control.y, `${selector} is on screen`).toBeGreaterThanOrEqual(0);
    expect(control.y + control.height, `${selector} is on screen`).toBeLessThanOrEqual(800);
  }
  expect(graph.y + graph.height, 'the whole graph is on screen').toBeLessThanOrEqual(800);
  expect(graph.height).toBeLessThanOrEqual(460);
});

test('S1: on a phone the controls come above the graph, and the graph is no taller than 60% of the screen', async ({ page }) => {
  await page.setViewportSize({ width: 320, height: 480 });
  await page.goto(PLOTTER_UNIT);
  const graph = await box(page, '.gp-wrap');
  for (const selector of ['.gp-input', '.gp-trace']) expect((await box(page, selector)).y, `${selector} is above the graph`).toBeLessThan(graph.y);
  expect(graph.height).toBeLessThanOrEqual(480 * 0.6 + 1);
  expect(await page.evaluate(() => document.documentElement.scrollWidth)).toBeLessThanOrEqual(320);
});

test('S1: at 899px (just under the wide layout) the controls are still above the graph', async ({ page }) => {
  await page.setViewportSize({ width: 899, height: 700 });
  await page.goto(PLOTTER_UNIT);
  expect((await box(page, '.gp-input')).y).toBeLessThan((await box(page, '.gp-wrap')).y);
});

test('S1: the plotter still works and is axe-clean, light and dark, at 320 and 1280', async ({ page }) => {
  for (const width of [320, 1280]) {
    await page.setViewportSize({ width, height: 800 });
    for (const scheme of ['light', 'dark'] as const) {
      await page.emulateMedia({ colorScheme: scheme });
      await openFresh(page, PLOTTER_UNIT);
      const tool = page.locator('.manip[data-manip="graph-plotter"]').first();
      await tool.locator('.gp-input').first().fill('3');
      await expect(tool.locator('.gp-equation')).toContainText('3x');
      expect(await axeViolations(page), `${scheme} ${width}px`).toEqual([]);
    }
  }
});

// ---------- S9: symbol keys ----------

const keysOf = (page: Page, questionNumber: number) => page.locator('.q-live').nth(questionNumber - 1).locator('.sym-btn').allTextContents();

test('S9: a question shows only the keys its answer can use, and "-" only when a negative is possible', async ({ page }) => {
  await page.goto(NEGATIVES_UNIT);
  expect(await keysOf(page, 1), 'the answer -2 needs only the minus').toEqual(['-']);
  expect(await keysOf(page, 2), 'the answer 3.45 is a decimal, so the point and fraction bar').toEqual(['-', '/', '.']);
});

for (const width of [320, 1280]) {
  test(`S9: at ${width}px the keys are shown before the box is touched, and nothing moves when it takes focus`, async ({ page }) => {
    await page.setViewportSize({ width, height: 800 });
    await page.goto(NEGATIVES_UNIT);
    const question = page.locator('.q-live').first();
    await question.scrollIntoViewIfNeeded();
    await expect(question.locator('.sym-row')).toHaveCSS('visibility', 'visible');
    await expect(question.locator('.sym-btn').first()).toBeVisible();
    const before = { form: await question.locator('.q-form').boundingBox(), card: await question.boundingBox(), key: await question.locator('.sym-btn').first().boundingBox() };
    await question.locator('input.q-input').focus();
    await question.locator('input.q-input').blur();
    await question.locator('input.q-input').focus();
    const after = { form: await question.locator('.q-form').boundingBox(), card: await question.boundingBox(), key: await question.locator('.sym-btn').first().boundingBox() };
    expect(after.form!.height).toBe(before.form!.height);
    expect(after.card!.height).toBe(before.card!.height);
    expect(after.key!.y).toBe(before.key!.y);
    expect(before.key!.height, 'a 44px tap target').toBeGreaterThanOrEqual(44);
    expect(before.key!.width, 'a 44px tap target').toBeGreaterThanOrEqual(44);
  });
}

test('S9: a key still types its symbol into the box', async ({ page }) => {
  await page.goto(NEGATIVES_UNIT);
  const question = page.locator('.q-live').first();
  await question.locator('input.q-input').fill('2');
  await question.locator('.sym-btn', { hasText: '-' }).click();
  await expect(question.locator('input.q-input')).toHaveValue('2-');
});

test('S9: other courses narrow their keys the same way (owner decision, 22 Dec 2026)', async ({ page }) => {
  await page.goto('/courses/gcse/fractions.html');
  const first = page.locator('.q-live', { has: page.locator('.sym-btn') }).first();
  expect(await first.locator('.sym-btn').allTextContents()).toEqual(['/', '.']);
});

test('S9: the key row is axe-clean at 320px, light and dark', async ({ page }) => {
  await page.setViewportSize({ width: 320, height: 800 });
  for (const scheme of ['light', 'dark'] as const) {
    await page.emulateMedia({ colorScheme: scheme });
    await page.goto(NEGATIVES_UNIT);
    await page.locator('.q-live input.q-input').nth(1).focus();
    expect(await axeViolations(page), scheme).toEqual([]);
  }
});

// ---------- S7: the hub shows where to start and what is done ----------

test('S7: with no saved progress the hub says where to start, and no card claims to be started or done', async ({ page }) => {
  await page.goto(HUB);
  await expect(page.locator('.ks3-start-here')).toContainText('Not sure where to start?');
  await expect(page.locator('.ks3-start-here a')).toHaveAttribute('href', 'y7-ready.html');
  await expect(page.locator('[data-unit="y7-ready"] .ks3-progress')).toHaveText('Start here');
  await expect(page.locator('.ks3-progress[data-state="started"], .ks3-progress[data-state="done"]')).toHaveCount(0);
});

test('S7: saved answers mark a card Started, and answering every core question marks it Done', async ({ page }) => {
  await page.goto(HUB);
  const core = await page.locator('[data-unit="y7-place-value-decimals"]').getAttribute('data-questions');
  const everyQuestion: Record<string, boolean> = {};
  for (let n = 1; n <= Number(core); n += 1) everyQuestion[`y7-place-value-decimals-${n}`] = true;
  const progress: Record<string, boolean> = { ...everyQuestion, 'y7-negatives-calc-1': true };
  await saveProgress(page, progress);
  await page.reload();
  await expect(page.locator('[data-unit="y7-place-value-decimals"] .ks3-progress')).toHaveText('Done');
  await expect(page.locator('[data-unit="y7-negatives-calc"] .ks3-progress')).toHaveText('Started');
  await expect(page.locator('[data-unit="y7-solve-linear"] .ks3-progress')).toHaveCount(0);
  await expect(page.locator('[data-unit="y7-ready"] .ks3-progress')).toHaveCount(0);
  // Where to start now picks up the unit that is started.
  await expect(page.locator('.ks3-start-here')).toContainText('Pick up where you left off');
  await expect(page.locator('.ks3-start-here a')).toHaveAttribute('href', 'y7-negatives-calc.html');
  await expect(page.locator('.ks3-progress-summary')).toContainText('1 unit done');
});

test('S7: optional questions are not needed for Done', async ({ page }) => {
  await page.goto(HUB);
  const card = page.locator('[data-unit="y9-surds"]');
  const [total, coreRanges] = [Number(await card.getAttribute('data-questions')), await card.getAttribute('data-core')];
  const coreNumbers = coreRanges!.split(',').flatMap((part) => { const [from, to = from] = part.split('-').map(Number); return Array.from({ length: to - from + 1 }, (_, i) => from + i); });
  expect(coreNumbers.length, 'surds has optional questions').toBeLessThan(total);
  await saveProgress(page, Object.fromEntries(coreNumbers.map((n) => [`y9-surds-${n}`, true])));
  await page.reload();
  await expect(card.locator('.ks3-progress')).toHaveText('Done');
});

test('S7: nothing is sent anywhere, and a damaged store is ignored', async ({ page }) => {
  const outside: string[] = [];
  page.on('request', (request) => { if (!request.url().startsWith('http://localhost')) outside.push(request.url()); });
  await page.addInitScript((key) => window.localStorage.setItem(key, '{not json'), STORE);
  await page.goto(HUB);
  await expect(page.locator('[data-unit="y7-ready"] .ks3-progress')).toHaveText('Start here');
  expect(outside).toEqual([]);
});

test('S7: the first row of cards is on the first screen at 1280x800', async ({ page }) => {
  await page.setViewportSize({ width: 1280, height: 800 });
  await page.goto(HUB);
  const card = await box(page, '.ks3-card');
  expect(card.y + 80, 'the top of the first card is on screen').toBeLessThanOrEqual(800);
});

// A wider fallback font (Linux CI uses DejaVu Sans where Windows has Segoe UI) wraps more lines above the cards: the first card must still be on the first screen.
const WIDE_FONT = '* { font-family: Verdana, "DejaVu Sans", sans-serif !important; }';
for (const [width, height, limit] of [[1280, 800, 720], [320, 640, 700]] as const) {
  for (const withProgress of [false, true]) {
    test(`S7: with a wide font ${withProgress ? 'and saved progress ' : ''}the first card is on the first ${width}x${height} screen`, async ({ page }) => {
      if (withProgress) await saveProgress(page, { 'y7-ready-1': true, 'y7-negatives-calc-1': true });
      await page.setViewportSize({ width, height });
      await page.goto(HUB);
      await page.addStyleTag({ content: WIDE_FONT });
      const card = await box(page, '.ks3-card');
      expect(card.y, `first card top (px) at ${width}px`).toBeLessThanOrEqual(limit);
    });
  }
}

test('S7: the hub is axe-clean with progress shown, light and dark, at 320 and 1280', async ({ page }) => {
  await saveProgress(page, { 'y7-ready-1': true, 'y7-negatives-calc-1': true });
  for (const width of [320, 1280]) {
    await page.setViewportSize({ width, height: 800 });
    for (const scheme of ['light', 'dark'] as const) {
      await page.emulateMedia({ colorScheme: scheme });
      await page.goto(HUB);
      await expect(page.locator('.ks3-progress[data-state="started"]').first()).toBeVisible();
      expect(await axeViolations(page), `${scheme} ${width}px`).toEqual([]);
      expect(await page.evaluate(() => document.documentElement.scrollWidth)).toBeLessThanOrEqual(width);
    }
  }
});

// ---------- C5: year chips ----------

test('C5: the year chips have a visible "Jump to:" label, 44px chips and each year\'s own colour', async ({ page }) => {
  await page.emulateMedia({ colorScheme: 'light' });
  await page.goto(HUB);
  await expect(page.locator('.ks3-years .ks3-jump-label')).toHaveText('Jump to:');
  const chip = (year: number) => page.locator(`.ks3-years a[href="#year-${year}"]`);
  for (const year of [7, 8, 9]) expect((await chip(year).boundingBox())!.height).toBeGreaterThanOrEqual(44);
  const colours = async () => Promise.all([7, 8, 9].map((year) => chip(year).evaluate((el) => { const s = getComputedStyle(el); return [s.borderTopColor, s.color]; })));
  expect(await colours()).toEqual([['rgb(11, 103, 112)', 'rgb(27, 35, 48)'], ['rgb(47, 79, 162)', 'rgb(27, 35, 48)'], ['rgb(138, 58, 122)', 'rgb(27, 35, 48)']]);
  await page.emulateMedia({ colorScheme: 'dark' });
  expect(await colours()).toEqual([['rgb(108, 208, 214)', 'rgb(238, 241, 246)'], ['rgb(159, 182, 255)', 'rgb(238, 241, 246)'], ['rgb(232, 165, 218)', 'rgb(238, 241, 246)']]);
});

// ---------- C6: check-ups ----------

test('C6: "Ready for Year 7?" and "Ready for GCSE?" are labelled Check-up, not Number, and the Number filter still shows them', async ({ page }) => {
  await page.goto(HUB);
  await expect(page.locator('[data-unit="y7-ready"] .ks3-strand')).toHaveText('Check-up');
  await expect(page.locator('[data-unit="y9-ready-gcse"] .ks3-strand')).toHaveText('Check-up');
  await expect(page.locator('[data-unit="y7-negatives-calc"] .ks3-strand')).toHaveText('Number');
  await page.getByRole('button', { name: 'Number', exact: true }).click();
  await expect(page.locator('.ks3-filter-status')).toContainText('Number units');
  await expect(page.locator('[data-unit="y7-ready"]')).toBeVisible();
});

// ---------- C7: "Finished?" says how many questions are core ----------
// Optional: a question in a section whose heading says so, or one that says "Optional, GCSE topic" itself (owner decision, 22 Dec 2026).

test('C7: "Finished?" says how many of the questions finish the unit, and counts only core ones for "Unit complete"', async ({ page }) => {
  await page.goto(OPTIONAL_UNIT);
  const total = await page.locator('.q-live').count();
  const optional = await page.locator('.q-live').evaluateAll((questions) => questions.filter((q) => /optional/i.test(q.closest('section')?.querySelector('h2')?.textContent ?? '') || (q.querySelector('.qtext')?.textContent ?? '').includes('Optional, GCSE topic')).length);
  expect(optional).toBeGreaterThan(0);
  const state = page.locator('[data-ks3-finish-state]');
  await expect(state).toHaveText(`0 of ${total} questions answered so far. ${total - optional} core questions finish the unit; the other ${optional} are optional.`);
});

test('C7: "Push it!" questions are optional, so only the rest finish the unit', async ({ page }) => {
  await page.goto(NEGATIVES_UNIT);
  const total = await page.locator('.q-live').count();
  const extra = await page.locator('section[data-push] .q-live').count();
  expect(extra).toBeGreaterThan(0);
  await expect(page.locator('[data-ks3-finish-state]')).toHaveText(`0 of ${total} questions answered so far. ${total - extra} core questions finish the unit; the other ${extra} are optional.`);
});

test('C7: a unit with no optional questions says every question counts', async ({ page }) => {
  // Every live unit has some optional questions now, so the page is served with all its questions marked core.
  await page.route(`**${NEGATIVES_UNIT}`, async (route) => {
    const response = await route.fetch();
    await route.fulfill({ response, body: (await response.text()).replace(/data-core="[^"]*"/, 'data-core="1-99"') });
  });
  await page.goto(NEGATIVES_UNIT);
  const total = await page.locator('.q-live').count();
  await expect(page.locator('[data-ks3-finish-state]')).toHaveText(`0 of ${total} questions answered so far. Every question counts towards finishing the unit.`);
});

test('C7: answering every core question (not the optional ones) says the unit is complete', async ({ page }) => {
  const done: Record<string, boolean> = {};
  await page.goto(OPTIONAL_UNIT);
  const ids = await page.locator('.q-live').evaluateAll((questions) => questions.map((q) => ({ id: (q as HTMLElement).dataset.qid!, optional: /optional/i.test(q.closest('section')?.querySelector('h2')?.textContent ?? '') || (q.querySelector('.qtext')?.textContent ?? '').includes('Optional, GCSE topic') })));
  for (const { id, optional } of ids) if (!optional) done[id] = true;
  await saveProgress(page, done);
  await page.reload();
  await expect(page.locator('[data-ks3-finish-state]')).toContainText('Unit complete. You have answered every core question.');
});
