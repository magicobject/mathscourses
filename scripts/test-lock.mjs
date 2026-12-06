// The one-run-at-a-time lock for `npm run test:changed` (see scripts/test-changed.mjs).
// The lock is a folder in the shared .git folder, so every worktree of the repo sees it. The run that holds it writes
// its process id into `owner.pid`, so a waiting run can tell when the holder has gone: a run that was killed (an agent
// stopped mid-run, a hook timed out) never removes its lock, and before this every later run waited 45 minutes.
//
// Rules that keep two runs from going at once:
//   - Taking the lock is `mkdirSync`, which only one process can win.
//   - Only a run holding the short-lived takeover folder (`<lock>.takeover`) may delete someone else's lock, and it
//     checks again that the lock is abandoned while it holds that folder. So two waiters never both delete it.
//   - A run removes the lock on exit only if `owner.pid` is still its own.
//   - A live owner keeps its lock however long it runs. Age only frees a lock whose owner file is missing or
//     unreadable (the owner was killed between creating the folder and writing the file).
//
// Known gap: the recorded process is the test-changed script. On Windows, killing it does not kill the Playwright
// run it started, so a takeover can briefly overlap with that orphaned run.
import { existsSync, mkdirSync, readFileSync, rmSync, statSync, writeFileSync } from 'node:fs';
import { join } from 'node:path';

const OWNER_FILE = 'owner.pid';
/** A lock folder with no readable owner file is abandoned after this long (the write takes microseconds). */
export const NO_OWNER_GRACE_MS = 10_000;
/** A takeover folder older than this was left by a run that died mid-takeover. */
export const TAKEOVER_STALE_MS = 30_000;

/** True when a process with this id is running. `process.kill(pid, 0)` sends no signal; it only checks. */
export function isProcessRunning(pid) {
  try {
    process.kill(pid, 0);
    return true;
  } catch (error) {
    // EPERM: the process exists but belongs to someone else, so it is still running.
    return error instanceof Error && 'code' in error && error.code === 'EPERM';
  }
}

/** The owner's process id, or null when the file is missing, unreadable or not a whole number. */
export function readOwnerPid(lockDir) {
  try {
    const ownerPid = Number.parseInt(readFileSync(join(lockDir, OWNER_FILE), 'utf8').trim(), 10);
    return Number.isInteger(ownerPid) && ownerPid > 0 ? ownerPid : null;
  } catch {
    return null;
  }
}

/**
 * True when the lock can be taken over: its owner's process has gone, or it has had no readable owner file for
 * NO_OWNER_GRACE_MS. Never throws: a lock that vanishes while it is being checked is simply not abandoned.
 */
export function isLockAbandoned(lockDir, { nowMs = Date.now(), isRunning = isProcessRunning } = {}) {
  try {
    if (!existsSync(lockDir)) return false;
    const ownerPid = readOwnerPid(lockDir);
    if (ownerPid !== null) return !isRunning(ownerPid);
    return nowMs - statSync(lockDir).mtimeMs > NO_OWNER_GRACE_MS;
  } catch {
    return false;
  }
}

/** Tries once to take the lock for this process. Returns true if it is now held. */
export function tryTakeLock(lockDir, ownerPid = process.pid) {
  try {
    mkdirSync(lockDir);
  } catch {
    return false;
  }
  try {
    writeFileSync(join(lockDir, OWNER_FILE), String(ownerPid));
    return true;
  } catch {
    rmSync(lockDir, { recursive: true, force: true });
    return false;
  }
}

/**
 * Removes an abandoned lock, holding the takeover folder so that only one waiting run can do it, and checking again
 * under it. Returns true if this call removed the lock. The caller then competes for it with tryTakeLock as usual.
 */
export function takeOverAbandonedLock(lockDir, options = {}) {
  const takeoverDir = `${lockDir}.takeover`;
  const nowMs = options.nowMs ?? Date.now();
  try {
    mkdirSync(takeoverDir);
  } catch {
    try {
      if (nowMs - statSync(takeoverDir).mtimeMs > TAKEOVER_STALE_MS) rmSync(takeoverDir, { recursive: true, force: true });
    } catch { /* it went away: try again next time round */ }
    return false;
  }
  try {
    if (!isLockAbandoned(lockDir, options)) return false;
    rmSync(lockDir, { recursive: true, force: true });
    return true;
  } finally {
    rmSync(takeoverDir, { recursive: true, force: true });
  }
}

/** Removes the lock only if this process still owns it, so a run never deletes a lock another run has since taken. */
export function releaseLock(lockDir, ownerPid = process.pid) {
  if (readOwnerPid(lockDir) === ownerPid) rmSync(lockDir, { recursive: true, force: true });
}
