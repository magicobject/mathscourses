// The Further Statistics book's skeleton (docs/further-statistics-plan.md, E3 and section 10): the topic list pinned to
// the syllabus, its cross-book prerequisites in A-level Statistics, Further Pure and A-level Pure, the boards, the hub,
// and the per-topic files that let topics be written in parallel.
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { existsSync, readFileSync, readdirSync } from 'node:fs';
import { join, dirname } from 'node:path';
import { fileURLToPath } from 'node:url';
import { STRANDS, PARTS, BOARDS, TOPICS } from '../src/book/fstats/topics.mjs';
import { GLOSSARY, GLOSSARY_BY_TOPIC } from '../src/book/fstats/glossary.mjs';
import { FSTATS_PAGES } from '../src/book/fstats/pages.mjs';
import { FSTATS_EXTERNAL_BOOKS } from '../src/book/fstats/external-books.mjs';
import { buildGraph } from '../scripts/book-lib.mjs';
import { validateTopics, checkEveryPageHasATopic, checkEveryExtrasFileHasATopic, makeExternalResolver } from '../scripts/topic-book-lib.mjs';

const root = join(dirname(fileURLToPath(import.meta.url)), '..');
const FSTATS = { label: 'fstats', topicsPath: 'src/book/fstats/topics.mjs' };
const resolveExternal = makeExternalResolver(FSTATS_EXTERNAL_BOOKS);
const asPlanned = (topic) => ({ ...topic, status: 'planned', strandName: STRANDS[topic.strand].short });
const idsIn = (folder) => (existsSync(folder) ? readdirSync(folder).filter((f) => f.endsWith('.mjs')).map((f) => f.replace(/\.mjs$/, '')) : []);
const PAGES = join(root, 'src/pages/courses/further-statistics');
const liveTopicIds = () => TOPICS.map((t) => t.id).filter((id) => existsSync(join(PAGES, `${id}.html`)));

test('the topic list is the syllabus\'s 33 topics: 10 in Part 1, 12 in Part 2 and 11 in Part 3, in order', () => {
  assert.deepEqual(TOPICS.filter((t) => t.part === 1).map((t) => t.id), [
    'expectation-variance', 'discrete-uniform-binomial', 'poisson', 'geometric', 'hypothesis-poisson',
    'chi-squared-contingency', 'chi-squared-goodness-of-fit', 'product-moment-correlation', 'spearman-rank', 'regression',
  ]);
  assert.deepEqual(TOPICS.filter((t) => t.part === 2).map((t) => t.id), [
    'continuous-random-variables', 'cumulative-distribution-functions', 'continuous-mean-variance', 'continuous-uniform',
    'exponential-distribution', 'linear-combinations', 'central-limit-theorem', 'estimators', 'confidence-intervals',
    'large-sample-tests', 't-tests', 'type-errors-power',
  ]);
  assert.deepEqual(TOPICS.filter((t) => t.part === 3).map((t) => t.id), [
    'arrangements-selections', 'negative-binomial', 'probability-generating-functions', 'power-functions',
    'functions-of-random-variables', 'goodness-of-fit-continuous', 'difference-of-means', 'paired-pooled-t',
    'variance-f-tests', 'sign-wilcoxon', 'wilcoxon-rank-sum',
  ]);
  assert.deepEqual(Object.keys(PARTS), ['1', '2', '3']);
  assert.deepEqual(Object.keys(STRANDS), ['fs-probability', 'fs-discrete', 'fs-continuous', 'fs-estimation', 'fs-testing', 'fs-bivariate']);
  assert.deepEqual(Object.keys(BOARDS), ['aqa', 'edexcel-fs1', 'edexcel-fs2', 'ocr', 'mei-minor', 'mei-major']);
});

test('the topics pass every check, have no status field and no "fstats-" prefix, and a flip line without "just"', () => {
  validateTopics(TOPICS, { label: 'fstats', strands: STRANDS, parts: PARTS, boards: BOARDS, boardParts: [1, 2, 3] });
  assert.ok(TOPICS.every((t) => !('status' in t)));
  assert.ok(TOPICS.every((t) => !t.id.startsWith('fstats-') && /^[a-z]+(?:-[a-z]+)*$/.test(t.id)));
  assert.ok(TOPICS.every((t) => t.flip && t.title && !/\bjust\b/i.test(t.flip)));
  assert.equal(new Set(TOPICS.map((t) => t.id)).size, TOPICS.length, 'ids are unique');
});

test('the boards of each topic are the ones the syllabus records (stage E0, verified at source)', () => {
  const boardsOf = Object.fromEntries(TOPICS.map((t) => [t.id, t.boards.join(' ')]));
  assert.equal(boardsOf['expectation-variance'], 'aqa edexcel-fs1 ocr mei-minor');
  assert.equal(boardsOf.geometric, 'edexcel-fs1 ocr mei-minor');
  assert.equal(boardsOf['hypothesis-poisson'], 'aqa edexcel-fs1');
  assert.equal(boardsOf['exponential-distribution'], 'aqa ocr');
  assert.equal(boardsOf['t-tests'], 'aqa edexcel-fs2 mei-major');
  assert.equal(boardsOf['type-errors-power'], 'aqa edexcel-fs1');
  assert.equal(boardsOf['goodness-of-fit-continuous'], 'ocr');
  assert.equal(boardsOf['sign-wilcoxon'], 'ocr mei-major');
  assert.equal(boardsOf['paired-pooled-t'], 'edexcel-fs2 mei-major', 'MEI lists the paired confidence interval only');
  const used = new Set(TOPICS.flatMap((t) => t.boards));
  assert.deepEqual([...used].sort(), Object.keys(BOARDS).sort(), 'every board is used by some topic');
  for (const topic of TOPICS) assert.equal(new Set(topic.boards).size, topic.boards.length, `${topic.id}: no board twice`);
});

test('the cross-book needs are exactly the ones the syllabus names, and every one resolves to a topic that exists', () => {
  const graph = buildGraph(TOPICS.map(asPlanned), { resolveExternal });
  const refs = [...new Set([...graph.values()].flatMap((t) => t.externalNeeds.map((e) => e.ref)))].sort();
  assert.deepEqual(refs, [
    'al:binomial-general', 'al:binomial-positive', 'al:definite-integrals', 'al:differentiation-rules', 'al:exponentials-logs',
    'al:functions', 'al:integration-parts', 'al:series-geometric',
    'fp:improper-integrals-mean-value', 'fp:sums-of-series',
    'st:binomial', 'st:bivariate', 'st:discrete-distributions', 'st:hypothesis-binomial', 'st:hypothesis-correlation',
    'st:hypothesis-normal', 'st:measures', 'st:normal', 'st:probability-laws',
  ]);
  assert.equal(graph.get('expectation-variance').layer, 0);
  assert.ok(graph.get('chi-squared-goodness-of-fit').layer > graph.get('geometric').layer);
  assert.ok(graph.get('probability-generating-functions').layer > graph.get('negative-binomial').layer);
});

test('a Part 1 topic never needs a Part 2 or Part 3 topic, and a Part 2 topic never needs a Part 3 topic', () => {
  const partOf = new Map(TOPICS.map((t) => [t.id, t.part]));
  for (const topic of TOPICS.filter((t) => t.part < 3)) {
    for (const need of topic.needs.filter((n) => !n.includes(':'))) assert.ok(partOf.get(need) <= topic.part, `${topic.id} needs ${need}`);
  }
});

test('no topic id equals an id in a book this course needs (ids are permanent once released)', () => {
  for (const book of Object.values(FSTATS_EXTERNAL_BOOKS)) {
    const theirs = new Set(book.topics.map((t) => t.id));
    for (const topic of TOPICS) assert.ok(!theirs.has(topic.id), `${topic.id} is also a ${book.label} id`);
  }
});

test('the resolver links an A-level Statistics or Further Pure page only when its file exists, and an A-level page only when live', () => {
  for (const [prefix, folder] of [['st', 'a-level-statistics'], ['fp', 'further-pure']]) {
    for (const topic of FSTATS_EXTERNAL_BOOKS[prefix].topics) {
      assert.equal('href' in resolveExternal(prefix, topic.id), existsSync(join(root, 'src/pages/courses', folder, `${topic.id}.html`)), `${prefix}:${topic.id}`);
    }
  }
  for (const topic of FSTATS_EXTERNAL_BOOKS.al.topics) assert.equal('href' in resolveExternal('al', topic.id), topic.status === 'live', `al:${topic.id}`);
});

test('the hub, the glossary, the tables and the boards page are the only non-topic pages, and every page file belongs to a topic or to them', () => {
  const hubIds = FSTATS_PAGES.map((p) => p.slug.replace('courses/further-statistics/', ''));
  assert.deepEqual(hubIds, ['index', 'glossary', 'tables', 'boards']);
  const pageIds = readdirSync(PAGES).filter((f) => f.endsWith('.html')).map((f) => f.replace(/\.html$/, ''));
  assert.doesNotThrow(() => checkEveryPageHasATopic(pageIds, TOPICS.map((t) => t.id), hubIds, FSTATS));
});

test('since the links stage (plan batch 12) the book is linked once from the home page, the Courses page and the A-level Statistics home page, and every page is in the sitemap', () => {
  for (const file of ['src/pages/index.html', 'src/pages/courses/index.html', 'src/pages/courses/a-level-statistics/index.html']) {
    assert.equal(readFileSync(join(root, file), 'utf8').split('further-statistics/').length - 1, 1, `${file} links to the course once`);
  }
  const sitemap = readFileSync(join(root, 'public/sitemap.xml'), 'utf8');
  for (const page of [...FSTATS_PAGES.map((p) => p.slug.replace('courses/further-statistics/', '')), ...TOPICS.map((t) => t.id)]) {
    const path = page === 'index' ? '' : page;
    assert.ok(sitemap.includes(`<loc>https://mathscourses.uk/courses/further-statistics/${path}</loc>`), `${page} is in the sitemap`);
  }
  assert.equal(readFileSync(join(root, 'src/pages.config.mjs'), 'utf8').includes('further-statistics'), false, 'not in the feedback form\'s page list');
});

// ---------- the per-topic files that let topics be written in parallel ----------

test('every per-topic file (extras, figures, glossary) is named after a topic, so a misspelt id cannot go unnoticed', () => {
  const topicIds = TOPICS.map((t) => t.id);
  for (const folder of ['topics', 'figures', 'glossary']) {
    assert.doesNotThrow(() => checkEveryExtrasFileHasATopic(idsIn(join(root, 'src/book/fstats', folder)), topicIds, FSTATS), folder);
  }
});

test('every live topic has its own files: extras with facts, a glossary file, and a unit test and a browser spec', () => {
  for (const id of liveTopicIds()) {
    for (const file of [`src/book/fstats/topics/${id}.mjs`, `src/book/fstats/glossary/${id}.mjs`, `test-unit/fstats-${id}.test.mjs`, `test/fstats-${id}.spec.ts`]) {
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

test('a glossary entry writes a Greek letter as its symbol, with the name only where it says "(the Greek letter sigma)"', () => {
  const spelledOutLetter = /\b(alpha|beta|theta|lambda|mu|nu|rho|sigma)\b/i;
  for (const entry of GLOSSARY) {
    for (const text of [entry.def, entry.example, entry.watch, entry.flip].flat().filter(Boolean)) {
      assert.doesNotMatch(text.replace(/\(the Greek (capital )?letter \w+\)/g, ''), spelledOutLetter, entry.id);
    }
  }
});

test('every glossary term has a plain definition, an example, valid see-also links, and is linked on its own topic page', async () => {
  const ids = new Set(GLOSSARY.map((g) => g.id));
  for (const { topicId, entries } of GLOSSARY_BY_TOPIC) {
    const page = readFileSync(join(PAGES, `${topicId}.html`), 'utf8');
    const { TOPIC_EXTRAS } = await import(`../src/book/fstats/topics/${topicId}.mjs`);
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
