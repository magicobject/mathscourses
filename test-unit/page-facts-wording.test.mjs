// Page facts for a second book (docs/further-statistics-plan.md, stage E2): the calculator and accuracy wording comes
// from the book's config, and the Mechanics wording stays the default, so Mechanics pages are unchanged.
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { renderPageFacts, assertNoHandWrittenFactBlocks, MECHANICS_WORDING } from '../scripts/page-facts.mjs';

const graph = new Map([['a', { id: 'a', title: 'Topic A', needs: [], externalNeeds: [], unlocks: [] }]]);
const topic = { id: 'b', needs: ['a'], externalNeeds: [] };
graph.set('b', { ...topic, title: 'Topic B', unlocks: [] });
const facts = { buildsOn: { a: 'the idea' }, examBoards: 'Every board.', calculator: { use: 'Poisson probabilities' }, accuracyNotes: 'Give a count as a whole number.' };

const tablesWording = {
  calculatorHeading: 'Calculator or tables?',
  renderCalculator: (calculator) => `Use it for ${calculator.use}.`,
  accuracyHeading: 'Accuracy',
  renderAccuracy: (pageFacts) => `Standard line. ${pageFacts.accuracyNotes} Type the number only.`,
};

test('a book can give its own calculator and accuracy wording', () => {
  const html = renderPageFacts({ topic, facts, graph, firstLessonId: 's-1-x', notesHtml: '', wording: tablesWording });
  assert.ok(html.includes('<p><b>Calculator or tables?</b> Use it for Poisson probabilities.</p>'));
  assert.ok(html.includes('<p><b>Accuracy.</b> Standard line. Give a count as a whole number. Type the number only.</p>'));
  assert.ok(!html.includes('by hand?'));
});

test('without a wording the Mechanics wording is used, unchanged', () => {
  const withDefault = renderPageFacts({ topic, facts, graph, firstLessonId: 's-1-x', notesHtml: '' });
  const withMechanics = renderPageFacts({ topic, facts, graph, firstLessonId: 's-1-x', notesHtml: '', wording: MECHANICS_WORDING });
  assert.equal(withDefault, withMechanics);
  assert.ok(withDefault.includes('<b>Calculator or by hand?</b>'));
  assert.ok(withDefault.includes('<b>Accuracy and units.</b>'));
});

test('a page may not write the "Calculator or tables?" block by hand either', () => {
  assert.throws(() => assertNoHandWrittenFactBlocks('<p><b>Calculator or tables?</b> x</p>', 'p'), /Calculator or tables/);
});
