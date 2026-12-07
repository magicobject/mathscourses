// What lets `npm run test:changed` run once per branch tip: a fingerprint of the worktree's exact state, and a marker
// that says which fingerprint last passed, for which scope.
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { execFileSync } from 'node:child_process';
import { mkdtempSync, rmSync, writeFileSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { fingerprintWorkTree, hasAlreadyPassed, passedMarkerPathFor, readPassedMarker, recordPassed } from '../scripts/test-run-state.mjs';

const git = (cwd, ...args) => execFileSync('git', ['-c', 'user.name=Test', '-c', 'user.email=test@example.invalid', ...args], { cwd, stdio: 'pipe' });

const withScratchRepo = (check) => {
  const root = mkdtempSync(join(tmpdir(), 'run-state-test-'));
  try {
    git(root, 'init', '-q');
    writeFileSync(join(root, 'tracked.txt'), 'one\n');
    git(root, 'add', 'tracked.txt');
    git(root, 'commit', '-q', '-m', 'first');
    check(root);
  } finally {
    rmSync(root, { recursive: true, force: true });
  }
};

test('the fingerprint is the same until something in the worktree changes', () => withScratchRepo((root) => {
  assert.equal(fingerprintWorkTree(root), fingerprintWorkTree(root));
}));

test('an edit to a tracked file, a new untracked file, an edit to that file and a new commit each change the fingerprint', () => withScratchRepo((root) => {
  const seen = new Set([fingerprintWorkTree(root)]);
  const changeAndExpectNew = (change) => {
    change();
    const next = fingerprintWorkTree(root);
    assert.equal(seen.has(next), false);
    seen.add(next);
  };
  changeAndExpectNew(() => writeFileSync(join(root, 'tracked.txt'), 'two\n'));
  changeAndExpectNew(() => writeFileSync(join(root, 'new.txt'), 'a\n'));
  changeAndExpectNew(() => writeFileSync(join(root, 'new.txt'), 'b\n'));
  changeAndExpectNew(() => { git(root, 'add', '-A'); git(root, 'commit', '-q', '-m', 'second'); });
}));

test('a file git ignores does not change the fingerprint', () => withScratchRepo((root) => {
  writeFileSync(join(root, '.gitignore'), '*.log\n');
  const before = fingerprintWorkTree(root);
  git(root, 'add', '.gitignore');
  git(root, 'commit', '-q', '-m', 'ignore');
  const afterCommit = fingerprintWorkTree(root);
  assert.notEqual(before, afterCommit);
  writeFileSync(join(root, 'ignored.log'), 'x');
  assert.equal(fingerprintWorkTree(root), afterCommit);
}));

test('a pass is remembered for the same state and the same or a narrower scope, and never for another state', () => withScratchRepo((root) => {
  const markerPath = passedMarkerPathFor(root);
  assert.equal(readPassedMarker(markerPath), null);
  assert.equal(hasAlreadyPassed(markerPath, 'state-a', 'ks2'), false);

  recordPassed(markerPath, 'state-a', 'ks2');
  assert.equal(hasAlreadyPassed(markerPath, 'state-a', 'ks2'), true);
  assert.equal(hasAlreadyPassed(markerPath, 'state-a', 'gcse'), false, 'a KS2 pass does not cover GCSE');
  assert.equal(hasAlreadyPassed(markerPath, 'state-a', 'all'), false, 'a KS2 pass does not cover the full suite');
  assert.equal(hasAlreadyPassed(markerPath, 'state-b', 'ks2'), false, 'a different state must run again');

  recordPassed(markerPath, 'state-a', 'all');
  assert.equal(hasAlreadyPassed(markerPath, 'state-a', 'gcse'), true, 'a full pass covers any narrower scope');
  assert.equal(hasAlreadyPassed(markerPath, 'state-b', 'gcse'), false);
}));

test('a damaged marker file counts as no pass', () => withScratchRepo((root) => {
  const markerPath = passedMarkerPathFor(root);
  recordPassed(markerPath, 'state-a', 'all');
  writeFileSync(markerPath, '{not json');
  assert.equal(readPassedMarker(markerPath), null);
  assert.equal(hasAlreadyPassed(markerPath, 'state-a', 'all'), false);
}));
