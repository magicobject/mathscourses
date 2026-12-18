// The smoke set: a broad, quick check that every application of the site still works at all (owner decision,
// 18 Dec 2026). The pages are listed in test/support/smoke-pages.mjs, one of each kind for each application.
// Every title starts with the page it checks, which is how the CI gate knows whose test it is (scripts/site-apps.mjs).
// Tagged @smoke so the whole set can be run on its own: `npx playwright test --grep @smoke`.
import type { Page } from '@playwright/test';
import { test, expect } from './support/fixtures';
import { violations } from './support/axe-violations';
import { axeTimeoutMs } from './support/axe-timeout';
import { SMOKE_SETS } from './support/smoke-pages.mjs';

const SMOKE = { tag: '@smoke' };

/** Everything that went wrong while a page loaded and ran: script errors, console errors, and requests that failed. */
function watchForTrouble(page: Page): string[] {
  const trouble: string[] = [];
  const isOurs = (url: string) => new URL(url).hostname === 'localhost' || new URL(url).hostname === '127.0.0.1';
  page.on('pageerror', (error) => trouble.push(`script error: ${error.message}`));
  page.on('console', (message) => { if (message.type() === 'error') trouble.push(`console error: ${message.text()}`); });
  page.on('response', (response) => { if (isOurs(response.url()) && response.status() >= 400) trouble.push(`${response.status()} for ${new URL(response.url()).pathname}`); });
  page.on('request', (request) => { if (/^https?:/.test(request.url()) && !isOurs(request.url())) trouble.push(`a request to another site: ${new URL(request.url()).hostname}`); });
  return trouble;
}

/** The 404 page is meant to answer 404; every other page answers 200. */
const expectedStatusOf = (path: string) => (path === '/404.html' ? [200, 404] : [200]);

for (const smokeSet of SMOKE_SETS) {
  for (const path of [smokeSet.home, ...(smokeSet.topic ? [smokeSet.topic] : []), ...smokeSet.otherPages]) {
    test(`${path} loads with one heading, no errors and nothing fetched from another site`, SMOKE, async ({ page }) => {
      const trouble = watchForTrouble(page);
      const response = await page.goto(path);
      expect(expectedStatusOf(path), `${path} answered ${response?.status()}`).toContain(response?.status());
      await expect(page.locator('h1')).toHaveCount(1);
      await expect(page.locator('h1')).toBeVisible();
      await expect(page).toHaveTitle(/\S/);
      // the scripts have run: give anything they fetch (the search index, the narration list) time to fail
      // (a long glossary can stay busy for a while, so the wait is capped)
      await Promise.race([page.waitForLoadState('networkidle'), page.waitForTimeout(3000)]);
      expect(trouble, path).toEqual([]);
    });
  }

  // The accessibility check, on the two pages a visitor meets first. The main site's known contrast failures are
  // listed (and checked on every main page) in accessibility-site.spec.ts, so the main site is left to that spec.
  if (smokeSet.app !== 'site') {
    for (const path of [smokeSet.home, ...(smokeSet.topic ? [smokeSet.topic] : [])]) {
      test(`${path} has no axe violations (smoke)`, SMOKE, async ({ page }) => {
        test.setTimeout(axeTimeoutMs(path));
        await page.goto(path);
        expect(await violations(page), path).toEqual([]);
      });
    }
  }

  if (smokeSet.topic) {
    const topic = smokeSet.topic;
    test(`${topic} marks a wrong answer and a right one, opens a clue, and keeps the progress after a reload`, SMOKE, async ({ page }) => {
      const trouble = watchForTrouble(page);
      await page.goto(topic);
      const question = page.locator('.q[data-mode="value"]').first();
      const questionId = await question.getAttribute('data-qid');
      // the page carries its own accepted answers; the first is the one the answer key prints
      const rightAnswer = ((await question.getAttribute('data-answers')) ?? '').split(';')[0];
      expect(rightAnswer, 'the first question has an answer').not.toBe('');

      await question.getByLabel('Your answer').fill('987654321');
      await question.getByRole('button', { name: 'Check' }).click();
      await expect(question.locator('.q-feedback')).toBeVisible();
      await expect(question).not.toHaveClass(/q-correct/);

      await question.getByRole('button', { name: /Give me a clue/ }).click();
      await expect(question.locator('.rungs li')).toHaveCount(1);

      await question.getByLabel('Your answer').fill(rightAnswer);
      await question.getByRole('button', { name: 'Check' }).click();
      await expect(question).toHaveClass(/q-correct/);

      await page.reload();
      // after a reload the page shows the question as one already done
      await expect(page.locator(`.q[data-qid="${questionId}"]`)).toHaveClass(/q-was-done/);
      expect(trouble, topic).toEqual([]);
    });
  }

  if (smokeSet.searchFor) {
    const { home, searchFor } = smokeSet;
    test(`${home} search finds something for "${searchFor}"`, SMOKE, async ({ page }) => {
      await page.goto(home);
      const search = page.locator('form.book-search');
      await search.getByRole('combobox').fill(searchFor);
      await expect(search.getByRole('option').first()).toBeVisible();
    });
  }
}
