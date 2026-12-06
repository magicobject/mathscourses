// The one-run-at-a-time lock for `npm run test:changed` (see scripts/test-changed.mjs).
// The lock is a folder in the shared .git folder, so every worktree of the repo sees it. The run that holds it writes
// its process id into `owner.pid`, so a waiting run can tell when the holder has gone: a run that was killed (an agent
// stopped mid-run, a hook timed out) never removes its lock, and before this every later run waited 45 minutes.
import { existsSync, mkdirSync, readFileSync, rmSync, statSync, writeFileSync } from 'node:fs';
import { join } from 'node:path';

export const STALE_LOCK_MS = 45 * 60_000;
const OWNER_FILE = 'owner.pid';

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

/**
 * True when the lock can be taken over: its owner's process has gone, or it is older than STALE_LOCK_MS.
 * A lock with no owner file yet is only abandoned by age, because its owner may be about to write the file.
 */
export function isLockAbandoned(lockDir, { nowMs = Date.now(), isRunning = isProcessRunning } = {}) {
  if (!existsSync(lockDir)) return false;
  if (nowMs - statSync(lockDir).mtimeMs > STALE_LOCK_MS) return true;
  const ownerPath = join(lockDir, OWNER_FILE);
  if (!existsSync(ownerPath)) return false;
  const ownerPid = Number.parseInt(readFileSync(ownerPath, 'utf8').trim(), 10);
  return Number.isInteger(ownerPid) && ownerPid > 0 && !isRunning(ownerPid);
}

/** Tries once to take the lock for this process. Returns true if it is now held. */
export function tryTakeLock(lockDir, ownerPid = process.pid) {
  try {
    mkdirSync(lockDir);
  } catch {
    return false;
  }
  writeFileSync(join(lockDir, OWNER_FILE), String(ownerPid));
  return true;
}

export function releaseLock(lockDir) {
  rmSync(lockDir, { recursive: true, force: true });
}
