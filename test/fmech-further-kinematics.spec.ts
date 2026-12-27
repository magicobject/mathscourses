import AxeBuilder from '@axe-core/playwright';
import type { Page } from '@playwright/test';
import { test, expect } from './support/fixtures';

// The Further Mechanics "Acceleration that depends on velocity or displacement" page in a real browser: typed answers
// are marked as the page promises (a right answer is right, a value from a named slip gets its own message), the
// figures and the choosing table are drawn, the page fits 320px with no sideways scroll, and it is accessible light and
// dark. Every answer and wrong value is recomputed in test-unit/fmech-further-kinematics.test.mjs.
const PAGE_PATH = '/courses/further-mechanics/further-kinematics.html';
const TAGS = ['wcag2a', 'wcag2aa', 'wcag21a', 'wcag21aa'];

const HALF_LOST = '.q[data-answers="5.39"]';
const DV_DX_ONLY = '.q[data-answers="4"]:has-text("rising by 0.5 metres per second")';
const MODULUS = '.q[data-answers="11.0"]';
const MOTOR = '.q[data-answers="5.49"]';

async function answer(page: Page, selector: string, typedAnswer: string) {
  const q = page.locator(selector);
  await q.getByLabel('Your answer').fill(typedAnswer);
  await q.getByRole('button', { name: 'Check' }).click();
  return q;
}

test.describe('the further kinematics page marks answers as it promises', () => {
  test.beforeEach(async ({ page }) => { await page.goto(PAGE_PATH); });

  test('a speed to 3 significant figures is marked right', async ({ page }) => {
    await expect(await answer(page, HALF_LOST, '5.39')).toHaveClass(/q-correct/);
  });

  test('losing the half gets its own message', async ({ page }) => {
    const q = await answer(page, HALF_LOST, '4.36');
    await expect(q).not.toHaveClass(/q-correct/);
    await expect(q.locator('.q-feedback')).toContainText('loses the half');
  });

  test('taking dv/dx for the acceleration gets its own message', async ({ page }) => {
    const q = await answer(page, DV_DX_ONLY, '0.5');
    await expect(q).not.toHaveClass(/q-correct/);
    await expect(q.locator('.q-feedback')).toContainText('rise per metre');
    await expect(await answer(page, DV_DX_ONLY, '4')).toHaveClass(/q-correct/);
  });

  test('a dropped modulus sign gets its own message', async ({ page }) => {
    const q = await answer(page, MODULUS, '-11.0');
    await expect(q).not.toHaveClass(/q-correct/);
    await expect(q.locator('.q-feedback')).toContainText('modulus');
  });

  test('a constant-acceleration slip in the two-stage exam question gets its own message', async ({ page }) => {
    const q = await answer(page, MOTOR, '3.33');
    await expect(q).not.toHaveClass(/q-correct/);
    await expect(q.locator('.q-feedback')).toContainText('starting acceleration as constant');
    await expect(await answer(page, MOTOR, '5.49')).toHaveClass(/q-correct/);
  });

  test('a multiple-choice question explains a wrong option, then marks the right one', async ({ page }) => {
    const q = page.locator('.q[data-type="mc"]', { hasText: 'You want the distance it slides while its speed halves' });
    await q.getByRole('button', { name: /^The rate of change of velocity with time$/ }).click();
    await expect(q.locator('.q-feedback.oops')).toContainText('time taken, not the distance');
    await q.getByRole('button', { name: /because a distance is wanted/ }).click();
    await expect(q).toHaveClass(/q-correct/);
  });
});

test.describe('the further kinematics page is well formed', () => {
  test('the three graphs and the choosing table are drawn', async ({ page }) => {
    await page.goto(PAGE_PATH);
    await expect(page.locator('svg.graph-svg[data-figure="motionGraph"]')).toHaveCount(3);
    await expect(page.locator('svg.graph-svg[data-figure="speedByDistance"]')).toHaveCount(1);
    await expect(page.locator('table.data-table', { hasText: 'Which form of the acceleration to use' }).locator('tbody tr')).toHaveCount(4);
  });

  test('every figure label stays inside its picture at 320px', async ({ page }) => {
    await page.setViewportSize({ width: 320, height: 640 });
    await page.goto(PAGE_PATH);
    const outside = await page.evaluate(() => [...document.querySelectorAll('svg.graph-svg')].flatMap((svg) => {
      const box = svg.getBoundingClientRect();
      return [...svg.querySelectorAll('text')].filter((t) => {
        const r = t.getBoundingClientRect();
        return r.width > 0 && (r.left < box.left - 1 || r.right > box.right + 1 || r.top < box.top - 1 || r.bottom > box.bottom + 1);
      }).map((t) => `${svg.getAttribute('data-figure')}: ${t.textContent}`);
    }));
    expect(outside).toEqual([]);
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
