#!/usr/bin/env node
// Builds the Beyond A-level course (public/courses/beyond/) from src/book/beyond/ (topic graph, glossary, pages) and
// src/pages/courses/beyond/*.html. scripts/build.mjs runs this after the Further Mechanics build, so `npm run build`
// builds every book; it can also be run on its own. Design: docs/step-tmua-plan.md.
//
// The build itself is shared with the other topic books (scripts/build-topic-book.mjs); this file is the config.
// Prerequisites written "al:<id>", "fp:<id>" or "me:<id>" point into A-level Pure, Further Pure or A-level Mechanics
// (src/book/beyond/external-books.mjs). The course is linked and indexed (links stage, 20 Dec 2026); only the answer keys carry noindex.

import { fileURLToPath } from 'node:url';
import { dirname, join } from 'node:path';
import { STRANDS, PARTS, TOPICS } from '../src/book/beyond/topics.mjs';
import { GLOSSARY } from '../src/book/beyond/glossary.mjs';
import { BEYOND_PAGES, beyondTopicTitle, beyondTopicDescription } from '../src/book/beyond/pages.mjs';
import { BEYOND_EXTERNAL_BOOKS, BEYOND_EXTERNAL_BOOK_NAMES } from '../src/book/beyond/external-books.mjs';
import { routeTokens } from '../src/book/beyond/route.mjs';
import { buildTopicBook } from './build-topic-book.mjs';

const root = join(dirname(fileURLToPath(import.meta.url)), '..');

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
  extraCss: ['css/book.css', 'css/book-alevel.css', 'css/book-beyond.css'],
  externalBooks: BEYOND_EXTERNAL_BOOKS,
  pageFacts: { externalBookNames: BEYOND_EXTERNAL_BOOK_NAMES },
  requireRoadmap: true,
  extraTokens: routeTokens(),
});
