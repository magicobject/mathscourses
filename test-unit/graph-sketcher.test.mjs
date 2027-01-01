// The graph sketcher's release (docs/graph-sketcher.md): what goes live is exactly what was taken in.
// Run with: node --test test-unit/graph-sketcher.test.mjs (after a build).
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { appendFileSync, cpSync, mkdtempSync, readFileSync, rmSync, unlinkSync, writeFileSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { checkRelease, checksumsOf, takeRelease } from '../scripts/graph-sketcher-lib.mjs';

const VENDOR = 'vendor/graph-sketcher';

/** Runs a check on a copy of the release that has been changed in some way. */
function withCopy(change, check) {
  const folder = mkdtempSync(join(tmpdir(), 'graph-sketcher-'));
  try {
    cpSync(VENDOR, folder, { recursive: true });
    change(folder);
    check(folder);
  } finally {
    rmSync(folder, { recursive: true, force: true });
  }
}

test('the release kept here is as its version file says, and the built site has the same files', () => {
  assert.match(checkRelease(VENDOR), /^v\d+\.\d+\.\d+$/);
  assert.deepEqual(checksumsOf('public/graph-sketcher'), checksumsOf(VENDOR));
});

test('a file changed, left out or added stops the build', () => {
  const script = Object.keys(checksumsOf(VENDOR)).find((path) => path.endsWith('.js'));
  const refuses = (folder) => assert.throws(() => checkRelease(folder), /graph sketcher: /);
  withCopy((folder) => appendFileSync(join(folder, script), ' '), refuses);
  withCopy((folder) => unlinkSync(join(folder, script)), refuses);
  withCopy((folder) => writeFileSync(join(folder, 'notes.txt'), 'left behind'), refuses);
});

test('only a built release with a version number can be taken in, and a refusal leaves the old one alone', () => {
  withCopy((folder) => unlinkSync(join(folder, 'version.json')), (builtFolder) => {
    withCopy(() => {}, (vendorFolder) => {
      assert.throws(() => takeRelease({ builtFolder, version: 'latest', vendorFolder }), /version number/);
      assert.throws(() => takeRelease({ builtFolder: vendorFolder, version: 'v9.9.9', vendorFolder }), /folder of its own/);
      assert.throws(() => takeRelease({ builtFolder: 'docs/templates', version: 'v9.9.9', vendorFolder }), /built release/);
      assert.equal(checkRelease(vendorFolder), checkRelease(VENDOR));
      takeRelease({ builtFolder, version: 'v9.9.9', vendorFolder });
      assert.equal(checkRelease(vendorFolder), 'v9.9.9');
    });
  });
});

test('the page loads only files of the release, by relative addresses', () => {
  // The one thing that is not a file is the link to the courses, for a visitor without JavaScript: followed, never loaded.
  const LINK_TO_COURSES = '<a class="courses-link" href="https://mathscourses.uk/courses/" target="_blank" rel="noopener noreferrer">';
  const wholePage = readFileSync(join(VENDOR, 'index.html'), 'utf8');
  assert.equal(wholePage.split(LINK_TO_COURSES).length, 2, 'one link to the courses');
  const page = wholePage.replace(LINK_TO_COURSES, '');
  const addresses = [...page.matchAll(/(?:src|href)="([^"]+)"/g)].map((found) => found[1]);
  assert.ok(addresses.length >= 2);
  for (const address of addresses) assert.ok(address.replace(/^\.\//, '') in checksumsOf(VENDOR), address);
});
