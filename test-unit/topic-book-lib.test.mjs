// The shared helpers for the topic books built on the Further Pure pattern (Further Pure, A-level Statistics):
// scripts/topic-book-lib.mjs. Every function names the book it is checking, so a build error says which book and
// which topics file to fix. Design: docs/alevel-statistics-engine-design.md, section 1.
import { test } from 'node:test';
import assert from 'node:assert/strict';
import {
  validateTopics, checkEveryPageHasATopic, checkEveryExtrasFileHasATopic, checkGlossaryHasAPage, parseTopicExtras, makeExternalResolver,
} from '../scripts/topic-book-lib.mjs';

const STATS = { label: 'stats', topicsPath: 'src/book/stats/topics.mjs' };
const vocabulary = { label: 'stats', strands: { 'st-data': {} }, parts: { 1: {}, 2: {} } };
const ok = { id: 't', strand: 'st-data', part: 1, flip: 'f', needs: [] };

test('validateTopics names the book in its errors, and a book with no board parts refuses boards', () => {
  assert.doesNotThrow(() => validateTopics([ok], vocabulary));
  assert.throws(() => validateTopics([{ ...ok, strand: 'nope' }], vocabulary), /^Error: stats topics: "t" has unknown strand "nope"/);
  assert.throws(() => validateTopics([{ ...ok, part: 3 }], vocabulary), /stats topics: "t" has part 3, which is not one of 1, 2/);
  assert.throws(() => validateTopics([{ ...ok, boards: ['aqa'] }], vocabulary), /stats topics: "t" has boards, but this book has no board parts/);
});

test('the page, extras and glossary checks name the book and its topics file', () => {
  assert.throws(() => checkEveryPageHasATopic(['nope'], ['a'], ['index'], STATS), /^Error: stats pages: "nope\.html" has no topic in src\/book\/stats\/topics\.mjs/);
  assert.throws(() => checkEveryExtrasFileHasATopic(['nope'], ['a'], STATS), /^Error: stats topics: "nope\.mjs" has no topic in src\/book\/stats\/topics\.mjs/);
  assert.throws(() => checkGlossaryHasAPage([{ id: 'x' }], false, STATS), /^Error: stats glossary: build the glossary page before the first term/);
  assert.throws(() => parseTopicExtras('t', { title: 'x' }, STATS), /^Error: stats topics\/t\.mjs: TOPIC_EXTRAS has unknown key "title"/);
});

test('makeExternalResolver looks a need up in the named book, links it only when live, and knows its prefixes', () => {
  const resolve = makeExternalResolver({
    al: { topics: [{ id: 'x', title: 'X' }], isLive: () => true, hrefBase: '../a-level/', label: 'A-level' },
    gcse: { topics: [{ id: 'y', title: 'Y' }], isLive: () => false, hrefBase: '../gcse/', label: 'GCSE' },
  });
  assert.deepEqual(resolve('al', 'x'), { title: 'X', bookLabel: 'A-level', href: '../a-level/x.html' });
  assert.deepEqual(resolve('gcse', 'y'), { title: 'Y', bookLabel: 'GCSE' });
  assert.equal(resolve('gcse', 'x'), undefined);
  assert.equal(resolve('zz', 'x'), undefined);
  assert.deepEqual(resolve.prefixes, ['al', 'gcse']);
});

test('parseTopicExtras passes a topic\'s page facts through (an object), and refuses anything else', () => {
  const facts = { examBoards: 'x' };
  assert.deepEqual(parseTopicExtras('t', { words: ['a'], facts }, STATS), { words: ['a'], facts });
  assert.throws(() => parseTopicExtras('t', { facts: 'x' }, STATS), /facts must be an object/);
  assert.throws(() => parseTopicExtras('t', { facts: [] }, STATS), /facts must be an object/);
});
