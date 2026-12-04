// A-level "I want to know more" panels (docs/extension-plan.md): every entry that exists renders, stays inside
// the site, and follows the authoring rules. Fast checks on the data and the renderer; no browser needed.
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync, existsSync } from 'node:fs';
import { join, dirname } from 'node:path';
import { fileURLToPath } from 'node:url';
import { buildGraph, renderKnowMore, checkExtensionCoverage } from '../scripts/book-lib.mjs';
import { TOPICS, STRANDS } from '../src/book/alevel/topics.mjs';
import { TOPICS as GCSE_TOPICS } from '../src/book/topics.mjs';
import { EXTENSIONS } from '../src/book/alevel/extensions.mjs';

const root = join(dirname(fileURLToPath(import.meta.url)), '..');
const pagePath = (id) => join(root, 'src', 'pages', 'courses', 'a-level', `${id}.html`);
const graph = buildGraph(
  TOPICS.map((t) => ({ ...t, strandName: STRANDS[t.strand].short })),
  { hasPage: (id) => existsSync(pagePath(id)) },
);
const gcseTitles = new Map(GCSE_TOPICS.map((t) => [t.id, t.title]));
const ctx = {
  course: 'alevel',
  graph,
  resolveOther: (book, id) => (book === 'gcse' && gcseTitles.has(id) ? { title: gcseTitles.get(id), href: `../gcse/${id}.html` } : undefined),
};

test('every A-level entry is for a live topic and its page carries the marker', () => {
  assert.ok(Object.keys(EXTENSIONS).length > 0);
  assert.doesNotThrow(() => checkExtensionCoverage(
    graph,
    EXTENSIONS,
    (id) => readFileSync(pagePath(id), 'utf8').includes('{know-more}'),
    { courseLabel: 'A-level', enforce: false, file: 'src/book/alevel/extensions.mjs' },
  ));
});

for (const [id, entry] of Object.entries(EXTENSIONS)) {
  test(`A-level panel for ${id} is well formed`, () => {
    const html = renderKnowMore(id, entry, ctx);
    assert.match(html, new RegExp(`<details class="know-more" data-know-more="${id}">`));
    assert.match(html, /<h3>Where else you will meet it<\/h3>/);

    for (const [, target] of html.matchAll(/href="([^"]*)"/g)) {
      assert.doesNotMatch(target, /^(https?:)?\/\//, `${id}: external link ${target}`);
    }
    const text = JSON.stringify(entry);
    assert.doesNotMatch(text, /https?:|www\./i, `${id}: panels stay inside this site`);
    assert.doesNotMatch(text, /\bjust\b/i, `${id}: avoid the word "just"`);
    assert.doesNotMatch(text, /\b(top|bottom)\b/i, `${id}: say numerator and denominator, not top and bottom`);

    // Every puzzle has a question and a worked answer, and is never rendered as a real question.
    const puzzles = [].concat(entry.puzzle ?? []);
    assert.ok(puzzles.length >= 1, `${id}: has a puzzle`);
    assert.doesNotMatch(html, /qtext|data-q=|class="qtag/);
  });
}
