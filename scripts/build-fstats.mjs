#!/usr/bin/env node
// Builds the Further Statistics course (public/courses/further-statistics/) from src/book/fstats/ (topic graph,
// glossary, pages, figures, tables) and src/pages/courses/further-statistics/*.html. scripts/build.mjs runs this after
// the Mechanics build, so `npm run build` builds every book; it can also be run on its own.
// Design: docs/further-statistics-plan.md (it follows the Mechanics book: page facts, one set of files per topic).
//
// The build itself is shared with the other topic books (scripts/build-topic-book.mjs); this file is the config.
// Prerequisites written "st:<id>", "fp:<id>" or "al:<id>" point into A-level Statistics, Further Pure or A-level Pure
// (src/book/fstats/external-books.mjs). Every topic names its exam boards (there is no common core).
// The statistical tables are generated from scripts/fstats-distributions.mjs, never typed: the {table-...} tokens below.
// The boards page is generated from topics.mjs (scripts/fstats-boards.mjs): the {boards-...} tokens.

import { fileURLToPath } from 'node:url';
import { dirname, join } from 'node:path';
import { STRANDS, PARTS, BOARDS, TOPICS } from '../src/book/fstats/topics.mjs';
import { GLOSSARY } from '../src/book/fstats/glossary.mjs';
import { FSTATS_PAGES, fstatsTopicTitle, fstatsTopicDescription } from '../src/book/fstats/pages.mjs';
import { FSTATS_EXTERNAL_BOOKS, FSTATS_EXTERNAL_BOOK_NAMES } from '../src/book/fstats/external-books.mjs';
import { FSTATS_WORDING } from './fstats-page-wording.mjs';
import { FSTATS_TABLE_TOKENS } from './fstats-tables.mjs';
import { FSTATS_BOARD_TOKENS } from './fstats-boards.mjs';
import { buildTopicBook } from './build-topic-book.mjs';
import { renderRoute } from './book-route.mjs';
import { STAGES, ROUTE_GROUPS } from '../src/book/fstats/stages.mjs';
import { existsSync } from 'node:fs';

const root = join(dirname(fileURLToPath(import.meta.url)), '..');

// The route section's topics: live when the page exists, as buildTopicBook works it out.
const routeTopics = TOPICS.map((topic) => ({ ...topic, status: existsSync(join(root, 'src/pages/courses/further-statistics', `${topic.id}.html`)) ? 'live' : 'planned' }));
const routeGlossaryById = new Map(GLOSSARY.map((entry) => [entry.id, entry]));

await buildTopicBook({
  root,
  book: 'further-statistics',
  bookId: 'fstats',
  dataDir: 'src/book/fstats',
  topics: TOPICS,
  strands: STRANDS,
  parts: PARTS,
  boards: BOARDS,
  boardParts: [1, 2, 3],
  glossary: GLOSSARY,
  hubPages: FSTATS_PAGES,
  topicTitle: fstatsTopicTitle,
  topicDescription: fstatsTopicDescription,
  courseName: 'Further Statistics Course',
  extraCss: ['css/book.css', 'css/book-alevel.css', 'css/book-stats.css', 'css/book-fstats.css'],
  externalBooks: FSTATS_EXTERNAL_BOOKS,
  extraTokens: { ...FSTATS_TABLE_TOKENS, ...FSTATS_BOARD_TOKENS, route: () => renderRoute(routeTopics, routeGlossaryById, STAGES, { groups: ROUTE_GROUPS, groupField: 'part' }) },
  pageFacts: { externalBookNames: FSTATS_EXTERNAL_BOOK_NAMES, wording: FSTATS_WORDING },
});
