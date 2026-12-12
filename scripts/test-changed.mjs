#!/usr/bin/env node
// `npm run test:changed`: the tests the changed files need. A Claude Code Stop hook
// runs this after a reply and passes the changed files in MW_CHANGED_FILES, one per line. The full suite (`npm test`,
// about 15 minutes) still runs before every push: see CLAUDE.md.
//   - only docs or Markdown changed: nothing to run
//   - only KS2 files changed: build, the KS2 unit tests and `playwright test ks2`
//   - only KS3 files changed: build, the KS3 unit tests and `playwright test ks3`
//   - only Further Pure files changed: build, unit tests and the Further Pure course spec
//   - only A-level topic pages (or their specs) changed: build, unit tests, those topics' specs and the shared A-level specs
//   - only GCSE course pages changed: build, unit tests and the GCSE course specs
//   - anything else, or no list: the full suite
// Only one run at a time per checkout family: a lock in the shared .git folder makes a second run wait (two runs at
// once overload the laptop). Each worktree has its own port (scripts/test-server.mjs), and global-setup.ts checks
// that the server on it serves this worktree, so the lock is about load, not about sharing a server. The lock records its owner's process id,
// so a lock left by a killed run is taken over at once (scripts/test-lock.mjs).
// It also waits while a Playwright run started by hand is going in this same worktree (test/support/global-setup.ts
// holds a lock for the length of a run), and it runs once per branch tip: when this exact commit and uncommitted state
// has already passed (a marker under node_modules/.cache, scripts/test-run-state.mjs), it says so and stops, so the
// Stop hook does not repeat a 10 minute run after every reply.
import { spawnSync, execSync } from 'node:child_process';
import { existsSync } from 'node:fs';
import { join } from 'node:path';
import { testScopeFor } from './test-scope.mjs';
import { isLockAbandoned, releaseLock, takeOverAbandonedLock, tryTakeLock } from './test-lock.mjs';
import { filtersKey, fingerprintWorkTree, hasAlreadyPassed, passedMarkerPathFor, playwrightRunLockDirFor, recordPassed } from './test-run-state.mjs';

const gitCommonDir = execSync('git rev-parse --git-common-dir', { encoding: 'utf8' }).trim();
const lockDir = join(gitCommonDir, 'wm-test-lock');
const waitStartMs = Date.now();
for (;;) {
  if (tryTakeLock(lockDir)) break;
  if (takeOverAbandonedLock(lockDir)) { console.log('test:changed: the last run stopped without releasing its lock; taking it over.'); continue; }
  if (Date.now() - waitStartMs > 30 * 60_000) { console.error('test:changed: another test run held the lock for 30 minutes.'); process.exit(1); }
  if (Date.now() - waitStartMs < 1000) console.log('test:changed: another test run is going; waiting for it to finish.');
  Atomics.wait(new Int32Array(new SharedArrayBuffer(4)), 0, 0, 5000);
}
process.on('exit', () => releaseLock(lockDir));
for (const signal of ['SIGINT', 'SIGTERM']) process.on(signal, () => process.exit(130));

// A Playwright run started by hand in this worktree has its own lock: wait for it too.
const worktreeRoot = join(import.meta.dirname, '..');
const playwrightRunLockDir = playwrightRunLockDirFor(worktreeRoot);
while (existsSync(playwrightRunLockDir) && !isLockAbandoned(playwrightRunLockDir)) {
  if (Date.now() - waitStartMs > 30 * 60_000) { console.error('test:changed: a Playwright run in this worktree went on for 30 minutes.'); process.exit(1); }
  console.log('test:changed: a Playwright run is going in this worktree; waiting for it to finish.');
  Atomics.wait(new Int32Array(new SharedArrayBuffer(4)), 0, 0, 5000);
}

const files = (process.env.MW_CHANGED_FILES ?? '').split('\n').map((f) => f.trim().replace(/\\/g, '/')).filter(Boolean);
const sh = (cmd) => {
  console.log(`> ${cmd}`);
  if (cmd === 'node scripts/build.mjs') process.env.WM_ALREADY_BUILT = '1'; // the Playwright server then skips its own build
  const r = spawnSync(cmd, { shell: true, stdio: 'inherit' });
  if (r.status !== 0) process.exit(r.status ?? 1);
};

const scope = testScopeFor(files);
const filters = Array.isArray(scope.playwrightFilters) ? scope.playwrightFilters : [];
// No list of changed files means the full suite, so that is the scope the marker records.
const course = files.length ? scope.course : 'all';
if (course === 'docs') {
  console.log('test:changed: only docs changed, no tests to run.');
  process.exit(0);
}

const markerPath = passedMarkerPathFor(worktreeRoot);
const filtersOfThisRun = filtersKey(filters);
let fingerprint = null; // null: the state could not be fingerprinted, so it counts as not passed and nothing is recorded
try {
  fingerprint = fingerprintWorkTree(worktreeRoot);
} catch (error) {
  console.log(`test:changed: could not fingerprint the working tree (${error instanceof Error ? error.message : error}); running the tests.`);
}
if (fingerprint !== null && hasAlreadyPassed(markerPath, fingerprint, course, filtersOfThisRun)) {
  console.log(`test:changed: this exact commit and working tree already passed (${course} scope); not running again.`);
  process.exit(0);
}

if (course === 'all') {
  console.log(files.length ? 'test:changed: running the full suite.' : 'test:changed: no list of changed files, running the full suite.');
  sh('npm test');
} else {
  console.log(`test:changed: only ${course} files changed, running ${filters.join(' ')}.`);
  sh('node scripts/build.mjs');
  sh(`node --test ${scope.unitTests}`);
  sh(`npx playwright test ${filters.join(' ')}`);
}
if (fingerprint !== null) recordPassed(markerPath, fingerprint, course, filtersOfThisRun);
