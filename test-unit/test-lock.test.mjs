// The test:changed lock: a lock whose owner has gone is taken over at once; a live owner's lock is respected.
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { mkdtempSync, mkdirSync, rmSync, utimesSync, writeFileSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { STALE_LOCK_MS, isLockAbandoned, isProcessRunning, releaseLock, tryTakeLock } from '../scripts/test-lock.mjs';

const withLockDir = (check) => {
  const parent = mkdtempSync(join(tmpdir(), 'lock-test-'));
  try { check(join(parent, 'wm-test-lock')); } finally { rmSync(parent, { recursive: true, force: true }); }
};

test('taking the lock records this process, and a second take fails while it is held', () => withLockDir((lockDir) => {
  assert.equal(tryTakeLock(lockDir, 4242), true);
  assert.equal(tryTakeLock(lockDir, 5151), false);
  releaseLock(lockDir);
  assert.equal(tryTakeLock(lockDir, 5151), true);
}));

test('a lock whose owner is still running is not abandoned', () => withLockDir((lockDir) => {
  tryTakeLock(lockDir, 4242);
  assert.equal(isLockAbandoned(lockDir, { isRunning: () => true }), false);
}));

test('a lock whose owner has gone is abandoned at once', () => withLockDir((lockDir) => {
  tryTakeLock(lockDir, 4242);
  assert.equal(isLockAbandoned(lockDir, { isRunning: (pid) => pid !== 4242 }), true);
}));

test('a lock with no owner file is abandoned only by age', () => withLockDir((lockDir) => {
  mkdirSync(lockDir);
  assert.equal(isLockAbandoned(lockDir, { isRunning: () => false }), false);
  const old = (Date.now() - STALE_LOCK_MS - 60_000) / 1000;
  utimesSync(lockDir, old, old);
  assert.equal(isLockAbandoned(lockDir, { isRunning: () => true }), true);
}));

test('an unreadable owner file does not count as a gone owner', () => withLockDir((lockDir) => {
  mkdirSync(lockDir);
  writeFileSync(join(lockDir, 'owner.pid'), 'not a number');
  assert.equal(isLockAbandoned(lockDir, { isRunning: () => false }), false);
}));

test('no lock folder means nothing to take over', () => withLockDir((lockDir) => {
  assert.equal(isLockAbandoned(lockDir), false);
}));

test('this process counts as running, and an unused process id does not', () => {
  assert.equal(isProcessRunning(process.pid), true);
  assert.equal(isProcessRunning(2 ** 30), false);
});
