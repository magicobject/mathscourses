import { test, expect } from './support/fixtures';
import { openOptions } from './support/ks1-options';
import { violations } from './support/axe-violations';
import { faintText } from './support/faint-text';
import type { Locator, Page } from '@playwright/test';

// Marked questions in the dark: the words of an answered question must stay readable. The other KS1 axe test only looks at
// unanswered steps. Dark comes from the device setting (ks1.css also has a data-theme="dark" block, which nothing on the
// site sets today), and "Tinted page" in Reading options can be on at the same time.
const WAYS = ['device', 'theme', 'tinted'] as const;

async function openDark(page: Page, id: string, way: (typeof WAYS)[number]) {
  await page.emulateMedia({ colorScheme: way === 'theme' ? 'light' : 'dark' });
  await page.goto(`/courses/ks1/${id}.html`);
  if (way === 'theme') await page.evaluate(() => { document.documentElement.dataset.theme = 'dark'; });
  if (way === 'tinted') await page.evaluate(() => document.documentElement.classList.add('read-tint'));
  // Every step shown at once, so each question can be answered where it is.
  await page.addStyleTag({ content: '.ks1-step[hidden]{display:block !important}' });
  // "Show the whole page" also puts every question of a step on show (the stage shows one at a time).
  await openOptions(page);
  await page.getByRole('button', { name: 'Show the whole page' }).click();
}

async function check(page: Page, question: Locator, state: string) {
  await page.mouse.move(0, 0);
  if (!state.startsWith('clues')) await expect(question.locator('.q-feedback'), state).not.toBeEmpty();
  expect.soft(await faintText(question), state).toEqual([]);
}

for (const way of WAYS) {
  test(`/courses/ks1/y1-bonds-5.html: every marked state is readable in the dark (${way})`, async ({ page }) => {
    await openDark(page, 'y1-bonds-5', way);

    const choice = page.locator('.q[data-type="mc"]').first();
    await choice.locator('.mc-option[data-why], .mc-option').filter({ hasText: '3 and 3' }).click();
    await check(page, choice, 'wrong choice');
    await choice.locator('.mc-option').filter({ hasText: '3 and 2' }).click();
    await expect(choice.locator('.mc-option.is-right')).toHaveCount(1);
    await check(page, choice, 'right choice');

    const typed = page.locator('.q[data-mode="value"]').first();
    await typed.getByLabel('Your answer').fill('4');
    await typed.getByRole('button', { name: 'Check' }).click();
    await check(page, typed, 'wrong typed answer');
    const clue = typed.getByRole('button', { name: /clue/i });
    while (await clue.isVisible() && await clue.isEnabled()) await clue.click();
    await check(page, typed, 'clues open');
    await typed.getByLabel('Your answer').fill('3');
    await typed.getByRole('button', { name: 'Check' }).click();
    await expect(typed).toHaveClass(/q-correct/);
    await check(page, typed, 'right typed answer');

    const claim = page.locator('.ks1-q[data-ks1-answer="claim"]').first();
    await claim.locator('.ks1-q-choice').filter({ hasText: /never|no/i }).first().click();
    await claim.getByRole('button', { name: 'Check' }).click();
    await expect(claim.locator('.q-feedback')).not.toBeEmpty();
    await claim.getByRole('button', { name: /clue/i }).click();
    await check(page, claim, 'wrong claim');

    expect(await violations(page), 'axe on the answered page').toEqual([]);
  });
}
