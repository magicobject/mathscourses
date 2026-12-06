// The test:changed lock: a lock whose owner has gone is taken over at once, by one waiting run only; a live owner's
// lock is respected however long it runs; a run only ever releases its own lock.
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { existsSync, mkdtempSync, mkdirSync, rmSync, utimesSync, writeFileSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import {
  NO_OWNER_GRACE_MS, TAKEOVER_STALE_MS, isLockAbandoned, isProcessRunning, readOwnerPid, releaseLock, takeOverAbandonedLock, tryTakeLock,
} from '../scripts/test-lock.mjs';

const withLockDir = (check) => {
  const parent = mkdtempSync(join(tmpdir(), 'lock-test-'));
  try { check(join(parent, 'wm-test-lock')); } finally { rmSync(parent, { recursive: true, force: true }); }
};
const makeOld = (path, ageMs) => { const seconds = (Date.now() - ageMs) / 1000; utimesSync(path, seconds, seconds); };

test('taking the lock records this process, and a second take fails while it is held', () => withLockDir((lockDir) => {
  assert.equal(tryTakeLock(lockDir, 4242), true);
  assert.equal(readOwnerPid(lockDir), 4242);
  assert.equal(tryTakeLock(lockDir, 5151), false);
  releaseLock(lockDir, 4242);
  assert.equal(tryTakeLock(lockDir, 5151), true);
}));

test('a lock whose owner is still running is not abandoned, however old it is', () => withLockDir((lockDir) => {
  tryTakeLock(lockDir, 4242);
  makeOld(lockDir, 2 * 60 * 60_000);
  assert.equal(isLockAbandoned(lockDir, { isRunning: () => true }), false);
}));

test('a lock whose owner has gone is abandoned at once', () => withLockDir((lockDir) => {
  tryTakeLock(lockDir, 4242);
  assert.equal(isLockAbandoned(lockDir, { isRunning: (pid) => pid !== 4242 }), true);
}));

test('a lock with no owner file is abandoned only after the short grace period', () => withLockDir((lockDir) => {
  mkdirSync(lockDir);
  assert.equal(isLockAbandoned(lockDir, { isRunning: () => false }), false);
  makeOld(lockDir, NO_OWNER_GRACE_MS + 5_000);
  assert.equal(isLockAbandoned(lockDir, { isRunning: () => true }), true);
}));

test('an unreadable owner file counts as no owner file', () => withLockDir((lockDir) => {
  mkdirSync(lockDir);
  writeFileSync(join(lockDir, 'owner.pid'), 'not a number');
  assert.equal(isLockAbandoned(lockDir, { isRunning: () => false }), false);
  makeOld(lockDir, NO_OWNER_GRACE_MS + 5_000);
  assert.equal(isLockAbandoned(lockDir, { isRunning: () => true }), true);
}));

test('a lock that vanishes while it is checked is not abandoned, and nothing throws', () => withLockDir((lockDir) => {
  assert.equal(isLockAbandoned(lockDir), false); // no folder at all
  mkdirSync(lockDir); // a folder with no owner file, removed just before its age is read
  assert.equal(isLockAbandoned(lockDir, { isRunning: () => true, nowMs: Number.NaN }), false);
  rmSync(lockDir, { recursive: true, force: true });
  assert.doesNotThrow(() => isLockAbandoned(lockDir));
  assert.equal(readOwnerPid(lockDir), null);
}));

test('a run never releases a lock that another run now owns', () => withLockDir((lockDir) => {
  tryTakeLock(lockDir, 5151);
  releaseLock(lockDir, 4242);
  assert.equal(existsSync(lockDir), true);
  assert.equal(readOwnerPid(lockDir), 5151);
}));

test('two waiting runs taking over one abandoned lock end with exactly one holder', () => withLockDir((lockDir) => {
  tryTakeLock(lockDir, 4242);
  const deadOwner = { isRunning: (pid) => pid !== 4242 };
  // Waiter B removes the abandoned lock and takes it.
  assert.equal(takeOverAbandonedLock(lockDir, deadOwner), true);
  assert.equal(tryTakeLock(lockDir, 5151), true);
  // Waiter C saw the same dead owner a moment ago, but under the takeover folder it checks again and finds B alive.
  assert.equal(takeOverAbandonedLock(lockDir, deadOwner), false);
  assert.equal(tryTakeLock(lockDir, 6161), false);
  assert.equal(readOwnerPid(lockDir), 5151);
}));

test('only the run holding the takeover folder may remove the lock', () => withLockDir((lockDir) => {
  tryTakeLock(lockDir, 4242);
  mkdirSync(`${lockDir}.takeover`);
  assert.equal(takeOverAbandonedLock(lockDir, { isRunning: () => false }), false);
  assert.equal(existsSync(lockDir), true);
  // A takeover folder left by a run that died mid-takeover is cleared, and the next try succeeds.
  makeOld(`${lockDir}.takeover`, TAKEOVER_STALE_MS + 5_000);
  assert.equal(takeOverAbandonedLock(lockDir, { isRunning: () => false }), false);
  assert.equal(takeOverAbandonedLock(lockDir, { isRunning: () => false }), true);
  assert.equal(existsSync(`${lockDir}.takeover`), false);
}));

test('this process counts as running, and an unused process id does not', () => {
  assert.equal(isProcessRunning(process.pid), true);
  assert.equal(isProcessRunning(2 ** 30), false);
});
