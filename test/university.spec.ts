import AxeBuilder from '@axe-core/playwright';
import { servedHref } from '../scripts/clean-links.mjs';
import { test, expect } from './support/fixtures';
import { ALL_PAGES } from './support/pages';
import { UNIVERSITY_GLOSSARY_PATH, UNIVERSITY_PAGES, UNIVERSITY_PATH, UNIVERSITY_SUBJECT_PAGES } from './support/university-pages';

// The University Maths section (/university/, docs/university-maths-plan.md). It is its own application for the CI gate
// (scripts/site-apps.mjs), so a change to it runs these tests and the smoke set.
const TAGS = ['wcag2a', 'wcag2aa', 'wcag21a', 'wcag21aa'];

for (const universityPage of UNIVERSITY_PAGES) {
  test.describe(universityPage.path, () => {
    test(`${universityPage.path} has its own title and one heading, and can be indexed`, async ({ page }) => {
      await page.goto(universityPage.path);
      await expect(page).toHaveTitle(new RegExp(universityPage.titleContains));
      await expect(page.getByRole('heading', { level: 1 })).toHaveText(universityPage.heading);
      await expect(page.locator('meta[name="robots"]')).toHaveCount(0);
    });

    test(`${universityPage.path} has no axe violations in light and dark with everything open, and fits 320px`, async ({ page }) => {
      await page.setViewportSize({ width: 320, height: 800 });
      for (const scheme of ['light', 'dark'] as const) {
        await page.emulateMedia({ colorScheme: scheme });
        await page.goto(universityPage.path);
        await page.locator('main details').evaluateAll((folds) => folds.forEach((fold) => { (fold as HTMLDetailsElement).open = true; }));
        const results = await new AxeBuilder({ page }).withTags(TAGS).analyze();
        expect(results.violations.map((violation) => `${violation.id}: ${violation.nodes.map((node) => node.target.join(' ')).join(', ')}`), scheme).toEqual([]);
        expect(await page.evaluate(() => document.documentElement.scrollWidth), `${scheme}: no sideways scroll`).toBeLessThanOrEqual(320);
      }
    });

    test(`${universityPage.path} links only to places that exist on this site`, async ({ page, request }) => {
      await page.goto(universityPage.path);
      const links = await page.locator('main a[href]').evaluateAll((anchors) => anchors.map((anchor) => (anchor as HTMLAnchorElement).href));
      const ownOrigin = new URL(page.url()).origin;
      const anchorsByPath = new Map<string, Set<string>>();
      for (const link of new Set(links)) {
        const url = new URL(link);
        expect(url.origin, link).toBe(ownOrigin);
        if (!anchorsByPath.has(url.pathname)) anchorsByPath.set(url.pathname, new Set());
        if (url.hash) anchorsByPath.get(url.pathname)?.add(url.hash.slice(1));
      }
      for (const [path, anchors] of anchorsByPath) {
        const response = await request.get(path);
        expect(response.status(), path).toBe(200);
        const html = await response.text();
        for (const anchor of anchors) expect(html.includes(`id="${anchor}"`), `${path}#${anchor}`).toBe(true);
      }
    });
  });
}

test.describe('the section as a whole', () => {
  test('is linked once each from the Courses page, the home page and the Beyond A-level home page, and from no other main page or menu', { tag: '@site-links' }, async ({ page }) => {
    const toSection = 'a[href*="university/"]';
    const linking = ['/courses/', '/index.html', '/courses/beyond/'];
    for (const path of linking) {
      await page.goto(path);
      await expect(page.locator(toSection), `${path} links to University Maths once`).toHaveCount(1);
      await expect(page.locator('header a[href*="university"], footer a[href*="university"]'), path).toHaveCount(0);
      await page.locator(toSection).click();
      await expect(page, `${path} leads to the section`).toHaveURL(/\/university\/$/);
    }
    for (const { path } of ALL_PAGES.filter((candidate) => !linking.includes(candidate.path))) {
      await page.goto(path);
      await expect(page.locator(toSection), `${path} links to University Maths`).toHaveCount(0);
    }
  });

  test('the home page reaches every other page of the section', async ({ page }) => {
    await page.goto(UNIVERSITY_PATH);
    for (const { path } of UNIVERSITY_PAGES.filter((candidate) => candidate.path !== UNIVERSITY_PATH)) {
      expect(await page.locator(`main a[href="${servedHref(`${path.replace(UNIVERSITY_PATH, '')}`, () => true)}"]`).count(), path).toBeGreaterThan(0);
    }
  });

  test('the diagram on the map is hidden on a phone, where the same links are in words, and shown on a wider screen', async ({ page }) => {
    await page.setViewportSize({ width: 360, height: 800 });
    await page.goto(`${UNIVERSITY_PATH}map.html`);
    const diagram = page.locator('.uni-map-figure');
    const leadIn = page.getByText('The lines below show');
    await expect(diagram).toBeHidden();
    await expect(leadIn).toBeHidden();
    const needs = page.locator('#analysis details');
    await expect(needs.getByText('Needs:')).toBeHidden();
    await needs.locator('summary').click();
    await expect(needs.getByText('Needs:')).toBeVisible();

    await page.setViewportSize({ width: 1000, height: 800 });
    await expect(diagram).toBeVisible();
    await expect(leadIn).toBeVisible();
  });

  for (const slug of ['why-study-maths', 'what-changes']) {
    test(`${UNIVERSITY_PATH}${slug}.html shows its reveal as a button big enough to tap`, async ({ page }) => {
      await page.goto(`${UNIVERSITY_PATH}${slug}.html`);
      const summary = page.locator('main details.check-line > summary');
      expect((await summary.boundingBox())?.height ?? 0).toBeGreaterThanOrEqual(44);
      await expect(summary).toHaveCSS('border-top-style', 'solid');
    });
  }

  test('progress is kept in this section\u2019s own store', async ({ page }) => {
    await page.goto(UNIVERSITY_SUBJECT_PAGES[0].path);
    const question = page.locator('.q[data-mode="value"]').first();
    await question.locator('.q-input').fill((await question.getAttribute('data-answers')) ?? '');
    await question.getByRole('button', { name: 'Check' }).click();
    await expect(question).toHaveClass(/q-correct/);
    expect(await page.evaluate(() => Object.keys(localStorage).filter((key) => /-v\d+$/.test(key)))).toEqual(['mc-university-v1']);
  });
});

test.describe('the glossary', () => {
  test('filters by area, finds a word, and has a Top button that works', async ({ page }) => {
    await page.goto(UNIVERSITY_GLOSSARY_PATH);
    const visibleEntries = page.locator('.g-entry:visible');
    const wholeGlossary = await visibleEntries.count();
    for (const entry of await visibleEntries.all()) await expect(entry.locator('.chip')).toHaveCount(1);

    const topButton = page.locator('button.to-top');
    await page.evaluate(() => window.scrollTo(0, 6000));
    await topButton.click();
    await expect.poll(() => page.evaluate(() => window.scrollY)).toBeLessThan(50);

    for (const area of await page.locator('[data-glossary-filter] option').all()) {
      await page.locator('[data-glossary-filter]').selectOption(await area.getAttribute('value'));
      expect(await visibleEntries.count(), (await area.textContent()) ?? '').toBeGreaterThan(0);
    }
    await page.locator('[data-glossary-filter]').selectOption('uni-everyday');
    expect(await visibleEntries.count()).toBeLessThan(wholeGlossary);
    await page.locator('[data-glossary-filter]').selectOption('all');
    await page.locator('[data-glossary-search]').fill('coding');
    await expect(page.locator('.g-entry#code')).toBeVisible();
  });

  test('a search result for a word opens its glossary entry', async ({ request }) => {
    const index: { u: string }[] = await (await request.get(`${UNIVERSITY_PATH}search-index.json`)).json();
    expect(index.map((entry) => entry.u)).toContain('glossary.html#trivial');
  });
});
