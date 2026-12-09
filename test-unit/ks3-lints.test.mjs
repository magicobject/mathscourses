// The build-time lints of docs/ks3-plan.md section 9 (backlog item 16), run over every live KS3 unit page. The lint
// functions are in test-unit/support/ks3-lints.mjs; this file runs them and proves, on small bad snippets, that each one
// really catches what it claims to. Checks that test-unit/ks3.test.mjs already makes per unit (typed answer in its own
// solution, no clue or figure text giving a typed answer away, the real answer checker, rounding questions) are not repeated.
//
// A fault that is real but not trivial to fix is listed in test-unit/ks3-lints-known.json, with the reason. That list
// only shrinks: an entry that no longer matches a finding fails the test until it is deleted.
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { loadUnits } from '../src/book/ks3/load.mjs';
import { LINTS, MAX_SENTENCE_WORDS, applyKnownFaults, lintExactModeAnswers, lintFigureDoesNotGiveMultipleChoiceAnswer, lintMultipleChoiceAnswerInSolution, lintMultipleChoiceOptions, lintSentenceLength, lintWhyFormat } from './support/ks3-lints.mjs';

const liveUnits = (await loadUnits()).filter((unit) => unit.status === 'live');
const knownFaults = JSON.parse(readFileSync(new URL('./ks3-lints-known.json', import.meta.url), 'utf8'));

test('there are live KS3 units to lint, and every lint is registered', () => {
  assert.ok(liveUnits.length >= 90, `only ${liveUnits.length} live units found`);
  assert.deepEqual(Object.keys(LINTS).sort(), ['data-why-format', 'exact-mode', 'figure-gives-mc-answer', 'mc-answer-in-solution', 'mc-options', 'sentence-length']);
});

const findings = [];
for (const unit of liveUnits) {
  const html = readFileSync(unit.pageFile, 'utf8');
  for (const [lint, run] of Object.entries(LINTS)) for (const text of run(html)) findings.push({ lint, unit: unit.id, text });
}

for (const lint of Object.keys(LINTS)) {
  test(`lint ${lint}: no live unit has a fault that is not already listed in ks3-lints-known.json`, () => {
    const { unknown } = applyKnownFaults(findings.filter((finding) => finding.lint === lint), knownFaults.filter((known) => known.lint === lint));
    assert.deepEqual(unknown.map((finding) => `${finding.unit}: ${finding.text}`), []);
  });
}

test('the known-faults list only shrinks: every entry still matches a real finding, names a live unit and gives a reason', () => {
  const { stale } = applyKnownFaults(findings, knownFaults);
  assert.deepEqual(stale, [], 'these faults are fixed: delete their entries from test-unit/ks3-lints-known.json');
  for (const known of knownFaults) {
    assert.ok(known.contains.length >= 10, `an entry for ${known.unit} is too vague to be specific`);
    assert.ok(known.why.length >= 20, `an entry for ${known.unit} needs a reason`);
    assert.ok(liveUnits.some((unit) => unit.id === known.unit), `${known.unit} is not a live unit`);
    assert.ok(Object.hasOwn(LINTS, known.lint), `${known.lint} is not a lint`);
  }
});

// What each lint catches, on small snippets. Without these a lint that matched nothing at all would look the same as a clean book.
const mcQuestion = (options, solution = 'Because 7 is right.', extra = '') => `<div class="q" data-type="mc"><p class="qtext">Which?</p>${extra}<ul class="options">${options}</ul><ol class="ladder"><li>One.</li><li>Two.</li></ol><div class="solution"><p>${solution}</p></div></div>`;
const goodOptions = '<li data-why="This is too small for the question.">5</li><li data-correct>7</li><li data-why="This is too big for the question.">9</li>';

test('data-why format: a good set passes; a missing, short, unpunctuated, shouting or unsafe data-why is caught', () => {
  assert.deepEqual(lintWhyFormat(mcQuestion(goodOptions)), []);
  assert.deepEqual(lintWhyFormat(mcQuestion('<li data-why="n starts with ten sweets here.">5</li><li data-correct>7</li><li data-why="&pi; is about 3.14, so it is not 3.">9</li>')), [], 'a lone letter variable or an entity may start a sentence');
  const bad = (why) => lintWhyFormat(mcQuestion(`<li data-why="${why}">5</li><li data-correct>7</li><li data-why="This is too big for the question.">9</li>`));
  assert.match(bad('too small for this question.').join(), /does not start like a sentence/);
  assert.match(bad('This is too small for this question').join(), /does not end with a full stop/);
  assert.match(bad('Too small.').join(), /under four words/);
  assert.match(bad('This is too small for this question!').join(), /exclamation mark/);
  assert.deepEqual(bad('This is a &quot;small&quot; answer here.'), [], 'an entity is attribute-safe');
  assert.match(bad('This is a <b>small</b> answer here.').join(), /attribute-safe/);
  assert.match(lintWhyFormat(mcQuestion('<li>5</li><li data-correct>7</li><li data-why="This is too big for the question.">9</li>')).join(), /wrong but has no data-why/);
  assert.match(lintWhyFormat(mcQuestion('<li data-why="This is too small for it.">5</li><li data-correct data-why="This is right for it.">7</li><li data-why="This is too big for the question.">9</li>')).join(), /right answer but has a data-why/);
});

test('multiple-choice options: three options, exactly one right, no two the same', () => {
  assert.deepEqual(lintMultipleChoiceOptions(mcQuestion(goodOptions)), []);
  assert.match(lintMultipleChoiceOptions(mcQuestion('<li data-correct>5</li><li data-why="Too big for it.">9</li>')).join(), /has 2 options, not 3/);
  assert.match(lintMultipleChoiceOptions(mcQuestion('<li data-correct>5</li><li data-correct>7</li><li data-why="Too big for it.">9</li>')).join(), /exactly one right option/);
  assert.match(lintMultipleChoiceOptions(mcQuestion('<li data-why="Too small for it.">5</li><li data-correct>7</li><li data-why="Too big for it.">7</li>')).join(), /same text/);
  assert.deepEqual(lintMultipleChoiceOptions(mcQuestion('<li data-why="One way round.">{nb:d = {frac:&radic;F/5}}</li><li data-correct>{nb:d = &radic;{frac:F/5}}</li><li data-why="Other.">{nb:d = 5F}</li>')), [], 'a root over a fraction differs from a root of a fraction');
});

test('answer in its own solution (multiple choice): a bare value must be said in the solution; wordy options are left alone', () => {
  assert.deepEqual(lintMultipleChoiceAnswerInSolution(mcQuestion(goodOptions, 'Because 3 + 4 = 7, so 7 is right.')), []);
  assert.match(lintMultipleChoiceAnswerInSolution(mcQuestion(goodOptions, 'Because 3 + 4 = 8, so 8 is right.')).join(), /has 7 which its solution never says/);
  assert.deepEqual(lintMultipleChoiceAnswerInSolution(mcQuestion(goodOptions, 'Because 3 + 4 = 7, so 7 is right. Then 17 is not.')), []);
  assert.match(lintMultipleChoiceAnswerInSolution(mcQuestion(goodOptions, 'The total is 17 or 70, or 0.7.')).join(), /has 7/, '7 is not found inside 17, 70 or 0.7');
  assert.deepEqual(lintMultipleChoiceAnswerInSolution(mcQuestion('<li data-why="A word reason.">Never</li><li data-correct>Always</li><li data-why="A word reason.">Sometimes</li>', 'It holds every time.')), []);
});

test('figure text must not say the multiple-choice answer, but may use the word inside another word', () => {
  const figure = (desc) => `<figure class="figure qfig"><svg><title>A picture</title><desc>${desc}</desc></svg></figure>`;
  const sin = '<li data-correct>sin</li><li data-why="Cosine is the wrong one.">cos</li><li data-why="Tangent is the wrong one.">tan</li>';
  assert.deepEqual(lintFigureDoesNotGiveMultipleChoiceAnswer(mcQuestion(sin, 'Use sin.', figure('A triangle with one side marked, and the angle is in the corner.'))), []);
  assert.match(lintFigureDoesNotGiveMultipleChoiceAnswer(mcQuestion(sin, 'Use sin.', figure('A triangle for which sin is the ratio to use.'))).join(), /says the right option "sin"/);
  assert.match(lintFigureDoesNotGiveMultipleChoiceAnswer(mcQuestion('<li data-why="Slopes, so longer.">Route A</li><li data-correct>Route B</li><li data-why="Slopes, so longer.">Route C</li>', 'Route B.', figure('Route B goes straight down.'))).join(), /Route B/);
  const routes = '<li data-why="Slopes, so longer.">Route A</li><li data-correct>Route B</li><li data-why="Slopes, so longer.">Route C</li>';
  assert.deepEqual(lintFigureDoesNotGiveMultipleChoiceAnswer(mcQuestion(routes, 'Route B.', figure('Three routes, labelled Route A, Route B and Route C, join P to the line.'))), [], 'a list naming every label is not an answer');
  assert.match(lintFigureDoesNotGiveMultipleChoiceAnswer(mcQuestion(routes, 'Route B.', figure('Route A and Route B join P to the line.'))).join(), /Route B/, 'naming only some labels, including the right one, still fires');
  assert.match(lintFigureDoesNotGiveMultipleChoiceAnswer(mcQuestion(routes, 'Route B.', figure('Only Route B is drawn in bold.'))).join(), /Route B/, 'naming only the right label still fires');
});

const typedQuestion = (qtext, answers, mode = 'exact') => `<div class="q" data-answers="${answers}" data-mode="${mode}"><p class="qtext">${qtext}</p><ol class="ladder"><li>One.</li><li>Two.</li></ol><div class="solution"><p>Done.</p></div></div>`;

test('exact-mode answers: simplest form must be exact mode and simplified; decimal places must match the key', () => {
  assert.deepEqual(lintExactModeAnswers(typedQuestion('Write 6/8 in its simplest form.', '3/4')), []);
  assert.match(lintExactModeAnswers(typedQuestion('Write 6/8 in its simplest form.', '3/4', 'value')).join(), /not data-mode exact/);
  assert.match(lintExactModeAnswers(typedQuestion('Write 6/8 in its simplest form.', '6/8')).join(), /not simplified/);
  assert.match(lintExactModeAnswers(typedQuestion('Write the ratio 4 : 6 in its simplest form.', '4:6')).join(), /not simplified/);
  assert.deepEqual(lintExactModeAnswers(typedQuestion('Round 3.456 to 2 decimal places.', '3.46')), []);
  assert.deepEqual(lintExactModeAnswers(typedQuestion('Round 3.996 to two decimal places.', '4.00')), []);
  assert.match(lintExactModeAnswers(typedQuestion('Round 3.996 to two decimal places.', '4')).join(), /asks for 2 decimal places but the key 4 has 0/);
  assert.match(lintExactModeAnswers(typedQuestion('Write 3.6 in pounds to 2 decimal places.', '3.6;&pound;3.60')).join(), /the key 3.6 has 1/);
  assert.deepEqual(lintExactModeAnswers(typedQuestion('What is the smallest number with 2 decimal places that rounds to 7.3 to 1 decimal place?', '7.25')), [], 'two mentions of decimal places: the question is about the shape of the answer, not a rounding instruction');
});

test('sentence length: a sentence over the limit is caught in a paragraph, a list item or a data-why; a decimal point does not end a sentence', () => {
  const words = (count) => Array.from({ length: count }, (_, index) => `word${index}`).join(' ');
  assert.deepEqual(lintSentenceLength(`<p>${words(MAX_SENTENCE_WORDS)}.</p>`), []);
  assert.match(lintSentenceLength(`<p>${words(MAX_SENTENCE_WORDS + 1)}.</p>`).join(), new RegExp(`${MAX_SENTENCE_WORDS + 1} words`));
  assert.equal(lintSentenceLength(`<ul><li>${words(MAX_SENTENCE_WORDS + 1)}.</li></ul>`).length, 1);
  assert.equal(lintSentenceLength(`<ul><li data-why="${words(MAX_SENTENCE_WORDS + 1)}.">x</li></ul>`).length, 1);
  assert.deepEqual(lintSentenceLength(`<p>${words(20)}. ${words(20)}.</p>`), [], 'two short sentences are fine');
  assert.deepEqual(lintSentenceLength(`<p>${words(18)} 3.5 ${words(16)}.</p>`), [], '3.5 is one token, not a sentence end');
  assert.equal(lintSentenceLength(`<p>${words(30)} {nb:3 &times; 6 + 8 = 26} ${words(8)}.</p>`).length, 1, 'symbols in a {nb:...} expression count as words only where they are readable tokens');
});

test('the known-faults matcher: an entry covers only its own lint, unit and text, and an unused entry is reported as stale', () => {
  const found = [{ lint: 'sentence-length', unit: 'y9-a', text: '51 words: By size: 9 of 1 by 1' }];
  assert.deepEqual(applyKnownFaults(found, [{ lint: 'sentence-length', unit: 'y9-a', contains: 'By size: 9 of 1' }]), { unknown: [], stale: [] });
  assert.equal(applyKnownFaults(found, [{ lint: 'sentence-length', unit: 'y9-b', contains: 'By size: 9 of 1' }]).unknown.length, 1);
  assert.equal(applyKnownFaults(found, [{ lint: 'exact-mode', unit: 'y9-a', contains: 'By size: 9 of 1' }]).unknown.length, 1);
  assert.equal(applyKnownFaults([], [{ lint: 'sentence-length', unit: 'y9-a', contains: 'By size' }]).stale.length, 1);
});
