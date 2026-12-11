import { test, expect } from './support/fixtures';

// The checker reads the unit a question asks for from the question's own words as the page shows them,
// where the question number sits in front of the first word and a Listen button follows the last full stop.
test.describe('the unit a question asks for, in the real page', () => {
  test('"150 hours" is not accepted for "Change 2.5 hours into minutes", "150 minutes" is', async ({ page }) => {
    await page.goto('/courses/gcse/compound-measures.html');
    const question = page.locator('.q', { hasText: 'Change 2.5 hours into minutes.' });
    await expect(question).toHaveCount(1);
    const box = question.getByLabel('Your answer');

    await box.fill('150 hours');
    await question.getByRole('button', { name: 'Check' }).click();
    await expect(question.locator('.q-feedback')).toContainText('Check the unit');
    await expect(question).not.toHaveClass(/q-correct/);

    await box.fill('150 minutes');
    await question.getByRole('button', { name: 'Check' }).click();
    await expect(question.locator('.q-feedback')).toHaveClass(/ok/);
    await expect(question).toHaveClass(/q-correct/);
  });

  test('a plain "150" is accepted too', async ({ page }) => {
    await page.goto('/courses/gcse/compound-measures.html');
    const question = page.locator('.q', { hasText: 'Change 2.5 hours into minutes.' });
    await question.getByLabel('Your answer').fill('150');
    await question.getByRole('button', { name: 'Check' }).click();
    await expect(question).toHaveClass(/q-correct/);
  });
});
