// Notation and wording sweep (owner corrections, 20 Dec 2026): every course writes a fraction's parts as numerator and
// denominator, never "top" and "bottom", and never writes a plain letter "x" for a times sign (use ×, or write the
// factors side by side where the course is old enough: fx, 3(x + 1)). The rule and the age limits are in
// docs/course-lessons.md section 3.
//
// This reads the BUILT pages, so it sees every generated page and glossary entry. Known faults are pinned in
// KNOWN_FRACTION_TOP_BOTTOM below by page and count. The list only shrinks: a new fault fails, and fixing a page
// fails until its entry is removed. Never add a page to make a build pass: fix the page.
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { existsSync, readdirSync, readFileSync, statSync } from 'node:fs';
import { join, relative, sep } from 'node:path';
import { fileURLToPath } from 'node:url';

const ROOT = fileURLToPath(new URL('..', import.meta.url));
const COURSES = join(ROOT, 'public', 'courses');
const needsBuild = !existsSync(join(COURSES, 'index.html')) && 'run npm run build first';

/** A fraction's part called top or bottom: the word must sit near fraction, numerator or denominator (a "top bar" of a bar model does not count). */
export const FRACTION_TOP_BOTTOM = /(?:fraction|numerator|denominator)[^.|]{0,40}\b(?:top|bottom)\b|\b(?:top|bottom)\b[^.|]{0,25}(?:fraction|numerator|denominator)/gi;
/** A plain letter x between two numbers, or between a bracket and a number: 6 x 7.5, 4/9 x 3/8; or the statistics column "f x x". */
export const LETTER_X_AS_TIMES = /(?<=\d|(?<!\(\w)\)) x (?=[\d(])|\bf x x\b/g;

function htmlFilesUnder(folder) {
  return readdirSync(folder).flatMap((name) => {
    const path = join(folder, name);
    return statSync(path).isDirectory() ? htmlFilesUnder(path) : name.endsWith('.html') ? [path] : [];
  });
}

/** What a visitor reads (and the hint and explanation attributes), as one string, with markup and code removed. */
export function readableTextOf(html) {
  return html
    .replace(/<script[\s\S]*?<\/script>|<style[\s\S]*?<\/style>|<svg[\s\S]*?<\/svg>|<!--[\s\S]*?-->/g, ' ')
    .replace(/<\/?(?:span|i|em|b|sub|sup|var)[^>]*>/g, '')
    .replace(/<[^>]*\b(?:data-why|data-hint|aria-label|title|alt)="([^"]*)"[^>]*>/g, ' $1 ')
    .replace(/<[^>]+>/g, ' | ')
    .replace(/\s+/g, ' ');
}

export function countsByPage(pattern) {
  const counts = {};
  for (const path of htmlFilesUnder(COURSES)) {
    const found = [...readableTextOf(readFileSync(path, 'utf8')).matchAll(pattern)].length;
    if (found > 0) counts[relative(COURSES, path).split(sep).join('/')] = found;
  }
  return counts;
}

/** Pages that still call a fraction's parts top and bottom, with how many times. Shrink this list, never grow it. */
export const KNOWN_FRACTION_TOP_BOTTOM = {
  'a-level/graph-transformations.html': 1,
  'further-mechanics/suspended-bodies.html': 1,
  'ks2/glossary.html': 6,
  'ks2/key/y3.html': 8,
  'ks2/y3-fractions-add-sub.html': 2,
  'ks2/y3-fractions-amounts.html': 4,
  'ks2/y3-fractions-compare.html': 9,
  'ks2/y3-fractions-equivalent.html': 2,
  'ks2/y3-fractions-shapes.html': 4,
  'ks2/y3-tenths.html': 3,
  'ks2/y4-equivalent.html': 2,
  'ks2/y4-fractions-add-sub.html': 2,
  'ks2/y4-fractions-problems.html': 4,
  'ks2/y5-fractions-add-sub.html': 3,
  'ks2/y5-fractions-compare.html': 2,
  'ks2/y5-fractions-mult.html': 3,
  'ks2/y5-mixed-improper.html': 3,
  'ks2/y6-fdp.html': 2,
  'ks2/y6-fractions-add-sub.html': 4,
  'ks2/y6-fractions-mult-div.html': 3,
  'ks2/y6-fractions-simplify.html': 3,
  'ks2/y6-long-div.html': 2,
  'ks2/y6-ready-secondary.html': 2,
  'ks2/y6-sats-arithmetic.html': 2,
  'ks3/glossary.html': 3,
  'ks3/key/y8.html': 1,
  // the pop-up definitions of numerator and denominator ("the top number of a fraction"), as on the glossary page
  'ks3/y7-fractions-calc.html': 3,
  'ks3/y7-fractions-equiv.html': 3,
  'ks3/y7-place-value-decimals.html': 2,
  'ks3/y7-ready.html': 2,
  'ks3/y8-formulae-subject.html': 1,
  'ks3/y8-fractions-negative.html': 1,
  'ks3/y8-gradient-intercept.html': 1,
  'ks3/y8-powers-indices.html': 1,
  'ks3/y8-straight-line-graphs.html': 4,
  'ks3/y9-complex-equations.html': 1,
  'ks3/y9-trig-sides.html': 1,

};

/** Pages that still write a plain x for a times sign. Their sentences are narrated, so each fix waits for a re-recording. */
export const KNOWN_LETTER_X_AS_TIMES = {
  'ks2/glossary.html': 20,
};

test('the patterns catch what they should and nothing else', () => {
  assert.equal([...'the top number of a fraction'.matchAll(FRACTION_TOP_BOTTOM)].length, 1);
  assert.equal([...'multiply top and bottom of the fraction'.matchAll(FRACTION_TOP_BOTTOM)].length, 1);
  assert.equal([...'the numerator is 3 and the denominator is 4'.matchAll(FRACTION_TOP_BOTTOM)].length, 0);
  assert.equal([...'the top and bottom of the bar chart'.matchAll(FRACTION_TOP_BOTTOM)].length, 0);
  assert.equal([...'6 x 7.5 = 45'.matchAll(LETTER_X_AS_TIMES)].length, 1);
  assert.equal([...'add a column f x x'.matchAll(LETTER_X_AS_TIMES)].length, 1);
  assert.equal([...'when x = 4 and 2x + 1'.matchAll(LETTER_X_AS_TIMES)].length, 0);
});

test('no course page writes a plain letter x for a times sign (known pages pinned)', { skip: needsBuild }, () => {
  assert.deepEqual(countsByPage(LETTER_X_AS_TIMES), KNOWN_LETTER_X_AS_TIMES, 'write × between numbers, or fx side by side');
});

test('fractions say numerator and denominator, not top and bottom (known pages pinned)', { skip: needsBuild }, () => {
  assert.deepEqual(countsByPage(FRACTION_TOP_BOTTOM), KNOWN_FRACTION_TOP_BOTTOM, 'a new "top"/"bottom" of a fraction, or a fixed page still listed in KNOWN_FRACTION_TOP_BOTTOM');
});
