#!/usr/bin/env node
// Builds the Beyond A-level course (public/courses/beyond/) from src/book/beyond/ (topic graph, glossary, pages) and
// src/pages/courses/beyond/*.html. scripts/build.mjs runs this after the Further Mechanics build, so `npm run build`
// builds every book; it can also be run on its own. Design: docs/step-tmua-plan.md.
//
// The build itself is shared with the other topic books (scripts/build-topic-book.mjs); this file is the config.
// Prerequisites written "al:<id>", "fp:<id>" or "me:<id>" point into A-level Pure, Further Pure or A-level Mechanics
// (src/book/beyond/external-books.mjs). The sample practice papers (src/book/beyond/papers.mjs) are built after the
// topics by scripts/beyond-papers.mjs. The course is linked and indexed (links stage, 20 Dec 2026); only the answer keys carry noindex.

import { fileURLToPath } from 'node:url';
import { dirname, join } from 'node:path';
import { STRANDS, PARTS, TOPICS } from '../src/book/beyond/topics.mjs';
import { GLOSSARY } from '../src/book/beyond/glossary.mjs';
import { BEYOND_PAGES, beyondTopicTitle, beyondTopicDescription } from '../src/book/beyond/pages.mjs';
import { BEYOND_EXTERNAL_BOOKS, BEYOND_EXTERNAL_BOOK_NAMES } from '../src/book/beyond/external-books.mjs';
import { PAPERS, PAPER_KINDS, PAPER_STYLES } from '../src/book/beyond/papers.mjs';
import { groupPapersByAudience, routeTokens } from '../src/book/beyond/route.mjs';
import { buildTopicBook } from './build-topic-book.mjs';
import { buildBeyondPapers, renderPapersList } from './beyond-papers.mjs';

const root = join(dirname(fileURLToPath(import.meta.url)), '..');
const EXTRA_CSS = ['css/book.css', 'css/book-alevel.css', 'css/book-beyond.css'];
const topicTitle = (id) => TOPICS.find((t) => t.id === id)?.title;

await buildTopicBook({
  root,
  book: 'beyond',
  bookId: 'beyond',
  dataDir: 'src/book/beyond',
  topics: TOPICS,
  strands: STRANDS,
  parts: PARTS,
  glossary: GLOSSARY,
  hubPages: BEYOND_PAGES,
  topicTitle: beyondTopicTitle,
  topicDescription: beyondTopicDescription,
  courseName: 'Beyond A-level Course',
  extraCss: EXTRA_CSS,
  // The hub's "Practice papers" list, from the one registry (src/book/beyond/papers.mjs; docs/beyond-papers-authoring.md).
  externalBooks: BEYOND_EXTERNAL_BOOKS,
  pageFacts: { externalBookNames: BEYOND_EXTERNAL_BOOK_NAMES },
  graphSketcherLevel: 'a-level', // it starts from A-level; the level only sets the app's keypad and examples
  requireRoadmap: true,
  extraTokens: {
    ...routeTokens(),
    'practice-papers': () => groupPapersByAudience(PAPERS)
      .map(({ name, papers }) => `<h3>${name}</h3>\n      ${renderPapersList(papers, { kinds: PAPER_KINDS, styles: PAPER_STYLES, titleOf: topicTitle })}`)
      .join('\n      '),
  },
});

// The sample practice papers and their answer keys, after the topic pages: their links back into the course are checked
// against the built topic pages.
await buildBeyondPapers({
  root, papers: PAPERS, kinds: PAPER_KINDS, styles: PAPER_STYLES, topics: TOPICS, parts: PARTS, glossary: GLOSSARY, strands: STRANDS, extraCss: EXTRA_CSS,
});
