import test from 'node:test';
import assert from 'node:assert/strict';
import { mkdtempSync, mkdirSync, writeFileSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { loadTermFigures, addTermFigureBlock } from '../scripts/term-figures-lib.mjs';

const glossaryById = new Map([['angle', { id: 'angle' }]]);
const good = '<svg viewBox="0 0 320 200" role="img" aria-label="An angle"></svg>';
function bookWith(source) {
  const root = mkdtempSync(join(tmpdir(), 'tf-'));
  mkdirSync(join(root, 'book'));
  if (source) writeFileSync(join(root, 'book', 'term-figures.mjs'), source);
  return root;
}

test('a book with no term-figures file has no pictures', async () => {
  assert.deepEqual(await loadTermFigures(bookWith(null), 'book', glossaryById, 't'), {});
});
test('a picture for a glossary term loads', async () => {
  const root = bookWith(`export const TERM_FIGURES = { angle: '${good}' };`);
  assert.deepEqual(Object.keys(await loadTermFigures(root, 'book', glossaryById, 't')), ['angle']);
});
test('a picture for an unknown term fails the build', async () => {
  const root = bookWith(`export const TERM_FIGURES = { nope: '${good}' };`);
  await assert.rejects(loadTermFigures(root, 'book', glossaryById, 't'), /not a glossary term/);
});
test('a picture with no role or label fails the build', async () => {
  const root = bookWith('export const TERM_FIGURES = { angle: \'<svg viewBox="0 0 1 1"></svg>\' };');
  await assert.rejects(loadTermFigures(root, 'book', glossaryById, 't'), /aria-label/);
});
test('the pop-up block holds only the pictures for terms on the page', () => {
  const html = addTermFigureBlock('<a data-term="angle">x</a><a data-term="other">y</a>', { angle: good, unused: good });
  assert.match(html, /data-term-figure="angle"/);
  assert.doesNotMatch(html, /unused|data-term-figure="other"/);
  assert.equal(addTermFigureBlock('<p>none</p>', { angle: good }), '<p>none</p>');
});
