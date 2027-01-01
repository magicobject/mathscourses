// Pictures of a method in KS3 worked examples and worked answers (docs/ks3-authoring.md, "A picture of the method").
// Label size, overlaps and sideways scroll are checked for every KS3 page in test/ks3-layout.spec.ts.
import { test, expect } from './support/fixtures';
import { violations } from './support/axe-violations';

const UNITS = ['y8-ratio-proportion', 'y8-compound-units', 'y8-money-interest', 'y8-expand-binomials', 'y9-factorise'];

test('/courses/ks3/y8-compound-units.html shows a question\'s ratio table with its worked answer, and not before', async ({ page }) => {
  await page.goto('/courses/ks3/y8-compound-units.html');
  const question = page.locator('.q').nth(5); // 42 kilometres in 30 minutes
  const picture = question.getByRole('img', { name: 'A ratio table' });
  await expect(question.locator('.see-fig')).toHaveCount(1);
  await expect(picture).toBeHidden();
  await question.locator('input.q-input').fill('1.4');
  await question.getByRole('button', { name: 'Check' }).click();
  await expect(question.locator('.q-feedback')).not.toBeEmpty();
  await expect(picture).toBeHidden();
  await question.locator('input.q-input').fill('84');
  await question.getByRole('button', { name: 'Check' }).click();
  await expect(question).toHaveClass(/q-correct/);
  await expect(picture).toBeVisible();
});

test('/courses/ks3/y8-expand-binomials.html gives an empty grid to finish, and the full one under Check my answer', async ({ page }) => {
  await page.goto('/courses/ks3/y8-expand-binomials.html');
  const example = page.locator('.worked.faded').first();
  await expect(example.getByRole('img', { name: 'A grid to fill in' })).toBeVisible();
  const full = example.getByRole('img', { name: 'A multiplication grid' });
  await expect(full).toBeHidden();
  await example.getByText('Check my answer').click();
  await expect(full).toBeVisible();
});

for (const id of UNITS) {
  test(`/courses/ks3/${id}.html passes axe with every picture showing, in light and dark`, async ({ page }) => {
    await page.setViewportSize({ width: 320, height: 800 });
    for (const colorScheme of ['light', 'dark'] as const) {
      await page.emulateMedia({ colorScheme });
      await page.goto(`/courses/ks3/${id}.html`);
      await expect(page.locator('.q-form').first()).toBeVisible();
      await page.evaluate(() => {
        document.querySelectorAll('.q .solution').forEach((solution) => solution.classList.add('open'));
        document.querySelectorAll<HTMLDetailsElement>('details.check-line').forEach((fold) => { fold.open = true; });
      });
      await expect(page.locator('.see-fig svg').first()).toBeVisible();
      expect(await page.evaluate(() => document.documentElement.scrollWidth)).toBeLessThanOrEqual(320);
      expect(await violations(page)).toEqual([]);
    }
  });
}
