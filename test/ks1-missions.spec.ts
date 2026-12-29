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
    await expect(page.getByText('Work in progress')).toHaveCount(0);
    await expect(page.locator('meta[name="robots"]')).toHaveCount(0); // open and indexed (owner decision, 29 Dec 2026)
    // The stage shows one question at a time: answer the typed or choose-one question on show, then press Next, to the end.
    const nextButton = page.getByRole('button', { name: 'Next', exact: true });
    const screens = await page.locator('section.ks1-step').count() + await page.locator('.q, .ks1-q').count();
    let answered = 0;
    for (let screen = 0; screen < screens && await nextButton.isEnabled(); screen += 1) {
      const question = page.locator('section.ks1-step:not([hidden]) .q:not([hidden])').first();
      if (await question.count()) {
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
        answered += 1;
      }
      // A step with several questions shows which one is on: one dot is "now" or, once right, "done".
      const dots = page.locator('section.ks1-step:not([hidden]) .ks1-q-dots li');
      if (await dots.count()) await expect(page.locator('section.ks1-step:not([hidden]) .ks1-q-dots li[aria-current="step"]')).toHaveCount(1);
      await nextButton.click();
    }
    expect(answered, 'every typed and choose-one question was reached').toBe(await page.locator('.q').count());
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
      // Every screen: each step, and each question of a step (they come one at a time).
      const nextButton = page.getByRole('button', { name: 'Next', exact: true });
      const screens = await page.locator('section.ks1-step').count() + await page.locator('.q, .ks1-q').count();
      for (let screen = 0; screen < screens; screen += 1) {
        expect(await violations(page), `${scheme} screen ${screen}`).toEqual([]);
        expect(await page.evaluate(() => document.documentElement.scrollWidth)).toBeLessThanOrEqual(320);
        if (await nextButton.isDisabled()) break;
        await nextButton.click();
      }
      await expect(nextButton, 'the walk reached the last screen').toBeDisabled();
    }
  });
}
