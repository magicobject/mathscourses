// The Further Mechanics book (/courses/further-mechanics/). Like the other topic books it is kept out of pages.ts.
// It is linked from the home page, the Courses page and the A-level Mechanics home page, and is in the sitemap
// (docs/further-mechanics-plan.md, section 10, batch 10); test-unit/fmech.test.mjs and test/fmech-book.spec.ts check that.
//
// Live topic pages are DERIVED, never listed by hand: a topic is live when src/pages/courses/further-mechanics/<id>.html
// exists (the same rule scripts/build-fmech.mjs uses), so a topic's PR needs no edit here. The expected title and
// heading are the topic's own title, so a built page whose <title> or <h1> drifts from the topic data fails.
import type { BookPage } from './book-pages';
import { execFileSync } from 'node:child_process';
import { existsSync } from 'node:fs';
import { join } from 'node:path';
import { pathToFileURL } from 'node:url';

export const FMECH_BOOK_PATH = '/courses/further-mechanics/';

export const FMECH_HUB_PAGES: BookPage[] = [
  { path: FMECH_BOOK_PATH, titleContains: 'Further Mechanics, topic by topic', heading: /^Further Mechanics, topic by topic$/ },
  { path: `${FMECH_BOOK_PATH}glossary.html`, titleContains: 'Further Mechanics Glossary', heading: /^The language of further mechanics$/ },
  { path: `${FMECH_BOOK_PATH}boards.html`, titleContains: 'Which topics does my board need\\?', heading: /^Which topics does my board need\?$/ },
];

const escapeForRegExp = (text: string): string => text.replace(/[.*+?^${}()|[\]\\]/g, '\\$&').replace(/-/g, '[-\\u2013]');

// The topic data is an ES module that must not be loaded by Playwright's CommonJS transform (it would break every
// later import() of it), so a child Node process reads it and hands back plain JSON.
const topicsModuleUrl = pathToFileURL(join(__dirname, '../../src/book/fmech/topics.mjs')).href;
export interface FmechTopicData { id: string; title: string; part: number; strand: string; needs: string[]; flip: string; boards: string[] }
export const FMECH_TOPIC_DATA: FmechTopicData[] = JSON.parse(execFileSync(
  process.execPath,
  ['--input-type=module', '-e', `import { TOPICS } from ${JSON.stringify(topicsModuleUrl)}; console.log(JSON.stringify(TOPICS));`],
  { encoding: 'utf8' },
));

// If the topic list ever failed to load, every check below would quietly run on nothing. (The list itself is pinned
// to the syllabus in test-unit/fmech.test.mjs.)
if (FMECH_TOPIC_DATA.length === 0) throw new Error('fmech-pages: no topics found');

export const FMECH_TOPICS: BookPage[] = FMECH_TOPIC_DATA
  .filter((topic) => existsSync(join(__dirname, '../../src/pages/courses/further-mechanics', `${topic.id}.html`)))
  .map((topic) => ({
    path: `${FMECH_BOOK_PATH}${topic.id}.html`,
    titleContains: escapeForRegExp(topic.title),
    heading: new RegExp(`^${escapeForRegExp(topic.title)}$`),
  }));

export const FMECH_PAGES: BookPage[] = [...FMECH_HUB_PAGES, ...FMECH_TOPICS];
