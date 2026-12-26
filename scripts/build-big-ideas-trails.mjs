// Fills each interest trail (public/big-ideas/trail-<id>.html) from the one list of trails
// (src/pages/big-ideas/trails.mjs) and from the course questions tagged with the trail's context
// (docs/maths-everywhere-plan.md, part two, stage F2). No trail reaches every course: it lists what is there. It runs at the end of the build, over the built pages, so each
// course page is named from its own heading. It also lists the trails on "What do you like?".
import { existsSync, readFileSync, writeFileSync } from 'node:fs';
import { join } from 'node:path';
import { BIG_IDEAS_DOORS, BIG_IDEAS_FOLDER, BIG_IDEAS_PAGES, trailPageId } from '../src/pages/big-ideas/pages.mjs';
import { TRAIL_COURSE_NAMES, TRAIL_LEVELS, TRAILS } from '../src/pages/big-ideas/trails.mjs';
import { contextWithParents, isContextId } from '../src/site/contexts.mjs';
import { allQuestions } from './question-contexts-lib.mjs';

export const TRAIL_PLACEHOLDER = '<div data-bi-trail></div>';
export const TRAIL_LIST_PLACEHOLDER = '<div data-bi-trails></div>';
export const LEVELS_A_TRAIL_NEEDS = 3;

const REQUIRED_TEXT = ['interest', 'about', 'heading', 'description'];
const hasTag = (text) => /[<>]/.test(text);

/** Where a course page is in the built site, from the site's root with no leading slash. `coursePage` is "gcse/ratio" or "university/mechanics". */
export const builtPathOfCoursePage = (coursePage) => (coursePage.startsWith('university/') ? `${coursePage}.html` : `courses/${coursePage}.html`);

/**
 * A trail's levels with the course pages that have questions about it, youngest level first. A question tagged with a
 * narrower context counts too (a football question is on a sport trail).
 * @param {{ context: string }} trail
 * @param {{ course: string, page: string, text: string, contexts: string[] }[]} questions  From allQuestions.
 * @returns {{ id: string, name: string, pages: { coursePage: string, course: string, questions: string[] }[] }[]}  Levels with no question are left out.
 */
export function levelsOf(trail, questions) {
  const onTrail = questions.filter((question) => question.contexts.some((id) => contextWithParents(id).includes(trail.context)));
  return TRAIL_LEVELS.map((level) => {
    const pages = new Map();
    for (const question of onTrail.filter((each) => level.courses.includes(each.course))) {
      const coursePage = `${question.course}/${question.page}`;
      if (!pages.has(coursePage)) pages.set(coursePage, { coursePage, course: question.course, questions: [] });
      pages.get(coursePage).questions.push(question.text);
    }
    const inCourseOrder = [...pages.values()].sort((first, second) => level.courses.indexOf(first.course) - level.courses.indexOf(second.course));
    return { id: level.id, name: level.name, pages: inCourseOrder };
  }).filter((level) => level.pages.length > 0);
}

/**
 * Throws on a trail the build cannot stand behind: a missing field, a tag in the text, an unknown context or Big Ideas
 * page, fewer than three levels, or a question to try that is not the exact words of a tagged question on its page.
 */
export function checkTrails(trails, questions, bigIdeasPageIds = BIG_IDEAS_PAGES.map((page) => page.id)) {
  const seen = new Set();
  for (const trail of trails) {
    if (!/^[a-z][a-z-]*$/.test(trail.id ?? '')) throw new Error('trails: every trail needs an "id" of lower-case words joined by hyphens');
    const where = `trails: ${trail.id}`;
    if (seen.has(trail.id)) throw new Error(`${where} is listed twice`);
    seen.add(trail.id);
    if (!isContextId(trail.context)) throw new Error(`${where}: no context called "${trail.context}" in src/site/contexts.mjs`);
    for (const field of REQUIRED_TEXT) {
      if (!trail[field]?.trim()) throw new Error(`${where}: needs "${field}"`);
      if (hasTag(trail[field])) throw new Error(`${where}: "${field}" is plain text only, no tags or links`);
    }
    if (!trail.idea?.title?.trim() || !trail.idea?.text?.trim()) throw new Error(`${where}: needs an "idea" with a title and text`);
    if (hasTag(trail.idea.title) || hasTag(trail.idea.text)) throw new Error(`${where}: the idea is plain text only, no tags or links`);
    if (trail.idea.page && !bigIdeasPageIds.includes(trail.idea.page)) throw new Error(`${where}: no Big Ideas page called "${trail.idea.page}"`);
    const levels = levelsOf(trail, questions);
    if (levels.length < LEVELS_A_TRAIL_NEEDS) throw new Error(`${where}: has tagged questions at ${levels.length} levels and needs ${LEVELS_A_TRAIL_NEEDS}`);
    for (const [levelId, taste] of Object.entries(trail.tastes ?? {})) {
      const level = levels.find((each) => each.id === levelId);
      if (!level) throw new Error(`${where}: a question to try for "${levelId}", which has no tagged questions`);
      const page = level.pages.find((each) => each.coursePage === taste.page);
      if (!page) throw new Error(`${where}: ${taste.page} has no question about it at "${levelId}"`);
      if (!page.questions.includes(taste.text)) throw new Error(`${where}: the question to try from ${taste.page} is not the exact words of a tagged question there`);
      if (/[<>{}]/.test(taste.text) || /&(?![a-z]+;|#\d+;)/.test(taste.text)) throw new Error(`${where}: the question to try from ${taste.page} must be plain words, with no shorthand and no bare "&"`);
      if (taste.where && hasTag(taste.where)) throw new Error(`${where}: the note on the question to try from ${taste.page} is plain text only`);
    }
  }
}

const questionCount = (count) => (count === 1 ? '1 question' : `${count} questions`);

/**
 * A trail's levels and its idea, as the built page's HTML. `pageTitle` gives a course page's heading from "gcse/ratio".
 */
export function renderTrail(trail, questions, pageTitle, bigIdeasPages = BIG_IDEAS_PAGES) {
  const levels = levelsOf(trail, questions);
  const jumps = levels.map((level) => `<li><a href="#${level.id}">${level.name}</a></li>`).join('');
  const sections = levels.map((level) => {
    const taste = trail.tastes?.[level.id];
    const severalCourses = new Set(level.pages.map((page) => page.course)).size > 1;
    const items = level.pages.map((page) => {
      const course = severalCourses ? `${TRAIL_COURSE_NAMES[page.course]}: ` : '';
      return `<li><a href="../${builtPathOfCoursePage(page.coursePage)}">${course}${pageTitle(page.coursePage)}</a> <span class="bi-idea-count">(${questionCount(page.questions.length)})</span></li>`;
    });
    const tasteHtml = taste
      ? `<div class="bi-hook">
<h3>One to try</h3>
<p>${taste.text}</p>
${taste.where ? `<p>${taste.where}</p>\n` : ''}<p><a href="../${builtPathOfCoursePage(taste.page)}">Answer it on the page: ${pageTitle(taste.page)}</a></p>
</div>\n`
      : '';
    return `<div class="bi-idea" id="${level.id}">
<h2>${level.name}</h2>
${tasteHtml}<p>Pages with questions about ${trail.about}:</p>
<ul class="bi-trail-pages">
${items.join('\n')}
</ul>
</div>`;
  });
  const ideaPage = trail.idea.page ? bigIdeasPages.find((page) => page.id === trail.idea.page) : null;
  const idea = `<div class="bi-idea" id="idea">
<h2>The idea underneath</h2>
<div class="bi-hook">
<h3>${trail.idea.title}</h3>
<p>${trail.idea.text}</p>
${ideaPage ? `<p><a href="${ideaPage.id}.html">Big idea: ${ideaPage.navLabel}</a></p>\n` : ''}</div>
</div>`;
  return `<nav aria-label="Jump to a part of this trail" class="bi-jump"><ul>${jumps}<li><a href="#idea">The idea underneath</a></li></ul></nav>\n${sections.join('\n')}\n${idea}`;
}

/** The list of trails for "What do you like?". */
export function renderTrailList(trails) {
  const links = trails.map((trail) => `<li><a href="${trailPageId(trail.id)}.html">${trail.interest}</a></li>`).join('');
  return `<div class="bi-trails" id="trails">
<h2>Follow one thing all the way</h2>
<p>Each trail follows one interest through the courses, level by level.</p>
<ul class="bi-trail-list">${links}</ul>
</div>`;
}

/** Reads a course page's heading from the built site under `root`; a page that was not built fails the build. */
export function coursePageTitle(root) {
  return (coursePage) => {
    const file = join(root, 'public', builtPathOfCoursePage(coursePage));
    if (!existsSync(file)) throw new Error(`trails: ${coursePage} has no built page`);
    const heading = /<h1[^>]*>([\s\S]*?)<\/h1>/.exec(readFileSync(file, 'utf8'))?.[1];
    if (!heading) throw new Error(`trails: ${coursePage} has no heading`);
    return heading.replace(/<[^>]*>/g, '').trim();
  };
}

function fill(file, placeholder, html, what) {
  const page = readFileSync(file, 'utf8');
  if (!page.includes(placeholder)) throw new Error(`trails: ${what} has nowhere to put them`);
  writeFileSync(file, page.replace(placeholder, () => html));
}

/** Fills the built trail pages under `root`/public, and the list of trails on "What do you like?". Returns how many trails. */
export function addTrails(root, trails = TRAILS) {
  const questions = allQuestions(root);
  checkTrails(trails, questions);
  const pageTitle = coursePageTitle(root);
  const folder = join(root, 'public', BIG_IDEAS_FOLDER);
  for (const trail of trails) fill(join(folder, `${trailPageId(trail.id)}.html`), TRAIL_PLACEHOLDER, renderTrail(trail, questions, pageTitle), trailPageId(trail.id));
  fill(join(folder, `${BIG_IDEAS_DOORS.id}.html`), TRAIL_LIST_PLACEHOLDER, renderTrailList(trails), BIG_IDEAS_DOORS.id);
  return trails.length;
}
