// The smoke set: a broad, quick check that every application of the site still works at all (owner decision,
// 18 Dec 2026). The pages are listed in test/support/smoke-pages.mjs, one of each kind for each application.
// Every title starts with the page it checks, which is how the CI gate knows whose test it is (scripts/site-apps.mjs).
// Tagged @smoke so the whole set can be run on its own: `npx playwright test --grep @smoke`.
import type { Page } from '@playwright/test';
import { openOptions } from './support/ks1-options';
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
  // a file that never arrives at all; a request the page itself gave up (a reload, say) is not trouble
  page.on('requestfailed', (request) => { if (isOurs(request.url()) && !/ERR_ABORTED/.test(request.failure()?.errorText ?? '')) trouble.push(`failed to load ${new URL(request.url()).pathname}`); });
  page.on('request', (request) => { if (/^https?:/.test(request.url()) && !isOurs(request.url())) trouble.push(`a request to another site: ${new URL(request.url()).hostname}`); });
  return trouble;
}

/** The 404 page is meant to answer 404; every other page answers 200. */
const expectedStatusOf = (path: string) => (path === '/404.html' ? [200, 404] : [200]);

/** A KS1 mission shows one step at a time; its "Show the whole page" button puts every question in reach. */
async function showWholePage(page: import('@playwright/test').Page) {
  await openOptions(page);
  const button = page.getByRole('button', { name: 'Show the whole page' });
  if (await button.count()) await button.click();
}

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
  // listed (and checked on every main page) in accessibility-site.spec.ts, so the main site is left to that spec. Big Ideas
  // wears the main site's footer and has its own accessibility check (big-ideas.spec.ts), so it is left out too.
  if (smokeSet.app !== 'site' && smokeSet.app !== 'bigideas') {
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
      await showWholePage(page);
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

  if (smokeSet.topic) {
    const topic = smokeSet.topic;
    test(`${topic} marks a multiple-choice question: options are tried until one is right`, SMOKE, async ({ page }) => {
      const trouble = watchForTrouble(page);
      await page.goto(topic);
      await showWholePage(page);
      const question = page.locator('.q[data-type="mc"]').first();
      const options = question.locator('.mc-option');
      const optionCount = await options.count();
      expect(optionCount, 'the question has options to choose from').toBeGreaterThan(1);
      for (let index = 0; index < optionCount && (await question.locator('.mc-option.is-right').count()) === 0; index += 1) {
        await options.nth(index).click();
        await expect(options.nth(index)).toHaveClass(/is-right|is-wrong/);
      }
      await expect(question.locator('.mc-option.is-right')).toHaveCount(1);
      await expect(question).toHaveClass(/q-correct/);
      expect(trouble, topic).toEqual([]);
    });

    test(`${topic} fits a 320px wide screen without scrolling sideways`, SMOKE, async ({ page }) => {
      await page.setViewportSize({ width: 320, height: 640 });
      await page.goto(topic);
      expect(await page.evaluate(() => document.documentElement.scrollWidth)).toBeLessThanOrEqual(320);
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

// The starters and the games do their work after a click, which a page that merely loads does not show.
test('/starters/ picks a random starter and shows it', SMOKE, async ({ page }) => {
  const trouble = watchForTrouble(page);
  await page.goto('/starters/');
  await page.getByRole('button', { name: 'Random starter' }).click();
  await expect(page).toHaveURL(/\/starters\/\d+(\.html)?$/);
  await expect(page.locator('h1')).toBeVisible();
  expect(trouble).toEqual([]);
});

test('/games/target-number.html starts a round: a target and a countdown appear', SMOKE, async ({ page }) => {
  const trouble = watchForTrouble(page);
  await page.goto('/games/target-number.html');
  await page.getByRole('button', { name: 'Start' }).click();
  await expect(page.locator('.cd-target')).toHaveText(/^\d+$/);
  await expect(page.locator('.cd-seconds')).toHaveText(/^\d+$/);
  expect(trouble).toEqual([]);
});
