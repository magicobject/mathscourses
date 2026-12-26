// Contexts (src/site/contexts.mjs) and the questions, hooks and doors that name them
// (docs/maths-everywhere-plan.md, part two, stage F1).
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { CONTEXTS, checkContexts, contextOf, contextWithParents, isContextId } from '../src/site/contexts.mjs';
import { CONNECTIONS } from '../src/site/connections.mjs';
import { DOORS } from '../src/pages/big-ideas/doors.mjs';
import { checkConnections } from '../scripts/build-course-connections.mjs';
import { checkDoors } from '../scripts/build-big-ideas-doors.mjs';
import { CONTEXT_CLUES, COURSES_THAT_ARE_PHYSICS } from '../scripts/question-context-clues.mjs';
import {
  allQuestions, checkContextIds, checkQuestionContexts, contextCounts, gapReport, proposeContexts, questionPages, questionsOf, setQuestionContexts,
} from '../scripts/question-contexts-lib.mjs';
import { parseReview, reviewLines } from '../scripts/question-contexts.mjs';
import { allQuestionPageKeys, sourceFileForKey, repoRoot } from '../scripts/question-id-freeze-lib.mjs';
import { loadStarters } from '../src/starters/load.mjs';
import { relative } from 'node:path';

const starters = new Map((await loadStarters()).map((starter) => [starter.slug, starter]));

test('the list of contexts is well formed and has every kind, the interests of the plan among them', () => {
  checkContexts();
  assert.deepEqual([...new Set(CONTEXTS.map((context) => context.kind))].sort(), ['beyond', 'interest', 'pure', 'school']);
  for (const id of ['football', 'gaming', 'horse-riding', 'cycling', 'chess', 'philosophy', 'medicine', 'engineering', 'religious-studies', 'pure']) {
    assert.ok(isContextId(id), id);
  }
});

test('a context belongs to its parents too', () => {
  assert.deepEqual(contextWithParents('football'), ['football', 'sport']);
  assert.deepEqual(contextWithParents('chess'), ['chess', 'games']);
  assert.deepEqual(contextWithParents('music'), ['music']);
  assert.throws(() => contextOf('no-such-context'), /no context called/);
});

test('a badly formed list of contexts is refused', () => {
  const music = { id: 'music', label: 'Music', kind: 'school' };
  assert.throws(() => checkContexts([music, music]), /twice/);
  assert.throws(() => checkContexts([{ ...music, id: 'Music' }]), /lower-case/);
  assert.throws(() => checkContexts([{ ...music, label: ' ' }]), /label/);
  assert.throws(() => checkContexts([{ ...music, kind: 'hobby' }]), /kind/);
  assert.throws(() => checkContexts([{ ...music, parent: 'arts' }]), /unknown parent/);
});

test('every hook and every door names a context from the list, and an unknown one fails the build', () => {
  for (const entry of CONNECTIONS) {
    for (const id of [entry.context, ...entry.also.map((door) => door.context)]) assert.ok(isContextId(id), `${entry.topic}: ${id}`);
  }
  for (const door of DOORS) assert.ok(isContextId(door.context), door.id);
  const [connection] = CONNECTIONS;
  assert.throws(() => checkConnections([{ ...connection, context: 'skiing' }], starters), /no context called "skiing"/);
  assert.throws(() => checkConnections([{ ...connection, also: [{ ...connection.also[0], context: undefined }] }], starters), /no context called/);
  assert.throws(() => checkDoors([{ ...DOORS[0], context: 'skiing' }], starters), /no context called "skiing"/);
});

test('every clue is for a context in the list, and "pure" is never suggested by a word', () => {
  for (const id of Object.keys(CONTEXT_CLUES)) assert.ok(isContextId(id), id);
  assert.equal(CONTEXT_CLUES.pure, undefined);
  for (const course of COURSES_THAT_ARE_PHYSICS) assert.ok(questionPages().some((page) => page.course === course), course);
});

test('the questions of a page are read in page order, with their tags', () => {
  const html = '<div class="q" data-answers="4"><p class="qtext">A <b>cyclist</b> rides 4&nbsp;km.</p></div>\n'
    + '<div class="q" data-context="football sport" data-mode="value"><p class="qtext">Goals?</p><p>more</p></div>';
  assert.deepEqual(questionsOf(html), [
    { number: 1, contexts: [], text: 'A cyclist rides 4 km.' },
    { number: 2, contexts: ['football', 'sport'], text: 'Goals?' },
  ]);
});

test('the scan covers every page whose question order is frozen, and more (KS1 aside)', () => {
  const scanned = new Set(questionPages().map((page) => page.file));
  for (const key of allQuestionPageKeys()) {
    const file = relative(repoRoot, sourceFileForKey(key)).replaceAll('\\', '/');
    assert.ok(scanned.has(file), file);
  }
  assert.ok(![...scanned].some((file) => file.includes('/ks1/')));
});

test('setting tags changes only the numbered questions, and can replace or remove a tag', () => {
  const html = '<div class="q" data-answers="1"><p>a</p></div><div class="q" data-context="sport" data-answers="2"><p>b</p></div><div class="q"><p>c</p></div>';
  const tagged = setQuestionContexts(html, new Map([[1, ['cycling', 'travel']], [2, []]]));
  assert.equal(tagged, '<div class="q" data-context="cycling travel" data-answers="1"><p>a</p></div><div class="q" data-answers="2"><p>b</p></div><div class="q"><p>c</p></div>');
  assert.equal(setQuestionContexts(html, new Map()), html);
  assert.equal(setQuestionContexts(tagged, new Map([[1, ['cycling', 'travel']]])), tagged, 'writing the same tags twice changes nothing');
  assert.throws(() => setQuestionContexts(html, new Map([[4, ['sport']]])), /no question 4/);
});

test('a tag leaves the frozen order of questions alone: ids are still numbered in page order', () => {
  const html = '<div class="q" data-answers="1"><p>a</p></div><div class="q"><p>b</p></div>';
  const tagged = setQuestionContexts(html, new Map([[2, ['music']]]));
  assert.deepEqual(questionsOf(tagged).map((question) => question.text), questionsOf(html).map((question) => question.text));
  assert.equal((tagged.match(/<div class="q"/g) ?? []).length, 2);
});

test('words suggest contexts, but never physics in a Mechanics book', () => {
  assert.deepEqual(proposeContexts('A cyclist rides up a hill.', 'gcse'), ['cycling']);
  assert.deepEqual(proposeContexts('Solve 3x + 1 = 7.', 'gcse'), []);
  assert.ok(proposeContexts('A force of 5 newtons acts on a box.', 'gcse').includes('physics'));
  assert.ok(!proposeContexts('A force of 5 newtons acts on a box.', 'a-level-mechanics').includes('physics'));
});

test('no source page has an unknown or badly written tag, and a bad one is refused', () => {
  assert.equal(typeof checkQuestionContexts(), 'number');
  assert.throws(() => checkContextIds(['skiing'], 'here'), /here: no context called "skiing"/);
  assert.throws(() => checkContextIds(['music', 'music'], 'here'), /twice/);
});

test('the gap report counts confirmed tags and suggestions apart, for each course', () => {
  const questions = [
    { course: 'gcse', contexts: ['football'], proposed: [] },
    { course: 'gcse', contexts: [], proposed: ['football', 'money'] },
    { course: 'gcse', contexts: [], proposed: [] },
    { course: 'ks3', contexts: [], proposed: ['money'] },
  ];
  const counts = contextCounts(questions);
  assert.deepEqual(counts.totals.get('gcse'), { questions: 3, tagged: 1, suggested: 1 });
  assert.equal(counts.tagged.get('football').get('gcse'), 1);
  assert.equal(counts.suggested.get('money').get('ks3'), 1);
  const report = gapReport(questions);
  assert.ok(report.includes('| Football | 1 (1) | 0 |'), report);
  assert.ok(report.includes('| Money | 0 (1) | 0 (1) |'));
});

test('a review file lists the untagged questions words pick out, and a reviewed file gives the tags to write', () => {
  const questions = [
    { course: 'gcse', file: 'a.html', number: 3, text: 'A cyclist.', contexts: [], proposed: ['cycling'] },
    { course: 'gcse', file: 'a.html', number: 4, text: 'Solve.', contexts: [], proposed: [] },
    { course: 'ks3', file: 'b.html', number: 1, text: 'A horse.', contexts: [], proposed: ['horse-riding'] },
  ];
  assert.deepEqual(reviewLines(questions, 'gcse'), ['a.html#3\tcycling\tA cyclist.']);
  assert.deepEqual(reviewLines(questions, 'gcse', { everyQuestion: true }), ['a.html#3\tcycling\tA cyclist.', 'a.html#4\t\tSolve.']);
  assert.deepEqual(reviewLines([{ ...questions[0], contexts: ['cycling'], proposed: [] }], 'gcse', { everyQuestion: true }), [], 'a tagged question is never offered again');
  const reviewed = parseReview('a.html#3\tcycling travel\tA cyclist.\r\na.html#7\t\tNot about anything.\n\nb.html#1\tanimals\tA horse.\n');
  assert.deepEqual([...reviewed.get('a.html')], [[3, ['cycling', 'travel']]]);
  assert.deepEqual([...reviewed.get('b.html')], [[1, ['animals']]]);
  assert.throws(() => parseReview('a.html#3\tskiing\tx'), /line 1: no context called "skiing"/);
  assert.throws(() => parseReview('a.html\tmusic\tx'), /file#number/);
});

test('every real question is read with some text', () => {
  const questions = allQuestions();
  assert.ok(questions.length > 20000, `${questions.length} questions`);
  assert.ok(questions.every((question) => question.text.length > 0));
});
