import { test, expect } from '@playwright/test';
import AxeBuilder from '@axe-core/playwright';

// A plain link in a book page turns a different colour under the pointer. That colour used to be the gold of the
// site's dark header and footer, which is 2.41:1 on the cream page: too faint to read. The check-after-answering
// spec only met this by chance, when the pointer happened to rest on a link after the page's layout moved.
const PAGES = ['/courses/further-pure/', '/courses/a-level/', '/courses/gcse/'];

for (const path of PAGES) {
  test(`${path}: a plain link under the pointer is still readable`, async ({ page }) => {
    await page.goto(path);
    const link = page.locator('main.book section:not(.hero) a:not([class])').first();
    await link.scrollIntoViewIfNeeded();
    await link.hover();
    const results = await new AxeBuilder({ page }).withTags(['wcag2a', 'wcag2aa']).include('main').analyze();
    const contrastProblems = results.violations.filter((violation) => violation.id === 'color-contrast');
    expect(contrastProblems.map((violation) => violation.nodes.map((node) => node.target.join(' ')))).toEqual([]);
  });
}
