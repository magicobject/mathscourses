// The Further Pure book's engine (docs/further-pure-engine-design.md, build step E1): the topic graph, cross-book
// prerequisites, the Part 3 board tags, the hub lists and the closed answer-mode and question-type sets.
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { existsSync, readdirSync } from 'node:fs';
import { join, dirname } from 'node:path';
import { fileURLToPath } from 'node:url';
import { STRANDS, PARTS, BOARDS, TOPICS } from '../src/book/further/topics.mjs';
import { TOPICS as ALEVEL_TOPICS } from '../src/book/alevel/topics.mjs';
import { buildGraph, MANIP_MODES, renderPrereqs, renderPyramid, renderUnlocks, checkClosedAttributes, ANSWER_MODES, QUESTION_TYPES } from '../scripts/book-lib.mjs';
import {
  validateTopics, checkEveryPageHasATopic, checkEveryExtrasFileHasATopic, checkGlossaryHasAPage, parseTopicExtras, makeExternalResolver, renderPartList,
} from '../scripts/topic-book-lib.mjs';
import { feedbackCourseFor } from '../scripts/feedback-pages.mjs';

const root = join(dirname(fileURLToPath(import.meta.url)), '..');
const FURTHER = { label: 'further', topicsPath: 'src/book/further/topics.mjs' };
const vocabulary = { label: 'further', strands: STRANDS, parts: PARTS, boards: BOARDS, boardParts: [3] };
const alevelBook = (topics, isLive) => ({ al: { topics, isLive, hrefBase: '../a-level/', label: 'A-level' } });
const resolveExternal = makeExternalResolver(alevelBook(ALEVEL_TOPICS, (id) => ALEVEL_TOPICS.find((t) => t.id === id)?.status === 'live'));
const withDefaults = (t) => ({ title: t.id, strand: 'fp-proof', part: 1, flip: 'f', needs: [], status: 'planned', strandName: 'Proof', ...t });

// ---------- the real topic list ----------

test('the Further Pure topic list is the 62 topics of the syllabus: 15 + 24 + 23', () => {
  assert.equal(TOPICS.length, 62);
  for (const [part, count] of [[1, 15], [2, 24], [3, 23]]) {
    assert.equal(TOPICS.filter((t) => t.part === part).length, count, `part ${part}`);
  }
});

test('the real topics pass every check, and every "al:" prerequisite is a real A-level topic', () => {
  validateTopics(TOPICS, vocabulary);
  const graph = buildGraph(TOPICS.map(withDefaultsFromReal), { resolveExternal });
  assert.equal(graph.size, 62);
  const externalRefs = [...graph.values()].flatMap((t) => t.externalNeeds.map((e) => e.ref));
  assert.ok(externalRefs.length > 40, 'the topics lean on A-level topics');
  assert.ok(externalRefs.every((ref) => ref.startsWith('al:')));
});

function withDefaultsFromReal(topic) {
  return { ...topic, status: 'planned', strandName: STRANDS[topic.strand].short };
}

test('the real topics have no status field: a topic is live when its page exists', () => {
  assert.ok(TOPICS.every((t) => !('status' in t)));
});

test('every page file in the book folder belongs to a topic or to the hub', () => {
  const folder = join(root, 'src/pages/courses/further-pure');
  const pageIds = existsSync(folder) ? readdirSync(folder).filter((f) => f.endsWith('.html')).map((f) => f.replace(/\.html$/, '')) : [];
  assert.doesNotThrow(() => checkEveryPageHasATopic(pageIds, TOPICS.map((t) => t.id), ['index', 'glossary'], FURTHER));
});

test('every Part 3 topic names its boards, and every board is used by some topic', () => {
  const used = new Set(TOPICS.filter((t) => t.part === 3).flatMap((t) => t.boards));
  assert.deepEqual([...used].sort(), Object.keys(BOARDS).sort());
});

test('a topic that needs only A-level topics is at the base of the pyramid; layers follow the book\'s own topics', () => {
  const graph = buildGraph(TOPICS.map(withDefaultsFromReal), { resolveExternal });
  assert.equal(graph.get('complex-arithmetic').layer, 0);
  assert.equal(graph.get('complex-equations').layer, 1);
  assert.ok(graph.get('de-moivre').layer > graph.get('complex-exponential-form').layer);
});

// ---------- cross-book prerequisites ----------

test('an "al:" prerequisite is resolved, kept apart from needs, and left out of layers and unlocks', () => {
  const graph = buildGraph([withDefaults({ id: 'a', needs: ['al:quadratics'] }), withDefaults({ id: 'b', needs: ['a'] })], { resolveExternal });
  assert.deepEqual(graph.get('a').needs, []);
  assert.equal(graph.get('a').externalNeeds[0].ref, 'al:quadratics');
  assert.equal(graph.get('a').externalNeeds[0].title, ALEVEL_TOPICS.find((t) => t.id === 'quadratics').title);
  assert.equal(graph.get('a').layer, 0);
  assert.equal(graph.get('b').layer, 1);
  assert.deepEqual(graph.get('a').unlocks, ['b']);
});

test('an unknown "al:" id, or an "al:" need with no resolver, throws', () => {
  assert.throws(() => buildGraph([withDefaults({ id: 'a', needs: ['al:no-such-topic'] })], { resolveExternal }), /unknown topic "al:no-such-topic"/);
  assert.throws(() => buildGraph([withDefaults({ id: 'a', needs: ['xx:quadratics'] })], { resolveExternal }), /needs "xx:quadratics" in an unknown book "xx" \(known: al\)/);
  for (const bad of ['al:', 'al:Quadratics', 'al:a:b', ':quadratics', 'al:quad ratics']) {
    assert.throws(() => buildGraph([withDefaults({ id: 'a', needs: [bad] })], { resolveExternal }), /malformed cross-book need/, bad);
  }
  assert.throws(() => buildGraph([withDefaults({ id: 'a', needs: ['al:quadratics'] })]), /no cross-book prerequisites/);
});

test('a cycle among the book\'s own topics is still caught when "al:" needs are present', () => {
  const topics = [withDefaults({ id: 'a', needs: ['b', 'al:quadratics'] }), withDefaults({ id: 'b', needs: ['a'] })];
  assert.throws(() => buildGraph(topics, { resolveExternal }), /cycle/);
});

test('other books are unchanged: a graph with no "al:" needs has no external needs', () => {
  const graph = buildGraph([withDefaults({ id: 'a' }), withDefaults({ id: 'b', needs: ['a'] })]);
  assert.deepEqual(graph.get('b').externalNeeds, []);
});

test('the resolver links an A-level page only when it is live, and names the A-level book', () => {
  const resolve = makeExternalResolver(alevelBook([{ id: 'x', title: 'X' }, { id: 'y', title: 'Y' }], (id) => id === 'x'));
  assert.deepEqual(resolve('al', 'x'), { title: 'X', bookLabel: 'A-level', href: '../a-level/x.html' });
  assert.deepEqual(resolve('al', 'y'), { title: 'Y', bookLabel: 'A-level' });
  assert.equal(resolve('al', 'z'), undefined);
  assert.equal(resolve('gcse', 'x'), undefined);
});

test('renderPrereqs lists an A-level prerequisite with an "A-level" chip, and never says "Before you start: step 1" for it', () => {
  const resolve = makeExternalResolver(alevelBook([{ id: 'x', title: 'Quad X' }, { id: 'y', title: 'Quad Y' }], (id) => id === 'x'));
  const graph = buildGraph([withDefaults({ id: 'a', needs: ['al:x', 'al:y'] }), withDefaults({ id: 'b' })], { resolveExternal: resolve });
  const html = renderPrereqs('a', graph);
  assert.match(html, /<a href="\.\.\/a-level\/x\.html">Quad X<\/a> <span class="chip chip-other-book">A-level<\/span>/);
  assert.match(html, /Quad Y <span class="soon">coming soon<\/span> <span class="chip chip-other-book">A-level<\/span>/);
  assert.doesNotMatch(html, /Before you start: step 1/);
  assert.match(renderPrereqs('b', graph), /Before you start: step 1/);
});

test('the pyramid says what a topic builds on in the A-level book, and the unlocks box is unaffected', () => {
  const graph = buildGraph([withDefaults({ id: 'a', needs: ['al:quadratics'] })], { resolveExternal });
  assert.match(renderPyramid(graph), /builds on A-level Quadratics/);
  assert.equal(renderUnlocks('a', graph), '');
});

// ---------- topic checks ----------

test('validateTopics rejects an unknown strand, a part outside 1 to 3, and bad board tags', () => {
  const ok = { id: 't', strand: 'fp-proof', part: 1, flip: 'f', needs: [] };
  assert.doesNotThrow(() => validateTopics([ok], vocabulary));
  assert.throws(() => validateTopics([{ ...ok, strand: 'nope' }], vocabulary), /unknown strand "nope"/);
  assert.throws(() => validateTopics([{ ...ok, part: 4 }], vocabulary), /part 4/);
  assert.throws(() => validateTopics([{ ...ok, part: 0 }], vocabulary), /part 0/);
  assert.throws(() => validateTopics([{ ...ok, flip: '' }], vocabulary), /no flip/);
  assert.throws(() => validateTopics([{ ...ok, part: 3 }], vocabulary), /Part 3 topic "t" needs boards/);
  assert.throws(() => validateTopics([{ ...ok, part: 3, boards: [] }], vocabulary), /needs boards/);
  assert.throws(() => validateTopics([{ ...ok, part: 3, boards: ['aqa', 'zzz'] }], vocabulary), /unknown board "zzz"/);
  assert.throws(() => validateTopics([{ ...ok, boards: ['aqa'] }], vocabulary), /not in Part 3/);
  assert.doesNotThrow(() => validateTopics([{ ...ok, part: 3, boards: ['aqa'] }], vocabulary));
});

test('checkEveryPageHasATopic fails on a page with no topic, and allows the hub', () => {
  assert.doesNotThrow(() => checkEveryPageHasATopic(['index', 'a'], ['a', 'b'], ['index'], FURTHER));
  assert.throws(() => checkEveryPageHasATopic(['a', 'compex-numbers'], ['a'], ['index'], FURTHER), /"compex-numbers\.html" has no topic/);
});

test('renderPartList lists one part\'s topics, linking live ones and marking the rest "coming soon"', () => {
  const graph = buildGraph([
    withDefaults({ id: 'a', status: 'live' }), withDefaults({ id: 'b', part: 2 }), withDefaults({ id: 'c', status: 'planned' }),
  ]);
  const html = renderPartList(1, graph);
  assert.match(html, /<a href="a\.html">a<\/a> <span class="chip chip-fp-proof">Proof<\/span>/);
  assert.match(html, /<li>c <span class="chip chip-fp-proof">Proof<\/span> <span class="soon">coming soon<\/span>/);
  assert.doesNotMatch(html, />b</);
  assert.match(html, /aria-label="Part 1 topics"/);
  // a book whose parts are school years names the list that way (the Statistics hub)
  assert.match(renderPartList(1, graph, (part) => `Year ${part} topics`), /<ul class="year-list" aria-label="Year 1 topics">/);
});

// ---------- closed answer modes and question types ----------

test('the closed sets are exactly what the readers in public/js understand today', () => {
  assert.deepEqual([...ANSWER_MODES], ['value', 'exact', 'complex', 'matrix', 'modarg']);
  assert.deepEqual([...QUESTION_TYPES], ['mc', 'show']);
});

test('checkClosedAttributes accepts known modes and types', () => {
  assert.doesNotThrow(() => checkClosedAttributes('<div class="q" data-answers="1" data-mode="exact"></div><div class="q" data-type="mc"></div><div class="q" data-type="show"></div><div class="q" data-mode="value">', 'p'));
});

test('checkClosedAttributes fails the build on a misspelt or not-yet-supported mode or type', () => {
  assert.throws(() => checkClosedAttributes('<div class="q" data-mode="exat">', 'page-x'), /page-x: data-mode="exat"/);
  assert.throws(() => checkClosedAttributes('<div class="q" data-mode="matrices">', 'p'), /data-mode="matrices"/);
  assert.throws(() => checkClosedAttributes('<div class="q" data-type="multiple">', 'page-y'), /page-y: data-type="multiple"/);
  assert.throws(() => checkClosedAttributes('<span data-mode="">', 'p'), /data-mode=""/);
});

test('a data-mode on a manipulative (the KS3 algebra tiles) is that widget\'s own, from its own closed set', () => {
  assert.doesNotThrow(() => checkClosedAttributes('<div class="manip" data-manip="algebra-tiles" data-mode="count" data-left="4x+1">', 'p'));
  assert.throws(() => checkClosedAttributes('<div class="q" data-mode="count">', 'p'), /data-mode="count"/);
  assert.deepEqual([...MANIP_MODES], ['count']);
  assert.throws(() => checkClosedAttributes('<div data-manip="algebra-tiles" data-mode="cuont">', 'p'), /data-mode="cuont" is not one of count/);
  assert.throws(() => checkClosedAttributes('<div data-manip="algebra-tiles" data-mode="exact">', 'p'), /is not one of count/);
});

test('checkClosedAttributes is quote-aware: a ">" inside another attribute does not hide a bad mode', () => {
  assert.throws(() => checkClosedAttributes('<div class="q" data-answers="x>3" data-mode="exat">', 'p'), /data-mode="exat"/);
  assert.throws(() => checkClosedAttributes('<div data-answers=\'x>3\' data-mode=\'exat\'>', 'p'), /data-mode="exat"/);
  assert.throws(() => checkClosedAttributes('<div class="q" data-mode=exat>', 'p'), /data-mode="exat"/);
  assert.throws(() => checkClosedAttributes('<div class="q" data-answers="x>3" data-type=\'multiple\'>', 'p'), /data-type="multiple"/);
  assert.throws(() => checkClosedAttributes('<div class="q" data-type=multiple>', 'p'), /data-type="multiple"/);
  assert.doesNotThrow(() => checkClosedAttributes('<div data-answers="x>3" data-mode=\'exact\'></div><div data-mode=value>', 'p'));
});

test('parseTopicExtras accepts only words (strings) and aka (a string), and returns only those keys', () => {
  assert.deepEqual(parseTopicExtras('t', undefined, FURTHER), {});
  assert.deepEqual(parseTopicExtras('t', {}, FURTHER), {});
  assert.deepEqual(parseTopicExtras('t', { words: ['a', 'b'], aka: 'x y' }, FURTHER), { words: ['a', 'b'], aka: 'x y' });
  assert.throws(() => parseTopicExtras('t', { title: 'Hijack' }, FURTHER), /unknown key "title"/);
  assert.throws(() => parseTopicExtras('t', { needs: [] }, FURTHER), /unknown key "needs"/);
  assert.throws(() => parseTopicExtras('t', { words: 'a' }, FURTHER), /words must be an array of strings/);
  assert.throws(() => parseTopicExtras('t', { words: [1] }, FURTHER), /words must be an array of strings/);
  assert.throws(() => parseTopicExtras('t', { aka: ['x'] }, FURTHER), /aka must be a string/);
  assert.throws(() => parseTopicExtras('t', 'words', FURTHER), /must be an object/);
  assert.throws(() => parseTopicExtras('t', null, FURTHER), /must be an object/);
  assert.throws(() => parseTopicExtras('t', ['words'], FURTHER), /must be an object/);
});

test('checkEveryExtrasFileHasATopic fails on an extras file for no topic', () => {
  assert.doesNotThrow(() => checkEveryExtrasFileHasATopic(['a'], ['a', 'b'], FURTHER));
  assert.throws(() => checkEveryExtrasFileHasATopic(['a', 'compex-numbers'], ['a'], FURTHER), /"compex-numbers\.mjs" has no topic/);
});

test('a glossary term is refused until a glossary page exists', () => {
  assert.doesNotThrow(() => checkGlossaryHasAPage([], false, FURTHER));
  assert.doesNotThrow(() => checkGlossaryHasAPage([{ id: 'x' }], true, FURTHER));
  assert.throws(() => checkGlossaryHasAPage([{ id: 'x' }], false, FURTHER), /build the glossary page before the first term/);
});

test('no Further page gets the feedback form, so none can reach the Worker\'s page list', () => {
  assert.equal(feedbackCourseFor('courses/further-pure/index'), null);
  assert.equal(feedbackCourseFor('courses/further-pure/complex-arithmetic'), null);
  assert.notEqual(feedbackCourseFor('courses/a-level/quadratics'), null);
});
