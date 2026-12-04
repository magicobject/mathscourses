// "I want to know more" panels (docs/gcse-extension-plan.md): every live GCSE topic has one,
// and each one is well formed. Fast checks on the data and the renderer; no browser needed.
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync, existsSync } from 'node:fs';
import { join, dirname } from 'node:path';
import { fileURLToPath } from 'node:url';
import { buildGraph, renderKnowMore, checkExtensionCoverage } from '../scripts/book-lib.mjs';
import { namesOnly } from '../scripts/know-more-lib.mjs';
import { TOPICS, STRANDS } from '../src/book/topics.mjs';
import { TOPICS as ALEVEL_TOPICS } from '../src/book/alevel/topics.mjs';
import { EXTENSIONS } from '../src/book/extensions.mjs';

const root = join(dirname(fileURLToPath(import.meta.url)), '..');
const pagePath = (id) => join(root, 'src', 'pages', 'courses', 'gcse', `${id}.html`);
const graph = buildGraph(
  TOPICS.map((t) => ({ ...t, strandName: STRANDS[t.strand].short })),
  { hasPage: (id) => existsSync(pagePath(id)) },
);
const alevelTitles = new Map(ALEVEL_TOPICS.map((t) => [t.id, t.title]));
const ctx = { course: 'gcse', graph, resolveOther: namesOnly({ alevel: alevelTitles }) };
const liveIds = [...graph.values()].filter((t) => t.status === 'live').map((t) => t.id);

const miniTopic = (id, status = 'live') => ({ id, title: id, strand: 'n', tier: 'F', status, needs: [] });

test('checkExtensionCoverage fails on a live topic with no entry, no marker, or an entry for a topic that is not live', () => {
  const g = buildGraph([miniTopic('a'), miniTopic('b', 'planned')], { hasPage: (id) => id === 'a' });
  assert.doesNotThrow(() => checkExtensionCoverage(g, { a: {} }, () => true));
  assert.throws(() => checkExtensionCoverage(g, {}, () => true), /live topic "a" has no entry/);
  assert.throws(() => checkExtensionCoverage(g, { a: {} }, () => false), /a\.html has no \{know-more\}/);
  assert.throws(() => checkExtensionCoverage(g, { a: {}, zzz: {} }, () => true), /"zzz" is not a live GCSE topic/);
  assert.throws(() => checkExtensionCoverage(g, { a: {}, b: {} }, () => true), /"b" is not a live GCSE topic/);
});

test('the real book: every live topic has an entry and a marker, and nothing else has an entry', () => {
  assert.ok(liveIds.length >= 43);
  assert.doesNotThrow(() => checkExtensionCoverage(graph, EXTENSIONS, (id) => readFileSync(pagePath(id), 'utf8').includes('{know-more}')));
});

for (const id of liveIds) {
  test(`panel for ${id} is well formed`, () => {
    const ext = EXTENSIONS[id];
    // renderKnowMore throws on an unknown or missing next/also/alevel id.
    const html = renderKnowMore(id, ext, ctx);
    assert.match(html, new RegExp(`<details class="know-more" data-know-more="${id}">`));

    for (const [, target] of html.matchAll(/href="([^"]*)"/g)) {
      assert.doesNotMatch(target, /^(https?:)?\/\//, `${id}: external link ${target}`);
      const targetId = target.replace(/\.html$/, '');
      assert.ok(liveIds.includes(targetId) && existsSync(pagePath(targetId)), `${id}: ${target} is not a live page`);
    }
    for (const nextId of Object.keys(ext.next ?? {})) assert.ok(liveIds.includes(nextId), `${id}: next ${nextId} is not live`);
    for (const a of ext.also ?? []) assert.ok(graph.has(a.id), `${id}: also ${a.id} unknown`);
    for (const a of ext.alevel ?? []) assert.ok(alevelTitles.has(a.id), `${id}: alevel ${a.id} unknown`);

    const text = JSON.stringify(ext);
    assert.doesNotMatch(text, /https?:|www\./i, `${id}: panels stay inside this site`);
    assert.doesNotMatch(text, /\bjust\b/i, `${id}: avoid the word "just"`);

    assert.ok(ext.puzzle, `${id}: has a puzzle`);
    assert.ok(ext.puzzle.q?.trim() && ext.puzzle.a?.trim(), `${id}: puzzle needs both q and a`);
    assert.match(html, /<h3>Something to try<\/h3>/);
  });
}
