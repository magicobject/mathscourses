// The Beyond A-level book's skeleton (docs/step-tmua-plan.md): the topic list, its cross-book prerequisites in the
// A-level Pure, Further Pure and A-level Mechanics books, the hub, and the per-topic files that let topics be written in parallel.
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { existsSync, readdirSync } from 'node:fs';
import { join, dirname } from 'node:path';
import { fileURLToPath } from 'node:url';
import { STRANDS, PARTS, TOPICS } from '../src/book/beyond/topics.mjs';
import { GLOSSARY, GLOSSARY_BY_TOPIC } from '../src/book/beyond/glossary.mjs';
import { BEYOND_PAGES } from '../src/book/beyond/pages.mjs';
import { TOPICS as ALEVEL_TOPICS } from '../src/book/alevel/topics.mjs';
import { TOPICS as FURTHER_TOPICS } from '../src/book/further/topics.mjs';
import { TOPICS as MECH_TOPICS } from '../src/book/mech/topics.mjs';
import { buildGraph } from '../scripts/book-lib.mjs';
import { validateTopics, checkEveryPageHasATopic, checkEveryExtrasFileHasATopic, makeExternalResolver } from '../scripts/topic-book-lib.mjs';
import { BEYOND_EXTERNAL_BOOKS } from '../src/book/beyond/external-books.mjs';

const root = join(dirname(fileURLToPath(import.meta.url)), '..');
const BEYOND = { label: 'beyond', topicsPath: 'src/book/beyond/topics.mjs' };
const resolveExternal = makeExternalResolver(BEYOND_EXTERNAL_BOOKS);
const asPlanned = (topic) => ({ ...topic, status: 'planned', strandName: STRANDS[topic.strand].short, words: [] });
const idsIn = (folder) => (existsSync(folder) ? readdirSync(folder).filter((f) => f.endsWith('.mjs')).map((f) => f.replace(/\.mjs$/, '')) : []);

test('the four parts are the habits, the fluency gym, the TMUA track and the STEP track, and the strands match', () => {
  assert.deepEqual(Object.keys(PARTS), ['1', '2', '3', '4']);
  assert.deepEqual(Object.keys(STRANDS), ['be-habits', 'be-fluency', 'be-logic', 'be-step']);
  assert.deepEqual(TOPICS.filter((t) => t.part === 1).map((t) => t.id), [
    'habit-read-question', 'habit-small-cases', 'habit-draw', 'habit-work-backwards', 'habit-symmetry',
    'habit-change-viewpoint', 'habit-estimate-bound', 'habit-logic', 'habit-write-up', 'habit-exam-craft',
  ], 'Part 1 is the ten habits of the plan, section 5, Part A');
});

test('the real topics pass every check, have no status field and no "beyond-" prefix, and a flip line without "just"', () => {
  validateTopics(TOPICS, { label: 'beyond', strands: STRANDS, parts: PARTS });
  assert.ok(TOPICS.every((t) => !('status' in t)));
  assert.ok(TOPICS.every((t) => !t.id.startsWith('beyond-') && /^[a-z]+(?:-[a-z]+)*$/.test(t.id)));
  assert.ok(TOPICS.every((t) => t.flip && t.title && !/\bjust\b/i.test(t.flip)));
  assert.equal(new Set(TOPICS.map((t) => t.id)).size, TOPICS.length, 'ids are unique');
});

test('no local topic id is the id of a topic in a book this course needs', () => {
  const others = new Set([...ALEVEL_TOPICS, ...FURTHER_TOPICS, ...MECH_TOPICS].map((t) => t.id));
  for (const topic of TOPICS) assert.ok(!others.has(topic.id), `${topic.id} is also a topic in another book`);
});

test('every cross-book need resolves to a topic that exists, and every local need is a topic of this book', () => {
  const graph = buildGraph(TOPICS.map(asPlanned), { resolveExternal });
  assert.equal(graph.size, TOPICS.length);
  const refs = [...graph.values()].flatMap((t) => t.externalNeeds.map((e) => e.ref));
  assert.ok(refs.length > 0 && refs.every((ref) => /^(al|fp|me):[a-z-]+$/.test(ref)));
  assert.equal(graph.get('habit-read-question').layer, 0, 'the first habit needs nothing');
  assert.ok(graph.get('habit-exam-craft').layer > graph.get('habit-write-up').layer);
});

test('a Part 1 topic never needs a later part, and a Part 2 topic needs no TMUA or STEP topic', () => {
  const partOf = new Map(TOPICS.map((t) => [t.id, t.part]));
  for (const topic of TOPICS) {
    for (const need of topic.needs.filter((n) => partOf.has(n))) {
      assert.ok(partOf.get(need) <= topic.part, `${topic.id} (Part ${topic.part}) needs ${need} (Part ${partOf.get(need)})`);
      if (topic.part === 2) assert.ok(partOf.get(need) <= 2, `${topic.id} needs a later part`);
    }
  }
});

test('the TMUA track starts with the logic chapters (stage E0 gap 1): the language of logic is the first Part 3 topic', () => {
  const part3 = TOPICS.filter((t) => t.part === 3).map((t) => t.id);
  assert.equal(part3[0], 'logic-language');
  assert.ok(part3.includes('logic-necessary-sufficient') && part3.includes('logic-quantifiers') && part3.includes('logic-judging-proofs'));
});

test('the hub pages are the home page, the route page and the glossary, indexable since the links stage, with general titles', () => {
  assert.deepEqual(BEYOND_PAGES.map((p) => p.slug), ['courses/beyond/index', 'courses/beyond/how-to-use', 'courses/beyond/glossary']);
  for (const page of BEYOND_PAGES) {
    assert.equal(page.robots, undefined, `${page.slug} is indexable since the links stage`);
    assert.doesNotMatch(`${page.title} ${page.description}`, /\b(STEP|TMUA|MAT|Oxford|Cambridge|Imperial|Warwick|Durham|LSE)\b/, `${page.slug}: general titles name no test or university`);
  }
});

test('every page file, glossary file and extras file is named after a topic, and every glossary entry has a known strand', () => {
  const pageIds = idsIn(join(root, 'src/pages/courses/beyond')).concat(readdirSync(join(root, 'src/pages/courses/beyond')).filter((f) => f.endsWith('.html')).map((f) => f.replace(/\.html$/, '')));
  checkEveryPageHasATopic([...new Set(pageIds)].filter((id) => id), TOPICS.map((t) => t.id), ['index', 'how-to-use', 'glossary'], BEYOND);
  checkEveryExtrasFileHasATopic(idsIn(join(root, 'src/book/beyond/topics')), TOPICS.map((t) => t.id), BEYOND);
  for (const { topicId } of GLOSSARY_BY_TOPIC) assert.ok(TOPICS.some((t) => t.id === topicId), `glossary/${topicId}.mjs is not a topic`);
  for (const entry of GLOSSARY) assert.ok(entry.strand in STRANDS, `${entry.id} has unknown strand ${entry.strand}`);
  assert.equal(new Set(GLOSSARY.map((g) => g.id)).size, GLOSSARY.length, 'glossary ids are unique');
});
