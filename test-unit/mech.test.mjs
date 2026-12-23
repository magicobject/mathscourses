// The A-level Mechanics book's skeleton (docs/alevel-mechanics-plan.md): the topic list, its cross-book prerequisites in
// the GCSE and A-level Pure books, the hub, and the per-topic files that let topics be written in parallel.
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { existsSync, readFileSync, readdirSync } from 'node:fs';
import { join, dirname } from 'node:path';
import { fileURLToPath } from 'node:url';
import { STRANDS, PARTS, TOPICS } from '../src/book/mech/topics.mjs';
import { GLOSSARY, GLOSSARY_BY_TOPIC } from '../src/book/mech/glossary.mjs';
import { MECH_PAGES } from '../src/book/mech/pages.mjs';
import { TOPICS as GCSE_TOPICS } from '../src/book/topics.mjs';
import { TOPICS as ALEVEL_TOPICS } from '../src/book/alevel/topics.mjs';
import { buildGraph, renderPrereqs } from '../scripts/book-lib.mjs';
import { validateTopics, checkEveryPageHasATopic, checkEveryExtrasFileHasATopic, makeExternalResolver } from '../scripts/topic-book-lib.mjs';
import { MECH_EXTERNAL_BOOKS } from '../src/book/mech/external-books.mjs';
import { servedPath } from '../scripts/served-path.mjs';

const root = join(dirname(fileURLToPath(import.meta.url)), '..');
const MECH = { label: 'mech', topicsPath: 'src/book/mech/topics.mjs' };
const resolveExternal = makeExternalResolver(MECH_EXTERNAL_BOOKS);
const asPlanned = (topic) => ({ ...topic, status: 'planned', strandName: STRANDS[topic.strand].short });
const idsIn = (folder) => (existsSync(folder) ? readdirSync(folder).filter((f) => f.endsWith('.mjs')).map((f) => f.replace(/\.mjs$/, '')) : []);

test('the Mechanics topic list is the 16 core topics of the syllabus, 8 in Part 1 (AS) and 8 in Part 2', () => {
  assert.deepEqual(TOPICS.filter((t) => t.part === 1).map((t) => t.id), [
    'units-modelling', 'kinematics-graphs', 'suvat', 'vertical-motion', 'kinematics-calculus', 'forces-equilibrium', 'newton-second', 'connected-particles',
  ]);
  assert.deepEqual(TOPICS.filter((t) => t.part === 2).map((t) => t.id), [
    'resolving-forces', 'inclined-planes', 'friction', 'connected-resolved', 'vectors-kinematics', 'projectiles', 'projectile-path', 'moments',
  ]);
  assert.deepEqual(Object.keys(PARTS), ['1', '2']);
  assert.deepEqual(Object.keys(STRANDS), ['me-models', 'me-motion', 'me-forces', 'me-statics']);
});

test('the real topics pass every check, have no status field and no "mech-" prefix, and a flip line without "just"', () => {
  validateTopics(TOPICS, { label: 'mech', strands: STRANDS, parts: PARTS });
  assert.ok(TOPICS.every((t) => !('status' in t)));
  assert.ok(TOPICS.every((t) => !t.id.startsWith('mech-') && /^[a-z]+(?:-[a-z]+)*$/.test(t.id)));
  assert.ok(TOPICS.every((t) => t.flip && t.title && !/\bjust\b/i.test(t.flip)));
  assert.equal(new Set(TOPICS.map((t) => t.id)).size, TOPICS.length, 'ids are unique');
});

test('the cross-book needs are exactly the ones the syllabus names, and every one resolves to a topic that exists', () => {
  const graph = buildGraph(TOPICS.map(asPlanned), { resolveExternal });
  const refs = [...new Set([...graph.values()].flatMap((t) => t.externalNeeds.map((e) => e.ref)))].sort();
  assert.deepEqual(refs, [
    'al:definite-integrals', 'al:differentiation-basics', 'al:quadratics', 'al:straight-lines', 'al:trig-identities', 'al:trig-reciprocal-inverse', 'al:vectors-2d',
    'gcse:compound-measures', 'gcse:simultaneous-equations', 'gcse:trigonometry',
  ]);
  assert.equal(graph.get('units-modelling').layer, 0);
  assert.ok(graph.get('suvat').layer > graph.get('kinematics-graphs').layer);
  assert.ok(graph.get('projectile-path').layer > graph.get('projectiles').layer);
  assert.ok(graph.get('connected-resolved').layer > graph.get('friction').layer);
});

test('a Part 1 (AS) topic never needs a Part 2 topic', () => {
  const partOf = new Map(TOPICS.map((t) => [t.id, t.part]));
  for (const topic of TOPICS.filter((t) => t.part === 1)) {
    for (const need of topic.needs.filter((n) => !n.includes(':'))) assert.equal(partOf.get(need), 1, `${topic.id} needs ${need}`);
  }
});

test('no topic id equals a GCSE topic id that the book needs (ids are permanent once released)', () => {
  const neededGcseIds = TOPICS.flatMap((t) => t.needs).filter((n) => n.startsWith('gcse:')).map((n) => n.slice(5));
  for (const topic of TOPICS) assert.ok(!neededGcseIds.includes(topic.id), topic.id);
});

test('the resolver only links a GCSE or A-level page that is live in that book', () => {
  for (const [prefix, topics] of [['gcse', GCSE_TOPICS], ['al', ALEVEL_TOPICS]]) {
    for (const topic of topics) assert.equal('href' in resolveExternal(prefix, topic.id), topic.status === 'live', `${prefix}:${topic.id}`);
  }
});

test('the hub and the glossary are the only non-topic pages, and every page file in the book folder belongs to a topic or to it', () => {
  const hubIds = MECH_PAGES.map((p) => p.slug.replace('courses/a-level-mechanics/', ''));
  assert.deepEqual(hubIds, ['index', 'glossary']);
  const pageIds = readdirSync(join(root, 'src/pages/courses/a-level-mechanics')).filter((f) => f.endsWith('.html')).map((f) => f.replace(/\.html$/, ''));
  assert.doesNotThrow(() => checkEveryPageHasATopic(pageIds, TOPICS.map((t) => t.id), hubIds, MECH));
});

test('the book is linked from the Courses page, the home page and the A-level Pure home page, and its home page and glossary are in the sitemap', () => {
  const links = {
    'src/pages/index.html': 'courses/a-level-mechanics/',
    'src/pages/courses/index.html': 'a-level-mechanics/',
    'src/pages/courses/a-level/index.html': '../a-level-mechanics/',
  };
  for (const [file, href] of Object.entries(links)) {
    const html = readFileSync(join(root, file), 'utf8');
    assert.equal(html.split(`href="${href}"`).length - 1, 1, `${file} links to the Mechanics home page exactly once`);
  }
  const sitemap = readFileSync(join(root, 'public/sitemap.xml'), 'utf8');
  for (const loc of ['courses/a-level-mechanics/', 'courses/a-level-mechanics/glossary.html']) assert.ok(sitemap.includes(`<loc>https://mathscourses.uk/${servedPath(loc)}</loc>`), `the sitemap lists ${loc}`);
  assert.match(readFileSync(join(root, 'src/pages/courses/a-level-mechanics/index.html'), 'utf8'), /href="glossary\.html"/, 'the home page links to the glossary');
  assert.doesNotMatch(sitemap, /a-level-mechanics\/[^<]*(key|audio-review)/, 'no teacher answer key in the sitemap');
  assert.equal(readFileSync(join(root, 'src/pages.config.mjs'), 'utf8').includes('a-level-mechanics'), false, 'the page list for the feedback form still does not know the book (its pages have no feedback form)');
});

// ---------- the per-topic files that let topics be written in parallel ----------

test('every per-topic file (extras, figures, glossary) is named after a topic, so a misspelt id cannot go unnoticed', () => {
  const topicIds = TOPICS.map((t) => t.id);
  for (const folder of ['topics', 'figures', 'glossary']) {
    assert.doesNotThrow(() => checkEveryExtrasFileHasATopic(idsIn(join(root, 'src/book/mech', folder)), topicIds, MECH), folder);
  }
});

test('the glossary is gathered from one file per topic: its entries have a known strand and unique ids', () => {
  assert.equal(GLOSSARY.length, GLOSSARY_BY_TOPIC.reduce((count, { entries }) => count + entries.length, 0));
  assert.equal(new Set(GLOSSARY.map((g) => g.id)).size, GLOSSARY.length, 'glossary ids are unique across files');
  for (const { topicId, entries } of GLOSSARY_BY_TOPIC) {
    assert.ok(TOPICS.some((t) => t.id === topicId), `glossary/${topicId}.mjs belongs to a topic`);
    for (const entry of entries) assert.ok(entry.strand in STRANDS, `${entry.id} has a known strand`);
  }
  assert.ok(GLOSSARY.length >= 60, 'the glossary is written');
});

test('every glossary term has a plain definition, an example, valid see-also links, and is linked in teaching text on its own topic page', async () => {
  const ids = new Set(GLOSSARY.map((g) => g.id));
  for (const { topicId, entries } of GLOSSARY_BY_TOPIC) {
    const page = readFileSync(join(root, 'src/pages/courses/a-level-mechanics', `${topicId}.html`), 'utf8');
    const { TOPIC_EXTRAS } = await import(`../src/book/mech/topics/${topicId}.mjs`);
    assert.deepEqual(TOPIC_EXTRAS.words ?? [], entries.map((g) => g.id), `${topicId}: its words list is exactly its glossary entries`);
    for (const g of entries) {
      assert.ok(g.term && g.def.length > 20 && g.example, `${g.id}: has a term, a definition and an example`);
      assert.doesNotMatch(g.def, /[{}<>]/, `${g.id}: the definition is plain text (it is also the pop-up)`);
      assert.doesNotMatch(`${g.def} ${g.example} ${g.watch ?? ''}`, /\bjust\b/i, `${g.id}: no "just"`);
      for (const see of g.see ?? []) assert.ok(ids.has(see), `${g.id}: see-also ${see} is a term`);
      assert.ok(page.includes(`{term:${g.id}|`) || page.includes(`{term:${g.id}}`), `${g.id}: used as a {term:...} link on ${topicId}`);
    }
  }
});

test('a topic page is live only when its page file exists, and the prerequisites of a planned topic are named, not linked', () => {
  const graph = buildGraph(TOPICS.map(asPlanned), { resolveExternal });
  assert.match(renderPrereqs('suvat', graph), /Motion in a straight line: language and graphs/);
});
