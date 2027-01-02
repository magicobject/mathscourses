#!/usr/bin/env node
// Builds the KS3 course (public/courses/ks3/) from src/book/ks3/. scripts/build.mjs runs this at the end, after KS2.
// Plan: docs/ks3-plan.md. Every unit is a folder (src/book/ks3/units/<id>/); one with page.html is live and gets its
// own page, the rest are shown on the hub as "coming soon". Nothing here is a hand-kept list. The parts shared with the
// KS2 build (glossary folder, prerequisite rule, Start button, page writing, search index) are in book-build-lib.mjs.

import { readFileSync, existsSync, mkdirSync, writeFileSync } from 'node:fs';
import { fileURLToPath } from 'node:url';
import { dirname, join } from 'node:path';
import { NAV } from '../src/pages.config.mjs';
import { STRANDS, YEARS, ENFORCE_KNOW_MORE, loadUnits, loadGlossary, buildUnitGraph, syllabusOrder, splitIntoTerms } from '../src/book/ks3/load.mjs';
import { expandInline, addQuestionIds, checkClosedAttributes, renderUnlocks, renderWords, addHeadingIds, renderRoadmap, renderGlossaryPage, extractKey, renderKeyQuestion } from './book-lib.mjs';
import { renderLivePrereqs, addStartButton, keepTogether, markPushSection, writeBookPages, writeSearchIndex } from './book-build-lib.mjs';
import { renderKnowMore, checkExtensionCoverage, expandKnowMore } from './know-more-lib.mjs';
import { TOPICS as GCSE_TOPICS } from '../src/book/topics.mjs';
import { loadTermFigures, addTermFigureBlock } from './term-figures-lib.mjs';
import { loadShell } from './page-shell.mjs';
import { expandMethodPictures, withoutMethodPictures } from '../src/book/ks3/method-pictures.mjs';
import { outlineUnit, planUnit, renderKs3LessonIndex, renderKs3LessonPage } from './ks3-lessons-lib.mjs';
import { ks3DeckQuestions, ks3LessonDeck } from './ks3-lesson-deck.mjs';
import { forSlides } from './lesson-deck.mjs';
import { figureRenderer } from './deck-figures.mjs';
import { writePptx } from './pptx-lib.mjs';
import { orderForHub, yearCountText, renderLegend, isCheckUp, compactRanges, countQuestions } from './ks3-hub-lib.mjs';

const root = join(dirname(fileURLToPath(import.meta.url)), '..');
const BOOK = 'ks3';
const shell = loadShell(root);

const units = await loadUnits();
const graph = await buildUnitGraph(units);
const glossary = await loadGlossary();
const glossaryById = new Map(glossary.map((g) => [g.id, g]));
const termFigures = await loadTermFigures(root, 'src/book/ks3', glossaryById, 'ks3');
const live = units.filter((u) => u.status === 'live');

// "I want to know more" panels (src/book/ks3/units/<id>/more.mjs, docs/extension-plan.md). A GCSE topic an entry names is
// linked when its page exists (the GCSE course is public) and only named when it does not.
const gcseTitles = new Map(GCSE_TOPICS.map((t) => [t.id, t.title]));
const knowMoreContext = {
  course: 'ks3',
  graph,
  resolveOther: (book, id) => {
    if (book !== 'gcse' || !gcseTitles.has(id)) return undefined;
    const isLive = existsSync(join(root, `src/pages/courses/gcse/${id}.html`));
    return { title: gcseTitles.get(id), ...(isLive ? { href: `../gcse/${id}.html` } : {}) };
  },
};
checkExtensionCoverage(
  graph,
  Object.fromEntries(units.filter((unit) => unit.more).map((unit) => [unit.id, unit.more])),
  (id) => {
    const unit = live.find((candidate) => candidate.id === id);
    return Boolean(unit) && readFileSync(unit.pageFile, 'utf8').includes('{know-more}');
  },
  { courseLabel: 'KS3', enforce: ENFORCE_KNOW_MORE, file: 'its more.mjs' },
);

const esc = (s) => s.replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;');
// The curriculum wording as a pupil or parent reads it: powers raised (a^2 as a-squared), "including" spelled out, and real signs.
const covers = (text) => esc(text.replace(/\bincl\./g, 'including'))
  .replace(/\^\(([^)]+)\)/g, '<sup>$1</sup>')
  .replace(/\^(\w+)/g, '<sup>$1</sup>')
  .replace(/&lt;=/g, '&le;').replace(/&gt;=/g, '&ge;');

// A check-up ("Ready for Year 7?") is a check, not a lesson in a strand, so its label says so. Its data-strand stays, so the strand filter still lists it.
const strandLabel = (u) => (isCheckUp(u) ? '<span class="ks3-strand ks3-checkup">Check-up</span>' : `<span class="ks3-strand">${esc(STRANDS[u.strand].short)}</span>`);
// What the hub script needs to show "Started" and "Done" from this device's saved answers: how many questions a unit has and which
// numbers are core (the saved key of question n is "<unit id>-<n>"). Read from the built unit page, so it can never disagree with it.
const questionAttributes = (u) => {
  if (u.status !== 'live') return '';
  const { total, coreNumbers } = countQuestions(unitHtml(u));
  return ` data-questions="${total}" data-core="${compactRanges(coreNumbers)}"`;
};

function renderYear(year) {
  const inYear = units.filter((u) => u.year === year);
  const cards = orderForHub(inYear).map((u) => {
    const head = u.status === 'live' ? `<h3><a href="${u.id}.html">${esc(u.title)}</a></h3>` : `<h3>${esc(u.title)}</h3>`;
    const state = u.status === 'live' ? '' : '<span class="ks3-soon">Coming soon</span>';
    const tag = u.preview ? '<span class="ks3-tag">Optional, GCSE topic</span>' : '';
    return `<li class="ks3-card ${u.status}" data-unit="${u.id}" data-strand="${u.strand}"${questionAttributes(u)}>
          ${head}
          <p class="ks3-meta"><span class="ks3-unit-number">Unit ${u.number}</span> ${strandLabel(u)} ${tag} ${state}</p>
          <p class="ks3-blurb">${esc(u.blurb)}</p>
          <p class="ks3-covers"><span class="ks3-covers-label">Covers:</span> ${covers(u.covers)}</p>
        </li>`;
  }).join('\n        ');
  return `<section class="ks3-year ks3-y${year}" aria-labelledby="year-${year}">
      <h2 id="year-${year}">Year ${year}</h2>
      <p class="ks3-count">${yearCountText(inYear)}</p>
      <ul class="ks3-cards">
        ${cards}
      </ul>
    </section>`;
}

function renderHub() {
  return `<main class="book ks3" data-book-page="hub">
  <section class="ks3-hero">
    <h1>Maths for Years 7 to 9</h1>
    <p class="ks3-lead">A clear, interactive maths course for Key Stage 3, from the end of primary school to the start of GCSE.</p>
    <p class="ks3-note">Your progress stays on this device. Nothing is sent anywhere.</p>
    <p class="ks3-glossary-callout ks3-glossary-wide"><a href="glossary.html">Glossary: all the language you need to know for this course.</a> Read it alongside the course, and tap any dotted word for a reminder.</p>
    <p class="ks3-start-here">Not sure where to start? Try <a href="y7-ready.html">Ready for Year 7?</a></p>
  </section>
  <nav class="ks3-years" aria-label="Jump to a year">
    <p class="ks3-jump-label">Jump to:</p>
    <ul>${YEARS.map((y) => `<li class="ks3-y${y}"><a href="#year-${y}">Year ${y}</a></li>`).join('')}</ul>
  </nav>
  ${renderLegend(units)}
  ${YEARS.map((y) => (y === YEARS[0] ? renderYear(y) + '\n  ' + `<p class="ks3-glossary-callout ks3-glossary-narrow"><a href="glossary.html">Glossary: all the language you need to know for this course.</a> Read it alongside the course, and tap any dotted word for a reminder.</p>` : renderYear(y))).join('\n  ')}
  <section class="ks3-clear" aria-labelledby="clear-title">
    <h2 id="clear-title">Your ticks, answers and notes</h2>
    <p class="ks3-clear-note">Your ticks, answers and any notes you write in an &ldquo;Explain the idea&rdquo; box stay in this browser. A single note has its own &ldquo;Delete this note&rdquo; button.</p>
    <p id="clear-ticks"><button type="button" class="btn btn-navy" data-reset-progress>Clear my ticks on this device</button></p>
  </section>
  <p class="ks3-adults" id="grown-ups">Parent, carer or teacher? <a href="parents.html">Guide for parents and carers</a> &middot; <a href="teachers.html">Guide for teachers</a> &middot; <a href="scheme.html">Scheme of work</a></p>
  <section class="ks3-onward" aria-labelledby="onward-title">
    <h2 id="onward-title">After Year 9</h2>
    <p>The next step is the <a href="../gcse/index.html">GCSE Maths Course</a>. <a href="y9-ready-gcse.html">Ready for GCSE?</a> is a short check. It shows which topics are secure and which to revise, and links each area to the GCSE topics that follow.</p>
    <p>Coming from primary school? Finish the <a href="../ks2/index.html">KS2 maths missions</a>, then try <a href="y7-ready.html">Ready for Year 7?</a>.</p>
  </section>
</main>`;
}

// Live units in teaching order, for the "Next unit" link.
const teachingOrder = syllabusOrder();
const nextLiveUnit = (u) => teachingOrder.slice(teachingOrder.indexOf(u.id) + 1).map((id) => live.find((x) => x.id === id)).find(Boolean);

const usage = new Map();

// Each unit page is built once: the hub reads its question counts from it, and the page list below writes it.
// Years whose every unit page has the roadmap ("The plan for this unit"). The owner's rollout (14 Dec 2026) adds one year
// at a time; when all three are here, every KS3 unit has one, and a new unit must too.
const ROADMAP_YEARS = [7, 8, 9];

const builtUnits = new Map();
const unitHtml = (u) => {
  if (!builtUnits.has(u.id)) builtUnits.set(u.id, renderUnit(u));
  return builtUnits.get(u.id);
};

function renderUnit(u) {
  let html = readFileSync(u.pageFile, 'utf8').trimEnd();
  checkClosedAttributes(html, `ks3 ${u.id}`);
  html = expandKnowMore(html, { entry: u.more, render: () => renderKnowMore(u.id, u.more, knowMoreContext), where: `ks3 ${u.id}`, entryFile: 'its more.mjs' });
  html = expandMethodPictures(keepTogether(html), u.id);
  html = addQuestionIds(html, u.id)
    .replaceAll('{prereqs}', () => renderLivePrereqs(graph, u.id).replace('The "Last time" questions below are a quick check of that base.', 'The Warm-up questions below check that base.'))
    .replaceAll('{unlocks}', () => renderUnlocks(u.id, graph))
    .replaceAll('{words}', () => renderWords(u.id, graph, glossaryById));
  html = addHeadingIds(html);
  // The roadmap: every unit in a year listed in ROADMAP_YEARS must have one (docs/course-lessons.md).
  if (ROADMAP_YEARS.includes(u.year) && !html.includes('{roadmap}')) throw new Error(`ks3 ${u.id}: a Year ${u.year} unit needs {roadmap} after its breadcrumb`);
  html = renderRoadmap(html, `ks3 ${u.id}`, {}, { title: 'The plan for this unit' });
  html = markPushSection(html, `ks3 ${u.id}`);
  html = addStartButton(html, u.id, { book: BOOK, cls: 'ks3-start', label: 'Start the unit' });
  // The eyebrow names the unit's place in its year; the end of the page offers the hub and the next live unit.
  html = html.replace(/(<span class="eyebrow">[^<]*)(<\/span>)/, (_, start, end) => `${start} &middot; Unit ${u.number} of ${u.yearCount}${end}`);
  const next = nextLiveUnit(u);
  const questionTotals = countQuestions(html);
  html = html.replace(/<\/main>\s*$/, () => `<section class="ks3-finish-wrap"><div class="wrap narrow"><aside class="ks3-finish" aria-labelledby="finish-title"><h2 id="finish-title">Finished?</h2><p data-ks3-finish-state data-questions="${questionTotals.total}" data-core="${compactRanges(questionTotals.coreNumbers)}" aria-live="polite"></p><ul class="ks3-finish-links"><li><a href="index.html">Back to the KS3 hub</a></li>${next ? `<li><a href="${next.id}.html">Next unit: ${esc(next.title)}</a></li>` : ''}</ul></aside></div></section>
</main>`);
  html = expandInline(html, { glossaryById, usage, page: u.id });
  html = addTermFigureBlock(html, termFigures);
  const leftover = html.match(/\{(frac|term|prereqs|unlocks|words|know-more|m|md|nb|see)[:}]/);
  if (leftover) throw new Error(`ks3 ${u.id}: unexpanded shorthand ${leftover[0]}`);
  return html;
}

// ---------- pages for grown-ups: parents, teachers, the scheme of work and the answer keys ----------

const questionCountOf = (u) => (readFileSync(u.pageFile, 'utf8').match(/<div class="q"/g) ?? []).length;
const unitById = new Map(units.map((u) => [u.id, u]));

// Teacher lesson plans and their slides, for every unit with a lessons.mjs (docs/ks3-lesson-plans-plan.md). Generated from
// the unit's own page, so a plan cannot disagree with it.
const lessonUnits = teachingOrder.map((id) => unitById.get(id)).filter((u) => u.status === 'live' && u.lessons);
const lessonPlans = lessonUnits.flatMap((u) => {
  const raw = withoutMethodPictures(readFileSync(u.pageFile, 'utf8'));
  return planUnit(u, { read: outlineUnit(u, raw, glossaryById), graph, glossaryById, gcseTitles });
});
mkdirSync(join(root, `public/courses/${BOOK}/lessons`), { recursive: true });
const renderFigure = figureRenderer(root);
for (const u of lessonUnits) {
  const read = outlineUnit(u, forSlides(expandMethodPictures(readFileSync(u.pageFile, 'utf8'), u.id)), glossaryById);
  const questions = ks3DeckQuestions(read.source);
  for (const plan of lessonPlans.filter((p) => p.unitId === u.id)) {
    // The slides read the same page with its pictures of the method drawn, so the plan's sections are taken from there.
    const withPictures = { ...plan, skills: plan.skills.map((s) => ({ ...s, section: read.skills[s.number - 1].section })) };
    writeFileSync(join(root, `public/courses/${BOOK}/lessons/${plan.slug}.pptx`), writePptx(ks3LessonDeck(withPictures, { read, questions, render: renderFigure })));
  }
}
console.log(`built ${lessonPlans.length} sets of KS3 lesson slides`);
const lessonsLink = (u) => (u.lessons ? ` <a class="ks3-lessons-link" href="lessons/index.html#${u.id}" aria-label="${u.lessons.length} lesson plans for ${esc(u.title)}">${u.lessons.length} lesson plans</a>` : '');

const BLOCK_NAMES = ['Block 1 (autumn)', 'Block 2 (spring)', 'Block 3 (summer)'];

function renderSchemeYear(year) {
  const ids = teachingOrder.filter((id) => unitById.get(id)?.year === year);
  const terms = splitIntoTerms(ids).map((run, termIndex) => {
    const firstNumber = unitById.get(run[0]).number;
    const lastNumber = unitById.get(run.at(-1)).number;
    const rows = run.map((id) => {
      const u = unitById.get(id);
      const title = u.status === 'live' ? `<a href="${u.id}.html">${esc(u.title)}</a>` : `${esc(u.title)} (coming soon)`;
      const tag = u.preview ? ' <span class="ks3-tag">Optional, GCSE topic</span>' : '';
      return `<tr data-unit="${u.id}"><th scope="row">${u.number}</th><td>${title}${tag}${lessonsLink(u)}</td><td>${esc(STRANDS[u.strand].short)}</td><td>${covers(u.covers)}</td></tr>`;
    }).join('');
    const termName = BLOCK_NAMES[termIndex];
    return `<h3 id="y${year}-term-${termIndex + 1}">${termName}: units ${firstNumber} to ${lastNumber}</h3>
    <div class="qtable-wide" tabindex="0" role="region" aria-label="Year ${year}, ${termName} units (scroll sideways if it does not fit)"><table class="key-table"><caption>Year ${year}, ${termName}: ${run.length} units</caption><thead><tr><th scope="col">No.</th><th scope="col">Unit</th><th scope="col">Strand</th><th scope="col">Covers</th></tr></thead><tbody>${rows}</tbody></table></div>`;
  }).join('\n    ');
  return `<h2 id="year-${year}">Year ${year}</h2>
    <p>${ids.length} units.</p>
    ${terms}`;
}

function renderScheme() {
  return `<main class="book ks3 ks3-adult-page" data-book-page="scheme" data-audio="off">
<section class="hero book-hero ks3-unit-hero">
  <div class="wrap" style="grid-template-columns:1fr;">
    <div>
      <span class="eyebrow">For teachers</span>
      <h1>Scheme of work, Years 7 to 9</h1>
      <p class="lead">Every unit in a suggested teaching order, in three equal blocks of units, not weeks.</p>
      <div class="hero-actions">
        <a class="btn btn-ghost" href="teachers.html">Back to the teacher page</a>
      </div>
    </div>
  </div>
</section>
<section>
  <div class="wrap narrow">
    <nav class="crumbs" aria-label="Breadcrumb"><a href="index.html">KS3 Maths</a> <span aria-hidden="true">/</span> <span>Scheme of work</span></nav>
    <nav aria-label="Jump to a year"><ul class="ks3-key-jump">${YEARS.map((y) => `<li><a href="#year-${y}">Year ${y}</a></li>`).join('')}</ul></nav>
    <h2>Suggested order, in three equal blocks of units</h2>
    <p>This is a suggestion, not a requirement. Within each year the units are in the order in which they build on each other, and each year is split into three equal blocks of units, not weeks. Schools plan their terms differently, and units differ in length, so move the breaks to suit your school. The National Curriculum does not say which year each idea belongs to at Key Stage 3, so the year each unit sits in is our choice.</p>
    <p>The <b>Covers</b> column uses shortened wording from the National Curriculum for Key Stage 3. Check it against your own scheme before you rely on it. Units marked <b>Optional, GCSE topic</b> are GCSE work and optional.</p>
    ${YEARS.map(renderSchemeYear).join('\n    ')}
    <p>Answer keys, tools and classroom tips are on <a href="teachers.html">the page for teachers</a>.</p>
  </div>
</section>
</main>`;
}

const renderKeyLinks = () => `<ul class="ks3-key-links">${YEARS.map((y) => `<li><a href="key/y${y}.html">Year ${y} answer key</a></li>`).join('')}</ul>`;

function renderGrownUpPage(file) {
  return readFileSync(join(root, `src/pages/courses/${BOOK}/${file}.html`), 'utf8').trimEnd()
    .replaceAll('{key-links}', () => renderKeyLinks())
    .replaceAll('{lesson-count}', () => String(lessonPlans.length))
    .replaceAll('{live-count}', () => String(live.length))
    .replaceAll('{unit-count}', () => String(units.length))
    .replaceAll('{question-count}', () => String(live.reduce((total, u) => total + questionCountOf(u), 0)));
}

// A printable answer key for one year: every question of every live unit, in page order, with the answer (the first typed
// answer, or the right multiple-choice option) and the worked solution. Never in the sitemap or search.
function renderYearKey(year) {
  const yearUnits = teachingOrder.map((id) => unitById.get(id)).filter((u) => u.year === year && u.status === 'live');
  const sections = yearUnits.map((u) => {
    const rows = extractKey(withoutMethodPictures(readFileSync(u.pageFile, 'utf8'))).map((r) => {
      const also = r.also.length ? ` <span class="muted">(also accept: ${esc(r.also.join(', '))})</span>` : '';
      const working = r.working ? `<div class="key-working"><b>Working:</b> ${esc(r.working)}</div>` : '';
      return `<tr id="${u.id}-q${r.n}"><th scope="row">${r.n}</th><td>${renderKeyQuestion(r)}</td><td><b>${esc(r.answer)}</b>${also}${working}</td></tr>`;
    }).join('\n');
    return `<section class="ks3-key-unit" data-key-unit="${u.id}">
    <h2 id="${u.id}">${esc(u.title)}</h2>
    <p><a href="../${u.id}.html">Open the unit: ${esc(u.title)}</a></p>
    <div class="qtable-wide" tabindex="0" role="region" aria-label="Answers for ${esc(u.title)} (scroll sideways if it does not fit)">
    <table class="key-table">
      <caption>Answers for ${esc(u.title)}</caption>
      <thead><tr><th scope="col">No.</th><th scope="col">Question</th><th scope="col">Answer</th></tr></thead>
      <tbody>
${rows}
      </tbody>
    </table>
    </div>
  </section>`;
  }).join('\n  ');
  const total = yearUnits.reduce((n, u) => n + questionCountOf(u), 0);
  return `<main class="book ks3 ks3-y${year}" data-book-page="key" data-audio="off">
<section class="hero book-hero ks3-unit-hero">
  <div class="wrap" style="grid-template-columns:1fr;">
    <div>
      <span class="eyebrow">Teacher answer key</span>
      <h1>Year ${year}: answers</h1>
      <p class="lead">${total} questions in ${yearUnits.length} units. Question numbers match the unit pages. Use your browser's Print for a copy. Printing includes the worked solutions only if you have turned them on.</p>
      <div class="hero-actions">
        <a class="btn btn-ghost" href="../teachers.html">Back to the teacher page</a>
      </div>
    </div>
  </div>
</section>
<section>
  <div class="wrap">
  <nav aria-label="Units in this key"><ul class="ks3-key-jump">${yearUnits.map((u) => `<li><a href="#${u.id}">${esc(u.title)}</a></li>`).join('')}</ul></nav>
  </div>
</section>
  ${sections}
</main>`;
}

// A private page that shows every tool on its own (not in the sitemap or search). The tools are tested here until a live unit uses them.
const renderToolsPage = () => readFileSync(join(root, `src/pages/courses/${BOOK}/tools.html`), 'utf8').trimEnd();

// The glossary page: every term, so the dotted links in a unit work without JavaScript.
function renderGlossary() {
  const strands = Object.fromEntries(Object.entries(STRANDS).map(([key, value]) => [key, { short: value.short }]));
  const { jump, groups, count } = renderGlossaryPage(glossary, usage, graph, strands, termFigures);
  return `<main class="book ks3 ks3-adult-page" data-book-page="glossary">
<section class="hero book-hero ks3-unit-hero">
  <div class="wrap" style="grid-template-columns:1fr;">
    <div>
      <span class="eyebrow">Glossary</span>
      <h1>The language of KS3 maths</h1>
      <p class="lead">${count} words in plain English, each with an example and the units that teach it.</p>
    </div>
  </div>
</section>
<section>
  <div class="wrap narrow">
    <nav class="crumbs" aria-label="Breadcrumb"><a href="index.html">KS3 Maths</a> <span aria-hidden="true">/</span> <span>Glossary</span></nav>
    <p class="g-jump" aria-label="Jump to letter">Jump to: ${jump}</p>
    <div class="glossary">
      ${expandInline(groups, { glossaryById, page: 'glossary' })}
    </div>
  </div>
</section>
</main>`;
}

const pageDefaults = {
  base: '../../',
  active: null,
  extraCss: ['css/book.css', 'css/ks3.css'],
  extraBootScripts: ['js/book-boot.js'],
  extraModuleScripts: ['js/book.mjs', 'js/book-search-ui.mjs', 'js/ks3.mjs'],
};

const pages = [
  {
    slug: `courses/${BOOK}/index`,
    canonicalPath: `courses/${BOOK}/`,
    title: 'KS3 Maths, Years 7 to 9 | Maths Courses',
    description: 'A free, clear and interactive maths course for Key Stage 3 (Years 7 to 9): worked examples with reasons, questions with clues, and tools to see the ideas.',
    content: renderHub(),
  },
  {
    slug: `courses/${BOOK}/tools`,
    robots: 'noindex, nofollow',
    isPrivate: true,
    title: 'KS3 tools preview | KS3 Maths | Maths Courses',
    description: 'Private page that shows the KS3 hands-on tools on their own. Not linked from anywhere.',
    content: renderToolsPage(),
  },
  {
    slug: `courses/${BOOK}/parents`,
    title: 'For parents and carers | KS3 Maths | Maths Courses',
    description: 'How the KS3 maths units work, how to help your child without giving the answers, and what is kept on your device.',
    content: renderGrownUpPage('parents'),
  },
  {
    slug: `courses/${BOOK}/teachers`,
    title: 'For teachers | KS3 Maths | Maths Courses',
    description: 'Using the KS3 maths units in a classroom: big-screen use, the hands-on tools, printing and printable answer keys.',
    content: renderGrownUpPage('teachers'),
  },
  {
    slug: `courses/${BOOK}/scheme`,
    title: 'Scheme of work, Years 7 to 9 | KS3 Maths | Maths Courses',
    description: 'A suggested scheme of work for Key Stage 3 maths: every unit of Years 7, 8 and 9 in teaching order, split into autumn, spring and summer terms.',
    content: renderScheme(),
  },
  ...YEARS.map((year) => ({
    slug: `courses/${BOOK}/key/y${year}`,
    base: '../../../',
    robots: 'noindex, nofollow', // the answers stay out of search results
    isKey: true,
    title: `Year ${year} teacher answer key | KS3 Maths | Maths Courses`,
    description: `Answers and worked solutions for every question in the Year ${year} units.`,
    content: renderYearKey(year),
  })),
  ...[
    { slug: 'index', title: 'KS3 lesson plans | KS3 Maths | Maths Courses', description: 'Teacher lesson plans and slides for KS3 maths: a starter, a main lesson with three routes, and a plenary for each lesson.', content: renderKs3LessonIndex(lessonPlans, { unitCount: units.length }) },
    ...lessonPlans.map((plan) => ({
      slug: plan.slug,
      title: `${plan.unitTitle}, lesson ${plan.number}: ${plan.title} | Teacher lesson plan | KS3 Maths | Maths Courses`,
      description: `A teacher's lesson plan for ${plan.unitTitle}, lesson ${plan.number}: a starter, a main lesson with three routes and a plenary, with links into the course.`,
      content: renderKs3LessonPage(plan),
    })),
  ].map((page) => ({ ...page, slug: `courses/${BOOK}/lessons/${page.slug}`, base: '../../../', robots: 'noindex, nofollow', isKey: true })), // like the GCSE plans: out of search and the sitemap
  ...live.map((u) => ({
    slug: `courses/${BOOK}/${u.id}`,
    title: `${u.title} | Year ${u.year} | KS3 Maths`,
    description: u.covers,
    content: unitHtml(u),
    unit: u,
  })),
  {
    slug: `courses/${BOOK}/glossary`,
    title: 'Glossary | KS3 Maths | Maths Courses',
    description: 'The words of Key Stage 3 maths in plain English, with an example for each.',
    content: renderGlossary(),
  },
];

const searchPages = writeBookPages({
  root, shell, nav: NAV, bookId: BOOK, pages, pageDefaults, unitKind: 'Unit', unitSub: (u) => `Year ${u.year}`,
});
writeSearchIndex({ root, bookId: BOOK, searchPages, glossary, strands: STRANDS, liveCount: live.length, totalCount: units.length, unitWord: 'units' });
