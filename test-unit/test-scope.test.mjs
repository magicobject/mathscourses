// scripts/test-scope.mjs decides which browser tests a change needs (Stop hook and CI gate). One course's files map to
// that course's tests; anything shared runs everything; docs run nothing.
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { existsSync, readFileSync, readdirSync } from 'node:fs';
import { join } from 'node:path';
import { LESSON_LINKS_SPEC, SITE_LINKS_TAG, SITE_SPECS, SMOKE_SPEC, sitePlaywrightFilter, testScopeFor, topicScopeFor } from '../scripts/test-scope.mjs';

test('docs and Markdown only: no browser tests', () => {
  assert.deepEqual(testScopeFor(['docs/further-pure-plan.md', 'README.md']), { course: 'docs', unitTests: '', playwrightFilters: 'none' });
});

test('KS2-only and KS3-only changes run that course\'s tests', () => {
  assert.equal(testScopeFor(['src/book/ks2/load.mjs', 'test/ks2-book.spec.ts']).course, 'ks2');
  assert.equal(testScopeFor(['scripts/build-ks3.mjs']).course, 'ks3');
});

test('the KS3 fast tier and its lints are KS3 files: they run the KS3 unit tests (including the lints) and the KS3 browser specs, nothing more', () => {
  const files = ['test/ks3-fast.spec.ts', 'test/support/ks3-pages.ts', 'test-unit/ks3-lints.test.mjs', 'test-unit/ks3-lints-known.json', 'test-unit/support/ks3-lints.mjs', 'src/book/ks3/units/y7-ready/page.html'];
  assert.deepEqual(testScopeFor(files), { course: 'ks3', unitTests: 'test-unit/ks3*.test.mjs', playwrightFilters: ['test/ks3-', SMOKE_SPEC] });
});

test('the Playwright config and the package scripts are shared, so they run everything', () => {
  assert.equal(testScopeFor(['playwright.config.ts', 'test/ks3-fast.spec.ts']).playwrightFilters, 'all');
  assert.equal(testScopeFor(['package.json', 'test/support/ks3-pages.ts']).playwrightFilters, 'all');
});

test('a GCSE topic page alone runs the GCSE book specs', () => {
  const scope = testScopeFor(['src/pages/courses/gcse/fractions.html']);
  assert.equal(scope.course, 'gcse');
  assert.deepEqual(scope.playwrightFilters, ['test/book.spec.ts', 'test/book-search.spec.ts', 'test/gcse-figure-text.spec.ts', LESSON_LINKS_SPEC, SMOKE_SPEC]);
});

test('A-level topic pages run their own spec and the shared A-level specs', () => {
  const scope = testScopeFor(['src/pages/courses/a-level/quadratics.html']);
  assert.equal(scope.course, 'alevel');
  assert.ok(scope.playwrightFilters.includes('test/alevel-book.spec.ts'));
  assert.ok(scope.playwrightFilters.includes(LESSON_LINKS_SPEC), 'a lesson may link to the graph sketcher, so every link is opened');
});

test('Further Pure-only changes run the Further Pure book spec and nothing else', () => {
  for (const files of [
    ['src/book/further/topics.mjs'],
    ['src/pages/courses/further-pure/index.html', 'src/pages/courses/further-pure/complex-arithmetic.html'],
    ['scripts/build-further.mjs'],
    ['public/css/book-further.css', 'test/further-book.spec.ts', 'test/support/further-pages.ts', 'test-unit/further.test.mjs'],
    ['src/book/further/glossary.mjs', 'docs/further-pure-plan.md'],
  ]) {
    assert.deepEqual(testScopeFor(files), { course: 'further', unitTests: 'test-unit/*.test.mjs', playwrightFilters: ['test/further-', LESSON_LINKS_SPEC, SMOKE_SPEC] }, files.join(', '));
  }
});

test('every Further Pure spec is in scope, not only the book spec', () => {
  assert.deepEqual(testScopeFor(['test/further-structure.spec.ts']).playwrightFilters, ['test/further-', LESSON_LINKS_SPEC, SMOKE_SPEC]);
});

test('shared engine files, even with Further Pure files beside them, run everything', () => {
  for (const shared of ['scripts/book-lib.mjs', 'scripts/topic-book-lib.mjs', 'scripts/build-topic-book.mjs', 'scripts/build.mjs', 'scripts/test-scope.mjs', 'public/js/book.mjs', 'public/css/book.css', 'public/css/book-alevel.css']) {
    assert.equal(testScopeFor([shared, 'src/book/further/topics.mjs']).playwrightFilters, 'all', shared);
  }
});

test('Further Pure files mixed with another course run everything', () => {
  assert.equal(testScopeFor(['src/book/further/topics.mjs', 'src/book/ks2/load.mjs']).playwrightFilters, 'all');
  assert.equal(testScopeFor(['src/book/further/topics.mjs', 'src/pages/courses/a-level/quadratics.html']).playwrightFilters, 'all');
});

test('Statistics-only changes run the Statistics specs and nothing else', () => {
  for (const files of [
    ['src/book/stats/topics.mjs'],
    ['src/book/stats/data-set/met-office-stations-v1.csv', 'src/book/stats/figures/binomial.mjs'],
    ['src/pages/courses/a-level-statistics/index.html', 'src/pages/courses/a-level-statistics/binomial.html'],
    ['scripts/build-stats.mjs', 'scripts/stats-data-set.mjs'],
    ['test/stats-book.spec.ts', 'test/support/stats-pages.ts', 'test-unit/stats.test.mjs', 'test-unit/stats-figures.test.mjs'],
    ['src/book/stats/glossary.mjs', 'docs/alevel-statistics-plan.md'],
  ]) {
    assert.deepEqual(testScopeFor(files), { course: 'stats', unitTests: 'test-unit/*.test.mjs', playwrightFilters: ['test/stats-', SMOKE_SPEC] }, files.join(', '));
  }
});

test('Statistics files with shared engine files or another course run everything', () => {
  for (const other of ['scripts/topic-book-lib.mjs', 'scripts/build-topic-book.mjs', 'scripts/book-lib.mjs', 'public/css/book-alevel.css', 'src/book/further/topics.mjs', 'src/book/topics.mjs', 'src/pages/courses/a-level/binomial-positive.html']) {
    assert.equal(testScopeFor(['src/book/stats/topics.mjs', other]).playwrightFilters, 'all', other);
  }
});

test('what the two statistics books share (figure library, stylesheet, glossary pictures) runs everything', () => {
  for (const shared of ['src/book/stats/figure-lib.mjs', 'public/css/book-stats.css', 'src/book/fstats/term-figures/draw.mjs', 'src/book/fstats/term-figures/testing.mjs']) {
    assert.equal(testScopeFor([shared]).playwrightFilters, 'all', shared);
  }
});

test('Further Statistics-only changes run the Further Statistics specs and nothing else', () => {
  for (const files of [
    ['src/book/fstats/topics.mjs', 'src/book/fstats/tables.mjs'],
    ['src/book/fstats/figure-lib.mjs', 'src/book/fstats/figures/poisson.mjs', 'src/book/fstats/glossary/poisson.mjs', 'src/book/fstats/topics/poisson.mjs'],
    ['src/pages/courses/further-statistics/index.html', 'src/pages/courses/further-statistics/poisson.html'],
    ['scripts/build-fstats.mjs', 'scripts/fstats-distributions.mjs', 'scripts/fstats-tables.mjs', 'scripts/fstats-page-wording.mjs'],
    ['public/css/book-fstats.css', 'test/fstats-book.spec.ts', 'test/support/fstats-pages.ts', 'test/support/fstats-figure-samples.mjs', 'test-unit/fstats.test.mjs', 'test-unit/fstats-poisson.test.mjs', 'test-unit/support/fstats-page-source.mjs'],
    ['src/book/fstats/glossary.mjs', 'docs/further-statistics-plan.md'],
  ]) {
    assert.deepEqual(testScopeFor(files), { course: 'fstats', unitTests: 'test-unit/*.test.mjs', playwrightFilters: ['test/fstats-', SMOKE_SPEC] }, files.join(', '));
  }
});

test('Further Statistics files are never filed under Further Pure or A-level Statistics, and mixed with another course run everything', () => {
  assert.equal(testScopeFor(['test/fstats-poisson.spec.ts']).course, 'fstats');
  assert.equal(testScopeFor(['test-unit/fstats-poisson.test.mjs']).course, 'fstats');
  for (const other of ['scripts/topic-book-lib.mjs', 'scripts/page-facts.mjs', 'scripts/book-math.mjs', 'src/book/stats/topics.mjs', 'src/book/further/topics.mjs', 'src/pages/courses/a-level-statistics/binomial.html']) {
    assert.equal(testScopeFor(['src/book/fstats/topics.mjs', other]).playwrightFilters, 'all', other);
  }
});

test('Mechanics-only changes run the Mechanics specs and nothing else', () => {
  for (const files of [
    ['src/book/mech/topics.mjs'],
    ['src/book/mech/figures/suvat.mjs', 'src/book/mech/glossary/suvat.mjs'],
    ['src/pages/courses/a-level-mechanics/index.html', 'src/pages/courses/a-level-mechanics/suvat.html'],
    ['scripts/build-mech.mjs'],
    ['test/mech-book.spec.ts', 'test/support/mech-pages.ts', 'test/support/mech-figure-samples.mjs', 'test-unit/mech.test.mjs', 'test-unit/mech-figures.test.mjs'],
    ['src/book/mech/glossary.mjs', 'docs/alevel-mechanics-plan.md'],
  ]) {
    assert.deepEqual(testScopeFor(files), { course: 'mech', unitTests: 'test-unit/*.test.mjs', playwrightFilters: ['test/mech-', SMOKE_SPEC] }, files.join(', '));
  }
});

test('Mechanics files with shared engine files or another course run everything', () => {
  for (const other of ['scripts/topic-book-lib.mjs', 'scripts/build-topic-book.mjs', 'scripts/book-lib.mjs', 'public/css/book-alevel.css', 'src/book/stats/topics.mjs', 'src/book/topics.mjs', 'src/pages/courses/a-level/binomial-positive.html', 'src/pages/courses/a-level-statistics/binomial.html']) {
    assert.equal(testScopeFor(['src/book/mech/topics.mjs', other]).playwrightFilters, 'all', other);
  }
});

test('the Mechanics figure library and stylesheet are shared: Further Mechanics uses them too, so a change runs everything', () => {
  for (const shared of ['src/book/mech/figure-lib.mjs', 'public/css/book-mech.css']) {
    assert.equal(testScopeFor([shared]).playwrightFilters, 'all', shared);
  }
});

test('Further Mechanics-only changes run the Further Mechanics specs and nothing else', () => {
  for (const files of [
    ['src/book/fmech/topics.mjs', 'src/book/fmech/standard-results.mjs'],
    ['src/book/fmech/figure-lib.mjs', 'src/book/fmech/figures/power.mjs', 'src/book/fmech/glossary/power.mjs', 'src/book/fmech/topics/power.mjs'],
    ['src/pages/courses/further-mechanics/index.html', 'src/pages/courses/further-mechanics/power.html'],
    ['scripts/build-fmech.mjs', 'scripts/fmech-boards.mjs'],
    ['public/css/book-fmech.css', 'test/fmech-book.spec.ts', 'test/support/fmech-pages.ts', 'test/support/fmech-figure-samples.mjs', 'test-unit/fmech.test.mjs', 'test-unit/fmech-power.test.mjs', 'test-unit/support/fmech-page-source.mjs'],
    ['src/book/fmech/glossary.mjs', 'docs/further-mechanics-plan.md'],
  ]) {
    assert.deepEqual(testScopeFor(files), { course: 'fmech', unitTests: 'test-unit/*.test.mjs', playwrightFilters: ['test/fmech-', SMOKE_SPEC] }, files.join(', '));
  }
});

test('Beyond A-level-only changes run the Beyond A-level specs and nothing else', () => {
  for (const files of [
    ['src/book/beyond/topics.mjs', 'src/book/beyond/pages.mjs'],
    ['src/book/beyond/glossary/habit-read-question.mjs', 'src/book/beyond/topics/habit-read-question.mjs'],
    ['src/pages/courses/beyond/index.html', 'src/pages/courses/beyond/habit-read-question.html'],
    ['scripts/build-beyond.mjs'],
    ['scripts/beyond-papers.mjs', 'public/js/beyond-paper.mjs', 'src/pages/courses/beyond/papers/habits-open-sample.html', 'src/book/beyond/papers.mjs'],
    ['test/beyond-book.spec.ts', 'test/support/beyond-pages.ts', 'test-unit/beyond.test.mjs', 'test-unit/beyond-habit-read-question.test.mjs'],
  ]) {
    assert.deepEqual(testScopeFor(files), { course: 'beyond', unitTests: 'test-unit/*.test.mjs', playwrightFilters: ['test/beyond-', LESSON_LINKS_SPEC, SMOKE_SPEC] }, files.join(', '));
  }
  assert.equal(testScopeFor(['src/book/beyond/topics.mjs', 'src/book/mech/topics.mjs']).course, 'all', 'mixed with another course runs everything');
});

test('Further Mechanics files are never filed under Further Pure or A-level Mechanics, and mixed with another course run everything', () => {
  assert.equal(testScopeFor(['test/fmech-power.spec.ts']).course, 'fmech');
  assert.equal(testScopeFor(['test-unit/fmech-power.test.mjs']).course, 'fmech');
  for (const other of ['scripts/topic-book-lib.mjs', 'scripts/build-topic-book.mjs', 'scripts/page-facts.mjs', 'scripts/book-math.mjs', 'src/book/mech/topics.mjs', 'src/book/mech/figure-lib.mjs', 'src/book/further/topics.mjs', 'src/pages/courses/a-level-mechanics/suvat.html']) {
    assert.equal(testScopeFor(['src/book/fmech/topics.mjs', other]).playwrightFilters, 'all', other);
  }
});

test('an empty change list runs everything', () => {
  assert.equal(testScopeFor([]).playwrightFilters, 'all');
});

test('lesson starter files alone run the starters spec; with a shared file they run everything', () => {
  const scope = testScopeFor(['src/starters/content/nature.mjs', 'src/starters/calendar.mjs', 'public/js/starters.mjs', 'test/starters.spec.ts']);
  assert.equal(scope.course, 'starters');
  assert.deepEqual(scope.playwrightFilters, ['test/starters.spec.ts', SMOKE_SPEC]);
  assert.equal(testScopeFor(['src/starters/calendar.mjs', 'scripts/page-shell.mjs']).playwrightFilters, 'all');
  assert.equal(testScopeFor(['src/starters/calendar.mjs', 'src/pages/teachers.html']).playwrightFilters, 'all');
});

// The "site" scope (owner decision, 18 Dec 2026): a simple page of the main site runs the main site's specs and the
// tests tagged @site-links, not the course books.
const noOtherSpecs = { otherSpecs: [] };

test('a simple main-site page alone runs the site scope: one filter, with no space in it (the gate splits filters on spaces)', () => {
  const scope = testScopeFor(['src/pages/introduction.html', 'docs/backlog.md'], noOtherSpecs);
  assert.equal(scope.course, 'site');
  assert.deepEqual(scope.playwrightFilters, [sitePlaywrightFilter]);
  assert.doesNotMatch(sitePlaywrightFilter, / /);
});

test('the site filter picks the main site\'s specs and the @site-links tests, and no spec whose name merely ends the same way', () => {
  const pattern = new RegExp(sitePlaywrightFilter.replace(/^--grep=/, ''));
  for (const spec of SITE_SPECS) assert.match(`chromium ${spec}.spec.ts a title`, pattern);
  assert.match('chromium test\\nav.spec.ts a title', pattern);
  assert.match('chromium test/nav.spec.ts a title', pattern);
  assert.match(`chromium further-book.spec.ts only the home page links to it ${SITE_LINKS_TAG}`, pattern);
  assert.doesNotMatch('chromium further-book.spec.ts the hub lists every topic', pattern);
  assert.doesNotMatch('chromium fmech-nav.spec.ts a title', pattern);
  assert.doesNotMatch('chromium accessibility.spec.ts /courses/gcse/ has no axe violations', pattern);
});

test('the site scope may change its own specs and the page list beside the page', () => {
  const files = ['src/pages/introduction.html', 'test/support/pages.ts', 'test/page-content.spec.ts', 'test/accessibility-site.spec.ts'];
  assert.equal(testScopeFor(files, noOtherSpecs).course, 'site');
  assert.equal(testScopeFor(['test/page-content.spec.ts'], noOtherSpecs).course, 'all', 'a spec changed with no page is not a page change');
});

test('the home, 404, privacy and contact pages are never simple: they run everything', () => {
  for (const page of ['index', '404', 'privacy', 'contact']) {
    assert.equal(testScopeFor([`src/pages/${page}.html`], noOtherSpecs).playwrightFilters, 'all', page);
  }
});

test('a page that a spec outside the site specs names is not simple; a longer page name is not mistaken for it', () => {
  const otherSpecs = [{ name: 'book.spec.ts', text: "await page.goto('/parents-homework.html');" }];
  assert.equal(testScopeFor(['src/pages/parents-homework.html'], { otherSpecs }).playwrightFilters, 'all');
  assert.equal(testScopeFor(['src/pages/parents.html'], { otherSpecs }).course, 'site', 'only parents-homework.html is named');
  assert.equal(testScopeFor(['src/pages/homework.html'], { otherSpecs }).course, 'site');
});

test('a simple page with anything shared, a course page or a stylesheet beside it runs everything', () => {
  for (const other of ['public/css/style.css', 'templates/page.html', 'src/pages/courses/gcse/fractions.html', 'public/images/photo.png', 'test/book.spec.ts']) {
    assert.equal(testScopeFor(['src/pages/introduction.html', other], noOtherSpecs).playwrightFilters, 'all', other);
  }
});

test('as the repo stands: the Introduction page is simple, the Parents and Teachers pages are not', () => {
  assert.equal(testScopeFor(['src/pages/introduction.html']).course, 'site');
  assert.equal(testScopeFor(['src/pages/parents.html']).playwrightFilters, 'all');
  assert.equal(testScopeFor(['src/pages/teachers.html']).playwrightFilters, 'all');
});

test('every spec that reads the list of main pages is a site spec or has a test tagged @site-links, so the site scope cannot miss a check of those pages', () => {
  const testFolder = join(import.meta.dirname, '..', 'test');
  for (const name of readdirSync(testFolder).filter((file) => file.endsWith('.spec.ts'))) {
    const text = readFileSync(join(testFolder, name), 'utf8');
    if (!/from '\.\/support\/pages'/.test(text) || SITE_SPECS.includes(name.replace(/\.spec\.ts$/, ''))) continue;
    const usesOfThePageList = (text.match(/\b(?:ALL_PAGES|PAGES)\b/g) ?? []).length - 1; // less the import
    const taggedTests = (text.match(/tag: '@site-links'/g) ?? []).length;
    assert.ok(taggedTests >= 1 && taggedTests >= usesOfThePageList, `${name} reads the main pages in ${usesOfThePageList} place(s) but tags ${taggedTests} test(s) ${SITE_LINKS_TAG}`);
  }
});

test('every scope that runs browser tests also runs the smoke set, so the other applications are at least smoke tested', () => {
  assert.ok(existsSync(SMOKE_SPEC), 'the smoke spec is where the scopes say it is');
  const oneCourseChanges = [
    'src/book/ks2/load.mjs', 'src/book/ks3/topics.mjs', 'src/book/further/topics.mjs', 'src/book/stats/topics.mjs',
    'src/book/fstats/topics.mjs', 'src/book/mech/topics.mjs', 'src/book/fmech/topics.mjs', 'src/starters/calendar.mjs',
    'src/pages/courses/a-level/quadratics.html', 'src/pages/courses/gcse/fractions.html',
  ];
  for (const file of oneCourseChanges) {
    const scope = testScopeFor([file]);
    assert.notEqual(scope.course, 'all', file);
    assert.ok(scope.playwrightFilters.includes(SMOKE_SPEC), `${file}: the ${scope.course} scope runs the smoke set`);
  }
  assert.ok(sitePlaywrightFilter.endsWith('|@smoke'), 'the site scope selects the tests tagged @smoke');
});

test('a change to one topic of a book runs that topic, the tests naming its page and the smoke set, on the laptop', () => {
  const scope = topicScopeFor(['src/pages/courses/further-pure/vector-product.html', 'test-unit/fixtures/question-ids.json', 'docs/backlog.md']);
  assert.deepEqual(scope?.topics, ['further-vector-product']);
  const grep = new RegExp(scope.playwrightFilter.replace('--grep=', ''));
  assert.match(' further-vector-product.spec.ts:1:1 anything', grep);
  assert.match('further-book.spec.ts:1:1 /courses/further-pure/vector-product.html has no axe violations', grep);
  assert.match('smoke.spec.ts:1:1 a page loads @smoke', grep);
  assert.doesNotMatch(' further-vector-planes.spec.ts:1:1 anything', grep);
  assert.doesNotMatch('further-book.spec.ts:1:1 /courses/further-pure/vector-planes.html has no axe violations', grep);
});

test('two topics, from two books, run both', () => {
  const scope = topicScopeFor(['src/pages/courses/a-level/trig-triangles.html', 'src/book/further/figures/vector-product.mjs']);
  assert.deepEqual(scope?.topics, ['alevel-trig-triangles', 'further-vector-product']);
});

test('the whole-book checks and other topic specs that visit the page run too', () => {
  const grep = new RegExp(topicScopeFor(['src/pages/courses/a-level/vectors-3d.html']).playwrightFilter.replace('--grep=', ''));
  for (const spec of ['alevel-language', 'alevel-structure', 'alevel-key', 'alevel-proofs']) assert.match(` ${spec}.spec.ts:1:1 anything`, grep, spec);
  assert.doesNotMatch(' alevel-book.spec.ts:1:1 anything', grep);
});

test('a figure module that another figure module imports is shared', () => {
  for (const shared of ['src/book/alevel/figures/vectors-3d.mjs', 'src/book/further/figures/vector-planes.mjs', 'src/book/further/figures/polar-coordinates.mjs']) {
    assert.equal(topicScopeFor([shared]), null, shared);
  }
});

test('anything beyond named topics keeps the wider scope', () => {
  const topicPage = 'src/pages/courses/further-pure/vector-product.html';
  for (const other of ['public/css/book.css', 'scripts/book-math.mjs', 'src/book/further/topics.mjs', 'src/book/further/topics/vector-product.mjs', 'src/book/alevel/glossary/sequences.mjs', 'src/book/mech/term-figures/projectiles.mjs', 'src/pages/courses/further-pure/index.html', 'src/pages/courses/further-pure/glossary.html', 'test/further-book.spec.ts', 'src/pages/courses/gcse/index.html']) {
    assert.equal(topicScopeFor([topicPage, other]), null, other);
  }
  assert.equal(topicScopeFor(['test-unit/fixtures/question-ids.json']), null);
  assert.equal(topicScopeFor(['docs/backlog.md']), null);
  assert.equal(topicScopeFor([]), null);
});

// Playwright matches a filter against the whole path of a spec, so a filter a folder name can contain selects everything.
test('no course filter can be matched by the name of the folder the repo is in', () => {
  const courseFiles = ['ks1', 'ks2', 'ks3'].map((course) => `src/book/${course}/load.mjs`).concat(['further', 'stats', 'fstats', 'fmech', 'beyond', 'university', 'mech'].map((course) => `src/book/${course}/topics.mjs`), ['src/starters/calendar.mjs', 'src/pages/big-ideas/index.html']);
  for (const file of courseFiles) {
    const { playwrightFilters } = testScopeFor([file], { otherSpecs: [] });
    assert.ok(Array.isArray(playwrightFilters), file);
    for (const filter of playwrightFilters) assert.ok(filter.startsWith('test/'), `${file}: the filter ${filter} must start with test/`);
  }
});
