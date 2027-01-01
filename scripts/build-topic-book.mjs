// Builds one topic book on the Further Pure pattern: public/courses/<book>/ from src/book/<data>/ (topic graph,
// glossary, pages, figures, per-topic extras) and src/pages/courses/<book>/*.html. Each book is a short config:
// scripts/build-further.mjs and scripts/build-stats.mjs. Design: docs/further-pure-engine-design.md and
// docs/alevel-statistics-engine-design.md (section 1, which moved this body here from build-further.mjs unchanged).
//
// It is modelled on scripts/build-alevel.mjs and shares the page shell and helpers with the other books. Differences
// by design: a topic is live when its page exists (no status field); a prerequisite written "<prefix>:<id>" points
// into another book (`externalBooks`); topics in `boardParts` carry the exam boards they are for; no voice output.

import { markPushSection } from './book-build-lib.mjs';
import { expandGraphLinks, removeGraphLinks } from './graph-links.mjs';
import { readFileSync, writeFileSync, existsSync, mkdirSync, readdirSync } from 'node:fs';
import { pathToFileURL } from 'node:url';
import { dirname, join } from 'node:path';
import { NAV } from '../src/pages.config.mjs';
import {
  buildGraph, expandInline, addQuestionIds, countQuestions, checkClosedAttributes,
  renderPrereqs, renderUnlocks, renderPyramid, renderWords,
  renderAnswerKey, plainText, addHeadingIds, renderGlossaryPage, buildAutoPatterns, renderRoadmap,
} from './book-lib.mjs';
import { expandPageFacts } from './page-facts.mjs';
import {
  validateTopics, checkEveryPageHasATopic, checkEveryExtrasFileHasATopic, checkGlossaryHasAPage, parseTopicExtras,
  makeExternalResolver, renderPartList,
} from './topic-book-lib.mjs';
import { buildSearchIndex, renderSearchBox } from './book-search-lib.mjs';
import { loadShell, renderShell } from './page-shell.mjs';
import { loadTermFigures, addTermFigureBlock } from './term-figures-lib.mjs';

/**
 * @typedef {object} TopicBookConfig
 * @property {string} root the repo root
 * @property {string} [folder] the folder of the pages, in src/pages/ and in the built site (default 'courses/<book>'; University Maths uses 'university')
 * @property {string} book the URL folder under courses/ (e.g. 'further-pure')
 * @property {string} bookId the book's id (data-book-id, progress key, error labels; e.g. 'further')
 * @property {string} dataDir the book's data folder (e.g. 'src/book/further'): topics.mjs, figures/, topics/
 * @property {{ id: string, title: string, strand: string, part: number, needs: string[], flip: string, boards?: string[] }[]} topics
 * @property {Record<string, { name: string, short: string }>} strands
 * @property {Record<string, { name: string }>} parts
 * @property {Record<string, { name: string }>} [boards]
 * @property {number[]} [boardParts] the parts whose topics name exam boards
 * @property {{ id: string, term: string, strand: string }[]} glossary
 * @property {{ slug: string, title: string, description: string }[]} hubPages the non-topic pages
 * @property {(topic: object) => string} topicTitle
 * @property {(topic: object) => string} topicDescription
 * @property {string} courseName used in the answer keys' titles (e.g. 'Further Pure Maths Course')
 * @property {string[]} extraCss
 * @property {'gcse' | 'a-level' | 'further'} [graphSketcherLevel] the level the app opens at from this book's {graph:...} links; left out, the book may not link to it
 * @property {Record<string, { topics: { id: string, title: string }[], isLive: (id: string) => boolean, hrefBase: string, label: string }>} externalBooks
 * @property {Record<string, (page: { topic: object | null, graph: Map<string, object> }) => string>} [extraTokens] `{name}` tokens this book's pages may use, e.g. { 'data-table': () => html }; each is given the topic whose page it is on (null on a hub page) and the topic graph
 * @property {{ externalBookNames?: Record<string, string>, wording?: import('./page-facts.mjs').PageFactsWording }} [pageFacts] opt in to {page-facts} on this book's topic pages (scripts/page-facts.mjs); externalBookNames: how a cross-book prerequisite names its book, by prefix; wording: the calculator and accuracy paragraphs (default: the Mechanics wording)
 * @property {boolean} [requireRoadmap] every topic page must have {roadmap} ("The plan for this page"; docs/course-lessons.md); checked after {page-facts}, which writes it
 * @property {(topicId: string) => string} [topicEndNote] html added at the foot of a topic page's last section (the "Going further" line); return '' for none
 * @property {string} [topicRobots] a robots line for every topic page (e.g. 'noindex, nofollow' while a course is an unlinked skeleton); none by default
 * @property {boolean} [hasAnswerKeys] build a teacher answer key for every topic page (default true)
 * @property {Set<string>} [neverAutoLink] ids of glossary terms the build must not link by itself in questions and glossary entries (default: the list in book-lib.mjs)
 * @property {(part: number) => string} [partListLabel] the accessible name of a part's topic list on the hub (default "Part N topics")
 */

/** @param {TopicBookConfig} config */
export async function buildTopicBook(config) {
  const {
    root, book: BOOK, bookId: BOOK_ID, dataDir, topics: TOPICS, strands: STRANDS, parts: PARTS, boards: BOARDS = {}, boardParts = [],
    glossary: GLOSSARY, hubPages, topicTitle, topicDescription, courseName, extraCss, externalBooks, extraTokens = {},
    folder: FOLDER = `courses/${BOOK}`, hasAnswerKeys = true, neverAutoLink,
    finishFigure = (svg) => svg, // a book's last step for every picture it draws (scripts/build-mech.mjs)
    graphSketcherLevel,
  } = config;
  const baseToSiteRoot = '../'.repeat(FOLDER.split('/').length);
  const label = BOOK_ID;
  const topicsPath = `${dataDir}/topics.mjs`;
  const bookNames = { label, topicsPath };
  const read = (path) => readFileSync(join(root, path), 'utf8');
  const SRC = `src/pages/${FOLDER}`;
  const shell = loadShell(root);

  // Figures: <dataDir>/figures/<topic-id>.mjs each export FIGURES = { '<topic-id>-<name>': () => '<svg ...>' }.
  // A page writes {fig:topic-id-name}; the build draws it. An unknown id, or an id that does not start with its file's
  // name, fails the build. The folder does not exist until the first figure is written.
  const FIGURES = {};
  const figureFolder = join(root, dataDir, 'figures');
  for (const file of existsSync(figureFolder) ? readdirSync(figureFolder).filter((f) => f.endsWith('.mjs')).sort() : []) {
    const owner = file.replace(/\.mjs$/, '');
    const mod = await import(pathToFileURL(join(figureFolder, file)).href);
    for (const [id, draw] of Object.entries(mod.FIGURES ?? {})) {
      if (!id.startsWith(`${owner}-`)) throw new Error(`${label} figures/${file}: "${id}" must start with "${owner}-"`);
      if (FIGURES[id]) throw new Error(`${label} figures: duplicate id "${id}"`);
      FIGURES[id] = draw;
    }
  }
  const expandFigures = (html, where) => html.replace(/\{fig:([a-z0-9-]+)\}/g, (_, id) => {
    if (!FIGURES[id]) throw new Error(`${where}: unknown figure "${id}"`);
    return finishFigure(FIGURES[id]());
  });

  // Per-topic glossary words and search words: <dataDir>/topics/<id>.mjs exports TOPIC_EXTRAS = { words?, aka? }.
  const extrasFolder = join(root, dataDir, 'topics');
  checkEveryExtrasFileHasATopic(
    existsSync(extrasFolder) ? readdirSync(extrasFolder).filter((f) => f.endsWith('.mjs')).map((f) => f.replace(/\.mjs$/, '')) : [],
    TOPICS.map((t) => t.id),
    bookNames,
  );
  const extrasFor = async (id) => {
    const file = join(extrasFolder, `${id}.mjs`);
    return existsSync(file) ? parseTopicExtras(id, (await import(pathToFileURL(file).href)).TOPIC_EXTRAS, bookNames) : {};
  };

  validateTopics(TOPICS, { label, strands: STRANDS, parts: PARTS, boards: BOARDS, boardParts });
  const pageIds = existsSync(join(root, SRC)) ? readdirSync(join(root, SRC)).filter((f) => f.endsWith('.html')).map((f) => f.replace(/\.html$/, '')) : [];
  const hubPageIds = hubPages.map((p) => p.slug.replace(`${FOLDER}/`, ''));
  checkEveryPageHasATopic(pageIds, TOPICS.map((t) => t.id), hubPageIds, bookNames);

  const hasPage = (id) => existsSync(join(root, `${SRC}/${id}.html`));
  const resolveExternal = makeExternalResolver(externalBooks);
  const topics = [];
  for (const topic of TOPICS) {
    const extras = await extrasFor(topic.id);
    topics.push({ ...topic, ...extras, words: extras.words ?? [], status: hasPage(topic.id) ? 'live' : 'planned', strandName: STRANDS[topic.strand].short });
  }
  const graph = buildGraph(topics, { hasPage, resolveExternal });

  // A term with no glossary page would be lost: the build refuses one.
  checkGlossaryHasAPage(GLOSSARY, pageIds.includes('glossary'), bookNames);
  const glossaryById = new Map(GLOSSARY.map((g) => [g.id, g]));
  const termFigures = Object.fromEntries(Object.entries(await loadTermFigures(root, dataDir, glossaryById, label)).map(([id, svg]) => [id, finishFigure(svg)]));
  if (glossaryById.size !== GLOSSARY.length) throw new Error(`${label} glossary: duplicate term id`);
  for (const g of GLOSSARY) {
    if (!STRANDS[g.strand]) throw new Error(`${label} glossary: "${g.id}" has unknown strand "${g.strand}"`);
  }
  for (const topic of graph.values()) {
    for (const word of topic.words) {
      if (!glossaryById.has(word)) throw new Error(`${label} topics: "${topic.id}" lists unknown glossary word "${word}"`);
    }
  }

  const liveTopics = [...graph.values()].filter((t) => t.status === 'live');
  const usage = new Map();
  const questionCounts = new Map(liveTopics.map((t) => [t.id, countQuestions(read(`${SRC}/${t.id}.html`))]));

  const renderStrandLegend = () => Object.entries(STRANDS)
    .map(([id, strand]) => `<li><span class="chip chip-${id}">${strand.short}</span></li>`)
    .join('\n      ');

  const extraTokenNames = Object.keys(extraTokens);
  for (const name of extraTokenNames) {
    if (!/^[a-z][a-z0-9-]*$/.test(name)) throw new Error(`${label}: extra token "${name}" must be lower-case letters, digits and hyphens`);
  }
  const leftoverPattern = new RegExp(`\\{(${['frac', 'term', 'qcount', 'prereqs', 'unlocks', 'pyramid', 'words', 'part-\\d+-list', 'strand-legend', 'm', 'md', 'fig', ...extraTokenNames].join('|')})[:}]`);

  function renderBookContent(page, raw) {
    const topic = page.bookTopic ? graph.get(page.bookTopic) : null;
    checkClosedAttributes(raw, page.slug);
    let html = raw;
    if (topic) html = addQuestionIds(html, topic.id);
    if (topic) html = markPushSection(html, page.slug);
    html = html
      .replaceAll('{prereqs}', () => (topic ? renderPrereqs(topic.id, graph) : ''))
      .replaceAll('{unlocks}', () => (topic ? renderUnlocks(topic.id, graph) : ''))
      .replaceAll('{pyramid}', () => renderPyramid(graph))
      .replaceAll('{words}', () => (topic ? renderWords(topic.id, graph, glossaryById) : ''))
      .replaceAll('{strand-legend}', () => renderStrandLegend())
      .replace(/\{part-(\d+)-list\}/g, (whole, part) => {
        if (!(part in PARTS)) throw new Error(`${page.slug}: ${whole} is not a part of this book`);
        return renderPartList(Number(part), graph, config.partListLabel);
      })
      .replace(/\{qcount:([a-z0-9-]+)\}/g, (_, id) => {
        if (!questionCounts.has(id)) throw new Error(`qcount: "${id}" is not a live topic`);
        return String(questionCounts.get(id));
      });
    for (const name of extraTokenNames) html = html.replaceAll(`{${name}}`, () => extraTokens[name]({ topic, graph }));
    // {m:...} inside an attribute (data-why, data-answers, title ...) would put MathML and quotes inside the quotes and silently break the page.
    const inAttribute = html.match(/[\w-]+="[^"]*\{md?:[^"]*"/);
    if (inAttribute) throw new Error(`${page.slug}: maths shorthand inside an attribute (use plain text and entities there): ${inAttribute[0].slice(0, 80)}`);
    html = expandGraphLinks(html, { where: page.slug, level: graphSketcherLevel, base: page.base });
    html = expandFigures(html, page.slug);
    html = addHeadingIds(html);
    if (html.includes('{page-facts}') && !config.pageFacts) throw new Error(`${page.slug}: {page-facts} is not switched on for this book`);
    if (config.pageFacts) html = expandPageFacts(html, { slug: page.slug, topic, graph, externalBookNames: config.pageFacts.externalBookNames, wording: config.pageFacts.wording });
    if (config.requireRoadmap && topic && !html.includes('{roadmap}')) throw new Error(`${label} ${topic.id}: a topic page needs {roadmap} after its breadcrumb`);
    html = renderRoadmap(html, page.slug, topic?.facts?.lessonAims);
    const endNote = topic && config.topicEndNote ? config.topicEndNote(topic.id) : '';
    if (endNote) {
      const closing = /(\s*<\/div>\s*<\/section>\s*<\/main>\s*)$/;
      if (!closing.test(html)) throw new Error(`${label} ${topic.id}: no closing section to add the end note to`);
      html = html.replace(closing, (_, tail) => `\n    ${endNote}${tail}`);
    }
    html = expandInline(html, { glossaryById, usage: topic ? usage : undefined, page: topic?.id ?? page.slug });
    html = addTermFigureBlock(html, termFigures);
    const leftover = html.match(leftoverPattern);
    if (leftover) throw new Error(`${page.slug}: unexpanded shorthand ${leftover[0]}`);
    return html;
  }

  const bookTopicPages = liveTopics.map((t) => ({
    slug: `${FOLDER}/${t.id}`,
    bookTopic: t.id,
    title: topicTitle(t),
    description: topicDescription(t),
    ...(config.topicRobots ? { robots: config.topicRobots } : {}),
  }));
  const keyPages = (hasAnswerKeys ? liveTopics : []).map((t) => ({
    slug: `${FOLDER}/key/${t.id}`,
    book: 'key',
    keyTopic: t.id,
    base: `${baseToSiteRoot}../`,
    robots: 'noindex, nofollow', // the answers stay out of search results
    title: `${t.title}: teacher answer key | ${courseName} | Maths Courses`,
    description: `Answers and mark schemes for every question on the ${t.title} page.`,
  }));

  const pageDefaults = {
    base: baseToSiteRoot,
    active: null,
    extraCss,
    // The figure-label font (latin, bold), preloaded so labels are first drawn, and measured by the tests, in it.
    preloadFonts: ['fonts/source-sans-3-latin-700-normal.woff2'],
    extraBootScripts: ['js/book-boot.js'],
    extraModuleScripts: ['js/book.mjs', 'js/book-search-ui.mjs'],
  };

  // Glossary last: it needs the term usage collected from every other page.
  const allPages = [...hubPages, ...bookTopicPages, ...keyPages];
  const orderedPages = [...allPages.filter((p) => p.book !== 'glossary'), ...allPages.filter((p) => p.book === 'glossary')];
  const glossaryPatterns = buildAutoPatterns(GLOSSARY, neverAutoLink);

  const searchPages = [];
  for (const page of orderedPages) {
    const merged = { ...pageDefaults, ...page };
    let content = merged.keyTopic
      ? renderAnswerKey(graph.get(merged.keyTopic), expandFigures(removeGraphLinks(read(`${SRC}/${merged.keyTopic}.html`)), merged.slug), {
        openHref: `../${merged.keyTopic}.html`, backHref: '../index.html', backText: 'Back to the course', bookId: BOOK_ID,
      })
      : read(`src/pages/${merged.slug}.html`).trimEnd();
    if (!merged.keyTopic) {
      content = renderBookContent(merged, content);
      if (merged.book === 'glossary') {
        const { jump, groups, count } = renderGlossaryPage(GLOSSARY, usage, graph, STRANDS, termFigures, glossaryPatterns);
        content = content
          .replace('{glossary-jump}', () => jump)
          .replace('{glossary-entries}', () => expandInline(groups, { glossaryById, page: 'glossary' }))
          .replaceAll('{glossary-count}', () => String(count));
        if (/\{glossary-/.test(content)) throw new Error(`${label} glossary page: unexpanded glossary token`);
      }
      // No voice output anywhere in this course: every page says so, and book.mjs skips all of it.
      content = content.replace('<main class="book', `<main id="main" tabindex="-1" data-book-id="${BOOK_ID}" data-audio="off" class="book`);
      const topic = merged.bookTopic ? graph.get(merged.bookTopic) : null;
      searchPages.push({
        href: `${merged.slug.replace(`${FOLDER}/`, '')}.html`,
        title: plainText(merged.title.split(' | ')[0]),
        kind: topic ? 'Topic' : 'Page',
        sub: topic ? topic.strandName : 'Course',
        snippet: topic ? topic.flip : merged.description,
        sections: merged.searchSections,
        aliases: [merged.searchWords, topic?.aka, ...(topic?.words ?? []).map((id) => glossaryById.get(id)?.term)].filter(Boolean).join(' '),
        html: content,
      });
    } else {
      content = content.replace('<main class="book', '<main id="main" tabindex="-1" class="book');
    }

    const html = renderShell({ shell, nav: NAV, merged, content, isBook: true, searchBox: renderSearchBox(merged.base ?? '', FOLDER) });
    const outFile = join(root, 'public', `${merged.slug}.html`);
    mkdirSync(dirname(outFile), { recursive: true });
    writeFileSync(outFile, html);
    console.log(`built public/${merged.slug}.html`);
  }

  const searchIndex = buildSearchIndex({ pages: searchPages, glossary: GLOSSARY, strands: STRANDS, glossaryHref: 'glossary.html', synonyms: {} });
  writeFileSync(join(root, `public/${FOLDER}/search-index.json`), JSON.stringify(searchIndex));
  console.log(`built public/${FOLDER}/search-index.json (${searchIndex.length} entries)`);
  return { graph, liveTopics };
}
