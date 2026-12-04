// KS3 "I want to know more" panels, Year 7 autumn term (docs/extension-plan.md, batch 1): every unit of that term has an
// entry that renders, stays inside the site, follows the authoring rules, and has a puzzle. Fast checks; no browser.
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { loadUnits, buildUnitGraph, syllabusOrder, splitIntoTerms } from '../src/book/ks3/load.mjs';
import { TOPICS as GCSE_TOPICS } from '../src/book/topics.mjs';
import { renderKnowMore } from '../scripts/know-more-lib.mjs';

const units = await loadUnits();
const graph = await buildUnitGraph(units);
const gcseTitles = new Map(GCSE_TOPICS.map((t) => [t.id, t.title]));
const ctx = {
  course: 'ks3',
  graph,
  resolveOther: (book, id) => (book === 'gcse' && gcseTitles.has(id) ? { title: gcseTitles.get(id), href: `../gcse/${id}.html` } : undefined),
};
const year7Autumn = splitIntoTerms(syllabusOrder().filter((id) => id.startsWith('y7-')))[0];

test('Year 7 autumn term has 11 units, each with a panel and a {know-more} marker on its page', () => {
  assert.equal(year7Autumn.length, 11);
  for (const id of year7Autumn) {
    const unit = units.find((candidate) => candidate.id === id);
    assert.ok(unit.more, `${id} has no more.mjs`);
    assert.ok(readFileSync(unit.pageFile, 'utf8').includes('{know-more}'), `${id} page has no {know-more}`);
  }
});

for (const id of year7Autumn) {
  test(`KS3 panel for ${id} is well formed`, () => {
    const entry = units.find((candidate) => candidate.id === id).more;
    const html = renderKnowMore(id, entry, ctx);
    assert.match(html, new RegExp(`<details class="know-more" data-know-more="${id}">`));
    assert.match(html, /<h3>Going deeper<\/h3>/);
    assert.match(html, /<h3>Where else you will meet it<\/h3>/);
    assert.match(html, /<h3>Something to try<\/h3>/);
    assert.doesNotMatch(html, /qtext|data-q=|class="qtag/, 'a puzzle is never marked up as a question');
    for (const [, target] of html.matchAll(/href="([^"]*)"/g)) assert.doesNotMatch(target, /^(https?:)?\/\//, `${id}: external link ${target}`);

    const text = JSON.stringify(entry);
    assert.doesNotMatch(text, /https?:|www\./i, `${id}: panels stay inside this site`);
    assert.doesNotMatch(text, /\bjust\b/i, `${id}: avoid the word "just"`);
    assert.doesNotMatch(text, /\b(top|bottom)\b/i, `${id}: say numerator and denominator, not top and bottom`);
    assert.doesNotMatch(text, /!/, `${id}: no exclamation marks`);
    assert.doesNotMatch(text, /[^\x20-\x7e]/, `${id}: source is plain ASCII (use entities)`);
    assert.doesNotMatch(text, /\d{9,}/, `${id}: no very long numbers (they overflow a 320px screen)`);
  });
}
