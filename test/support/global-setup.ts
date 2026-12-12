import { join } from 'node:path';
import type { FullConfig } from '@playwright/test';
import { releaseLock, takeOverAbandonedLock, tryTakeLock } from '../../scripts/test-lock.mjs';
import { ensureCacheFolder, playwrightRunLockDirFor } from '../../scripts/test-run-state.mjs';
import { assertTestServerServes } from '../../scripts/test-server.mjs';

// One Playwright run at a time in a worktree: two runs share a port and a set of built files, and together they
// overload the laptop (they killed each other with EADDRINUSE). The run holds a lock folder under node_modules/.cache
// while it goes; `npm run test:changed` waits for it. A second run started by hand stops at once with a clear message.
// It also checks that the web server on this worktree's port (started for this run, or reused) serves this worktree's
// public/ folder: `reuseExistingServer` would otherwise test whatever another worktree left running there.
// Not used in CI, where every job has its own machine.
const worktreeRoot = join(__dirname, '..', '..');

export default async function takeWorktreeRunLock(config: FullConfig): Promise<() => void> {
  if (process.env.CI) return () => {};
  ensureCacheFolder(worktreeRoot);
  const lockDir = playwrightRunLockDirFor(worktreeRoot);
  if (!tryTakeLock(lockDir) && !(takeOverAbandonedLock(lockDir) && tryTakeLock(lockDir))) {
    throw new Error('Another Playwright run is going in this worktree (lock: node_modules/.cache/playwright-run). Wait for it to finish, then run again.');
  }
  const serverUrl = config.webServer?.url;
  try {
    if (serverUrl) await assertTestServerServes(serverUrl, join(worktreeRoot, 'public'));
  } catch (error) {
    releaseLock(lockDir);
    throw error;
  }
  return () => releaseLock(lockDir);
}
