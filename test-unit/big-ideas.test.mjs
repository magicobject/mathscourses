// Big Ideas as its own application of the site (owner decision, 21 Dec 2026): a change to the strand runs the strand's
// browser tests and the smoke set, not the main site's tests and not the whole suite. Run with: node --test test-unit/big-ideas.test.mjs
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { mkdtempSync, mkdirSync, readFileSync, rmSync, writeFileSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { dirname, join } from 'node:path';
import { appOfBuiltPath, appOfSourcePath, ownerOfSpec } from '../scripts/site-apps.mjs';
import { testScopeFor } from '../scripts/test-scope.mjs';
import { affectedAppsFor } from '../scripts/affected-apps.mjs';
import { snapshotOf } from '../scripts/built-site-snapshot.mjs';
import { BIG_IDEAS_FOLDER, BIG_IDEAS_HUB, BIG_IDEAS_PAGES, bigIdeasPath } from '../src/pages/big-ideas/pages.mjs';
import { renderBigIdeasSitemap } from '../scripts/build-big-ideas-sitemap.mjs';

const noOtherSpecs = { otherSpecs: [] };

test('the strand is its own application: its built pages, its source and its specs belong to it', () => {
  assert.equal(appOfBuiltPath('big-ideas/index.html'), 'bigideas');
  assert.equal(appOfBuiltPath('big-ideas/odd-numbers.html'), 'bigideas');
  assert.equal(appOfBuiltPath('big-ideas/sitemap.xml'), 'bigideas');
  assert.equal(appOfSourcePath('src/pages/big-ideas/pages.mjs'), 'bigideas');
  assert.equal(appOfSourcePath('src/pages/big-ideas/odd-numbers.html'), 'bigideas');
  assert.equal(ownerOfSpec('big-ideas.spec.ts'), 'bigideas');
});

test('a change to a Big Ideas page, its list, its sitemap script or its tests runs only the Big Ideas specs and the smoke set', () => {
  for (const changed of ['src/pages/big-ideas/odd-numbers.html', 'src/pages/big-ideas/pages.mjs', 'scripts/build-big-ideas-sitemap.mjs', 'test/big-ideas.spec.ts', 'test/support/big-ideas-pages.ts', 'docs/big-ideas-plan.md']) {
    const scope = testScopeFor([changed, 'src/pages/big-ideas/index.html'], noOtherSpecs);
    assert.equal(scope.course, 'bigideas', changed);
    assert.deepEqual(scope.playwrightFilters, ['test/big-ideas', 'test/smoke.spec.ts'], changed);
  }
});

test('a Big Ideas change with something shared beside it still runs everything', () => {
  assert.equal(testScopeFor(['src/pages/big-ideas/index.html', 'public/css/style.css'], noOtherSpecs).playwrightFilters, 'all');
});

test('in the built-site comparison, new pages in the strand affect the strand alone', () => {
  const base = snapshotOfBuiltFiles({ 'index.html': '<a href="introduction.html">x</a>', 'big-ideas/index.html': '<h1>hub</h1>', 'big-ideas/sitemap.xml': '<urlset/>' });
  const head = snapshotOfBuiltFiles({ 'index.html': '<a href="introduction.html">x</a>', 'big-ideas/index.html': '<h1>hub, more</h1>', 'big-ideas/new-page.html': '<h1>new</h1>', 'big-ideas/sitemap.xml': '<urlset><url/></urlset>' });
  const selection = affectedAppsFor({ baseSnapshot: base, headSnapshot: head, changedFiles: ['src/pages/big-ideas/new-page.html', 'src/pages/big-ideas/pages.mjs'] });
  assert.equal(selection.everything, false);
  assert.deepEqual(selection.apps, ['bigideas']);
  assert.equal(selection.sharedSourceChanged, false);
});

/** A snapshot of a made-up built site, from `{ path: text }`. */
function snapshotOfBuiltFiles(files) {
  const folder = mkdtempSync(join(tmpdir(), 'built-site-'));
  try {
    for (const [path, text] of Object.entries(files)) {
      mkdirSync(dirname(join(folder, path)), { recursive: true });
      writeFileSync(join(folder, path), text);
    }
    return snapshotOf(folder);
  } finally {
    rmSync(folder, { recursive: true, force: true });
  }
}

test('every page of the list has a built page and a source file in the strand folder, and the sitemap lists each once', () => {
  const sitemap = renderBigIdeasSitemap();
  for (const page of [BIG_IDEAS_HUB, ...BIG_IDEAS_PAGES]) {
    assert.ok(readFileSync(`src/pages/${BIG_IDEAS_FOLDER}/${page.id}.html`, 'utf8').length > 0, page.id);
    assert.equal(sitemap.split(`<loc>https://mathscourses.uk${bigIdeasPath(page.id)}</loc>`).length - 1, 1, page.id);
  }
});

test('the Introduction page links to the hub of the strand', () => {
  assert.match(readFileSync('src/pages/introduction.html', 'utf8'), /<a href="big-ideas\/">/);
});

test('no page source still links to an old flat address', () => {
  for (const page of [BIG_IDEAS_HUB, ...BIG_IDEAS_PAGES]) {
    const source = readFileSync(`src/pages/${BIG_IDEAS_FOLDER}/${page.id}.html`, 'utf8');
    assert.doesNotMatch(source, /href="big-ideas[^/"]*\.html"/, page.id);
  }
});
