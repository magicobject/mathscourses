// What `npm run test:changed` needs to run once per branch tip instead of after every reply (see scripts/test-changed.mjs).
//   - A fingerprint of this worktree: the commit plus every uncommitted change (tracked edits and untracked files).
//   - A marker file recording the fingerprint of the last run that passed. Same fingerprint, same or wider scope:
//     nothing has changed since, so the tests need not run again. Any edit, commit or checkout changes the fingerprint.
//   - A per-worktree lock held by each test:changed run, so two of them never build public/ at once.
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
export const passedMarkerPathFor = (worktreeRoot) => join(cacheFolderFor(worktreeRoot), 'test-changed-passed.json');
export const playwrightRunLockDirFor = (worktreeRoot) => join(cacheFolderFor(worktreeRoot), 'playwright-run');
/** Held by a test:changed run while it builds and tests, so two runs in one worktree never write public/ at once. */
export const testChangedLockDirFor = (worktreeRoot) => join(cacheFolderFor(worktreeRoot), 'test-changed-run');

/** Makes the cache folder (and so a place to create a lock folder in). */
export function ensureCacheFolder(worktreeRoot) {
  mkdirSync(cacheFolderFor(worktreeRoot), { recursive: true });
}

const gitOutput = (worktreeRoot, args) => execFileSync('git', args, { cwd: worktreeRoot, maxBuffer: 512 * 1024 * 1024 });

/**
 * A hash of this worktree's exact state: the current commit, the uncommitted changes to tracked files, and the name
 * and content of every untracked file that git does not ignore. Throws when an untracked file cannot be read (other
 * than because it has just been deleted). `readFile` is a seam for tests.
 */
export function fingerprintWorkTree(worktreeRoot, { readFile = readFileSync } = {}) {
  const hash = createHash('sha256');
  hash.update(gitOutput(worktreeRoot, ['rev-parse', 'HEAD']));
  hash.update(gitOutput(worktreeRoot, ['diff', 'HEAD', '--binary']));
  const untrackedPaths = gitOutput(worktreeRoot, ['ls-files', '--others', '--exclude-standard', '-z']).toString('utf8').split('\0').filter(Boolean).sort();
  for (const untrackedPath of untrackedPaths) {
    hash.update(`\0${untrackedPath}\0`);
    try {
      hash.update(readFile(join(worktreeRoot, untrackedPath)));
    } catch (error) {
      // A file deleted while hashing is fine (the next run sees it). Any other error (a folder, no permission) means the
      // state cannot be fingerprinted, so throw: the caller then treats the state as not passed and runs the tests.
      if (!(error instanceof Error && 'code' in error && error.code === 'ENOENT')) throw error;
    }
  }
  return hash.digest('hex');
}

/** The last recorded pass as `{ fingerprint, course, filters }`, or null when there is none or the file is unreadable. */
export function readPassedMarker(markerPath) {
  try {
    const marker = JSON.parse(readFileSync(markerPath, 'utf8'));
    return typeof marker?.fingerprint === 'string' && typeof marker?.course === 'string' && typeof marker?.filters === 'string' ? marker : null;
  } catch {
    return null;
  }
}

/** `filters` is the run's Playwright filters (see filtersKey), so a pass for some specs is not taken for others. */
export function recordPassed(markerPath, fingerprint, course, filters = '') {
  mkdirSync(join(markerPath, '..'), { recursive: true });
  writeFileSync(markerPath, JSON.stringify({ fingerprint, course, filters }));
}

/** The Playwright filters of a run as one comparable string (their order does not matter). */
export const filtersKey = (filters) => [...filters].sort().join(' ');

/**
 * True when this exact state has already passed a run that covered at least this scope: the full suite ('all', from a
 * whole `npm test` run; test:changed itself never records it), which covers every narrower scope, or the same course
 * with exactly the same Playwright filters (an A-level run's filters depend on which topics changed).
 */
export function hasAlreadyPassed(markerPath, fingerprint, course, filters = '') {
  const marker = readPassedMarker(markerPath);
  if (marker === null || marker.fingerprint !== fingerprint) return false;
  return marker.course === 'all' || (marker.course === course && marker.filters === filters);
}
