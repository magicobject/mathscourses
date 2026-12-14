// Every table header cell on a course page has visible text that axe can read (its empty-table-header rule).
// MathML does not count as text to axe, so a maths-only header must carry the build's screen-reader copy, and a
// corner cell must name what the table holds instead of being left blank. Reads the built pages: run after a build.
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { readdirSync, readFileSync, existsSync } from 'node:fs';
import { join } from 'node:path';

const COURSES = join(import.meta.dirname, '..', 'public', 'courses');

function builtPages(dir) {
  return readdirSync(dir, { withFileTypes: true }).flatMap((entry) => {
    const path = join(dir, entry.name);
    if (entry.isDirectory()) return builtPages(path);
    return entry.name.endsWith('.html') ? [path] : [];
  });
}

test('no course page has a table header cell that is blank or holds only maths', { skip: !existsSync(COURSES) && 'not built yet' }, () => {
  const offenders = [];
  for (const page of builtPages(COURSES)) {
    for (const [cell, content] of readFileSync(page, 'utf8').matchAll(/<th\b[^>]*>([\s\S]*?)<\/th>/g)) {
      const withoutMaths = content.replace(/<math\b[\s\S]*?<\/math>/g, '');
      const visibleText = withoutMaths.replace(/<[^>]*>/g, '').replace(/&nbsp;|\s/g, '');
      const hasScreenReaderCopy = /class="sr-only"/.test(content);
      if (!visibleText && !hasScreenReaderCopy) offenders.push(`${page.slice(COURSES.length)}: ${cell.slice(0, 80)}`);
    }
  }
  assert.deepEqual(offenders, []);
});
