// Pure helpers for building the Further Pure course (public/courses/further-pure/). No file I/O here, so
// test-unit/further.test.mjs can exercise every function directly. The build itself is scripts/build-further.mjs.

/**
 * The checks on the topic list that buildGraph does not make (it checks ids, prerequisites and cycles).
 * Throws on the first problem, naming the topic.
 * @param {{ id: string, strand: string, part: number, flip: string, boards?: string[] }[]} topics
 * @param {{ strands: Record<string, unknown>, parts: Record<string, unknown>, boards: Record<string, unknown> }} vocabulary
 */
export function validateFurtherTopics(topics, { strands, parts, boards }) {
  for (const topic of topics) {
    if (!(topic.strand in strands)) throw new Error(`further topics: "${topic.id}" has unknown strand "${topic.strand}"`);
    if (!(String(topic.part) in parts)) throw new Error(`further topics: "${topic.id}" has part ${topic.part}, which is not one of ${Object.keys(parts).join(', ')}`);
    if (!topic.flip) throw new Error(`further topics: "${topic.id}" has no flip line`);
    const topicBoards = topic.boards ?? [];
    if (topic.part === 3 && topicBoards.length === 0) throw new Error(`further topics: Part 3 topic "${topic.id}" needs boards`);
    if (topic.part !== 3 && topicBoards.length > 0) throw new Error(`further topics: "${topic.id}" is not in Part 3, so it has no boards`);
    for (const board of topicBoards) {
      if (!(board in boards)) throw new Error(`further topics: "${topic.id}" names unknown board "${board}"`);
    }
  }
}

/**
 * A page file with no topic is almost always a misspelt id, and the build would silently skip it.
 * @param {string[]} pageIds file names without `.html`
 * @param {Iterable<string>} topicIds
 * @param {Iterable<string>} otherPageIds pages that are not topics (the hub and the like)
 */
export function checkEveryPageHasATopic(pageIds, topicIds, otherPageIds = []) {
  const known = new Set([...topicIds, ...otherPageIds]);
  const orphan = pageIds.find((id) => !known.has(id));
  if (orphan) throw new Error(`further pages: "${orphan}.html" has no topic in src/book/further/topics.mjs`);
}

/**
 * A topic's optional extras file (src/book/further/topics/<id>.mjs) may export only `{ words?: string[], aka?: string }`.
 * Anything else is rejected, so a misspelt key cannot silently do nothing and a file cannot override a topic's fields.
 * Returns a new object holding just those keys.
 * @param {string} id
 * @param {unknown} value
 * @returns {{ words?: string[], aka?: string }}
 */
export function parseTopicExtras(id, value) {
  if (value === undefined) return {};
  if (typeof value !== 'object' || value === null || Array.isArray(value)) throw new Error(`further topics/${id}.mjs: TOPIC_EXTRAS must be an object`);
  for (const key of Object.keys(value)) {
    if (key !== 'words' && key !== 'aka') throw new Error(`further topics/${id}.mjs: TOPIC_EXTRAS has unknown key "${key}" (only words and aka)`);
  }
  const { words, aka } = /** @type {{ words?: unknown, aka?: unknown }} */ (value);
  if (words !== undefined && !(Array.isArray(words) && words.every((w) => typeof w === 'string'))) throw new Error(`further topics/${id}.mjs: words must be an array of strings`);
  if (aka !== undefined && typeof aka !== 'string') throw new Error(`further topics/${id}.mjs: aka must be a string`);
  return { ...(words !== undefined ? { words } : {}), ...(aka !== undefined ? { aka } : {}) };
}

/**
 * An extras file for no topic is almost always a misspelt id.
 * @param {string[]} extrasFileIds file names without `.mjs`
 * @param {Iterable<string>} topicIds
 */
export function checkEveryExtrasFileHasATopic(extrasFileIds, topicIds) {
  const known = new Set(topicIds);
  const orphan = extrasFileIds.find((id) => !known.has(id));
  if (orphan) throw new Error(`further topics: "${orphan}.mjs" has no topic in src/book/further/topics.mjs`);
}

/**
 * Glossary terms are shown on a glossary page and linked from topic pages. There is no Further glossary page yet, so a
 * term added before that page exists would be silently lost: fail the build instead.
 * @param {unknown[]} glossary
 * @param {boolean} hasGlossaryPage
 */
export function checkGlossaryHasAPage(glossary, hasGlossaryPage) {
  if (glossary.length > 0 && !hasGlossaryPage) throw new Error('further glossary: build the glossary page before the first term (src/book/further/glossary.mjs is not empty, but no glossary page exists)');
}

/**
 * How a prerequisite in another book is looked up: `al:<id>` against the A-level topic list. The link is only given
 * when the A-level page is live, so a "needs" line never points at a page that does not exist.
 * @param {{ id: string, title: string }[]} alevelTopics
 * @param {(id: string) => boolean} isAlevelPageLive
 */
export function makeExternalResolver(alevelTopics, isAlevelPageLive) {
  const titles = new Map(alevelTopics.map((topic) => [topic.id, topic.title]));
  return (book, id) => {
    if (book !== 'al' || !titles.has(id)) return undefined;
    return { title: titles.get(id), bookLabel: 'A-level', ...(isAlevelPageLive(id) ? { href: `../a-level/${id}.html` } : {}) };
  };
}

/**
 * A plain list of one part's topics for the hub (it works without the pyramid and without JavaScript).
 * @param {number} part
 * @param {Map<string, { id: string, title: string, part: number, strand: string, strandName: string, status: string }>} graph
 */
export function renderPartList(part, graph) {
  const items = [...graph.values()].filter((topic) => topic.part === part).map((topic) => {
    const chip = `<span class="chip chip-${topic.strand}">${topic.strandName}</span>`;
    return topic.status === 'live'
      ? `<li><a href="${topic.id}.html">${topic.title}</a> ${chip}</li>`
      : `<li>${topic.title} ${chip} <span class="soon">coming soon</span></li>`;
  }).join('\n        ');
  return `<ul class="year-list" aria-label="Part ${part} topics">\n        ${items}\n      </ul>`;
}
