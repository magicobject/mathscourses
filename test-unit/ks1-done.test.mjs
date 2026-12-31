// Which KS1 missions are finished, kept on the device (public/js/ks1-done.mjs).
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { DONE_KEY, readDone, markDone, nextToDo } from '../public/js/ks1-done.mjs';

const storageOf = (start) => { const kept = new Map(start); return { getItem: (key) => kept.get(key) ?? null, setItem: (key, value) => kept.set(key, value) }; };

test('a finished mission is remembered once', () => {
  const storage = storageOf();
  markDone(storage, 'y1-bonds-10');
  markDone(storage, 'y1-bonds-10');
  assert.deepEqual([...readDone(storage)], ['y1-bonds-10']);
});

test('only mission ids are kept or read', () => {
  const storage = storageOf([[DONE_KEY, JSON.stringify(['y1-bonds-5', '<b>x</b>', 7, null])]]);
  markDone(storage, 'preview');
  assert.deepEqual([...readDone(storage)], ['y1-bonds-5']);
});

test('damaged or blocked storage reads as nothing finished', () => {
  assert.equal(readDone(storageOf([[DONE_KEY, '{not json']])).size, 0);
  assert.equal(readDone({ getItem: () => { throw new Error('blocked'); } }).size, 0);
});

test('the next lesson is the first one not finished, in the order listed', () => {
  assert.equal(nextToDo(['a', 'b', 'c'], new Set(['a'])), 'b');
  assert.equal(nextToDo(['a'], new Set(['a'])), null);
});

test('the stars earned in a mission are kept, and anything else stored is ignored', async () => {
  const { keepStars, readStars, STARS_KEY } = await import('../public/js/ks1-done.mjs');
  const storage = storageOf();
  keepStars(storage, 'y1-bonds-10', [0, 2]);
  assert.deepEqual([...readStars(storage, 'y1-bonds-10')], [0, 2]);
  assert.equal(readStars(storageOf([[STARS_KEY, '["x"]']]), 'y1-bonds-10').size, 0);
  assert.equal(readStars(storageOf([[STARS_KEY, '{"y1-bonds-10":[1,"2",-1,99]}']]), 'y1-bonds-10').size, 1);
});
