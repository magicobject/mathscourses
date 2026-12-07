import { join } from 'node:path';
import { releaseLock, takeOverAbandonedLock, tryTakeLock } from '../../scripts/test-lock.mjs';
import { ensureCacheFolder, playwrightRunLockDirFor } from '../../scripts/test-run-state.mjs';

// One Playwright run at a time in a worktree: two runs share a port and a set of built files, and together they
// overload the laptop (they killed each other with EADDRINUSE). The run holds a lock folder under node_modules/.cache
// while it goes; `npm run test:changed` waits for it. A second run started by hand stops at once with a clear message.
// Not used in CI, where every job has its own machine.
const worktreeRoot = join(__dirname, '..', '..');

export default function takeWorktreeRunLock(): () => void {
  if (process.env.CI) return () => {};
  ensureCacheFolder(worktreeRoot);
  const lockDir = playwrightRunLockDirFor(worktreeRoot);
  if (!tryTakeLock(lockDir) && !(takeOverAbandonedLock(lockDir) && tryTakeLock(lockDir))) {
    throw new Error('Another Playwright run is going in this worktree (lock: node_modules/.cache/wm-playwright-run). Wait for it to finish, then run again.');
  }
  return () => releaseLock(lockDir);
}
