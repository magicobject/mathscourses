import { test } from 'node:test';
import assert from 'node:assert/strict';
import { cleanNotesStore, readNotesStore, saveTopic, clearNotesStore, notesKey, NOTE_MAX_CHARACTERS, POINTS_MAX } from '../public/js/book-explain.mjs';

const fakeStorage = (initial = {}) => {
  const data = new Map(Object.entries(initial));
  return { getItem: (k) => (data.has(k) ? data.get(k) : null), setItem: (k, v) => { data.set(k, String(v)); }, removeItem: (k) => { data.delete(k); }, data };
};

test('the key is per book', () => {
  assert.equal(notesKey('gcse'), 'mc-gcse-notes-v1');
});

test('cleaning keeps well-formed topics and drops everything else', () => {
  const clean = cleanNotesStore({
    notes: { fractions: 'x'.repeat(NOTE_MAX_CHARACTERS + 50), 'BAD ID': 'x', ratio: 5, empty: '' },
    ticks: { fractions: [1, 0, 7, 'x', 1, 1, 1, 1, 1, 1], '': [1] },
  });
  assert.deepEqual(Object.keys(clean.notes), ['fractions']);
  assert.equal(clean.notes.fractions.length, NOTE_MAX_CHARACTERS);
  assert.deepEqual(clean.ticks.fractions, [1, 0, 0, 0, 1, 1, 1, 1].slice(0, POINTS_MAX));
  assert.deepEqual(Object.keys(clean.ticks), ['fractions']);
});

test('junk in storage gives an empty store', () => {
  for (const raw of [null, 5, 'x', [], { notes: [], ticks: 'x' }]) assert.deepEqual(cleanNotesStore(raw), { notes: {}, ticks: {} });
  assert.deepEqual(readNotesStore(fakeStorage({ [notesKey('gcse')]: '{not json' }), 'gcse'), { notes: {}, ticks: {} });
});

test('saving one topic re-reads the store and leaves other topics alone', () => {
  const storage = fakeStorage();
  assert.equal(saveTopic(storage, 'gcse', 'ratio', { note: 'one' }), true);
  // Another tab adds a topic after this tab loaded; this save must not erase it.
  storage.setItem(notesKey('gcse'), JSON.stringify({ notes: { ratio: 'one', fractions: 'two' }, ticks: {} }));
  assert.equal(saveTopic(storage, 'gcse', 'ratio', { ticks: [1, 0] }), true);
  const store = readNotesStore(storage, 'gcse');
  assert.equal(store.notes.fractions, 'two');
  assert.deepEqual(store.ticks.ratio, [1, 0]);
});

test('an empty note and no ticks remove the topic, and an empty store removes the key', () => {
  const storage = fakeStorage();
  saveTopic(storage, 'gcse', 'ratio', { note: 'one', ticks: [1] });
  saveTopic(storage, 'gcse', 'ratio', { note: '', ticks: [0, 0] });
  assert.equal(storage.getItem(notesKey('gcse')), null);
});

test('a bad topic id is refused, and a failing storage reports false', () => {
  assert.equal(saveTopic(fakeStorage(), 'gcse', 'Bad Id', { note: 'x' }), false);
  const broken = { getItem: () => null, setItem: () => { throw new Error('full'); }, removeItem: () => {} };
  assert.equal(saveTopic(broken, 'gcse', 'ratio', { note: 'x' }), false);
});

test('clearing removes the key', () => {
  const storage = fakeStorage();
  saveTopic(storage, 'gcse', 'ratio', { note: 'x' });
  assert.equal(clearNotesStore(storage, 'gcse'), true);
  assert.equal(storage.getItem(notesKey('gcse')), null);
});
