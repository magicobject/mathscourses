#!/usr/bin/env node
// Builds the KS1 course (public/courses/ks1/) from src/book/ks1/. scripts/build.mjs runs this after the KS2 build.
// Plan: docs/ks1-plan.md. Every mission is a folder (src/book/ks1/missions/<id>/); one with page.html is live and gets
// its own page, the rest are shown on the hub as "coming soon". Nothing here is a hand-kept list.
// Open (owner decision, 29 Dec 2026): the hub and every mission are indexed and linked like the other courses. The
// preview pages below stay noindex and unlinked.

import { join, dirname } from 'node:path';
import { fileURLToPath } from 'node:url';
import { NAV } from '../src/pages.config.mjs';
import { STRANDS, YEARS, loadMissions } from '../src/book/ks1/load.mjs';
import { buildGraph, renderFraction } from './book-lib.mjs';
import { addCharacters } from '../src/book/ks1/characters.mjs';
import { writeBookPages, writeSearchIndex } from './book-build-lib.mjs';
import { loadShell } from './page-shell.mjs';
import { readFileSync } from 'node:fs';
import { tenFrameSvg } from '../src/book/ks1/preview/figures.mjs';
import { expandFigures } from '../src/book/ks1/figures.mjs';
import { nextMission, teaser, renderEnding, addEnding, markNextLines } from '../src/book/ks1/ending.mjs';
import { slipSentences, helpSentences, choiceLines } from '../src/book/ks1/slip-messages.mjs';
import { WORDS as ANSWER_WORDS, VERDICT_WORDS, YES_NO_QUESTION, YES_NO_WORDS } from '../public/js/ks1-answers.mjs';
import { KS1_PRAISE, KS1_NUDGES, KS1_HERE_IS_WHY, KS1_STILL_STUCK } from '../public/js/book-praise.mjs';
import { toolSayingGroups } from '../public/js/ks1-tool-says.mjs';

const root = join(dirname(fileURLToPath(import.meta.url)), '..');
const BOOK = 'ks1';
const shell = loadShell(root);

const missions = await loadMissions();
const graph = buildGraph(missions);

const esc = (text) => text.replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;');
const strandChip = (mission) => `<span class="ks1-strand"><span aria-hidden="true">${STRANDS[mission.strand].icon}</span> ${STRANDS[mission.strand].short}</span>`;

function renderYear(year) {
  const inYear = missions.filter((mission) => mission.year === year);
  const cards = inYear
    .sort((a, b) => (a.status === 'live' ? 0 : 1) - (b.status === 'live' ? 0 : 1) || graph.get(a.id).layer - graph.get(b.id).layer || a.id.localeCompare(b.id))
    .map((mission) => {
      const heading = mission.status === 'live' ? `<h3><a href="${mission.id}.html">${esc(mission.title)}</a></h3>` : `<h3>${esc(mission.title)}</h3>`;
      const state = mission.status === 'live' ? '' : '<span class="ks1-soon">Coming soon</span>';
      return `<li class="ks1-card ${mission.status}" data-mission="${mission.id}">
          ${heading}
          <p>${strandChip(mission)} ${state}</p>
          <p class="ks1-kid">${esc(mission.kid)}</p>
          <p class="ks1-covers"><span class="ks1-covers-label">For grown-ups:</span> ${esc(mission.covers)}</p>
        </li>`;
    }).join('\n        ');
  const ready = inYear.filter((mission) => mission.status === 'live').length;
  return `<section class="ks1-year ks1-y${year}" aria-labelledby="year-${year}">
      <h2 id="year-${year}">Year ${year}</h2>
      <p class="ks1-count">${ready} of ${inYear.length} missions ready</p>
      <ul class="ks1-cards">
        ${cards}
      </ul>
    </section>`;
}

function renderHub() {
  return `<main class="book ks1" data-book-page="hub">
  <section class="ks1-hero">
    <h1>Maths missions for Years 1 and 2</h1>
    <p class="ks1-lead">Short, friendly maths missions for ages 5 to 7. Count, play and wonder with Pip, Dot and Duck.</p>
    <p>Your progress stays on this device. Nothing is sent anywhere.</p>
    <div class="ks1-controls" data-ks1-controls></div>
  </section>
  <nav class="ks1-years ks1-adults" aria-label="For grown-ups">
    <ul><li><a href="parents.html">For parents and carers</a></li><li><a href="teachers.html">For teachers</a></li></ul>
  </nav>
  <nav class="ks1-years" aria-label="Jump to a year">
    <ul>${YEARS.map((year) => `<li><a href="#year-${year}">Year ${year}</a></li>`).join('')}</ul>
  </nav>
  ${YEARS.map(renderYear).join('\n  ')}
</main>`;
}

// The teachers' page's tables, one a year, in the course's order, from the mission data: never typed, so they cannot
// disagree with the missions page. `covers` is the curriculum wording; `needs` gives "Builds on".
function renderCoverageTables() {
  const titleOf = new Map(missions.map((mission) => [mission.id, mission.title]));
  const link = (id) => `<a href="${id}.html">${esc(titleOf.get(id))}</a>`;
  return YEARS.map((year) => `<h3 id="coverage-y${year}">Year ${year}</h3>
  <div class="ks1-coverage" tabindex="0" role="region" aria-label="Year ${year} missions (scroll sideways if it does not fit)">
  <table class="key-table"><caption>Year ${year} missions and what they cover</caption>
  <thead><tr><th scope="col">Mission</th><th scope="col">Strand</th><th scope="col">Covers</th><th scope="col">Builds on</th></tr></thead>
  <tbody>
${inCourseOrder.filter((mission) => mission.year === year).map((mission) => `  <tr data-mission="${mission.id}"><th scope="row">${link(mission.id)}</th><td>${esc(STRANDS[mission.strand].name)}</td><td>${esc(mission.covers)}</td><td>${mission.needs.map(link).join(', ') || 'Nothing: start here'}</td></tr>`).join('\n')}
  </tbody></table></div>`).join('\n  ');
}

// The guide for parents and carers and the page for teachers (src/pages/courses/ks1/, as KS2 has): the counts come from
// the mission folders, so neither page has a typed number of missions to go stale.
function renderGrownUpPage(file) {
  return readFileSync(join(root, `src/pages/courses/${BOOK}/${file}.html`), 'utf8').trimEnd()
    .replaceAll('{coverage-tables}', () => renderCoverageTables())
    .replaceAll('{mission-count}', () => String(missions.length))
    .replace(/\{y(\d)-count\}/g, (_, year) => String(missions.filter((mission) => mission.year === Number(year)).length));
}

// The stage preview (plan phase 0 prototype): one hand-written page in src/book/ks1/preview/ that shows how a mission will
// look. noindex, unlinked, not a mission. {ten-frame:N} becomes a picture drawn from the number N.
function renderStagePreview() {
  let figureNumber = 0;
  return readFileSync(join(root, 'src/book/ks1/preview/stage-preview.html'), 'utf8').trimEnd()
    .replace(/\{ten-frame:(\d+)\}/g, (_, count) => { figureNumber += 1; return tenFrameSvg(Number(count), `tf${figureNumber}`); });
}

// "On this page" (docs/ks1-design.md section 11, decision 4): the contents come first, before any of the work. Each step
// says in its own data-contents attribute (page.html, written once, next to the step) what that part teaches; the build
// gives each step an id and lists them here. Without scripts the links still work (every step is on the page).
function renderContents(mission, steps) {
  const entries = [...steps.matchAll(/<section class="ks1-step" id="(step-\d+)"[^>]*data-contents="([^"]*)"[^>]*>\s*<h2[^>]*>([^<]*)<\/h2>/g)];
  const stepCount = (steps.match(/<section class="ks1-step"/g) ?? []).length;
  if (entries.length !== stepCount) throw new Error(`ks1: ${mission.id} every step needs a data-contents line (what that part teaches)`);
  return `<nav class="ks1-contents" aria-labelledby="ks1-contents-title">
  <p class="ks1-contents-title" id="ks1-contents-title">On this page</p>
  <ol>
${entries.map(([, id, teaches, heading]) => `    <li><a href="#${id}"><span class="ks1-contents-name">${heading}</span> <span class="ks1-contents-teaches">${teaches}</span></a></li>`).join('\n')}
  </ol>
</nav>`;
}

// The course's order, for "What comes next?" at the end of a mission (src/book/ks1/ending.mjs): year, then how much a
// mission builds on (its layer), then id.
const inCourseOrder = [...missions].sort((a, b) => a.year - b.year || graph.get(a.id).layer - graph.get(b.id).layer || a.id.localeCompare(b.id));

function endingFor(mission) {
  const next = nextMission(inCourseOrder, mission.id);
  return renderEnding(next, next ? teaser(expandFigures(readFileSync(next.pageFile, 'utf8'), next.id)) : '');
}

// "What Pip says" (noindex, unlinked): every sentence the page itself can say to a right or a wrong answer, one line
// each, straight from public/js/book-praise.mjs. It is here to be read and heard in one place, and so that each
// sentence is on a page: the recordings job (scripts/book-audio.mjs) records what pages say, and keeps those clips.
function renderFeedbackPreview() {
  const sentences = (line) => line.match(/[^.!?]+[.!?]/g).map((sentence) => `    <p class="say">${sentence.trim()}</p>`).join('\n');
  const part = (heading, lines) => `  <section class="ks1-step" data-step-label="${esc(heading)}">
    <h2>${esc(heading)}</h2>
${lines.map(sentences).join('\n')}
  </section>`;
  // A mission's own messages for the slips it expects, a sentence to a line, so each has its recording too.
  const slips = inCourseOrder.filter((mission) => mission.pageFile).map((mission) => {
    // Its clues and its worked answers are said aloud too (29 Dec 2026), so they are listed with the slip messages.
    const page = expandFigures(readFileSync(mission.pageFile, 'utf8'), mission.id);
    const lines = [...new Set([...slipSentences(page), ...helpSentences(page)])];
    // The things to choose are read after the question (29 Dec 2026): each is a line too, with a fraction left as markup
    // so that the voice is given what it is given on the mission page.
    const said = new Set(lines);
    const choices = choiceLines(page).filter((choice) => !said.has(choice)).map((choice) => choice.replace(/\{frac:([^}]+)\}/g, (_, body) => renderFraction(body)));
    return lines.length + choices.length === 0 ? '' : `  <section class="ks1-step" data-step-label="${esc(mission.title)}">
    <h2>${esc(mission.title)}</h2>
${[...lines.map((line) => `    <p class="say">${esc(line)}</p>`), ...choices.map((choice) => `    <p class="say">${choice}</p>`)].join('\n')}
  </section>`;
  }).filter(Boolean).join('\n');
  // What a tool says after the child moves it (public/js/ks1-tool-says.mjs): every number and short phrase, a line each.
  return `<main class="book ks1 ks1-y1" data-book-page="topic" data-topic="ks1-feedback-preview">
<header class="ks1-stage-bar">
  <a class="ks1-stage-back" href="index.html">All missions</a>
  <div class="ks1-controls" data-ks1-controls></div>
</header>
<h1 class="ks1-stage-title">What Pip says <span class="ks1-preview-tag">(preview)</span></h1>
${part('Right first go', KS1_PRAISE['first-go'])}
${part('Right with a clue', KS1_PRAISE['after-clues'])}
${part('Right after another go', KS1_PRAISE['after-a-slip'])}
${part('Right after the answer was shown', [...KS1_PRAISE['after-the-answer'], KS1_HERE_IS_WHY])}
${part('Not right yet', [...KS1_NUDGES, KS1_STILL_STUCK])}
  <section class="ks1-step" data-step-label="Is it true?">
    <h2>Is it true?</h2>
${[ANSWER_WORDS.claimQuestion, ANSWER_WORDS.exampleQuestion, ...Object.values(VERDICT_WORDS), YES_NO_QUESTION, ...Object.values(YES_NO_WORDS)].map((line) => `    <p class="say">${esc(line)}</p>`).join('\n')}
  </section>
${slips}
${toolSayingGroups().map((group) => `  <section class="ks1-step" data-step-label="${esc(group.heading)}">
    <h2>${esc(group.heading)}</h2>
${group.lines.map((line) => `    <p class="say">${esc(line)}</p>`).join('\n')}
  </section>`).join('\n')}
</main>`;
}

// A live mission: its page.html holds the steps (<section class="ks1-step">); the build adds the stage around them.
function renderMission(mission) {
  let stepNumber = 0;
  const steps = markNextLines(addEnding(expandFigures(readFileSync(mission.pageFile, 'utf8').trimEnd(), mission.id), endingFor(mission)))
    .replace(/\{frac:([^}]+)\}/g, (_, body) => renderFraction(body))
    .replace(/<section class="ks1-step"/g, () => { stepNumber += 1; return `<section class="ks1-step" id="step-${stepNumber}"`; });
  return `<main class="book ks1 ks1-y${mission.year} ks1-stage" data-book-page="topic" data-topic="${mission.id}" data-ks1-stage>
<header class="ks1-stage-bar">
  <a class="ks1-stage-back" href="index.html">All missions</a>
  <div class="ks1-controls" data-ks1-controls></div>
</header>
<h1 class="ks1-stage-title">${esc(mission.title)}</h1>
<p class="progress-line" data-topic-progress aria-live="polite" hidden></p>
${renderContents(mission, steps)}
${addCharacters(steps)}
</main>`;
}

const missionPages = missions.filter((mission) => mission.status === 'live').map((mission) => ({
  slug: `courses/${BOOK}/${mission.id}`,
  canonicalPath: `courses/${BOOK}/${mission.id}.html`,
  unit: mission,
  title: `${mission.title} | KS1 Maths Missions | Maths Courses`,
  description: `${mission.kid}. Year ${mission.year}, ${mission.strandName}.`,
  content: renderMission(mission),
}));

const pages = [
  {
    slug: `courses/${BOOK}/index`,
    canonicalPath: `courses/${BOOK}/`,
    title: 'KS1 Maths Missions | Maths Courses',
    description: 'Free maths missions for Key Stage 1 (Years 1 and 2, ages 5 to 7), read aloud, with counters, ten frames and number lines.',
    content: renderHub(),
  },
  {
    slug: `courses/${BOOK}/parents`,
    title: 'For parents and carers | KS1 Maths Missions | Maths Courses',
    description: 'How the KS1 maths missions work, what the voice does, how to sit alongside your child, and what is kept on your device.',
    content: renderGrownUpPage('parents'),
  },
  {
    slug: `courses/${BOOK}/teachers`,
    title: 'For teachers | KS1 Maths Missions | Maths Courses',
    description: 'How to use the KS1 maths missions in class, on the board and on tablets, and what each mission covers in the National Curriculum for Years 1 and 2.',
    content: renderGrownUpPage('teachers'),
  },
  {
    slug: `courses/${BOOK}/answers-preview`,
    canonicalPath: `courses/${BOOK}/answers-preview.html`,
    robots: 'noindex, nofollow',
    title: 'KS1 answer types preview | Maths Courses',
    description: 'A preview of the ways a Key Stage 1 child answers.',
    content: readFileSync(join(root, 'src/book/ks1/preview/answers-preview.html'), 'utf8').trimEnd(),
  },
  {
    slug: `courses/${BOOK}/feedback-preview`,
    canonicalPath: `courses/${BOOK}/feedback-preview.html`,
    robots: 'noindex, nofollow',
    title: 'KS1 feedback preview | Maths Courses',
    description: 'Every sentence a Key Stage 1 mission says to a right or a wrong answer.',
    content: renderFeedbackPreview(),
  },
  {
    slug: `courses/${BOOK}/stage-preview`,
    canonicalPath: `courses/${BOOK}/stage-preview.html`,
    robots: 'noindex, nofollow',
    title: 'KS1 stage preview | Maths Courses',
    description: 'A preview of how a Key Stage 1 mission will look.',
    content: renderStagePreview(),
  },
  ...missionPages,
];

const searchPages = writeBookPages({
  root,
  shell,
  nav: NAV,
  bookId: BOOK,
  pages,
  pageDefaults: {
    base: '../../',
    active: null,
    extraCss: ['css/book.css', 'css/ks1.css'],
    extraBootScripts: ['js/book-boot.js'],
    extraModuleScripts: ['js/book.mjs', 'js/book-search-ui.mjs', 'js/ks1-motion.mjs', 'js/ks1-stage.mjs', 'js/ks1-ten-frame.mjs', 'js/ks1-counters.mjs', 'js/ks1-number-line.mjs', 'js/ks1-part-whole.mjs', 'js/ks1-balance.mjs', 'js/ks1-array.mjs', 'js/ks1-place-value.mjs', 'js/ks1-number-track.mjs', 'js/ks1-coins.mjs', 'js/ks1-clock.mjs', 'js/ks1-gauge.mjs', 'js/ks1-turn.mjs', 'js/ks1-corners.mjs', 'js/ks1-answers.mjs', 'js/ks1-number-keys.mjs', 'js/ks1-sounds.mjs', 'js/ks1-rewards.mjs', 'js/ks1-help.mjs', 'js/ks1-voice.mjs', 'js/ks1-done.mjs'],
  },
  unitKind: 'Mission',
  unitSub: (mission) => `Year ${mission.year}`,
});
writeSearchIndex({
  root, bookId: BOOK, searchPages, glossary: [], strands: STRANDS,
  liveCount: missions.filter((mission) => mission.status === 'live').length, totalCount: missions.length, unitWord: 'missions',
});
