// The hidden A-level book pilot (/courses/a-level/). Like the GCSE book (book-pages.ts) it is kept out of
// pages.ts: not in the nav, the sitemap or robots.txt, and not linked from any other page.
import type { BookPage } from './book-pages';
import { execFileSync } from 'node:child_process';
import { join } from 'node:path';
import { pathToFileURL } from 'node:url';

export const ALEVEL_HUB_PAGES: BookPage[] = [
  { path: '/courses/a-level/', titleContains: 'A-level Pure Maths, Years 1 and 2', heading: /^A-level Pure Maths, built from the ground up$/ },
  { path: '/courses/a-level/glossary.html', titleContains: 'Maths Glossary, Years 1 and 2', heading: /^The language of A-level pure maths$/ },
  { path: '/courses/a-level/how-to-use.html', titleContains: 'How to use this course', heading: /^How to use this course$/ },
  { path: '/courses/a-level/proofs.html', titleContains: 'Proofs index', heading: /^Proofs index$/ },
  { path: '/courses/a-level/mixed-trig-calculus.html', titleContains: 'Mixed problems: trigonometry and calculus', heading: /^Mixed problems: trigonometry and calculus$/ },
  { path: '/courses/a-level/mixed-numerical-calculus.html', titleContains: 'Mixed problems: numerical methods and calculus', heading: /^Mixed problems: numerical methods and calculus$/ },
  { path: '/courses/a-level/mixed-proof-algebra.html', titleContains: 'Mixed problems: proof and algebra', heading: /^Mixed problems: proof and algebra$/ },
  { path: '/courses/a-level/mixed-parametric-calculus.html', titleContains: 'Mixed problems: parametric equations and calculus', heading: /^Mixed problems: parametric equations and calculus$/ },
  { path: '/courses/a-level/mixed-vectors-geometry.html', titleContains: 'Mixed problems: vectors and geometry', heading: /^Mixed problems: vectors and geometry$/ },
  { path: '/courses/a-level/mixed-algebra-functions.html', titleContains: 'Mixed problems: algebra and functions', heading: /^Mixed problems: algebra and functions$/ },
  { path: '/courses/a-level/mixed-sequences-series.html', titleContains: 'Mixed problems: sequences and series', heading: /^Mixed problems: sequences and series$/ },
  { path: '/courses/a-level/mixed-exp-calculus.html', titleContains: 'Mixed problems: exponentials and calculus', heading: /^Mixed problems: exponentials and calculus$/ },
];

// Live topic pages are DERIVED from the topic data (src/book/alevel/topics.mjs): a topic is live when its page
// src/pages/courses/a-level/<id>.html exists, so adding a topic needs no edit here. The expected title and heading are the
// topic's own title: a built page whose <title> or <h1> drifts from the topic data fails the book spec.
// A hyphen in a topic title may be an en dash on the page (Newton-Raphson), so it matches either.
const escapeForRegExp = (text: string): string => text.replace(/[.*+?^${}()|[\]\\]/g, '\\$&').replace(/-/g, '[-\\u2013]');

// The topic data is an ES module that must not be loaded by Playwright's CommonJS transform (it would break every
// later import() of it), so a child Node process reads it and hands back plain JSON.
const topicsModuleUrl = pathToFileURL(join(__dirname, '../../src/book/alevel/topics.mjs')).href;
const topicData: { id: string; title: string; status: string }[] = JSON.parse(execFileSync(
  process.execPath,
  ['--input-type=module', '-e', `import { TOPICS } from ${JSON.stringify(topicsModuleUrl)}; console.log(JSON.stringify(TOPICS.map(({ id, title, status }) => ({ id, title, status }))));`],
  { encoding: 'utf8' },
));

export const ALEVEL_TOPICS: BookPage[] = topicData
  .filter((topic) => topic.status === 'live')
  .map((topic) => ({
    path: `/courses/a-level/${topic.id}.html`,
    titleContains: escapeForRegExp(topic.title),
    heading: new RegExp(`^${escapeForRegExp(topic.title)}$`),
  }));

// If the page folder path or the child process ever breaks, every topic would be 'planned' and the specs would quietly
// run nothing. 47 topics were live when the list became derived; the number only goes up.
const MINIMUM_LIVE_TOPICS = 47;
if (ALEVEL_TOPICS.length < MINIMUM_LIVE_TOPICS) {
  throw new Error(`alevel-pages: only ${ALEVEL_TOPICS.length} live A-level topics found, expected at least ${MINIMUM_LIVE_TOPICS}`);
}

export const ALEVEL_PAGES: BookPage[] = [...ALEVEL_HUB_PAGES, ...ALEVEL_TOPICS];
