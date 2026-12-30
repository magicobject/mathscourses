// The A-level Statistics book's engine (docs/alevel-statistics-engine-design.md, stage E1): the topic list, its
// cross-book prerequisites in the GCSE and A-level Pure books, and the "gcse:" prefix in the topic graph.
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { existsSync, readdirSync } from 'node:fs';
import { join, dirname } from 'node:path';
import { fileURLToPath } from 'node:url';
import { STRANDS, PARTS, TOPICS } from '../src/book/stats/topics.mjs';
import { GLOSSARY } from '../src/book/stats/glossary.mjs';
import { STATS_PAGES } from '../src/book/stats/pages.mjs';
import { TOPICS as GCSE_TOPICS } from '../src/book/topics.mjs';
import { TOPICS as ALEVEL_TOPICS } from '../src/book/alevel/topics.mjs';
import { buildGraph, renderPrereqs, renderPyramid } from '../scripts/book-lib.mjs';
import { validateTopics, checkEveryPageHasATopic, makeExternalResolver } from '../scripts/topic-book-lib.mjs';
import { STATS_EXTERNAL_BOOKS } from '../src/book/stats/external-books.mjs';

const root = join(dirname(fileURLToPath(import.meta.url)), '..');
const STATS = { label: 'stats', topicsPath: 'src/book/stats/topics.mjs' };
const resolveExternal = makeExternalResolver(STATS_EXTERNAL_BOOKS);
const asPlanned = (topic) => ({ ...topic, status: 'planned', strandName: STRANDS[topic.strand].short });
const withDefaults = (t) => ({ title: t.id, strand: 'st-data', part: 1, flip: 'f', needs: [], status: 'planned', strandName: 'Data', ...t });

// ---------- the real topic list ----------

test('the Statistics topic list is the 16 core topics of the syllabus, 9 in Part 1 (AS) and 7 in Part 2', () => {
  assert.deepEqual(TOPICS.map((t) => t.id), [
    'sampling', 'single-variable', 'measures', 'outliers-cleaning', 'bivariate',
    'probability-laws', 'conditional', 'probability-modelling',
    'discrete-distributions', 'binomial', 'normal', 'normal-binomial', 'choosing-model',
    'hypothesis-binomial', 'hypothesis-correlation', 'hypothesis-normal',
  ]);
  assert.deepEqual(TOPICS.filter((t) => t.part === 1).map((t) => t.id), [
    'sampling', 'single-variable', 'measures', 'outliers-cleaning', 'bivariate', 'probability-laws', 'discrete-distributions', 'binomial', 'hypothesis-binomial',
  ]);
  assert.equal(TOPICS.filter((t) => t.part === 2).length, 7);
  assert.deepEqual(Object.keys(PARTS), ['1', '2']);
  assert.deepEqual(Object.keys(STRANDS), ['st-data', 'st-probability', 'st-distributions', 'st-testing']);
});

test('the real topics pass every check, have no status field and no "stats-" prefix', () => {
  validateTopics(TOPICS, { label: 'stats', strands: STRANDS, parts: PARTS });
  assert.ok(TOPICS.every((t) => !('status' in t)));
  assert.ok(TOPICS.every((t) => !t.id.startsWith('stats-')));
  assert.ok(TOPICS.every((t) => t.flip && t.title && !/\bjust\b/i.test(t.flip)));
});

test('the cross-book needs are exactly the ones the design names, and every one resolves', () => {
  const graph = buildGraph(TOPICS.map(asPlanned), { resolveExternal });
  const refs = [...new Set([...graph.values()].flatMap((t) => t.externalNeeds.map((e) => e.ref)))].sort();
  assert.deepEqual(refs, [
    'al:binomial-positive', 'al:curve-sketching', 'al:exponentials-logs', 'al:straight-lines',
    'gcse:averages', 'gcse:conditional-probability', 'gcse:histograms-cumulative-frequency', 'gcse:probability-basics',
    'gcse:quadratic-equations', 'gcse:solving-equations', // measures; probability-laws and discrete-distributions (12 Dec 2026)
  ]);
  assert.equal(graph.get('sampling').layer, 0);
  assert.equal(graph.get('probability-laws').layer, 0);
  assert.ok(graph.get('hypothesis-normal').layer > graph.get('normal').layer);
});

test('no topic id equals a GCSE topic id that the book needs (ids are permanent once released)', () => {
  const neededGcseIds = TOPICS.flatMap((t) => t.needs).filter((n) => n.startsWith('gcse:')).map((n) => n.slice(5));
  for (const topic of TOPICS) assert.ok(!neededGcseIds.includes(topic.id), topic.id);
});

test('every page file in the book folder belongs to a topic or to a hub page, and the glossary has its own page', () => {
  const folder = join(root, 'src/pages/courses/a-level-statistics');
  const pageIds = existsSync(folder) ? readdirSync(folder).filter((f) => f.endsWith('.html')).map((f) => f.replace(/\.html$/, '')) : [];
  const hubIds = STATS_PAGES.map((p) => p.slug.replace('courses/a-level-statistics/', ''));
  assert.ok(hubIds.includes('index'));
  assert.doesNotThrow(() => checkEveryPageHasATopic(pageIds, TOPICS.map((t) => t.id), hubIds, STATS));
  assert.ok(hubIds.includes('glossary'));
  assert.ok(GLOSSARY.length >= 100, `only ${GLOSSARY.length} glossary terms`);
});

// ---------- the "gcse:" prefix ----------

test('a "gcse:" need resolves to the GCSE book and links its live page', () => {
  const graph = buildGraph([withDefaults({ id: 'a', needs: ['gcse:averages', 'al:straight-lines'] })], { resolveExternal });
  const [gcse, alevel] = graph.get('a').externalNeeds;
  assert.deepEqual(gcse, { ref: 'gcse:averages', title: GCSE_TOPICS.find((t) => t.id === 'averages').title, bookLabel: 'GCSE', href: '../gcse/averages.html' });
  assert.equal(alevel.bookLabel, 'A-level');
  assert.equal(alevel.href, '../a-level/straight-lines.html');
  assert.equal(graph.get('a').layer, 0);
  assert.match(renderPrereqs('a', graph), /<a href="\.\.\/gcse\/averages\.html">[^<]+<\/a> <span class="chip chip-other-book">GCSE<\/span>/);
  assert.match(renderPyramid(graph), /builds on GCSE Averages and spread/);
});

test('a planned page in another book is named, not linked', () => {
  const resolve = makeExternalResolver({ gcse: { topics: [{ id: 'later', title: 'Later' }], isLive: () => false, hrefBase: '../gcse/', label: 'GCSE' } });
  const graph = buildGraph([withDefaults({ id: 'a', needs: ['gcse:later'] })], { resolveExternal: resolve });
  assert.match(renderPrereqs('a', graph), /<li class="planned">Later <span class="soon">coming soon<\/span> <span class="chip chip-other-book">GCSE<\/span>/);
});

test('an unknown "gcse:" id throws, and an unknown prefix throws naming the known prefixes', () => {
  assert.throws(() => buildGraph([withDefaults({ id: 'a', needs: ['gcse:no-such-topic'] })], { resolveExternal }), /unknown topic "gcse:no-such-topic"/);
  assert.throws(() => buildGraph([withDefaults({ id: 'a', needs: ['further:conics'] })], { resolveExternal }), /needs "further:conics" in an unknown book "further" \(known: al, gcse\)/);
  for (const bad of ['gcse:', 'gcse:Averages', 'GCSE:averages', 'gcse:a:b', ':averages', 'gcse:aver ages', 'gcse1:averages']) {
    assert.throws(() => buildGraph([withDefaults({ id: 'a', needs: [bad] })], { resolveExternal }), /malformed cross-book need/, bad);
  }
});

test('the resolver only links a GCSE or A-level page that is live in that book', () => {
  for (const [prefix, topics] of [['gcse', GCSE_TOPICS], ['al', ALEVEL_TOPICS]]) {
    for (const topic of topics) {
      const found = resolveExternal(prefix, topic.id);
      assert.equal('href' in found, topic.status === 'live', `${prefix}:${topic.id}`);
    }
  }
});
