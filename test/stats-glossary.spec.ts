import { test, expect } from './support/fixtures';
import { STATS_BOOK_PATH, STATS_TOPICS } from './support/stats-pages';

// The A-level Statistics glossary (docs/glossary-structure.md): one page of terms with a search box, an area filter and a Top
// button, and the technical terms in every topic's explanation link to it.
const GLOSSARY_PATH = `${STATS_BOOK_PATH}glossary.html`;

test.describe('the A-level Statistics glossary', () => {
  test('every entry shows its area and says where it is taught, and the Top button takes you back up', async ({ page }) => {
    await page.goto(GLOSSARY_PATH);
    const entries = page.locator('.g-entry');
    const entryCount = await entries.count();
    expect(entryCount, 'a full glossary').toBeGreaterThan(100);
    await expect(page.locator('.g-entry .chip')).toHaveCount(entryCount);
    expect(await entries.evaluateAll((nodes) => nodes.filter((node) => !/taught in/i.test(node.textContent ?? '')).map((node) => node.id)), 'entries no page links to').toEqual([]);
    const topButton = page.locator('button.to-top');
    await expect(topButton).toBeHidden();
    await page.evaluate(() => window.scrollTo(0, 6000));
    await expect(topButton).toBeVisible();
    await topButton.click();
    await expect.poll(() => page.evaluate(() => window.scrollY)).toBeLessThan(50);
  });

  test('searching for "frequency density" finds it, with its picture, and the area filter narrows the list', async ({ page }) => {
    await page.goto(GLOSSARY_PATH);
    await page.locator('[data-glossary-search]').fill('frequency density');
    await expect(page.locator('#frequency-density')).toBeVisible();
    await expect(page.locator('#frequency-density svg.term-big')).toBeVisible();
    await expect(page.locator('#null-hypothesis')).toBeHidden();
    await page.locator('[data-glossary-search]').fill('');
    await page.locator('[data-glossary-filter]').selectOption('st-testing');
    await expect(page.locator('#null-hypothesis')).toBeVisible();
    await expect(page.locator('#frequency-density')).toBeHidden();
  });

  test('"frequency density" on the diagrams page opens a pop-up, and its link goes to the glossary entry', async ({ page }) => {
    await page.goto(`${STATS_BOOK_PATH}single-variable.html`);
    const link = page.locator('a.term[data-term="frequency-density"]').first();
    await link.focus();
    await expect(page.locator('.term-pop')).toContainText('divided by its class width');
    await expect(page.locator('.term-pop svg')).toBeVisible();
    await expect(link).toHaveAttribute('href', /^glossary(\.html)?#frequency-density$/);
  });

  test('the Fence entry says what a fence is for, and its IQR link goes to the interquartile range entry', async ({ page }) => {
    await page.goto(GLOSSARY_PATH);
    const definition = page.locator('#fence .g-def');
    await expect(definition).toContainText('used to decide which values');
    await definition.getByRole('link', { name: 'IQR', exact: true }).click();
    await page.locator('.term-pop').getByRole('link', { name: /Full entry in the glossary/ }).click();
    await expect(page).toHaveURL(/#interquartile-range$/);
    await expect(page.locator('#interquartile-range')).toBeInViewport();
  });

  test('every term link on a topic page points at an entry, and none sits inside a question', async ({ page }) => {
    await page.goto(GLOSSARY_PATH);
    const entryIds = new Set(await page.locator('.g-entry').evaluateAll((nodes) => nodes.map((node) => node.id)));
    for (const topic of STATS_TOPICS) {
      await page.goto(topic.path);
      const termIds = await page.locator('a.term').evaluateAll((nodes) => nodes.map((node) => node.getAttribute('data-term') ?? ''));
      expect(termIds.length, `${topic.path} links its terms`).toBeGreaterThanOrEqual(10);
      expect(termIds.filter((termId) => !entryIds.has(termId)), topic.path).toEqual([]);
      await expect(page.locator('.q a.term, .solution a.term, details a.term, .worked.faded a.term'), topic.path).toHaveCount(0);
    }
  });

  test('a glossary word in the course search opens its entry on the glossary page', async ({ page }) => {
    const index: Array<{ t: string; u: string }> = await (await page.request.get(`${STATS_BOOK_PATH}search-index.json`)).json();
    expect(index.some((entry) => /^glossary(\.html)?#frequency-density$/.test(entry.u))).toBe(true);
    expect(index.filter((entry) => /^index\.html#/.test(entry.u) && entry.t === 'Frequency density')).toEqual([]);
  });
});
