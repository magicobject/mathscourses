import AxeBuilder from '@axe-core/playwright';
import type { Page } from '@playwright/test';
import { test, expect } from './support/fixtures';

// The Further Statistics "Goodness of fit for continuous models" page in a real browser: typed answers are marked as the
// page promises (a right answer is right, a value from a named slip gets its own message), the chi-squared table opens
// and can be reached by keyboard, the flour curve with its class lines and the observed-and-expected tube bars are drawn,
// the page fits 320px with no sideways scroll, and it is accessible light and dark with the table open. Every answer, wrong
// value, critical value and solution number is recomputed in test-unit/fstats-goodness-of-fit-continuous.test.mjs.
const PAGE_PATH = '/courses/further-statistics/goodness-of-fit-continuous.html';
const TAGS = ['wcag2a', 'wcag2aa', 'wcag21a', 'wcag21aa'];

// the expected frequency of a class between two boundaries; X squared for four classes; a degrees-of-freedom value
const CLASS_FREQUENCY = '.q[data-answers="105"]';
const STATISTIC = '.q[data-answers="5.52"]';
const DEGREES_OF_FREEDOM = '.q[data-answers="7"]';

async function answer(page: Page, selector: string, typedAnswer: string) {
  const q = page.locator(selector);
  await q.getByLabel('Your answer').fill(typedAnswer);
  await q.getByRole('button', { name: 'Check' }).click();
  return q;
}

test.describe('the continuous goodness of fit page marks answers as it promises', () => {
  test.beforeEach(async ({ page }) => { await page.goto(PAGE_PATH); });

  test('the right answer is marked right', async ({ page }) => {
    await expect(await answer(page, CLASS_FREQUENCY, '105')).toHaveClass(/q-correct/);
    await expect(await answer(page, STATISTIC, '5.52')).toHaveClass(/q-correct/);
    await expect(await answer(page, DEGREES_OF_FREEDOM, '7')).toHaveClass(/q-correct/);
  });

  test('using the number expected below the upper boundary gets its own message', async ({ page }) => {
    const q = await answer(page, CLASS_FREQUENCY, '125');
    await expect(q).not.toHaveClass(/q-correct/);
    await expect(q.locator('.q-feedback')).toContainText('Take away the number expected below 2');
  });

  test('dividing by the observed frequency gets its own message', async ({ page }) => {
    const q = await answer(page, STATISTIC, '4.69');
    await expect(q).not.toHaveClass(/q-correct/);
    await expect(q.locator('.q-feedback')).toContainText('divides each squared gap');
  });

  test('forgetting the estimated rate gets its own message', async ({ page }) => {
    const q = await answer(page, DEGREES_OF_FREEDOM, '8');
    await expect(q).not.toHaveClass(/q-correct/);
    await expect(q.locator('.q-feedback')).toContainText('second constraint');
  });

  test('a multiple-choice question on combining explains a wrong choice, then marks the right one', async ({ page }) => {
    const q = page.locator('.q[data-type="mc"]', { hasText: 'The last two classes of a model expect 3.2 and 4.1' });
    await q.getByRole('button', { name: 'Leave the two small classes out' }).click();
    await expect(q.locator('.q-feedback.oops')).toContainText('no longer add up');
    await q.getByRole('button', { name: 'Join the last two classes, adding their expected and their observed frequencies' }).click();
    await expect(q).toHaveClass(/q-correct/);
  });
});

test.describe('the continuous goodness of fit page is well formed', () => {
  test('the chi-squared table is in a closed box that opens, and its region can be reached by keyboard', async ({ page }) => {
    await page.goto(PAGE_PATH);
    const box = page.locator('details', { has: page.locator('summary', { hasText: 'The table of the chi-squared distribution' }) });
    await expect(box).toHaveCount(1);
    await expect(box).not.toHaveAttribute('open', '');
    await box.locator('summary').click();
    const region = box.getByRole('region', { name: 'Chi-squared percentage points' });
    await expect(region).toBeVisible();
    await expect(region).toHaveAttribute('tabindex', '0');
    await region.focus();
    await expect(region).toBeFocused();
    await expect(region.locator('tbody tr').filter({ has: page.locator('th', { hasText: /^4$/ }) })).toContainText('9.488');
  });

  test('its figures are drawn: the darts, the flour curve with its four class lines, the observed and expected bars, and an open tail', async ({ page }) => {
    await page.goto(PAGE_PATH);
    await expect(page.locator('svg.graph-svg[data-figure="densityCurve"]')).toHaveCount(3);
    for (const boundary of ['485', '495', '505', '515']) await expect(page.locator(`svg.graph-svg [data-mark="${boundary}"]`)).toHaveCount(1);
    await expect(page.locator('svg.graph-svg .shaded-region[data-from="495"]')).toHaveCount(1);
    const bars = page.locator('svg.graph-svg[data-figure="comparisonBars"]');
    await expect(bars).toHaveCount(1);
    await expect(bars.locator('rect.stat-bar[data-observed]')).toHaveCount(5);
    await expect(bars.locator('rect.bar-hatch[data-expected]')).toHaveCount(5);
  });

  test('the page fits a 320px screen with no sideways scroll, light and dark, with the table open', async ({ page }) => {
    await page.setViewportSize({ width: 320, height: 640 });
    for (const scheme of ['light', 'dark'] as const) {
      await page.emulateMedia({ colorScheme: scheme });
      await page.goto(PAGE_PATH);
      await page.locator('summary', { hasText: 'The table of the chi-squared distribution' }).click();
      expect(await page.evaluate(() => document.documentElement.scrollWidth), scheme).toBeLessThanOrEqual(320);
    }
  });

  test('no axe violations, light and dark, at 320px, with the table open', async ({ page }) => {
    await page.setViewportSize({ width: 320, height: 640 });
    for (const scheme of ['light', 'dark'] as const) {
      await page.emulateMedia({ colorScheme: scheme });
      await page.goto(PAGE_PATH);
      await page.locator('summary', { hasText: 'The table of the chi-squared distribution' }).click();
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
