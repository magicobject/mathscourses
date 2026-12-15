// The Further Statistics book (/courses/further-statistics/). Like the Statistics and Mechanics books it is kept out of
// pages.ts. It is linked from the home page, the Courses page and the A-level Statistics home page, and is in the sitemap
// (docs/further-statistics-plan.md, section 10, batch 12); test-unit/fstats.test.mjs and test/fstats-book.spec.ts check that.
//
// Live topic pages are DERIVED, never listed by hand: a topic is live when src/pages/courses/further-statistics/<id>.html
// exists (the same rule scripts/build-fstats.mjs uses), so a topic's PR needs no edit here. The expected title and
// heading are the topic's own title, so a built page whose <title> or <h1> drifts from the topic data fails.
import type { BookPage } from './book-pages';
import { execFileSync } from 'node:child_process';
import { existsSync } from 'node:fs';
import { join } from 'node:path';
import { pathToFileURL } from 'node:url';

export const FSTATS_BOOK_PATH = '/courses/further-statistics/';

export const FSTATS_HUB_PAGES: BookPage[] = [
  { path: FSTATS_BOOK_PATH, titleContains: 'Further Statistics, topic by topic', heading: /^Further Statistics, topic by topic$/ },
  { path: `${FSTATS_BOOK_PATH}glossary.html`, titleContains: 'Further Statistics Glossary', heading: /^The language of further statistics$/ },
  { path: `${FSTATS_BOOK_PATH}tables.html`, titleContains: 'Statistical tables for this course', heading: /^Statistical tables for this course$/ },
  { path: `${FSTATS_BOOK_PATH}boards.html`, titleContains: 'Which topics does my board need\\?', heading: /^Which topics does my board need\?$/ },
];

const escapeForRegExp = (text: string): string => text.replace(/[.*+?^${}()|[\]\\]/g, '\\$&').replace(/-/g, '[-\\u2013]');

// The topic data is an ES module that must not be loaded by Playwright's CommonJS transform (it would break every
// later import() of it), so a child Node process reads it and hands back plain JSON.
const topicsModuleUrl = pathToFileURL(join(__dirname, '../../src/book/fstats/topics.mjs')).href;
export interface FstatsTopicData { id: string; title: string; part: number; strand: string; needs: string[]; flip: string; boards: string[] }
export const FSTATS_TOPIC_DATA: FstatsTopicData[] = JSON.parse(execFileSync(
  process.execPath,
  ['--input-type=module', '-e', `import { TOPICS } from ${JSON.stringify(topicsModuleUrl)}; console.log(JSON.stringify(TOPICS));`],
  { encoding: 'utf8' },
));

// If the topic list ever failed to load, every check below would quietly run on nothing. (The list itself is pinned
// to the syllabus in test-unit/fstats.test.mjs.)
if (FSTATS_TOPIC_DATA.length === 0) throw new Error('fstats-pages: no topics found');

export const FSTATS_TOPICS: BookPage[] = FSTATS_TOPIC_DATA
  .filter((topic) => existsSync(join(__dirname, '../../src/pages/courses/further-statistics', `${topic.id}.html`)))
  .map((topic) => ({
    path: `${FSTATS_BOOK_PATH}${topic.id}.html`,
    titleContains: escapeForRegExp(topic.title),
    heading: new RegExp(`^${escapeForRegExp(topic.title)}$`),
  }));

export const FSTATS_PAGES: BookPage[] = [...FSTATS_HUB_PAGES, ...FSTATS_TOPICS];
