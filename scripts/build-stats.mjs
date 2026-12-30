#!/usr/bin/env node
// Builds the A-level Statistics course (public/courses/a-level-statistics/) from src/book/stats/ (topic graph,
// glossary, pages, practice data set) and src/pages/courses/a-level-statistics/*.html. scripts/build.mjs runs this
// after the Further Pure build, so `npm run build` builds every book; it can also be run on its own.
// Design: docs/alevel-statistics-engine-design.md.
//
// The build itself is shared with Further Pure (scripts/build-topic-book.mjs); this file is the config. Prerequisites
// written "gcse:<id>" or "al:<id>" point into the GCSE or A-level Pure course (src/book/stats/external-books.mjs).
// The practice data set (src/book/stats/data-set.mjs) is parsed and checked here, copied byte for byte next to the
// pages, and described on the data-set page through the {data-...} tokens below.

import { readFileSync, writeFileSync, mkdirSync, existsSync } from 'node:fs';
import { fileURLToPath } from 'node:url';
import { dirname, join } from 'node:path';
import { STRANDS, PARTS, TOPICS } from '../src/book/stats/topics.mjs';
import { GLOSSARY } from '../src/book/stats/glossary.mjs';
import { STATS_PAGES, statsTopicTitle, statsTopicDescription } from '../src/book/stats/pages.mjs';
import { STATS_EXTERNAL_BOOKS } from '../src/book/stats/external-books.mjs';
import { DATA_SET } from '../src/book/stats/data-set.mjs';
import { parseDataSet, renderDataTable, describeFileSize } from './stats-data-set.mjs';
import { STAGES, ROUTE_GROUPS } from '../src/book/stats/stages.mjs';
import { renderRoute } from './book-route.mjs';
import { buildTopicBook } from './build-topic-book.mjs';
import { NEVER_AUTO } from './book-lib.mjs';

const root = join(dirname(fileURLToPath(import.meta.url)), '..');
const BOOK = 'a-level-statistics';
const escapeHtml = (text) => String(text).replaceAll('&', '&amp;').replaceAll('<', '&lt;').replaceAll('>', '&gt;').replaceAll('"', '&quot;');

// The data set: both files must parse against their columns, or the build stops. Then they are copied unchanged.
const files = {};
for (const schema of [DATA_SET.clean, DATA_SET.raw]) {
  const bytes = readFileSync(join(root, 'src/book/stats/data-set', schema.fileName));
  const rows = parseDataSet(bytes.toString('utf8'), schema);
  if (rows.length !== DATA_SET.rowCount) throw new Error(`${schema.fileName}: ${rows.length} rows, not ${DATA_SET.rowCount}`);
  files[schema === DATA_SET.clean ? 'clean' : 'raw'] = { schema, rows, bytes };
  mkdirSync(join(root, 'public/courses', BOOK), { recursive: true });
  writeFileSync(join(root, 'public/courses', BOOK, schema.fileName), bytes);
  console.log(`built public/courses/${BOOK}/${schema.fileName} (${rows.length} rows, checked)`);
}

// The page shows one year of the clean file (36 rows), not all 1080: the download has the rest.
const SAMPLE_YEAR = 2020;
const sampleRows = files.clean.rows.filter((row) => row.year === SAMPLE_YEAR);
const dataTokens = {
  'data-row-count': () => String(DATA_SET.rowCount),
  'data-columns': () => `<div class="data-region" role="region" aria-label="The columns of the data set" tabindex="0">\n<table class="data-table columns-table">\n<caption>The columns of the clean file</caption>\n<thead><tr><th scope="col">Column</th><th scope="col">What it holds</th><th scope="col">Unit</th></tr></thead>\n<tbody>\n${
    DATA_SET.clean.columns.map((c) => `<tr><td>${escapeHtml(c.name)}</td><td>${escapeHtml(c.description)}</td><td>${escapeHtml(c.unit ?? '')}</td></tr>`).join('\n')
  }\n</tbody>\n</table>\n</div>\n<p>The raw file has the first ${DATA_SET.raw.columns.length} of these columns, with the Met Office's own markers left in: &ldquo;${escapeHtml(DATA_SET.raw.markers.missing)}&rdquo; for a missing value, &ldquo;*&rdquo; after an estimate and &ldquo;#&rdquo; after a sunshine value from the automatic sensor.</p>`,
  // A short link (what it is, its type and size); the file name follows it as plain text, and may break anywhere at 320px.
  'data-download': () => `<ul class="data-downloads">\n${[files.clean, files.raw].map(({ schema, bytes }) => `<li><a href="${schema.fileName}" download>Download ${escapeHtml(schema.label)} (CSV, ${describeFileSize(bytes.length)})</a> ${schema.fileName}: all ${DATA_SET.rowCount} rows${schema.detail ? `, ${escapeHtml(schema.detail)}` : ''}.</li>`).join('\n')}\n</ul>`,
  'data-table': () => `<p>The table shows the ${sampleRows.length} rows for ${SAMPLE_YEAR} from the clean file. The download has all ${DATA_SET.rowCount} rows.</p>\n<div class="data-region" role="region" aria-label="The ${SAMPLE_YEAR} rows of the data set" tabindex="0">\n${renderDataTable(sampleRows, DATA_SET.clean, { caption: `Monthly weather in ${SAMPLE_YEAR} at Lerwick, Tiree and Oxford` })}\n</div>`,
  'data-issues': () => `<ul>\n${DATA_SET.knownIssues.map((issue) => `<li>${escapeHtml(issue)}</li>`).join('\n')}\n</ul>`,
  'data-credit': () => [
    `<p>${escapeHtml(DATA_SET.attribution)}</p>`,
    `<p class="data-credit">Source: ${escapeHtml(DATA_SET.sourceName)}, retrieved ${escapeHtml(DATA_SET.retrieved)} from <span class="address">${escapeHtml(DATA_SET.sourceAddress)}</span>. This course took three of the Met Office's stations (Lerwick, Tiree and Oxford) and the years 1991 to 2020, and put them together in one table. In the clean file the markers are moved into their own columns.</p>`,
    `<p class="data-credit">Licence: the ${escapeHtml(DATA_SET.licenceName)}, at <span class="address">${escapeHtml(DATA_SET.licenceAddress)}</span>.</p>`,
  ].join('\n'),
};

/** "The route" section: a topic is live when its page exists (the same rule the topic book uses). */
function renderStatsRoute() {
  const topicsWithStatus = TOPICS.map((topic) => ({ ...topic, status: existsSync(join(root, 'src/pages/courses', BOOK, `${topic.id}.html`)) ? 'live' : 'planned' }));
  const glossaryById = new Map(GLOSSARY.map((entry) => [entry.id, entry]));
  return renderRoute(topicsWithStatus, glossaryById, STAGES, { groups: ROUTE_GROUPS, groupField: 'part' });
}

await buildTopicBook({
  root,
  book: BOOK,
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
  searchGlossaryHref: 'glossary.html', // a glossary word in the search results opens its entry
  // Everyday words a glossary entry may use in their ordinary sense ("3 significant figures"), so the build never links them by itself.
  neverAutoLink: new Set([...NEVER_AUTO, 'significant', 'range', 'estimate', 'event', 'success', 'tail', 'experiment', 'mode', 'deviation', 'complement']),
  extraTokens: { ...dataTokens, route: renderStatsRoute },
  partListLabel: (part) => `Year ${part} topics`, // Part 1 is Year 1 (AS) and Part 2 is Year 2, as the hub says
  requireRoadmap: true, // the build refuses a topic page with no roadmap (owner's rollout, 14 Dec 2026)
});
