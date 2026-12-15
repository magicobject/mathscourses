#!/usr/bin/env node
// Builds the Further Pure course (public/courses/further-pure/) from src/book/further/ (topic graph, glossary,
// pages) and src/pages/courses/further-pure/*.html. scripts/build.mjs runs this near the end, so `npm run build`
// builds every book; it can also be run on its own. Design: docs/further-pure-engine-design.md.
//
// The build itself is shared with the other topic books (scripts/build-topic-book.mjs); this file is the config.
// Prerequisites written "al:<id>" point into the A-level course; Part 3 topics carry the exam boards they are for.

import { fileURLToPath } from 'node:url';
import { dirname, join } from 'node:path';
import { STRANDS, PARTS, BOARDS, TOPICS } from '../src/book/further/topics.mjs';
import { GLOSSARY } from '../src/book/further/glossary.mjs';
import { FURTHER_PAGES, furtherTopicTitle, furtherTopicDescription } from '../src/book/further/pages.mjs';
import { TOPICS as ALEVEL_TOPICS } from '../src/book/alevel/topics.mjs';
import { buildTopicBook } from './build-topic-book.mjs';

await buildTopicBook({
  root: join(dirname(fileURLToPath(import.meta.url)), '..'),
  book: 'further-pure',
  bookId: 'further',
  dataDir: 'src/book/further',
  topics: TOPICS,
  strands: STRANDS,
  parts: PARTS,
  boards: BOARDS,
  boardParts: [3],
  glossary: GLOSSARY,
  hubPages: FURTHER_PAGES,
  topicTitle: furtherTopicTitle,
  topicDescription: furtherTopicDescription,
  courseName: 'Further Pure Maths Course',
  requireRoadmap: true, // every topic page opens with "The plan for this page" (owner, 14 Dec 2026)
  extraCss: ['css/book.css', 'css/book-alevel.css', 'css/book-further.css'],
  externalBooks: {
    al: { topics: ALEVEL_TOPICS, isLive: (id) => ALEVEL_TOPICS.find((t) => t.id === id)?.status === 'live', hrefBase: '../a-level/', label: 'A-level' },
  },
});
