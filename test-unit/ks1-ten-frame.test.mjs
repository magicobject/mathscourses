// The KS1 ten-frame tool's logic: what is on the frame, and the words said after every change.
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { frameWith, toggled, countOf, frameWords, placeLabel, PLACES } from '../public/js/ks1-ten-frame.mjs';

test('a frame is filled from the first place, and nonsense gives an empty frame', () => {
  assert.equal(frameWith(3).length, PLACES);
  assert.deepEqual(frameWith(3).slice(0, 4), [true, true, true, false]);
  assert.equal(countOf(frameWith(0)), 0);
  assert.equal(countOf(frameWith(10)), 10);
  assert.equal(countOf(frameWith(99)), 10);
  assert.equal(countOf(frameWith(-4)), 0);
  assert.equal(countOf(frameWith(Number.NaN)), 0);
});

test('tapping a place puts a counter on or takes it off, and a bad place changes nothing', () => {
  const one = toggled(frameWith(0), 4);
  assert.equal(countOf(one), 1);
  assert.equal(one[4], true);
  assert.equal(countOf(toggled(one, 4)), 0);
  assert.equal(toggled(one, 10), one);
  assert.equal(toggled(one, -1), one);
  assert.equal(frameWith(2)[0], true, 'the original is not changed');
});

test('the words name both counts, with the right singular and plural', () => {
  assert.equal(frameWords(frameWith(0)), 'No counters. 10 empty places.');
  assert.equal(frameWords(frameWith(1)), '1 counter. 9 empty places.');
  assert.equal(frameWords(frameWith(6)), '6 counters. 4 empty places.');
  assert.equal(frameWords(frameWith(9)), '9 counters. 1 empty place.');
  assert.equal(frameWords(frameWith(10)), '10 counters. No empty places. The frame is full.');
});

test('a place label says which place and whether it holds a counter', () => {
  assert.equal(placeLabel(0, false), 'Place 1 of 10: empty');
  assert.equal(placeLabel(9, true), 'Place 10 of 10: has a counter');
});

test('the words the child hears are short and plain', () => {
  for (const count of [0, 1, 6, 9, 10]) {
    for (const sentence of frameWords(frameWith(count)).split('. ')) assert.ok(sentence.split(' ').length <= 8, sentence);
  }
});
