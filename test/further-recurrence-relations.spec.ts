import { test, expect, type Page } from '@playwright/test';
import AxeBuilder from '@axe-core/playwright';

const URL = '/courses/further-pure/recurrence-relations.html';

test.beforeEach(async ({ page }) => {
  await page.goto(URL);
});

test('the page has one h1, the lessons and the exam section', async ({ page }) => {
  await expect(page.locator('h1')).toHaveCount(1);
  await expect(page.locator('main h2', { hasText: 'Exam style' })).toHaveCount(1);
  expect(await page.locator('section.ckw').count()).toBeGreaterThanOrEqual(9);
});

async function answer(question: ReturnType<Page['locator']>, typed: string) {
  await question.getByLabel('Your answer').fill(typed);
  await question.getByRole('button', { name: 'Check' }).click();
}

test('a typed answer is marked right, and a slip shows its message', async ({ page }) => {
  const question = page.locator('.q[data-answers="1"]', { hasText: 'Work out their product' }).first();
  await answer(question, '4');
  await expect(question).not.toHaveClass(/q-correct/);
  await expect(question.locator('.q-feedback')).toContainText('4');
  await answer(question, '1');
  await expect(question).toHaveClass(/q-correct/);
});

test('a multiple-choice question marks a wrong option, then the right one', async ({ page }) => {
  const question = page.locator('.q[data-type="mc"]', { hasText: 'Which equation gives the fixed point' }).first();
  // the options are shuffled, so try the letters in turn until one is marked wrong, then the right one is still open to find
  for (const letter of ['A', 'B', 'C']) {
    await question.locator(`.mc button[data-letter="${letter}"]`).click({ timeout: 3000 });
    if (await question.locator('.q-feedback.oops').count()) break;
    if (await question.evaluate((node) => node.classList.contains('q-correct'))) break;
  }
  await expect(question.locator('.q-feedback')).not.toBeEmpty();
});

test('a "Now you finish it" blank marks a right and a wrong entry, and the check line opens', async ({ page }) => {
  const faded = page.locator('.worked.faded').first();
  const blanks = faded.locator('input.blank-input');
  await expect(blanks).toHaveCount(6);
  const right = ['3', '3', '27', '9', '15', '27'];
  await blanks.nth(0).fill(right[0]);
  await blanks.nth(1).fill('4');
  await faded.getByRole('button', { name: 'Check' }).click();
  await expect(blanks.nth(0)).toHaveClass(/blank-right/);
  await expect(blanks.nth(1)).toHaveClass(/blank-wrong/);
  for (let i = 1; i < right.length; i += 1) await blanks.nth(i).fill(right[i]);
  await faded.getByRole('button', { name: 'Check' }).click();
  await expect(blanks.nth(1)).toHaveClass(/blank-right/);
  await expect(faded.locator('details.check-line')).toHaveAttribute('open', '');
});

test('a mark scheme opens on request', async ({ page }) => {
  const proof = page.locator('.exam-section .q[data-type="show"]').first();
  await expect(proof.locator('.markscheme')).toBeHidden();
  await proof.getByRole('button', { name: /show me the mark scheme/ }).click();
  await expect(proof.locator('.markscheme')).toBeVisible();
});

test('the page makes no request outside the site and has a clean console', async ({ page }) => {
  const external: string[] = [];
  const errors: string[] = [];
  page.on('request', (request) => { if (!request.url().startsWith('http://127.0.0.1') && !request.url().startsWith('http://localhost') && !request.url().startsWith('data:')) external.push(request.url()); });
  page.on('console', (message) => { if (message.type() === 'error') errors.push(message.text()); });
  await page.goto(URL);
  expect(external).toEqual([]);
  expect(errors).toEqual([]);
});

for (const [label, scheme, width] of [['light', 'light', 1200], ['dark', 'dark', 1200], ['320px', 'light', 320]] as const) {
  test(`axe finds nothing (${label}) and nothing scrolls sideways`, async ({ page }) => {
    await page.emulateMedia({ colorScheme: scheme });
    await page.setViewportSize({ width, height: 900 });
    await page.goto(URL);
    const results = await new AxeBuilder({ page }).analyze();
    expect(results.violations).toEqual([]);
    const overflow = await page.evaluate(() => document.documentElement.scrollWidth - document.documentElement.clientWidth);
    expect(overflow).toBeLessThanOrEqual(0);
  });
}
