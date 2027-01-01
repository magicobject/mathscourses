#!/usr/bin/env node
// Assembles public/*.html from templates/ + src/pages/*.html + src/pages.config.mjs.
// Run `npm run build` after editing anything in templates/ or src/, and commit the
// regenerated public/*.html — Cloudflare serves that directory as-is.
//
// The GCSE course (public/courses/gcse/) is built here too, from
// src/book/topics.mjs (topic graph) and src/book/glossary.mjs (terms); see
// docs/book-authoring.md.

import { readFileSync, writeFileSync, existsSync, mkdirSync } from 'node:fs';
import { fileURLToPath } from 'node:url';
import { dirname, join } from 'node:path';
import { fillBigIdeasHub } from './build-big-ideas-hub.mjs';
import { addBigIdeaLines } from './build-big-ideas-course-lines.mjs';
import { addDoors } from './build-big-ideas-doors.mjs';
import { addLegends } from './build-big-ideas-legends.mjs';
import { addTrails } from './build-big-ideas-trails.mjs';
import { checkContexts } from '../src/site/contexts.mjs';
import { checkQuestionContexts } from './question-contexts-lib.mjs';
import { addCourseConnections } from './build-course-connections.mjs';
import { NAV, PAGES } from '../src/pages.config.mjs';
import { STRANDS, TOPICS } from '../src/book/topics.mjs';
import { GLOSSARY } from '../src/book/glossary.mjs';
import { SPEC_REFS, SPEC_STATEMENTS } from '../src/book/spec-refs.mjs';
import { ROUTES, EXTRA, nextInRoute } from '../src/book/route.mjs';
import { TERM_FIGURES, figuresFor } from '../src/book/term-figures.mjs';
import { EXTENSIONS } from '../src/book/extensions.mjs';
import { LESSONS } from '../src/book/lessons.mjs';
import { outlineTopicPage, planLessons, checkEveryTopicHasLessons, renderLessonIndex, renderLessonPage, lessonPlansCell } from './lessons-lib.mjs';
import { figureRenderer } from './deck-figures.mjs';
import { deckQuestions, forSlides, lessonDeck, memoised } from './lesson-deck.mjs';
import { writePptx } from './pptx-lib.mjs';
import { namesOnly } from './know-more-lib.mjs';
import { checkInternationalOnlyFlags, INTERNATIONAL_ONLY_LABEL } from './international-only.mjs';
import { TOPICS as ALEVEL_TOPICS } from '../src/book/alevel/topics.mjs';
import {
  buildGraph, expandInline, addQuestionIds, countQuestions, checkClosedAttributes,
  renderPrereqs, renderUnlocks, renderKnowMore, checkExtensionCoverage, renderPyramid, renderGlossaryPage, renderWords, renderPracticeTopics,
  buildAutoPatterns, autoLinkQuestionTerms,
  renderAnswerKey,
  extractKey, plainText, addHeadingIds, renderRoadmap,
  sizeWideDiagrams,
} from './book-lib.mjs';
import { buildSearchIndex, renderSearchBox } from './book-search-lib.mjs';
import { markPushSection } from './book-build-lib.mjs';
import { loadShell, readBuildId, renderShell } from './page-shell.mjs';
import { writePagesSitemap } from './pages-sitemap.mjs';
import { copyPersonalDetailsScreen, copyReplyAddressCheck, writeFeedbackPageList } from './feedback-pages.mjs';
import { writeTokenedModules } from './module-tokens.mjs';
import { writeSiteSwitchFiles } from './site-switch.mjs';
import { checkBuiltPrivacyPage } from './privacy-placeholders.mjs';
import { fillCourseMap } from './course-map.mjs';
import { fillContactRoute } from './privacy-contact.mjs';
import { fillContactPage } from './contact-page.mjs';
import { TEACHING_RESEARCH_PAGES, fillTeachingResearchPage } from './teaching-research-page.mjs';
import { bindThousandsInBuiltSite } from './thousands-spacing.mjs';
import { cleanLinksInBuiltSite } from './clean-links.mjs';
import { copyGraphSketcher } from './graph-sketcher-lib.mjs';
import { expandGraphLinks, removeGraphLinks, findRawGraphTokens } from './graph-links.mjs';

const root = join(dirname(fileURLToPath(import.meta.url)), '..');

// First, because it is quick: a question tagged with a context that is not in src/site/contexts.mjs stops the build.
checkContexts();
console.log(`checked the contexts of ${checkQuestionContexts(root)} tagged questions`);
const read = (path) => readFileSync(join(root, path), 'utf8');

const shell = loadShell(root);

// ---------- the GCSE course ----------

const topics = TOPICS.map((t) => ({ ...t, strandName: STRANDS[t.strand].short }));
const graph = buildGraph(topics, {
  hasPage: (id) => existsSync(join(root, `src/pages/courses/gcse/${id}.html`)),
});
checkInternationalOnlyFlags(graph);
const glossaryById = new Map(GLOSSARY.map((g) => [g.id, g]));
if (glossaryById.size !== GLOSSARY.length) throw new Error('glossary: duplicate term id');
for (const g of GLOSSARY) {
  for (const s of g.see ?? []) {
    if (!glossaryById.has(s)) throw new Error(`glossary: "${g.id}" sees unknown term "${s}"`);
  }
}

const liveTopics = [...graph.values()].filter((t) => t.status === 'live');
const autoPatterns = buildAutoPatterns(GLOSSARY);
for (const id of Object.keys(TERM_FIGURES)) {
  if (!glossaryById.has(id)) throw new Error(`term-figures: "${id}" is not a glossary term`);
}
const usage = new Map(); // term id -> Set of topic ids that use it

// "I want to know more" panels: every live topic needs an entry and a {know-more} marker, and every entry a live topic.
const alevelTitles = new Map(ALEVEL_TOPICS.map((t) => [t.id, t.title]));
// GCSE panels name the A-level topics but do not link them.
const knowMoreContext = { course: 'gcse', graph, resolveOther: namesOnly({ alevel: alevelTitles }) };
checkExtensionCoverage(graph, EXTENSIONS, (id) => read(`src/pages/courses/gcse/${id}.html`).includes('{know-more}'));

const questionCounts = new Map(
  liveTopics.map((t) => [t.id, countQuestions(read(`src/pages/courses/gcse/${t.id}.html`))]),
);

function renderBookContent(page, raw) {
  const topic = page.bookTopic ? graph.get(page.bookTopic) : null;
  checkClosedAttributes(raw, page.slug);
  // The roadmap: every GCSE topic page must have one (docs/course-lessons.md).
  if (topic && !raw.includes('{roadmap}')) throw new Error(`${page.slug}: a GCSE topic page needs {roadmap} after its breadcrumb`);
  let html = raw;
  if (topic) html = addQuestionIds(html, topic.id);
  if (topic) html = markPushSection(html, page.slug);
  html = html
    .replaceAll('{prereqs}', () => (topic ? renderPrereqs(topic.id, graph) : ''))
    .replaceAll('{unlocks}', () => (topic ? renderUnlocks(topic.id, graph) : ''))
    .replaceAll('{know-more}', () => {
      if (!topic || !EXTENSIONS[topic.id]) throw new Error(`${page.slug}: {know-more} with no entry in src/book/extensions.mjs`);
      return renderKnowMore(topic.id, EXTENSIONS[topic.id], knowMoreContext);
    })
    .replaceAll('{pyramid}', () => renderPyramid(graph))
    .replaceAll('{words}', () => (topic ? renderWords(topic.id, graph, glossaryById) : ''))
    .replaceAll('{practice-topics}', () => renderPracticeTopics(graph))
    .replaceAll('{teacher-table}', () => renderTeacherTable())
    .replaceAll('{spec-key}', () => renderSpecKey())
    .replaceAll('{routes}', () => renderRoutes())
    .replace(/\{qcount:([a-z0-9-]+)\}/g, (_, id) => {
      if (!questionCounts.has(id)) throw new Error(`qcount: "${id}" is not a live topic`);
      return String(questionCounts.get(id));
    });
  html = expandGraphLinks(html, { where: page.slug, level: 'gcse', base: page.base });
  html = sizeWideDiagrams(renderRoadmap(addHeadingIds(html), page.slug));
  if (topic) html = html.replace(/<\/main>\s*$/, () => `${renderNextUp(topic.id)}</main>`);
  if (topic || ['practice', 'commands', 'diagnostic'].includes(page.book)) html = autoLinkQuestionTerms(html, autoPatterns);
  html = expandInline(html, { glossaryById, usage: topic ? usage : undefined, page: topic?.id ?? page.slug });
  // Anything still in braces that looks like shorthand is a typo: fail loudly.
  // Hidden pictures for the hover pop-ups of the terms used on this page.
  const usedTerms = [...html.matchAll(/data-term="([a-z0-9-]+)"/g)].map((m) => m[1]);
  const figs = figuresFor(usedTerms);
  if (figs.length) html += `\n<div hidden data-term-figures>${figs.map(([id, svg]) => `<figure data-term-figure="${id}">${svg}</figure>`).join('')}</div>`;
  const leftover = html.match(/\{(frac|term|qcount|prereqs|unlocks|know-more|pyramid|words|practice-topics)[:}]/);
  if (leftover) throw new Error(`${page.slug}: unexpanded shorthand ${leftover[0]}`);
  return html;
}

// Topic pages come from the graph, so their title/description are never written twice.
const bookTopicPages = liveTopics.map((t) => ({
  slug: `courses/gcse/${t.id}`,
  bookTopic: t.id,
  title: `${t.title} | GCSE Maths Course | Maths Courses`,
  description: `${t.internationalOnly ? 'International GCSE' : 'GCSE'} maths: ${t.title}. Explanations, worked examples and check-your-knowledge questions with help when you are stuck.`,
}));

// Teacher answer keys: one printable page per live topic, generated from the same source as the questions.
const PAPERS = [
  { id: 'foundation', title: 'Practice papers, grades 4 to 6' },
  { id: 'stretch', title: 'Grade 7 to 9 stretch papers' },
];
const keyPages = [...liveTopics, ...PAPERS].map((t) => ({
  slug: `courses/gcse/key/${t.id}`,
  book: 'key',
  keyTopic: t.id,
  base: '../../../',
  robots: 'noindex, nofollow', // the answers stay out of search results
  title: `${t.title}: teacher answer key | GCSE Maths Course | Maths Courses`,
  description: `Answers and mark schemes for every question on the ${t.title} page.`,
}));

// Teacher lesson plans: generated from each topic page's own source plus the hand-written hooks and notes in
// src/book/lessons.mjs. The build fails if a lesson points at a section or question the page does not have.
const outlines = new Map();
const outlineOf = (id) => {
  if (!outlines.has(id)) outlines.set(id, outlineTopicPage(removeGraphLinks(read(`src/pages/courses/gcse/${id}.html`))));
  return outlines.get(id);
};
checkEveryTopicHasLessons(LESSONS, graph);
const lessonPlans = planLessons(LESSONS, {
  graph,
  glossaryById,
  extensions: EXTENSIONS,
  outlineOf,
  alevelTitles,
});
// The slides that go with each plan, from the same plan and page.
const slideOutlineOf = memoised((id) => outlineTopicPage(forSlides(removeGraphLinks(read(`src/pages/courses/gcse/${id}.html`)))));
const questionsOf = memoised((id) => deckQuestions(removeGraphLinks(read(`src/pages/courses/gcse/${id}.html`))));
const render = figureRenderer(root);
mkdirSync(join(root, 'public/courses/gcse/lessons'), { recursive: true });
for (const plan of lessonPlans) {
  const deck = lessonDeck(plan, { outline: slideOutlineOf(plan.topicId), questionsOf, render });
  writeFileSync(join(root, `public/courses/gcse/lessons/${plan.slug}.pptx`), writePptx(deck));
}
console.log(`built ${lessonPlans.length} sets of lesson slides`);
const lessonIndexPage = {
  slug: 'courses/gcse/lessons/index',
  book: 'lesson',
  lessonHtml: renderLessonIndex(lessonPlans),
  base: '../../../',
  robots: 'noindex, nofollow',
  title: 'Lesson plans | GCSE Maths Course | Maths Courses',
  description: 'Teacher lesson plans for the GCSE maths course: a starter, a main lesson and a plenary for each lesson.',
};
const lessonPages = [lessonIndexPage, ...lessonPlans.map((plan) => ({
  slug: `courses/gcse/lessons/${plan.slug}`,
  book: 'lesson',
  lessonHtml: renderLessonPage(plan),
  base: '../../../',
  robots: 'noindex, nofollow', // pilot: like the answer keys, kept out of search results and the sitemap
  title: `${plan.topicTitle}, lesson ${plan.number}: ${plan.title} | Teacher lesson plan | GCSE Maths Course | Maths Courses`,
  description: `A teacher's lesson plan for ${plan.topicTitle}, lesson ${plan.number}: a starter, a main lesson and a plenary, with links into the course.`,
}))];

function tierName(topic) {
  if (topic.internationalOnly) return INTERNATIONAL_ONLY_LABEL;
  return topic.tier === 'H' ? 'Higher' : 'Foundation and Higher';
}

function renderTeacherTable() {
  const rows = [...liveTopics].sort((a, b) => a.layer - b.layer || a.title.localeCompare(b.title)).map((t) => {
    const items = extractKey(read(`src/pages/courses/gcse/${t.id}.html`));
    const marked = items.filter((r) => r.marks).length;
    const marks = items.reduce((n, r) => n + r.marks, 0);
    const refs = (SPEC_REFS[t.id] ?? []).join(', ') || '–';
    return `<tr><th scope="row"><a href="${t.id}.html">${t.title}</a></th><td>${tierName(t)}</td><td>${t.strandName}</td><td>${items.length}</td><td>${marked} (${marks} marks)</td><td>${Math.max(1, Math.ceil(items.length / 12))}</td><td>${refs}</td><td><a href="key/${t.id}.html">Answer key</a></td><td>${lessonPlansCell(t.id, lessonPlans)}</td></tr>`;
  });
  for (const p of PAPERS) {
    const items = extractKey(read(`src/pages/courses/gcse/${p.id}.html`));
    const marked = items.filter((r) => r.marks).length;
    const marks = items.reduce((n, r) => n + r.marks, 0);
    rows.push(`<tr><th scope="row"><a href="${p.id}.html">${p.title}</a></th><td>${p.id === 'stretch' ? 'Higher' : 'Foundation and Higher'}</td><td>Mixed</td><td>${items.length}</td><td>${marked} (${marks} marks)</td><td>${Math.max(1, Math.ceil(marks / 20))}</td><td>\u2013</td><td><a href="key/${p.id}.html">Answer key</a></td><td>&ndash;</td></tr>`);
  }
  return `<div class="qtable-wide" tabindex="0" role="region" aria-label="Topics table (scroll sideways if it does not fit)"><table class="key-table"><caption>Every topic, with its answer key</caption><thead><tr><th scope="col">Topic</th><th scope="col">Tier</th><th scope="col">Strand</th><th scope="col">Questions</th><th scope="col">Marked questions</th><th scope="col">About (20-minute sessions)</th><th scope="col">Curriculum statements (DfE)</th><th scope="col">Key</th><th scope="col">Lesson plans</th></tr></thead><tbody>${rows.join('')}</tbody></table></div>`;
}

function renderSpecKey() {
  const order = (c) => `${'NARGPS'.indexOf(c[0])}${String(Number(c.slice(1))).padStart(3, '0')}`;
  const items = Object.keys(SPEC_STATEMENTS).sort((a, b) => order(a).localeCompare(order(b))).map((c) => `<li><b>${c}</b> ${SPEC_STATEMENTS[c]}</li>`);
  return `<details class="spec-key"><summary>What the codes mean (short paraphrases)</summary><ul>${items.join('')}</ul></details>`;
}

function renderRoutes() {
  const link = (id) => {
    if (id.startsWith('@')) return `<a href="${EXTRA[id].href}">${EXTRA[id].title}</a>`;
    const t = graph.get(id);
    if (!t || t.status !== 'live') throw new Error(`route: "${id}" is not a live topic`);
    if (t.internationalOnly) throw new Error(`route: "${id}" is ${INTERNATIONAL_ONLY_LABEL}, and the routes are for English GCSE`);
    return `<a href="${id}.html">${t.title}</a>${t.tier === 'H' ? ' <span class="tier-tag">Higher</span>' : ''}`;
  };
  return ROUTES.map((r) => `<section class="route" id="route-${r.id}"><h2>${r.title}</h2><p>${r.blurb}</p><ol class="route-weeks">${r.weeks.map((w, i) => `<li><b>Week ${i + 1}:</b> ${w.map(link).join(', ')}</li>`).join('')}</ol></section>`).join('\n');
}

function renderNextUp(topicId) {
  const next = nextInRoute(topicId);
  if (!next) return '';
  const t = graph.get(next);
  if (!t || t.status !== 'live') return '';
  return `<section class="next-up"><div class="wrap narrow"><h2 id="s-what-next">What next?</h2><p>Next in the 12-week route: <a class="btn btn-gold" href="${next}.html">${t.title}</a> <a href="route.html">See all the routes</a></p></div></section>`;
}

// Pages that go into the course's search index (answer keys never do: they are all answers).
const searchPages = [];
function searchPageFor(page, html) {
  const topic = page.bookTopic ? graph.get(page.bookTopic) : null;
  return {
    href: `${page.slug.replace('courses/gcse/', '')}.html`,
    title: plainText(page.title.split(' | ')[0]),
    kind: topic ? 'Topic' : 'Page',
    sub: topic ? [topic.strandName, topic.internationalOnly && INTERNATIONAL_ONLY_LABEL].filter(Boolean).join(', ') : 'Course',
    snippet: topic ? topic.flip : page.description,
    sections: page.searchSections,
    aliases: [page.searchWords, topic?.aka, ...(topic?.words ?? []).map((id) => glossaryById.get(id)?.term)].filter(Boolean).join(' '),
    html,
  };
}

const bookPageDefaults = {
  base: '../../',
  active: null,
  extraCss: ['css/book.css'],
  extraBootScripts: ['js/book-boot.js'],
  extraModuleScripts: ['js/book.mjs', 'js/book-search-ui.mjs'],
};

// Hub, glossary and grade-guide pages are listed in PAGES (flagged with `book`);
// topic pages come from the graph above.
const allPages = [...PAGES, ...bookTopicPages, ...keyPages, ...lessonPages];

// Glossary last: it needs the term usage collected from every other book page.
const ordered = [
  ...allPages.filter((p) => p.book !== 'glossary'),
  ...allPages.filter((p) => p.book === 'glossary'),
];

for (const page of ordered) {
  const isBook = Boolean(page.book || page.bookTopic);
  const merged = isBook ? { ...bookPageDefaults, ...page } : page;
  let content = merged.lessonHtml
    ? merged.lessonHtml
    : merged.keyTopic
    ? renderAnswerKey(graph.get(merged.keyTopic) ?? PAPERS.find((p) => p.id === merged.keyTopic), removeGraphLinks(read(`src/pages/courses/gcse/${merged.keyTopic}.html`)))
    : read(`src/pages/${merged.slug}.html`).trimEnd();
  // The GCSE book's own hook for its rules in public/css/book.css, which every other book loads too.
  if (isBook) content = content.replace(/<main class="book(?=[ "])/, '<main class="book gcse');
  // The privacy page's route to the contact page depends on the contact page's own go-live gate.
  if (merged.slug === 'privacy') content = fillContactRoute(content);
  if (merged.slug === 'contact') content = fillContactPage(content);
  if (merged.slug === 'introduction') content = fillCourseMap(content, read('src/pages/courses/index.html'));
  if (merged.slug.startsWith('big-ideas/')) content = fillBigIdeasHub(content, merged.slug);
  if (Object.hasOwn(TEACHING_RESEARCH_PAGES, merged.slug)) content = fillTeachingResearchPage(content, TEACHING_RESEARCH_PAGES[merged.slug]);
  if (isBook && !merged.keyTopic && !merged.lessonHtml) {
    content = renderBookContent(merged, content);
    if (merged.book === 'glossary') {
      const { jump, groups, count } = renderGlossaryPage(GLOSSARY, usage, graph, STRANDS, TERM_FIGURES, autoPatterns);
      content = content
        .replace('{glossary-jump}', () => jump)
        .replace('{glossary-entries}', () => expandInline(groups, { glossaryById, page: 'glossary' }))
        .replaceAll('{glossary-count}', () => String(count));
      if (/\{glossary-/.test(content)) throw new Error('glossary page: unexpanded glossary token');
    }
  }

  if (isBook && !merged.keyTopic && !merged.lessonHtml) searchPages.push(searchPageFor(merged, content));

  const html = renderShell({ shell, nav: NAV, merged, content, isBook, searchBox: isBook ? renderSearchBox(merged.base ?? '') : '' });

  const outFile = join(root, 'public', `${merged.slug}.html`);
  mkdirSync(dirname(outFile), { recursive: true });
  writeFileSync(outFile, html);
  console.log(`built public/${merged.slug}.html`);
}

// The book's own search index: titles, headings, glossary words and short descriptions only (see docs/book-authoring.md).
const searchIndex = buildSearchIndex({ pages: searchPages, glossary: GLOSSARY, strands: STRANDS, glossaryHref: 'glossary.html' });
writeFileSync(join(root, 'public/courses/gcse/search-index.json'), JSON.stringify(searchIndex));
console.log(`built public/courses/gcse/search-index.json (${searchIndex.length} entries)`);

// The A-level course is built from its own script (it shares the helpers above).
await import('./build-alevel.mjs');
await import('./build-further.mjs');
await import('./build-stats.mjs');
await import('./build-mech.mjs');
await import('./build-fstats.mjs');
await import('./build-fmech.mjs');
await import('./build-ks1.mjs');
await import('./build-beyond.mjs');
await import('./build-university.mjs');
await import('./build-ks2.mjs');
await import('./build-ks3.mjs');
await import('./build-starters.mjs');
await import('./build-games.mjs');
await import('./build-big-ideas-sitemap.mjs');

// The list of pages that have the feedback form, for the Worker (bundled into it, never served).
console.log(`thousands spaces made no-break in ${bindThousandsInBuiltSite(root)} pages`);
writeFeedbackPageList(root);
copyPersonalDetailsScreen(root);
copyReplyAddressCheck(root);
writeTokenedModules(root, readBuildId()); // public/js/built/: the hand-written modules with content-hash tokens on their imports
writeSiteSwitchFiles(root); // public/robots.txt and public/_headers, from the go-live switch in site.config.mjs
checkBuiltPrivacyPage(root); // fails the build if the site is live and the privacy page still has a placeholder
console.log(`added "Why learn this?" to ${await addCourseConnections(root)} course topic pages`); // after every course builder, like the line below
console.log(`filled ${await addDoors(root)} doors on "What do you like?"`); // after every course builder: it names each topic from its page
console.log(`filled ${await addLegends(root)} cards on "True or legend?"`);
console.log(`filled ${addTrails(root)} interest trails, and listed them on "What do you like?"`); // after every course builder: it names each course page from its heading
console.log(`added the Big Ideas line to ${addBigIdeaLines(root)} course topic pages`); // after every course builder: it edits their built pages
console.log(`pointed links at served addresses in ${cleanLinksInBuiltSite(root)} pages`); // after every step that adds a link
console.log(`built public/sitemap-pages.xml (${writePagesSitemap(root)} pages)`); // after every page is built: it reads them all
console.log(`copied the graph sketcher, ${copyGraphSketcher(root)}`); // last, so that no step above changes a file of the release

// A {graph:...} left in any built page: a course that may not link to the app, or a builder that did not expand it.
const rawGraphTokens = findRawGraphTokens(join(root, 'public'));
if (rawGraphTokens.length) throw new Error(`a {graph: token was not expanded (docs/graph-sketcher.md) in: ${rawGraphTokens.join(', ')}`);
