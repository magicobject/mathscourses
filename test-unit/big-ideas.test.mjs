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
import { AGE_BANDS, BIG_IDEAS, BIG_IDEAS_FOLDER, BIG_IDEAS_HUB, BIG_IDEAS_PAGES, bigIdeasPath } from '../src/pages/big-ideas/pages.mjs';
import { fillBigIdeasHub, renderByAge, renderIdeaMap, renderIdeaOverview } from '../scripts/build-big-ideas-hub.mjs';
import { renderBigIdeasSitemap } from '../scripts/build-big-ideas-sitemap.mjs';
import { servedPath } from '../scripts/served-path.mjs';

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
    assert.equal(sitemap.split(`<loc>https://mathscourses.uk${servedPath(bigIdeasPath(page.id))}</loc>`).length - 1, 1, page.id);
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

test('the hub shows each big idea, each page under its idea, and "coming soon" for an idea with no page', () => {
  const map = renderIdeaMap();
  for (const page of BIG_IDEAS_PAGES) assert.equal(map.split(`href="${page.id}.html"`).length - 1, 1, page.id);
  const ideasWithPages = new Set(BIG_IDEAS_PAGES.map((page) => page.idea));
  assert.equal(map.split('Coming soon').length - 1, BIG_IDEAS.filter((idea) => !ideasWithPages.has(idea.id)).length);
  for (const idea of BIG_IDEAS) assert.ok(map.includes(idea.name), idea.name);
  const overview = renderIdeaOverview();
  for (const idea of BIG_IDEAS) assert.ok(overview.includes(`href="#idea-${idea.id}">${idea.name}</a><br>${idea.blurb}`), idea.name);
});

test('every page names a real big idea and a real age band, and the by-age list holds each page once', () => {
  for (const page of BIG_IDEAS_PAGES) {
    assert.ok(BIG_IDEAS.some((idea) => idea.id === page.idea), `${page.id}: idea ${page.idea}`);
    assert.ok(AGE_BANDS.some((band) => band.id === page.band), `${page.id}: band ${page.band}`);
    assert.match(page.pictureSvg, /aria-hidden="true"/, `${page.id}: the picture is decoration`);
  }
  const byAge = renderByAge();
  for (const page of BIG_IDEAS_PAGES) assert.equal(byAge.split(`href="${page.id}.html"`).length - 1, 1, page.id);
});

test('filling the hub leaves no token behind, and a hub with an unknown token fails the build', () => {
  const filled = fillBigIdeasHub(readFileSync('src/pages/big-ideas/index.html', 'utf8'));
  assert.doesNotMatch(filled, /\{big-ideas-/);
  assert.throws(() => fillBigIdeasHub('{big-ideas-map}{big-ideas-map}'), /was not filled/);
});

test('every page names two next pages for "Keep exploring" (Stage 4), each a real page other than itself, with a reason', async () => {
  {
    const { renderKeepExploring } = await import('../scripts/build-big-ideas-hub.mjs');
    const ids = new Set(BIG_IDEAS_PAGES.map((page) => page.id));
    for (const page of BIG_IDEAS_PAGES) {
      assert.equal(page.next.length, 2, `${page.id} names two next pages`);
      for (const entry of page.next) {
        assert.ok(ids.has(entry.id), `${page.id}: ${entry.id} is a page`);
        assert.notEqual(entry.id, page.id, `${page.id} does not point at itself`);
        assert.ok(entry.why.length > 10, `${page.id} to ${entry.id} has a reason`);
      }
      assert.match(renderKeepExploring(page.id), /<h3>Keep exploring<\/h3>/);
    }
  }
});

test('every course topic a Big Ideas page links to in its text is listed in its courseTopics, and each listed topic is a real source page', () => {
  for (const page of BIG_IDEAS_PAGES) {
    const html = readFileSync(join('src', 'pages', 'big-ideas', `${page.id}.html`), 'utf8');
    const linked = [...html.matchAll(/href="\.\.\/courses\/([a-z0-9-]+\/[a-z0-9-]+)\.html"/g)].map((match) => match[1]);
    for (const topic of linked) assert.ok(page.courseTopics?.includes(topic), `${page.id}: ${topic} is linked in the text but missing from courseTopics`);
    assert.ok(page.courseTopics?.length >= 1, `${page.id} names at least one course topic`);
  }
});

test('the Big idea line names each page that lists the topic, once, and adding it twice changes nothing', async () => {
  const { bigIdeaLine, bigIdeasByCourseTopic } = await import('../scripts/build-big-ideas-course-lines.mjs');
  const byTopic = bigIdeasByCourseTopic();
  assert.ok(byTopic.get('gcse/proof').map((page) => page.id).includes('odd-plus-odd'));
  assert.deepEqual(byTopic.get('ks3/y9-algebra-proof').map((page) => page.id).slice(0, 2), ['odd-numbers', 'think-of-a-number']);
  const line = bigIdeaLine(byTopic.get('ks3/y9-algebra-proof').slice(0, 2));
  assert.match(line, /href="\.\.\/\.\.\/big-ideas\/odd-numbers\.html"/);
  assert.match(line, /href="\.\.\/\.\.\/big-ideas\/think-of-a-number\.html"/);
  assert.match(line, / and <a /);
  assert.doesNotMatch(line, /https?:/);
});
