// The identity wording "true for every angle where both sides have a value" hid the concrete fact that tan has no
// value at 90 degrees (owner decision, 7 Dec 2026). It is replaced everywhere in the course source and the glossary
// with "true for every angle, except angles such as 90 degrees where tan has no value".
// ALLOWANCE: Q56's stem on the A-level trig identities page keeps the old phrase until Q56 is rewritten by another
// person. When Q56 is rewritten, delete the allowance below so that the list must be empty.
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { readdirSync, readFileSync, statSync } from 'node:fs';
import { join, relative, sep } from 'node:path';

const PHRASE = 'both sides have a value';
const ROOT = join(import.meta.dirname, '..');
const SCANNED_DIRS = ['src/pages/courses', 'src/book'];
const SCANNED_EXTENSIONS = ['.html', '.mjs'];

function filesUnder(dir) {
  return readdirSync(dir).flatMap((name) => {
    const path = join(dir, name);
    return statSync(path).isDirectory() ? filesUnder(path) : [path];
  });
}

test('the old identity phrase is gone from the course pages and the glossary, except Q56 on the trig identities page', () => {
  const filesWithPhrase = [];
  for (const dir of SCANNED_DIRS) {
    for (const file of filesUnder(join(ROOT, dir))) {
      if (!SCANNED_EXTENSIONS.some((extension) => file.endsWith(extension))) continue;
      const occurrences = readFileSync(file, 'utf8').split(PHRASE).length - 1;
      if (occurrences > 0) filesWithPhrase.push(`${relative(ROOT, file).split(sep).join('/')}: ${occurrences}`);
    }
  }
  // ALLOWANCE for Q56 only (see the comment at the top of this file).
  assert.deepEqual(filesWithPhrase, ['src/pages/courses/a-level/trig-identities.html: 1']);
});
