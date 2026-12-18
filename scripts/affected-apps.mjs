#!/usr/bin/env node
// Which applications of the site a PR affects, worked out by comparing the built site with main's (owner decision,
// 18 Dec 2026), and so which browser tests the CI gate runs. scripts/test-scope.mjs is asked first and settles the
// cheap cases from the names of the changed files (docs only, one course's pages); this is for everything it would
// answer "run everything" to.
//
// The rule: a page that is byte for byte the same as main's, and loads only files that are the same as main's,
// cannot behave differently. So only the applications with a changed page, or a page that loads a changed file, are
// tested. A change the built site cannot show (the Worker, the test tools, the packages, the gate itself) still runs
// everything.
//
// How deeply (owner decision, 18 Dec 2026: "run the application that has changed with full testing and smoke test
// the other apps"):
//   - in full: an application whose own files changed (a page, its source), or that is one of only one or two to
//     load a changed script or stylesheet (ks2-stickers.mjs is KS2's; book-stats.css is the two statistics books');
//   - the smoke set only (test/smoke.spec.ts): a course, the starters or the games, when its pages are the same as
//     main's but load a script or stylesheet that three or more applications share (book.mjs, style.css);
//   - the main site is always tested in full when a changed file reaches it: the files most applications share (the
//     menu script, the main stylesheet) are its own, and its tests are quick.
// The whole smoke set runs whenever any application is tested, and the whole suite runs on main every night
// (.github/workflows/nightly-full.yml) to catch what a smoke test cannot.
//
// As a command: `node scripts/affected-apps.mjs <main's snapshot> <the PR's snapshot> <file of changed paths>
// <Playwright's JSON listing of every test>` prints `selection=`, `playwright=` and `shards=` lines for the gate.
import { readFileSync } from 'node:fs';
import { pathToFileURL } from 'node:url';
import { ALL_APP_IDS, appOfBuiltPath, appOfSourcePath, readSpecTextFromDisk, testsFor } from './site-apps.mjs';

// Kept in site-apps.mjs, which shard-plan.mjs also reads them from (this file imports shard-plan.mjs, so shard-plan.mjs
// cannot import this one back).
export { readSpecTextFromDisk, testsFor };
import { middleWeightOf, parseListedTests } from './shard-plan.mjs';

const isDoc = (f) => f.startsWith('docs/') || (f.endsWith('.md') && !f.startsWith('public/') && !f.startsWith('src/'));
const SHARD_WEIGHTS_FILE = 'test/support/shard-weights.json';
const changedSpecOf = (f) => f.match(/^test\/([a-z0-9-]+\.spec\.ts)$/)?.[1];
/** Files the build reads: whatever they change shows in the built site, so the comparison speaks for them. */
const isBuildInput = (f) => /^(src\/|templates\/|public\/|scripts\/|site\.config\.mjs$)/.test(f);
/** The gate's own tools, and the tools the browser tests run on: the built site cannot show a change to these. */
const isGateOrTestTool = (f) => /^scripts\/(test-|shard-|affected-apps|built-site-snapshot|site-apps)/.test(f);
/** CLAUDE.md: any change to the contact form, the feedback box or the privacy page runs the whole suite. */
const isAlwaysEverything = (f) => /contact|feedback|privacy|personal-details|reply-address/.test(f);

/**
 * A stylesheet or script reaches a page only when the page, or a file the page loads, names it: the snapshot sees every
 * such name (test-unit/affected-apps.test.mjs checks no script works an address out in a way it cannot see). So one
 * that no page loads affects no page; its unit tests still run.
 */
const isLoadedOnlyWhenAPageNamesIt = (builtPath) => /^(js|css)\//.test(builtPath);
/**
 * The narration recordings (public/audio/book/): clips named by a fingerprint of the sentence they read, their list
 * and their review file. A script fetches them when a page asks, so the snapshot cannot see which pages use them.
 * A change to any of them runs every spec that names the recordings (the checks that every sentence has a clip).
 */
const isNarrationRecording = (builtPath) => builtPath.startsWith('audio/book/');

/** A changed script or stylesheet that this many applications load, or fewer, is theirs: they are tested in full. */
const MOST_APPS_A_FILE_OF_THEIR_OWN_HAS = 2;
/** The main site's own script and stylesheet (main.js, style.css) are loaded by nearly every application, so a count
 * cannot tell they are its own: it is tested in full whenever a changed file reaches it. */
const MAIN_SITE = 'site';

/**
 * @typedef {{ fingerprints: Record<string, string>, references: Record<string, string[]> }} Snapshot
 * @typedef {{ everything: boolean, apps: string[], smokeApps: string[], changedSpecs: string[], sharedSourceChanged: boolean, narrationChanged: boolean, reasons: string[] }} Selection
 * `apps`: the applications tested in full. `smokeApps`: those a change reaches only through a script or stylesheet
 * that many applications share; they get the smoke set.
 * `narrationChanged`: a narration recording, their list or their review file changed, so every spec that names them runs.
 * `sharedSourceChanged`: a source file that belongs to no application changed, so the specs that are about no
 * application in particular (the printables, for one) run even when no page differs.
 */

/** The pages (.html) that load a file, directly or through the stylesheets and scripts they load. */
function pagesThatLoad(builtPath, referrersOf) {
  const pages = new Set();
  const seen = new Set([builtPath]);
  const queue = [builtPath];
  while (queue.length) {
    for (const referrer of referrersOf.get(queue.shift()) ?? []) {
      if (seen.has(referrer)) continue;
      seen.add(referrer);
      if (referrer.endsWith('.html')) pages.add(referrer); else queue.push(referrer);
    }
  }
  return pages;
}

function referrersIn(snapshot) {
  const referrersOf = new Map();
  for (const [from, targets] of Object.entries(snapshot.references)) for (const target of targets) {
    if (!referrersOf.has(target)) referrersOf.set(target, []);
    referrersOf.get(target).push(from);
  }
  return referrersOf;
}

/**
 * @param {{ baseSnapshot: Snapshot, headSnapshot: Snapshot, changedFiles: string[] }} comparison
 * @returns {Selection}
 */
export function affectedAppsFor({ baseSnapshot, headSnapshot, changedFiles }) {
  const files = changedFiles.map((f) => f.trim().replace(/\\/g, '/')).filter(Boolean);
  const reasons = [];
  const everythingBecause = (reason) => ({ everything: true, apps: [...ALL_APP_IDS], smokeApps: [], changedSpecs: [], sharedSourceChanged: true, narrationChanged: true, reasons: [reason] });

  const changedSpecs = [];
  const apps = new Set();
  let sharedSourceChanged = false;
  for (const file of files) {
    if (isDoc(file) || file.startsWith('test-unit/')) continue; // the unit tests always run, all of them
    if (file === SHARD_WEIGHTS_FILE) continue; // only how the tests are shared between machines, never which run
    if (changedSpecOf(file)) { changedSpecs.push(changedSpecOf(file)); continue; } // a changed spec runs whole
    if (isAlwaysEverything(file)) return everythingBecause(`${file} is part of the contact form, the feedback box or the privacy page`);
    if (isGateOrTestTool(file)) return everythingBecause(`${file} is one of the gate's or the tests' own tools`);
    if (!isBuildInput(file)) return everythingBecause(`${file} is not something the built site can show a change to`);
    // Where the source is kept counts too: many specs read the source of the page they test.
    const sourceOwner = appOfSourcePath(file);
    if (sourceOwner) apps.add(sourceOwner); else sharedSourceChanged = true;
  }

  let narrationChanged = false;
  const reachedThroughSharedFiles = new Set();
  const referrersInHead = referrersIn(headSnapshot);
  const referrersInBase = referrersIn(baseSnapshot);
  const everyBuiltPath = new Set([...Object.keys(baseSnapshot.fingerprints), ...Object.keys(headSnapshot.fingerprints)]);
  const changedBuiltPaths = [...everyBuiltPath].filter((path) => baseSnapshot.fingerprints[path] !== headSnapshot.fingerprints[path]).sort();
  for (const builtPath of changedBuiltPaths) {
    const owner = appOfBuiltPath(builtPath);
    if (owner) { apps.add(owner); continue; }
    // A shared file: the applications of the pages that load it, here or on main (for a file this PR removes).
    const pages = new Set([...pagesThatLoad(builtPath, referrersInHead), ...pagesThatLoad(builtPath, referrersInBase)]);
    const loadingApps = new Set([...pages].map(appOfBuiltPath));
    if (pages.size === 0 && isLoadedOnlyWhenAPageNamesIt(builtPath)) { reasons.push(`${builtPath} changed: no page loads it`); continue; }
    if (pages.size === 0 && isNarrationRecording(builtPath)) { narrationChanged = true; continue; }
    if (pages.size === 0 || loadingApps.has(null)) return everythingBecause(`${builtPath} changed, and it is not clear which pages load it`);
    const isTheirOwn = loadingApps.size <= MOST_APPS_A_FILE_OF_THEIR_OWN_HAS;
    for (const app of loadingApps) (isTheirOwn || app === MAIN_SITE ? apps : reachedThroughSharedFiles).add(app);
    reasons.push(`${builtPath} changed: loaded by ${[...loadingApps].sort().join(', ')}${isTheirOwn ? '' : ' (shared: the smoke set for those with no change of their own)'}`);
  }
  if (narrationChanged) reasons.push('narration recordings changed: every spec that names them runs');
  reasons.unshift(`${changedBuiltPaths.length} built file(s) differ from main's`);
  if (changedSpecs.length) reasons.push(`changed specs, run whole: ${changedSpecs.join(', ')}`);
  const everything = ALL_APP_IDS.every((id) => apps.has(id));
  const smokeApps = ALL_APP_IDS.filter((id) => reachedThroughSharedFiles.has(id) && !apps.has(id));
  return { everything, apps: ALL_APP_IDS.filter((id) => apps.has(id)), smokeApps, changedSpecs: changedSpecs.sort(), sharedSourceChanged, narrationChanged, reasons };
}

/** The gate aims for a machine to spend about this long on its share (two tests run at a time on each machine). */
const SUMMED_TEST_MS_PER_SHARD = 16 * 60 * 1000;
const MOST_SHARDS = 12;

export function shardCountFor(tests, msPerTestBySpecFile) {
  const middleWeight = middleWeightOf(msPerTestBySpecFile);
  const summedMs = tests.reduce((sum, entry) => sum + (msPerTestBySpecFile[entry.writtenInFile] ?? middleWeight) * entry.testCount, 0);
  return Math.min(MOST_SHARDS, Math.max(1, Math.ceil(summedMs / SUMMED_TEST_MS_PER_SHARD)));
}


if (import.meta.url === pathToFileURL(process.argv[1] ?? '').href) {
  const [basePath, headPath, changedPath, listingPath] = process.argv.slice(2);
  if (!basePath || !headPath || !changedPath || !listingPath) {
    console.error("usage: node scripts/affected-apps.mjs <main's snapshot> <the PR's snapshot> <file of changed paths> <Playwright's JSON listing>");
    process.exit(2);
  }
  const readJson = (path) => JSON.parse(readFileSync(path, 'utf8'));
  const selection = affectedAppsFor({ baseSnapshot: readJson(basePath), headSnapshot: readJson(headPath), changedFiles: readFileSync(changedPath, 'utf8').split('\n') });
  const listedTests = parseListedTests(readJson(listingPath));
  const tests = testsFor(listedTests, selection, readSpecTextFromDisk);
  const testCount = tests.reduce((sum, entry) => sum + entry.testCount, 0);
  const weights = readJson(new URL('../test/support/shard-weights.json', import.meta.url));
  const shardCount = shardCountFor(tests, weights.msPerTest);
  for (const reason of selection.reasons) console.error(`affected-apps: ${reason}`);
  if (selection.smokeApps.length) console.error(`affected-apps: the smoke set only for ${selection.smokeApps.join(', ')}`);
  console.error(`affected-apps: in full: ${selection.everything ? 'every application' : selection.apps.join(', ') || 'no application'}; ${testCount} of ${listedTests.reduce((sum, entry) => sum + entry.testCount, 0)} browser tests, on ${shardCount} machine(s).`);
  console.log(`selection=${JSON.stringify({ everything: selection.everything, apps: selection.apps, smokeApps: selection.smokeApps, changedSpecs: selection.changedSpecs, sharedSourceChanged: selection.sharedSourceChanged, narrationChanged: selection.narrationChanged })}`);
  console.log(`playwright=${testCount === 0 ? 'none' : 'all'}`);
  console.log(`shards=${JSON.stringify(Array.from({ length: shardCount }, (_, index) => index + 1))}`);
}
