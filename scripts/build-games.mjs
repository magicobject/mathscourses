#!/usr/bin/env node
// Builds the Games section (public/games/) for teachers: a Games page and the games it lists. scripts/build.mjs runs this
// after the lesson starters. Each game is a page with a script in public/js/ and styles in public/css/games.css. See docs/starters.md.

import { writeFileSync, mkdirSync, readdirSync } from 'node:fs';
import { fileURLToPath, pathToFileURL } from 'node:url';
import { dirname, join } from 'node:path';
import { NAV } from '../src/pages.config.mjs';
import { buildWordBank, TOPIC_LABELS } from '../src/starters/word-bank.mjs';
import { loadShell, renderShell } from './page-shell.mjs';

const root = join(dirname(fileURLToPath(import.meta.url)), '..');
const shell = loadShell(root);
mkdirSync(join(root, 'public/games'), { recursive: true });

/** @param {object} page @param {string} content */
function write(page, content) {
  const merged = { base: '../', active: null, extraCss: ['css/starters.css', 'css/games.css'], extraModuleScripts: [], ...page };
  writeFileSync(join(root, 'public', `${merged.slug}.html`), renderShell({ shell, nav: NAV, merged, content, isBook: false }));
}

/** The games under /games/. Each is a page of its own; the Games page lists them. */
const GAMES = [
  { slug: 'target-number', title: 'Target Number game', summary: 'Six numbers, a target and sixty seconds on the clock, with music. Get as close to the target as you can using + &minus; &times; &divide;.' },
  { slug: 'word-search', title: 'Maths word search', summary: 'A fresh word search of maths words every time, ready to print, with an answer sheet for the teacher.' },
];

/**
 * The puzzles: one file each in src/games/puzzles/, found here without a list, so a new puzzle touches only its own files.
 * A file's default export is { id, order, title, summary, description, lead, howTo, teacher } (see docs/starters.md, "Puzzles").
 * @typedef {{ id: string, order: number, title: string, pageTitle: string, summary: string, description: string, lead: string, howTo: string, teacher: string, css?: string, printable?: boolean }} PuzzlePage
 */
const puzzlesDir = join(root, 'src/games/puzzles');
/** @type {PuzzlePage[]} */
const PUZZLES = [];
for (const name of readdirSync(puzzlesDir).filter((file) => file.endsWith('.mjs')).sort()) {
  PUZZLES.push((await import(pathToFileURL(join(puzzlesDir, name)).href)).default);
}
PUZZLES.sort((a, b) => a.order - b.order);

/** The "back to the Teachers page" strip every game page starts with. */
const gamesNav = `<nav class="st-controls" aria-label="Games">
      <a class="btn btn-navy" href="../teachers.html">Teachers</a>
      <a class="btn btn-navy" href="./">All games</a>
    </nav>`;

function renderGamesIndex() {
  return `<main class="games-index">
<section class="hero st-hero">
  <div class="wrap">
    <div>
      <p class="eyebrow">For teachers</p>
      <h1>Maths games and puzzles</h1>
      <p class="lead">Games and puzzles to do as a class, on the board or on screens, or to print. Nothing is saved or sent anywhere: a game or puzzle is just a page in your browser.</p>
    </div>
  </div>
</section>
<section class="st-body">
  <div class="wrap">
    <nav class="st-controls" aria-label="Back to the Teachers page"><a class="btn btn-navy" href="../teachers.html">Teachers</a></nav>
    <h2>Games</h2>
    <ul class="st-cards">
      ${GAMES.map((game) => `<li class="st-card"><a href="${game.slug}.html">${game.title}</a><p>${game.summary}</p></li>`).join('\n      ')}
    </ul>
    <h2>Puzzles</h2>
    <ul class="st-cards">
      ${PUZZLES.map((puzzle) => `<li class="st-card"><a href="${puzzle.id}.html">${puzzle.title}</a><p>${puzzle.summary}</p></li>`).join('\n      ')}
    </ul>
  </div>
</section>
</main>`;
}

function renderTargetNumber() {
  const largeChoices = [0, 1, 2, 3, 4].map((large) => `<label class="cd-choice"><input type="radio" name="large" value="${large}"${large === 2 ? ' checked' : ''}> ${large} large, ${6 - large} small</label>`).join('\n          ');
  const keys = [['+', 'plus', '+'], ['-', 'minus', '&minus;'], ['×', 'times', '&times;'], ['÷', 'divided by', '&divide;'], ['(', 'open bracket', '('], [')', 'close bracket', ')']]
    .map(([insert, name, label]) => `<button type="button" class="btn btn-navy cd-key" data-insert="${insert}" aria-label="${name}">${label}</button>`).join('\n          ');
  return `<main class="game target-number">
<section class="hero st-hero">
  <div class="wrap">
    <div>
      <p class="eyebrow">Game</p>
      <h1>Target Number game</h1>
      <p class="lead">You get six numbers and a target. Make the target, or get as near as you can, in sixty seconds, with a clock and music.</p>
    </div>
  </div>
</section>
<section class="st-body">
  <div class="wrap">
    ${gamesNav}
    <noscript><p class="note-box">This game needs JavaScript. It runs in your browser and sends nothing anywhere.</p></noscript>
    <div class="cd-game" data-target-number hidden>
      <fieldset class="cd-setup">
        <legend>How many large numbers (25, 50, 75, 100)?</legend>
        <div class="cd-choices">
          ${largeChoices}
        </div>
      </fieldset>
      <fieldset class="cd-setup">
        <legend>How long do you want?</legend>
        <div class="cd-choices">
          ${[30, 60, 90].map((seconds) => `<label class="cd-choice"><input type="radio" name="seconds" value="${seconds}"${seconds === 60 ? ' checked' : ''}> ${seconds} seconds</label>`).join('\n          ')}
        </div>
      </fieldset>
      <p class="cd-buttons">
        <button type="button" class="btn btn-gold cd-start">Start</button>
        <button type="button" class="btn btn-navy cd-sound" aria-pressed="false">Sound on</button>
      </p>
      <p class="cd-music-note" hidden>This browser cannot play the music, but the clock still works.</p>
      <p class="cd-announce visually-hidden" role="status"></p>
      <div class="cd-board" hidden>
        <div class="cd-top">
          <div class="cd-target-box"><p class="cd-label">Target</p><p class="cd-target">000</p></div>
          <div class="cd-clock"><p class="cd-label">Seconds left</p><p class="cd-seconds">60</p><div class="cd-bar" aria-hidden="true"><div class="cd-fill"></div></div></div>
        </div>
        <ul class="cd-tiles" aria-label="Your six numbers"></ul>
        <p class="cd-help">Click the numbers and signs, or type them. Each number can be used once, and every step must make a whole number above zero.</p>
        <label class="cd-label" for="cd-working">Your working</label>
        <input id="cd-working" class="cd-working" type="text" inputmode="text" autocomplete="off" autocapitalize="off" spellcheck="false" placeholder="for example (100 + 6) &times; 4 &minus; 7">
        <p class="cd-preview" aria-hidden="true"></p>
        <p class="cd-keys">
          ${keys}
          <button type="button" class="btn btn-navy cd-backspace" aria-label="delete the last character">&#9003;</button>
          <button type="button" class="btn btn-navy cd-clear">Clear</button>
        </p>
        <p><button type="button" class="btn btn-gold cd-check">Check my working</button></p>
        <p class="cd-check-result" role="status"></p>
        <p class="cd-final" role="status"></p>
        <p><button type="button" class="btn btn-navy cd-reveal" hidden>Show a best answer</button></p>
        <p class="cd-best" role="status"></p>
      </div>
    </div>
    <details class="st-teacher">
      <summary>For the teacher: rules and scoring</summary>
      <div>
        <h3>The rules</h3>
        <p>Choose how many large numbers, then press Start. Six numbers are dealt (large ones from 25, 50, 75 and 100, the rest from two each of 1 to 10) with a target from 101 to 999, and the clock begins (30, 60 or 90 seconds, as you choose). Only + &minus; &times; &divide; and brackets are allowed. Each number may be used once, and every step must give a whole number above zero, so there are no fractions and no negatives on the way.</p>
        <h3>Scoring</h3>
        <p>10 points for the target, 7 for an answer within 5 of it, 5 for within 10, and none for anything further away. When the time is up, the page scores whatever is in the working box. &ldquo;Show a best answer&rdquo; searches every way to combine the numbers and shows the nearest. A target is sometimes impossible.</p>
        <h3>On the board</h3>
        <p>The numbers and clock are large. Leave the working box empty and have the class work on paper, then press Show a best answer.</p>
        <h3>The music</h3>
        <p>A tune made for this site, as long as the round,, played by your browser, with a ticking clock and a bell at the end. Sound can be switched off with the Sound button. Browsers only allow sound after a click, so it begins when you press Start.</p>
      </div>
    </details>
  </div>
</section>
</main>`;
}

function renderWordSearch() {
  const topicOptions = [`<option value="mixed">Mixed</option>`, ...Object.entries(TOPIC_LABELS).map(([id, label]) => `<option value="${id}">${label}</option>`)].join('');
  // Every word the puzzle can hide and its meaning, from the glossary, for the page script to read. Hidden: it is data.
  const bank = buildWordBank().map((entry) => `<li data-word="${entry.word}" data-term="${entry.term}" data-topic="${entry.topic}" data-href="../courses/gcse/glossary.html#${entry.id}"><span>${entry.definition}</span></li>`).join('\n        ');
  return `<main class="game word-search">
<section class="hero st-hero">
  <div class="wrap">
    <div>
      <p class="eyebrow">Game</p>
      <h1>Maths word search</h1>
      <p class="lead">Twelve maths words hidden in a grid, a different puzzle every time. Drag across a word to find it and see what it means, or print the puzzle for the class.</p>
    </div>
  </div>
</section>
<section class="st-body">
  <div class="wrap">
    ${gamesNav}
    <noscript><p class="note-box">This page makes the puzzle in your browser, so it needs JavaScript. It sends nothing anywhere.</p></noscript>
    <div class="ws-game" data-word-search hidden>
      <form class="st-filters ws-options" onsubmit="return false">
        <label>Topic <select name="topic">${topicOptions}</select></label>
        <label>Level <select name="level"><option value="easier">Easier: forwards</option><option value="harder" selected>Harder: backwards too</option></select></label>
        <label class="ws-answers"><input type="checkbox" name="answers"> Show the answers</label>
      </form>
      <p class="cd-buttons">
        <button type="button" class="btn btn-gold ws-new">Make a new puzzle</button>
        <button type="button" class="btn btn-navy ws-print">Print this puzzle</button>
        <button type="button" class="btn btn-navy ws-sound" aria-pressed="false">Sound on</button>
      </p>
      <p class="ws-status" role="status"></p>
      <section class="ws-sheet" aria-labelledby="ws-title">
        <h2 id="ws-title" class="ws-puzzle-title">Maths word search</h2>
        <p class="ws-name">Name: ______________________ &nbsp; Date: ______________</p>
        <table class="ws-grid" role="grid" aria-label="Word search: a grid of fourteen rows of fourteen letters" aria-describedby="ws-howto"></table>
        <p id="ws-howto" class="ws-howto">Drag across the letters of a word to select it. With a keyboard, move with the arrow keys, press Enter on the first letter and Enter again on the last. Press a word in the list to see what it means.</p>
        <h3>Find these words <span class="ws-hover-hint">(hover over or tab to a word to see what it means)</span></h3>
        <ul class="ws-words"></ul>
        <p class="ws-code"></p>
      </section>
      <section class="ws-meaning" aria-live="polite" aria-label="What the word means" hidden></section>
      <ul class="ws-bank" hidden>
        ${bank}
      </ul>
    </div>
  </div>
</section>
</main>`;
}

/** One puzzle's page: the shared toolbar, a sheet the puzzle's script draws in, and notes for the teacher. @param {PuzzlePage} puzzle */
function renderPuzzlePage(puzzle) {
  return `<main class="game puzzle ${puzzle.id}">
<section class="hero st-hero">
  <div class="wrap">
    <div>
      <p class="eyebrow">Puzzle</p>
      <h1>${puzzle.title}</h1>
      <p class="lead">${puzzle.lead}</p>
    </div>
  </div>
</section>
<section class="st-body">
  <div class="wrap">
    ${gamesNav}
    <noscript><p class="note-box">This puzzle is made in your browser, so it needs JavaScript. It sends nothing anywhere.</p></noscript>
    <div class="pz-game" data-puzzle="${puzzle.id}" hidden>
      <form class="st-filters pz-options" onsubmit="return false">
        <label>Level <select name="level"><option value="easy">Easy</option><option value="medium">Medium</option><option value="hard">Hard</option></select></label>
      </form>
      <p class="cd-buttons">
        <button type="button" class="btn btn-gold pz-new">New puzzle</button>
        <button type="button" class="btn btn-navy pz-check">Check</button>
        <button type="button" class="btn btn-navy pz-hint">Hint</button>
        <button type="button" class="btn btn-navy pz-reveal">Show the answer</button>
        <button type="button" class="btn btn-navy pz-sound" aria-pressed="false">Sound on</button>
        ${puzzle.printable === false ? '' : '<button type="button" class="btn btn-navy pz-print">Print</button>'}
      </p>
      <p class="pz-status" role="status"></p>
      <section class="pz-sheet" aria-labelledby="pz-title">
        <h2 id="pz-title" class="pz-title">${puzzle.title}</h2>
        <p class="ws-name">Name: ______________________ &nbsp; Date: ______________</p>
        <p class="pz-howto">${puzzle.howTo}</p>
        <div class="pz-body"></div>
        <p class="pz-code"></p>
      </section>
    </div>
    <details class="st-teacher">
      <summary>For the teacher: levels, answers${puzzle.printable === false ? '' : ' and printing'}</summary>
      <div>
        ${puzzle.teacher}
        <h3>Levels, codes and printing</h3>
        <p>Every puzzle is made fresh from a number. The puzzle code under the puzzle (for example <strong>medium-48213</strong>) goes after the # in the page address to make the same puzzle again, so you can print a puzzle and keep its answer. &ldquo;Show the answer&rdquo; fills in everything. Print gives just the sheet. Nothing is saved or sent anywhere.</p>
      </div>
    </details>
  </div>
</section>
</main>`;
}

const gamePage = {};
write({
  ...gamePage,
  slug: 'games/index',
  canonicalPath: 'games/',
  extraModuleScripts: [],
  title: 'Maths Games and Puzzles for the Classroom | Maths Courses',
  description: 'Free maths games and puzzles for a class: a number game with a sixty-second clock and music, a word search, magic squares, number pyramids and more, to play on screen or print.',
}, renderGamesIndex());
write({
  ...gamePage,
  slug: 'games/target-number',
  title: 'Target Number Game: Make the Target | Maths Courses',
  description: 'A free maths number game: six numbers, a target and sixty seconds with music. Make the target, or get as close as you can.',
  extraModuleScripts: ['js/target-number.mjs'],
}, renderTargetNumber());
write({
  ...gamePage,
  slug: 'games/word-search',
  title: 'Maths Word Search to Print | Maths Courses',
  description: 'A free printable word search of maths words, a new puzzle each time, with an answer sheet for the teacher.',
  extraModuleScripts: ['js/word-search.mjs'],
}, renderWordSearch());
for (const puzzle of PUZZLES) {
  write({
    ...gamePage,
    slug: `games/${puzzle.id}`,
    title: puzzle.pageTitle,
    description: puzzle.description,
    extraModuleScripts: [`js/${puzzle.id}.mjs`],
    ...(puzzle.css ? { extraCss: ['css/starters.css', 'css/games.css', puzzle.css] } : {}),
  }, renderPuzzlePage(puzzle));
}
console.log(`built public/games/ (${GAMES.length} games, ${PUZZLES.length} puzzles)`);
