import test from 'node:test';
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
