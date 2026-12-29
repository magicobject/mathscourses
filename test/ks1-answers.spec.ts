import { test, expect } from './support/fixtures';
import { violations } from './support/axe-violations';

// The KS1 answer types (/courses/ks1/answers-preview.html): find every one (property), build it, and what do you think (claim).
// The preview is noindex and unlinked. The marking rules themselves are in test-unit/ks1-answers.test.mjs.
const PAGE = '/courses/ks1/answers-preview.html';
const next = (page: import('@playwright/test').Page) => page.getByRole('button', { name: 'Next', exact: true }).click();

test('/courses/ks1/answers-preview.html: a property question accepts every way, counts the ones found and solves when all seven are found', async ({ page }) => {
  await page.goto(PAGE);
  const question = page.locator('.ks1-q[data-ks1-answer="property"]');
  const feedback = question.locator('.q-feedback');
  const more1 = question.getByRole('button', { name: 'Move one to part 1', exact: true });
  const more2 = question.getByRole('button', { name: 'Move one to part 2', exact: true });
  const check = question.getByRole('button', { name: 'Check', exact: true });
  await check.click();
  await expect(feedback).toHaveText('Make your answer first.'); // the starting state is not an answer
  await more1.click();
  await more2.click();
  await check.click();
  await expect(feedback).toHaveText('Well done! You have 1 of 7.');
  await expect(feedback).toHaveClass(/ok/);
  await expect(question.locator('.ks1-q-found')).toHaveText('You have: 3 add 3');
  await check.click();
  await expect(feedback).toHaveText('You have that one. Try another.');
  await expect(question).not.toHaveClass(/q-correct/);
  for (let i = 0; i < 3; i += 1) { await more1.click(); await check.click(); }
  await expect(feedback).toHaveText('Well done! You have 4 of 7.');
  for (let i = 0; i < 5; i += 1) { await more2.click(); await check.click(); }
  await expect(feedback).toHaveText('Well done! You have 6 of 7.');
  await more2.click();
  await check.click();
  await expect(feedback).toHaveText('Well done! You have all 7.');
  await expect(question).toHaveClass(/q-correct/);
  await expect(check).toBeDisabled();
  await expect(feedback).toBeFocused(); // focus stays on the page when Check switches off
  await expect(question.locator('.solution')).toBeVisible();
  await expect(page.locator('.ks1-star').first()).toHaveAttribute('data-state', 'done');
  await expect(question.locator('.ks1-q-found')).toHaveText('You have: 3 add 3, 4 add 2, 5 add 1, 6 add 0, 2 add 4, 1 add 5, 0 add 6');
});

test('/courses/ks1/answers-preview.html: clues come one at a time and the last one runs out', async ({ page }) => {
  await page.goto(PAGE);
  const question = page.locator('.ks1-q[data-ks1-answer="property"]');
  const clue = question.getByRole('button', { name: 'Clue', exact: true });
  await expect(question.locator('.ladder li:visible')).toHaveCount(0);
  await clue.click();
  await expect(question.locator('.ladder li:visible')).toHaveCount(1);
  await question.getByRole('button', { name: 'Another clue' }).click();
  await question.getByRole('button', { name: 'Another clue' }).click();
  await expect(question.locator('.ladder li:visible')).toHaveCount(3);
  await expect(question.getByRole('button', { name: 'No more clues' })).toBeDisabled();
});

test('/courses/ks1/answers-preview.html: a build is marked by what the tool holds, with the author\'s message for a near miss', async ({ page }) => {
  await page.goto(PAGE);
  await next(page);
  const question = page.locator('.ks1-q[data-ks1-answer="build"]');
  const feedback = question.locator('.q-feedback');
  const check = question.getByRole('button', { name: 'Check', exact: true });
  await check.click();
  await expect(feedback).toHaveText('Make your answer first.');
  for (let place = 1; place <= 6; place += 1) await question.getByRole('button', { name: `Place ${place} of 10` }).click();
  await check.click();
  await expect(feedback).toHaveText('Have another go. That is 1 less. Put on 1 more.');
  await expect(feedback).toHaveClass(/oops/);
  await question.getByRole('button', { name: 'Place 7 of 10' }).click();
  await check.click();
  await expect(feedback).toHaveText('Well done! That is right.');
  await expect(question).toHaveClass(/q-correct/);
  await expect(page.locator('.ks1-star').nth(1)).toHaveAttribute('data-state', 'done');
});

test('/courses/ks1/answers-preview.html: a claim needs the verdict, then an example that shows it, and choices work by keyboard', async ({ page }) => {
  await page.goto(PAGE);
  await next(page); await next(page);
  const question = page.locator('.ks1-q[data-ks1-answer="claim"]').first();
  const feedback = question.locator('.q-feedback');
  const check = question.getByRole('button', { name: 'Check', exact: true });
  await check.click();
  await expect(feedback).toHaveText('Choose one first.');
  await question.getByRole('radio', { name: 'No, not once' }).check();
  await check.click();
  await expect(feedback).toHaveText('Have another go. Look at each one.');
  await question.getByRole('radio', { name: 'Yes, every time' }).check();
  await check.click();
  await expect(feedback).toHaveText('Now pick one that shows it.');
  await expect(feedback).toHaveClass(/nearly/);
  await question.getByRole('radio', { name: '8 + 0 = 8' }).check();
  await check.click();
  await expect(feedback).toHaveText('Well done! That is right.');
  await expect(question).toHaveClass(/q-correct/);
  await expect(question.getByRole('radio', { name: 'Yes, every time' })).toBeDisabled();
  // the second claim: one tab stop for a group, arrow keys move inside it, and the author's message for a wrong verdict shows
  const second = page.locator('.ks1-q[data-ks1-answer="claim"]').nth(1);
  for (let presses = 0; presses < 6 && !(await second.isVisible()); presses += 1) await next(page); // one question on show at a time
  const first = second.getByRole('radio', { name: 'Yes, every time' });
  await first.focus();
  await first.check();
  await second.getByRole('button', { name: 'Check', exact: true }).click();
  await expect(second.locator('.q-feedback')).toHaveText('Have another go. Look at 3.');
  await second.getByRole('radio', { name: 'Yes, every time' }).focus();
  await page.keyboard.press('ArrowDown');
  await expect(second.getByRole('radio', { name: 'Some of the time' })).toBeChecked();
  await second.getByRole('button', { name: 'Check', exact: true }).click();
  await expect(second.locator('.q-feedback')).toHaveText('Now pick one that shows it.');
  await second.getByRole('radio', { name: 'The number 3' }).check();
  await second.getByRole('button', { name: 'Check', exact: true }).click();
  await expect(second).toHaveClass(/q-correct/);
});

test('/courses/ks1/answers-preview.html: with scripts off the examples and clues are on the page in words', async ({ browser }) => {
  const context = await browser.newContext({ javaScriptEnabled: false });
  const page = await context.newPage();
  await page.goto(PAGE);
  await expect(page.locator('.manip-fallback').first()).toBeVisible();
  await expect(page.locator('.ks1-examples').first()).toBeVisible();
  await expect(page.locator('.ks1-q[data-ks1-answer="property"] .ladder li').first()).toBeVisible();
  await context.close();
});

test('/courses/ks1/answers-preview.html: targets are 56px, nothing scrolls sideways at 320px, and axe is clean in light and dark, after answering', async ({ page }) => {
  for (const scheme of ['light', 'dark'] as const) {
    await page.emulateMedia({ colorScheme: scheme });
    await page.setViewportSize({ width: 320, height: 640 });
    await page.goto(PAGE);
    for (let step = 0; step < 6; step += 1) { // a step's questions come one at a time, so there are more screens than steps
      const question = page.locator('section.ks1-step:not([hidden]) .ks1-q:not([hidden])').first();
      if (await question.count()) {
        await question.getByRole('button', { name: 'Check', exact: true }).click();
        for (const control of await question.locator('button:not(.listen), .ks1-q-choice').all()) {
          const box = await control.boundingBox();
          if (box) expect(box.height, `${scheme} step ${step} control height`).toBeGreaterThanOrEqual(56);
        }
        const clue = question.getByRole('button', { name: 'Clue', exact: true });
        if (await clue.count()) await clue.click();
      }
      await page.waitForTimeout(100);
      expect(await violations(page), `${scheme} step ${step}`).toEqual([]);
      expect(await page.evaluate(() => document.documentElement.scrollWidth), `${scheme} step ${step}: no sideways scroll`).toBeLessThanOrEqual(320);
      const nextButton = page.getByRole('button', { name: 'Next', exact: true });
      if (await nextButton.isDisabled()) break;
      await nextButton.click();
    }
    await page.evaluate(() => localStorage.clear());
  }
});

test('/courses/ks1/answers-preview.html: is noindex, is not in the sitemap and makes no request to another site', async ({ page, request }) => {
  const outside: string[] = [];
  page.on('request', (r) => { if (/^https?:/.test(r.url()) && !/localhost|127\.0\.0\.1/.test(r.url())) outside.push(r.url()); });
  await page.goto(PAGE);
  await expect(page.locator('meta[name="robots"]')).toHaveAttribute('content', /noindex/);
  await page.locator('.ks1-q .ks1-q-check').first().click();
  expect(outside).toEqual([]);
  const sitemap = await (await request.get('/sitemap.xml')).text();
  expect(sitemap).not.toContain('answers-preview');
  await page.evaluate(() => localStorage.clear());
});

// Owner's decisions, 22 Dec 2026: at KS1 the duck clue is spoken only (no typing), with two short prompts.
test('/courses/ks1/answers-preview.html: the duck clue shows the duck and two spoken prompts, with nothing to type', async ({ page }) => {
  await page.goto(PAGE);
  const duckClue = page.locator('.ks1-duck-clue').first();
  await expect(duckClue.locator('svg.ks1-duck')).toHaveCount(1);
  await expect(duckClue.locator('.ks1-duck-words p')).toHaveText(['Say what you know.', 'Or tell a friend.'].map((line) => line));
  await expect(duckClue.locator('textarea, input')).toHaveCount(0);
});
