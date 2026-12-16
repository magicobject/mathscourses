// The Further Mechanics book's skeleton (docs/further-mechanics-plan.md, E2 and section 10): the topic list pinned to
// the syllabus, its cross-book prerequisites in A-level Mechanics, A-level Pure and Further Pure, the boards, the hub,
// and the per-topic files that let topics be written in parallel.
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { existsSync, readFileSync, readdirSync } from 'node:fs';
import { join, dirname } from 'node:path';
import { fileURLToPath } from 'node:url';
import { STRANDS, PARTS, BOARDS, TOPICS } from '../src/book/fmech/topics.mjs';
import { GLOSSARY, GLOSSARY_BY_TOPIC } from '../src/book/fmech/glossary.mjs';
import { FMECH_PAGES } from '../src/book/fmech/pages.mjs';
import { GOING_FURTHER, goingFurtherNote } from '../src/book/mech/going-further.mjs';
import { TOPICS as MECH_TOPICS } from '../src/book/mech/topics.mjs';
import { FMECH_EXTERNAL_BOOKS } from '../src/book/fmech/external-books.mjs';
import { buildGraph } from '../scripts/book-lib.mjs';
import { validateTopics, checkEveryPageHasATopic, checkEveryExtrasFileHasATopic, makeExternalResolver } from '../scripts/topic-book-lib.mjs';

const root = join(dirname(fileURLToPath(import.meta.url)), '..');
const FMECH = { label: 'fmech', topicsPath: 'src/book/fmech/topics.mjs' };
const resolveExternal = makeExternalResolver(FMECH_EXTERNAL_BOOKS);
const asPlanned = (topic) => ({ ...topic, status: 'planned', strandName: STRANDS[topic.strand].short });
const idsIn = (folder) => (existsSync(folder) ? readdirSync(folder).filter((f) => f.endsWith('.mjs')).map((f) => f.replace(/\.mjs$/, '')) : []);
const PAGES = join(root, 'src/pages/courses/further-mechanics');
const liveTopicIds = () => TOPICS.map((t) => t.id).filter((id) => existsSync(join(PAGES, `${id}.html`)));

test('the topic list is the syllabus\'s 31 topics: 10 in Part 1, 12 in Part 2, 7 in Part 3 and 2 in Part 4, in order', () => {
  assert.deepEqual(TOPICS.filter((t) => t.part === 1).map((t) => t.id), [
    'momentum-impulse', 'conservation-of-momentum', 'work-kinetic-energy', 'conservation-of-energy', 'power',
    'restitution', 'successive-collisions', 'circular-motion', 'horizontal-circles', 'dimensional-analysis',
  ]);
  assert.deepEqual(TOPICS.filter((t) => t.part === 2).map((t) => t.id), [
    'hookes-law', 'elastic-energy', 'variable-force-work', 'momentum-vectors', 'oblique-impact-surface',
    'oblique-impact-spheres', 'vertical-circles', 'leaving-the-circle', 'further-kinematics', 'resisted-motion',
    'simple-harmonic-motion', 'oscillating-springs',
  ]);
  assert.deepEqual(TOPICS.filter((t) => t.part === 3).map((t) => t.id), [
    'centre-of-mass-particles', 'centre-of-mass-laminas', 'suspended-bodies', 'centre-of-mass-integration',
    'centre-of-mass-solids', 'toppling-sliding', 'rigid-body-equilibrium',
  ]);
  assert.deepEqual(TOPICS.filter((t) => t.part === 4).map((t) => t.id), ['gravitation', 'work-power-vectors']);
  assert.deepEqual(Object.keys(PARTS), ['1', '2', '3', '4']);
  assert.deepEqual(Object.keys(STRANDS), ['fm-momentum', 'fm-energy', 'fm-elastic', 'fm-circular', 'fm-variable', 'fm-centres', 'fm-models']);
  assert.deepEqual(Object.keys(BOARDS), ['aqa', 'edexcel-fm1', 'edexcel-fm2', 'ocr', 'mei-minor', 'mei-major']);
});

test('the topics pass every check, have no status field and no "fmech-" prefix, and a flip line without "just"', () => {
  validateTopics(TOPICS, { label: 'fmech', strands: STRANDS, parts: PARTS, boards: BOARDS, boardParts: [1, 2, 3, 4] });
  assert.ok(TOPICS.every((t) => !('status' in t)));
  assert.ok(TOPICS.every((t) => !t.id.startsWith('fmech-') && /^[a-z]+(?:-[a-z]+)*$/.test(t.id)));
  assert.ok(TOPICS.every((t) => t.flip && t.title && !/\bjust\b/i.test(t.flip)));
  assert.equal(new Set(TOPICS.map((t) => t.id)).size, TOPICS.length, 'ids are unique');
});

test('the boards of each topic are the ones the syllabus records (stage E0, checked at source)', () => {
  const boardsOf = Object.fromEntries(TOPICS.map((t) => [t.id, t.boards.join(' ')]));
  assert.equal(boardsOf['momentum-impulse'], 'aqa edexcel-fm1 ocr mei-minor');
  assert.equal(boardsOf['successive-collisions'], 'edexcel-fm1 ocr', 'named by Edexcel and OCR A only; AQA and MEI are still open in the syllabus');
  assert.equal(boardsOf['circular-motion'], 'aqa edexcel-fm2 ocr mei-major');
  assert.equal(boardsOf['dimensional-analysis'], 'aqa ocr mei-minor', 'not Edexcel');
  assert.equal(boardsOf['variable-force-work'], 'aqa ocr', 'MEI leaves out calculus for a variable force; Edexcel does not name it');
  assert.equal(boardsOf['momentum-vectors'], 'aqa edexcel-fm1 ocr mei-minor');
  assert.equal(boardsOf['oblique-impact-spheres'], 'edexcel-fm1 ocr mei-major', 'not AQA');
  assert.equal(boardsOf['simple-harmonic-motion'], 'edexcel-fm2 mei-major', 'AQA and OCR A teach it in their pure content');
  assert.equal(boardsOf['toppling-sliding'], 'aqa edexcel-fm2 ocr mei-minor');
  assert.equal(boardsOf['rigid-body-equilibrium'], 'aqa ocr mei-minor');
  assert.equal(boardsOf.gravitation, 'edexcel-fm2');
  assert.equal(boardsOf['work-power-vectors'], 'ocr', 'MEI leaves out the scalar product');
  const used = new Set(TOPICS.flatMap((t) => t.boards));
  assert.deepEqual([...used].sort(), Object.keys(BOARDS).sort(), 'every board is used by some topic');
  for (const topic of TOPICS) assert.equal(new Set(topic.boards).size, topic.boards.length, `${topic.id}: no board twice`);
  assert.ok(TOPICS.filter((t) => t.part === 4).every((t) => t.boards.length <= 2), 'a Part 4 topic is for one or two boards');
});

test('the cross-book needs are exactly the ones the plan lists (section 3b), and every one resolves to a topic that exists', () => {
  const graph = buildGraph(TOPICS.map(asPlanned), { resolveExternal });
  const refs = [...new Set([...graph.values()].flatMap((t) => t.externalNeeds.map((e) => e.ref)))].sort();
  assert.deepEqual(refs, [
    'al:area-between-curves', 'al:definite-integrals', 'al:differential-equations', 'al:differentiation-rules',
    'al:differentiation-standard', 'al:indices-surds', 'al:inequalities', 'al:integration-fractions', 'al:integration-standard',
    'al:quadratics', 'al:radians', 'al:simultaneous', 'al:trig-compound', 'al:trig-graphs', 'al:trig-identities',
    'al:trig-triangles', 'al:vectors-2d',
    'fp:scalar-product', 'fp:volumes-of-revolution',
    'me:connected-particles', 'me:forces-equilibrium', 'me:friction', 'me:inclined-planes', 'me:kinematics-calculus',
    'me:moments', 'me:newton-second', 'me:projectiles', 'me:resolving-forces', 'me:suvat', 'me:units-modelling',
    'me:vectors-kinematics', 'me:vertical-motion',
  ]);
  assert.equal(graph.get('momentum-impulse').layer, 0);
  assert.ok(graph.get('oblique-impact-spheres').layer > graph.get('restitution').layer);
  assert.ok(graph.get('toppling-sliding').layer > graph.get('centre-of-mass-laminas').layer);
});

test('a Part 1 topic needs no later part, and a Part 3 topic needs no Part 2 or Part 4 topic', () => {
  const partOf = new Map(TOPICS.map((t) => [t.id, t.part]));
  for (const topic of TOPICS) {
    for (const need of topic.needs.filter((n) => !n.includes(':'))) {
      if (topic.part === 1) assert.equal(partOf.get(need), 1, `${topic.id} needs ${need}`);
      if (topic.part === 3) assert.ok([1, 3].includes(partOf.get(need)), `${topic.id} needs ${need}`);
      if (topic.part === 2) assert.ok(partOf.get(need) <= 2, `${topic.id} needs ${need}`);
    }
  }
});

test('no topic id equals an id in a book this course needs (ids are permanent once released)', () => {
  for (const book of Object.values(FMECH_EXTERNAL_BOOKS)) {
    const theirs = new Set(book.topics.map((t) => t.id));
    for (const topic of TOPICS) assert.ok(!theirs.has(topic.id), `${topic.id} is also a ${book.label} id`);
  }
});

test('the resolver links an A-level Mechanics or Further Pure page only when its file exists, and an A-level page only when live', () => {
  for (const [prefix, folder] of [['me', 'a-level-mechanics'], ['fp', 'further-pure']]) {
    for (const topic of FMECH_EXTERNAL_BOOKS[prefix].topics) {
      assert.equal('href' in resolveExternal(prefix, topic.id), existsSync(join(root, 'src/pages/courses', folder, `${topic.id}.html`)), `${prefix}:${topic.id}`);
    }
  }
  for (const topic of FMECH_EXTERNAL_BOOKS.al.topics) assert.equal('href' in resolveExternal('al', topic.id), topic.status === 'live', `al:${topic.id}`);
});

test('the hub, the glossary and the boards page are the only non-topic pages, and every page file belongs to a topic or to them', () => {
  const hubIds = FMECH_PAGES.map((p) => p.slug.replace('courses/further-mechanics/', ''));
  assert.deepEqual(hubIds, ['index', 'glossary', 'boards']);
  const pageIds = readdirSync(PAGES).filter((f) => f.endsWith('.html')).map((f) => f.replace(/\.html$/, ''));
  assert.doesNotThrow(() => checkEveryPageHasATopic(pageIds, TOPICS.map((t) => t.id), hubIds, FMECH));
});

test('since the links stage (plan batch 10) the course is linked once from the home page, the Courses page and the A-level Mechanics home page, is in the sitemap, and its pages are indexable', () => {
  for (const page of FMECH_PAGES) assert.equal('robots' in page, false, `${page.slug} can be indexed`);
  assert.doesNotMatch(readFileSync(join(root, 'scripts/build-fmech.mjs'), 'utf8'), /topicRobots/, 'topic pages are indexable too');
  for (const file of ['src/pages/index.html', 'src/pages/courses/index.html', 'src/pages/courses/a-level-mechanics/index.html']) {
    assert.equal(readFileSync(join(root, file), 'utf8').split('further-mechanics/').length - 1, 1, `${file} links to the course once`);
  }
  const sitemap = readFileSync(join(root, 'public/sitemap.xml'), 'utf8');
  for (const page of [...FMECH_PAGES.map((p) => p.slug.replace('courses/further-mechanics/', '')), ...TOPICS.map((t) => t.id)]) {
    const path = page === 'index' ? '' : `${page}.html`;
    assert.ok(sitemap.includes(`<loc>https://mathscourses.uk/courses/further-mechanics/${path}</loc>`), `${page} is in the sitemap`);
  }
  assert.ok(!sitemap.includes('further-mechanics/key/'), 'no answer key in the sitemap');
  assert.equal(readFileSync(join(root, 'src/pages.config.mjs'), 'utf8').includes('further-mechanics'), false, 'not in the feedback form\'s page list');
});

test('the "Going further" line is on exactly the five A-level Mechanics pages the plan names, generated from one list, and the pages do not type it', () => {
  assert.deepEqual(Object.keys(GOING_FURTHER), ['newton-second', 'friction', 'moments', 'kinematics-calculus', 'projectiles']);
  for (const id of Object.keys(GOING_FURTHER)) {
    assert.ok(MECH_TOPICS.some((t) => t.id === id), `${id} is an A-level Mechanics topic`);
    assert.match(goingFurtherNote(id), /^<p class="going-further muted"><b>Going further\.<\/b> .*<a href="\.\.\/further-mechanics\/">Further Mechanics<\/a>/, id);
    assert.ok(!readFileSync(join(root, 'src/pages/courses/a-level-mechanics', `${id}.html`), 'utf8').includes('further-mechanics'), `${id} source does not type the link`);
  }
  assert.equal(goingFurtherNote('suvat'), '');
});

// ---------- the per-topic files that let topics be written in parallel ----------

test('every per-topic file (extras, figures, glossary) is named after a topic, so a misspelt id cannot go unnoticed', () => {
  const topicIds = TOPICS.map((t) => t.id);
  for (const folder of ['topics', 'figures', 'glossary']) {
    assert.doesNotThrow(() => checkEveryExtrasFileHasATopic(idsIn(join(root, 'src/book/fmech', folder)), topicIds, FMECH), folder);
  }
});

test('every live topic has its own files: extras with facts, a glossary file, and a unit test and a browser spec', () => {
  for (const id of liveTopicIds()) {
    for (const file of [`src/book/fmech/topics/${id}.mjs`, `src/book/fmech/glossary/${id}.mjs`, `test-unit/fmech-${id}.test.mjs`, `test/fmech-${id}.spec.ts`]) {
      assert.ok(existsSync(join(root, file)), `${id}: ${file}`);
    }
  }
});

test('the glossary is gathered from one file per topic: its entries have a known strand and unique ids', () => {
  assert.equal(GLOSSARY.length, GLOSSARY_BY_TOPIC.reduce((count, { entries }) => count + entries.length, 0));
  assert.equal(new Set(GLOSSARY.map((g) => g.id)).size, GLOSSARY.length, 'glossary ids are unique across files');
  for (const { topicId, entries } of GLOSSARY_BY_TOPIC) {
    assert.ok(TOPICS.some((t) => t.id === topicId), `glossary/${topicId}.mjs belongs to a topic`);
    for (const entry of entries) assert.ok(entry.strand in STRANDS, `${entry.id} has a known strand`);
  }
});

test('every glossary term has a plain definition, an example, valid see-also links, and is linked on its own topic page', async () => {
  const ids = new Set(GLOSSARY.map((g) => g.id));
  for (const { topicId, entries } of GLOSSARY_BY_TOPIC) {
    const page = readFileSync(join(PAGES, `${topicId}.html`), 'utf8');
    const { TOPIC_EXTRAS } = await import(`../src/book/fmech/topics/${topicId}.mjs`);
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
