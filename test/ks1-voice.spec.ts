import { test, expect } from './support/fixtures';
import { readdirSync, existsSync, readFileSync } from 'node:fs';

// The recorded narration of KS1 (docs/ks1-plan.md D3, "Voice"): every sentence a KS1 mission reads has a recording in the
// shared manifest, and each step with spoken lines has a Listen button that starts and stops.
const live = readdirSync('src/book/ks1/missions').filter((id) => existsSync(`src/book/ks1/missions/${id}/page.html`));

test('/courses/ks1/y1-bonds-10.html: a step Listen button starts and stops', async ({ page }) => {
  await page.goto('/courses/ks1/y1-bonds-10.html');
  const button = page.locator('section.ks1-step:not([hidden]) .ks1-listen');
  await expect(button).toHaveText('Listen');
  await button.click();
  await expect(button).toHaveText('Stop');
  await button.click();
  await expect(button).toHaveText('Listen');
});

test('every KS1 mission sentence has a recording', async ({ page }) => {
  const manifest = JSON.parse(readFileSync('public/audio/book/manifest.json', 'utf8')) as Record<string, string>;
  const missing: string[] = [];
  for (const id of live) {
    await page.goto(`/courses/ks1/${id}.html`);
    const units = await page.evaluate(async () => (await import('/js/book-audio.mjs')).speechUnits(document) as { hash: string; text: string }[]);
    expect(units.length, `${id} has spoken lines`).toBeGreaterThan(0);
    for (const unit of units) if (!manifest[unit.hash]) missing.push(`${id}: ${unit.text}`);
  }
  expect(missing, 'a new or edited mission: run the steps in docs/ks1-plan.md, "Giving a mission its voice"').toEqual([]);
});
