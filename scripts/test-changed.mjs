#!/usr/bin/env node
// `npm run test:changed`: the tests the changed files need. A Claude Code Stop hook
// runs this after a reply and passes the changed files in MW_CHANGED_FILES, one per line. The full suite (`npm test`,
// about 15 minutes) still runs before every push: see CLAUDE.md.
//   - only docs or Markdown changed: nothing to run
//   - only KS2 files changed: build, the KS2 unit tests and `playwright test ks2`
//   - only KS3 files changed: build, the KS3 unit tests and `playwright test ks3`
//   - only Further Pure files changed: build, unit tests and the Further Pure book spec
//   - only A-level topic pages (or their specs) changed: build, unit tests, those topics' specs and the shared A-level specs
//   - only GCSE book pages changed: build, unit tests and the GCSE book specs
//   - anything else, or no list: the full suite
// Only one run at a time per checkout family: a lock in the shared .git folder makes a second run wait (two runs
// on one port killed each other, and two runs at once overload the laptop).
import { spawnSync, execSync } from 'node:child_process';
import { existsSync, mkdirSync, rmSync, statSync } from 'node:fs';
import { join } from 'node:path';
import { testScopeFor } from './test-scope.mjs';

const gitCommonDir = execSync('git rev-parse --git-common-dir', { encoding: 'utf8' }).trim();
const lockDir = join(gitCommonDir, 'wm-test-lock');
const staleLockMs = 45 * 60_000;
const waitStartMs = Date.now();
for (;;) {
  try { mkdirSync(lockDir); break; } catch {
    if (existsSync(lockDir) && Date.now() - statSync(lockDir).mtimeMs > staleLockMs) { rmSync(lockDir, { recursive: true, force: true }); continue; }
    if (Date.now() - waitStartMs > 30 * 60_000) { console.error('test:changed: another test run held the lock for 30 minutes.'); process.exit(1); }
    if (Date.now() - waitStartMs < 1000) console.log('test:changed: another test run is going; waiting for it to finish.');
    Atomics.wait(new Int32Array(new SharedArrayBuffer(4)), 0, 0, 5000);
  }
}
const releaseLock = () => rmSync(lockDir, { recursive: true, force: true });
process.on('exit', releaseLock);
for (const signal of ['SIGINT', 'SIGTERM']) process.on(signal, () => process.exit(130));

const files = (process.env.MW_CHANGED_FILES ?? '').split('\n').map((f) => f.trim().replace(/\\/g, '/')).filter(Boolean);
const sh = (cmd) => {
  console.log(`> ${cmd}`);
  if (cmd === 'node scripts/build.mjs') process.env.WM_ALREADY_BUILT = '1'; // the Playwright server then skips its own build
  const r = spawnSync(cmd, { shell: true, stdio: 'inherit' });
  if (r.status !== 0) process.exit(r.status ?? 1);
};

const scope = testScopeFor(files);
const filters = Array.isArray(scope.playwrightFilters) ? scope.playwrightFilters : [];
if (!files.length) {
  console.log('test:changed: no list of changed files, running the full suite.');
  sh('npm test');
} else if (scope.course === 'docs') {
  console.log('test:changed: only docs changed, no tests to run.');
} else if (scope.course !== 'all') {
  console.log(`test:changed: only ${scope.course} files changed, running ${filters.join(' ')}.`);
  sh('node scripts/build.mjs');
  sh(`node --test ${scope.unitTests}`);
  sh(`npx playwright test ${filters.join(' ')}`);
} else {
  console.log('test:changed: running the full suite.');
  sh('npm test');
}
