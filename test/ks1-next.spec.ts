import { test, expect } from '@playwright/test';
import { openOptions } from './support/ks1-options';

const PAGE = '/courses/ks1/y1-one-more-less.html';

test(`${PAGE}: "Press Next" is said only while there is a Next button`, async ({ page }) => {
  await page.goto(PAGE);
  const words = page.getByText('Press Next to go on.', { exact: true });
  await expect(words).toBeVisible();
  await expect(page.getByRole('button', { name: 'Next', exact: true })).toBeVisible();
  await openOptions(page);
  await page.getByRole('button', { name: 'Show the whole page' }).click();
  await expect(page.getByRole('button', { name: 'Next', exact: true })).toBeHidden();
  await expect(page.getByText(/press Next/i).filter({ visible: true })).toHaveCount(0);
  await expect(page.getByText('Play as long as you like.', { exact: true })).toBeVisible();
  await page.getByRole('button', { name: 'Show one step at a time' }).click();
  await expect(words).toBeVisible();
});

for (const theme of ['light', 'dark'] as const) {
  test(`${PAGE}: a right answer is marked in green with a tick (${theme})`, async ({ page }) => {
    await page.emulateMedia({ colorScheme: theme });
    await page.goto(PAGE);
    await openOptions(page);
    await page.getByRole('button', { name: 'Show the whole page' }).click();
    const question = page.locator('.q', { hasText: 'What is 1 more than 8?' });
    await question.getByLabel('Your answer').fill('9');
    await question.getByRole('button', { name: 'Check' }).click();
    const feedback = question.locator('.q-feedback.ok');
    await expect(feedback).toBeVisible();
    const green = theme === 'light' ? 'rgb(21, 112, 47)' : 'rgb(123, 224, 160)';
    await expect(feedback).toHaveCSS('color', green);
    await expect(feedback).toHaveCSS('border-top-color', green);
    await expect(question).toHaveCSS('border-top-color', green);
  });
}
