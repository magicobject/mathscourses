// "I want to know more" panels for every course (docs/extension-plan.md): the shared renderer, its per-course profiles,
// the coverage check, the build helpers and the places a panel must stay out of (questions, audio, print).
// The GCSE snapshot is the guard for the refactor that made the renderer course-aware: GCSE output must not change.
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync, existsSync, mkdtempSync, writeFileSync, rmSync } from 'node:fs';
import { join, dirname } from 'node:path';
import { tmpdir } from 'node:os';
import { fileURLToPath } from 'node:url';
import { buildGraph, countQuestions, addQuestionIds } from '../scripts/book-lib.mjs';
import { renderKnowMore, checkExtensionCoverage, expandKnowMore, namesOnly } from '../scripts/know-more-lib.mjs';
import { loadMore, keepTogether } from '../scripts/book-build-lib.mjs';
import { speechUnits } from '../public/js/book-audio.mjs';
import { TOPICS, STRANDS } from '../src/book/topics.mjs';
import { TOPICS as ALEVEL_TOPICS } from '../src/book/alevel/topics.mjs';
import { EXTENSIONS } from '../src/book/extensions.mjs';
import { EXTENSIONS as ALEVEL_EXTENSIONS, ENFORCE_COVERAGE as ALEVEL_ENFORCE_COVERAGE } from '../src/book/alevel/extensions.mjs';

const root = join(dirname(fileURLToPath(import.meta.url)), '..');
const read = (path) => readFileSync(join(root, path), 'utf8');

// ---------- GCSE output is unchanged ----------

test('GCSE panels render byte-for-byte as they did before the renderer became course-aware', () => {
  const graph = buildGraph(
    TOPICS.map((t) => ({ ...t, strandName: STRANDS[t.strand].short })),
    { hasPage: (id) => existsSync(join(root, 'src/pages/courses/gcse', `${id}.html`)) },
  );
  const ctx = { course: 'gcse', graph, resolveOther: namesOnly({ alevel: new Map(ALEVEL_TOPICS.map((t) => [t.id, t.title])) }) };
  const expected = JSON.parse(read('test-unit/fixtures/know-more-gcse-snapshot.json'));
  assert.deepEqual(Object.keys(expected), ['pythagoras', 'fractions', 'sequences']);
  for (const [id, html] of Object.entries(expected)) {
    assert.equal(renderKnowMore(id, EXTENSIONS[id], ctx), html, `${id} panel changed`);
  }
});

// ---------- small graphs for the other courses ----------

const node = (id, needs = [], extra = {}) => ({ id, title: `Title of ${id}`, strand: 'n', status: 'live', needs, ...extra });
const graphOf = (nodes) => buildGraph(nodes);
const gcseSite = (id) => (id === 'gcse-topic' ? { title: 'GCSE topic', href: '../gcse/gcse-topic.html' } : id === 'gcse-hidden' ? { title: 'GCSE hidden' } : undefined);
const resolveOther = (book, id) => (book === 'gcse' ? gcseSite(id) : book === 'ks3' && id === 'y7-unit' ? { title: 'A Year 7 unit', href: '../ks3/y7-unit.html' } : undefined);

const SUBJECTS = [{ subject: 'Music', note: 'Rhythm is fractions.' }];

test('A-level profile: subtitle, next, plain-text further and university, optional GCSE back-link', () => {
  const graph = graphOf([node('a'), node('b', ['a']), node('c', ['a'])]);
  const ctx = { course: 'alevel', graph, resolveOther };
  const html = renderKnowMore('a', {
    deeper: '<p>Deeper.</p>',
    next: { b: 'builds on it.' },
    further: [{ name: 'Matrices', why: 'a Further Maths idea.' }],
    university: [{ name: 'Analysis', why: 'made rigorous.' }],
    subjects: SUBJECTS,
    puzzle: { q: 'Try this.', a: 'Like so.' },
    gcse: [{ id: 'gcse-topic', why: 'you met it at GCSE.' }, { id: 'gcse-hidden', why: 'and this.' }],
  }, ctx);
  assert.match(html, /<span class="know-more-sub">Beyond the specification<\/span>/);
  assert.match(html, /<a href="b\.html">Title of b<\/a> &ndash; builds on it\./);
  assert.doesNotMatch(html, /Title of c/, 'next may name a subset of what is unlocked');
  assert.match(html, /<li>Matrices &ndash; a Further Maths idea\.<\/li>/);
  assert.match(html, /<li>Analysis &ndash; made rigorous\.<\/li>/);
  assert.match(html, /<a href="\.\.\/gcse\/gcse-topic\.html">GCSE topic<\/a>/);
  assert.match(html, /<li>GCSE hidden &ndash; and this\.<\/li>/, 'a book without a page is named, not linked');
  // The optional back-link and the optional sections can be left out.
  const lean = renderKnowMore('a', { deeper: '<p>D.</p>', subjects: SUBJECTS }, ctx);
  assert.doesNotMatch(lean, /know-more-gcse|know-more-further|know-more-university|know-more-leads/);
});

test('A-level profile: further and university are plain text with no links; unknown or foreign fields throw', () => {
  const ctx = { course: 'alevel', graph: graphOf([node('a'), node('b', ['a'])]), resolveOther };
  const base = { deeper: '<p>D.</p>', subjects: SUBJECTS };
  assert.throws(() => renderKnowMore('a', { ...base, further: [{ name: '<a href="x.html">X</a>', why: 'y' }] }, ctx), /plain text/);
  assert.throws(() => renderKnowMore('a', { ...base, university: [{ name: 'X', why: '<a href="https://example.org">y</a>' }] }, ctx), /plain text/);
  assert.throws(() => renderKnowMore('a', { ...base, next: { zzz: 'no' } }, ctx), /does not unlock/);
  assert.throws(() => renderKnowMore('a', { ...base, gcse: [{ id: 'nope', why: 'x' }] }, ctx), /unknown gcse topic "nope"/);
  assert.throws(() => renderKnowMore('a', { ...base, wonder: 'x' }, ctx), /"wonder" is not a field of alevel panels/);
  assert.throws(() => renderKnowMore('a', { subjects: SUBJECTS }, ctx), /needs "deeper"/);
});

test('KS3 profile: next, GCSE links that agree with leadsTo, no A-level field', () => {
  const graph = graphOf([node('y7-a', [], { leadsTo: ['gcse-topic'] }), node('y7-b', ['y7-a'])]);
  const ctx = { course: 'ks3', graph, resolveOther };
  const html = renderKnowMore('y7-a', {
    deeper: '<p>D.</p>',
    next: { 'y7-b': 'comes next.' },
    gcse: [{ id: 'gcse-topic', why: 'is the GCSE version.' }],
    subjects: SUBJECTS,
    puzzle: { q: 'Q.', a: 'A.' },
  }, ctx);
  assert.match(html, /<a href="y7-b\.html">Title of y7-b<\/a>/);
  assert.match(html, /<a href="\.\.\/gcse\/gcse-topic\.html">GCSE topic<\/a>/);
  assert.throws(() => renderKnowMore('y7-a', { deeper: '<p>D.</p>', subjects: SUBJECTS, gcse: [{ id: 'gcse-hidden', why: 'x' }] }, ctx), /not in this unit's leadsTo/);
  assert.throws(() => renderKnowMore('y7-a', { deeper: '<p>D.</p>', subjects: SUBJECTS, alevel: [{ id: 'x', why: 'y' }] }, ctx), /"alevel" is not a field of ks3 panels/);
});

test('KS2 profile: wonder, puzzles (one or several, with hints), next, KS3 names, everyday; no A-level or GCSE keys', () => {
  const graph = graphOf([node('y5-a'), node('y6-b', ['y5-a'])]);
  const ctx = { course: 'ks2', graph, resolveOther };
  const html = renderKnowMore('y5-a', {
    wonder: '<p>I wonder how big a million is.</p>',
    puzzle: [{ q: 'First.', hint: 'Count in tens.', a: 'Ten.' }, { q: 'Second.', a: 'Twenty.' }],
    next: { 'y6-b': 'is the next mission.' },
    ks3: [{ id: 'y7-unit', why: 'goes further.' }],
    everyday: [{ where: 'At the shops', note: 'prices use it.' }],
  }, ctx);
  assert.match(html, /<span class="know-more-sub">Extra puzzles for curious minds<\/span>/);
  assert.match(html, /<h3>Some puzzles to try<\/h3>/);
  assert.equal([...html.matchAll(/know-more-hint/g)].length, 1, 'only the puzzle with a hint gets a hint box');
  assert.match(html, /<h3>In secondary school<\/h3>/);
  assert.match(html, /<a href="\.\.\/ks3\/y7-unit\.html">A Year 7 unit<\/a>/);
  assert.match(html, /<li>At the shops: prices use it\.<\/li>/);
  const single = renderKnowMore('y5-a', { wonder: '<p>W.</p>', puzzle: { q: 'Q.', a: 'A.' } }, ctx);
  assert.match(single, /<h3>Something to try<\/h3>/);
  assert.throws(() => renderKnowMore('y5-a', { wonder: '<p>W.</p>' }, ctx), /needs "puzzle"/);
  assert.throws(() => renderKnowMore('y5-a', { puzzle: { q: 'Q.', a: 'A.' } }, ctx), /needs "wonder"/);
  assert.throws(() => renderKnowMore('y5-a', { wonder: 'w', puzzle: [], }, ctx), /needs at least one puzzle/);
  assert.throws(() => renderKnowMore('y5-a', { wonder: 'w', puzzle: { q: 'Q.', a: '' } }, ctx), /needs "q" and "a"/);
  for (const key of ['alevel', 'gcse', 'deeper', 'subjects']) {
    assert.throws(() => renderKnowMore('y5-a', { wonder: 'w', puzzle: { q: 'Q.', a: 'A.' }, [key]: [] }, ctx), new RegExp(`"${key}" is not a field of ks2 panels`));
  }
  assert.throws(() => renderKnowMore('y5-a', { wonder: 'w', puzzle: { q: 'Q.', a: 'A.' }, ks3: [{ id: 'y9-unknown', why: 'x' }] }, ctx), /unknown ks3 topic/);
});

test('an unknown course or an id that is not in the graph throws', () => {
  const graph = graphOf([node('a')]);
  assert.throws(() => renderKnowMore('a', {}, { course: 'ks9', graph }), /unknown course/);
  assert.throws(() => renderKnowMore('zzz', {}, { course: 'ks2', graph }), /not a topic of the ks2 book/);
});

// ---------- a panel is not a question ----------

test('a panel never carries question markup, and adds nothing to a page\'s question count or ids', () => {
  const graph = graphOf([node('y5-a')]);
  const panel = renderKnowMore('y5-a', { wonder: '<p>W.</p>', puzzle: [{ q: 'Q one.', hint: 'H.', a: 'A.' }, { q: 'Q two.', a: 'B.' }] }, { course: 'ks2', graph, resolveOther });
  assert.doesNotMatch(panel, /qtext|qtag|data-q|class="q"|class="q /);
  assert.equal(countQuestions(panel), 0);
  const page = '<main><div class="q"><p class="qtext">One?</p></div>\n{know-more}\n<div class="q"><p class="qtext">Two?</p></div></main>';
  const withPanel = expandKnowMore(page, { entry: {}, render: () => panel, where: 'page' });
  assert.equal(countQuestions(withPanel), countQuestions(page));
  const questionIds = (html) => [...addQuestionIds(html, 'p').matchAll(/data-qid="([^"]+)"/g)].map((m) => m[1]);
  assert.deepEqual(questionIds(withPanel), ['p-1', 'p-2']);
  assert.deepEqual(questionIds(withPanel), questionIds(page));
});

test('no panel in any course produces an external link', () => {
  const graph = graphOf([node('a'), node('b', ['a'], { leadsTo: ['gcse-topic'] })]);
  const outputs = [
    renderKnowMore('a', { deeper: 'd', subjects: SUBJECTS, gcse: [{ id: 'gcse-topic', why: 'w' }], next: { b: 'n' } }, { course: 'alevel', graph, resolveOther }),
    renderKnowMore('b', { deeper: 'd', subjects: SUBJECTS, gcse: [{ id: 'gcse-topic', why: 'w' }] }, { course: 'ks3', graph, resolveOther }),
    renderKnowMore('a', { wonder: 'w', puzzle: { q: 'q', a: 'a' }, ks3: [{ id: 'y7-unit', why: 'w' }] }, { course: 'ks2', graph, resolveOther }),
  ];
  for (const html of outputs) {
    for (const [, target] of html.matchAll(/href="([^"]*)"/g)) assert.doesNotMatch(target, /^(https?:)?\/\//, target);
  }
});

// ---------- coverage ----------

test('checkExtensionCoverage with enforce:false validates the entries that exist but does not require every topic to have one', () => {
  const g = buildGraph([node('a'), node('b'), node('c', [], { status: 'planned' })], { hasPage: (id) => id !== 'c' });
  const hasMarker = (id) => id === 'a';
  const opts = { courseLabel: 'KS2', enforce: false, file: 'more.mjs' };
  assert.doesNotThrow(() => checkExtensionCoverage(g, {}, () => false, opts), 'no entries at all is fine while not enforced');
  assert.doesNotThrow(() => checkExtensionCoverage(g, { a: {} }, hasMarker, opts), 'b has no entry and that is allowed');
  assert.throws(() => checkExtensionCoverage(g, { a: {}, b: {} }, hasMarker, opts), /b\.html has no \{know-more\}/);
  assert.throws(() => checkExtensionCoverage(g, { a: {} }, () => true, opts), /b\.html has \{know-more\} but no entry in more\.mjs/);
  assert.throws(() => checkExtensionCoverage(g, { a: {}, c: {} }, hasMarker, opts), /"c" is not a live KS2 topic/);
  assert.throws(() => checkExtensionCoverage(g, { a: {} }, hasMarker, { ...opts, enforce: true }), /live topic "b" has no entry in more\.mjs/);
});

test('the A-level coverage flag is on: every live A-level topic has a panel, and every panel is for a live topic', () => {
  assert.equal(ALEVEL_ENFORCE_COVERAGE, true);
  const liveIds = new Set(ALEVEL_TOPICS.filter((topic) => topic.status === 'live').map((topic) => topic.id));
  for (const id of Object.keys(ALEVEL_EXTENSIONS)) assert.ok(liveIds.has(id), `${id} is not a live A-level topic`);
  for (const id of liveIds) assert.ok(ALEVEL_EXTENSIONS[id], `live A-level topic ${id} has no panel`);
});

test('the KS3 coverage flag is on: every live KS3 unit has a more.mjs and a {know-more} marker', async () => {
  const { loadUnits, ENFORCE_KNOW_MORE: ks3Enforced } = await import('../src/book/ks3/load.mjs');
  assert.equal(ks3Enforced, true);
  const liveUnits = (await loadUnits()).filter((unit) => unit.status === 'live');
  assert.ok(liveUnits.length > 0);
  for (const unit of liveUnits) {
    assert.ok(unit.more, `live KS3 unit ${unit.id} has no more.mjs`);
    assert.ok(readFileSync(unit.pageFile, 'utf8').includes('{know-more}'), `live KS3 unit ${unit.id} has no {know-more} marker`);
  }
});

test('the KS2 coverage flag is on: every live KS2 mission has a more.mjs and a {know-more} marker', async () => {
  const { loadMissions, ENFORCE_KNOW_MORE: ks2Enforced } = await import('../src/book/ks2/load.mjs');
  assert.equal(ks2Enforced, true);
  const liveMissions = (await loadMissions()).filter((mission) => mission.status === 'live');
  assert.ok(liveMissions.length > 0);
  for (const mission of liveMissions) {
    assert.ok(mission.more, `live KS2 mission ${mission.id} has no more.mjs`);
    assert.ok(readFileSync(mission.pageFile, 'utf8').includes('{know-more}'), `live KS2 mission ${mission.id} has no {know-more} marker`);
  }
});

test('expandKnowMore: marker and entry must come as a pair, once', () => {
  const run = (html, entry) => expandKnowMore(html, { entry, render: () => '<details></details>', where: 'p', entryFile: 'e.mjs' });
  assert.equal(run('<p>x</p>', undefined), '<p>x</p>');
  assert.equal(run('<p>x</p>{know-more}', {}), '<p>x</p><details></details>');
  assert.throws(() => run('{know-more}', undefined), /\{know-more\} with no entry in e\.mjs/);
  assert.throws(() => run('<p>x</p>', {}), /has an entry in e\.mjs but no \{know-more\}/);
  assert.throws(() => run('{know-more}{know-more}', {}), /appears 2 times/);
});

test('loadMore reads MORE from a folder\'s more.mjs, and a folder without one has none', async () => {
  const folder = mkdtempSync(join(tmpdir(), 'wm-more-'));
  try {
    assert.equal(await loadMore(folder, 'y5-a'), undefined);
    writeFileSync(join(folder, 'more.mjs'), 'export const MORE = { wonder: "w" };\n');
    assert.deepEqual(await loadMore(folder, 'y5-a'), { wonder: 'w' });
  } finally {
    rmSync(folder, { recursive: true, force: true });
  }
  // A new folder, because node caches a module by its path.
  const wrongFolder = mkdtempSync(join(tmpdir(), 'wm-more-'));
  try {
    writeFileSync(join(wrongFolder, 'more.mjs'), 'export const NOT_MORE = 1;\n');
    await assert.rejects(() => loadMore(wrongFolder, 'y5-a'), /must export MORE/);
  } finally {
    rmSync(wrongFolder, { recursive: true, force: true });
  }
});

// ---------- the places a panel must stay out of ----------

test('Listen never reads a panel: speechUnits skips anything inside .know-more', () => {
  const inPanel = { closest: (selector) => (selector === '.know-more' ? {} : null) };
  assert.deepEqual(speechUnits({ querySelectorAll: () => [inPanel] }), []);
});

test('the audio review tool skips panels too', () => {
  assert.match(read('scripts/book-audio.mjs'), /\.filter\(\(node\) => !node\.closest\('\.know-more'\)\)/);
});

test('panel styles and the print rule are in book.css, which KS2, KS3 and A-level pages all load', () => {
  const css = read('public/css/book.css');
  assert.match(css, /\.know-more\{[^}]*border:/);
  assert.match(css, /\.know-more-hint/);
  assert.match(css, /@media print\{\.know-more\{display:none !important;\}\}/);
  for (const script of ['build-ks2.mjs', 'build-ks3.mjs', 'build-alevel.mjs']) {
    assert.match(read(`scripts/${script}`), /extraCss: \[[^\]]*'css\/book\.css'/, `${script} loads book.css`);
  }
});

test('the print and Word pipelines leave panels out: the walker skips whatever print CSS hides, and that includes .know-more', () => {
  const walker = read('scripts/print/walker-page.js');
  assert.match(walker, /getComputedStyle\(el\)\.display === 'none'/);
});

// ---------- review fixes ----------

test('a panel rejects any off-site link or source hidden in an author field, in every course', () => {
  const graph = graphOf([node('a'), node('b', ['a'], { leadsTo: ['gcse-topic'] })]);
  const bad = ['<a href="https://example.org">x</a>', '<a href=\'//example.org\'>x</a>', '<a href="mailto:a@b.c">x</a>', '<a href="javascript:alert(1)">x</a>', '<img src="http://example.org/i.png">', '<a href = "HTTPS://example.org">x</a>'];
  const ks2 = (wonder) => renderKnowMore('a', { wonder, puzzle: { q: 'q', a: 'a' } }, { course: 'ks2', graph, resolveOther });
  const gcse = (deeper) => renderKnowMore('a', { deeper, subjects: SUBJECTS, next: { b: 'n' } }, { course: 'gcse', graph, resolveOther });
  for (const link of bad) {
    assert.throws(() => ks2(`<p>${link}</p>`), /leaves it/, link);
    assert.throws(() => gcse(`<p>${link}</p>`), /leaves it/, link);
  }
  assert.throws(() => renderKnowMore('a', { wonder: 'w', puzzle: { q: 'q', hint: '<a href="https://example.org">h</a>', a: 'a' } }, { course: 'ks2', graph, resolveOther }), /leaves it/);
  assert.throws(() => renderKnowMore('a', { wonder: 'w', puzzle: { q: 'q', a: 'a' }, everyday: [{ where: 'w', note: '<a href="https://example.org">n</a>' }] }, { course: 'ks2', graph, resolveOther }), /leaves it/);
  assert.doesNotThrow(() => ks2('<p>See <a href="y5-b.html">another mission</a> and <a href="../ks3/y7-unit.html#top">a unit</a>.</p>'));
});

test('an enforced KS3 coverage check ignores the KS2 stub nodes and passes when every KS3 unit has an entry', async () => {
  const { loadUnits, buildUnitGraph } = await import('../src/book/ks3/load.mjs');
  const units = await loadUnits();
  const graph = await buildUnitGraph(units);
  const stubs = [...graph.values()].filter((t) => t.strand === 'ks2');
  assert.ok(stubs.length > 0 && stubs.every((t) => t.status === 'live'), 'the KS3 graph holds live KS2 stubs');
  const live = units.filter((u) => u.status === 'live');
  const entries = Object.fromEntries(live.map((u) => [u.id, {}]));
  const liveIds = new Set(live.map((u) => u.id));
  assert.doesNotThrow(() => checkExtensionCoverage(graph, entries, (id) => liveIds.has(id), { courseLabel: 'KS3', enforce: true, file: 'more.mjs' }));
  assert.throws(() => checkExtensionCoverage(graph, { ...entries, [stubs[0].id]: {} }, (id) => liveIds.has(id), { courseLabel: 'KS3', enforce: true }), /is not a live KS3 topic/);
});

// ---------- {nb:...} ----------

test('keepTogether turns the spaces of a short expression into non-breaking spaces, and leaves {frac:...} alone', () => {
  assert.equal(keepTogether('<p>{nb:n + 3}</p>'), '<p><span class="m">n&nbsp;+&nbsp;3</span></p>');
  assert.equal(keepTogether('{nb:x = {frac:1/2}}'), '<span class="m">x&nbsp;=&nbsp;{frac:1/2}</span>');
});

test('keepTogether never touches a space inside a tag (a fraction wrapped with its punctuation inside {nb:...})', () => {
  const wrapped = '<span class="keep-together">{frac:1/2}.</span>';
  const html = keepTogether(`{nb:x = ${wrapped}}`);
  assert.ok(html.includes(wrapped), html);
  assert.doesNotMatch(html, /<span&nbsp;/);
});
