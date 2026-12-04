import { test, expect } from './support/fixtures';

// Each non-topic A-level page (hub, guide, proofs index, the eight mixed pages) has its own meta description.
type PageEntry = { slug: string; description: string; searchWords?: string };

test('every non-topic page has its own meta description, and none says a student must write a proof', async () => {
  const { ALEVEL_PAGES } = (await import('../src/book/alevel/pages.mjs')) as { ALEVEL_PAGES: PageEntry[] };
  const descriptions = ALEVEL_PAGES.map((entry) => entry.description);
  expect(new Set(descriptions).size, 'two pages share a description').toBe(descriptions.length);
  for (const entry of ALEVEL_PAGES) {
    expect(entry.description.length, entry.slug).toBeGreaterThan(40);
    expect(`${entry.description} ${entry.searchWords ?? ''}`, entry.slug).not.toContain('must be able to write');
  }
});
