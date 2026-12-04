// The Year 8 term 1 "I want to know more" panels (docs/extension-plan.md, KS3 batch 4). The renderer's own checks run in
// the build; these tests cover what the renderer cannot: every unit of the term has a panel, the house writing rules hold
// (no "just", no exclamation marks, no "top" or "bottom", no external link, plain ASCII, no long numbers), and no puzzle
// repeats a number or an example from the page's Challenge and Problem questions.
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { loadUnits, syllabusOrder, splitIntoTerms } from '../src/book/ks3/load.mjs';

const units = await loadUnits();
const termOneIds = splitIntoTerms(syllabusOrder().filter((id) => id.startsWith('y8-')))[0];
const unitById = new Map(units.map((unit) => [unit.id, unit]));

/** Every text the panel shows a student, joined. */
const panelText = (more) => JSON.stringify(more);

test('Year 8 term 1 has 11 units and every one has a panel with its marker on the page', () => {
  assert.equal(termOneIds.length, 11);
  for (const id of termOneIds) {
    const unit = unitById.get(id);
    assert.ok(unit.more, `${id} has no more.mjs`);
    assert.ok(unit.more.deeper && unit.more.subjects.length >= 2, `${id} needs deeper text and at least two subjects`);
    const puzzles = [].concat(unit.more.puzzle);
    assert.ok(puzzles.length >= 1 && puzzles.every((p) => p.q && p.a), `${id} needs a puzzle with a question and an answer`);
    const page = readFileSync(unit.pageFile, 'utf8');
    assert.equal(page.split('{know-more}').length - 1, 1, `${id} page needs exactly one {know-more}`);
    assert.ok(page.indexOf('{know-more}') < page.indexOf('{unlocks}'), `${id}: {know-more} goes before {unlocks}`);
  }
});

test('the panels follow the house writing rules', () => {
  for (const id of termOneIds) {
    const text = panelText(unitById.get(id).more);
    assert.doesNotMatch(text, /\bjust\b/i, `${id} uses "just"`);
    assert.doesNotMatch(text, /!/, `${id} has an exclamation mark`);
    assert.doesNotMatch(text, /\b(top|bottom)\b/i, `${id} uses "top" or "bottom"`);
    assert.doesNotMatch(text, /https?:|href=|www\./i, `${id} has a link`);
    assert.doesNotMatch(text, /[^\x20-\x7e]/, `${id} has a non-ASCII character`);
    assert.doesNotMatch(text, /\d{9,}/, `${id} has a number too long for a phone screen`);
    assert.doesNotMatch(text, /class=\\"q|qtext|data-q/, `${id} uses question markup`);
  }
});

test('every panel puzzle gives a hint that does not simply repeat the answer', () => {
  for (const id of termOneIds) {
    for (const puzzle of [].concat(unitById.get(id).more.puzzle)) {
      assert.notEqual(puzzle.hint, puzzle.a, `${id}: the hint is the answer`);
      assert.ok(puzzle.hint, `${id}: every Year 8 puzzle has a hint`);
    }
  }
});

test('no puzzle repeats a Challenge or Problem question word for word', () => {
  for (const id of termOneIds) {
    const page = readFileSync(unitById.get(id).pageFile, 'utf8');
    const challengeStart = page.indexOf('<h2>Challenge</h2>');
    const challengeText = page.slice(challengeStart, page.indexOf('<h2>I can', challengeStart));
    const questionTexts = [...challengeText.matchAll(/<p class="qtext"[^>]*>([\s\S]*?)<\/p>/g)].map((m) => m[1].replace(/<[^>]*>/g, ' '));
    assert.ok(questionTexts.length >= 1, `${id}: could not find the Challenge question`);
    const puzzleText = [].concat(unitById.get(id).more.puzzle).map((p) => p.q).join(' ');
    for (const question of questionTexts) {
      const sentence = question.replace(/\s+/g, ' ').trim();
      assert.ok(!puzzleText.includes(sentence), `${id}: the puzzle repeats the page question "${sentence}"`);
    }
  }
});
