// House style: on the A-level and Further Maths pages a fraction's parts are called the "numerator" and the
// "denominator", never "top" and "bottom" (owner's rule). This scans those pages for the fraction-sense phrases.
// Other uses of "top" and "bottom" (a matrix's top row, the top of a graph, the top limit) are fine and not matched.
import test from 'node:test';
import assert from 'node:assert/strict';
import { readdirSync, readFileSync } from 'node:fs';

const pageFolders = ['a-level', 'further-pure'].map((course) => new URL(`../src/pages/courses/${course}/`, import.meta.url));

const fractionSensePhrases = [
  /\b(top|bottom) of the fraction/i,
  /\btop and (the )?bottom\b/i,
  /\bthe (top|bottom) (is|becomes|gives|has)\b/i,
  /\btop-heavy\b/i,
  /\bcommon bottom\b/i,
];

// Pages with no fractions to name, where "the top is" and "top and bottom" mean a position in a figure (the upper
// curve, the limits on an integral sign, the top of a wheel) or a column vector's top and bottom numbers. The
// phrases are only checked on the other pages.
const pagesWhereTopAndBottomMeanPosition = new Set([
  'area-between-curves.html',
  'definite-integrals.html',
  'functions.html',
  'parametric.html',
  'trig-graphs.html',
  'vectors-2d.html',
  'vectors-3d.html',
]);

const pageFiles = pageFolders.flatMap((folder) =>
  readdirSync(folder)
    .filter((name) => name.endsWith('.html'))
    .map((name) => new URL(name, folder)),
);

test('there are enough A-level and Further pages for the scan to mean something', () => {
  assert.ok(pageFiles.length > 50, `only ${pageFiles.length} pages found`);
});

test('A-level and Further pages say numerator and denominator, not top and bottom, for a fraction', () => {
  const offences = [];
  for (const file of pageFiles) {
    if (pagesWhereTopAndBottomMeanPosition.has(file.pathname.split('/').pop() ?? '')) continue;
    const text = readFileSync(file, 'utf8');
    for (const phrase of fractionSensePhrases) {
      const found = new RegExp(phrase.source, `${phrase.flags}g`);
      for (const match of text.matchAll(found)) {
        const context = text.slice(Math.max(0, match.index - 40), match.index + 60).replace(/\s+/g, ' ');
        offences.push(`${file.pathname.split('/').slice(-2).join('/')}: "${match[0]}" in ...${context}...`);
      }
    }
  }
  assert.deepEqual(offences, [], `Use numerator and denominator:\n${offences.slice(0, 20).join('\n')}`);
});
