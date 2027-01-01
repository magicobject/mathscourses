// The site as a set of applications (owner decision, 18 Dec 2026): each course, the lesson starters, the games and
// the main site's own pages. One list, used by the CI gate to answer two questions:
//   - which application does a built file belong to?  (scripts/affected-apps.mjs compares the built site with main's)
//   - which applications does a browser test depend on?  (so only the tests of the affected applications run)
// docs/ci-gate.md explains the whole scheme in plain English.

import { existsSync, readFileSync } from 'node:fs';

/**
 * `folder` is the application's folder in the built site (public/); the main site has none (its pages are at the top).
 * `sourceFolders` are the folders of its own source: a change there affects it even if the built site looks the same
 * (many specs read the source of the page they test).
 * `specPrefixes` are the starts of the names of its own browser specs (test/<prefix>-... or test/<prefix>.spec.ts).
 * A longer prefix wins, so `fstats-` is never mistaken for a spec of something else.
 */
export const SITE_APPS = /** @type {const} */ ([
  { id: 'ks1', folder: 'courses/ks1/', sourceFolders: ['src/pages/courses/ks1/', 'src/book/ks1/'], specPrefixes: ['ks1'] },
  { id: 'ks2', folder: 'courses/ks2/', sourceFolders: ['src/pages/courses/ks2/', 'src/book/ks2/'], specPrefixes: ['ks2'] },
  { id: 'ks3', folder: 'courses/ks3/', sourceFolders: ['src/pages/courses/ks3/', 'src/book/ks3/'], specPrefixes: ['ks3'] },
  { id: 'gcse', folder: 'courses/gcse/', sourceFolders: ['src/pages/courses/gcse/'], specPrefixes: ['gcse'] },
  { id: 'alevel', folder: 'courses/a-level/', sourceFolders: ['src/pages/courses/a-level/', 'src/book/alevel/'], specPrefixes: ['alevel'] },
  { id: 'stats', folder: 'courses/a-level-statistics/', sourceFolders: ['src/pages/courses/a-level-statistics/', 'src/book/stats/'], specPrefixes: ['stats'] },
  { id: 'mech', folder: 'courses/a-level-mechanics/', sourceFolders: ['src/pages/courses/a-level-mechanics/', 'src/book/mech/'], specPrefixes: ['mech'] },
  { id: 'further', folder: 'courses/further-pure/', sourceFolders: ['src/pages/courses/further-pure/', 'src/book/further/'], specPrefixes: ['further'] },
  { id: 'fstats', folder: 'courses/further-statistics/', sourceFolders: ['src/pages/courses/further-statistics/', 'src/book/fstats/'], specPrefixes: ['fstats'] },
  { id: 'fmech', folder: 'courses/further-mechanics/', sourceFolders: ['src/pages/courses/further-mechanics/', 'src/book/fmech/'], specPrefixes: ['fmech'] },
  { id: 'beyond', folder: 'courses/beyond/', sourceFolders: ['src/pages/courses/beyond/', 'src/book/beyond/'], specPrefixes: ['beyond'] },
  { id: 'starters', folder: 'starters/', sourceFolders: ['src/starters/'], specPrefixes: ['starters', 'starter'] },
  { id: 'games', folder: 'games/', sourceFolders: ['src/games/'], specPrefixes: ['puzzles'] },
  // Big Ideas (owner decision, 21 Dec 2026): a strand of wonder-led pages in its own folder, tested on its own. Its page list is src/pages/big-ideas/pages.mjs.
  { id: 'bigideas', folder: 'big-ideas/', sourceFolders: ['src/pages/big-ideas/'], specPrefixes: ['big-ideas'] },
  // University Maths (docs/university-maths-plan.md): a guide to a maths degree, in its own folder and tested on its own. Its subjects are src/book/university/subjects.mjs.
  { id: 'university', folder: 'university/', sourceFolders: ['src/pages/university/', 'src/book/university/'], specPrefixes: ['university'] },
  // The graph sketcher (docs/graph-sketcher.md): an app made in its own repo, kept here as a finished release.
  { id: 'graph-sketcher', folder: 'graph-sketcher/', sourceFolders: ['vendor/graph-sketcher/'], specPrefixes: ['graph-sketcher'] },
  { id: 'site', folder: null, sourceFolders: [], specPrefixes: [] },
]);

/** @typedef {typeof SITE_APPS[number]['id']} AppId */

export const ALL_APP_IDS = SITE_APPS.map((app) => app.id);

/** The support files that list an application's pages: a spec that imports one depends on that application. */
const APP_OF_PAGE_LIST = /** @type {Record<string, AppId>} */ ({
  'book-pages': 'gcse', 'alevel-pages': 'alevel', 'further-pages': 'further', 'stats-pages': 'stats',
  'mech-pages': 'mech', 'fstats-pages': 'fstats', 'fmech-pages': 'fmech', 'beyond-pages': 'beyond', 'ks3-pages': 'ks3', 'big-ideas-pages': 'bigideas',
  'university-pages': 'university',
});
/** The list of the main site's pages. A spec that imports it reads those pages in its tests tagged @site-links. */
const MAIN_PAGE_LIST = 'pages';
export const SITE_LINKS_TAG = '@site-links';
/** The smoke set (test/smoke.spec.ts): a broad, quick check that every application still works at all. */
export const SMOKE_TAG = '@smoke';

const appsWithFolder = SITE_APPS.filter((app) => app.folder !== null);

/**
 * The application a file of the built site belongs to, or null for a file that several share (a stylesheet, a script,
 * an image) or that is about the whole site (the security headers).
 * @param {string} builtPath relative to public/, with forward slashes: `courses/ks2/index.html`
 * @returns {AppId | null}
 */
export function appOfBuiltPath(builtPath) {
  const owner = appsWithFolder.find((app) => builtPath.startsWith(app.folder));
  if (owner) return owner.id;
  // The main site: its pages at the top, the Courses page, and the files that list pages for search engines.
  if (/^[a-z0-9-]+\.html$/.test(builtPath) || builtPath === 'courses/index.html') return 'site';
  if (builtPath === 'sitemap.xml' || builtPath === 'sitemap-pages.xml' || builtPath === 'robots.txt') return 'site';
  return null;
}

/**
 * The application a source file belongs to by where it is kept, or null for shared source.
 * @param {string} sourcePath relative to the repo root: `src/book/ks2/topics.mjs`
 * @returns {AppId | null}
 */
export function appOfSourcePath(sourcePath) {
  const owner = SITE_APPS.find((app) => app.sourceFolders.some((folder) => sourcePath.startsWith(folder)));
  if (owner) return owner.id;
  return /^src\/pages\/([a-z0-9-]+\.html|courses\/index\.html)$/.test(sourcePath) ? 'site' : null;
}

/**
 * The applications whose folders a piece of text names: `/courses/ks2/`, `../a-level/`, `starters/`, or the folder name
 * as a whole quoted word (`'further-pure'`, for a spec that builds its paths from a list of folder names).
 */
export function appsNamedIn(text) {
  const named = new Set();
  for (const app of appsWithFolder) {
    const lastFolderName = app.folder.split('/').filter(Boolean).pop();
    // after a slash, a quote or "../": the folder name as a whole path part, then a slash or the closing quote
    const namesTheFolder = new RegExp(`(?:^|[/'"\`(\\s])${lastFolderName.replace(/-/g, '\\-')}(?:/|['"\`])`);
    if (namesTheFolder.test(text)) named.add(app.id);
  }
  return named;
}

/**
 * True when a spec's text names something of the main site: the home page (`'/'`), a page at the top
 * (`'/teachers.html'`), the Courses page (`'/courses/'`), or the two files that list pages for search engines.
 */
export function namesTheMainSite(text) {
  // the home page only where a test goes to it: a bare '/' is also how code splits and joins paths
  return /goto\(\s*['"`]\/(?:[#?][^'"`]*)?['"`]/.test(text)
    || /['"`]\/[a-z0-9-]+\.html(?:[#?][^'"`]*)?['"`]/.test(text)
    || /['"`]\/?courses\/(?:index\.html)?['"`]/.test(text)
    || /sitemap\.xml|robots\.txt/.test(text);
}

/** True when a spec's text names the narration recordings (public/audio/book/, their list or their review file). */
export function namesTheNarration(text) {
  return /audio['"`,\s/\\]+book|manifest\.json|review\.json/.test(text);
}

/** The application that owns a spec by its file name (`further-maclaurin.spec.ts` is Further Pure's), or null. */
export function ownerOfSpec(specFileName) {
  const name = specFileName.replace(/^test\//, '');
  let best = null;
  for (const app of SITE_APPS) for (const prefix of app.specPrefixes) {
    if ((name.startsWith(`${prefix}-`) || name.startsWith(`${prefix}.`)) && (!best || prefix.length > best.prefix.length)) best = { id: app.id, prefix };
  }
  return best ? best.id : null;
}

/**
 * The applications a spec depends on, from its name and its text: its owner, every application whose folder it names
 * and every application whose page list it imports. It depends on the main site when it names one of the main site's
 * pages or files. A spec that only imports the main site's page list depends on the main site in its tests tagged
 * @site-links, unless it has no such test (then all of it does).
 * An empty set means the spec is about nothing in particular (the contact form, the printables): it runs whenever any
 * browser test runs.
 * @param {string} specFileName `further-book.spec.ts`
 * @param {string} specText the spec's source
 * @returns {{ apps: Set<AppId>, owner: AppId | null, readsNarration: boolean }}
 */
export function appsOfSpec(specFileName, specText) {
  const apps = appsNamedIn(specText);
  const owner = ownerOfSpec(specFileName);
  if (owner) apps.add(owner);
  const imported = [...specText.matchAll(/from '\.\/support\/([a-z0-9-]+)'/g)].map((found) => found[1]);
  for (const pageList of imported) if (APP_OF_PAGE_LIST[pageList]) apps.add(APP_OF_PAGE_LIST[pageList]);
  const importsMainPages = imported.includes(MAIN_PAGE_LIST);
  const hasTaggedTest = specText.includes(SITE_LINKS_TAG);
  if ((importsMainPages && !hasTaggedTest) || namesTheMainSite(specText)) apps.add('site');
  return { apps, owner, readsNarration: namesTheNarration(specText) };
}

/**
 * The applications one test depends on.
 *   - A test whose title names pages (`/courses/ks2/fractions.html has no axe violations`) depends on those
 *     applications and its spec's owner, not on everything the spec names: this is what lets the one accessibility
 *     spec, which checks every book, be split.
 *   - Any other test depends on everything its spec does.
 *   - A test tagged @site-links also depends on the main site.
 * @param {{ titlePath: string, tags: string[] }} test titlePath is its describe blocks and title, joined
 * @param {ReturnType<typeof appsOfSpec>} spec
 * @returns {Set<AppId>}
 */
export function appsOfTest(test, spec) {
  const namedInTitle = appsNamedIn(test.titlePath);
  const apps = namedInTitle.size ? namedInTitle : new Set(spec.apps);
  if (spec.owner) apps.add(spec.owner);
  if (test.tags.includes(SITE_LINKS_TAG)) apps.add('site');
  return apps;
}

/**
 * The listed tests a selection needs: every test of a changed spec, every test that depends on an application tested
 * in full, every test of a spec that is about no application in particular, and the whole smoke set (so every other
 * application is at least smoke tested), whenever the change reaches any application at all.
 * @param {{ writtenInFile: string, specFilesToLoad: string[], titlePath: string, tags: string[] }[]} listedTests entries of parseListedTests (scripts/shard-plan.mjs)
 * @param {{ everything: boolean, apps: string[], smokeApps?: string[], changedSpecs: string[], sharedSourceChanged: boolean, narrationChanged: boolean }} selection the `selection=` line of scripts/affected-apps.mjs
 * @param {(specFile: string) => string} readSpecText the source of a spec, by its path relative to test/
 */
export function testsFor(listedTests, selection, readSpecText) {
  if (selection.everything) return listedTests;
  const affected = new Set(selection.apps);
  const specFacts = new Map();
  const factsOf = (specFile) => {
    if (!specFacts.has(specFile)) specFacts.set(specFile, appsOfSpec(specFile, readSpecText(specFile)));
    return specFacts.get(specFile);
  };
  return listedTests.filter((entry) => {
    // a test written in a shared support file belongs to the specs that load it
    const specFiles = entry.specFilesToLoad.length ? entry.specFilesToLoad : [entry.writtenInFile];
    if (specFiles.some((specFile) => selection.changedSpecs.includes(specFile))) return true;
    const runsSpecsAboutNoApp = affected.size > 0 || selection.sharedSourceChanged;
    const reachesAnApplication = runsSpecsAboutNoApp || (selection.smokeApps ?? []).length > 0;
    if (reachesAnApplication && entry.tags.includes(SMOKE_TAG)) return true;
    return specFiles.some((specFile) => {
      const spec = factsOf(specFile);
      if (selection.narrationChanged && spec.readsNarration) return true;
      const apps = appsOfTest({ titlePath: entry.titlePath, tags: entry.tags }, spec);
      return apps.size === 0 ? runsSpecsAboutNoApp : [...apps].some((app) => affected.has(app));
    });
  });
}

/** Reads a spec from test/ (a seam for the unit tests). A spec that is not there has no text, so it names nothing. */
export const readSpecTextFromDisk = (specFile) => (existsSync(`test/${specFile}`) ? readFileSync(`test/${specFile}`, 'utf8') : '');
