// The glossary auto-linker links the first use of a term in a question's text. Text already inside a link is
// left alone, so a link such as <a href="x.html">Definite integrals and area</a> is never nested in a second link.
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { buildAutoPatterns, linkTermsInText } from '../scripts/book-lib.mjs';

const glossary = [{ id: 'definite-integral', term: 'definite integral', def: 'An integral with limits.' }];
const patterns = buildAutoPatterns(glossary, new Set());

test('a term inside a link is not linked, and the next plain use is', () => {
  const html = 'See <a href="x.html">Definite integrals and area</a> and then a definite integral.';
  assert.equal(
    linkTermsInText(html, patterns),
    'See <a href="x.html">Definite integrals and area</a> and then a {term:definite-integral|definite integral}.');
});

test('a term outside any link is still linked', () => {
  assert.equal(linkTermsInText('Find a definite integral.', patterns), 'Find a {term:definite-integral|definite integral}.');
});
