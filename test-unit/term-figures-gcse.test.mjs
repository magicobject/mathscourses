import test from 'node:test';
import { readFileSync } from 'node:fs';
import assert from 'node:assert/strict';
import { TERM_FIGURES } from '../src/book/term-figures.mjs';
import { COL, FILL } from '../src/book/term-figures/lib.mjs';
import { GLOSSARY } from '../src/book/glossary.mjs';

const large = Object.entries(TERM_FIGURES).filter(([, svg]) => svg.includes('term-big'));

test('there are at least 190 large GCSE glossary pictures', () => {
  assert.ok(large.length >= 190, `only ${large.length}`);
});

test('every large picture is a labelled image on the 320 by 200 canvas, for a real term', () => {
  const ids = new Set(GLOSSARY.map((g) => g.id));
  for (const [id, svg] of large) {
    assert.ok(ids.has(id), `${id} is not a glossary term`);
    assert.match(svg, /^<svg viewBox="0 0 320 200" class="geo-svg term-svg term-big" role="img" aria-label="[^"]{20,}">/, id);
    assert.doesNotMatch(svg, /NaN|undefined|Infinity/, id);
  }
});

test('the picture source is plain ASCII', async () => {
  const { readdirSync, readFileSync } = await import('node:fs');
  for (const f of readdirSync(new URL('../src/book/term-figures/', import.meta.url))) {
    assert.doesNotMatch(readFileSync(new URL(`../src/book/term-figures/${f}`, import.meta.url), 'utf8'), /[^\x00-\x7f]/, f);
  }
});

const luminance = (hex) => {
  const c = [1, 3, 5].map((i) => parseInt(hex.slice(i, i + 2), 16) / 255).map((v) => (v <= 0.03928 ? v / 12.92 : ((v + 0.055) / 1.055) ** 2.4));
  return 0.2126 * c[0] + 0.7152 * c[1] + 0.0722 * c[2];
};
const contrast = (a, b) => { const [x, y] = [luminance(a), luminance(b)].sort((m, n) => n - m); return (x + 0.05) / (y + 0.05); };

test('every text colour is at least 4.5:1 on white and on every fill', () => {
  for (const text of Object.values(COL)) {
    for (const bg of Object.values(FILL)) assert.ok(contrast(text, bg) >= 4.5, `${text} on ${bg} is ${contrast(text, bg).toFixed(2)}`);
  }
});

/** Every <text> as { x, y, size, anchor, content }. */
const textsOf = (svg) => [...svg.matchAll(/<text [^>]*x="([-\d.]+)" y="([-\d.]+)" text-anchor="(\w+)" style="font-size:([\d.]+)px[^>]*>([^<]*)<\/text>/g)]
  .map(([, x, y, anchor, size, content]) => ({ x: +x, y: +y, anchor, size: +size, content }));

test('every label sits inside the 320 by 200 canvas, widths estimated, with 3 units of tolerance', () => {
  const problems = [];
  for (const [id, svg] of Object.entries(TERM_FIGURES)) {
    for (const { x, y, anchor, size, content } of textsOf(svg)) {
      if (content === '') { problems.push(`${id}: empty text`); continue; }
      const plain = content.replace(/&[a-z0-9#]+;/g, 'x');
      const width = plain.length * size * 0.5;
      const left = anchor === 'start' ? x : anchor === 'end' ? x - width : x - width / 2;
      const right = left + width;
      if (left < -3 || right > 323 || y - size < -3 || y > 203) problems.push(`${id}: "${plain}" at ${x},${y}`);
    }
  }
  assert.deepEqual(problems, []);
});

test('the numbers in a figure are not the numbers of a question on the GCSE pages', () => {
  const questionsOn = (name) => [...readFileSync(new URL(`../src/pages/courses/gcse/${name}.html`, import.meta.url), 'utf8').matchAll(/class="qtext"[^>]*>([^<]*)</g)].map((m) => m[1]).join(' | ');
  const labelsOf = (id) => textsOf(TERM_FIGURES[id]).map((t) => t.content).join(' ');
  // The questions these pictures must not give away (guarded so the test notices if a question changes).
  assert.match(questionsOn('fractions'), /\b12 and 18\b/);
  assert.match(questionsOn('pythagoras'), /\b5\b[^|]*\b12\b[^|]*\b13\b|hypotenuse|diagonal/);
  assert.match(questionsOn('iteration'), /cube root of 27/);
  assert.ok(!/\b12 and 18\b/.test(labelsOf('hcf')) && !/\b18\b/.test(labelsOf('hcf')), 'hcf shows 18');
  assert.ok(!/\b13\b/.test(labelsOf('pythagorean-triple')), 'pythagorean-triple shows 13');
  assert.ok(!/\b27\b/.test(labelsOf('cube-root')), 'cube-root shows 27');
  assert.ok(!/\b7\b[^]*\b11\b[^]*\b15\b/.test(labelsOf('position-to-term-rule')), 'position-to-term-rule shows 7, 11, 15');
});
