// The KS3 book's FAST tier (docs/ks3-plan.md section 8): run on its own with `npm run test:ks3:fast`
// (`playwright test --project=ks3`). It is what an agent runs while writing a unit:
//   - structure lints over the built page of every live unit (no browser: it reads public/courses/ks3/*.html),
//   - one smoke page per year in a browser: it loads, has one h1, makes no third-party request, is axe-clean in light,
//     and a typed question can be answered right.
// The FULL tier (every page, every axe state, dark mode, 320px, the tools) is test/ks3-book.spec.ts and runs in CI
// before merge; a plain `npx playwright test` runs both projects, so this file is part of the full run too.
// The data-level lints (answers, MC options, data-why, figure text, exact mode, sentence length) are Node unit tests in
// test-unit/ks3-lints.test.mjs and test-unit/ks3.test.mjs: run `npm run test:ks3:fast` to get those as well.
import AxeBuilder from '@axe-core/playwright';
import { readFileSync } from 'node:fs';
import { test, expect } from './support/fixtures';
import { KS3_HUB_PATH, KS3_LIVE_UNIT_IDS, KS3_SMOKE_UNIT_IDS, KS3_YEARS, ks3BuiltUnitFile, ks3UnitPath } from './support/ks3-pages';

const AXE_TAGS = ['wcag2a', 'wcag2aa', 'wcag21a', 'wcag21aa'];

/** Heading levels in document order, from the built HTML. */
const headingLevelsOf = (html: string): number[] => [...html.matchAll(/<h([1-6])[\s>]/g)].map((match) => Number(match[1]));

test.describe('structure lints over every built live unit page (no browser)', () => {
  const builtPages = KS3_LIVE_UNIT_IDS.map((unitId) => ({ unitId, html: readFileSync(ks3BuiltUnitFile(unitId), 'utf8') }));

  test('there is a built page for every live unit', () => {
    expect(builtPages.length).toBe(KS3_LIVE_UNIT_IDS.length);
  });

  test('each page has exactly one h1, and the heading levels never skip a level', () => {
    const problems: string[] = [];
    for (const { unitId, html } of builtPages) {
      const levels = headingLevelsOf(html);
      const h1Count = levels.filter((level) => level === 1).length;
      if (h1Count !== 1) problems.push(`${unitId}: ${h1Count} h1 headings`);
      levels.forEach((level, index) => {
        const previous = levels[index - 1];
        if (previous !== undefined && level > previous + 1) problems.push(`${unitId}: h${previous} is followed by h${level}`);
      });
    }
    expect(problems).toEqual([]);
  });

  test('each page has a title, a canonical link, and its own topic id on the main element', () => {
    const problems: string[] = [];
    for (const { unitId, html } of builtPages) {
      if (!/<title>[^<]{5,}<\/title>/.test(html)) problems.push(`${unitId}: no title`);
      if (!/<link rel="canonical" href="https:\/\/[^"]+"/.test(html)) problems.push(`${unitId}: no canonical link`);
      if (!html.includes(`data-topic="${unitId}"`)) problems.push(`${unitId}: main does not carry its own data-topic`);
    }
    expect(problems).toEqual([]);
  });

  test('each page links and loads nothing from another site, and every id is unique on the page', () => {
    const problems: string[] = [];
    for (const { unitId, html } of builtPages) {
      const foreign = [...html.matchAll(/\s(?:href|src|action)="(https?:\/\/[^"]+)"/g)].map((match) => match[1]).filter((address) => !address.startsWith('https://mathscourses.uk'));
      if (foreign.length > 0) problems.push(`${unitId}: addresses outside this site: ${foreign.slice(0, 3).join(', ')}`);
      const ids = [...html.matchAll(/\sid="([^"]+)"/g)].map((match) => match[1]);
      const repeated = [...new Set(ids.filter((id, index) => ids.indexOf(id) !== index))];
      if (repeated.length > 0) problems.push(`${unitId}: repeated id ${repeated.slice(0, 3).join(', ')}`);
    }
    expect(problems).toEqual([]);
  });

  test('every question has a text, a clue ladder and a solution, and every figure has a title and a description', () => {
    const problems: string[] = [];
    for (const { unitId, html } of builtPages) {
      for (const question of html.split('<div class="q"').slice(1).map((chunk) => chunk.split(/<div class="q"|<\/section>/)[0])) {
        if (!question.includes('<p class="qtext"')) problems.push(`${unitId}: a question has no qtext`);
        if (!question.includes('<ol class="ladder">')) problems.push(`${unitId}: a question has no clues`);
        if (!question.includes('<div class="solution">')) problems.push(`${unitId}: a question has no solution`);
      }
      for (const figure of html.match(/<svg\b[^>]*role="img"[\s\S]*?<\/svg>/g) ?? []) {
        if (!/<title\b/.test(figure) || !/<desc\b/.test(figure)) problems.push(`${unitId}: a figure has no title or description`);
      }
    }
    expect(problems).toEqual([]);
  });
});

test('the hub is up and lists a card for every live unit', async ({ page }) => {
  await page.goto(KS3_HUB_PATH);
  await expect(page.locator('h1')).toHaveCount(1);
  for (const unitId of KS3_LIVE_UNIT_IDS) await expect(page.locator(`a[href$="${unitId}.html"]`).first()).toBeAttached();
});

for (const year of KS3_YEARS) {
  const unitId = KS3_SMOKE_UNIT_IDS[year];
  test(`smoke, Year ${year} (${unitId}): loads with one h1, no third-party request and no axe violation, and a typed question can be answered right`, async ({ page }) => {
    const foreign: string[] = [];
    page.on('request', (request) => { if (!request.url().startsWith('http://localhost') && !request.url().startsWith('data:')) foreign.push(request.url()); });
    await page.goto(ks3UnitPath(unitId));
    await page.waitForLoadState('networkidle');
    await expect(page.locator('h1')).toHaveCount(1);
    await expect(page.locator('main')).toHaveAttribute('data-topic', unitId);
    expect(foreign).toEqual([]);
    const violations = (await new AxeBuilder({ page }).withTags(AXE_TAGS).analyze()).violations.map((violation) => `${violation.id}: ${violation.help} ${violation.nodes[0]?.target.join(' ')}`);
    expect(violations).toEqual([]);

    // The first typed question on the page: its first listed answer must be marked right.
    const typedQuestion = page.locator('.q[data-answers]').first();
    const firstAnswer = (await typedQuestion.getAttribute('data-answers'))?.split(';')[0].trim();
    expect(firstAnswer, 'the page has a typed question with an answer').toBeTruthy();
    await typedQuestion.locator('.q-form input').fill(firstAnswer as string);
    await typedQuestion.getByRole('button', { name: 'Check' }).click();
    await expect(typedQuestion).toHaveClass(/q-correct/);
  });
}
