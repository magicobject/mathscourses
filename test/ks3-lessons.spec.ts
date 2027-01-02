import { existsSync, readdirSync, readFileSync } from 'node:fs';
import { join } from 'node:path';
import { test, expect } from './support/fixtures';
import { inChunks } from './support/chunks';
import { violations } from './support/axe-violations';

// The KS3 teacher lesson plans (docs/ks3-lesson-plans-plan.md). What a browser adds: printing, contrast, width, requests.
// Links, headings and slides are checked in test-unit/ks3-lessons.test.mjs.
const UNITS = join(__dirname, '..', 'src', 'book', 'ks3', 'units');
const FOLDER = '/courses/ks3/lessons/';
const PLANS: string[] = readdirSync(UNITS).filter((id) => existsSync(join(UNITS, id, 'lessons.mjs')))
  .flatMap((id) => (readFileSync(join(UNITS, id, 'lessons.mjs'), 'utf8').match(/^ {4}skills:/gm) ?? []).map((_, i) => `${FOLDER}${id}-${i + 1}.html`));

for (const chunk of inChunks(PLANS, Math.ceil(PLANS.length / 9))) {
  test(`KS3 lesson plans print on two sides of A4, in text that can be read, and ask for nothing from another site (${chunk.label})`, async ({ page }) => {
    const outside: string[] = [];
    page.on('request', (request) => { if (!request.url().startsWith('http://localhost')) outside.push(request.url()); });
    for (const path of chunk.items) {
      await page.goto(path);
      await expect(page.locator('main h1')).toBeVisible();
      await page.emulateMedia({ media: 'print' });
      const pdf = await page.pdf({ format: 'A4', printBackground: true });
      const sides = (pdf.toString('latin1').match(/\/Type\s*\/Page[^s]/g) ?? []).length;
      expect(sides, path).toBeLessThanOrEqual(2);
      // 9.5pt is 12.67px. Raised powers are smaller on purpose.
      const smallest = await page.$$eval('main.lesson-plan :is(p, li, h3, h4)', (els) => Math.min(...els.filter((el) => (el as HTMLElement).offsetParent).map((el) => parseFloat(getComputedStyle(el).fontSize))));
      expect(smallest, path).toBeGreaterThanOrEqual(12.66);
      await page.emulateMedia({ media: 'screen' });
    }
    expect(outside).toEqual([]);
  });

  test(`KS3 lesson plans pass axe and fit a 320px screen, light and dark (${chunk.label})`, async ({ page }) => {
    await page.setViewportSize({ width: 320, height: 800 });
    for (const path of chunk.items) {
      for (const colorScheme of ['light', 'dark'] as const) {
        await page.emulateMedia({ colorScheme });
        await page.goto(path);
        expect(await violations(page), `${path} ${colorScheme}`).toEqual([]);
        expect(await page.evaluate(() => document.documentElement.scrollWidth), `${path} ${colorScheme}: no sideways scroll`).toBeLessThanOrEqual(320);
      }
    }
  });
}

test('the KS3 lesson plans index passes axe, and is reached from the Teachers page, the KS3 guide and the scheme of work', async ({ page }) => {
  await page.goto('/teachers.html');
  await page.getByRole('link', { name: /^See the KS3 lesson plans/ }).click();
  await expect(page.locator('h1')).toHaveText('KS3 lesson plans');
  await expect(page.locator('.lesson-list > li')).toHaveCount(PLANS.length);
  expect(await violations(page)).toEqual([]);
  await page.goto('/courses/ks3/teachers.html');
  await expect(page.locator('main a[href*="lessons"]').first()).toBeVisible();
  await page.goto('/courses/ks3/scheme.html');
  await page.getByRole('link', { name: '3 lesson plans for Rounding and estimating' }).click();
  await expect(page).toHaveURL(/lessons\/(index(\.html)?)?#y7-rounding-estimating/);
});

test('a worksheet link on a KS3 plan shows only those questions on the unit page', async ({ page }) => {
  await page.goto(`${FOLDER}y7-rounding-estimating-2.html`);
  await page.getByRole('link', { name: /^Questions 12-19 only/ }).click();
  await expect(page).toHaveURL(/y7-rounding-estimating(\.html)?\?q=12-19/);
  await expect(page.locator('.q:visible')).toHaveCount(8);
});
