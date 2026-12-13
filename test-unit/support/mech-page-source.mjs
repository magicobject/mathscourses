// A Mechanics topic page's source with its {page-facts} block expanded, as the build writes it (scripts/page-facts.mjs).
// The page files no longer carry the accuracy line, the exam boards or the "builds on" note: those come from the facts in
// src/book/mech/topics/<id>.mjs. A test that reads a page's text calls this instead of reading the file.
import { readFileSync } from 'node:fs';
import { join } from 'node:path';
import { TOPICS } from '../../src/book/mech/topics.mjs';
import { MECH_EXTERNAL_BOOKS } from '../../src/book/mech/external-books.mjs';
import { buildGraph, addHeadingIds } from '../../scripts/book-lib.mjs';
import { makeExternalResolver } from '../../scripts/topic-book-lib.mjs';
import { expandPageFactsAt, findFirstLessonId } from '../../scripts/page-facts.mjs';

export const MECH_PAGES_FOLDER = join(import.meta.dirname, '..', '..', 'src', 'pages', 'courses', 'a-level-mechanics');
export const MECH_EXTERNAL_BOOK_NAMES = { al: 'A-level Pure', gcse: 'GCSE' };

/** Every topic's own extras file (words, aka, facts), by topic id. */
export async function loadMechTopicExtras() {
  const extras = new Map();
  for (const topic of TOPICS) {
    const module = await import(`../../src/book/mech/topics/${topic.id}.mjs`);
    extras.set(topic.id, module.TOPIC_EXTRAS ?? {});
  }
  return extras;
}

/** The topic graph with each topic's extras merged in, as the build has it (every topic counts as live, for links). */
export async function mechGraph() {
  const extras = await loadMechTopicExtras();
  const topics = TOPICS.map((topic) => ({ ...topic, ...extras.get(topic.id), status: 'live', strandName: topic.strand }));
  return buildGraph(topics, { resolveExternal: makeExternalResolver(MECH_EXTERNAL_BOOKS) });
}

export const readMechPageSource = (topicId) => readFileSync(join(MECH_PAGES_FOLDER, `${topicId}.html`), 'utf8');

/** The page's source with {page-facts} expanded. */
export async function expandedMechPageSource(topicId) {
  const graph = await mechGraph();
  const source = readMechPageSource(topicId);
  return expandPageFactsAt(source, {
    slug: topicId, topic: graph.get(topicId), graph, externalBookNames: MECH_EXTERNAL_BOOK_NAMES, firstLessonId: findFirstLessonId(addHeadingIds(source)),
  });
}
