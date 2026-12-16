// A Further Mechanics topic page's source with its {page-facts} block expanded, as the build writes it
// (scripts/page-facts.mjs with its default, A-level Mechanics, wording). A test that reads a page's
// opening text calls this instead of reading the file.
import { existsSync, readFileSync } from 'node:fs';
import { join } from 'node:path';
import { TOPICS } from '../../src/book/fmech/topics.mjs';
import { FMECH_EXTERNAL_BOOKS, FMECH_EXTERNAL_BOOK_NAMES } from '../../src/book/fmech/external-books.mjs';
import { buildGraph, addHeadingIds } from '../../scripts/book-lib.mjs';
import { makeExternalResolver } from '../../scripts/topic-book-lib.mjs';
import { expandPageFactsAt, findFirstLessonId } from '../../scripts/page-facts.mjs';

export const FMECH_PAGES_FOLDER = join(import.meta.dirname, '..', '..', 'src', 'pages', 'courses', 'further-mechanics');

/** The ids of the topics whose page exists. */
export const liveFmechTopicIds = () => TOPICS.map((t) => t.id).filter((id) => existsSync(join(FMECH_PAGES_FOLDER, `${id}.html`)));

/** Every live topic's own extras file (words, aka, facts), by topic id. */
export async function loadFmechTopicExtras() {
  const extras = new Map();
  for (const id of liveFmechTopicIds()) {
    const module = await import(`../../src/book/fmech/topics/${id}.mjs`);
    extras.set(id, module.TOPIC_EXTRAS ?? {});
  }
  return extras;
}

/** The topic graph with each live topic's extras merged in, as the build has it. */
export async function fmechGraph() {
  const extras = await loadFmechTopicExtras();
  const topics = TOPICS.map((topic) => ({ ...topic, ...(extras.get(topic.id) ?? {}), status: extras.has(topic.id) ? 'live' : 'planned', strandName: topic.strand }));
  return buildGraph(topics, { resolveExternal: makeExternalResolver(FMECH_EXTERNAL_BOOKS) });
}

export const readFmechPageSource = (topicId) => readFileSync(join(FMECH_PAGES_FOLDER, `${topicId}.html`), 'utf8');

/** The page's source with {page-facts} expanded. */
export async function expandedFmechPageSource(topicId) {
  const graph = await fmechGraph();
  const source = readFmechPageSource(topicId);
  return expandPageFactsAt(source, {
    slug: topicId, topic: graph.get(topicId), graph, externalBookNames: FMECH_EXTERNAL_BOOK_NAMES, firstLessonId: findFirstLessonId(addHeadingIds(source)),
  });
}
