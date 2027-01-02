#!/usr/bin/env node
// Which browser tests a set of changed files needs. One source for both the Stop hook's quick check
// (scripts/test-changed.mjs) and the CI gate (.github/workflows/claude-pr-automerge.yml), agreed with the owner on
// 1 Dec 2026: a PR that only touches one course needs a green build for that course; anything shared runs everything.
//
// As a command: `node scripts/test-scope.mjs <file-with-changed-paths>` prints one line, `playwright=<args>`,
// where <args> is `none`, `all`, or the space-separated filters to pass to `playwright test` (so no filter may
// contain a space), and a line `shards=[1,2,...]`, the machines the CI gate shares those tests between.
import { existsSync, readFileSync, readdirSync } from 'node:fs';
import { posix } from 'node:path';
import { pathToFileURL } from 'node:url';

const isDoc = (f) => f.startsWith('docs/') || (f.endsWith('.md') && !f.startsWith('public/') && !f.startsWith('src/'));
const isKs1 = (f) => /^(src\/book\/ks1\/|src\/pages\/courses\/ks1\/|scripts\/build-ks1\.mjs$|public\/css\/ks1\.css$|public\/js\/ks1[-.]|test\/ks1-|test-unit\/ks1)/.test(f);
const isKs2 = (f) => /^(src\/book\/ks2\/|src\/pages\/courses\/ks2\/|scripts\/build-ks2\.mjs$|public\/css\/ks2\.css$|public\/js\/ks2[-.]|test\/ks2-|test-unit\/ks2)/.test(f);
const isKs3 = (f) => /^(src\/book\/ks3\/|src\/pages\/courses\/ks3\/|scripts\/build-ks3\.mjs$|scripts\/ks3-lesson[a-z-]*\.mjs$|public\/css\/ks3\.css$|public\/js\/ks3\.mjs$|test\/ks3-|test\/support\/ks3-pages\.ts$|test-unit\/ks3|test-unit\/support\/ks3-)/.test(f);
const isFurther = (f) => /^(src\/book\/further\/|src\/pages\/courses\/further-pure\/|scripts\/build-further\.mjs$|public\/css\/book-further\.css$|test\/further-|test\/support\/further-pages\.ts$|test-unit\/further)/.test(f);
// The Statistics figure library and stylesheet are also used by Further Statistics, and the Statistics glossary reuses the
// Further Statistics glossary pictures and their drawing kit, so a change to any of these is shared.
const isSharedWithFstats = (f) => f === 'src/book/stats/figure-lib.mjs' || f === 'public/css/book-stats.css' || f.startsWith('src/book/fstats/term-figures/');
const isStats = (f) => !isSharedWithFstats(f) && /^(src\/book\/stats\/|src\/pages\/courses\/a-level-statistics\/|scripts\/build-stats\.mjs$|scripts\/stats-[a-z-]+\.mjs$|test\/stats-|test\/support\/stats-pages\.ts$|test-unit\/stats)/.test(f);
// Further Statistics: every file and test is prefixed fstats (never further-stats or stats-further, which the two
// patterns above would claim). docs/further-statistics-plan.md, section 4.
const isFstats = (f) => !isSharedWithFstats(f) && /^(src\/book\/fstats\/|src\/pages\/courses\/further-statistics\/|scripts\/build-fstats\.mjs$|scripts\/fstats-[a-z-]+\.mjs$|public\/css\/book-fstats\.css$|test\/fstats-|test\/support\/fstats-|test-unit\/fstats|test-unit\/support\/fstats-)/.test(f);
// Further Mechanics: every file and test is prefixed fmech (never further-mech or mech-further, which the Further Pure
// and Mechanics patterns would claim). docs/further-mechanics-plan.md, section 4.
const isFmech = (f) => /^(src\/book\/fmech\/|src\/pages\/courses\/further-mechanics\/|scripts\/build-fmech\.mjs$|scripts\/fmech-[a-z-]+\.mjs$|public\/css\/book-fmech\.css$|test\/fmech-|test\/support\/fmech-|test-unit\/fmech|test-unit\/support\/fmech-)/.test(f);
// Beyond A-level (the STEP and TMUA bridge course): every file and test is prefixed beyond. docs/step-tmua-plan.md, section 6.
// public/js/beyond-*.mjs (the exam-conditions papers' script) is loaded by the Beyond practice papers only.
const isBeyond = (f) => /^(src\/book\/beyond\/|src\/pages\/courses\/beyond\/|scripts\/build-beyond\.mjs$|scripts\/beyond-[a-z-]+\.mjs$|public\/css\/book-beyond\.css$|public\/js\/beyond-[a-z-]+\.mjs$|test\/beyond-|test\/support\/beyond-|test-unit\/beyond|test-unit\/support\/beyond-)/.test(f);
// Big Ideas (src/pages/big-ideas/, tests prefixed big-ideas): its own application, tested with the smoke set only.
const isBigIdeas = (f) => /^(src\/pages\/big-ideas\/|scripts\/build-big-ideas[a-z-]*\.mjs$|test\/big-ideas|test\/support\/big-ideas-|test-unit\/big-ideas|public\/js\/big-ideas-|public\/css\/big-ideas\.css$)/.test(f);
// University Maths (src/pages/university/, every file and test prefixed university): its own application. docs/university-maths-plan.md.
const isUniversity = (f) => /^(src\/book\/university\/|src\/pages\/university\/|scripts\/build-university\.mjs$|scripts\/university-[a-z-]+\.mjs$|public\/css\/book-university\.css$|test\/university[-.]|test\/support\/university-|test-unit\/university[-.]|test-unit\/support\/university-)/.test(f);
// The Mechanics figure library and stylesheet are also used by Further Mechanics, so a change to either is shared.
const isSharedWithFmech = (f) => f === 'src/book/mech/figure-lib.mjs' || f === 'public/css/book-mech.css';
const isMech = (f) => !isSharedWithFmech(f) && /^(src\/book\/mech\/|src\/pages\/courses\/a-level-mechanics\/|scripts\/build-mech\.mjs$|public\/css\/book-mech\.css$|test\/mech-|test\/support\/mech-|test-unit\/mech)/.test(f);
// The lesson starters (docs/starters.md): their content, build, script, style and tests.
const isStarters = (f) => /^(src\/starters\/|scripts\/build-starters\.mjs$|public\/css\/starters\.css$|public\/js\/starters\.mjs$|test\/starters\.spec\.ts$|test-unit\/starters\.test\.mjs$)/.test(f);
const alevelTopicOf = (f) => f.match(/^(?:src\/pages\/courses\/a-level\/|test\/alevel-)([a-z0-9-]+)\.(?:html|spec\.ts)$/)?.[1];
const sharedAlevelSpecs = ['alevel-book', 'alevel-structure', 'alevel-layout', 'alevel-language', 'alevel-mc', 'alevel-key', 'alevel-math-fit'];
const isGcsePage = (f) => /^src\/pages\/courses\/gcse\/[a-z0-9-]+\.html$/.test(f);

// The simple pages of the main site (the "site" scope, owner decision 18 Dec 2026): a top-level page such as
// /introduction.html that no course test names. A change to one runs the main site's own specs and the tests tagged
// @site-links (each course's "which pages link to this course" check, which reads every main page), not the books.
//   - never simple: the home page and the 404 page (most course specs read them), and the privacy and contact pages
//     (CLAUDE.md: any change to the contact form runs the whole suite).
//   - never simple: a page that a spec outside SITE_SPECS names (the Parents and Teachers pages, for example).
export const SITE_SPECS = ['accessibility-site', 'nav', 'footer', 'not-found', 'page-content', 'no-third-party'];
/** The smoke set (owner decision, 18 Dec 2026): it runs with every scope that runs browser tests, so a change to one
 * application still smoke tests the others. */
export const SMOKE_SPEC = 'test/smoke.spec.ts';
export const SMOKE_TAG = '@smoke';
/** Opens every {graph:...} link of the lessons in the graph sketcher: run for a change to a course that may have one. */
export const LESSON_LINKS_SPEC = 'test/graph-sketcher.spec.ts';
export const SITE_LINKS_TAG = '@site-links';
const neverSimplePages = new Set(['index', '404', 'privacy', 'contact']);
const topLevelPageOf = (f) => f.match(/^src\/pages\/([a-z0-9-]+)\.html$/)?.[1];
const isSiteTestFile = (f) => f === 'test/support/pages.ts' || SITE_SPECS.some((spec) => f === `test/${spec}.spec.ts`);

/** The spec files outside SITE_SPECS, as `{ name, text }`, read from test/. A seam for the unit tests. */
function readOtherSpecs() {
  if (!existsSync('test')) return [];
  return readdirSync('test')
    .filter((name) => name.endsWith('.spec.ts') && !SITE_SPECS.includes(name.replace(/\.spec\.ts$/, '')))
    .map((name) => ({ name, text: readFileSync(`test/${name}`, 'utf8') }));
}

/** True when the page (a file name without .html) is one no spec outside SITE_SPECS mentions by name. */
function isSimplePage(pageName, otherSpecs) {
  if (neverSimplePages.has(pageName)) return false;
  // "parents" must not be found inside "parents-homework.html", so the name has to start after a quote or a slash.
  const namesThePage = new RegExp(`['"\`/]${pageName}\\.html`);
  return !otherSpecs.some((spec) => namesThePage.test(spec.text));
}

/** The one Playwright argument that selects the site scope: every test in SITE_SPECS, every test tagged @site-links, and the smoke set. */
export const sitePlaywrightFilter = `--grep=[\\\\/\\s](${SITE_SPECS.join('|')})[.]spec[.]ts|${SITE_LINKS_TAG}|${SMOKE_TAG}`;

// One topic at a time, on the laptop only (owner decision, 23 Dec 2026): a change to a topic of a book runs that
// topic's spec and the other topic specs that name its page, the book's whole-book checks, the tests whose title names
// its page, and the smoke set. The CI gate does not use this. [pages folder, source folder and test prefix]
const TOPIC_BOOKS = [
  { pages: 'a-level', book: 'alevel' },
  { pages: 'further-pure', book: 'further' },
  { pages: 'a-level-statistics', book: 'stats' },
  { pages: 'further-statistics', book: 'fstats' },
  { pages: 'a-level-mechanics', book: 'mech' },
  { pages: 'further-mechanics', book: 'fmech' },
];
// Changes with any in-place change to a question's wording, so it goes with the topic that changed.
const QUESTION_FIXTURE = 'test-unit/fixtures/question-ids.json';
const notTopics = new Set(['index', 'glossary']);
// The specs that check every page of a book from its source (and the figures): their titles name no page.
const BOOK_CHECK_SPECS = ['structure', 'language', 'key', 'figures'];

/** The figure modules that import other modules: a figure file one of these imports is not one topic's own. */
function figureImports() {
  if (!existsSync('src/book')) return new Set();
  const imported = new Set();
  for (const bookFolder of readdirSync('src/book', { withFileTypes: true }).filter((entry) => entry.isDirectory())) {
    for (const figureFolder of ['figures', 'term-figures']) {
      const folder = `src/book/${bookFolder.name}/${figureFolder}`;
      if (!existsSync(folder)) continue;
      for (const name of readdirSync(folder).filter((file) => file.endsWith('.mjs'))) {
        for (const [, specifier] of readFileSync(`${folder}/${name}`, 'utf8').matchAll(/from '([.][^']+)'/g)) imported.add(posix.join(folder, specifier));
      }
    }
  }
  return imported;
}

/** The topic a file belongs to alone, as `{ pages, book, topic }`, or null when it belongs to more than one topic or none. */
function topicOfFile(file, exists, imported) {
  // A topic's data (topics/), glossary and term figures feed other pages, so they are never one topic's alone.
  if (imported.has(file)) return null;
  for (const { pages, book } of TOPIC_BOOKS) {
    const topic = [
      `^src/pages/courses/${pages}/([a-z0-9-]+)[.]html$`,
      `^src/book/${book}/figures/([a-z0-9-]+)[.]mjs$`,
      `^test/${book}-([a-z0-9-]+)[.]spec[.]ts$`,
      `^test-unit/${book}-([a-z0-9-]+)[.]test[.]mjs$`,
    ].map((pattern) => file.match(new RegExp(pattern))?.[1]).find(Boolean);
    // A topic is a name with both a page and a spec of its own; anything else (book.spec, say) is not one.
    if (topic && !notTopics.has(topic) && exists(`src/pages/courses/${pages}/${topic}.html`) && exists(`test/${book}-${topic}.spec.ts`)) return { pages, book, topic };
  }
  return null;
}

/**
 * The Playwright `--grep` for a change that touches only named topics, or null when it touches anything else.
 * @param {string[]} changedFiles paths relative to the repo root
 * @param {{ exists?: (path: string) => boolean, specs?: { name: string, text: string }[], imported?: Set<string> }} [options] seams for the unit tests
 * @returns {{ topics: string[], playwrightFilter: string } | null}
 */
export function topicScopeFor(changedFiles, { exists = existsSync, specs = readOtherSpecs(), imported = figureImports() } = {}) {
  const code = changedFiles.map((f) => f.trim().replace(/\\/g, '/')).filter((f) => f && !isDoc(f) && f !== QUESTION_FIXTURE);
  const owners = code.map((f) => topicOfFile(f, exists, imported));
  if (!code.length || owners.includes(null)) return null;
  const unique = [...new Map(owners.map((o) => [`${o.book}-${o.topic}`, o])).values()];
  const names = new Set();
  for (const { book, topic } of unique) {
    for (const check of BOOK_CHECK_SPECS) names.add(`${book}-${check}`);
    names.add(`${book}-${topic}`);
    // Another topic's spec that visits this page: specs name it as 'topic', '.../topic' or 'topic.html'.
    const namesThePage = new RegExp(`['"\`/]${topic}([.]html|['"\`])`);
    for (const spec of specs) if (spec.name.startsWith(`${book}-`) && spec.name !== `${book}-book.spec.ts` && namesThePage.test(spec.text)) names.add(spec.name.replace('.spec.ts', ''));
  }
  const pagePaths = unique.map((o) => `/courses/${o.pages}/(key/)?${o.topic}[.]html`);
  return { topics: unique.map((o) => `${o.book}-${o.topic}`), playwrightFilter: `--grep=[\\\\/\\s](${[...names].join('|')})[.]spec[.]ts|${pagePaths.join('|')}|${SMOKE_TAG}` };
}

/**
 * @param {string[]} changedFiles paths relative to the repo root
 * @param {{ otherSpecs?: { name: string, text: string }[] }} [options] the specs outside SITE_SPECS (read from test/ when left out)
 * @returns {{ course: 'docs' | 'ks1' | 'ks2' | 'ks3' | 'alevel' | 'further' | 'stats' | 'gcse' | 'starters' | 'mech' | 'fstats' | 'fmech' | 'beyond' | 'bigideas' | 'university' | 'site' | 'all', unitTests: string, playwrightFilters: string[] | 'all' | 'none' }}
 */
export function testScopeFor(changedFiles, { otherSpecs = readOtherSpecs() } = {}) {
  const files = changedFiles.map((f) => f.trim().replace(/\\/g, '/')).filter(Boolean);
  const code = files.filter((f) => !isDoc(f));
  if (files.length && code.length === 0) return { course: 'docs', unitTests: '', playwrightFilters: 'none' };
  // Playwright matches a filter against a spec's whole path, so each one names test/: a bare "ks2" matches every spec
  // in a worktree folder such as mathscourses-ks2-pictures (it ran the whole suite, 24 December 2026).
  if (code.length && code.every(isKs1)) return { course: 'ks1', unitTests: 'test-unit/ks1.test.mjs', playwrightFilters: ['test/ks1-', SMOKE_SPEC] };
  if (code.length && code.every(isKs2)) return { course: 'ks2', unitTests: 'test-unit/ks2.test.mjs', playwrightFilters: ['test/ks2-', SMOKE_SPEC] };
  if (code.length && code.every(isKs3)) return { course: 'ks3', unitTests: 'test-unit/ks3*.test.mjs', playwrightFilters: ['test/ks3-', SMOKE_SPEC] };
  if (code.length && code.every(isFurther)) {
    return { course: 'further', unitTests: 'test-unit/*.test.mjs', playwrightFilters: ['test/further-', LESSON_LINKS_SPEC, SMOKE_SPEC] };
  }
  if (code.length && code.every(isStats)) {
    return { course: 'stats', unitTests: 'test-unit/*.test.mjs', playwrightFilters: ['test/stats-', SMOKE_SPEC] };
  }
  if (code.length && code.every(isFstats)) {
    return { course: 'fstats', unitTests: 'test-unit/*.test.mjs', playwrightFilters: ['test/fstats-', SMOKE_SPEC] };
  }
  if (code.length && code.every(isFmech)) {
    return { course: 'fmech', unitTests: 'test-unit/*.test.mjs', playwrightFilters: ['test/fmech-', SMOKE_SPEC] };
  }
  if (code.length && code.every(isBeyond)) {
    return { course: 'beyond', unitTests: 'test-unit/*.test.mjs', playwrightFilters: ['test/beyond-', LESSON_LINKS_SPEC, SMOKE_SPEC] };
  }
  if (code.length && code.every(isBigIdeas)) {
    return { course: 'bigideas', unitTests: 'test-unit/*.test.mjs', playwrightFilters: ['test/big-ideas', SMOKE_SPEC] };
  }
  if (code.length && code.every(isUniversity)) {
    return { course: 'university', unitTests: 'test-unit/*.test.mjs', playwrightFilters: ['test/university', SMOKE_SPEC] };
  }
  if (code.length && code.every(isMech)) {
    return { course: 'mech', unitTests: 'test-unit/*.test.mjs', playwrightFilters: ['test/mech-', SMOKE_SPEC] };
  }
  if (code.length && code.every(isStarters)) {
    return { course: 'starters', unitTests: 'test-unit/*.test.mjs', playwrightFilters: ['test/starters.spec.ts', SMOKE_SPEC] };
  }
  if (code.length && code.every((f) => alevelTopicOf(f))) {
    const topicSpecs = [...new Set(code.map(alevelTopicOf))]
      .map((topic) => `alevel-${topic}`)
      .filter((spec) => existsSync(`test/${spec}.spec.ts`));
    const specs = [...new Set([...topicSpecs, ...sharedAlevelSpecs])];
    return { course: 'alevel', unitTests: 'test-unit/*.test.mjs', playwrightFilters: [...specs.map((spec) => `test/${spec}.spec.ts`), LESSON_LINKS_SPEC, SMOKE_SPEC] };
  }
  if (code.length && code.every(isGcsePage)) {
    return { course: 'gcse', unitTests: 'test-unit/*.test.mjs', playwrightFilters: ['test/book.spec.ts', 'test/book-search.spec.ts', 'test/gcse-figure-text.spec.ts', LESSON_LINKS_SPEC, SMOKE_SPEC] };
  }
  const hasPage = code.some((f) => topLevelPageOf(f));
  if (hasPage && code.every((f) => isSiteTestFile(f) || (topLevelPageOf(f) && isSimplePage(topLevelPageOf(f), otherSpecs)))) {
    return { course: 'site', unitTests: 'test-unit/*.test.mjs', playwrightFilters: [sitePlaywrightFilter] };
  }
  return { course: 'all', unitTests: 'test-unit/*.test.mjs', playwrightFilters: 'all' };
}

if (import.meta.url === pathToFileURL(process.argv[1] ?? '').href) {
  const listPath = process.argv[2];
  const changed = listPath ? readFileSync(listPath, 'utf8').split('\n') : [];
  const scope = testScopeFor(changed);
  const args = Array.isArray(scope.playwrightFilters) ? scope.playwrightFilters.join(' ') : scope.playwrightFilters;
  console.log(`course=${scope.course}`);
  console.log(`playwright=${args}`);
  // How many machines the CI gate shares the browser tests between (a JSON list for its matrix): the site scope is about
  // seventy quick tests, so one; every other scope has twelve (a machine left with no tests stops at once).
  const shardCount = scope.course === 'site' ? 1 : 12;
  console.log(`shards=${JSON.stringify(Array.from({ length: shardCount }, (_, index) => index + 1))}`);
}
