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
        ${(starter.portraits ?? []).map(renderPortrait).join('')}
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
      ${starter.push ? renderPush(starter.push) : ''}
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

/** A person in the story, beside it: their name, and the picture's source and licence. @param {import('../src/starters/load.mjs').StarterPortrait} portrait */
function renderPortrait(portrait) {
  return `<figure class="figure st-figure st-photo st-portrait">
          <img src="../images/starters/${portrait.src}" width="${portrait.width}" height="${portrait.height}" alt="${portrait.alt}" loading="lazy" decoding="async">
          <figcaption>${portrait.caption} <small>Picture: ${portrait.credit}.</small></figcaption>
        </figure>`;
}

/** The optional extra for anyone who finishes the task. @param {import('../src/starters/load.mjs').StarterPush} push */
function renderPush(push) {
  return `<section class="st-panel st-push" aria-labelledby="st-push-h">
        <h2 id="st-push-h">Push it!</h2>
        <p class="st-push-note"><span class="st-push-badge">Extra</span> Finished? Here is one more, with a twist. It is optional.</p>
        <p>${push.prompt}</p>
        <details class="st-answer">
          <summary>Show the answer</summary>
          <p>${push.answer}</p>
        </details>
      </section>`;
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
console.log(`built public/starters/ (${count} starters)`);
