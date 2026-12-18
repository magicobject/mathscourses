// The CI gate's "which applications does this PR affect" (scripts/affected-apps.mjs, scripts/site-apps.mjs,
// scripts/built-site-snapshot.mjs). Run with: node --test test-unit/affected-apps.test.mjs
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { mkdtempSync, mkdirSync, readdirSync, readFileSync, rmSync, writeFileSync } from 'node:fs';
import { spawnSync } from 'node:child_process';
import { tmpdir } from 'node:os';
import { dirname, join } from 'node:path';
import { ALL_APP_IDS, SITE_APPS, appOfBuiltPath, appOfSourcePath, appsNamedIn, appsOfSpec, appsOfTest, ownerOfSpec } from '../scripts/site-apps.mjs';
import { snapshotOf } from '../scripts/built-site-snapshot.mjs';
import { affectedAppsFor, shardCountFor, testsFor } from '../scripts/affected-apps.mjs';

/** A snapshot of a made-up built site, from `{ path: text }`. */
function snapshotOfFiles(files) {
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

const builtSite = {
  'index.html': '<link rel="stylesheet" href="css/style.css?v=compare"><a href="courses/ks2/">KS2</a>',
  'courses/ks2/index.html': '<link rel="stylesheet" href="../../css/style.css?v=compare"><link rel="stylesheet" href="../../css/ks2.css?v=compare"><script type="module" src="../../js/built/ks2.mjs?v=compare"></script>',
  'courses/ks3/index.html': '<link rel="stylesheet" href="../../css/style.css?v=compare"><script type="module" src="../../js/built/book.mjs?v=compare"></script><a href="../ks2/">back</a>',
  'starters/index.html': '<link rel="stylesheet" href="../css/starters.css?v=compare">',
  'css/style.css': 'body { background: url(../images/paper.png) }',
  'css/ks2.css': '.ks2 { color: navy }',
  'css/starters.css': '.starter { color: navy }',
  'js/built/ks2.mjs': "import { mark } from './book.mjs?m=abc';",
  'js/built/book.mjs': 'export const mark = 1;',
  'images/paper.png': 'png',
  'images/unused.png': 'png',
  '_headers': '/*\n  X-Frame-Options: DENY\n',
};
const withChanged = (changes) => snapshotOfFiles({ ...builtSite, ...changes });
const baseSnapshot = snapshotOfFiles(builtSite);
const affected = (changes, changedFiles) => affectedAppsFor({ baseSnapshot, headSnapshot: withChanged(changes), changedFiles });

test('a built file belongs to the application whose folder it is in; the top pages and the Courses page are the main site', () => {
  assert.equal(appOfBuiltPath('courses/ks2/fractions.html'), 'ks2');
  assert.equal(appOfBuiltPath('courses/a-level/index.html'), 'alevel');
  assert.equal(appOfBuiltPath('courses/a-level-statistics/data-set.html'), 'stats');
  assert.equal(appOfBuiltPath('courses/further-statistics/search-index.json'), 'fstats');
  assert.equal(appOfBuiltPath('starters/index.html'), 'starters');
  assert.equal(appOfBuiltPath('introduction.html'), 'site');
  assert.equal(appOfBuiltPath('courses/index.html'), 'site');
  assert.equal(appOfBuiltPath('css/book.css'), null);
  assert.equal(appOfBuiltPath('_headers'), null);
});

test('a source file belongs to an application by the folder it is kept in', () => {
  assert.equal(appOfSourcePath('src/book/ks2/topics.mjs'), 'ks2');
  assert.equal(appOfSourcePath('src/pages/courses/further-pure/maclaurin.html'), 'further');
  assert.equal(appOfSourcePath('src/pages/introduction.html'), 'site');
  assert.equal(appOfSourcePath('src/book/topics.mjs'), null);
  assert.equal(appOfSourcePath('public/js/book.mjs'), null);
});

test('every application folder of the built site has an application, so no page is left out of the map', () => {
  const sourceCourseFolders = readdirSync('src/pages/courses', { withFileTypes: true }).filter((entry) => entry.isDirectory()).map((entry) => `courses/${entry.name}/`);
  for (const folder of sourceCourseFolders) assert.ok(SITE_APPS.some((app) => app.folder === folder), `${folder} is not in scripts/site-apps.mjs`);
});

test('a spec is owned by the longest prefix of its name', () => {
  assert.equal(ownerOfSpec('fstats-book.spec.ts'), 'fstats');
  assert.equal(ownerOfSpec('further-maclaurin.spec.ts'), 'further');
  assert.equal(ownerOfSpec('stats-normal.spec.ts'), 'stats');
  assert.equal(ownerOfSpec('starter-games.spec.ts'), 'starters');
  assert.equal(ownerOfSpec('starters.spec.ts'), 'starters');
  assert.equal(ownerOfSpec('book.spec.ts'), null);
});

test('text names an application by its folder, as a whole path part', () => {
  assert.deepEqual([...appsNamedIn("page.goto('/courses/a-level/functions.html')")], ['alevel']);
  assert.deepEqual([...appsNamedIn("toHaveAttribute('href', '../a-level-statistics/')")], ['stats']);
  assert.deepEqual([...appsNamedIn("'/courses/further-statistics/'")], ['fstats']);
  assert.deepEqual([...appsNamedIn('no folder here: a-level maths, ks2')], []);
});

test('a spec depends on its owner, the applications it names and the page lists it imports', () => {
  const spec = appsOfSpec('further-induction.spec.ts', "import { FURTHER_PAGES } from './support/further-pages';\nawait page.goto('/courses/a-level/proof.html');");
  assert.deepEqual([...spec.apps].sort(), ['alevel', 'further']);
  assert.deepEqual([...appsOfSpec('accessibility.spec.ts', "import { BOOK_PAGES } from './support/book-pages';").apps], ['gcse']);
  assert.deepEqual([...appsOfSpec('contact.spec.ts', "import { test } from './support/fixtures';").apps], []);
});

test("a spec that imports the main site's page list depends on the main site: in its tagged tests if it has any, else in all of them", () => {
  const tagged = appsOfSpec('fmech-book.spec.ts', "import { ALL_PAGES } from './support/pages';\ntest('links', { tag: '@site-links' }, () => {});");
  assert.equal(tagged.apps.has('site'), false);
  assert.equal(appsOfTest({ titlePath: 'links', tags: ['@site-links'] }, tagged).has('site'), true);
  assert.equal(appsOfTest({ titlePath: 'the answer keys stay noindex', tags: [] }, tagged).has('site'), false);
  const untagged = appsOfSpec('nav.spec.ts', "import { PAGES } from './support/pages';");
  assert.equal(untagged.apps.has('site'), true);
});

test('a test whose title names pages depends on those applications alone', () => {
  const accessibility = appsOfSpec('accessibility.spec.ts', "import { BOOK_PAGES } from './support/book-pages';\nimport { FURTHER_PAGES } from './support/further-pages';");
  assert.deepEqual([...appsOfTest({ titlePath: '/courses/further-pure/maclaurin.html has no axe violations', tags: [] }, accessibility)], ['further']);
  assert.deepEqual([...appsOfTest({ titlePath: 'the calculator, open with a result showing', tags: [] }, accessibility)].sort(), ['further', 'gcse']);
});

test('the snapshot records what a page loads (stylesheets, scripts, images) and never a link to another page', () => {
  assert.deepEqual(baseSnapshot.references['courses/ks2/index.html'], ['css/ks2.css', 'css/style.css', 'js/built/ks2.mjs']);
  assert.deepEqual(baseSnapshot.references['courses/ks3/index.html'], ['css/style.css', 'js/built/book.mjs']);
  assert.deepEqual(baseSnapshot.references['js/built/ks2.mjs'], ['js/built/book.mjs']);
  assert.deepEqual(baseSnapshot.references['css/style.css'], ['images/paper.png']);
  assert.equal(baseSnapshot.references['index.html'].includes('courses/ks2/index.html'), false);
});

test('nothing built differs and only source of one application changed: that application alone', () => {
  const selection = affected({}, ['src/book/ks2/topics.mjs', 'docs/ks2-plan.md', 'test-unit/ks2.test.mjs']);
  assert.deepEqual(selection.apps, ['ks2']);
  assert.equal(selection.everything, false);
  assert.equal(selection.sharedSourceChanged, false);
});

test('a changed page affects its own application only', () => {
  const selection = affected({ 'courses/ks3/index.html': '<link rel="stylesheet" href="../../css/style.css?v=compare"><p>new</p>' }, ['src/pages/courses/ks3/index.html']);
  assert.deepEqual(selection.apps, ['ks3']);
});

test('a changed stylesheet or script affects the applications of the pages that load it, through other scripts too', () => {
  assert.deepEqual(affected({ 'css/ks2.css': '.ks2 { color: black }' }, ['public/css/ks2.css']).apps, ['ks2']);
  // book.mjs is loaded by the KS3 page, and by the KS2 page through ks2.mjs
  assert.deepEqual(affected({ 'js/built/book.mjs': 'export const mark = 2;' }, ['public/js/book.mjs']).apps, ['ks2', 'ks3']);
});

test('a changed file that three or more applications share is tested in full nowhere: those applications get the smoke set', () => {
  // the image is loaded by style.css, which every page here but the starters loads
  const sharedImage = affected({ 'images/paper.png': 'new png' }, ['public/images/paper.png']);
  // the main site is the exception: the widely shared files (the menu script, the main stylesheet) are its own
  assert.deepEqual(sharedImage.apps, ['site']);
  assert.deepEqual(sharedImage.smokeApps, ['ks2', 'ks3']);
  assert.equal(sharedImage.everything, false);
  // an application with a change of its own as well is tested in full, and is not listed twice
  const withKs2Page = affected({ 'images/paper.png': 'new png', 'courses/ks2/index.html': '<p>new</p>' }, ['public/images/paper.png', 'src/pages/courses/ks2/index.html']);
  assert.deepEqual(withKs2Page.apps, ['ks2', 'site']);
  assert.deepEqual(withKs2Page.smokeApps, ['ks3']);
  // a file only one or two applications load is theirs: no smoke-only application
  assert.deepEqual(affected({ 'js/built/book.mjs': 'export const mark = 2;' }, ['public/js/book.mjs']).smokeApps, []);
  // a change the built site cannot show still runs everything, in full
  const packages = affected({}, ['package-lock.json']);
  assert.equal(packages.everything, true);
  assert.deepEqual(packages.smokeApps, []);
});

test('the whole smoke set runs whenever a change reaches any application, and never for a changed spec alone', () => {
  const smokeTests = [
    listed('smoke.spec.ts', '/courses/ks2/ loads with one heading', { tags: ['@smoke'] }),
    listed('smoke.spec.ts', '/courses/gcse/ loads with one heading', { tags: ['@smoke'] }),
    listed('ks3-book.spec.ts', 'the Year 7 page links back to KS2'),
    listed('gcse-book.spec.ts', 'the hub lists every topic'),
  ];
  const texts = { 'smoke.spec.ts': "import { SMOKE_SETS } from './support/smoke-pages.mjs';", 'ks3-book.spec.ts': "page.goto('/courses/ks2/')", 'gcse-book.spec.ts': '' };
  const chosen = (selection) => testsFor(smokeTests, { everything: false, apps: [], smokeApps: [], changedSpecs: [], sharedSourceChanged: false, narrationChanged: false, ...selection }, (specFile) => texts[specFile]).map((entry) => entry.titlePath);
  const bothSmokeTests = ['/courses/ks2/ loads with one heading', '/courses/gcse/ loads with one heading'];
  // reached only through shared files: the smoke set, and none of the applications' own tests
  assert.deepEqual(chosen({ smokeApps: ['ks2', 'ks3', 'gcse'] }), bothSmokeTests);
  // one application in full: its tests, and the smoke set for the others
  assert.deepEqual(chosen({ apps: ['ks2'] }), [...bothSmokeTests, 'the Year 7 page links back to KS2']);
  assert.deepEqual(chosen({ sharedSourceChanged: true }), bothSmokeTests);
  // a selection written before smokeApps existed still works
  assert.deepEqual(testsFor(smokeTests, { everything: false, apps: ['gcse'], changedSpecs: [], sharedSourceChanged: false, narrationChanged: false }, (specFile) => texts[specFile]).length, 3);
  assert.deepEqual(chosen({ changedSpecs: ['ks3-book.spec.ts'] }), ['the Year 7 page links back to KS2']);
  assert.deepEqual(chosen({}), []);
});

test('a changed shared file that no page is seen to load runs everything, and so do the security headers', () => {
  assert.equal(affected({ 'images/unused.png': 'new png' }, ['public/images/unused.png']).everything, true);
  assert.equal(affected({ '_headers': '/*\n  X-Frame-Options: SAMEORIGIN\n' }, ['src/site/headers.template']).everything, true);
});

test('a stylesheet or script that no page loads affects no application; a narration recording belongs to none', () => {
  const newScript = affected({ 'js/built/book-assess.mjs': 'export const score = 1;', 'js/book-assess.mjs': 'export const score = 1;' }, ['public/js/book-assess.mjs']);
  assert.deepEqual(newScript.apps, []);
  assert.equal(newScript.everything, false);
  const newClip = affected({ 'audio/book/0407af0e703a8234.ogg': 'ogg', 'audio/book/manifest.json': '{}' }, ['public/audio/book/0407af0e703a8234.ogg', 'public/audio/book/manifest.json']);
  assert.deepEqual(newClip.apps, []);
  assert.equal(newClip.everything, false);
});

test('a script a page names in a data-...-src attribute (loaded later) counts as loaded by that page', () => {
  const site = { ...builtSite, 'contact.html': '<form data-screen-src="js/personal.mjs?v=compare"></form>', 'js/personal.mjs': 'export const screen = 1;' };
  assert.deepEqual(snapshotOfFiles(site).references['contact.html'], ['js/personal.mjs']);
});

test('as the repo stands: only the contact form and the feedback box work out a script address when they run, and both take it from a data-...-src attribute', () => {
  const worksOutAnAddress = readdirSync('public/js').filter((name) => /\.m?js$/.test(name)).filter((name) => {
    const text = readFileSync(`public/js/${name}`, 'utf8');
    return [...text.matchAll(/\bimport\s*\(\s*([^)\s])/g)].some((found) => found[1] !== "'" && found[1] !== '"');
  });
  assert.deepEqual(worksOutAnAddress.sort(), ['contact-form.mjs', 'page-feedback.mjs'], 'a script that imports an address the snapshot cannot read would be missed by the comparison: name the address in a data-...-src attribute, or add the file to isAlwaysEverything in scripts/affected-apps.mjs');
  for (const name of worksOutAnAddress) assert.match(readFileSync(`public/js/${name}`, 'utf8'), /import\(new URL\(root\.dataset\.[a-zA-Z]+Src/);
});

test('a file this PR removes affects the pages that loaded it on main', () => {
  const head = { ...builtSite };
  delete head['css/starters.css'];
  const selection = affectedAppsFor({ baseSnapshot, headSnapshot: snapshotOfFiles(head), changedFiles: ['public/css/starters.css'] });
  assert.deepEqual(selection.apps, ['starters']);
});

test('what the built site cannot show runs everything: the Worker, the packages, the gate, the test tools, the contact form', () => {
  for (const file of ['worker/index.mjs', 'package-lock.json', 'playwright.config.ts', '.github/workflows/claude-pr-automerge.yml', 'test/support/fixtures.ts', 'scripts/test-scope.mjs', 'scripts/affected-apps.mjs', 'scripts/site-apps.mjs', 'wrangler.json', 'src/pages/contact.html', 'public/js/page-feedback.mjs', 'src/pages/privacy.html']) {
    const selection = affected({}, [file]);
    assert.equal(selection.everything, true, file);
    assert.deepEqual(selection.apps, ALL_APP_IDS, file);
  }
});

test('only docs and unit tests changed, and nothing built differs: no application', () => {
  const selection = affected({}, ['docs/ci-gate.md', 'test-unit/ks2.test.mjs', 'README.md']);
  assert.deepEqual(selection.apps, []);
  assert.equal(selection.everything, false);
  assert.equal(selection.sharedSourceChanged, false);
});

const listed = (writtenInFile, titlePath, { tags = [], specFilesToLoad = [], testCount = 1 } = {}) => ({ line: `[chromium] › ${writtenInFile} › ${titlePath}`, writtenInFile, specFilesToLoad, testCount, titlePath, tags });
const specTexts = {
  'ks2-book.spec.ts': "await page.goto('/courses/ks2/');",
  'ks3-book.spec.ts': "await page.goto('/courses/ks3/'); await expect(link).toHaveAttribute('href', '../ks2/');",
  'accessibility.spec.ts': "import { BOOK_PAGES } from './support/book-pages';",
  'print-docx.spec.ts': "import { test } from '@playwright/test';",
  'fmech-book.spec.ts': "import { ALL_PAGES } from './support/pages';\ntest('links', { tag: '@site-links' }, () => {});",
  'ks2-mixed.spec.ts': "import { mixedPageTests } from './support/mixed-page';",
};
const listedTests = [
  listed('ks2-book.spec.ts', 'the hub lists every topic'),
  listed('ks3-book.spec.ts', 'the Year 7 page links back to KS2'),
  listed('accessibility.spec.ts', '/courses/ks2/fractions.html has no axe violations'),
  listed('accessibility.spec.ts', '/courses/gcse/fractions.html has no axe violations'),
  listed('print-docx.spec.ts', 'a worksheet prints'),
  listed('fmech-book.spec.ts', 'links', { tags: ['@site-links'] }),
  listed('fmech-book.spec.ts', 'the answer keys stay noindex'),
  listed('support/mixed-page.ts', 'a mixed page marks an answer', { specFilesToLoad: ['ks2-mixed.spec.ts'] }),
];
const readSpecText = (specFile) => specTexts[specFile] ?? '';
const titlesFor = (selection) => testsFor(listedTests, { everything: false, apps: [], changedSpecs: [], sharedSourceChanged: false, reasons: [], ...selection }, readSpecText).map((entry) => `${entry.writtenInFile}: ${entry.titlePath}`);

test('an affected application runs its own tests, the tests of specs that name it, its pages in shared specs, and the specs about no application', () => {
  assert.deepEqual(titlesFor({ apps: ['ks2'] }), [
    'ks2-book.spec.ts: the hub lists every topic',
    'ks3-book.spec.ts: the Year 7 page links back to KS2',
    'accessibility.spec.ts: /courses/ks2/fractions.html has no axe violations',
    'print-docx.spec.ts: a worksheet prints',
    'support/mixed-page.ts: a mixed page marks an answer',
  ]);
});

test('the main site runs the tests tagged @site-links, not the rest of those specs', () => {
  assert.deepEqual(titlesFor({ apps: ['site'] }), ['print-docx.spec.ts: a worksheet prints', 'fmech-book.spec.ts: links']);
});

test('a changed spec runs whole, whatever is affected; no application and no changed spec runs nothing', () => {
  assert.deepEqual(titlesFor({ changedSpecs: ['fmech-book.spec.ts'] }), ['fmech-book.spec.ts: links', 'fmech-book.spec.ts: the answer keys stay noindex']);
  assert.deepEqual(titlesFor({ changedSpecs: ['ks2-mixed.spec.ts'] }), ['support/mixed-page.ts: a mixed page marks an answer']);
  assert.deepEqual(titlesFor({}), []);
});

test('shared source that changed with no application affected still runs the specs about no application', () => {
  assert.deepEqual(titlesFor({ sharedSourceChanged: true }), ['print-docx.spec.ts: a worksheet prints']);
});

test('everything runs every test', () => {
  assert.equal(testsFor(listedTests, { everything: true, apps: ALL_APP_IDS, changedSpecs: [], sharedSourceChanged: true, reasons: [] }, readSpecText).length, listedTests.length);
});

test('the number of machines follows the time the tests take: one for a few minutes, never more than twelve', () => {
  const weights = { 'ks2-book.spec.ts': 60000 };
  assert.equal(shardCountFor([], weights), 1);
  assert.equal(shardCountFor([listed('ks2-book.spec.ts', 'a', { testCount: 10 })], weights), 1);
  assert.equal(shardCountFor([listed('ks2-book.spec.ts', 'a', { testCount: 40 })], weights), 3);
  assert.equal(shardCountFor([listed('ks2-book.spec.ts', 'a', { testCount: 4000 })], weights), 12);
});

test('a changed narration recording runs every spec that names the recordings, and nothing else', () => {
  const selection = affected({ 'audio/book/0407af0e703a8234.ogg': 'ogg', 'audio/book/manifest.json': '{}' }, ['public/audio/book/manifest.json']);
  assert.equal(selection.narrationChanged, true);
  const narrationTests = [listed('ks2-book.spec.ts', 'every sentence has a clip'), listed('ks2-shape.spec.ts', 'a triangle is drawn')];
  const texts = { 'ks2-book.spec.ts': "readFileSync(join(PUBLIC, 'audio', 'book', 'manifest.json'))", 'ks2-shape.spec.ts': "await page.goto('/courses/ks2/shape.html');" };
  assert.deepEqual(testsFor(narrationTests, selection, (specFile) => texts[specFile]).map((entry) => entry.writtenInFile), ['ks2-book.spec.ts']);
});

test("a test whose title names another course's page still belongs to its own spec's course", () => {
  const spec = appsOfSpec('further-induction.spec.ts', "await page.goto('/courses/further-pure/induction.html');");
  assert.deepEqual([...appsOfTest({ titlePath: 'links back to /courses/a-level/proof.html', tags: [] }, spec)].sort(), ['alevel', 'further']);
});

test('a spec that names a main-site page, the Courses page or the sitemap depends on the main site', () => {
  for (const text of ["await page.goto('/teachers.html');", "await page.goto('/');", "await page.goto('/courses/');", "readFileSync(join(PUBLIC, 'sitemap.xml'), 'utf8')", "await page.goto('/404.html');"]) {
    assert.equal(appsOfSpec('starters.spec.ts', text).apps.has('site'), true, text);
  }
  assert.equal(appsOfSpec('ks2-shape.spec.ts', "await page.goto('/courses/ks2/shape.html');").apps.has('site'), false);
});

test('the plan command, run as the gate runs it with a selection, finishes and shares out only the selected tests', () => {
  // Run for real, as a command: on 18 Dec 2026 shard-plan.mjs and affected-apps.mjs imported each other and this hung.
  const folder = mkdtempSync(join(tmpdir(), 'shard-plan-'));
  try {
    const listing = { suites: [
      { file: 'ks2-book.spec.ts', specs: [{ title: 'the hub lists every topic', file: 'ks2-book.spec.ts', tags: [], tests: [{ projectName: 'chromium' }] }] },
      { file: 'ks3-book.spec.ts', specs: [{ title: 'the hub lists every unit', file: 'ks3-book.spec.ts', tags: [], tests: [{ projectName: 'chromium' }] }] },
    ] };
    writeFileSync(join(folder, 'listing.json'), JSON.stringify(listing));
    const selection = { everything: false, apps: [], changedSpecs: ['ks3-book.spec.ts'], sharedSourceChanged: false, narrationChanged: false };
    const run = spawnSync(process.execPath, ['scripts/shard-plan.mjs', join(folder, 'listing.json'), '1', '1', join(folder, 'count.txt')], { encoding: 'utf8', timeout: 30000, env: { ...process.env, TEST_SELECTION: JSON.stringify(selection) } });
    assert.equal(run.status, 0, run.stderr);
    assert.equal(run.stdout, '[chromium] › ks3-book.spec.ts › the hub lists every unit\n');
    assert.equal(readFileSync(join(folder, 'count.txt'), 'utf8'), '1\n');
  } finally {
    rmSync(folder, { recursive: true, force: true });
  }
});

test('as the repo stands: the specs an independent review found reading another application are tied to it', () => {
  const dependsOn = (specFile) => appsOfSpec(specFile, readFileSync(`test/${specFile}`, 'utf8'));
  for (const specFile of ['starters.spec.ts', 'starter-games.spec.ts', 'book-search.spec.ts', 'ks2-book.spec.ts', 'ks3-book.spec.ts', 'puzzles.spec.ts', 'gcse-lessons.spec.ts', 'alevel-key.spec.ts', 'ks3-ux-round3-b.spec.ts', 'not-found.spec.ts']) {
    assert.equal(dependsOn(specFile).apps.has('site'), true, `${specFile} reads a main-site page or the sitemap`);
  }
  assert.equal(dependsOn('roadmap.spec.ts').apps.has('further'), true, 'roadmap.spec.ts builds Further Pure paths from a list of folder names');
  for (const specFile of ['ks2-book.spec.ts', 'ks3-book.spec.ts', 'book.spec.ts']) assert.equal(dependsOn(specFile).readsNarration, true, `${specFile} checks the narration recordings`);
});

test('as the repo stands: every spec that reads the source of a course page is tied to that course', () => {
  for (const specFile of readdirSync('test').filter((name) => name.endsWith('.spec.ts'))) {
    const text = readFileSync(`test/${specFile}`, 'utf8');
    for (const found of text.matchAll(/'src', 'pages', 'courses', '([a-z0-9-]+)'/g)) {
      const app = SITE_APPS.find((candidate) => candidate.folder === `courses/${found[1]}/`);
      assert.ok(app, `${specFile} reads src/pages/courses/${found[1]}/, which is no application`);
      const dependsOn = appsOfSpec(specFile, text).apps;
      assert.ok(dependsOn.has(app.id), `${specFile} reads the source of ${app.id} pages, but the map does not tie it to ${app.id}: name the folder in the spec, or give it that course's prefix`);
    }
  }
});
