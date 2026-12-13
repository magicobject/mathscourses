// Page facts (docs/alevel-mechanics-plan.md, "Page facts"): every Mechanics topic declares the facts that open its page
// (src/book/mech/topics/<id>.mjs, TOPIC_EXTRAS.facts), and the build writes the blocks (scripts/page-facts.mjs).
// These tests fail when a topic lacks a required fact, or when a page writes one of the generated blocks by hand.
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { TOPICS } from '../src/book/mech/topics.mjs';
import { validatePageFacts, assertNoHandWrittenFactBlocks, renderPageFacts, expandPageFacts, ACCURACY_WITH_GRAVITY, ACCURACY_WITHOUT_GRAVITY } from '../scripts/page-facts.mjs';
import { ACCURACY_LINE } from './support/mech-accuracy-line.mjs';
import { mechGraph, loadMechTopicExtras, readMechPageSource, expandedMechPageSource, MECH_EXTERNAL_BOOK_NAMES } from './support/mech-page-source.mjs';

const extras = await loadMechTopicExtras();
const graph = await mechGraph();
const needRefsOf = (topic) => topic.needs;
const factsOf = (id) => extras.get(id).facts;

test('the generator\'s accuracy line is the pinned wording of the book-wide convention', () => {
  assert.equal(ACCURACY_WITH_GRAVITY, ACCURACY_LINE);
  assert.doesNotMatch(ACCURACY_WITHOUT_GRAVITY, /9\.8|\{m:g/);
});

for (const topic of TOPICS) {
  test(`${topic.id}: declares every page fact (exam boards, calculator, a phrase for every need), and no more`, () => {
    assert.doesNotThrow(() => validatePageFacts(topic.id, factsOf(topic.id), needRefsOf(topic)));
    const facts = factsOf(topic.id);
    assert.deepEqual(Object.keys(facts.buildsOn).sort(), [...topic.needs].sort(), 'one builds-on phrase for each need in topics.mjs');
    assert.ok(!/\bjust\b/i.test(JSON.stringify(facts)), 'no "just" in the facts');
  });

  test(`${topic.id}: the page uses {page-facts} and writes none of the generated blocks by hand`, () => {
    const source = readMechPageSource(topic.id);
    assert.equal(source.split('{page-facts}').length - 1, 1, 'one {page-facts} block');
    assert.equal(source.split('{/page-facts}').length - 1, 1, 'closed once');
    assert.doesNotThrow(() => assertNoHandWrittenFactBlocks(source, topic.id));
  });

  test(`${topic.id}: the generated blocks carry the accuracy line (or the no-g wording), the skip link and a builds-on sentence for every need`, async () => {
    const expanded = await expandedMechPageSource(topic.id);
    const facts = factsOf(topic.id);
    if (facts.usesGravity === false) {
      assert.ok(expanded.includes(`<p><b>Accuracy and units.</b> ${ACCURACY_WITHOUT_GRAVITY}`));
      assert.doesNotMatch(readMechPageSource(topic.id), /9\.8|\{m:g\b/, 'a page that says g never appears does not use g');
    } else {
      assert.ok(expanded.includes(`<p><b>Accuracy and units.</b> ${ACCURACY_LINE}`), 'the key box has the standard accuracy line, word for word');
    }
    const lessonOne = /<h2>\s*1\.\s*[\s\S]*?<\/h2>/.test(expanded);
    assert.ok(lessonOne, 'the page has a first numbered lesson to skip to');
    const buildsOn = /<div class="key"><p>This page builds on ([\s\S]*?)<\/p><\/div>/.exec(expanded)?.[1] ?? '';
    for (const phrase of Object.values(facts.buildsOn)) assert.ok(buildsOn.includes(`, for ${phrase}`), `the note says: ${phrase.slice(0, 50)}`);
    assert.match(expanded, /<\/b> <a href="#s-1-[^"]+">Skip to the lesson<\/a> if you are confident with the warm-up topics\./);
  });
}

test('validatePageFacts refuses a topic with a missing fact, a missing or an extra builds-on phrase, or a muddled calculator', () => {
  const good = { buildsOn: { suvat: 'the formulae' }, examBoards: 'Every board.', calculator: { byHand: true } };
  assert.doesNotThrow(() => validatePageFacts('t', good, ['suvat']));
  assert.throws(() => validatePageFacts('t', undefined, ['suvat']), /needs a facts object/);
  assert.throws(() => validatePageFacts('t', { ...good, examBoards: undefined }, ['suvat']), /examBoards is missing/);
  assert.throws(() => validatePageFacts('t', { ...good, examBoards: '  ' }, ['suvat']), /examBoards is missing/);
  assert.throws(() => validatePageFacts('t', { ...good, calculator: undefined }, ['suvat']), /calculator is missing/);
  assert.throws(() => validatePageFacts('t', { ...good, calculator: {} }, ['suvat']), /exactly one of/);
  assert.throws(() => validatePageFacts('t', { ...good, calculator: { byHand: true, use: 'x' } }, ['suvat']), /exactly one of/);
  assert.throws(() => validatePageFacts('t', { ...good, buildsOn: undefined }, ['suvat']), /buildsOn is missing/);
  assert.throws(() => validatePageFacts('t', good, ['suvat', 'al:quadratics']), /no phrase for the need "al:quadratics"/);
  assert.throws(() => validatePageFacts('t', { ...good, buildsOn: { ...good.buildsOn, friction: 'x' } }, ['suvat']), /"friction", which is not a need/);
  assert.throws(() => validatePageFacts('t', { ...good, extra: 1 }, ['suvat']), /unknown fact "extra"/);
  assert.throws(() => validatePageFacts('t', { ...good, usesGravity: 'no' }, ['suvat']), /usesGravity must be true or false/);
  assert.throws(() => validatePageFacts('t', { ...good, lessonAims: { first: 'x' } }, ['suvat']), /lessonAims entry "first"/);
  assert.doesNotThrow(() => validatePageFacts('t', { ...good, lessonAims: { 1: 'Why a model is needed.' }, usesGravity: false, accuracyNotes: 'x' }, ['suvat']));
});

test('a page that still writes one of the generated blocks by hand is refused', () => {
  assert.throws(() => assertNoHandWrittenFactBlocks('<div class="key"><p>This page builds on X.</p></div>', 'p'), /"This page builds on" note is generated/);
  assert.throws(() => assertNoHandWrittenFactBlocks('<p><b>Before you start.</b> x</p>', 'p'), /Before you start/);
  assert.throws(() => assertNoHandWrittenFactBlocks('<p><b>Which exam boards need this?</b> x</p>', 'p'), /exam boards/);
  assert.throws(() => assertNoHandWrittenFactBlocks('<p><b>Calculator or by hand?</b> x</p>', 'p'), /Calculator or by hand/);
  assert.throws(() => assertNoHandWrittenFactBlocks('<p><b>Accuracy.</b> x</p>', 'p'), /accuracy paragraph/);
  assert.throws(() => assertNoHandWrittenFactBlocks('<p><b>Accuracy and units.</b> x</p>', 'p'), /accuracy paragraph/);
  assert.doesNotThrow(() => assertNoHandWrittenFactBlocks('<p><b>Which way is positive?</b> up</p>', 'p'));
  assert.throws(() => expandPageFacts('<h2 id="s-1-a">1. A</h2>{page-facts}<p><b>Accuracy.</b> x</p>{/page-facts}', { slug: 'p', topic: graph.get('suvat'), graph }), /accuracy paragraph/);
});

test('expandPageFacts leaves a page without {page-facts} alone, and refuses an unclosed or a repeated block', () => {
  const topic = graph.get('suvat');
  assert.equal(expandPageFacts('<h2 id="s-1-a">1. A</h2>', { slug: 'p', topic, graph }), '<h2 id="s-1-a">1. A</h2>');
  assert.throws(() => expandPageFacts('{page-facts}<h2 id="s-1-a">1. A</h2>', { slug: 'p', topic, graph }), /closing \{\/page-facts\}/);
  assert.throws(() => expandPageFacts('{page-facts}{/page-facts}{page-facts}{/page-facts}', { slug: 'p', topic, graph }), /once/);
  assert.throws(() => expandPageFacts('{page-facts}{/page-facts}<h2 id="s-a">Lesson</h2>', { slug: 'p', topic, graph }), /first lesson heading/);
});

test('the layout is one template: roadmap, prerequisites, builds-on, then the key box with the page\'s own notes above the accuracy line', () => {
  const topic = graph.get('suvat');
  const html = renderPageFacts({ topic, facts: factsOf('suvat'), graph, firstLessonId: 's-1-x', notesHtml: '<p><b>Which way is positive?</b> Up.</p>', externalBookNames: MECH_EXTERNAL_BOOK_NAMES });
  const order = ['{roadmap}', 'class="bys"', 'This page builds on', 'Before you start.', 'Which exam boards need this?', 'Calculator or by hand?', 'Which way is positive?', 'Accuracy and units.'].map((marker) => html.indexOf(marker));
  assert.ok(order.every((position) => position >= 0), 'every block is there');
  assert.deepEqual([...order].sort((a, b) => a - b), order, 'in the template\'s order');
  assert.match(html, /A-level Pure <a href="\.\.\/a-level\/quadratics\.html">Quadratics<\/a>, for solving a quadratic equation/);
  assert.match(html, /Motion in a straight line: language and graphs in this course, for displacement/);
});

test('a page where g never appears gets the accuracy wording without g, and a lesson aim reaches the roadmap', async () => {
  const topic = graph.get('suvat');
  const html = renderPageFacts({ topic, facts: { ...factsOf('suvat'), usesGravity: false, accuracyNotes: undefined }, graph, firstLessonId: 's-1-x', notesHtml: '' });
  assert.ok(html.includes(`<b>Accuracy and units.</b> ${ACCURACY_WITHOUT_GRAVITY} Type the number only, with no units.</p>`));
  assert.ok(!html.includes('{m:g'));
});
