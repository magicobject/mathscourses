// `npm run test:changed` decides what to run before it queues for the shared lock: a run with nothing to do (only docs,
// or a state that has already passed) stops at once, a real run still waits its turn, and the decision is made again
// after the wait. Each test copies the runner into a scratch git repository, so it has its own lock and marker, and
// stands a stub in for the build, which ends the run before any browser test.
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { execFileSync, spawn } from 'node:child_process';
import { copyFileSync, existsSync, mkdirSync, mkdtempSync, rmSync, writeFileSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { readOwnerPid, releaseLock, tryTakeLock } from '../scripts/test-lock.mjs';
import { fingerprintWorkTree, passedMarkerPathFor, recordPassed } from '../scripts/test-run-state.mjs';

const RUNNER_SCRIPTS = ['test-changed.mjs', 'test-scope.mjs', 'test-lock.mjs', 'test-run-state.mjs'];
/** The stub build leaves a file (git ignores it) and fails with this code, so a run that reaches it goes no further. */
const STUB_BUILD_EXIT = 3;
const STUB_BUILD = `import { mkdirSync, writeFileSync } from 'node:fs';
mkdirSync('node_modules', { recursive: true });
writeFileSync('node_modules/built', '');
process.exit(${STUB_BUILD_EXIT});
`;
const SHARED_FILE = 'templates/page.html';
/** No file list, as in a run by hand (only the Stop hook passes one, and it never queues). With no origin/main here, that counts as a shared change. */
const BY_HAND = '';
/** Far longer than a run that does not queue needs, on a loaded machine. */
const TIMEOUT_MS = 60_000;
/** A runner still going after this is stopped, so a test fails instead of hanging. */
const RUNNER_TIMEOUT_MS = 45_000;

/** The environment for git and the runner: nothing inherited that would point either at another repository. */
const cleanEnv = (changedFiles) => {
  const env = Object.fromEntries(Object.entries(process.env).filter(([name]) => !name.startsWith('GIT_')));
  return { ...env, MW_CHANGED_FILES: changedFiles };
};

async function withScratchCheckout(check) {
  const root = mkdtempSync(join(tmpdir(), 'test-changed-test-'));
  const children = [];
  try {
    mkdirSync(join(root, 'scripts'));
    for (const name of RUNNER_SCRIPTS) copyFileSync(join(import.meta.dirname, '..', 'scripts', name), join(root, 'scripts', name));
    writeFileSync(join(root, 'scripts', 'build.mjs'), STUB_BUILD);
    writeFileSync(join(root, '.gitignore'), 'node_modules/\n');
    const git = (...args) => execFileSync('git', ['-c', 'user.name=Test', '-c', 'user.email=test@example.invalid', ...args], { cwd: root, env: cleanEnv(''), stdio: 'pipe' });
    git('init', '-q');
    git('add', '-A');
    git('commit', '-q', '-m', 'first');

    const lockDir = join(root, '.git', 'wm-test-lock');
    /** Starts the runner with these changed files. `waiting` resolves if it queues, `done` when it exits. */
    const start = (changedFiles) => {
      const child = spawn(process.execPath, [join(root, 'scripts', 'test-changed.mjs')], { cwd: root, env: cleanEnv(changedFiles), timeout: RUNNER_TIMEOUT_MS });
      children.push(child);
      let output = '';
      let reportWaiting;
      const waiting = new Promise((resolve) => { reportWaiting = resolve; });
      const collect = (chunk) => {
        output += chunk;
        if (output.includes('waiting for it to finish')) reportWaiting();
      };
      child.stdout.on('data', collect);
      child.stderr.on('data', collect);
      const done = new Promise((resolve) => { child.on('close', (status) => resolve({ status, output })); });
      // Made only when asked for: a run that is not expected to queue must not fail for ending without queuing.
      const queued = () => Promise.race([waiting, done.then((result) => assert.fail(`the run ended without queuing:\n${result.output}`))]);
      return { queued, done };
    };
    await check({ root, lockDir, start, hasBuilt: () => existsSync(join(root, 'node_modules', 'built')) });
  } finally {
    const exits = children.filter((child) => child.exitCode === null && child.signalCode === null)
      .map((child) => new Promise((resolve) => { child.on('close', resolve); child.kill(); }));
    await Promise.all(exits);
    rmSync(root, { recursive: true, force: true, maxRetries: 5 });
  }
}

const recordPassForCurrentState = (root) => recordPassed(passedMarkerPathFor(root), fingerprintWorkTree(root), 'all');

test('a docs-only change finishes while another run holds the lock', { timeout: TIMEOUT_MS }, () => withScratchCheckout(async ({ lockDir, start, hasBuilt }) => {
  assert.equal(tryTakeLock(lockDir), true);
  const { status, output } = await start('README.md\ndocs/plan.md').done;
  assert.equal(status, 0, output);
  assert.match(output, /only docs changed/);
  assert.doesNotMatch(output, /waiting/);
  assert.equal(readOwnerPid(lockDir), process.pid, "the other run's lock is left alone");
  assert.equal(hasBuilt(), false);
}));

test('a state that has already passed finishes while another run holds the lock', { timeout: TIMEOUT_MS }, () => withScratchCheckout(async ({ root, lockDir, start, hasBuilt }) => {
  recordPassForCurrentState(root);
  assert.equal(tryTakeLock(lockDir), true);
  const { status, output } = await start(SHARED_FILE).done;
  assert.equal(status, 0, output);
  assert.match(output, /already passed/);
  assert.doesNotMatch(output, /waiting/);
  assert.equal(hasBuilt(), false);
}));

test('a real run queues, then runs and releases the lock', { timeout: TIMEOUT_MS }, () => withScratchCheckout(async ({ lockDir, start, hasBuilt }) => {
  assert.equal(tryTakeLock(lockDir), true);
  const run = start(BY_HAND);
  await run.queued();
  assert.equal(hasBuilt(), false, 'nothing runs while another run holds the lock');
  releaseLock(lockDir);
  const { status, output } = await run.done;
  assert.equal(status, STUB_BUILD_EXIT, output);
  assert.equal(hasBuilt(), true);
  assert.equal(existsSync(lockDir), false);
}));

test('a state that passes while the run is queued is not run again', { timeout: TIMEOUT_MS }, () => withScratchCheckout(async ({ root, lockDir, start, hasBuilt }) => {
  assert.equal(tryTakeLock(lockDir), true);
  const run = start(BY_HAND);
  await run.queued();
  recordPassForCurrentState(root);
  releaseLock(lockDir);
  const { status, output } = await run.done;
  assert.equal(status, 0, output);
  assert.match(output, /already passed/);
  assert.equal(hasBuilt(), false);
  assert.equal(existsSync(lockDir), false, 'a run that stops after the wait releases the lock');
}));

test('a tree that changes while the run is queued is tested, not taken as the state that passed', { timeout: TIMEOUT_MS }, () => withScratchCheckout(async ({ root, lockDir, start, hasBuilt }) => {
  assert.equal(tryTakeLock(lockDir), true);
  const run = start(BY_HAND);
  await run.queued();
  recordPassForCurrentState(root);
  writeFileSync(join(root, 'edited-while-waiting.txt'), 'new');
  releaseLock(lockDir);
  const { status, output } = await run.done;
  assert.equal(status, STUB_BUILD_EXIT, output);
  assert.equal(hasBuilt(), true);
}));
