// Decision, 1 Dec 2026: the books do not mention any background check (DBS). They also link to no page this site no longer has.
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { readdirSync, readFileSync, statSync } from 'node:fs';
import { join } from 'node:path';

function filesUnder(dir) {
  return readdirSync(dir).flatMap((name) => {
    const path = join(dir, name);
    return statSync(path).isDirectory() ? filesUnder(path) : [path];
  });
}

const bookSources = () => [...filesUnder('src/pages/courses'), ...filesUnder('src/book')].filter((f) => /\.(html|mjs)$/.test(f));

test('no book page (courses) mentions a DBS check', () => {
  const mentions = bookSources().filter((f) => /\bDBS\b/i.test(readFileSync(f, 'utf8')));
  assert.deepEqual(mentions, []);
});

test('no book page links to a page this site no longer has (about, contact, safeguarding, lessons, resources)', () => {
  const removedPage = /href="[^"]*\b(?:safeguarding|about|contact|lessons|resources)\.html"/;
  const links = bookSources().filter((f) => removedPage.test(readFileSync(f, 'utf8')));
  assert.deepEqual(links, []);
});
