// The A-level Mechanics book (/courses/a-level-mechanics/). Like the Statistics book (stats-pages.ts) it is kept out of
// pages.ts. It is NOT linked from any other page and not in the sitemap until its topics are written (docs/alevel-mechanics-plan.md,
// section 9: the links come last), and test/mech-book.spec.ts checks that.
//
// Live topic pages are DERIVED, never listed by hand: a topic is live when src/pages/courses/a-level-mechanics/<id>.html
// exists (the same rule scripts/build-mech.mjs uses), so a topic's PR needs no edit here. The expected title and
// heading are the topic's own title, so a built page whose <title> or <h1> drifts from the topic data fails.
import type { BookPage } from './book-pages';
import { execFileSync } from 'node:child_process';
import { existsSync } from 'node:fs';
import { join } from 'node:path';
import { pathToFileURL } from 'node:url';

export const MECH_BOOK_PATH = '/courses/a-level-mechanics/';

export const MECH_HUB_PAGES: BookPage[] = [
  { path: MECH_BOOK_PATH, titleContains: 'A-level Mechanics, topic by topic', heading: /^A-level Mechanics, topic by topic$/ },
  { path: `${MECH_BOOK_PATH}glossary.html`, titleContains: 'Mechanics Glossary, Years 1 and 2', heading: /^The language of A-level mechanics$/ },
];

const escapeForRegExp = (text: string): string => text.replace(/[.*+?^${}()|[\]\\]/g, '\\$&').replace(/-/g, '[-\\u2013]');

// The topic data is an ES module that must not be loaded by Playwright's CommonJS transform (it would break every
// later import() of it), so a child Node process reads it and hands back plain JSON.
const topicsModuleUrl = pathToFileURL(join(__dirname, '../../src/book/mech/topics.mjs')).href;
export interface MechTopicData { id: string; title: string; part: number; strand: string; needs: string[]; flip: string }
export const MECH_TOPIC_DATA: MechTopicData[] = JSON.parse(execFileSync(
  process.execPath,
  ['--input-type=module', '-e', `import { TOPICS } from ${JSON.stringify(topicsModuleUrl)}; console.log(JSON.stringify(TOPICS));`],
  { encoding: 'utf8' },
));

// If the topic list ever failed to load, every check below would quietly run on nothing. (The list itself is pinned
// to the syllabus in test-unit/mech.test.mjs.)
if (MECH_TOPIC_DATA.length === 0) throw new Error('mech-pages: no topics found');

export const MECH_TOPICS: BookPage[] = MECH_TOPIC_DATA
  .filter((topic) => existsSync(join(__dirname, '../../src/pages/courses/a-level-mechanics', `${topic.id}.html`)))
  .map((topic) => ({
    path: `${MECH_BOOK_PATH}${topic.id}.html`,
    titleContains: escapeForRegExp(topic.title),
    heading: new RegExp(`^${escapeForRegExp(topic.title)}$`),
  }));

export const MECH_PAGES: BookPage[] = [...MECH_HUB_PAGES, ...MECH_TOPICS];
