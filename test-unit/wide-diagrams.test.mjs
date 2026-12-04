import { test } from 'node:test';
import assert from 'node:assert/strict';
import { sizeWideDiagrams } from '../scripts/book-lib.mjs';

test('a wide book diagram gets a width 10% above its viewBox and the wide-svg class', () => {
  const out = sizeWideDiagrams('<svg viewBox="0 0 580 352" role="img" class="geo-svg">');
  assert.equal(out, '<svg width="638" viewBox="0 0 580 352" role="img" class="wide-svg geo-svg">');
});

test('narrow diagrams, ones with a width, and non-book svgs are left alone', () => {
  for (const tag of [
    '<svg viewBox="0 0 320 200" class="geo-svg">',
    '<svg width="500" viewBox="0 0 580 352" class="geo-svg">',
    '<svg viewBox="0 0 580 352" class="icon">',
  ]) assert.equal(sizeWideDiagrams(tag), tag);
});
