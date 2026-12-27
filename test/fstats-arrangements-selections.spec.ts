import AxeBuilder from '@axe-core/playwright';
import type { Page } from '@playwright/test';
import { test, expect } from './support/fixtures';

// The Further Statistics "Arrangements, selections and probability" page in a real browser: typed answers are marked as
// the page promises (a right answer is right, a value from a named slip gets its own message), the figures are drawn,
// the page fits 320px with no sideways scroll, and the page is accessible light and dark. Every answer, wrong value and
// solution number is recomputed in test-unit/fstats-arrangements-selections.test.mjs.
const PAGE_PATH = '/courses/further-statistics/arrangements-selections.html';
const TAGS = ['wcag2a', 'wcag2aa', 'wcag21a', 'wcag21aa'];

// nCr(11, 4); 8 people with two not next to each other; P(exactly 2 red) from 12 balls
const COMMITTEE = '.q[data-answers="330"]';
const APART = '.q[data-answers="30240"]';
const BALLS = '.q[data-answers="0.4773"]';

async function answer(page: Page, selector: string, typedAnswer: string) {
  const q = page.locator(selector);
  await q.getByLabel('Your answer').fill(typedAnswer);
  await q.getByRole('button', { name: 'Check' }).click();
  return q;
}

test.describe('the arrangements and selections page marks answers as it promises', () => {
  test.beforeEach(async ({ page }) => { await page.goto(PAGE_PATH); });

  test('the right answer is marked right', async ({ page }) => {
    await expect(await answer(page, COMMITTEE, '330')).toHaveClass(/q-correct/);
    await expect(await answer(page, BALLS, '0.4773')).toHaveClass(/q-correct/);
  });

  test('counting the order of a committee gets its own message', async ({ page }) => {
    const q = await answer(page, COMMITTEE, '7920');
    await expect(q).not.toHaveClass(/q-correct/);
    await expect(q.locator('.q-feedback')).toContainText('counts ordered choices');
  });

  test('giving the orders with two people together, for apart, gets its own message', async ({ page }) => {
    const q = await answer(page, APART, '10080');
    await expect(q).not.toHaveClass(/q-correct/);
    await expect(q.locator('.q-feedback')).toContainText('together');
  });

  test('leaving out the choice of the blue ball gets its own message', async ({ page }) => {
    const q = await answer(page, BALLS, '0.0955');
    await expect(q).not.toHaveClass(/q-correct/);
    await expect(q.locator('.q-feedback')).toContainText('choice of the blue ball');
  });

  test('a multiple-choice question explains a wrong option, then marks the right one', async ({ page }) => {
    const q = page.locator('.q[data-type="mc"]', { hasText: 'Which of these is a selection' });
    await q.getByRole('button', { name: /Giving gold, silver and bronze/ }).click();
    await expect(q.locator('.q-feedback.oops')).toContainText('medals differ');
    await q.getByRole('button', { name: /Choosing 3 of 10 people/ }).click();
    await expect(q).toHaveClass(/q-correct/);
  });
});

test.describe('the arrangements and selections page is well formed', () => {
  test('its figures are drawn: two rows of places to fill, a tree of orders, and orders counted more than once', async ({ page }) => {
    await page.goto(PAGE_PATH);
    await expect(page.locator('svg.graph-svg[data-figure="trialStrip"]')).toHaveCount(2);
    for (const kind of ['orderTree', 'alikePairs', 'blockOrders', 'countedTwice']) await expect(page.locator(`svg.graph-svg[data-figure="${kind}"]`), kind).toHaveCount(1);
    await expect(page.locator('svg.graph-svg[data-figure="trialStrip"] [data-outcome="?"]')).toHaveCount(8);
  });

  test('the page fits a 320px screen with no sideways scroll, light and dark', async ({ page }) => {
    await page.setViewportSize({ width: 320, height: 640 });
    for (const scheme of ['light', 'dark'] as const) {
      await page.emulateMedia({ colorScheme: scheme });
      await page.goto(PAGE_PATH);
      expect(await page.evaluate(() => document.documentElement.scrollWidth), scheme).toBeLessThanOrEqual(320);
    }
  });

  test('no axe violations, light and dark, at 320px', async ({ page }) => {
    await page.setViewportSize({ width: 320, height: 640 });
    for (const scheme of ['light', 'dark'] as const) {
      await page.emulateMedia({ colorScheme: scheme });
      await page.goto(PAGE_PATH);
      const results = await new AxeBuilder({ page }).withTags(TAGS).analyze();
      expect(results.violations.map((v) => `${v.id}: ${v.help} (${v.nodes.length}) ${v.nodes[0]?.target.join(' ')}`), scheme).toEqual([]);
    }
  });

  test('the page asks no other website for anything', async ({ page }) => {
    const outside: string[] = [];
    page.on('request', (request) => { if (!/^(http:\/\/(localhost|127\.0\.0\.1)|data:|blob:)/.test(request.url())) outside.push(request.url()); });
    await page.goto(PAGE_PATH);
    expect(outside).toEqual([]);
  });
});
