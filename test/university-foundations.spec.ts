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

  test(`${PATH} marks the digits of the last puzzle so they can be seen and heard, and opens two clues then an answer`, async ({ page }) => {
    await page.goto(PATH);
    const boxed = page.locator('.uni-decimals b');
    await expect(boxed).toHaveText(['5', '4', '3', '2']);
    for (const digit of await boxed.all()) await expect(digit).toHaveCSS('outline-style', 'solid');
    await expect(page.locator('.uni-decimals .sr-only')).toHaveCount(4);
    const lefts = await page.locator('.uni-decimals li').evaluateAll((rows) => rows.map((row) => Math.round(row.getBoundingClientRect().left)));
    expect(new Set(lefts).size, 'the numbers line up').toBe(1);

    const folds = page.locator('details.uni-puzzle-help');
    await expect(folds.locator('summary')).toHaveText(['Clue A', 'Clue B', 'Show one way to build it']);
    await expect(page.getByText('0.4555')).toBeHidden();
    for (const summary of await folds.locator('summary').all()) await summary.click();
    await expect(page.getByText('0.4555')).toBeVisible();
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
