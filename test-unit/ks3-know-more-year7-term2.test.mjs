// KS3 Year 7, term 2: the "I want to know more" panels (docs/extension-plan.md). Every unit of the term has a panel
// that renders, follows the wording rules, and has a puzzle that is not a copy of a question on the page.
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { loadUnits, buildUnitGraph, syllabusOrder, splitIntoTerms } from '../src/book/ks3/load.mjs';
import { renderKnowMore } from '../scripts/book-lib.mjs';
import { TOPICS as GCSE_TOPICS } from '../src/book/topics.mjs';

const units = await loadUnits();
const graph = await buildUnitGraph(units);
const gcseTitles = new Map(GCSE_TOPICS.map((topic) => [topic.id, topic.title]));
const context = {
  course: 'ks3',
  graph,
  resolveOther: (book, id) => (book === 'gcse' && gcseTitles.has(id) ? { title: gcseTitles.get(id), href: `../gcse/${id}.html` } : undefined),
};

const year7TermTwoIds = splitIntoTerms(syllabusOrder().filter((id) => id.startsWith('y7-')))[1];

test('Year 7 term 2 is the 11 units the panels were written for', () => {
  assert.equal(year7TermTwoIds.length, 11);
});

for (const id of year7TermTwoIds) {
  test(`${id}: the panel renders and follows the wording rules`, () => {
    const unit = units.find((candidate) => candidate.id === id);
    assert.ok(unit.more, `${id} has a more.mjs`);
    assert.ok(readFileSync(unit.pageFile, 'utf8').includes('{know-more}'), `${id} page has {know-more}`);

    const html = renderKnowMore(id, unit.more, context);
    assert.match(html, /<h3>Where else you will meet it<\/h3>/);
    assert.match(html, /<h3>Something to try<\/h3>|<h3>Some puzzles to try<\/h3>/);
    assert.doesNotMatch(html, /qtext|data-q=|class="qtag/);
    assert.doesNotMatch(html, /<p>\s*<p[\s>]/, 'no paragraph nested inside a paragraph');
    assert.doesNotMatch(html, /(?<!keep-together">)\{frac:[^}]+\}[,.;:!?)]/, 'a fraction is wrapped together with the punctuation after it');
    assert.match(html, /<h3>Coming up<\/h3>/);

    const text = JSON.stringify(unit.more);
    assert.doesNotMatch(text, /https?:|www\./i, 'panels stay inside this site');
    assert.doesNotMatch(text, /\bjust\b/i, 'avoid the word "just"');
    assert.doesNotMatch(text, /\b(top|bottom)\b/i, 'say numerator and denominator, not top and bottom');
  });

  test(`${id}: the puzzle is not the page's Challenge question`, () => {
    const unit = units.find((candidate) => candidate.id === id);
    const page = readFileSync(unit.pageFile, 'utf8');
    const challenges = [...page.matchAll(/qtag-challenge">[^<]*<\/span>(.*?)<\/p>/gs)].map((match) => match[1].replace(/<[^>]+>/g, ' ').replace(/\s+/g, ' ').trim());
    assert.ok(challenges.length > 0, 'the page has a Challenge question to compare with');
    for (const puzzle of [].concat(unit.more.puzzle)) {
      const puzzleText = puzzle.q.replace(/<[^>]+>/g, ' ').replace(/\s+/g, ' ').trim();
      for (const challenge of challenges) assert.notEqual(puzzleText, challenge);
    }
  });
}
