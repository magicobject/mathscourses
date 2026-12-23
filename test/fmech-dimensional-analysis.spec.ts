import AxeBuilder from '@axe-core/playwright';
import type { Page } from '@playwright/test';
import { test, expect } from './support/fixtures';
import { reloadFresh } from './support/reload-fresh';

// The Further Mechanics "Dimensional analysis" page in a real browser: typed powers are marked as the page promises
// (a right answer is right, a half typed as a fraction is right, a value from a named slip gets its own message), the
// figures are drawn, the page fits 320px with no sideways scroll, and the page is accessible light and dark. Every
// answer and wrong value is recomputed in test-unit/fmech-dimensional-analysis.test.mjs.
const PAGE_PATH = '/courses/further-mechanics/dimensional-analysis.html';
const TAGS = ['wcag2a', 'wcag2aa', 'wcag21a', 'wcag21aa'];

const RAINFALL = '.q[data-answers="-1"]:has-text("Rainfall is measured")';
const SPRING_POWER = '.q[data-answers="0.5"]:has-text("hangs on a spring")';
const WEIGHT_PER_VOLUME = '.q[data-answers="-2"]:has-text("weight per unit volume")';
const PRESSURE_DEPTH = '.q[data-answers="1"]:has-text("at depth")';
const BATTERY = '.q[data-answers="0"]:has-text("energy a battery stores")';
const PUMP_CONSTANT = '.q[data-answers="-7"]';

async function answer(page: Page, selector: string, typedAnswer: string) {
  const q = page.locator(selector);
  await q.getByLabel('Your answer').fill(typedAnswer);
  await q.getByRole('button', { name: 'Check' }).click();
  return q;
}

test.describe('the dimensional analysis page marks answers as it promises', () => {
  test.beforeEach(async ({ page }) => { await page.goto(PAGE_PATH); });

  test('a negative power is marked right', async ({ page }) => {
    await expect(await answer(page, RAINFALL, '-1')).toHaveClass(/q-correct/);
  });

  test('a lost minus sign gets its own message', async ({ page }) => {
    const q = await answer(page, RAINFALL, '1');
    await expect(q).not.toHaveClass(/q-correct/);
    await expect(q.locator('.q-feedback')).toContainText('negative');
  });

  test('a half is right typed as a decimal or as a fraction', async ({ page }) => {
    await expect(await answer(page, SPRING_POWER, '0.5')).toHaveClass(/q-correct/);
    await reloadFresh(page);
    await expect(await answer(page, SPRING_POWER, '1/2')).toHaveClass(/q-correct/);
  });

  test('multiplying where the definition divides gets its own message', async ({ page }) => {
    const q = await answer(page, WEIGHT_PER_VOLUME, '4');
    await expect(q).not.toHaveClass(/q-correct/);
    await expect(q.locator('.q-feedback')).toContainText('divided by the volume');
  });

  test('a force used for a pressure gets its own message', async ({ page }) => {
    const q = await answer(page, PRESSURE_DEPTH, '3');
    await expect(q).not.toHaveClass(/q-correct/);
    await expect(q.locator('.q-feedback')).toContainText('force divided by area');
  });

  test('a joule per kilogram: reading the power written on the kilogram gets its own message', async ({ page }) => {
    const q = await answer(page, BATTERY, '-1');
    await expect(q).not.toHaveClass(/q-correct/);
    await expect(q.locator('.q-feedback')).toContainText('They cancel');
    await expect(await answer(page, BATTERY, '0')).toHaveClass(/q-correct/);
  });

  test('the pump constant is M L^-7: multiplying by the flow rate cubed gets its own message', async ({ page }) => {
    const q = await answer(page, PUMP_CONSTANT, '11');
    await expect(q).not.toHaveClass(/q-correct/);
    await expect(q.locator('.q-feedback')).toContainText('flow rate cubed');
    await expect(await answer(page, PUMP_CONSTANT, '-7')).toHaveClass(/q-correct/);
  });

  test('a multiple-choice question explains a wrong option, then marks the right one', async ({ page }) => {
    const q = page.locator('.q[data-type="mc"]', { hasText: 'has been shown to be dimensionally consistent' });
    await q.getByRole('button', { name: /^It must be right$/ }).click();
    await expect(q.locator('.q-feedback.oops')).toContainText('wrong sign passes too');
    await q.getByRole('button', { name: /It might be right/ }).click();
    await expect(q).toHaveClass(/q-correct/);
  });
});

test.describe('the dimensional analysis page is well formed', () => {
  test('the figures are drawn', async ({ page }) => {
    await page.goto(PAGE_PATH);
    await expect(page.locator('svg.graph-svg[data-figure="dimensionChain"]')).toHaveCount(1);
    await expect(page.locator('svg.graph-svg[data-figure="dimensionBalance"]')).toHaveCount(1);
    await expect(page.locator('svg.graph-svg[data-figure="forceDiagram"]')).toHaveCount(1);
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
