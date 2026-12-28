#!/usr/bin/env node
// `npm run test:changed`: the tests the changed files need, on this computer. A Claude Code Stop hook runs this
// after a reply and passes the changed files in MW_CHANGED_FILES, one per line; run by hand, it takes the files this
// branch changes from main (committed or not).
// It never runs the whole browser suite (owner decision, 18 Dec 2026): that is about 8,000 tests and two to three hours
// on a laptop, and it is the CI gate's job, on twelve machines at once (.github/workflows/claude-pr-automerge.yml).
//   - only docs or Markdown changed: nothing to run
//   - only one course's files changed (KS2, KS3, a book, A-level topic pages, GCSE pages, the starters): build, that
//     course's unit tests and browser specs
//   - only named topics of an A-level or Further book changed (a topic's page, figures or tests): build, unit
//     tests, that topic's spec, the book's whole-book checks, the tests naming its page, and the smoke set.
//   - only simple pages of the main site changed (/introduction.html, say): build, unit tests, the main site's specs
//     and the tests tagged @site-links
//   - anything else is shared: build, every unit test and the six sitewide specs of `npm run test:quick`. The gate
//     runs the rest; run the specs for what you changed by hand as well (`npx playwright test test/<name>.spec.ts`).
// The scopes are scripts/test-scope.mjs, the same ones the gate uses.
// The Stop hook never waits in the queue: see runUnitTestsOnlyAndExit below.
// Only one run at a time per checkout family: a lock in the shared .git folder makes a second run wait (two runs at
// once overload the laptop). Each worktree has its own port (scripts/test-server.mjs), and global-setup.ts checks
// that the server on it serves this worktree, so the lock is about load, not about sharing a server. The lock records its owner's process id,
// so a lock left by a killed run is taken over at once (scripts/test-lock.mjs).
// Within one worktree a second lock serialises builds: a run holds it from just before it builds until it ends, the
// hook's unit-tests-only run too, so two runs never write public/ at once.
// It also waits while a Playwright run started by hand is going in this same worktree (test/support/global-setup.ts
// holds a lock for the length of a run), and it runs once per branch tip: when this exact commit and uncommitted state
// has already passed (a marker under node_modules/.cache, scripts/test-run-state.mjs), it says so and stops, so the
// Stop hook does not repeat the same run after every reply.
import { spawnSync, execSync } from 'node:child_process';
import { existsSync } from 'node:fs';
import { join, resolve } from 'node:path';
import { SMOKE_SPEC, testScopeFor, topicScopeFor } from './test-scope.mjs';
import { isLockAbandoned, releaseLock, takeOverAbandonedLock, tryTakeLock } from './test-lock.mjs';
import { ensureCacheFolder, filtersKey, fingerprintWorkTree, hasAlreadyPassed, passedMarkerPathFor, playwrightRunLockDirFor, recordPassed, testChangedLockDirFor } from './test-run-state.mjs';

// Which files changed and what they need is worked out first: a run with nothing to do (docs only, or this exact state
// already passed) must not wait in the queue behind other runs, where the Stop hook's time limit would cut it off.
const worktreeRoot = join(import.meta.dirname, '..');
/** What this branch changes from main: committed, uncommitted and new files. Empty when git cannot say (no origin/main). */
function filesChangedFromMain() {
  try {
    const git = (args) => execSync(`git ${args}`, { cwd: worktreeRoot, encoding: 'utf8', stdio: ['ignore', 'pipe', 'ignore'] });
    const mergeBase = git('merge-base origin/main HEAD').trim();
    return [...git(`diff --name-only ${mergeBase}`).split('\n'), ...git('ls-files --others --exclude-standard').split('\n')];
  } catch {
    return [];
  }
}
// The six sitewide specs of `npm run test:quick`: what a shared change runs here before the gate runs everything.
const QUICK_SPECS = ['test/nav.spec.ts', 'test/footer.spec.ts', 'test/not-found.spec.ts', 'test/page-content.spec.ts', 'test/no-third-party.spec.ts', 'test/contact.spec.ts'];
const markerPath = passedMarkerPathFor(worktreeRoot);

/** What this run has to do, from the worktree as it is now. `nothingToDo` is the reason when there is nothing. */
function planRun() {
  const filesFromHook = (process.env.MW_CHANGED_FILES ?? '').split('\n');
  const files = (filesFromHook.some((f) => f.trim()) ? filesFromHook : filesChangedFromMain()).map((f) => f.trim().replace(/\\/g, '/')).filter(Boolean);
  const scope = testScopeFor(files);
  const topicScope = topicScopeFor(files);
  // No list of changed files at all (git could not say) is treated as a shared change.
  const course = topicScope ? 'topic' : files.length ? scope.course : 'all';
  // The smoke set runs with the quick specs too (owner decision, 18 Dec 2026): every application is at least smoke tested.
  const filters = topicScope ? [topicScope.playwrightFilter]
    : course !== 'all' && Array.isArray(scope.playwrightFilters) ? scope.playwrightFilters : [...QUICK_SPECS, SMOKE_SPEC];
  // A shared change runs only the quick tier here, so its pass is recorded as 'shared', never as 'all': the marker's
  // 'all' means the whole suite passed, which covers every narrower scope, and that is not what ran.
  const markerScope = course === 'all' ? 'shared' : course;
  const filtersOfThisRun = filtersKey(filters);
  let fingerprint = null; // null: the state could not be fingerprinted, so it counts as not passed and nothing is recorded
  try {
    fingerprint = fingerprintWorkTree(worktreeRoot);
  } catch (error) {
    console.log(`test:changed: could not fingerprint the working tree (${error instanceof Error ? error.message : error}); running the tests.`);
  }
  let nothingToDo = null;
  if (course === 'docs') nothingToDo = 'only docs changed, no tests to run.';
  else if (fingerprint !== null && hasAlreadyPassed(markerPath, fingerprint, markerScope, filtersOfThisRun)) nothingToDo = `this exact commit and working tree already passed (${markerScope} scope); not running again.`;
  return { scope, topicScope, course, filters, markerScope, filtersOfThisRun, fingerprint, nothingToDo };
}

function exitIfNothingToDo({ nothingToDo }) {
  if (nothingToDo === null) return;
  console.log(`test:changed: ${nothingToDo}`);
  process.exit(0);
}
exitIfNothingToDo(planRun());

const gitCommonDir = execSync('git rev-parse --git-common-dir', { cwd: worktreeRoot, encoding: 'utf8' }).trim();
const lockDir = resolve(worktreeRoot, gitCommonDir, 'wm-test-lock');
const playwrightRunLockDir = playwrightRunLockDirFor(worktreeRoot);
/** A Playwright run started by hand in this worktree has its own lock. */
const playwrightRunningHere = () => existsSync(playwrightRunLockDir) && !isLockAbandoned(playwrightRunLockDir);
const worktreeLockDir = testChangedLockDirFor(worktreeRoot);
const takeLock = (dir) => {
  if (tryTakeLock(dir)) return true;
  if (!takeOverAbandonedLock(dir)) return false;
  console.log('test:changed: the last run stopped without releasing its lock; taking it over.');
  return tryTakeLock(dir);
};
const sh = (cmd) => {
  console.log(`> ${cmd}`);
  if (cmd === 'node scripts/build.mjs') process.env.WM_ALREADY_BUILT = '1'; // the Playwright server then skips its own build
  const r = spawnSync(cmd, { cwd: worktreeRoot, shell: true, stdio: 'inherit' });
  if (r.status !== 0) process.exit(r.status ?? 1);
};

// The Stop hook (it passes MW_CHANGED_FILES) does not queue (owner decision, 23 Dec 2026): waiting counts against its
// time limit, so while another run is going it runs the unit tests only, and leaves the browser tests to the CI gate,
// which runs them on every PR. Nothing is recorded as passed. A run by hand waits its turn and runs everything.
const fromHook = (process.env.MW_CHANGED_FILES ?? '').trim() !== '';
function runUnitTestsOnlyAndExit() {
  console.log('test:changed: another test run is going, so running the unit tests only; the CI gate runs the browser tests on the PR.');
  // Build only under this worktree's lock (a run by hand then waits for this one to end), and never under a
  // Playwright run by hand: either is using public/.
  if (!playwrightRunningHere() && takeLock(worktreeLockDir)) {
    process.on('exit', () => releaseLock(worktreeLockDir));
    sh('node scripts/build.mjs');
  }
  sh('node --test test-unit/*.test.mjs');
  // Read by the Stop hook: success with this line is not a pass, so it runs again next time and says what was skipped.
  console.log('MW_PARTIAL_RUN: the browser tests did not run here, because another test run was going.');
  process.exit(0);
}
const waitStartMs = Date.now();
/** Takes a lock, waiting for it in a run by hand. The hook never waits. The lock is released when the run exits. */
function takeLockOrQueue(dir, holder) {
  let hasReportedWaiting = false;
  while (!takeLock(dir)) {
    if (fromHook) runUnitTestsOnlyAndExit();
    if (Date.now() - waitStartMs > 30 * 60_000) { console.error(`test:changed: ${holder} for 30 minutes (lock: ${dir}).`); process.exit(1); }
    if (!hasReportedWaiting) console.log(`test:changed: ${holder}; waiting for it to finish.`);
    hasReportedWaiting = true;
    Atomics.wait(new Int32Array(new SharedArrayBuffer(4)), 0, 0, 5000);
  }
  process.on('exit', () => releaseLock(dir));
}
ensureCacheFolder(worktreeRoot);
if (fromHook && playwrightRunningHere()) runUnitTestsOnlyAndExit();
// The shared lock first, then this worktree's: a run queued behind another worktree holds nothing here, so the hook
// can still build, and the queued run then waits for that build. The hook never waits, so this cannot deadlock.
takeLockOrQueue(lockDir, 'another test run is going');
takeLockOrQueue(worktreeLockDir, 'a run in this worktree is building');

// A Playwright run started by hand in this worktree: wait for it too.
while (playwrightRunningHere()) {
  if (fromHook) runUnitTestsOnlyAndExit();
  if (Date.now() - waitStartMs > 30 * 60_000) { console.error('test:changed: a Playwright run in this worktree went on for 30 minutes.'); process.exit(1); }
  console.log('test:changed: a Playwright run is going in this worktree; waiting for it to finish.');
  Atomics.wait(new Int32Array(new SharedArrayBuffer(4)), 0, 0, 5000);
}

// Only now that nothing is left to wait for: a signal listener cannot run during a synchronous wait, and having one
// stops Ctrl+C from ending a queued run. A run killed while queued leaves a lock that the next run takes over.
for (const signal of ['SIGINT', 'SIGTERM']) process.on(signal, () => process.exit(130));

/** Runs the browser tests with these arguments. No shell: a filter may hold characters a shell would act on (| and \). */
const playwright = (args) => {
  console.log(`> playwright test ${args.join(' ')}`);
  const r = spawnSync(process.execPath, ['node_modules/@playwright/test/cli.js', 'test', ...args], { cwd: worktreeRoot, stdio: 'inherit' });
  if (r.status !== 0) process.exit(r.status ?? 1);
};
// Plan again: the tree may have changed while this run waited, and the tests run on what is there now.
const run = planRun();
exitIfNothingToDo(run);
const { scope, topicScope, course, filters, markerScope, filtersOfThisRun, fingerprint } = run;

console.log(course === 'all'
  ? 'test:changed: shared files changed. Running the unit tests and the six sitewide specs here; the CI gate runs the whole browser suite on the PR.'
  : topicScope
    ? `test:changed: only ${topicScope.topics.join(', ')} changed, running those topics and the smoke set only.`
    : `test:changed: only ${course} files changed, running ${filters.join(' ')}.`);
sh('node scripts/build.mjs');
sh(`node --test ${course === 'all' || topicScope ? 'test-unit/*.test.mjs' : scope.unitTests}`);
playwright(filters);
if (fingerprint !== null) recordPassed(markerPath, fingerprint, markerScope, filtersOfThisRun);
