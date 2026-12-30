// Course questions and the contexts they are about (docs/maths-everywhere-plan.md, part two, stage F1).
// A question names its contexts in `data-context` on its `<div class="q">`: ids from src/site/contexts.mjs, a space
// between two. Shared by scripts/build.mjs (which refuses an unknown id), scripts/question-contexts.mjs (which proposes
// tags, writes the confirmed ones and reports the gaps) and test-unit/question-contexts.test.mjs.
import { existsSync, readFileSync, readdirSync } from 'node:fs';
import { join, relative } from 'node:path';
import { fileURLToPath } from 'node:url';
import { CONTEXTS, isContextId } from '../src/site/contexts.mjs';
import { CONTEXT_CLUES, COURSES_ALREADY_REVIEWED, COURSES_THAT_ARE_PHYSICS } from './question-context-clues.mjs';

export const repoRoot = fileURLToPath(new URL('..', import.meta.url));

// KS2 and KS3 keep one page.html in each mission or unit folder. KS1 has no tags (its pages keep to a short word list).
const FOLDER_COURSES = { ks2: 'src/book/ks2/missions', ks3: 'src/book/ks3/units' };
const UNIVERSITY_FOLDER = 'src/pages/university';
const COURSES_FOLDER = 'src/pages/courses';
const KS1_FOLDERS = ['src/pages/courses/ks1', 'src/book/ks1'];

/**
 * @typedef {object} QuestionPage
 * @property {string} course  The course's folder name, such as "gcse", or "university".
 * @property {string} page    The page's name with no ".html", or the mission or unit folder's name.
 * @property {string} file    The source file, from the repo root, with forward slashes.
 */

/** The .html files in a folder and the folders inside it, as paths from the folder with forward slashes, in a fixed order. */
function htmlFilesUnder(folder) {
  if (!existsSync(folder)) return [];
  return readdirSync(folder, { withFileTypes: true, recursive: true })
    .filter((entry) => entry.isFile() && entry.name.endsWith('.html'))
    .map((entry) => relative(folder, join(entry.parentPath, entry.name)).replaceAll('\\', '/'))
    .sort();
}

/** Every source page that may hold course questions, in a fixed order. @returns {QuestionPage[]} */
export function questionPages(root = repoRoot) {
  const pages = [];
  const htmlPagesIn = (course, folder) => {
    for (const name of htmlFilesUnder(join(root, folder))) pages.push({ course, page: name.replace(/\.html$/, ''), file: `${folder}/${name}` });
  };
  for (const course of readdirSync(join(root, COURSES_FOLDER), { withFileTypes: true }).filter((entry) => entry.isDirectory()).map((entry) => entry.name).sort()) {
    if (course !== 'ks1') htmlPagesIn(course, `${COURSES_FOLDER}/${course}`);
  }
  htmlPagesIn('university', UNIVERSITY_FOLDER);
  for (const [course, folder] of Object.entries(FOLDER_COURSES)) {
    for (const page of readdirSync(join(root, folder)).sort()) {
      const file = `${folder}/${page}/page.html`;
      if (existsSync(join(root, file))) pages.push({ course, page, file });
      // KS2's picture puzzles have a file of their own beside the page (scripts/ks2-pictures-lib.mjs).
      const pictures = `${folder}/${page}/pictures.html`;
      if (existsSync(join(root, pictures))) pages.push({ course, page: `${page}/pictures`, file: pictures });
    }
  }
  return pages;
}

/** The KS1 source pages, which must carry no tag. */
export function untaggedCoursePages(root = repoRoot) {
  return KS1_FOLDERS.flatMap((folder) => htmlFilesUnder(join(root, folder)).map((name) => `${folder}/${name}`));
}

// A question's opening tag. An attribute's value may hold ">" (data-answers="x>3"), so quoted values are stepped over whole.
const OPENING_TAG = '<div class="q"((?:[^>"]|"[^"]*")*)>';
const everyOpeningTag = () => new RegExp(OPENING_TAG, 'g');
const everyQuestion = () => new RegExp(`${OPENING_TAG}([\\s\\S]*?)</p>`, 'g');
const CONTEXT_ATTRIBUTE = /\s+data-context="([^"]*)"/;

const plainText = (html) => html
  .replace(/<[^>]+>/g, ' ')
  .replace(/&pound;/g, '£').replace(/&deg;/g, '°').replace(/&rsquo;|&#39;/g, "'").replace(/&nbsp;/g, ' ').replace(/&amp;/g, '&')
  .replace(/\s+/g, ' ')
  .trim();

/**
 * The questions of a page, in page order (the order their ids are numbered in).
 * @returns {{ number: number, contexts: string[], text: string }[]}  `number` counts from 1. `text` is the question's first paragraph, without tags.
 */
export function questionsOf(html) {
  return [...html.matchAll(everyQuestion())].map((match, index) => ({
    number: index + 1,
    contexts: (CONTEXT_ATTRIBUTE.exec(match[1])?.[1] ?? '').split(' ').filter(Boolean),
    text: plainText(match[2]),
  }));
}

/** Throws when a list of contexts for one question has an id that is not in the list of contexts, or the same id twice. */
export function checkContextIds(ids, where) {
  for (const id of ids) {
    if (!isContextId(id)) throw new Error(`${where}: no context called "${id}" in src/site/contexts.mjs`);
  }
  if (new Set(ids).size !== ids.length) throw new Error(`${where}: the same context twice`);
}

/** Throws when a page's `data-context` is empty, badly spaced, repeated or names an unknown context. Returns how many questions are tagged. */
export function checkPageContexts(html, where) {
  let tagged = 0;
  for (const [tag, attributes] of html.matchAll(everyOpeningTag())) {
    const values = [...attributes.matchAll(new RegExp(CONTEXT_ATTRIBUTE, 'g'))].map((match) => match[1]);
    if (values.length === 0) {
      if (attributes.includes('data-context')) throw new Error(`${where}: write data-context="id id", in double quotes: ${tag}`);
      continue;
    }
    if (values.length > 1) throw new Error(`${where}: data-context twice on one question`);
    const ids = values[0].split(' ');
    if (ids.some((id) => id === '')) throw new Error(`${where}: data-context="${values[0]}" must be ids with one space between them`);
    checkContextIds(ids, where);
    tagged += 1;
  }
  return tagged;
}

/** Throws on the first badly tagged question on any source page, and on any tag in KS1. Returns how many questions are tagged. */
export function checkQuestionContexts(root = repoRoot) {
  for (const file of untaggedCoursePages(root)) {
    if (readFileSync(join(root, file), 'utf8').includes('data-context')) throw new Error(`${file}: KS1 questions are not tagged with a context`);
  }
  return questionPages(root).reduce((tagged, { file }) => tagged + checkPageContexts(readFileSync(join(root, file), 'utf8'), file), 0);
}

/**
 * The page with `data-context` set on the numbered questions (an empty list removes the tag). Other questions are untouched.
 * The tag goes last in the opening tag, so the attributes before it stay as they were.
 * @param {string} html
 * @param {Map<number, string[]>} contextsByNumber  Question numbers count from 1, in page order.
 */
export function setQuestionContexts(html, contextsByNumber) {
  let number = 0;
  const result = html.replace(everyOpeningTag(), (tag, attributes) => {
    number += 1;
    const ids = contextsByNumber.get(number);
    if (!ids) return tag;
    const rest = attributes.replace(new RegExp(CONTEXT_ATTRIBUTE, 'g'), '');
    return ids.length > 0 ? `<div class="q"${rest} data-context="${ids.join(' ')}">` : `<div class="q"${rest}>`;
  });
  for (const wanted of contextsByNumber.keys()) {
    if (wanted < 1 || wanted > number) throw new Error(`there is no question ${wanted}: the page has ${number}`);
  }
  return result;
}

/**
 * The pages a reviewed file changes, worked out in full before anything is written: a line for a page that is not a
 * course page, for a question that is not there, or whose text is no longer the question's text, stops it all.
 * @param {Map<string, Map<number, { ids: string[], text: string }>>} review  From parseReview, keyed by source file.
 * @returns {{ file: string, html: string, tagged: number }[]}
 */
export function pagesWithReviewedContexts(review, root = repoRoot) {
  const known = new Set(questionPages(root).map((page) => page.file));
  return [...review].map(([file, byNumber]) => {
    if (!known.has(file)) throw new Error(`${file}: not a course page that can be tagged`);
    const html = readFileSync(join(root, file), 'utf8');
    const questions = questionsOf(html);
    for (const [number, { text }] of byNumber) {
      const question = questions[number - 1];
      if (!question) throw new Error(`${file}#${number}: there is no such question: the page has ${questions.length}`);
      if (text !== '' && text !== question.text) throw new Error(`${file}#${number}: the question has changed since the review file was written. Propose again.`);
    }
    return { file, html: setQuestionContexts(html, new Map([...byNumber].map(([number, { ids }]) => [number, ids]))), tagged: byNumber.size };
  });
}

/** The contexts a question's words suggest, in the order of the list of contexts. A suggestion only: a person confirms each one. */
export function proposeContexts(text, course) {
  return CONTEXTS.map((context) => context.id).filter((id) => {
    if (id === 'physics' && COURSES_THAT_ARE_PHYSICS.includes(course)) return false;
    return CONTEXT_CLUES[id]?.test(text) ?? false;
  });
}

/**
 * Every question of every course with its tags and, when it has none, what its words suggest.
 * @returns {{ course: string, page: string, file: string, number: number, text: string, contexts: string[], proposed: string[] }[]}
 */
export function allQuestions(root = repoRoot) {
  return questionPages(root).flatMap(({ course, page, file }) => questionsOf(readFileSync(join(root, file), 'utf8')).map((question) => ({
    course,
    page,
    file,
    ...question,
    proposed: question.contexts.length > 0 ? [] : proposeContexts(question.text, course),
  })));
}

/**
 * How many questions each course has for each context: confirmed tags, and suggestions not yet looked at.
 * @returns {{ courses: string[], totals: Map<string, { questions: number, tagged: number, suggested: number }>, tagged: Map<string, Map<string, number>>, suggested: Map<string, Map<string, number>> }}
 *   `tagged` and `suggested` are keyed by context id, then by course.
 */
export function contextCounts(questions) {
  const courses = [...new Set(questions.map((question) => question.course))];
  const totals = new Map(courses.map((course) => [course, { questions: 0, tagged: 0, suggested: 0 }]));
  const emptyTable = () => new Map(CONTEXTS.map((context) => [context.id, new Map()]));
  const tagged = emptyTable();
  const suggested = emptyTable();
  const add = (table, id, course) => table.get(id).set(course, (table.get(id).get(course) ?? 0) + 1);
  for (const question of questions) {
    const total = totals.get(question.course);
    total.questions += 1;
    if (question.contexts.length > 0) total.tagged += 1;
    else if (question.proposed.length > 0) total.suggested += 1;
    for (const id of question.contexts) add(tagged, id, question.course);
    for (const id of question.proposed) add(suggested, id, question.course);
  }
  return { courses, totals, tagged, suggested };
}

/**
 * The gaps as a Markdown table: one row for each context, one column for each course, "confirmed (suggested)".
 * A course that has been reviewed has no suggestions: its untagged questions were looked at and left untagged.
 */
export function gapReport(questions, reviewedCourses = COURSES_ALREADY_REVIEWED) {
  const { courses, totals, tagged, suggested } = contextCounts(questions.map((question) => (reviewedCourses.includes(question.course) ? { ...question, proposed: [] } : question)));
  const cell = (confirmed, maybe) => (maybe ? `${confirmed} (${maybe})` : `${confirmed}`);
  const lines = [
    `| Context | ${courses.join(' | ')} |`,
    `| --- | ${courses.map(() => '---:').join(' | ')} |`,
    `| *Questions* | ${courses.map((course) => totals.get(course).questions).join(' | ')} |`,
    `| *With a context* | ${courses.map((course) => cell(totals.get(course).tagged, totals.get(course).suggested)).join(' | ')} |`,
    ...CONTEXTS.map((context) => `| ${context.label} | ${courses.map((course) => cell(tagged.get(context.id).get(course) ?? 0, suggested.get(context.id).get(course) ?? 0)).join(' | ')} |`),
  ];
  return lines.join('\n');
}
