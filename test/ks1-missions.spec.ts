import { test, expect } from './support/fixtures';
import { violations } from './support/axe-violations';
import { readdirSync, existsSync } from 'node:fs';

// Every live KS1 mission page (a folder in src/book/ks1/missions/ with a page.html): it loads, the stage steps through
// to the sticker, a typed answer and a choose-one question are marked, and it is axe clean at 320px, light and dark.
const live = readdirSync('src/book/ks1/missions').filter((id) => existsSync(`src/book/ks1/missions/${id}/page.html`));

for (const id of live) {
  const path = `/courses/ks1/${id}.html`;

  test(`${path}: steps through to the sticker, marks a typed answer and a choice, and keeps its place`, async ({ page }) => {
    await page.goto(path);
    await expect(page.getByRole('heading', { level: 1 })).toHaveCount(1);
    await expect(page.getByText('Work in progress').first()).toBeVisible();
    const total = await page.locator('section.ks1-step').count();
    for (let step = 0; step < total - 1; step += 1) {
      for (const question of await page.locator('section.ks1-step:not([hidden]) .q').all()) {
        if (await question.getAttribute('data-type') === 'mc') {
          const options = question.locator('.mc-option');
          for (let i = 0; i < await options.count() && (await question.locator('.mc-option.is-right').count()) === 0; i += 1) await options.nth(i).click();
        } else {
          await question.getByLabel('Your answer').fill('987');
          await question.getByRole('button', { name: 'Check' }).click();
          await expect(question).not.toHaveClass(/q-correct/);
          await question.getByLabel('Your answer').fill(((await question.getAttribute('data-answers')) ?? '').split(';')[0]);
          await question.getByRole('button', { name: 'Check' }).click();
        }
        await expect(question).toHaveClass(/q-correct/);
      }
      await page.getByRole('button', { name: 'Next', exact: true }).click();
    }
    await expect(page.getByRole('heading', { level: 2, name: 'You did it!' })).toBeVisible();
    await page.reload();
    await expect(page.getByRole('heading', { level: 2, name: 'You did it!' })).toBeVisible();
  });

  test(`${path}: axe is clean at 320px on every step, light and dark, with no sideways scroll`, async ({ page }) => {
    for (const scheme of ['light', 'dark'] as const) {
      await page.emulateMedia({ colorScheme: scheme });
      await page.setViewportSize({ width: 320, height: 640 });
      await page.goto(path);
      await page.evaluate(() => localStorage.clear());
      await page.reload();
      const total = await page.locator('section.ks1-step').count();
      for (let step = 0; step < total; step += 1) {
        expect(await violations(page), `${scheme} step ${step}`).toEqual([]);
        expect(await page.evaluate(() => document.documentElement.scrollWidth)).toBeLessThanOrEqual(320);
        if (step < total - 1) await page.getByRole('button', { name: 'Next', exact: true }).click();
      }
    }
  });
}
