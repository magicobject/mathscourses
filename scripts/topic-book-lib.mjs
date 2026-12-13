// Pure helpers for the topic books built on the Further Pure pattern: Further Pure (public/courses/further-pure/) and
// A-level Statistics (public/courses/a-level-statistics/). No file I/O here, so test-unit/further.test.mjs and
// test-unit/topic-book-lib.test.mjs can exercise every function directly. The build itself is
// scripts/build-topic-book.mjs, configured by scripts/build-further.mjs and scripts/build-stats.mjs.
//
// Every function is told which book it is checking (`label`, and `topicsPath` where an error points at the topic
// list), so a build error names the book to fix. Design: docs/alevel-statistics-engine-design.md, section 1.

/**
 * The checks on the topic list that buildGraph does not make (it checks ids, prerequisites and cycles).
 * Throws on the first problem, naming the topic. Only topics in one of `boardParts` carry exam boards, and every
 * one of those must name at least one.
 * @param {{ id: string, strand: string, part: number, flip: string, boards?: string[] }[]} topics
 * @param {{ label: string, strands: Record<string, unknown>, parts: Record<string, unknown>, boards?: Record<string, unknown>, boardParts?: number[] }} vocabulary
 */
export function validateTopics(topics, { label, strands, parts, boards = {}, boardParts = [] }) {
  for (const topic of topics) {
    if (!(topic.strand in strands)) throw new Error(`${label} topics: "${topic.id}" has unknown strand "${topic.strand}"`);
    if (!(String(topic.part) in parts)) throw new Error(`${label} topics: "${topic.id}" has part ${topic.part}, which is not one of ${Object.keys(parts).join(', ')}`);
    if (!topic.flip) throw new Error(`${label} topics: "${topic.id}" has no flip line`);
    const topicBoards = topic.boards ?? [];
    const isBoardPart = boardParts.includes(topic.part);
    if (isBoardPart && topicBoards.length === 0) throw new Error(`${label} topics: Part ${topic.part} topic "${topic.id}" needs boards`);
    if (!isBoardPart && topicBoards.length > 0) {
      throw new Error(boardParts.length === 0
        ? `${label} topics: "${topic.id}" has boards, but this book has no board parts`
        : `${label} topics: "${topic.id}" is not in Part ${boardParts.join(' or ')}, so it has no boards`);
    }
    for (const board of topicBoards) {
      if (!(board in boards)) throw new Error(`${label} topics: "${topic.id}" names unknown board "${board}"`);
    }
  }
}

/**
 * A page file with no topic is almost always a misspelt id, and the build would silently skip it.
 * @param {string[]} pageIds file names without `.html`
 * @param {Iterable<string>} topicIds
 * @param {Iterable<string>} otherPageIds pages that are not topics (the hub and the like)
 * @param {{ label: string, topicsPath: string }} book
 */
export function checkEveryPageHasATopic(pageIds, topicIds, otherPageIds, { label, topicsPath }) {
  const known = new Set([...topicIds, ...otherPageIds]);
  const orphan = pageIds.find((id) => !known.has(id));
  if (orphan) throw new Error(`${label} pages: "${orphan}.html" has no topic in ${topicsPath}`);
}

/**
 * A topic's optional extras file (src/book/<book>/topics/<id>.mjs) may export only `{ words?: string[], aka?: string }`.
 * Anything else is rejected, so a misspelt key cannot silently do nothing and a file cannot override a topic's fields.
 * Returns a new object holding just those keys.
 * @param {string} id
 * @param {unknown} value
 * @param {{ label: string }} book
 * @returns {{ words?: string[], aka?: string }}
 */
export function parseTopicExtras(id, value, { label }) {
  if (value === undefined) return {};
  if (typeof value !== 'object' || value === null || Array.isArray(value)) throw new Error(`${label} topics/${id}.mjs: TOPIC_EXTRAS must be an object`);
  for (const key of Object.keys(value)) {
    if (key !== 'words' && key !== 'aka' && key !== 'facts') throw new Error(`${label} topics/${id}.mjs: TOPIC_EXTRAS has unknown key "${key}" (only words, aka and facts)`);
  }
  const { words, aka, facts } = /** @type {{ words?: unknown, aka?: unknown, facts?: unknown }} */ (value);
  if (facts !== undefined && (typeof facts !== 'object' || facts === null || Array.isArray(facts))) throw new Error(`${label} topics/${id}.mjs: facts must be an object`);
  if (words !== undefined && !(Array.isArray(words) && words.every((w) => typeof w === 'string'))) throw new Error(`${label} topics/${id}.mjs: words must be an array of strings`);
  if (aka !== undefined && typeof aka !== 'string') throw new Error(`${label} topics/${id}.mjs: aka must be a string`);
  return { ...(words !== undefined ? { words } : {}), ...(aka !== undefined ? { aka } : {}), ...(facts !== undefined ? { facts } : {}) };
}

/**
 * An extras file for no topic is almost always a misspelt id.
 * @param {string[]} extrasFileIds file names without `.mjs`
 * @param {Iterable<string>} topicIds
 * @param {{ label: string, topicsPath: string }} book
 */
export function checkEveryExtrasFileHasATopic(extrasFileIds, topicIds, { label, topicsPath }) {
  const known = new Set(topicIds);
  const orphan = extrasFileIds.find((id) => !known.has(id));
  if (orphan) throw new Error(`${label} topics: "${orphan}.mjs" has no topic in ${topicsPath}`);
}

/**
 * Glossary terms are shown on a glossary page and linked from topic pages. A term added before the book has a
 * glossary page would be silently lost: fail the build instead.
 * @param {unknown[]} glossary
 * @param {boolean} hasGlossaryPage
 * @param {{ label: string }} book
 */
export function checkGlossaryHasAPage(glossary, hasGlossaryPage, { label }) {
  if (glossary.length > 0 && !hasGlossaryPage) throw new Error(`${label} glossary: build the glossary page before the first term (the glossary is not empty, but no glossary page exists)`);
}

/**
 * How a prerequisite in another book is looked up: `<prefix>:<id>` against that book's topic list. The link is only
 * given when the other book's page is live, so a "needs" line never points at a page that does not exist. The
 * returned function carries `prefixes`, so buildGraph can name the known books when a need has an unknown prefix.
 * @param {Record<string, { topics: { id: string, title: string }[], isLive: (id: string) => boolean, hrefBase: string, label: string }>} books
 */
export function makeExternalResolver(books) {
  const titlesByBook = new Map(Object.entries(books).map(([prefix, book]) => [prefix, new Map(book.topics.map((topic) => [topic.id, topic.title]))]));
  const resolve = (prefix, id) => {
    const titles = titlesByBook.get(prefix);
    if (!titles?.has(id)) return undefined;
    const book = books[prefix];
    return { title: titles.get(id), bookLabel: book.label, ...(book.isLive(id) ? { href: `${book.hrefBase}${id}.html` } : {}) };
  };
  resolve.prefixes = Object.keys(books);
  return resolve;
}

/**
 * A plain list of one part's topics for the hub (it works without the pyramid and without JavaScript).
 * @param {number} part
 * @param {Map<string, { id: string, title: string, part: number, strand: string, strandName: string, status: string }>} graph
 * @param {(part: number) => string} [listLabel] the list's accessible name; "Part N topics" unless the book says otherwise
 */
export function renderPartList(part, graph, listLabel = (n) => `Part ${n} topics`) {
  const items = [...graph.values()].filter((topic) => topic.part === part).map((topic) => {
    const chip = `<span class="chip chip-${topic.strand}">${topic.strandName}</span>`;
    return topic.status === 'live'
      ? `<li><a href="${topic.id}.html">${topic.title}</a> ${chip}</li>`
      : `<li>${topic.title} ${chip} <span class="soon">coming soon</span></li>`;
  }).join('\n        ');
  return `<ul class="year-list" aria-label="${listLabel(part)}">\n        ${items}\n      </ul>`;
}
