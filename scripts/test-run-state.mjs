// What `npm run test:changed` needs to run once per branch tip instead of after every reply (see scripts/test-changed.mjs).
//   - A fingerprint of this worktree: the commit plus every uncommitted change (tracked edits and untracked files).
//   - A marker file recording the fingerprint of the last run that passed. Same fingerprint, same or wider scope:
//     nothing has changed since, so the tests need not run again. Any edit, commit or checkout changes the fingerprint.
//   - A per-worktree lock held by a running Playwright run (test/support/global-setup.ts takes it), so a second run in
//     the same worktree waits or stops instead of fighting over the port and the machine. It reuses scripts/test-lock.mjs.
// The marker and the lock live under node_modules/.cache, which git ignores and which belongs to this worktree alone.
import { createHash } from 'node:crypto';
import { execFileSync } from 'node:child_process';
import { mkdirSync, readFileSync, writeFileSync } from 'node:fs';
import { join } from 'node:path';

const CACHE_FOLDER_PARTS = ['node_modules', '.cache'];

/** The folder in this worktree where run state is kept. */
export const cacheFolderFor = (worktreeRoot) => join(worktreeRoot, ...CACHE_FOLDER_PARTS);
export const passedMarkerPathFor = (worktreeRoot) => join(cacheFolderFor(worktreeRoot), 'wm-test-changed-passed.json');
export const playwrightRunLockDirFor = (worktreeRoot) => join(cacheFolderFor(worktreeRoot), 'wm-playwright-run');

/** Makes the cache folder (and so a place to create a lock folder in). */
export function ensureCacheFolder(worktreeRoot) {
  mkdirSync(cacheFolderFor(worktreeRoot), { recursive: true });
}

const gitOutput = (worktreeRoot, args) => execFileSync('git', args, { cwd: worktreeRoot, maxBuffer: 512 * 1024 * 1024 });

/**
 * A hash of this worktree's exact state: the current commit, the uncommitted changes to tracked files, and the name
 * and content of every untracked file that git does not ignore.
 */
export function fingerprintWorkTree(worktreeRoot) {
  const hash = createHash('sha256');
  hash.update(gitOutput(worktreeRoot, ['rev-parse', 'HEAD']));
  hash.update(gitOutput(worktreeRoot, ['diff', 'HEAD', '--binary']));
  const untrackedPaths = gitOutput(worktreeRoot, ['ls-files', '--others', '--exclude-standard', '-z']).toString('utf8').split('\0').filter(Boolean).sort();
  for (const untrackedPath of untrackedPaths) {
    hash.update(`\0${untrackedPath}\0`);
    try { hash.update(readFileSync(join(worktreeRoot, untrackedPath))); } catch { /* deleted while hashing: the next run sees it */ }
  }
  return hash.digest('hex');
}

/** The last recorded pass as `{ fingerprint, course }`, or null when there is none or the file is unreadable. */
export function readPassedMarker(markerPath) {
  try {
    const marker = JSON.parse(readFileSync(markerPath, 'utf8'));
    return typeof marker?.fingerprint === 'string' && typeof marker?.course === 'string' ? marker : null;
  } catch {
    return null;
  }
}

export function recordPassed(markerPath, fingerprint, course) {
  mkdirSync(join(markerPath, '..'), { recursive: true });
  writeFileSync(markerPath, JSON.stringify({ fingerprint, course }));
}

/**
 * True when this exact state has already passed a run that covered at least this scope: the same course, or the
 * full suite ('all'), which covers every narrower scope.
 */
export function hasAlreadyPassed(markerPath, fingerprint, course) {
  const marker = readPassedMarker(markerPath);
  return marker !== null && marker.fingerprint === fingerprint && (marker.course === course || marker.course === 'all');
}
