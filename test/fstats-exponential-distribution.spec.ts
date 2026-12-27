import AxeBuilder from '@axe-core/playwright';
import type { Page } from '@playwright/test';
import { test, expect } from './support/fixtures';
import { openFresh } from './support/reload-fresh';

// The Further Statistics "exponential distribution" page in a real browser: typed answers are marked as the page
// promises (a right answer is right as a decimal or a fraction, and a value from a named slip gets its own message),
// both figures are drawn, the page fits 320px with no sideways scroll and every formula fits, and it is accessible
// light and dark. Every answer, wrong value and solution number is recomputed in
// test-unit/fstats-exponential-distribution.test.mjs.
const PAGE_PATH = '/courses/further-statistics/exponential-distribution.html';
const TAGS = ['wcag2a', 'wcag2aa', 'wcag21a', 'wcag21aa'];

// a chance of waiting longer; a mean; a variance
const PROBABILITY = '.q[data-answers="0.301"]';
const MEAN = '.q[data-answers="6.25;25/4"]';
const VARIANCE = '.q[data-answers="0.390625;25/64"]';

async function answer(page: Page, selector: string, typedAnswer: string) {
  const q = page.locator(selector).first();
  await q.getByLabel('Your answer').fill(typedAnswer);
  await q.getByRole('button', { name: 'Check' }).click();
  return q;
}

test.describe('the exponential distribution page marks answers as it promises', () => {
  test.beforeEach(async ({ page }) => { await page.goto(PAGE_PATH); });

  test('the right answer is marked right, as a decimal or a fraction', async ({ page }) => {
    await expect(await answer(page, PROBABILITY, '0.301')).toHaveClass(/q-correct/);
    await openFresh(page, PAGE_PATH);
    await expect(await answer(page, MEAN, '6.25')).toHaveClass(/q-correct/);
    await expect(await answer(page, VARIANCE, '25/64')).toHaveClass(/q-correct/);
  });

  test('giving the chance of waiting less, in place of more, gets its own message', async ({ page }) => {
    const q = await answer(page, PROBABILITY, '0.699');
    await expect(q).not.toHaveClass(/q-correct/);
    await expect(q.locator('.q-feedback')).toContainText('more than 8');
  });

  test('giving the rate in place of the mean gets its own message', async ({ page }) => {
    const q = await answer(page, MEAN, '0.16');
    await expect(q).not.toHaveClass(/q-correct/);
    await expect(q.locator('.q-feedback')).toContainText('one over the rate');
  });

  test('giving one over the rate for the variance gets its own message', async ({ page }) => {
    const q = await answer(page, VARIANCE, '0.625');
    await expect(q).not.toHaveClass(/q-correct/);
    await expect(q.locator('.q-feedback')).toContainText('squared');
  });

  test('a multiple-choice question explains a wrong choice, then marks the right one', async ({ page }) => {
    const q = page.locator('.q[data-type="mc"]', { hasText: 'Ann says' });
    await q.getByRole('button', { name: /^Nothing: the mean of an exponential wait is its rate$/ }).click();
    await expect(q.locator('.q-feedback.oops')).toContainText('shorter');
    await q.getByRole('button', { name: /^The mean is one over the rate/ }).click();
    await expect(q).toHaveClass(/q-correct/);
  });
});

test.describe('the exponential distribution page is well formed', () => {
  test('its figures are drawn: the calls on a time line, two densities, and the tail for lack of memory', async ({ page }) => {
    await page.goto(PAGE_PATH);
    const timeLines = page.locator('svg.graph-svg[data-figure="eventLine"]');
    await expect(timeLines).toHaveCount(1);
    await expect(timeLines.first().locator('.event-mark')).toHaveCount(9);
    const curves = page.locator('svg.graph-svg[data-figure="densityCurve"]');
    await expect(curves).toHaveCount(5);
    await expect(page.locator('svg.graph-svg[data-figure="emptyWindow"]')).toHaveCount(1);
    await expect(curves.first()).toHaveAttribute('data-curves', '2');
    await expect(page.locator('svg.graph-svg[aria-labelledby="exponential-distribution-tail-t exponential-distribution-tail-d"]').locator('.shaded-region')).toHaveCount(1);
    await expect(curves.last()).toHaveAttribute('data-curves', '3');
  });

  test('the page fits a 320px screen with no sideways scroll, and every formula fits its column, light and dark', async ({ page }) => {
    await page.setViewportSize({ width: 320, height: 640 });
    for (const scheme of ['light', 'dark'] as const) {
      await page.emulateMedia({ colorScheme: scheme });
      await page.goto(PAGE_PATH);
      expect(await page.evaluate(() => document.documentElement.scrollWidth), scheme).toBeLessThanOrEqual(320);
      const tooWide = await page.evaluate(() => [...document.querySelectorAll('main math')]
        .filter((m) => m.getBoundingClientRect().width > 288)
        .map((m) => m.getAttribute('alttext')));
      expect(tooWide, scheme).toEqual([]);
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
