// The University Maths section (/university/, docs/university-maths-plan.md): its pages for the browser tests. DERIVED from
// src/book/university/pages.mjs and subjects.mjs, never listed here, so a new subject needs no change to this file.
// The modules are read by a child Node process, because Playwright's CommonJS transform must not load an ES module
// (see beyond-pages.ts).
import type { BookPage } from './book-pages';
import { execFileSync } from 'node:child_process';
import { existsSync } from 'node:fs';
import { join } from 'node:path';
import { pathToFileURL } from 'node:url';

const moduleUrl = (file: string): string => JSON.stringify(pathToFileURL(join(__dirname, '../../src/book/university', file)).href);
const listed: { pages: { slug: string; title: string }[]; subjects: { id: string; title: string }[] } = JSON.parse(execFileSync(
  process.execPath,
  ['--input-type=module', '-e', `import { UNIVERSITY_PAGES } from ${moduleUrl('pages.mjs')}; import { SUBJECTS } from ${moduleUrl('subjects.mjs')};
    console.log(JSON.stringify({ pages: UNIVERSITY_PAGES, subjects: SUBJECTS }));`],
  { encoding: 'utf8' },
));
if (listed.pages.length === 0 || listed.subjects.length === 0) throw new Error('university-pages: no pages or no subjects found');

export const UNIVERSITY_PATH = '/university/';
export const UNIVERSITY_GLOSSARY_PATH = `${UNIVERSITY_PATH}glossary.html`;

const escapeForRegExp = (text: string): string => text.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
/** "What changes from school to university | University Maths | Maths Courses" -> the first part, which is also the heading. */
const headingOf = (title: string): string => title.split(' | ')[0];

export const UNIVERSITY_HUB_PAGES: BookPage[] = listed.pages.map(({ slug, title }) => ({
  path: `/${slug.replace(/index$/, '')}${slug.endsWith('index') ? '' : '.html'}`,
  titleContains: escapeForRegExp(headingOf(title)),
  heading: slug.endsWith('glossary') ? /^The language of university maths$/ : new RegExp(`^${escapeForRegExp(headingOf(title))}$`),
}));

export const UNIVERSITY_SUBJECT_PAGES: BookPage[] = listed.subjects
  .filter((subject) => existsSync(join(__dirname, '../../src/pages/university', `${subject.id}.html`)))
  .map((subject) => ({
    path: `${UNIVERSITY_PATH}${subject.id}.html`,
    titleContains: escapeForRegExp(subject.title),
    heading: new RegExp(`^${escapeForRegExp(subject.title)}$`),
  }));

export const UNIVERSITY_PAGES: BookPage[] = [...UNIVERSITY_HUB_PAGES, ...UNIVERSITY_SUBJECT_PAGES];
