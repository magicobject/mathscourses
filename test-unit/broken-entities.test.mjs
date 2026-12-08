// A named character reference that has lost its "&" (for example "rsquo;" after a bad find-and-replace)
// shows on the page as literal text. Every page source is checked for one.
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { readdirSync, readFileSync } from 'node:fs';
import { join } from 'node:path';

const PAGE_ROOT = new URL('../src/pages/', import.meta.url);
// Typographic names only: "pi;" and "minus;" are real text in the maths shorthand.
const ENTITY_NAMES = ['rsquo', 'lsquo', 'rdquo', 'ldquo', 'ndash', 'mdash', 'hellip', 'nbsp'];
const brokenEntity = new RegExp(`(?<![&#\\w])(${ENTITY_NAMES.join('|')});`, 'g');

function htmlFilesUnder(directoryPath) {
  return readdirSync(directoryPath, { withFileTypes: true }).flatMap((entry) => {
    const entryPath = join(directoryPath, entry.name);
    if (entry.isDirectory()) return htmlFilesUnder(entryPath);
    return entry.name.endsWith('.html') ? [entryPath] : [];
  });
}

test('no page source has a character reference missing its "&"', () => {
  const pageFiles = htmlFilesUnder(PAGE_ROOT.pathname.replace(/^\/([A-Za-z]:)/, '$1'));
  assert.ok(pageFiles.length > 100, `found only ${pageFiles.length} page files`);
  const problems = [];
  for (const pageFile of pageFiles) {
    const lines = readFileSync(pageFile, 'utf8').split('\n');
    lines.forEach((line, lineIndex) => {
      for (const match of line.matchAll(brokenEntity)) problems.push(`${pageFile}:${lineIndex + 1}: "${match[0]}"`);
    });
  }
  assert.deepEqual(problems, []);
});
