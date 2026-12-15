// House style: on the A-level and Further Maths pages a fraction's parts are called the "numerator" and the
// "denominator", never "top" and "bottom" (owner's rule). This scans those pages for the fraction-sense phrases.
// Other uses of "top" and "bottom" (a matrix's top row, the top of a graph, the top limit) are fine and not matched.
import test from 'node:test';
import assert from 'node:assert/strict';
import { readdirSync, readFileSync } from 'node:fs';

const pageFolders = ['a-level', 'further-pure', 'a-level-statistics', 'a-level-mechanics', 'further-statistics', 'further-mechanics'].map((course) => new URL(`../src/pages/courses/${course}/`, import.meta.url));

// Pages where "the top is", "top and bottom", "tops" and "bottoms" mean a position and not a fraction's part: the
// upper curve and the limits on an integral sign (area between curves, definite integrals), the top of a wheel
// (parametric), a graph's top and bottom (functions, trig graphs), a column vector's top and bottom entries
// (vectors 2D and 3D), and the straight tops of the trapezium rule's strips.
const pagesWhereTopAndBottomMeanPosition = new Set([
  'area-between-curves.html',
  'definite-integrals.html',
  'functions.html',
  'parametric.html',
  'trig-graphs.html',
  'trapezium-rule.html',
  'vectors-2d.html',
  'vectors-3d.html',
]);

/** Each phrase is checked on every page, except those named in `exemptPages`. */
const fractionSensePhrases = [
  { phrase: /\b(top|bottom) of the fraction/i, exemptPages: new Set() },
  { phrase: /\btop-heavy\b/i, exemptPages: new Set() },
  { phrase: /\bcommon bottom\b/i, exemptPages: new Set() },
  { phrase: /\btop and (the )?bottom\b/i, exemptPages: pagesWhereTopAndBottomMeanPosition },
  { phrase: /\bthe (top|bottom) (is|becomes|gives|has)\b/i, exemptPages: pagesWhereTopAndBottomMeanPosition },
  { phrase: /\b(tops|bottoms)\b/i, exemptPages: pagesWhereTopAndBottomMeanPosition },
  // "on top" of a fraction; not "on top of" something, "on top and underneath" (a column), "on top," or "on top." (a position)
  { phrase: /\bon top\b(?! of\b| and\b|[,.])/i, exemptPages: pagesWhereTopAndBottomMeanPosition },
];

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
    const pageName = file.pathname.split('/').pop() ?? '';
    const text = readFileSync(file, 'utf8');
    for (const { phrase, exemptPages } of fractionSensePhrases) {
      if (exemptPages.has(pageName)) continue;
      const found = new RegExp(phrase.source, `${phrase.flags}g`);
      for (const match of text.matchAll(found)) {
        const context = text.slice(Math.max(0, match.index - 40), match.index + 60).replace(/\s+/g, ' ');
        offences.push(`${file.pathname.split('/').slice(-2).join('/')}: "${match[0]}" in ...${context}...`);
      }
    }
  }
  assert.deepEqual(offences, [], `Use numerator and denominator:\n${offences.slice(0, 20).join('\n')}`);
});
