#!/usr/bin/env node
// Builds the lesson starters (public/starters/) from src/starters/. scripts/build.mjs runs this at the end.
// One page per starter, /starters/<number>.html, and a front page, /starters/, that finds today's starter, a random one,
// a chosen number, or every starter on a theme or a maths topic. See docs/starters.md.

import { writeFileSync, mkdirSync } from 'node:fs';
import { fileURLToPath } from 'node:url';
import { dirname, join } from 'node:path';
import { NAV } from '../src/pages.config.mjs';
import { MATHS_TOPICS, THEMES, LEVELS, INTERACTIVES } from '../src/starters/taxonomy.mjs';
import { loadStarters } from '../src/starters/load.mjs';
import { loadShell, renderShell } from './page-shell.mjs';
import { buildWordBank, TOPIC_LABELS } from '../src/starters/word-bank.mjs';

const root = join(dirname(fileURLToPath(import.meta.url)), '..');
const shell = loadShell(root);
const starters = await loadStarters();
const count = starters.length;
/** Each starter's level as one letter, in number order (k: KS3, g: GCSE, a: A level), so the page script can keep to a class. */
const levelCodes = starters.map((starter) => ({ ks3: 'k', gcse: 'g', alevel: 'a' })[starter.level] ?? '').join('');
if (levelCodes.length !== count) throw new Error('build-starters: every starter needs a level of ks3, gcse or alevel');
const outDir = join(root, 'public/starters');
mkdirSync(outDir, { recursive: true });

/** Text for an HTML attribute or a <title>: no tags, and quotes escaped. @param {string} text */
const plain = (text) => text.replace(/<[^>]+>/g, '').replaceAll('"', '&quot;');

/** @param {import('../src/starters/load.mjs').NumberedStarter} starter */
const chips = (starter) => [
  `<span class="st-chip st-theme">${THEMES[starter.theme]}</span>`,
  ...starter.topics.map((topic) => `<span class="st-chip">${MATHS_TOPICS[topic]}</span>`),
  `<span class="st-chip st-level">${LEVELS[starter.level]}</span>`,
].join(' ');

/** Neighbours wrap round, so the last starter's "next" is number 1. @param {number} n */
const wrap = (n) => ((n - 1 + count) % count) + 1;

/** The controls on every starter page and the front page. @param {number | null} current */
function renderControls(current) {
  const prevNext = current === null ? '' : `
      <a class="btn btn-navy" href="${wrap(current - 1)}.html" rel="prev" data-st-key="ArrowLeft">&larr; Previous</a>
      <a class="btn btn-navy" href="${wrap(current + 1)}.html" rel="next" data-st-key="ArrowRight">Next &rarr;</a>
      <button type="button" class="btn btn-gold st-present" hidden aria-pressed="false">Present full screen</button>`;
  const home = current === null ? '' : `
      <a class="btn btn-navy st-home" href="index.html">All starters</a>`;
  return `<nav class="st-controls" aria-label="Find a starter">${home}${prevNext}
      <a class="btn btn-gold st-today" href="index.html#today">Today&rsquo;s starter</a>
      <button type="button" class="btn btn-gold st-random" hidden>Random starter</button>
      <label class="st-class" hidden>My class <select name="class"><option value="">Any class</option><option value="ks3">Key Stage 3</option><option value="gcse">GCSE</option></select></label>
      <form class="st-goto" action="index.html" method="get">
        <label for="st-number">Starter number</label>
        <input id="st-number" name="n" type="number" inputmode="numeric" min="1" max="${count}" required>
        <button type="submit" class="btn btn-navy">Go</button>
      </form>
    </nav>`;
}

/** @param {import('../src/starters/load.mjs').NumberedStarter} starter */
function renderStarterPage(starter) {
  const parts = (starter.task.parts ?? []).map((part) => `<li>${part}</li>`).join('');
  const notes = starter.notes ? `<h3>Notes</h3>\n        <p>${starter.notes}</p>` : '';
  return `<main class="starter" data-starter="${starter.number}" data-starter-count="${count}" data-levels="${levelCodes}">
<section class="hero st-hero">
  <div class="wrap">
    <div>
      <p class="eyebrow">Starter ${starter.number} of ${count}</p>
      <h1>${starter.title}</h1>
      <p class="lead st-hook">${starter.hook}</p>
      <p class="st-chips">${chips(starter)}</p>
    </div>
  </div>
</section>

<section class="st-body">
  <div class="wrap">
    ${renderControls(starter.number)}
    <article class="st-panels">
      <section class="st-panel st-story" aria-labelledby="st-story-h">
        <h2 id="st-story-h">The story</h2>
        ${starter.story.map((paragraph) => `<p>${paragraph}</p>`).join('\n        ')}
      </section>
      <section class="st-panel st-task" aria-labelledby="st-task-h">
        <h2 id="st-task-h">Have a go</h2>
        <p>${starter.task.prompt}</p>
        ${starter.figure ? renderFigure(starter) : ''}
        ${parts ? `<ul>${parts}</ul>` : ''}
        <details class="st-answer">
          <summary>Show the answer</summary>
          <p>${starter.task.answer}</p>
        </details>
      </section>
      ${starter.interactive ? renderInteractive(starter.interactive) : ''}
      <section class="st-panel st-discuss" aria-labelledby="st-discuss-h">
        <h2 id="st-discuss-h">Talk about it</h2>
        <p>${starter.discuss}</p>
      </section>
    </article>
    <details class="st-teacher">
      <summary>For the teacher: notes and sources</summary>
      <div>
        ${notes}
        <h3>Sources</h3>
        <ul>${starter.sources.map((source) => `<li>${source}</li>`).join('')}</ul>
      </div>
    </details>
  </div>
</section>
</main>`;
}

function renderIndex() {
  const options = (record) => Object.entries(record).map(([id, label]) => `<option value="${id}">${label}</option>`).join('');
  const cards = starters.map((starter) => `<li class="st-card" data-words="${searchWords(starter)}" data-theme="${starter.theme}" data-topics="${starter.topics.join(' ')}" data-level="${starter.level}">
        <a href="${starter.number}.html"><span class="st-num">${starter.number}</span> ${starter.title}</a>
        <p>${starter.hook}</p>
        <p class="st-chips">${chips(starter)}</p>
      </li>`).join('\n      ');
  return `<main class="starter-index" data-starter-count="${count}" data-levels="${levelCodes}">
<section class="hero st-hero">
  <div class="wrap">
    <div>
      <p class="eyebrow">For the start of a lesson</p>
      <h1>Maths lesson starters</h1>
      <p class="lead">A short story and a question to open a lesson: the people behind the maths, how maths changed history, and where it turns up in nature, art, medicine and sport. There is one for every day of the year, and some extra, each ready to put on the board. Choose your class and the buttons and the list keep to starters that suit it.</p>
    </div>
  </div>
</section>

<section class="st-body">
  <div class="wrap">
    <div class="st-today-box" id="today" hidden>
      <h2>Today&rsquo;s starter</h2>
      <p class="st-today-link"></p>
    </div>
    ${renderControls(null)}
    <section class="st-games-teaser" aria-labelledby="st-games-h">
      <h2 id="st-games-h">Games</h2>
      <p>Two games for a class: a number game with a thirty-second clock, and a word search of maths words to print. <a href="games/">See the games</a>.</p>
    </section>
    <h2 id="st-all">Every starter</h2>
    <form class="st-filters" aria-labelledby="st-all" role="search">
      <label class="st-search">Search <input type="search" name="q" autocomplete="off" spellcheck="false" placeholder="for example football, Nightingale, pi"></label>
      <label>Maths topic <select name="topic"><option value="">Any topic</option>${options(MATHS_TOPICS)}</select></label>
      <label>Theme <select name="theme"><option value="">Any theme</option>${options(THEMES)}</select></label>
    </form>
    <p class="st-shown" aria-live="polite">${count} starters</p>
    <ul class="st-cards">
      ${cards}
    </ul>
  </div>
</section>
</main>`;
}

/** A starter's diagram or photo, after the question. Its title and description say what is drawn, never the answer. */
function renderFigure(starter) {
  const figure = starter.figure;
  const caption = figure.caption ? `<figcaption>${figure.caption}</figcaption>` : '';
  switch (figure.kind) {
    case 'svg': {
      const id = `st-fig-${starter.number}`;
      return `<figure class="figure qfig st-figure">
          <svg class="st-diagram" viewBox="${figure.viewBox}" role="img" aria-labelledby="${id}-t ${id}-d" xmlns="http://www.w3.org/2000/svg"><title id="${id}-t">${figure.title}</title><desc id="${id}-d">${figure.desc}</desc>${figure.body}</svg>
          ${caption}
        </figure>`;
    }
    case 'photo':
      return `<figure class="figure qfig st-figure st-photo">
          <img src="../images/starters/${figure.src}" width="${figure.width}" height="${figure.height}" alt="${figure.alt}" loading="lazy" decoding="async">
          <figcaption>${figure.caption ? `${figure.caption} ` : ''}<small>Photo: ${figure.credit}.</small></figcaption>
        </figure>`;
    default:
      throw new Error(`build-starters: unknown figure kind on starter ${starter.number}`);
  }
}

/** The box a starter asks for with `interactive`. Hidden until its script runs, so it never shows without working. */
function renderInteractive(name) {
  switch (name) {
    case 'dice-waltz':
      return `<section class="st-panel dw-box" aria-labelledby="dw-h" data-dice-waltz hidden>
        <h2 id="dw-h">Roll and play</h2>
        <p>Roll two dice sixteen times. Each total picks one bar from the game's table, and the sixteen bars make a waltz. Press play to hear it (turn your sound on).</p>
        <p class="dw-buttons"><button type="button" class="btn dw-roll">Roll the dice</button> <button type="button" class="btn dw-play" aria-pressed="false" disabled>Play the waltz</button></p>
        <p class="dw-status" role="status"></p>
        <ol class="dw-bars"></ol>
        <p class="dw-credit"><small>Music: the game's bars and table as transcribed by Justine Leon A. Uro (the mdg2abc project), shared under the Creative Commons licence CC BY 4.0 (creativecommons.org/licenses/by/4.0), and changed into a form this page can play. Trills and slurs are left out.</small></p>
        <p class="dw-share" hidden><a class="dw-link" href="#">A link to this waltz</a>, to play it again or compare it with someone else's.</p>
      </section>`;
    default:
      throw new Error(`build-starters: no box for interactive "${name}"`);
  }
}

/**
 * The words the front page's search box looks in: the title, hook, story and topic and theme names, as plain lower-case
 * words with accents removed, each once. Kept in the card so the search needs no extra file and sends nothing.
 */
function searchWords(starter) {
  const text = [starter.title, starter.hook, ...starter.story, ...starter.topics.map((topic) => MATHS_TOPICS[topic]), THEMES[starter.theme]].join(' ');
  const plainText = text.replace(/<[^>]*>/g, ' ').replace(/&[#A-Za-z0-9]+;/g, (reference) => decodeForSearch(reference));
  const words = plainText.normalize('NFD').replace(/[\u0300-\u036f]/g, '').toLowerCase().match(/[a-z0-9]+/g) ?? [];
  return [...new Set(words)].join(' ');
}

/** Enough decoding for search: accented letters become their base letter, anything else becomes a space. */
function decodeForSearch(reference) {
  const named = /^&([a-zA-Z])(acute|grave|circ|uml|tilde|cedil|ring|slash|dblac);$/.exec(reference);
  if (named) return named[1];
  const numeric = /^&#(\d+);$/.exec(reference);
  return numeric ? String.fromCodePoint(Number(numeric[1])) : ' ';
}

/** The games under /starters/games/. Each is a page of its own; the Games page lists them. */
const GAMES = [
  { slug: 'target-number', title: 'Target Number game', summary: 'Six numbers, a target and thirty seconds on the clock, with music. Get as close to the target as you can using + &minus; &times; &divide;.' },
  { slug: 'word-search', title: 'Maths word search', summary: 'A fresh word search of maths words every time, ready to print, with an answer sheet for the teacher.' },
];

/** The "back to the starters" strip every game page starts with. */
const gamesNav = `<nav class="st-controls" aria-label="Games">
      <a class="btn btn-navy" href="../">All starters</a>
      <a class="btn btn-navy" href="./">All games</a>
    </nav>`;

function renderGamesIndex() {
  return `<main class="games-index">
<section class="hero st-hero">
  <div class="wrap">
    <div>
      <p class="eyebrow">Lesson starters</p>
      <h1>Maths games</h1>
      <p class="lead">Games to play as a class, on the board or on screens. Nothing is saved or sent anywhere: a game is just a page in your browser.</p>
    </div>
  </div>
</section>
<section class="st-body">
  <div class="wrap">
    <nav class="st-controls" aria-label="Back to the starters"><a class="btn btn-navy" href="../">All starters</a></nav>
    <ul class="st-cards">
      ${GAMES.map((game) => `<li class="st-card"><a href="${game.slug}.html">${game.title}</a><p>${game.summary}</p></li>`).join('\n      ')}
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
      <p class="lead">You get six numbers and a target. Make the target, or get as near as you can, in thirty seconds, with a clock and music.</p>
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
      <p class="cd-buttons">
        <button type="button" class="btn btn-gold cd-start">Start</button>
        <button type="button" class="btn btn-navy cd-sound" aria-pressed="false">Sound on</button>
      </p>
      <p class="cd-music-note" hidden>This browser cannot play the music, but the clock still works.</p>
      <p class="cd-announce visually-hidden" role="status"></p>
      <div class="cd-board" hidden>
        <div class="cd-top">
          <div class="cd-target-box"><p class="cd-label">Target</p><p class="cd-target">000</p></div>
          <div class="cd-clock"><p class="cd-label">Seconds left</p><p class="cd-seconds">30</p><div class="cd-bar" aria-hidden="true"><div class="cd-fill"></div></div></div>
        </div>
        <ul class="cd-tiles" aria-label="Your six numbers"></ul>
        <p class="cd-help">Click the numbers and signs, or type them. Each number can be used once, and every step must make a whole number above zero.</p>
        <label class="cd-label" for="cd-working">Your working</label>
        <input id="cd-working" class="cd-working" type="text" inputmode="text" autocomplete="off" autocapitalize="off" spellcheck="false" placeholder="for example (100 + 6) &times; 4 &minus; 7">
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
        <p>Choose how many large numbers, then press Start. Six numbers are dealt (large ones from 25, 50, 75 and 100, the rest from two each of 1 to 10) with a target from 101 to 999, and the thirty seconds begin. Only + &minus; &times; &divide; and brackets are allowed. Each number may be used once, and every step must give a whole number above zero, so there are no fractions and no negatives on the way.</p>
        <h3>Scoring</h3>
        <p>10 points for the target, 7 for an answer within 5 of it, 5 for within 10, and none for anything further away. When the time is up, the page scores whatever is in the working box. &ldquo;Show a best answer&rdquo; searches every way to combine the numbers and shows the nearest. A target is sometimes impossible.</p>
        <h3>On the board</h3>
        <p>The numbers and clock are large. Leave the working box empty and have the class work on paper, then press Show a best answer.</p>
        <h3>The music</h3>
        <p>A thirty-second tune made for this site, played by your browser, with a ticking clock and a bell at the end. Sound can be switched off with the Sound button. Browsers only allow sound after a click, so it begins when you press Start.</p>
      </div>
    </details>
  </div>
</section>
</main>`;
}

function renderWordSearch() {
  const topicOptions = [`<option value="mixed">Mixed</option>`, ...Object.entries(TOPIC_LABELS).map(([id, label]) => `<option value="${id}">${label}</option>`)].join('');
  // Every word the puzzle can hide and its meaning, from the glossary, for the page script to read. Hidden: it is data.
  const bank = buildWordBank().map((entry) => `<li data-word="${entry.word}" data-term="${entry.term}" data-topic="${entry.topic}" data-href="../../courses/gcse/glossary.html#${entry.id}"><span>${entry.definition}</span></li>`).join('\n        ');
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
        <label>Level <select name="level"><option value="easier">Easier: forwards</option><option value="harder">Harder: backwards too</option></select></label>
        <label class="ws-answers"><input type="checkbox" name="answers"> Show the answers</label>
      </form>
      <p class="cd-buttons">
        <button type="button" class="btn btn-gold ws-new">Make a new puzzle</button>
        <button type="button" class="btn btn-navy ws-print">Print this puzzle</button>
      </p>
      <p class="ws-status" role="status"></p>
      <section class="ws-sheet" aria-labelledby="ws-title">
        <h2 id="ws-title" class="ws-puzzle-title">Maths word search</h2>
        <p class="ws-name">Name: ______________________ &nbsp; Date: ______________</p>
        <table class="ws-grid" role="grid" aria-label="Word search: a grid of fourteen rows of fourteen letters" aria-describedby="ws-howto"></table>
        <p id="ws-howto" class="ws-howto">Drag across the letters of a word to select it. With a keyboard, move with the arrow keys, press Enter on the first letter and Enter again on the last. Press a word in the list to see what it means.</p>
        <h3>Find these words</h3>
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

const common = {
  base: '../',
  active: null,
  extraCss: ['css/starters.css'],
  extraModuleScripts: ['js/starters.mjs'],
};

/** @param {object} page @param {string} content */
function write(page, content) {
  const merged = { ...common, ...page };
  writeFileSync(join(root, 'public', `${merged.slug}.html`), renderShell({ shell, nav: NAV, merged, content, isBook: false }));
}

write({
  slug: 'starters/index',
  canonicalPath: 'starters/',
  title: 'Maths Lesson Starters: One for Every Day | Maths Courses',
  description: 'Free maths lesson starters: a short story and a question about mathematicians, history, nature, art and science, for every day of the year.',
}, renderIndex());

for (const starter of starters) {
  write({
    slug: `starters/${starter.number}`,
    title: `${plain(starter.title)}: Maths Starter ${starter.number} | Maths Courses`,
    description: plain(`${starter.hook} A maths lesson starter: ${starter.title}.`),
    ...(starter.interactive ? {
      extraCss: [...common.extraCss, INTERACTIVES[starter.interactive].css],
      extraModuleScripts: [...common.extraModuleScripts, INTERACTIVES[starter.interactive].script],
    } : {}),
  }, renderStarterPage(starter));
}
mkdirSync(join(outDir, 'games'), { recursive: true });
const gamePage = { base: '../../', extraCss: ['css/starters.css', 'css/games.css'] };
write({
  ...gamePage,
  slug: 'starters/games/index',
  canonicalPath: 'starters/games/',
  extraModuleScripts: [],
  title: 'Maths Games for the Classroom | Maths Courses',
  description: 'Free maths games for a class: a number game with a thirty-second clock and music, and a printable word search of maths words.',
}, renderGamesIndex());
write({
  ...gamePage,
  slug: 'starters/games/target-number',
  title: 'Target Number Game: Make the Target | Maths Courses',
  description: 'A free maths number game: six numbers, a target and thirty seconds with music. Make the target, or get as close as you can.',
  extraModuleScripts: ['js/target-number.mjs'],
}, renderTargetNumber());
write({
  ...gamePage,
  slug: 'starters/games/word-search',
  title: 'Maths Word Search to Print | Maths Courses',
  description: 'A free printable word search of maths words, a new puzzle each time, with an answer sheet for the teacher.',
  extraModuleScripts: ['js/word-search.mjs'],
}, renderWordSearch());
console.log(`built public/starters/ (${count} starters, ${GAMES.length} games)`);
