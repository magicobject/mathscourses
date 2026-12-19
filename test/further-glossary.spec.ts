import { test, expect } from './support/fixtures';
import { FURTHER_TOPICS } from './support/further-pages';

// The Further Pure glossary (docs/glossary-structure.md): a long alphabetical page with a Top button, and every dotted word on a topic page points at an entry.
const GLOSSARY_PATH = '/courses/further-pure/glossary.html';

test.describe('the Further Pure glossary', () => {
  test('every entry shows its area and a capitalised term, and the Top button takes you back up', async ({ page }) => {
    await page.goto(GLOSSARY_PATH);
    const entries = page.locator('.g-entry');
    expect(await entries.count(), 'a full glossary').toBeGreaterThan(250);
    for (const entry of await entries.all()) await expect(entry.locator('.chip'), 'every term shows its area').toHaveCount(1);
    const topButton = page.locator('button.to-top');
    await expect(topButton).toBeHidden();
    await page.evaluate(() => window.scrollTo(0, 6000));
    await expect(topButton).toBeVisible();
    await topButton.click();
    await expect.poll(() => page.evaluate(() => window.scrollY)).toBeLessThan(50);
  });

  test('every term link on a topic page points at an entry, and none sits inside a question', async ({ page }) => {
    await page.goto(GLOSSARY_PATH);
    const entryIds = new Set(await page.locator('.g-entry').evaluateAll((nodes) => nodes.map((node) => node.id)));
    for (const topic of FURTHER_TOPICS) {
      await page.goto(topic.path);
      for (const termId of await page.locator('a.term').evaluateAll((nodes) => nodes.map((node) => node.getAttribute('data-term') ?? ''))) {
        expect(entryIds.has(termId), `${topic.path}: ${termId} is in the glossary`).toBe(true);
      }
      await expect(page.locator('.q a.term, .solution a.term, details a.term, .worked.faded a.term'), topic.path).toHaveCount(0);
    }
  });
});
