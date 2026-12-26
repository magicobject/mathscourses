// Contexts (src/site/contexts.mjs) and the questions, hooks and doors that name them
// (docs/maths-everywhere-plan.md, part two, stage F1).
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { CONTEXTS, checkContexts, contextOf, contextWithParents, isContextId } from '../src/site/contexts.mjs';
import { CONNECTIONS } from '../src/site/connections.mjs';
import { DOORS } from '../src/pages/big-ideas/doors.mjs';
import { checkConnections } from '../scripts/build-course-connections.mjs';
import { checkDoors } from '../scripts/build-big-ideas-doors.mjs';
import { CONTEXT_CLUES, COURSES_ALREADY_REVIEWED, COURSES_THAT_ARE_PHYSICS } from '../scripts/question-context-clues.mjs';
import {
  allQuestions, checkContextIds, checkPageContexts, checkQuestionContexts, contextCounts, gapReport, pagesWithReviewedContexts, proposeContexts, questionPages,
  questionsOf, setQuestionContexts, untaggedCoursePages,
} from '../scripts/question-contexts-lib.mjs';
import { parseReview, reviewLines } from '../scripts/question-contexts.mjs';
import { allQuestionPageKeys, sourceFileForKey, repoRoot } from '../scripts/question-id-freeze-lib.mjs';
import { loadStarters } from '../src/starters/load.mjs';
import { mkdirSync, mkdtempSync, readFileSync, readdirSync, rmSync, writeFileSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join, relative } from 'node:path';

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
  assert.equal(tagged, '<div class="q" data-answers="1" data-context="cycling travel"><p>a</p></div><div class="q" data-answers="2"><p>b</p></div><div class="q"><p>c</p></div>');
  assert.ok(tagged.startsWith('<div class="q" data-answers="1"'), 'the tag goes last, so the attributes before it read as they did');
  assert.equal(setQuestionContexts(html, new Map()), html);
  assert.equal(setQuestionContexts(tagged, new Map([[1, ['cycling', 'travel']]])), tagged, 'writing the same tags twice changes nothing');
  assert.throws(() => setQuestionContexts(html, new Map([[4, ['sport']]])), /no question 4/);
});

test('a ">" or a "$" inside an answer does not hide or spoil a tag', () => {
  const html = '<div class="q" data-answers="x>3"><p>Cost $1 and $&amp;</p></div>';
  const tagged = setQuestionContexts(html, new Map([[1, ['money']]]));
  assert.equal(tagged, '<div class="q" data-answers="x>3" data-context="money"><p>Cost $1 and $&amp;</p></div>');
  assert.deepEqual(questionsOf(tagged)[0].contexts, ['money']);
  assert.equal(setQuestionContexts(tagged, new Map([[1, ['food']]])), tagged.replace('money', 'food'), 'a second tag replaces the first');
  assert.equal(checkPageContexts(tagged, 'here'), 1);
});

test('a badly written tag on a page is refused', () => {
  const page = (attributes) => `<div class="q"${attributes}><p>a</p></div>`;
  assert.equal(checkPageContexts(page(' data-answers="1"'), 'here'), 0);
  assert.throws(() => checkPageContexts(page(' data-context=""'), 'here'), /one space between/);
  assert.throws(() => checkPageContexts(page(' data-context="music  art"'), 'here'), /one space between/);
  assert.throws(() => checkPageContexts(page(' data-context="skiing"'), 'here'), /no context called "skiing"/);
  assert.throws(() => checkPageContexts(page(' data-context="music" data-context="art"'), 'here'), /twice/);
  assert.throws(() => checkPageContexts(page(" data-context='music'"), 'here'), /double quotes/);
});

test('every source file with a course question is scanned, or is a KS1 page that must have no tag', () => {
  const covered = new Set([...questionPages().map((page) => page.file), ...untaggedCoursePages()]);
  const missed = readdirSync(join(repoRoot, 'src'), { withFileTypes: true, recursive: true })
    .filter((entry) => entry.isFile() && entry.name.endsWith('.html'))
    .map((entry) => relative(repoRoot, join(entry.parentPath, entry.name)).replaceAll('\\', '/'))
    .filter((file) => readFileSync(join(repoRoot, file), 'utf8').includes('<div class="q"') && !covered.has(file));
  assert.deepEqual(missed, []);
  assert.ok(questionPages().some((page) => page.file.includes('/beyond/papers/')), 'the Beyond papers are scanned');
});

test('a reviewed file is written only when every line still matches its question', () => {
  const root = mkdtempSync(join(tmpdir(), 'question-contexts-'));
  try {
    for (const folder of ['src/pages/courses/gcse', 'src/pages/university', 'src/book/ks2/missions', 'src/book/ks3/units', 'src/book/ks1/missions/m1']) mkdirSync(join(root, folder), { recursive: true });
    const page = 'src/pages/courses/gcse/ratio.html';
    writeFileSync(join(root, page), '<div class="q"><p>A cyclist.</p></div><div class="q"><p>Solve.</p></div>');
    writeFileSync(join(root, 'src/book/ks1/missions/m1/page.html'), '<div class="q"><p>Count.</p></div>');
    const review = (lines) => parseReview(lines.join('\n'));
    const [changed] = pagesWithReviewedContexts(review([`${page}#1\tcycling\tA cyclist.`]), root);
    assert.equal(changed.html, '<div class="q" data-context="cycling"><p>A cyclist.</p></div><div class="q"><p>Solve.</p></div>');
    assert.equal(changed.tagged, 1);
    assert.throws(() => pagesWithReviewedContexts(review([`${page}#2\tcycling\tA cyclist.`]), root), /has changed since/);
    assert.throws(() => pagesWithReviewedContexts(review([`${page}#3\tcycling\tA cyclist.`]), root), /no such question/);
    assert.throws(() => pagesWithReviewedContexts(review(['src/book/ks1/missions/m1/page.html#1\tanimals\tCount.']), root), /not a course page/);
    assert.throws(() => pagesWithReviewedContexts(review(['../outside.html#1\tanimals\tCount.']), root), /not a course page/);
    assert.equal(checkQuestionContexts(root), 0);
    writeFileSync(join(root, 'src/book/ks1/missions/m1/page.html'), '<div class="q" data-context="animals"><p>Count.</p></div>');
    assert.throws(() => checkQuestionContexts(root), /KS1 questions are not tagged/);
  } finally {
    rmSync(root, { recursive: true, force: true });
  }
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
  const report = gapReport(questions, []);
  assert.ok(report.includes('| Football | 1 (1) | 0 |'), report);
  assert.ok(report.includes('| Money | 0 (1) | 0 (1) |'));
  assert.ok(gapReport(questions, ['ks3']).includes('| Money | 0 (1) | 0 |'), 'a reviewed course has no suggestions left');
  for (const course of COURSES_ALREADY_REVIEWED) assert.ok(questionPages().some((page) => page.course === course), course);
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
  assert.deepEqual([...reviewed.get('a.html')], [[3, { ids: ['cycling', 'travel'], text: 'A cyclist.' }]]);
  assert.deepEqual([...reviewed.get('b.html')], [[1, { ids: ['animals'], text: 'A horse.' }]]);
  assert.throws(() => parseReview('a.html#3\tmusic\tx\na.html#3\tart\tx'), /line 2: a\.html#3 is listed twice/);
  assert.throws(() => parseReview('a.html#3\tskiing\tx'), /line 1: no context called "skiing"/);
  assert.throws(() => parseReview('a.html\tmusic\tx'), /file#number/);
});

test('every real question is read with some text', () => {
  const questions = allQuestions();
  assert.ok(questions.length > 20000, `${questions.length} questions`);
  assert.ok(questions.every((question) => question.text.length > 0));
});
