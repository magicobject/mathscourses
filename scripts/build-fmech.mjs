#!/usr/bin/env node
// Builds the Further Mechanics course (public/courses/further-mechanics/) from src/book/fmech/ (topic graph,
// glossary, pages, figures, standard results) and src/pages/courses/further-mechanics/*.html. scripts/build.mjs runs
// this after the Further Statistics build, so `npm run build` builds every book; it can also be run on its own.
// Design: docs/further-mechanics-plan.md (it follows the Mechanics book: page facts, one set of files per topic).
//
// The build itself is shared with the other topic books (scripts/build-topic-book.mjs); this file is the config.
// Prerequisites written "me:<id>", "al:<id>" or "fp:<id>" point into A-level Mechanics, A-level Pure or Further Pure
// (src/book/fmech/external-books.mjs). Every topic names its exam boards (there is no common core).
// The page facts use the default (A-level Mechanics) wording: g = 9.8 and "Calculator or by hand?".
// The {standard-results} token is the "Formulae you are given" box, from src/book/fmech/standard-results.mjs.
// Until plan batch 10 the course is an unlinked skeleton, and every page is noindex (src/book/fmech/pages.mjs).

import { fileURLToPath } from 'node:url';
import { dirname, join } from 'node:path';
import { STRANDS, PARTS, BOARDS, TOPICS } from '../src/book/fmech/topics.mjs';
import { GLOSSARY } from '../src/book/fmech/glossary.mjs';
import { FMECH_PAGES, SKELETON_ROBOTS, fmechTopicTitle, fmechTopicDescription } from '../src/book/fmech/pages.mjs';
import { FMECH_EXTERNAL_BOOKS, FMECH_EXTERNAL_BOOK_NAMES } from '../src/book/fmech/external-books.mjs';
import { standardResultsBox } from '../src/book/fmech/standard-results.mjs';
import { buildTopicBook } from './build-topic-book.mjs';

const root = join(dirname(fileURLToPath(import.meta.url)), '..');

await buildTopicBook({
  root,
  book: 'further-mechanics',
  bookId: 'fmech',
  dataDir: 'src/book/fmech',
  topics: TOPICS,
  strands: STRANDS,
  parts: PARTS,
  boards: BOARDS,
  boardParts: [1, 2, 3, 4],
  glossary: GLOSSARY,
  hubPages: FMECH_PAGES,
  topicTitle: fmechTopicTitle,
  topicDescription: fmechTopicDescription,
  courseName: 'Further Mechanics Course',
  extraCss: ['css/book.css', 'css/book-alevel.css', 'css/book-mech.css', 'css/book-fmech.css'],
  externalBooks: FMECH_EXTERNAL_BOOKS,
  extraTokens: { 'standard-results': standardResultsBox },
  pageFacts: { externalBookNames: FMECH_EXTERNAL_BOOK_NAMES },
  requireRoadmap: true,
  topicRobots: SKELETON_ROBOTS,
});
