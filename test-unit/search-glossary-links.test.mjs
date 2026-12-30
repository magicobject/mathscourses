import { test } from 'node:test';
import assert from 'node:assert/strict';
import { existsSync, globSync, readFileSync } from 'node:fs';
import { dirname, join } from 'node:path';

// A glossary word in a course's search results must open its own entry. Seven courses once sent readers to the
// course home page instead. Every built search index is found on disk, so a new course is covered without being listed here.
const PUBLIC_DIR = 'public';
const searchIndexPaths = globSync('**/search-index.json', { cwd: PUBLIC_DIR }).map((path) => path.replaceAll('\\', '/')).sort();

const idsByPage = new Map();
/** Every id on a built page (an empty set when there is no such page). */
function idsOnPage(pagePath) {
  if (!idsByPage.has(pagePath)) {
    const html = existsSync(pagePath) ? readFileSync(pagePath, 'utf8') : '';
    idsByPage.set(pagePath, new Set([...html.matchAll(/\sid="([^"]+)"/g)].map((match) => match[1])));
  }
  return idsByPage.get(pagePath);
}

test('the built courses have search indexes to check', () => {
  assert.ok(searchIndexPaths.length >= 11, `found ${searchIndexPaths.length}: ${searchIndexPaths.join(', ')}`);
});

for (const indexPath of searchIndexPaths) {
  test(`${indexPath}: every glossary word opens its own entry`, () => {
    const courseDir = join(PUBLIC_DIR, dirname(indexPath));
    const glossaryResults = JSON.parse(readFileSync(join(PUBLIC_DIR, indexPath), 'utf8')).filter((result) => result.k === 'Term');
    const hasGlossaryPage = existsSync(join(courseDir, 'glossary.html')); // KS1 has none
    assert.equal(glossaryResults.length > 0, hasGlossaryPage, 'a course with a glossary page has its words in the search, and only such a course');
    const brokenLinks = glossaryResults.map((result) => result.u).filter((address) => {
      const [page, entryId] = address.split('#');
      const pageFile = page.endsWith('.html') ? page : `${page || 'index'}.html`;
      return !idsOnPage(join(courseDir, pageFile)).has(entryId);
    });
    assert.deepEqual(brokenLinks, []);
  });
}
