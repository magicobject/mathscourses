// In the maths shorthand "!=" is the not-equal sign, so "4!=24" draws as "4 ≠ 24".
// A number followed by "!=" is almost always a factorial that needed a space: "4! =24".
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { readdirSync, readFileSync } from 'node:fs';
import { join } from 'node:path';
import { fileURLToPath } from 'node:url';

const PAGE_ROOT = fileURLToPath(new URL('../src/pages/', import.meta.url));
const numberThenNotEqual = /\{md?:[^{}]*?\d!=[^{}]*\}/g;

function htmlFilesUnder(directoryPath) {
  return readdirSync(directoryPath, { withFileTypes: true }).flatMap((entry) => {
    const entryPath = join(directoryPath, entry.name);
    if (entry.isDirectory()) return htmlFilesUnder(entryPath);
    return entry.name.endsWith('.html') ? [entryPath] : [];
  });
}

test('no maths has a number followed by "!=" (a factorial drawn as not-equal)', () => {
  const pageFiles = htmlFilesUnder(PAGE_ROOT);
  assert.ok(pageFiles.length > 100, `found only ${pageFiles.length} page files`);
  const problems = pageFiles.flatMap((pageFile) =>
    [...readFileSync(pageFile, 'utf8').matchAll(numberThenNotEqual)].map((match) => `${pageFile}: ${match[0]}`));
  assert.deepEqual(problems, []);
});
