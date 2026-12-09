#!/usr/bin/env node
// Builds the Further Pure course (public/courses/further-pure/) from src/book/further/ (topic graph, glossary,
// pages) and src/pages/courses/further-pure/*.html. scripts/build.mjs runs this at the end, so `npm run build` builds
// every book; it can also be run on its own. Design: docs/further-pure-engine-design.md.
//
// It is modelled on scripts/build-alevel.mjs and shares the page shell and helpers with the other books. Differences
// by design: a topic is live when its page exists (no status field); a prerequisite written "al:<id>" points into the
// A-level course; Part 3 topics carry the exam boards they are for; no voice output at all.

import { readFileSync, writeFileSync, existsSync, mkdirSync, readdirSync } from 'node:fs';
import { fileURLToPath, pathToFileURL } from 'node:url';
import { dirname, join } from 'node:path';
import { NAV } from '../src/pages.config.mjs';
import { STRANDS, PARTS, BOARDS, TOPICS } from '../src/book/further/topics.mjs';
import { GLOSSARY } from '../src/book/further/glossary.mjs';
import { FURTHER_PAGES, furtherTopicTitle, furtherTopicDescription } from '../src/book/further/pages.mjs';
import { TOPICS as ALEVEL_TOPICS } from '../src/book/alevel/topics.mjs';
import {
  buildGraph, expandInline, addQuestionIds, countQuestions, checkClosedAttributes,
  renderPrereqs, renderUnlocks, renderPyramid, renderWords,
  renderAnswerKey, plainText, addHeadingIds,
} from './book-lib.mjs';
import {
  validateFurtherTopics, checkEveryPageHasATopic, checkEveryExtrasFileHasATopic, checkGlossaryHasAPage, parseTopicExtras,
  makeExternalResolver, renderPartList,
} from './further-lib.mjs';
import { buildSearchIndex, renderSearchBox } from './book-search-lib.mjs';
import { loadShell, renderShell } from './page-shell.mjs';

const root = join(dirname(fileURLToPath(import.meta.url)), '..');
const read = (path) => readFileSync(join(root, path), 'utf8');
const BOOK = 'further-pure';
const BOOK_ID = 'further';
const SRC = `src/pages/courses/${BOOK}`;
const shell = loadShell(root);

// Figures: src/book/further/figures/<topic-id>.mjs each export FIGURES = { '<topic-id>-<name>': () => '<svg ...>' }.
// A page writes {fig:topic-id-name}; the build draws it. An unknown id, or an id that does not start with its file's
// name, fails the build. The folder does not exist until the first figure is written.
const FIGURES = {};
const figureFolder = join(root, 'src/book/further/figures');
for (const file of existsSync(figureFolder) ? readdirSync(figureFolder).filter((f) => f.endsWith('.mjs')).sort() : []) {
  const owner = file.replace(/\.mjs$/, '');
  const mod = await import(pathToFileURL(join(figureFolder, file)).href);
  for (const [id, draw] of Object.entries(mod.FIGURES ?? {})) {
    if (!id.startsWith(`${owner}-`)) throw new Error(`further figures/${file}: "${id}" must start with "${owner}-"`);
    if (FIGURES[id]) throw new Error(`further figures: duplicate id "${id}"`);
    FIGURES[id] = draw;
  }
}
const expandFigures = (html, where) => html.replace(/\{fig:([a-z0-9-]+)\}/g, (_, id) => {
  if (!FIGURES[id]) throw new Error(`${where}: unknown figure "${id}"`);
  return FIGURES[id]();
});

// Per-topic glossary words and search words: src/book/further/topics/<id>.mjs exports TOPIC_EXTRAS = { words?, aka? }.
const extrasFolder = join(root, 'src/book/further/topics');
checkEveryExtrasFileHasATopic(
  existsSync(extrasFolder) ? readdirSync(extrasFolder).filter((f) => f.endsWith('.mjs')).map((f) => f.replace(/\.mjs$/, '')) : [],
  TOPICS.map((t) => t.id),
);
const extrasFor = async (id) => {
  const file = join(extrasFolder, `${id}.mjs`);
  return existsSync(file) ? parseTopicExtras(id, (await import(pathToFileURL(file).href)).TOPIC_EXTRAS) : {};
};

validateFurtherTopics(TOPICS, { strands: STRANDS, parts: PARTS, boards: BOARDS });
const pageIds = existsSync(join(root, SRC)) ? readdirSync(join(root, SRC)).filter((f) => f.endsWith('.html')).map((f) => f.replace(/\.html$/, '')) : [];
const hubPageIds = FURTHER_PAGES.map((p) => p.slug.replace(`courses/${BOOK}/`, ''));
checkEveryPageHasATopic(pageIds, TOPICS.map((t) => t.id), hubPageIds);

const hasPage = (id) => existsSync(join(root, `${SRC}/${id}.html`));
const resolveExternal = makeExternalResolver(ALEVEL_TOPICS, (id) => ALEVEL_TOPICS.find((t) => t.id === id)?.status === 'live');
const topics = [];
for (const topic of TOPICS) {
  const extras = await extrasFor(topic.id);
  topics.push({ ...topic, ...extras, words: extras.words ?? [], status: hasPage(topic.id) ? 'live' : 'planned', strandName: STRANDS[topic.strand].short });
}
const graph = buildGraph(topics, { hasPage, resolveExternal });

// No Further glossary page exists yet: a term would be lost, so the build refuses one.
checkGlossaryHasAPage(GLOSSARY, pageIds.includes('glossary'));
const glossaryById = new Map(GLOSSARY.map((g) => [g.id, g]));
if (glossaryById.size !== GLOSSARY.length) throw new Error('further glossary: duplicate term id');
for (const g of GLOSSARY) {
  if (!STRANDS[g.strand]) throw new Error(`further glossary: "${g.id}" has unknown strand "${g.strand}"`);
}
for (const topic of graph.values()) {
  for (const word of topic.words) {
    if (!glossaryById.has(word)) throw new Error(`further topics: "${topic.id}" lists unknown glossary word "${word}"`);
  }
}

const liveTopics = [...graph.values()].filter((t) => t.status === 'live');
const usage = new Map();
const questionCounts = new Map(liveTopics.map((t) => [t.id, countQuestions(read(`${SRC}/${t.id}.html`))]));

const renderStrandLegend = () => Object.entries(STRANDS)
  .map(([id, strand]) => `<li><span class="chip chip-${id}">${strand.short}</span></li>`)
  .join('\n      ');

function renderBookContent(page, raw) {
  const topic = page.bookTopic ? graph.get(page.bookTopic) : null;
  checkClosedAttributes(raw, page.slug);
  let html = raw;
  if (topic) html = addQuestionIds(html, topic.id);
  html = html
    .replaceAll('{prereqs}', () => (topic ? renderPrereqs(topic.id, graph) : ''))
    .replaceAll('{unlocks}', () => (topic ? renderUnlocks(topic.id, graph) : ''))
    .replaceAll('{pyramid}', () => renderPyramid(graph))
    .replaceAll('{words}', () => (topic ? renderWords(topic.id, graph, glossaryById) : ''))
    .replaceAll('{strand-legend}', () => renderStrandLegend())
    .replace(/\{part-([123])-list\}/g, (_, part) => renderPartList(Number(part), graph))
    .replace(/\{qcount:([a-z0-9-]+)\}/g, (_, id) => {
      if (!questionCounts.has(id)) throw new Error(`qcount: "${id}" is not a live topic`);
      return String(questionCounts.get(id));
    });
  // {m:...} inside an attribute (data-why, data-answers, title ...) would put MathML and quotes inside the quotes and silently break the page.
  const inAttribute = html.match(/[\w-]+="[^"]*\{md?:[^"]*"/);
  if (inAttribute) throw new Error(`${page.slug}: maths shorthand inside an attribute (use plain text and entities there): ${inAttribute[0].slice(0, 80)}`);
  html = expandFigures(html, page.slug);
  html = addHeadingIds(html);
  html = expandInline(html, { glossaryById, usage: topic ? usage : undefined, page: topic?.id ?? page.slug });
  const leftover = html.match(/\{(frac|term|qcount|prereqs|unlocks|pyramid|words|part-[123]-list|strand-legend|m|md|fig)[:}]/);
  if (leftover) throw new Error(`${page.slug}: unexpanded shorthand ${leftover[0]}`);
  return html;
}

const bookTopicPages = liveTopics.map((t) => ({
  slug: `courses/${BOOK}/${t.id}`,
  bookTopic: t.id,
  title: furtherTopicTitle(t),
  description: furtherTopicDescription(t),
}));
const keyPages = liveTopics.map((t) => ({
  slug: `courses/${BOOK}/key/${t.id}`,
  book: 'key',
  keyTopic: t.id,
  base: '../../../',
  robots: 'noindex, nofollow', // the answers stay out of search results
  title: `${t.title}: teacher answer key | Further Pure Maths Course | Maths Courses`,
  description: `Answers and mark schemes for every question on the ${t.title} page.`,
}));

const pageDefaults = {
  base: '../../',
  active: null,
  extraCss: ['css/book.css', 'css/book-alevel.css', 'css/book-further.css'],
  // The figure-label font (latin, bold), preloaded so labels are first drawn, and measured by the tests, in it.
  preloadFonts: ['fonts/source-sans-3-latin-700-normal.woff2'],
  extraBootScripts: ['js/book-boot.js'],
  extraModuleScripts: ['js/book.mjs', 'js/book-search-ui.mjs'],
};

const searchPages = [];
for (const page of [...FURTHER_PAGES, ...bookTopicPages, ...keyPages]) {
  const merged = { ...pageDefaults, ...page };
  let content = merged.keyTopic
    ? renderAnswerKey(graph.get(merged.keyTopic), expandFigures(read(`${SRC}/${merged.keyTopic}.html`), merged.slug), {
      openHref: `../${merged.keyTopic}.html`, backHref: '../index.html', backText: 'Back to the course', bookId: BOOK_ID,
    })
    : read(`src/pages/${merged.slug}.html`).trimEnd();
  if (!merged.keyTopic) {
    content = renderBookContent(merged, content);
    // No voice output anywhere in this course: every page says so, and book.mjs skips all of it.
    content = content.replace('<main class="book', `<main id="main" tabindex="-1" data-book-id="${BOOK_ID}" data-audio="off" class="book`);
    const topic = merged.bookTopic ? graph.get(merged.bookTopic) : null;
    searchPages.push({
      href: `${merged.slug.replace(`courses/${BOOK}/`, '')}.html`,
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

  const html = renderShell({ shell, nav: NAV, merged, content, isBook: true, searchBox: renderSearchBox(merged.base ?? '', `courses/${BOOK}`) });
  const outFile = join(root, 'public', `${merged.slug}.html`);
  mkdirSync(dirname(outFile), { recursive: true });
  writeFileSync(outFile, html);
  console.log(`built public/${merged.slug}.html`);
}

const searchIndex = buildSearchIndex({ pages: searchPages, glossary: GLOSSARY, strands: STRANDS, glossaryHref: 'index.html', synonyms: {} });
writeFileSync(join(root, `public/courses/${BOOK}/search-index.json`), JSON.stringify(searchIndex));
console.log(`built public/courses/${BOOK}/search-index.json (${searchIndex.length} entries)`);
