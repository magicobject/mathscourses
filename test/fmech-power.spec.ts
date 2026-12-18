import AxeBuilder from '@axe-core/playwright';
import type { Page } from '@playwright/test';
import { test, expect } from './support/fixtures';

// The Further Mechanics "Power" page in a real browser: typed answers are marked as the page promises (a right answer is
// right, a value from a named slip gets its own message), the figures are drawn, the page fits 320px with no sideways
// scroll, and the page is accessible light and dark. Every answer, wrong value and solution number is recomputed in
// test-unit/fmech-power.test.mjs.
const PAGE_PATH = '/courses/further-mechanics/power.html';
const TAGS = ['wcag2a', 'wcag2aa', 'wcag21a', 'wcag21aa'];

// a work and time; kilowatts; a hill; a deceleration with its sign; a pump
const MOTOR_POWER = '.q[data-answers="300"]';
const PUMP_KILOWATTS = '.q[data-answers="30000"]';
const CAR_ON_HILL = '.q[data-answers="32.9"]';
const SLOWING_CAR = '.q[data-answers="-0.333"]';
const WATER_PUMP = '.q[data-answers="3480"]';

async function answer(page: Page, selector: string, typedAnswer: string) {
  const q = page.locator(selector);
  await q.getByLabel('Your answer').fill(typedAnswer);
  await q.getByRole('button', { name: 'Check' }).click();
  return q;
}

test.describe('the power page marks answers as it promises', () => {
  test.beforeEach(async ({ page }) => { await page.goto(PAGE_PATH); });

  test('the right answer is marked right', async ({ page }) => {
    await expect(await answer(page, MOTOR_POWER, '300')).toHaveClass(/q-correct/);
  });

  test('multiplying the work by the time gets its own message', async ({ page }) => {
    const q = await answer(page, MOTOR_POWER, '187500');
    await expect(q).not.toHaveClass(/q-correct/);
    await expect(q.locator('.q-feedback')).toContainText('divided by the time');
  });

  test('using kilowatts as if they were watts gets its own message', async ({ page }) => {
    const q = await answer(page, PUMP_KILOWATTS, '30');
    await expect(q).not.toHaveClass(/q-correct/);
    await expect(q.locator('.q-feedback')).toContainText('kilowatt is 1000 watts');
  });

  test('leaving the part of the weight out on a hill gets its own message', async ({ page }) => {
    const q = await answer(page, CAR_ON_HILL, '5');
    await expect(q).not.toHaveClass(/q-correct/);
    await expect(q.locator('.q-feedback')).toContainText('part of the weight along the hill');
  });

  test('a slowing down written with the wrong sign says why the sign matters', async ({ page }) => {
    const q = await answer(page, SLOWING_CAR, '0.333');
    await expect(q).not.toHaveClass(/q-correct/);
    await expect(q.locator('.q-feedback')).toContainText('negative');
  });

  test('leaving out the kinetic energy given to the water gets its own message', async ({ page }) => {
    const q = await answer(page, WATER_PUMP, '3230');
    await expect(q).not.toHaveClass(/q-correct/);
    await expect(q.locator('.q-feedback')).toContainText('kinetic energy');
  });

  test('a close answer that is not the key is not marked right', async ({ page }) => {
    await expect(await answer(page, CAR_ON_HILL, '32.8')).not.toHaveClass(/q-correct/);
    await expect(await answer(page, CAR_ON_HILL, '32.90')).toHaveClass(/q-correct/);
  });

  test('a multiple-choice question explains a wrong option, then marks the right one', async ({ page }) => {
    const q = page.locator('.q[data-type="mc"]', { hasText: 'Machine A does 600 joules' });
    await q.getByRole('button', { name: /Machine B has the greater power/ }).click();
    await expect(q.locator('.q-feedback.oops')).toContainText('twice as long');
    await q.getByRole('button', { name: /Machine A has the greater power/ }).click();
    await expect(q).toHaveClass(/q-correct/);
  });
});

test.describe('the power page is well formed', () => {
  test('the figures are drawn', async ({ page }) => {
    await page.goto(PAGE_PATH);
    await expect(page.locator('svg.graph-svg[data-figure="forceDiagram"]')).toHaveCount(2);
    await expect(page.locator('svg.graph-svg[data-figure="inclinedPlane"]')).toHaveCount(2);
    await expect(page.locator('svg.graph-svg[data-figure="forceGraph"][data-kind="force-speed"]')).toHaveCount(1);
  });

  test('the lesson on hills is marked for AQA AS students and links to Inclined planes', async ({ page }) => {
    await page.goto(PAGE_PATH);
    await expect(page.getByText('AQA AS students can leave out this lesson')).toBeVisible();
    await expect(page.getByRole('link', { name: 'Inclined planes' }).first()).toHaveAttribute('href', '../a-level-mechanics/inclined-planes.html');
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
