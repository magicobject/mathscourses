// The hidden Further Pure book preview (/courses/further-pure/). Like the A-level book (alevel-pages.ts) it is kept out
// of pages.ts: not in the nav, the sitemap or robots.txt, and not linked from any other page.
//
// Live topic pages are DERIVED, never listed by hand: a topic is live when src/pages/courses/further-pure/<id>.html
// exists (the same rule scripts/build-further.mjs uses), so a topic's PR needs no edit here. The expected title and
// heading are the topic's own title, so a built page whose <title> or <h1> drifts from the topic data fails.
import type { BookPage } from './book-pages';
import { execFileSync } from 'node:child_process';
import { existsSync } from 'node:fs';
import { join } from 'node:path';
import { pathToFileURL } from 'node:url';

export const FURTHER_HUB_PAGES: BookPage[] = [
  { path: '/courses/further-pure/', titleContains: 'Further Pure Maths, topic by topic', heading: /^Further Pure Maths, topic by topic$/ },
  { path: '/courses/further-pure/glossary.html', titleContains: 'Further Pure Maths Glossary', heading: /^The language of further pure maths$/ },
];

const escapeForRegExp = (text: string): string => text.replace(/[.*+?^${}()|[\]\\]/g, '\\$&').replace(/-/g, '[-\\u2013]');

// The topic data is an ES module that must not be loaded by Playwright's CommonJS transform (it would break every
// later import() of it), so a child Node process reads it and hands back plain JSON.
const topicsModuleUrl = pathToFileURL(join(__dirname, '../../src/book/further/topics.mjs')).href;
export interface FurtherTopicData { id: string; title: string; part: number; strand: string; needs: string[]; boards?: string[] }
export const FURTHER_TOPIC_DATA: FurtherTopicData[] = JSON.parse(execFileSync(
  process.execPath,
  ['--input-type=module', '-e', `import { TOPICS } from ${JSON.stringify(topicsModuleUrl)}; console.log(JSON.stringify(TOPICS));`],
  { encoding: 'utf8' },
));

// If the topic list ever failed to load, every check below would quietly run on nothing. (The count itself is pinned
// to the syllabus in test-unit/further.test.mjs.)
if (FURTHER_TOPIC_DATA.length === 0) throw new Error('further-pages: no topics found');

export const FURTHER_TOPICS: BookPage[] = FURTHER_TOPIC_DATA
  .filter((topic) => existsSync(join(__dirname, '../../src/pages/courses/further-pure', `${topic.id}.html`)))
  .map((topic) => ({
    path: `/courses/further-pure/${topic.id}.html`,
    titleContains: escapeForRegExp(topic.title),
    heading: new RegExp(`^${escapeForRegExp(topic.title)}$`),
  }));

export const FURTHER_PAGES: BookPage[] = [...FURTHER_HUB_PAGES, ...FURTHER_TOPICS];
