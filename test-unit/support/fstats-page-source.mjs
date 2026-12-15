// A Further Statistics topic page's source with its {page-facts} block expanded, as the build writes it
// (scripts/page-facts.mjs with the course's wording, scripts/fstats-page-wording.mjs). A test that reads a page's
// opening text calls this instead of reading the file.
import { existsSync, readFileSync } from 'node:fs';
import { join } from 'node:path';
import { TOPICS } from '../../src/book/fstats/topics.mjs';
import { FSTATS_EXTERNAL_BOOKS, FSTATS_EXTERNAL_BOOK_NAMES } from '../../src/book/fstats/external-books.mjs';
import { buildGraph, addHeadingIds } from '../../scripts/book-lib.mjs';
import { makeExternalResolver } from '../../scripts/topic-book-lib.mjs';
import { expandPageFactsAt, findFirstLessonId } from '../../scripts/page-facts.mjs';
import { FSTATS_WORDING } from '../../scripts/fstats-page-wording.mjs';

export const FSTATS_PAGES_FOLDER = join(import.meta.dirname, '..', '..', 'src', 'pages', 'courses', 'further-statistics');

/** The ids of the topics whose page exists. */
export const liveFstatsTopicIds = () => TOPICS.map((t) => t.id).filter((id) => existsSync(join(FSTATS_PAGES_FOLDER, `${id}.html`)));

/** Every live topic's own extras file (words, aka, facts), by topic id. */
export async function loadFstatsTopicExtras() {
  const extras = new Map();
  for (const id of liveFstatsTopicIds()) {
    const module = await import(`../../src/book/fstats/topics/${id}.mjs`);
    extras.set(id, module.TOPIC_EXTRAS ?? {});
  }
  return extras;
}

/** The topic graph with each live topic's extras merged in, as the build has it. */
export async function fstatsGraph() {
  const extras = await loadFstatsTopicExtras();
  const topics = TOPICS.map((topic) => ({ ...topic, ...(extras.get(topic.id) ?? {}), status: extras.has(topic.id) ? 'live' : 'planned', strandName: topic.strand }));
  return buildGraph(topics, { resolveExternal: makeExternalResolver(FSTATS_EXTERNAL_BOOKS) });
}

export const readFstatsPageSource = (topicId) => readFileSync(join(FSTATS_PAGES_FOLDER, `${topicId}.html`), 'utf8');

/** The page's source with {page-facts} expanded. */
export async function expandedFstatsPageSource(topicId) {
  const graph = await fstatsGraph();
  const source = readFstatsPageSource(topicId);
  return expandPageFactsAt(source, {
    slug: topicId, topic: graph.get(topicId), graph, externalBookNames: FSTATS_EXTERNAL_BOOK_NAMES, wording: FSTATS_WORDING, firstLessonId: findFirstLessonId(addHeadingIds(source)),
  });
}
