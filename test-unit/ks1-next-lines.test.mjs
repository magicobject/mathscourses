import test from 'node:test';
import assert from 'node:assert/strict';
import { markNextLines } from '../src/book/ks1/ending.mjs';

test('a line that names the Next button is hidden until the stage shows it, and the rest of it stays', () => {
  assert.equal(markNextLines('<p class="say">Press Next to go on.</p>'), '<p class="say" data-next-words hidden>Press Next to go on.</p>');
  assert.equal(markNextLines('<p class="say">Play as long as you like. Then press Next.</p>'),
    '<p class="say">Play as long as you like.</p>\n  <p class="say" data-next-words hidden>Then press Next.</p>');
});

test('a line about the next number is left alone', () => {
  const line = '<p class="say">Next comes 5. Then 7.</p>';
  assert.equal(markNextLines(line), line);
});
