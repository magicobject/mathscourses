// The A-level Statistics book (/courses/a-level-statistics/). Like the Further Pure book (further-pages.ts) it is kept
// out of pages.ts. It was linked last (decision, 12 Dec 2026), from the home, Courses and A-level Pure pages, and its hub,
// data page and glossary are in the sitemap (test/stats-book.spec.ts).
//
// Live topic pages are DERIVED, never listed by hand: a topic is live when src/pages/courses/a-level-statistics/<id>.html
// exists (the same rule scripts/build-stats.mjs uses), so a topic's PR needs no edit here. The expected title and
// heading are the topic's own title, so a built page whose <title> or <h1> drifts from the topic data fails.
import type { BookPage } from './book-pages';
import { execFileSync } from 'node:child_process';
import { existsSync } from 'node:fs';
import { join } from 'node:path';
import { pathToFileURL } from 'node:url';

export const STATS_BOOK_PATH = '/courses/a-level-statistics/';

export const STATS_HUB_PAGES: BookPage[] = [
  { path: STATS_BOOK_PATH, titleContains: 'A-level Statistics, topic by topic', heading: /^A-level Statistics, topic by topic$/ },
  { path: `${STATS_BOOK_PATH}data-set.html`, titleContains: 'The practice data set', heading: /^The practice data set: weather at three UK stations$/ },
  { path: `${STATS_BOOK_PATH}glossary.html`, titleContains: 'Statistics Glossary', heading: /^The language of A-level statistics$/ },
];

const escapeForRegExp = (text: string): string => text.replace(/[.*+?^${}()|[\]\\]/g, '\\$&').replace(/-/g, '[-\\u2013]');

// The topic data is an ES module that must not be loaded by Playwright's CommonJS transform (it would break every
// later import() of it), so a child Node process reads it and hands back plain JSON.
const topicsModuleUrl = pathToFileURL(join(__dirname, '../../src/book/stats/topics.mjs')).href;
export interface StatsTopicData { id: string; title: string; part: number; strand: string; needs: string[]; flip: string }
export const STATS_TOPIC_DATA: StatsTopicData[] = JSON.parse(execFileSync(
  process.execPath,
  ['--input-type=module', '-e', `import { TOPICS } from ${JSON.stringify(topicsModuleUrl)}; console.log(JSON.stringify(TOPICS));`],
  { encoding: 'utf8' },
));

// If the topic list ever failed to load, every check below would quietly run on nothing. (The list itself is pinned
// to the syllabus in test-unit/stats.test.mjs.)
if (STATS_TOPIC_DATA.length === 0) throw new Error('stats-pages: no topics found');

export const STATS_TOPICS: BookPage[] = STATS_TOPIC_DATA
  .filter((topic) => existsSync(join(__dirname, '../../src/pages/courses/a-level-statistics', `${topic.id}.html`)))
  .map((topic) => ({
    path: `${STATS_BOOK_PATH}${topic.id}.html`,
    titleContains: escapeForRegExp(topic.title),
    heading: new RegExp(`^${escapeForRegExp(topic.title)}$`),
  }));

export const STATS_PAGES: BookPage[] = [...STATS_HUB_PAGES, ...STATS_TOPICS];
