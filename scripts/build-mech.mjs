#!/usr/bin/env node
// Builds the A-level Mechanics course (public/courses/a-level-mechanics/) from src/book/mech/ (topic graph, glossary,
// pages, figures) and src/pages/courses/a-level-mechanics/*.html. scripts/build.mjs runs this after the Statistics
// build, so `npm run build` builds every book; it can also be run on its own.
// Design: docs/alevel-mechanics-plan.md (it follows docs/alevel-statistics-engine-design.md).
//
// The build itself is shared with Further Pure and Statistics (scripts/build-topic-book.mjs); this file is the config.
// Prerequisites written "gcse:<id>" or "al:<id>" point into the GCSE or A-level Pure course (src/book/mech/external-books.mjs).
// There is no practice data set and so no extra tokens.

import { fileURLToPath } from 'node:url';
import { dirname, join } from 'node:path';
import { STRANDS, PARTS, TOPICS } from '../src/book/mech/topics.mjs';
import { GLOSSARY } from '../src/book/mech/glossary.mjs';
import { MECH_PAGES, mechTopicTitle, mechTopicDescription } from '../src/book/mech/pages.mjs';
import { MECH_EXTERNAL_BOOKS } from '../src/book/mech/external-books.mjs';
import { clearLabels } from '../src/book/mech/clear-labels.mjs';
import { boxLongFormulas, breakBeforeApprox } from '../src/book/mech/wrap-formulas.mjs';
import { goingFurtherNote } from '../src/book/mech/going-further.mjs';
import { buildTopicBook } from './build-topic-book.mjs';
import { renderRoute } from './book-route.mjs';
import { STAGES, ROUTE_GROUPS } from '../src/book/mech/stages.mjs';
import { existsSync, readFileSync, readdirSync, writeFileSync } from 'node:fs';

const root = join(dirname(fileURLToPath(import.meta.url)), '..');

// "The route" on the hub: a topic is live when its page exists, as in build-topic-book.mjs.
const routeTopics = TOPICS.map((topic) => ({
  ...topic,
  status: existsSync(join(root, 'src/pages/courses/a-level-mechanics', `${topic.id}.html`)) ? 'live' : 'planned',
}));
const routeGlossaryById = new Map(GLOSSARY.map((entry) => [entry.id, entry]));

await buildTopicBook({
  root,
  book: 'a-level-mechanics',
  bookId: 'mech',
  dataDir: 'src/book/mech',
  topics: TOPICS,
  strands: STRANDS,
  parts: PARTS,
  glossary: GLOSSARY,
  hubPages: MECH_PAGES,
  topicTitle: mechTopicTitle,
  topicDescription: mechTopicDescription,
  courseName: 'A-level Mechanics Course',
  extraCss: ['css/book.css', 'css/book-alevel.css', 'css/book-mech.css'],
  externalBooks: MECH_EXTERNAL_BOOKS,
  pageFacts: { externalBookNames: { al: 'A-level Pure', gcse: 'GCSE' } }, // the opening blocks of a page come from its facts (scripts/page-facts.mjs)
  partListLabel: (part) => `Year ${part} topics`, // Part 1 is Year 1 (AS) and Part 2 is Year 2, as the hub says
  extraTokens: { route: () => renderRoute(routeTopics, routeGlossaryById, STAGES, { groups: ROUTE_GROUPS, groupField: 'part' }) },
  topicEndNote: goingFurtherNote, // one "Going further" line to Further Mechanics on five pages (src/book/mech/going-further.mjs)
  finishFigure: clearLabels, // a label a line would run through steps clear of it
  requireRoadmap: true, // the build refuses a topic page with no roadmap (owner's rollout, 14 Dec 2026)
});

// Long "working ≈ answer" formulas get a place to wrap, on every page of the book and its answer keys.
const builtFolder = join(root, 'public/courses/a-level-mechanics');
for (const name of readdirSync(builtFolder, { recursive: true }).filter((file) => file.endsWith('.html'))) {
  const file = join(builtFolder, name);
  writeFileSync(file, boxLongFormulas(breakBeforeApprox(readFileSync(file, 'utf8'))));
}
