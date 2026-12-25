#!/usr/bin/env node
// Builds the KS1 course (public/courses/ks1/) from src/book/ks1/. scripts/build.mjs runs this after the KS2 build.
// Plan: docs/ks1-plan.md. Every mission is a folder (src/book/ks1/missions/<id>/); one with page.html is live and gets
// its own page, the rest are shown on the hub as "coming soon". Nothing here is a hand-kept list.
// Work in progress (owner decision, 20 Dec 2026): the hub and the missions written so far are built and linked from the
// Courses page, marked as a work in progress, and stay noindex until the owner has reviewed the course.

import { join, dirname } from 'node:path';
import { fileURLToPath } from 'node:url';
import { NAV } from '../src/pages.config.mjs';
import { STRANDS, YEARS, loadMissions } from '../src/book/ks1/load.mjs';
import { buildGraph, renderFraction } from './book-lib.mjs';
import { writeBookPages, writeSearchIndex } from './book-build-lib.mjs';
import { loadShell } from './page-shell.mjs';
import { readFileSync } from 'node:fs';
import { tenFrameSvg } from '../src/book/ks1/preview/figures.mjs';
import { expandFigures } from '../src/book/ks1/figures.mjs';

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
  // The note follows the missions themselves, so it cannot say "still writing" once every mission is live.
  const note = missions.every((mission) => mission.status === 'live')
    ? 'All the missions are written. We are still checking them, so some may change.'
    : 'We are still writing this course. The missions marked &ldquo;Coming soon&rdquo; are not ready yet, and the ones that are ready may change.';
  return `<main class="book ks1" data-book-page="hub">
  <section class="ks1-hero">
    <h1>Maths missions for Years 1 and 2</h1>
    <p class="ks1-lead">Short, friendly maths missions for ages 5 to 7. Count, play and wonder with Pip, Dot, Duck and Captain Count.</p>
    <p>Your progress stays on this device. Nothing is sent anywhere.</p>
    <p class="ks1-note ks1-wip"><strong>Work in progress.</strong> ${note}</p>
    <div class="ks1-controls" data-ks1-controls></div>
  </section>
  <nav class="ks1-years" aria-label="Jump to a year">
    <ul>${YEARS.map((year) => `<li><a href="#year-${year}">Year ${year}</a></li>`).join('')}</ul>
  </nav>
  ${YEARS.map(renderYear).join('\n  ')}
</main>`;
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

// A live mission: its page.html holds the steps (<section class="ks1-step">); the build adds the stage around them.
function renderMission(mission) {
  let stepNumber = 0;
  const steps = expandFigures(readFileSync(mission.pageFile, 'utf8').trimEnd(), mission.id)
    .replace(/\{frac:([^}]+)\}/g, (_, body) => renderFraction(body))
    .replace(/<section class="ks1-step"/g, () => { stepNumber += 1; return `<section class="ks1-step" id="step-${stepNumber}"`; });
  return `<main class="book ks1 ks1-y${mission.year} ks1-stage" data-book-page="topic" data-topic="${mission.id}" data-ks1-stage>
<header class="ks1-stage-bar">
  <a class="ks1-stage-back" href="index.html">All missions</a>
  <div class="ks1-controls" data-ks1-controls></div>
</header>
<h1 class="ks1-stage-title">${esc(mission.title)}</h1>
<p class="ks1-wip-line">Work in progress</p>
<p class="progress-line" data-topic-progress aria-live="polite" hidden></p>
${renderContents(mission, steps)}
${steps}
</main>`;
}

const missionPages = missions.filter((mission) => mission.status === 'live').map((mission) => ({
  slug: `courses/${BOOK}/${mission.id}`,
  canonicalPath: `courses/${BOOK}/${mission.id}.html`,
  robots: 'noindex, nofollow',
  unit: mission,
  title: `${mission.title} | KS1 Maths Missions | Maths Courses`,
  description: `${mission.kid}. Year ${mission.year}, ${mission.strandName}.`,
  content: renderMission(mission),
}));

const pages = [
  {
    slug: `courses/${BOOK}/index`,
    canonicalPath: `courses/${BOOK}/`,
    robots: 'noindex, nofollow', // until the pilot has passed (plan section 13)
    title: 'KS1 Maths Missions | Maths Courses',
    description: 'Maths missions for Key Stage 1 (Years 1 and 2), a work in progress.',
    content: renderHub(),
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
    extraModuleScripts: ['js/book.mjs', 'js/book-search-ui.mjs', 'js/ks1-motion.mjs', 'js/ks1-stage.mjs', 'js/ks1-ten-frame.mjs', 'js/ks1-counters.mjs', 'js/ks1-number-line.mjs', 'js/ks1-part-whole.mjs', 'js/ks1-balance.mjs', 'js/ks1-array.mjs', 'js/ks1-place-value.mjs', 'js/ks1-number-track.mjs', 'js/ks1-coins.mjs', 'js/ks1-clock.mjs', 'js/ks1-gauge.mjs', 'js/ks1-turn.mjs', 'js/ks1-answers.mjs', 'js/ks1-sounds.mjs', 'js/ks1-rewards.mjs', 'js/ks1-help.mjs', 'js/ks1-voice.mjs'],
  },
  unitKind: 'Mission',
  unitSub: (mission) => `Year ${mission.year}`,
});
writeSearchIndex({
  root, bookId: BOOK, searchPages, glossary: [], strands: STRANDS,
  liveCount: missions.filter((mission) => mission.status === 'live').length, totalCount: missions.length, unitWord: 'missions',
});
