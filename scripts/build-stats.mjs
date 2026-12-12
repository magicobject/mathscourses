#!/usr/bin/env node
// Builds the A-level Statistics course (public/courses/a-level-statistics/) from src/book/stats/ (topic graph,
// glossary, pages) and src/pages/courses/a-level-statistics/*.html. scripts/build.mjs runs this after the Further Pure
// build, so `npm run build` builds every book; it can also be run on its own. Design: docs/alevel-statistics-engine-design.md.
//
// The build itself is shared with Further Pure (scripts/build-topic-book.mjs); this file is the config. Prerequisites
// written "gcse:<id>" or "al:<id>" point into the GCSE or A-level Pure course (src/book/stats/external-books.mjs).

import { fileURLToPath } from 'node:url';
import { dirname, join } from 'node:path';
import { STRANDS, PARTS, TOPICS } from '../src/book/stats/topics.mjs';
import { GLOSSARY } from '../src/book/stats/glossary.mjs';
import { STATS_PAGES, statsTopicTitle, statsTopicDescription } from '../src/book/stats/pages.mjs';
import { STATS_EXTERNAL_BOOKS } from '../src/book/stats/external-books.mjs';
import { buildTopicBook } from './build-topic-book.mjs';

await buildTopicBook({
  root: join(dirname(fileURLToPath(import.meta.url)), '..'),
  book: 'a-level-statistics',
  bookId: 'stats',
  dataDir: 'src/book/stats',
  topics: TOPICS,
  strands: STRANDS,
  parts: PARTS,
  glossary: GLOSSARY,
  hubPages: STATS_PAGES,
  topicTitle: statsTopicTitle,
  topicDescription: statsTopicDescription,
  courseName: 'A-level Statistics Course',
  extraCss: ['css/book.css', 'css/book-alevel.css', 'css/book-stats.css'],
  externalBooks: STATS_EXTERNAL_BOOKS,
});
