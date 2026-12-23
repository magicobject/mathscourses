import AxeBuilder from '@axe-core/playwright';
import { test, expect } from './support/fixtures';

// What is special to Foundations and proof (/university/foundations.html). The checks every subject page shares are in
// university.spec.ts.
const PATH = '/university/foundations.html';

test.describe(PATH, () => {
  test(`${PATH} opens with the puzzle, answers a slip with help, and accepts the right answer`, async ({ page }) => {
    await page.goto(PATH);
    await expect(page.locator('main h2').first()).toHaveText(/A puzzle to start with/);
    const puzzle = page.locator('.q').first();
    await puzzle.locator('.q-input').fill('340');
    await puzzle.getByRole('button', { name: 'Check' }).click();
    await expect(puzzle.locator('.q-feedback')).toContainText('You doubled 170');
    await puzzle.locator('.q-input').fill('85');
    await puzzle.getByRole('button', { name: 'Check' }).click();
    await expect(puzzle.locator('.q-feedback')).not.toContainText('You doubled 170');
  });

  test(`${PATH} shows a word's meaning and picture in a pop-up, with no axe violations while it is open`, async ({ page }) => {
    await page.goto(PATH);
    await page.locator('.key a.term', { hasText: 'injective' }).click();
    const popUp = page.locator('.term-pop');
    await expect(popUp).toContainText('different inputs always give different outputs');
    await expect(popUp.locator('svg')).toBeVisible();
    const results = await new AxeBuilder({ page }).withTags(['wcag2a', 'wcag2aa', 'wcag21a', 'wcag21aa']).analyze();
    expect(results.violations.map((violation) => violation.id)).toEqual([]);
  });
});
