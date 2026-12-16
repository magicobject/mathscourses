import AxeBuilder from '@axe-core/playwright';
import type { Page } from '@playwright/test';
import { test, expect } from './support/fixtures';

// The Further Mechanics "Work and impulse from a variable force" page in a real browser: typed answers are marked as
// the page promises (a right answer is right, a value from a named slip gets its own message), the force graphs are
// drawn, the page fits 320px with no sideways scroll, and the page is accessible light and dark. Every answer, wrong
// value and solution number is recomputed in test-unit/fmech-variable-force-work.test.mjs.
const PAGE_PATH = '/courses/further-mechanics/variable-force-work.html';
const TAGS = ['wcag2a', 'wcag2aa', 'wcag21a', 'wcag21aa'];

// forces in steps; an integral with the limits; the integral taken as the speed; an impulse used as a work done
const STEPS = '.q[data-answers="126"]';
const SIX_X_SQUARED = '.q[data-answers="14"]:not([data-marks])';
const SPEED_AFTER_WORK = '.q[data-answers="2.83"]';
const SORTED_BY_TIME = '.q[data-answers="11"]';

async function answer(page: Page, selector: string, typedAnswer: string) {
  const q = page.locator(selector);
  await q.getByLabel('Your answer').fill(typedAnswer);
  await q.getByRole('button', { name: 'Check' }).click();
  return q;
}

test.describe('the variable force page marks answers as it promises', () => {
  test.beforeEach(async ({ page }) => { await page.goto(PAGE_PATH); });

  test('the right answer is marked right', async ({ page }) => {
    await expect(await answer(page, STEPS, '126')).toHaveClass(/q-correct/);
  });

  test('using the last force for the whole distance gets its own message', async ({ page }) => {
    const q = await answer(page, STEPS, '90');
    await expect(q).not.toHaveClass(/q-correct/);
    await expect(q.locator('.q-feedback')).toContainText('last force');
  });

  test('limits the wrong way round get their own message', async ({ page }) => {
    const q = await answer(page, SIX_X_SQUARED, '-14');
    await expect(q).not.toHaveClass(/q-correct/);
    await expect(q.locator('.q-feedback')).toContainText('wrong way round');
  });

  test('taking the work done as the speed gets its own message', async ({ page }) => {
    const q = await answer(page, SPEED_AFTER_WORK, '8');
    await expect(q).not.toHaveClass(/q-correct/);
    await expect(q.locator('.q-feedback')).toContainText('work-energy principle');
  });

  test('using an impulse with kinetic energy gets its own message', async ({ page }) => {
    const q = await answer(page, SORTED_BY_TIME, '4.69');
    await expect(q).not.toHaveClass(/q-correct/);
    await expect(q.locator('.q-feedback')).toContainText('use momentum');
  });

  test('the work-from-distance question with F = 4x + 5 marks 5.74 right and names the impulse slip', async ({ page }) => {
    const q = await answer(page, '.q[data-answers="5.74"]', '16.5');
    await expect(q).not.toHaveClass(/q-correct/);
    await expect(q.locator('.q-feedback')).toContainText('treats the integral as an impulse');
    await q.getByLabel('Your answer').fill('5.74');
    await q.getByRole('button', { name: 'Check' }).click();
    await expect(q).toHaveClass(/q-correct/);
  });

  test('a sorting question explains a wrong choice, then marks the right one', async ({ page }) => {
    const q = page.locator('.q[data-type="mc"]', { hasText: 'acts for 2 seconds on a particle at rest' });
    await q.getByRole('button', { name: /Either: both give the same speed/ }).click();
    await expect(q.locator('.q-feedback.oops')).toContainText('not interchangeable');
    await q.getByRole('button', { name: /for the impulse, then the impulse-momentum principle/ }).click();
    await expect(q).toHaveClass(/q-correct/);
  });
});

test.describe('the variable force page is well formed', () => {
  test('the force graphs are drawn, against distance and against time', async ({ page }) => {
    await page.goto(PAGE_PATH);
    await expect(page.locator('svg.graph-svg[data-figure="forceGraph"][data-kind="force-distance"]')).toHaveCount(8);
    await expect(page.locator('svg.graph-svg[data-figure="forceGraph"][data-kind="force-time"]')).toHaveCount(3);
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
