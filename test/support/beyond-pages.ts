// The Beyond A-level book (/courses/beyond/), the STEP and TMUA bridge course. Like the other topic books it is kept out
// of pages.ts. It is NOT linked from any other page and not in the sitemap until its topics are written (docs/step-tmua-plan.md,
// section 8, stage E5: the links come last), and test/beyond-book.spec.ts checks that.
//
// Live topic pages are DERIVED, never listed by hand: a topic is live when src/pages/courses/beyond/<id>.html
// exists (the same rule scripts/build-beyond.mjs uses), so a topic's PR needs no edit here. The expected title and
// heading are the topic's own title, so a built page whose <title> or <h1> drifts from the topic data fails.
import type { BookPage } from './book-pages';
import { execFileSync } from 'node:child_process';
import { existsSync } from 'node:fs';
import { join } from 'node:path';
import { pathToFileURL } from 'node:url';

export const BEYOND_BOOK_PATH = '/courses/beyond/';

export const BEYOND_HUB_PAGES: BookPage[] = [
  { path: BEYOND_BOOK_PATH, titleContains: 'Beyond A-level, topic by topic', heading: /^Beyond A-level, topic by topic$/ },
  { path: `${BEYOND_BOOK_PATH}how-to-use.html`, titleContains: 'How to use this course', heading: /^How to use this course$/ },
  { path: `${BEYOND_BOOK_PATH}glossary.html`, titleContains: 'Beyond A-level Glossary', heading: /^The language of Beyond A-level$/ },
];

const escapeForRegExp = (text: string): string => text.replace(/[.*+?^${}()|[\]\\]/g, '\\$&').replace(/-/g, '[-\\u2013]');

// The topic data is an ES module that must not be loaded by Playwright's CommonJS transform (it would break every
// later import() of it), so a child Node process reads it and hands back plain JSON.
const topicsModuleUrl = pathToFileURL(join(__dirname, '../../src/book/beyond/topics.mjs')).href;
export interface BeyondTopicData { id: string; title: string; part: number; strand: string; needs: string[]; flip: string }
export const BEYOND_TOPIC_DATA: BeyondTopicData[] = JSON.parse(execFileSync(
  process.execPath,
  ['--input-type=module', '-e', `import { TOPICS } from ${JSON.stringify(topicsModuleUrl)}; console.log(JSON.stringify(TOPICS));`],
  { encoding: 'utf8' },
));

// If the topic list ever failed to load, every check below would quietly run on nothing. (The list itself is pinned
// to the syllabus in test-unit/beyond.test.mjs.)
if (BEYOND_TOPIC_DATA.length === 0) throw new Error('beyond-pages: no topics found');

export const BEYOND_TOPICS: BookPage[] = BEYOND_TOPIC_DATA
  .filter((topic) => existsSync(join(__dirname, '../../src/pages/courses/beyond', `${topic.id}.html`)))
  .map((topic) => ({
    path: `${BEYOND_BOOK_PATH}${topic.id}.html`,
    titleContains: escapeForRegExp(topic.title),
    heading: new RegExp(`^${escapeForRegExp(topic.title)}$`),
  }));

export const BEYOND_PAGES: BookPage[] = [...BEYOND_HUB_PAGES, ...BEYOND_TOPICS];
