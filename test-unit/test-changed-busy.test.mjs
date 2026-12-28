// The Stop hook's run of test:changed, with another run holding the lock: unit tests only, at once, nothing recorded.
// The script is run for real in a throwaway repository with a stub build and a stub unit test.
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { execFileSync, spawnSync } from 'node:child_process';
import { copyFileSync, existsSync, mkdirSync, mkdtempSync, rmSync, writeFileSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { tryTakeLock } from '../scripts/test-lock.mjs';
import { passedMarkerPathFor, playwrightRunLockDirFor, testChangedLockDirFor } from '../scripts/test-run-state.mjs';

const SCRIPTS = ['test-changed.mjs', 'test-scope.mjs', 'test-lock.mjs', 'test-run-state.mjs'];

function throwawayRepo(unitTestBody) {
  const root = mkdtempSync(join(tmpdir(), 'test-changed-busy-'));
  mkdirSync(join(root, 'scripts'));
  mkdirSync(join(root, 'test-unit'));
  for (const name of SCRIPTS) copyFileSync(join(import.meta.dirname, '..', 'scripts', name), join(root, 'scripts', name));
  writeFileSync(join(root, 'scripts', 'build.mjs'), "import { writeFileSync } from 'node:fs';\nwriteFileSync('built.txt', 'yes');\n");
  writeFileSync(join(root, 'test-unit', 'stub.test.mjs'), `import { test } from 'node:test';\ntest('stub', () => { ${unitTestBody} });\n`);
  execFileSync('git', ['init', '-q'], { cwd: root });
  return root;
}

/** Runs the script as the Stop hook does. A run that queued would hit the timeout, leaving status null. */
function runAsHook(root) {
  const env = { ...process.env, MW_CHANGED_FILES: 'scripts/anything.mjs' };
  delete env.NODE_TEST_CONTEXT; // or the inner `node --test` reports to this run instead of printing and failing
  return spawnSync(process.execPath, [join(root, 'scripts', 'test-changed.mjs')], { cwd: root, env, encoding: 'utf8', timeout: 60_000 });
}

test('with another run holding the lock, the hook builds, runs the unit tests only and records nothing', () => {
  const root = throwawayRepo('');
  try {
    assert.ok(tryTakeLock(join(root, '.git', 'wm-test-lock'), process.pid));
    const run = runAsHook(root);
    assert.equal(run.status, 0, run.stdout + run.stderr);
    assert.match(run.stdout, /running the unit tests only/);
    assert.match(run.stdout, /^MW_PARTIAL_RUN: the browser tests did not run/m);
    assert.doesNotMatch(run.stdout, /playwright test/);
    assert.ok(existsSync(join(root, 'built.txt')));
    assert.ok(!existsSync(passedMarkerPathFor(root)), 'a unit-only run is not a pass of the scope');
  } finally {
    rmSync(root, { recursive: true, force: true });
  }
});

test('a failing unit test still fails the hook while another run is going', () => {
  const root = throwawayRepo("throw new Error('broken');");
  try {
    assert.ok(tryTakeLock(join(root, '.git', 'wm-test-lock'), process.pid));
    assert.notEqual(runAsHook(root).status, 0);
  } finally {
    rmSync(root, { recursive: true, force: true });
  }
});

test('with a test:changed run of the same worktree holding the lock, the hook does not rebuild under it', () => {
  const root = throwawayRepo('');
  try {
    assert.ok(tryTakeLock(join(root, '.git', 'wm-test-lock'), process.pid));
    mkdirSync(join(testChangedLockDirFor(root), '..'), { recursive: true });
    assert.ok(tryTakeLock(testChangedLockDirFor(root), process.pid));
    const run = runAsHook(root);
    assert.equal(run.status, 0, run.stdout + run.stderr);
    assert.match(run.stdout, /running the unit tests only/);
    assert.ok(!existsSync(join(root, 'built.txt')));
  } finally {
    rmSync(root, { recursive: true, force: true });
  }
});

test('with a Playwright run going in the same worktree, the hook does not rebuild under it', () => {
  const root = throwawayRepo('');
  try {
    mkdirSync(join(playwrightRunLockDirFor(root), '..'), { recursive: true });
    assert.ok(tryTakeLock(playwrightRunLockDirFor(root), process.pid));
    const run = runAsHook(root);
    assert.equal(run.status, 0, run.stdout + run.stderr);
    assert.match(run.stdout, /running the unit tests only/);
    assert.ok(!existsSync(join(root, 'built.txt')));
  } finally {
    rmSync(root, { recursive: true, force: true });
  }
});
