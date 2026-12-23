#!/usr/bin/env node
// Builds the University Maths section (public/university/) from src/book/university/ (subjects, glossary, figures) and
// src/pages/university/*.html. scripts/build.mjs runs this, so `npm run build` builds it; it can also be run on its own.
// Plan: docs/university-maths-plan.md. How to add a subject: docs/university-maths-authoring.md.
//
// The build itself is shared with the topic books (scripts/build-topic-book.mjs). Here a "topic" is a subject, a "part"
// is a band of the map, and there are no teacher answer keys.

import { fileURLToPath } from 'node:url';
import { dirname, join } from 'node:path';
import { BANDS, STATUSES, STRANDS, SUBJECTS } from '../src/book/university/subjects.mjs';
import { GLOSSARY, GLOSSARY_STRANDS } from '../src/book/university/glossary.mjs';
import { PREVIEW_ROBOTS, UNIVERSITY_PAGES, subjectPageDescription, subjectPageTitle } from '../src/book/university/pages.mjs';
import { buildTopicBook } from './build-topic-book.mjs';
import { bandOf, checkSubjects, renderAreaOptions, renderBand, renderFirstTwoYearsDiagram, renderFirstYearList, renderNeedsAndLeadsTo, renderWhen } from './university-map.mjs';

const root = join(dirname(fileURLToPath(import.meta.url)), '..');

checkSubjects(SUBJECTS, { strands: STRANDS, statuses: STATUSES, bands: BANDS });

// The shared build uses `status` for live or planned, so a subject's own core or option label is passed as `requirement`.
const topics = SUBJECTS.map((subject) => ({ ...subject, requirement: subject.status, part: bandOf(subject, BANDS), flip: subject.question }));

/** A token that only makes sense on a subject's own page. */
const onSubjectPage = (name, render) => ({ topic, graph }) => {
  if (!topic) throw new Error(`university: {${name}} is only for a subject page`);
  return render(topic, graph);
};

await buildTopicBook({
  root,
  book: 'university',
  bookId: 'university',
  folder: 'university',
  dataDir: 'src/book/university',
  topics,
  strands: GLOSSARY_STRANDS,
  parts: BANDS,
  glossary: GLOSSARY,
  hubPages: UNIVERSITY_PAGES,
  topicTitle: subjectPageTitle,
  topicDescription: subjectPageDescription,
  topicRobots: PREVIEW_ROBOTS,
  courseName: 'University Maths',
  extraCss: ['css/book.css', 'css/book-alevel.css', 'css/book-university.css'],
  externalBooks: {},
  hasAnswerKeys: false,
  searchGlossaryHref: 'glossary.html',
  requireRoadmap: true,
  // A word with an everyday meaning (Or, Some, Normal) would be linked wherever it is used in its everyday sense.
  neverAutoLink: new Set(GLOSSARY.filter((entry) => entry.watch).map((entry) => entry.id)),
  extraTokens: {
    'needs-and-leads-to': onSubjectPage('needs-and-leads-to', renderNeedsAndLeadsTo),
    when: onSubjectPage('when', (subject) => renderWhen(subject, STATUSES)),
    'glossary-area-options': () => renderAreaOptions(GLOSSARY, GLOSSARY_STRANDS),
    'first-year-list': ({ graph }) => renderFirstYearList(graph),
    'first-two-years-diagram': ({ graph }) => renderFirstTwoYearsDiagram(graph),
    ...Object.fromEntries(Object.keys(BANDS).map((band) => [`band-${band}`, ({ graph }) => renderBand(Number(band), graph, STATUSES)])),
  },
});
