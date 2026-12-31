#!/usr/bin/env node
// Builds the KS2 course (public/courses/ks2/) from src/book/ks2/. scripts/build.mjs runs this at the end.
// Plan: docs/ks2-plan.md. Every mission is a folder (src/book/ks2/missions/<id>/); one with page.html is live and
// gets its own page, the rest are shown on the hub as "coming soon". Nothing here is a hand-kept list.

import { readFileSync, writeFileSync, mkdirSync } from 'node:fs';
import { fileURLToPath } from 'node:url';
import { dirname, join } from 'node:path';
import { NAV } from '../src/pages.config.mjs';
import { STRANDS, YEARS, ENFORCE_KNOW_MORE, loadMissions, loadGlossary } from '../src/book/ks2/load.mjs';
import { buildGraph, expandInline, addQuestionIds, checkClosedAttributes, renderUnlocks, renderWords, addHeadingIds, renderRoadmap, renderGlossaryPage, extractKey, renderKeyQuestion } from './book-lib.mjs';
import { renderLivePrereqs, addStartButton, writeBookPages, writeSearchIndex } from './book-build-lib.mjs';
import { expandAnswerPictures, withoutAnswerPictures } from '../src/book/ks2/answer-pictures.mjs';
import { addPictureSection, addPicturesLink, pictureQuestions } from './ks2-pictures-lib.mjs';
import { renderKnowMore, checkExtensionCoverage, expandKnowMore } from './know-more-lib.mjs';
import { loadUnits as loadKs3Units } from '../src/book/ks3/load.mjs';
import { loadTermFigures, addTermFigureBlock } from './term-figures-lib.mjs';
import { loadShell } from './page-shell.mjs';

const root = join(dirname(fileURLToPath(import.meta.url)), '..');
const BOOK = 'ks2';
const shell = loadShell(root);

const missions = await loadMissions();
const graph = buildGraph(missions);
const glossary = await loadGlossary();
const glossaryById = new Map(glossary.map((g) => [g.id, g]));
const termFigures = await loadTermFigures(root, 'src/book/ks2', glossaryById, 'ks2');
const live = missions.filter((m) => m.status === 'live');
// Which missions use each glossary word (filled while the mission pages are built; the glossary page is built last).
const usage = new Map();

// "I want to know more" panels (src/book/ks2/missions/<id>/more.mjs, docs/extension-plan.md). A KS3 unit an entry names is
// linked when its page exists and only named when it does not.
const ks3Units = new Map((await loadKs3Units()).map((unit) => [unit.id, unit]));
const knowMoreContext = {
  course: 'ks2',
  graph,
  resolveOther: (book, id) => {
    const unit = book === 'ks3' ? ks3Units.get(id) : undefined;
    if (!unit) return undefined;
    return { title: unit.title, ...(unit.status === 'live' ? { href: `../ks3/${id}.html` } : {}) };
  },
};
checkExtensionCoverage(
  graph,
  Object.fromEntries(missions.filter((mission) => mission.more).map((mission) => [mission.id, mission.more])),
  (id) => {
    const mission = live.find((candidate) => candidate.id === id);
    return Boolean(mission) && readFileSync(mission.pageFile, 'utf8').includes('{know-more}');
  },
  { courseLabel: 'KS2', enforce: ENFORCE_KNOW_MORE, file: 'its more.mjs' },
);

const esc = (s) => s.replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;');
const strandChip = (m) => `<span class="ks2-strand"><span aria-hidden="true">${STRANDS[m.strand].icon}</span> ${STRANDS[m.strand].short}</span>`;

// Years 3 and 4 (ages 7 to 9) get the child's wording in the boxes at the top of a mission (decision, 1 Dec 2026).
const wordingFor = (mission) => (mission.year <= 4 ? 'young' : 'standard');

function renderYear(year) {
  const cards = missions.filter((m) => m.year === year).sort((a, b) => (a.status === 'live' ? 0 : 1) - (b.status === 'live' ? 0 : 1) || graph.get(a.id).layer - graph.get(b.id).layer || a.id.localeCompare(b.id)).map((m) => {
    const head = m.status === 'live'
      ? `<h3><a href="${m.id}.html">${esc(m.title)}</a></h3>`
      : `<h3>${esc(m.title)}</h3>`;
    const state = m.status === 'live' ? '' : '<span class="ks2-soon">Coming soon</span>';
    return `<li class="ks2-card ${m.status}" data-mission="${m.id}">
          ${head}
          <p>${strandChip(m)} ${state}</p>
          <p class="ks2-kid">${esc(m.kid ?? m.covers)}</p>
          <p class="ks2-covers"><span class="ks2-covers-label">For grown-ups:</span> ${esc(m.covers)}</p>
        </li>`;
  }).join('\n        ');
  const count = missions.filter((m) => m.year === year).length;
  const done = missions.filter((m) => m.year === year && m.status === 'live').length;
  return `<section class="ks2-year ks2-y${year}" aria-labelledby="year-${year}">
      <h2 id="year-${year}">Year ${year}</h2>
      <p class="ks2-count">${done} of ${count} missions ready</p>
      <ul class="ks2-cards">
        ${cards}
      </ul>
    </section>`;
}

function renderHub() {
  return `<main class="book ks2" data-book-page="hub">
  <section class="ks2-hero">
    <h1>Maths missions for Years 3 to 6</h1>
    <p class="ks2-lead">Short, fun maths missions for Key Stage 2. Play with blocks and number lines, help Dot fix mistakes, and fill your map with colour.</p>
    <p>Every mission takes about five minutes a chunk. Your progress stays on this device. Nothing is sent anywhere.</p>
${missions.some((m) => m.status !== 'live') ? '    <p class="ks2-note">We are writing the missions now. The ones marked "Coming soon" are on their way.</p>\n' : ''}  </section>
  <section class="ks2-words" aria-labelledby="ks2-words-heading">
    <div class="ks2-words-box">
      <h2 id="ks2-words-heading">Maths words</h2>
      <p class="ks2-words-lead">All the language you need to know for this course.</p>
      <p>Maths has its own words, and they are easier than they look. Take a look at them before you start, and ask a grown-up to read them with you. On any mission, tap a word with a dotted line under it for a quick reminder.</p>
      <p><a class="ks2-words-link" href="glossary.html">Read the maths words</a></p>
    </div>
  </section>
  <nav class="ks2-years ks2-adults" aria-label="For grown-ups">
    <ul><li><a href="parents.html">For parents and carers</a></li><li><a href="teachers.html">For teachers</a></li></ul>
  </nav>
  <nav class="ks2-years" aria-label="Jump to a year">
    <ul>${YEARS.map((y) => `<li><a href="#year-${y}">Year ${y}</a></li>`).join('')}</ul>
  </nav>
  ${YEARS.map(renderYear).join('\n  ')}
</main>`;
}

// A mission's tables keep every word whole, so some (the six-column place value chart) are wider than a phone. Each one
// sits in the same scroll box as the answer-key tables: it scrolls sideways inside the box, a keyboard can reach it,
// and a screen reader names it after the table's caption. The caption is shown above the box, not inside it, so it never
// scrolls away or gets cut off; the table keeps its own caption for screen readers (visually hidden), and the visible
// copy is hidden from them so it is not read twice.
function putTablesInScrollBoxes(html, missionId) {
  return html.replace(/<table class="ks2-pv-table">[\s\S]*?<\/table>/g, (table) => {
    const captionHtml = table.match(/<caption>([\s\S]*?)<\/caption>/)?.[1].trim();
    const caption = captionHtml?.replace(/<[^>]*>/g, '').trim();
    if (!caption) throw new Error(`ks2 ${missionId}: a table has no caption to name its scroll box`);
    const hiddenCaptionTable = table.replace('<caption>', '<caption class="sr-only">');
    return `<div class="qtable-figure"><p class="qtable-title" aria-hidden="true">${captionHtml}</p><div class="qtable-wide" tabindex="0" role="region" aria-label="${caption.replaceAll('"', '&quot;')} (scroll sideways if it does not fit)">${hiddenCaptionTable}</div></div>`;
  });
}

// The Challenge section (owner's request, 16 Dec 2026): every mission ends with one, and a child should see at a glance
// that these questions are genuinely hard and extra. The build marks the section (class ks2-challenge, data-challenge) and
// puts a badge and a short note under its heading, so every mission gets the same treatment from one place. The heading
// itself is left as "Challenge": the roadmap, the sticker count (public/js/ks2-rewards.mjs) and the tests find it by that.
// The colours are in public/css/ks2.css, with their contrast ratios beside them and in docs/ks2-design.md.
const CHALLENGE_FLAG = '<svg class="ks2-challenge-icon" viewBox="0 0 24 24" aria-hidden="true" focusable="false">'
  + '<path d="M2 21 L9 8 L13 15 L16 11 L22 21 Z"/><path d="M9 8 V2 L14 4 L9 6"/></svg>';
const CHALLENGE_NOTE = 'These are genuinely tricky. Take your time: it is fine to need the clues. They are extra, so you can win your sticker without them.';

function markChallengeSection(html, missionId) {
  const opening = /<section class="ckw">(\s*<div class="wrap narrow">\s*<h2[^>]*>Challenge[^<]*<\/h2>)/g;
  const found = [...html.matchAll(opening)];
  if (found.length !== 1) throw new Error(`ks2 ${missionId}: expected one Challenge section (a ckw section whose h2 starts "Challenge"), found ${found.length}`);
  return html.replace(opening, (_, head) => `<section class="ckw ks2-challenge" data-challenge>${head}
<p class="ks2-challenge-note"><span class="ks2-challenge-badge">${CHALLENGE_FLAG}Extra hard</span> ${CHALLENGE_NOTE}</p>`);
}

// "Push it!" (decision, 23 Dec 2026): optional questions that stretch a child further (run the idea backwards, find every
// answer, show none exists). A mission may have one such section; it follows the Challenge, and like it is never needed
// for the sticker. The build marks it the same way, so the wording and look live in one place.
const PUSH_ICON = '<svg class="ks2-challenge-icon" viewBox="0 0 24 24" aria-hidden="true" focusable="false">'
  + '<path d="M12 2 L20 11 H15 V16 H9 V11 H4 Z"/><path d="M9 19 H15 M9 22 H15"/></svg>';
const PUSH_NOTE = 'Want to go further? These have a twist: you might need to work backwards, or find every answer. Skip them if you like: you win your sticker without them.';

function markPushSection(html, missionId) {
  const headings = html.match(/<h2[^>]*>Push it!<\/h2>/g) ?? [];
  if (headings.length === 0) return html;
  const opening = /<section class="ckw">(\s*<div class="wrap narrow">\s*<h2[^>]*>Push it!<\/h2>)/;
  if (headings.length !== 1 || !opening.test(html)) throw new Error(`ks2 ${missionId}: "Push it!" must head one ckw section`);
  return html.replace(opening, (_, head) => `<section class="ckw ks2-push" data-push>${head}
<p class="ks2-challenge-note"><span class="ks2-challenge-badge">${PUSH_ICON}Extra</span> ${PUSH_NOTE}</p>`);
}

// Years whose every mission page has the roadmap. The owner's rollout (14 Dec 2026) adds one year at a time; when all
// four are here, every KS2 mission has one, and a new mission must too.
const ROADMAP_YEARS = [3, 4, 5, 6];

function renderMission(m) {
  let html = readFileSync(m.pageFile, 'utf8').trimEnd();
  checkClosedAttributes(html, `ks2 ${m.id}`);
  html = expandKnowMore(html, { entry: m.more, render: () => renderKnowMore(m.id, m.more, knowMoreContext), where: `ks2 ${m.id}`, entryFile: 'its more.mjs' });
  html = addPictureSection(addQuestionIds(expandAnswerPictures(html, m.id), m.id), m)
    .replaceAll('{prereqs}', () => renderLivePrereqs(graph, m.id, wordingFor(m)))
    .replaceAll('{unlocks}', () => renderUnlocks(m.id, graph, wordingFor(m)))
    .replaceAll('{words}', () => renderWords(m.id, graph, glossaryById, wordingFor(m)));
  html = addHeadingIds(html);
  // The roadmap ("Your mission plan"): every mission in a year listed in ROADMAP_YEARS must have one (docs/course-lessons.md).
  if (ROADMAP_YEARS.includes(m.year) && !html.includes('{roadmap}')) throw new Error(`ks2 ${m.id}: a Year ${m.year} mission needs {roadmap} after its breadcrumb`);
  html = renderRoadmap(html, `ks2 ${m.id}`, {}, { title: 'Your mission plan' });
  html = markChallengeSection(html, m.id);
  html = markPushSection(html, m.id);
  html = addStartButton(html, m.id, { book: BOOK, cls: 'ks2-start', label: 'Start the mission' });
  html = addPicturesLink(html);
  html = expandInline(html, { glossaryById, usage, page: m.id });
  html = addTermFigureBlock(html, termFigures);
  html = putTablesInScrollBoxes(html, m.id);
  const leftover = html.match(/\{(frac|term|prereqs|unlocks|words|know-more|m|md|why)[:}]/);
  if (leftover) throw new Error(`ks2 ${m.id}: unexpanded shorthand ${leftover[0]}`);
  return html;
}

// ---------- pages for grown-ups: parents, teachers and the answer keys ----------

const questionCountOf = (m) => ((readFileSync(m.pageFile, 'utf8') + pictureQuestions(m)).match(/<div class="q"/g) ?? []).length;

// One table per year, generated from the mission data, so it can never disagree with the hub or the pages.
function renderCoverageTables() {
  return YEARS.map((year) => {
    const rows = missions.filter((m) => m.year === year)
      .sort((a, b) => Object.keys(STRANDS).indexOf(a.strand) - Object.keys(STRANDS).indexOf(b.strand) || a.title.localeCompare(b.title))
      .map((m) => {
        const isLive = m.status === 'live';
        const title = isLive ? `<a href="${m.id}.html">${esc(m.title)}</a>` : `${esc(m.title)} (coming soon)`;
        return `<tr data-mission="${m.id}"><th scope="row">${title}</th><td>${esc(STRANDS[m.strand].short)}</td><td>${esc(m.covers)}</td><td>${isLive ? questionCountOf(m) : '–'}</td></tr>`;
      }).join('');
    return `<h3 id="coverage-y${year}">Year ${year}</h3>
    <div class="qtable-wide" tabindex="0" role="region" aria-label="Year ${year} missions (scroll sideways if it does not fit)"><table class="key-table"><caption>Year ${year} missions and what they cover</caption><thead><tr><th scope="col">Mission</th><th scope="col">Strand</th><th scope="col">Covers</th><th scope="col">Questions</th></tr></thead><tbody>${rows}</tbody></table></div>`;
  }).join('\n    ');
}

const renderKeyLinks = () => `<ul class="ks2-key-links">${YEARS.map((y) => `<li><a href="key/y${y}.html">Year ${y} answer key</a></li>`).join('')}</ul>`;

function renderGrownUpPage(file) {
  return readFileSync(join(root, `src/pages/courses/${BOOK}/${file}.html`), 'utf8').trimEnd()
    .replaceAll('{coverage-tables}', () => renderCoverageTables())
    .replaceAll('{key-links}', () => renderKeyLinks())
    .replaceAll('{live-count}', () => String(live.length))
    .replaceAll('{mission-count}', () => String(missions.length));
}

// A printable answer key for one year: every question of every live mission, in page order, with the answer
// (the first typed answer, or the right multiple-choice option) and the worked solution. Never in the sitemap or search.
function renderYearKey(year) {
  const yearMissions = live.filter((m) => m.year === year);
  const sections = yearMissions.map((m) => {
    // The picture puzzles have letters and come after the numbered questions.
    const pictures = extractKey(pictureQuestions(m)).map((r) => ({ ...r, n: String.fromCharCode(64 + r.n) }));
    const rows = [...extractKey(withoutAnswerPictures(readFileSync(m.pageFile, 'utf8'))), ...pictures].map((r) => {
      const also = r.also.length ? ` <span class="muted">(also accept: ${esc(r.also.join(', '))})</span>` : '';
      const working = r.working ? `<div class="key-working"><b>Working:</b> ${esc(r.working)}</div>` : '';
      return `<tr id="${m.id}-q${r.n}"><th scope="row">${r.n}</th><td>${renderKeyQuestion(r)}</td><td><b>${esc(r.answer)}</b>${also}${working}</td></tr>`;
    }).join('\n');
    return `<section class="ks2-key-mission" data-key-mission="${m.id}">
    <h2 id="${m.id}">${esc(m.title)}</h2>
    <p><a href="../${m.id}.html">Open the mission</a></p>
    <div class="qtable-wide" tabindex="0" role="region" aria-label="Answers for ${esc(m.title)} (scroll sideways if it does not fit)">
    <table class="key-table">
      <caption>Answers for ${esc(m.title)}</caption>
      <thead><tr><th scope="col">No.</th><th scope="col">Question</th><th scope="col">Answer</th></tr></thead>
      <tbody>
${rows}
      </tbody>
    </table>
    </div>
  </section>`;
  }).join('\n  ');
  const total = yearMissions.reduce((n, m) => n + questionCountOf(m), 0);
  return `<main class="book ks2 ks2-y${year}" data-book-page="key" data-audio="off">
<section class="hero book-hero">
  <div class="wrap" style="grid-template-columns:1fr;">
    <div>
      <span class="eyebrow">Teacher answer key</span>
      <h1>Year ${year}: answers</h1>
      <p class="lead">${total} questions in ${yearMissions.length} missions. Question numbers match the mission pages; the letters are the picture puzzles. Use your browser's Print for a copy.</p>
      <div class="hero-actions">
        <a class="btn btn-ghost" href="../teachers.html">Back to the teacher page</a>
      </div>
    </div>
  </div>
</section>
<section>
  <div class="wrap">
  <nav aria-label="Missions in this key"><ul class="ks2-key-jump">${yearMissions.map((m) => `<li><a href="#${m.id}">${esc(m.title)}</a></li>`).join('')}</ul></nav>
  </div>
</section>
  ${sections}
</main>`;
}

// The glossary page: every word, so the dotted words in a mission link somewhere that exists, and so a child (or a
// grown-up) can look a word up. Built after every mission page, which is when the "Taught in" lists are known.
function renderGlossary() {
  const strands = Object.fromEntries(Object.entries(STRANDS).map(([key, value]) => [key, { short: value.short }]));
  const { jump, groups, count } = renderGlossaryPage(glossary, usage, graph, strands, termFigures);
  return `<main class="book ks2 ks2-adult-page" data-book-page="glossary">
<section class="ks2-hero">
  <h1>Maths words</h1>
  <p class="ks2-lead">${count} maths words in plain English, each with an example and the missions that use it. Look for a word, or jump to its letter.</p>
</section>
<section>
  <div class="wrap narrow">
    <nav class="crumbs" aria-label="Breadcrumb"><a href="index.html">KS2 Maths Missions</a> <span aria-hidden="true">/</span> <span>Maths words</span></nav>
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
  extraCss: ['css/book.css', 'css/ks2.css'],
  extraBootScripts: ['js/book-boot.js'],
  extraModuleScripts: ['js/book.mjs', 'js/book-search-ui.mjs', 'js/ks2.mjs'],
};

const pages = [
  {
    slug: `courses/${BOOK}/index`,
    canonicalPath: `courses/${BOOK}/`,
    title: 'KS2 Maths Missions | Maths Courses',
    description: 'Free, colourful maths missions for Key Stage 2 (Years 3 to 6): play, practise and get help whenever you are stuck.',
    content: renderHub(),
  },
  {
    slug: `courses/${BOOK}/parents`,
    title: 'For parents and carers | KS2 Maths Missions | Maths Courses',
    description: 'How the KS2 maths missions work, how to help your child without giving the answers, and what is kept on your device.',
    content: renderGrownUpPage('parents'),
  },
  {
    slug: `courses/${BOOK}/teachers`,
    title: 'For teachers | KS2 Maths Missions | Maths Courses',
    description: 'Using the KS2 maths missions in a classroom: what each mission covers, big-screen use, SATs practice and printable answer keys.',
    content: renderGrownUpPage('teachers'),
  },
  ...YEARS.map((year) => ({
    slug: `courses/${BOOK}/key/y${year}`,
    base: '../../../',
    robots: 'noindex, nofollow', // the answers stay out of search results
    isKey: true,
    title: `Year ${year} teacher answer key | KS2 Maths Missions | Maths Courses`,
    description: `Answers and worked solutions for every question in the Year ${year} missions.`,
    content: renderYearKey(year),
  })),
  ...live.map((m) => ({
    slug: `courses/${BOOK}/${m.id}`,
    title: `${m.title} | Year ${m.year} | KS2 Maths Missions`,
    description: m.covers,
    content: renderMission(m),
    unit: m,
  })),
  {
    slug: `courses/${BOOK}/glossary`,
    title: 'Maths words | KS2 Maths Missions | Maths Courses',
    description: 'The maths words of Key Stage 2 in plain English, with an example for each.',
    content: renderGlossary(),
  },
];

const searchPages = writeBookPages({
  root, shell, nav: NAV, bookId: BOOK, pages, pageDefaults, unitKind: 'Mission', unitSub: (m) => `Year ${m.year}`,
});
writeSearchIndex({ root, bookId: BOOK, searchPages, glossary, strands: STRANDS, liveCount: live.length, totalCount: missions.length, unitWord: 'missions' });
