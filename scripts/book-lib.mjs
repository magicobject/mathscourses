// Pure helpers for building the GCSE course (public/courses/gcse/). No file I/O
// here so test-unit/book-lib.test.mjs can exercise every function directly.

import { INTERNATIONAL_ONLY_LABEL } from './international-only.mjs';
import { expandMath, mathToLinear, toLinear } from './book-math.mjs';
import { ANSWER_MODES } from '../public/js/book-answer.mjs';
import { checkComplexKey } from '../public/js/book-answer-complex.mjs';
import { checkMatrixKey, MAX_SIDE as MAX_MATRIX_SIDE } from '../public/js/book-answer-matrix.mjs';
import { checkModArgKey, readModArgSettings } from '../public/js/book-answer-modarg.mjs';

export { ANSWER_MODES };

export const STRAND_CLASS = { n: 'number', a: 'algebra', r: 'ratio', g: 'geometry', p: 'probability', s: 'statistics' };
// A book with its own strands (the A-level course) uses the strand id as the class name directly.
export const strandClass = (strand) => STRAND_CLASS[strand] ?? strand;

export function escapeAttr(text) {
  return String(text).replaceAll('&', '&amp;').replaceAll('"', '&quot;').replaceAll('<', '&lt;');
}

// Entities in a glossary definition (&sup2;, &radic; ...) must reach the page
// intact, so for the pop-up attribute only quotes and tags are escaped.
function escapeDefAttr(text) {
  return String(text).replaceAll('"', '&quot;').replaceAll('<', '&lt;');
}

// ---------- topic graph ----------

/**
 * Validate the topic list and derive `layer` (depth in the pyramid) and `unlocks`.
 *
 * A need written "book:id" (for example "al:quadratics" or "gcse:averages") is a prerequisite in another book. `resolveExternal(book, id)`
 * checks it: it returns { title, bookLabel, href? } or undefined for an unknown id (which throws). It is kept in
 * `externalNeeds` and takes no part in layers, unlocks or cycle checks, which only follow this course's own topics.
 * Without a resolver a prefixed need throws, so a book that has no such links behaves exactly as before.
 */
export function buildGraph(topics, { hasPage = null, resolveExternal = null } = {}) {
  const byId = new Map();
  for (const t of topics) {
    if (byId.has(t.id)) throw new Error(`topics: duplicate id "${t.id}"`);
    const externalNeeds = t.needs.filter((need) => need.includes(':')).map((need) => {
      if (!resolveExternal) throw new Error(`topics: "${t.id}" needs "${need}" in another book, but this course has no cross-book prerequisites`);
      const parts = /^([a-z]+):([a-z0-9-]+)$/.exec(need);
      if (!parts) throw new Error(`topics: "${t.id}" has a malformed cross-book need "${need}" (it must look like "<book>:<topic-id>", for example "al:quadratics")`);
      const knownBooks = resolveExternal.prefixes;
      if (knownBooks && !knownBooks.includes(parts[1])) throw new Error(`topics: "${t.id}" needs "${need}" in an unknown book "${parts[1]}" (known: ${knownBooks.join(', ')})`);
      const found = resolveExternal(parts[1], parts[2]);
      if (!found) throw new Error(`topics: "${t.id}" needs unknown topic "${need}"`);
      return { ref: need, ...found };
    });
    byId.set(t.id, { ...t, needs: t.needs.filter((need) => !need.includes(':')), externalNeeds, unlocks: [], layer: -1 });
  }
  for (const t of byId.values()) {
    for (const need of t.needs) {
      if (!byId.has(need)) throw new Error(`topics: "${t.id}" needs unknown topic "${need}"`);
      if (need === t.id) throw new Error(`topics: "${t.id}" needs itself`);
      byId.get(need).unlocks.push(t.id);
    }
    if (hasPage && t.status === 'live' && !hasPage(t.id)) {
      throw new Error(`topics: "${t.id}" is live but has no page`);
    }
    if (hasPage && t.status === 'planned' && !t.draft && hasPage(t.id)) {
      throw new Error(`topics: "${t.id}" has a page but is marked planned`);
    }
  }
  const state = new Map(); // id -> 'visiting' | 'done'
  const layerOf = (id, trail = []) => {
    const t = byId.get(id);
    if (state.get(id) === 'done') return t.layer;
    if (state.get(id) === 'visiting') throw new Error(`topics: cycle ${[...trail, id].join(' -> ')}`);
    state.set(id, 'visiting');
    t.layer = t.needs.length === 0 ? 0 : 1 + Math.max(...t.needs.map((n) => layerOf(n, [...trail, id])));
    state.set(id, 'done');
    return t.layer;
  };
  for (const id of byId.keys()) layerOf(id);
  return byId;
}

/**
 * Replace {roadmap} with a linked list of the page's numbered lesson sections ("<h2 id=...>3. Name</h2>"), in page
 * order. A section may have one optional line under its heading, <p class="aim">...</p>, which the roadmap repeats.
 * The name comes first: write an aim only where the name alone can't say what the section is for. Run after addHeadingIds.
 * `aimsByLesson` ({ 1: 'one line' }) supplies an aim for a lesson that has no <p class="aim"> of its own (page facts).
 * `title` is the box's heading: "The plan for this page", or "Your mission plan" on KS2 (owner, 14 Dec 2026).
 */
export function renderRoadmap(html, slug, aimsByLesson = {}, { title = 'The plan for this page' } = {}) {
  if (!html.includes('{roadmap}')) return html;
  const sections = [...html.matchAll(/<h2 id="([^"]+)">\s*(\d+)\.\s*([\s\S]*?)<\/h2>(\s*<p class="aim">([\s\S]*?)<\/p>)?/g)]
    .map((m) => ({ id: m[1], name: m[3].trim(), aim: m[5]?.trim() ?? aimsByLesson[Number(m[2])] }));
  if (sections.length < 2) throw new Error(`${slug}: {roadmap} needs at least two numbered sections ("<h2>1. Name</h2>")`);
  const items = sections.map((s) => `<li><a href="#${s.id}">${s.name}</a>${s.aim ? `<span class="roadmap-aim">${s.aim}</span>` : ''}</li>`);
  // The practice and review sections (Flip it, Spot the mistake, Exam style ...) on one line under the plan, so nothing the
  // old "On this page" box listed is lost. Not the warm-up or the many check sets ("Check your knowledge", KS3's "Check: ...").
  const firstLesson = html.indexOf(`<h2 id="${sections[0].id}"`);
  const extras = [...html.slice(firstLesson).matchAll(/<h2 id="([^"]+)">([\s\S]*?)<\/h2>/g)]
    .filter((m) => !/^\s*\d+\./.test(m[2]) && !/^\s*(Check your knowledge|Check:|Warm-up)/.test(m[2]))
    .map((m) => `<a href="#${m[1]}">${m[2].replace(/<[^>]+>/g, '').trim()}</a>`);
  const alsoLine = extras.length ? `<p class="roadmap-also"><b>Also on this page:</b> ${extras.join(' &middot; ')}</p>` : '';
  const nav = `<nav class="roadmap" aria-labelledby="roadmap-title"><h2 id="roadmap-title">${title}</h2><ol>${items.join('')}</ol>${alsoLine}</nav>`;
  return html.replace('{roadmap}', () => nav);
}

// Give every <h2> and <h3> without an id a stable one ("s-measuring-turns") so "On this page" links work with no script.
export function addHeadingIds(html) {
  const used = new Set([...html.matchAll(/\sid="([^"]+)"/g)].map((m) => m[1]));
  return html.replace(/<h([23])>([\s\S]*?)<\/h\1>/g, (whole, level, inner) => {
    const text = inner.replace(/<[^>]+>/g, ' ').replace(/\{[^}]*\}/g, ' ').replace(/&[a-z#0-9]+;/gi, ' ');
    let id = `s-${text.toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, '').slice(0, 40)}`;
    if (id === 's-') id = 's-part';
    while (used.has(id)) id += '-x';
    used.add(id);
    return `<h${level} id="${id}">${inner}</h${level}>`;
  });
}

// ---------- shorthand expansion ----------

/** Turn "3/4" into a stacked fraction. Splits at the first "/" that is not part of a closing tag. */
export function renderFraction(body) {
  let split = -1;
  for (let i = 0; i < body.length; i += 1) {
    if (body[i] === '/' && body[i - 1] !== '<') { split = i; break; }
  }
  if (split < 1) throw new Error(`bad fraction shorthand: {frac:${body}}`);
  const top = body.slice(0, split).trim();
  const bottom = body.slice(split + 1).trim();
  return `<span class="frac"><span class="fn">${top}</span><span class="sr"> over </span><span class="fd">${bottom}</span></span>`;
}

/**
 * Expand {frac:..} and {term:id|text} in `html`. Terms are looked up in
 * `glossaryById`; an unknown term throws, so a typo can never ship. When
 * `usage` is given, each term records which page used it.
 */
export function expandInline(html, { glossaryById, usage, page }) {
  return expandMath(html)
    .replace(/\{frac:([^}]+)\}/g, (_, body) => renderFraction(body))
    .replace(/\{term:([a-z0-9-]+)(?:\|([^}]*))?\}/g, (_, id, label) => {
      const entry = glossaryById.get(id);
      if (!entry) throw new Error(`unknown glossary term "${id}" used in ${page}`);
      if (usage && page) {
        if (!usage.has(id)) usage.set(id, new Set());
        usage.get(id).add(page);
      }
      const text = label ?? entry.term;
      return `<a class="term" href="glossary.html#${id}" data-term="${id}" data-def="${escapeDefAttr(mathToLinear(entry.def))}">${text}</a>`;
    });
}

// The answer modes (ANSWER_MODES, defined with the code that marks them in public/js/book-answer.mjs) and question types
// the book's scripts understand. They are CLOSED sets: the readers in public/js throw on an unknown mode (parseAnswerMode)
// and the type readers treat anything else as the ordinary type, so a misspelt `data-mode="exat"` or `data-type` must never
// reach them. checkClosedAttributes() fails the build instead. Add a value only when the readers support it.
export const QUESTION_TYPES = Object.freeze(['mc', 'show']);
// A manipulative (an element with `data-manip`, such as the KS3 algebra tiles) owns its own `data-mode`: a closed set too.
export const MANIP_MODES = Object.freeze(['count']);

// A start tag, where a ">" inside a quoted attribute value does not end it (data-answers="x>3").
const START_TAG = /<[a-zA-Z](?:[^>"']|"[^"]*"|'[^']*')*>/g;
const attributeValue = (tag, name) => {
  const found = new RegExp(`\\s${name}\\s*=\\s*(?:"([^"]*)"|'([^']*)'|([^\\s"'>]+))`).exec(tag);
  return found ? (found[1] ?? found[2] ?? found[3]) : undefined;
};

/**
 * A data-mode="matrix" question names the size of its answer grid (data-rows, data-cols: whole numbers from 1 to 4) and every
 * data-answers key (split on ";") must be a matrix of exactly that size, read with the runtime parser.
 * A fixed grid shows the size of the result, so a question that asks "what order is AB?" must not be a matrix question.
 */
function checkMatrixQuestion(tag, where) {
  const side = (name) => (/^[1-4]$/.test(attributeValue(tag, name) ?? '') ? Number(attributeValue(tag, name)) : null);
  const rows = side('data-rows');
  const cols = side('data-cols');
  if (rows === null || cols === null) throw new Error(`${where}: a matrix question needs data-rows and data-cols, each a whole number from 1 to ${MAX_MATRIX_SIDE}`);
  const keys = (attributeValue(tag, 'data-answers') ?? '').split(';').map((key) => key.trim()).filter(Boolean);
  if (keys.length === 0) throw new Error(`${where}: a matrix question needs a matrix answer key in data-answers`);
  for (const key of keys) {
    let read;
    try { read = checkMatrixKey(key); } catch (error) { throw new Error(`${where}: ${error.message}`); }
    if (read.length !== rows || read[0].length !== cols) {
      throw new Error(`${where}: matrix answer key "${key}" has ${read.length} rows and ${read[0].length} columns, but data-rows="${rows}" data-cols="${cols}"`);
    }
  }
}

/**
 * A data-mode="modarg" question may name its unit (data-angle-unit), its range (data-angle-range) and what it asks for (data-asks),
 * each from a closed set, and every data-answers key (split on ";") must be readable, in that unit, in the standard form and inside that range.
 */
function checkModArgQuestion(tag, where) {
  let settings;
  try {
    settings = readModArgSettings({ angleUnit: attributeValue(tag, 'data-angle-unit'), angleRange: attributeValue(tag, 'data-angle-range'), asks: attributeValue(tag, 'data-asks') });
  } catch (error) { throw new Error(`${where}: ${error.message}`); }
  const keys = (attributeValue(tag, 'data-answers') ?? '').split(';').map((key) => key.trim()).filter(Boolean);
  if (keys.length === 0) throw new Error(`${where}: a modulus-argument question needs a modulus-argument answer key in data-answers`);
  for (const key of keys) {
    try { checkModArgKey(key, settings); } catch (error) { throw new Error(`${where}: ${error.message}`); }
  }
}

/**
 * Throw if `html` has a `data-mode` or `data-type` outside the closed sets (written with double, single or no quotes).
 * A `data-mode` on a manipulative is checked against MANIP_MODES instead of the answer modes.
 * @param {string} html page source
 * @param {string} where the page, for the message
 */
export function checkClosedAttributes(html, where) {
  for (const [tag] of html.matchAll(START_TAG)) {
    const mode = attributeValue(tag, 'data-mode');
    if (mode !== undefined) {
      const allowed = attributeValue(tag, 'data-manip') !== undefined ? MANIP_MODES : ANSWER_MODES;
      if (!allowed.includes(mode)) throw new Error(`${where}: data-mode="${mode}" is not one of ${allowed.join(', ')}`);
      // A faded blank, its box and a diagnostic item are marked without the question's unit, range and ask, so modarg cannot work there.
      const classes = (attributeValue(tag, 'class') ?? '').split(/\s+/);
      if (mode === 'modarg' && ['blank', 'faded', 'dq'].some((name) => classes.includes(name))) {
        throw new Error(`${where}: data-mode="modarg" is only for a question (.q): not on a blank, a faded example or a diagnostic item`);
      }
      // A complex key is read here with the runtime parser, so a key a student could never match fails the build, not the page.
      if (mode === 'complex' && attributeValue(tag, 'data-manip') === undefined) {
        for (const key of (attributeValue(tag, 'data-answers') ?? '').split(';').map((k) => k.trim()).filter(Boolean)) {
          try { checkComplexKey(key); } catch (error) { throw new Error(`${where}: ${error.message}`); }
        }
      }
      if (mode === 'matrix' && attributeValue(tag, 'data-manip') === undefined) checkMatrixQuestion(tag, where);
      if (mode === 'modarg' && attributeValue(tag, 'data-manip') === undefined) checkModArgQuestion(tag, where);
    }
    const type = attributeValue(tag, 'data-type');
    if (type !== undefined && !QUESTION_TYPES.includes(type)) {
      throw new Error(`${where}: data-type="${type}" is not one of ${QUESTION_TYPES.join(', ')}`);
    }
  }
}

/** Give every <div class="q" ...> a stable data-qid ("fractions-1", "fractions-2" ...). */
export function addQuestionIds(html, slug) {
  let n = 0;
  return html.replace(/<div class="q"/g, () => {
    n += 1;
    return `<div class="q" data-qid="${slug}-${n}"`;
  });
}

export function countQuestions(html) {
  return (html.match(/<div class="q"/g) ?? []).length;
}

// ---------- generated blocks ----------

const link = (t, graph) => {
  const topic = graph.get(t);
  return topic.status === 'live'
    ? `<a href="${topic.href ?? `${topic.id}.html`}">${topic.title}</a>`
    : `${topic.title} <span class="soon">coming soon</span>`;
};

function chip(topic) {
  return `<span class="chip chip-${strandClass(topic.strand)}">${topic.strandName}</span>`;
}

/**
 * Wording for the boxes at the top of a page. 'young' is for Years 3 and 4 (ages 7 to 9): short sentences, no pyramid,
 * no "secure" (decision, 1 Dec 2026, after the KS2 tester review). Every other book and year uses 'standard'.
 * @typedef {'standard' | 'young'} Wording
 */

/** A prerequisite in another book: linked when its page is live there, named when it is not, always with that book's name. */
function renderExternalNeed(external) {
  const name = external.href ? `<a href="${external.href}">${external.title}</a>` : `${external.title} <span class="soon">coming soon</span>`;
  return `<li class="${external.href ? 'live' : 'planned'}">${name} <span class="chip chip-other-book">${external.bookLabel}</span></li>`;
}

/** @param {Wording} [wording] */
export function renderPrereqs(id, graph, wording = 'standard') {
  const t = graph.get(id);
  const isYoung = wording === 'young';
  const hasNoPrerequisites = t.needs.length === 0 && (t.externalNeeds ?? []).length === 0;
  if (hasNoPrerequisites && isYoung) {
    return `<aside class="bys" aria-labelledby="bys-title">
    <h2 id="bys-title">Before you start</h2>
    <p>This is one of the very first missions, so you can start straight away.</p>
  </aside>`;
  }
  if (hasNoPrerequisites) {
    return `<aside class="bys" aria-labelledby="bys-title">
    <h2 id="bys-title">Before you start: step 1</h2>
    <p>Maths is built up step by step, each topic standing on the ones before it. This topic is in step 1, a foundation, so there is nothing before it to check first. Everything else in the course stands on it.</p>
  </aside>`;
  }
  const items = [
    ...t.needs.map((n) => {
      const need = graph.get(n);
      return `<li class="${need.status}">${link(n, graph)} ${chip(need)}</li>`;
    }),
    ...(t.externalNeeds ?? []).map(renderExternalNeed),
  ].join('\n      ');
  if (isYoung) {
    return `<aside class="bys" aria-labelledby="bys-title">
    <h2 id="bys-title">Before you start</h2>
    <p>This mission uses what you learned in:</p>
    <ul class="needs">
      ${items}
    </ul>
    <p>The warm-up questions below help you remember. If they feel tricky, have another go at those missions first.</p>
  </aside>`;
  }
  return `<aside class="bys" aria-labelledby="bys-title">
    <h2 id="bys-title">Before you start: what this stands on</h2>
    <p>Maths is built up step by step, each topic standing on the ones before it. This topic needs:</p>
    <ul class="needs">
      ${items}
    </ul>
    <p>The "Last time" questions below are a quick check of that base. If they feel shaky, build the base first.</p>
  </aside>`;
}

/** The build refuses a `learnEarly` flag that is not the boolean `true` (leave the flag off instead of writing false). */
export function checkLearnEarlyFlags(graph) {
  for (const topic of graph.values()) {
    if ('learnEarly' in topic && topic.learnEarly !== true) throw new Error(`topics: "${topic.id}" has learnEarly ${JSON.stringify(topic.learnEarly)}; it must be true, or left out`);
  }
}

/** The "learn this early" note shown near the top of a flagged A-level topic. It reuses the `.key` callout, so it adds no new colour pairing. */
export function renderLearnEarly() {
  return '<div class="key learn-early"><p><b>Further Maths students: learn this early.</b> AS Further Maths uses this in Year 1, so study it before the rest of Year 2.</p></div>';
}

/** @param {Wording} [wording] */
export function renderUnlocks(id, graph, wording = 'standard') {
  const t = graph.get(id);
  if (t.unlocks.length === 0) return '';
  // An International GCSE topic is named on a line of its own, which the printed English GCSE books leave out (data-print="").
  const internationalLinks = t.unlocks.filter((u) => graph.get(u).internationalOnly).map((u) => link(u, graph));
  const internationalLine = internationalLinks.length ? `<p data-print="">${INTERNATIONAL_ONLY_LABEL}: ${internationalLinks.join(', ')}</p>` : '';
  const courseUnlocks = t.unlocks.filter((u) => !graph.get(u).internationalOnly);
  if (courseUnlocks.length === 0) {
    return `<aside class="bys unlocks" aria-labelledby="unlocks-title" data-print="">
    <h2 id="unlocks-title">What this unlocks</h2>
    ${internationalLine}
  </aside>`;
  }
  const items = courseUnlocks.map((u) => {
    const up = graph.get(u);
    return `<li class="${up.status}">${link(u, graph)} ${chip(up)}</li>`;
  }).join('\n      ');
  return `<aside class="bys unlocks" aria-labelledby="unlocks-title">
    <h2 id="unlocks-title">What this unlocks</h2>
    <p>${wording === 'young' ? 'When you are good at this, you can try:' : 'Get this secure and these topics open up:'}</p>
    <ul class="needs">
      ${items}
    </ul>${internationalLine ? `\n    ${internationalLine}` : ''}
  </aside>`;
}

/** One topic's box on the map. `isOnTheSteps` gives it the list of foundations that book.mjs needs to mark it "Ready for you". */
function renderPyramidNode(t, graph, { isOnTheSteps }) {
  const builtOn = [...t.needs.map((n) => graph.get(n).title), ...(t.externalNeeds ?? []).map((e) => `${e.bookLabel} ${e.title}`)];
  const needs = builtOn.length
    ? `<span class="needs-line">builds on ${builtOn.join(', ')}</span>`
    : '<span class="needs-line">the very base</span>';
  const inner = `<span class="node-title">${t.title}${t.tier === 'H' && !t.internationalOnly ? ' <span class="tier-tag">Higher</span>' : ''}${t.year === 2 ? ' <span class="tier-tag">Year 2</span>' : ''}</span>${needs}`;
  const body = t.status === 'live'
    ? `<a href="${t.id}.html" data-topic-id="${t.id}">${inner}</a>`
    : `<span class="planned-node">${inner}<span class="soon">coming soon</span></span>`;
  const progress = t.status === 'live'
    ? `<span class="node-progress" data-progress-for="${t.id}" data-total="{qcount:${t.id}}"></span>`
    : '';
  // The topics this one builds on in the same book, for the "Ready for you" mark drawn by book.mjs.
  const needsAttr = isOnTheSteps && t.status === 'live' ? ` data-needs="${t.needs.join(' ')}"` : '';
  return `<li class="pyr-node strand-${strandClass(t.strand)} ${t.status}"${needsAttr}>${body}${progress}</li>`;
}

/** The International GCSE topics, under the map: no step number and no "Ready for you", because a student in England can skip them. */
function renderInternationalTopics(graph) {
  const topics = [...graph.values()].filter((t) => t.internationalOnly);
  if (topics.length === 0) return '';
  return `
    <h3 class="layer-label international-label">${INTERNATIONAL_ONLY_LABEL}</h3>
    <p class="international-note">English GCSE Maths does not include this, so skip it if you are taking GCSE Maths in England.</p>
    <ul class="pyr-row">
        ${topics.map((t) => renderPyramidNode(t, graph, { isOnTheSteps: false })).join('\n        ')}
    </ul>`;
}

export function renderPyramid(graph) {
  const layers = new Map();
  for (const t of graph.values()) {
    if (t.internationalOnly) continue;
    if (!layers.has(t.layer)) layers.set(t.layer, []);
    layers.get(t.layer).push(t);
  }
  const top = Math.max(...layers.keys());
  const rows = [];
  // The foundations come first: a page is read from the top, so the first box a student meets is where to start.
  for (let layer = 0; layer <= top; layer += 1) {
    const nodes = (layers.get(layer) ?? []).map((t) => renderPyramidNode(t, graph, { isOnTheSteps: true })).join('\n        ');
    const label = layer === 0 ? 'Step 1: start here' : `Step ${layer + 1}`;
    rows.push(`      <li class="pyr-layer"><h3 class="layer-label">${label}</h3>
        <ul class="pyr-row">
        ${nodes}
        </ul>
      </li>`);
  }
  return `<ol class="pyramid" aria-label="Topic map, foundations first">
${rows.join('\n')}
    </ol>${renderInternationalTopics(graph)}`;
}

const defaultLevelChip = (g) => (g.internationalOnly ? `<span class="tier-tag">${INTERNATIONAL_ONLY_LABEL}</span>` : g.level === 'H' ? '<span class="chip chip-higher">Higher</span>' : '');

export function renderGlossaryPage(glossary, usage, graph, strands, figures = {}, patterns = [], { levelChip = defaultLevelChip } = {}) {
  const sorted = [...glossary].sort((a, b) => a.term.localeCompare(b.term, 'en', { sensitivity: 'base' }));
  const byId = new Map(glossary.map((g) => [g.id, g]));
  const letters = [...new Set(sorted.map((g) => g.term[0].toUpperCase()))];
  const jump = letters.map((l) => `<a href="#letter-${l}">${l}</a>`).join(' ');

  const entryHtml = (g) => {
    const used = usage.get(g.id) ? [...usage.get(g.id)].sort() : [];
    const usedHtml = used.length
      ? `<p class="g-used"><b>Taught in:</b> ${used.map((s) => `<a href="${s}.html">${graph.get(s)?.title ?? s}</a>${graph.get(s)?.internationalOnly ? ` (${INTERNATIONAL_ONLY_LABEL})` : ''}`).join(', ')}</p>`
      : '';
    const see = (g.see ?? []).filter((s) => byId.has(s))
      .map((s) => `<a href="#${s}">${byId.get(s).term}</a>`).join(', ');
    // Technical words used inside an entry link to their own entries (first use only, never to itself).
    const already = new Set([g.id]);
    const link = (t) => (t ? linkTermsInText(t, patterns, already) : t);
    const parts = [
      `<p class="g-def">${link(g.def)}</p>`,
      figures[g.id] ? `<div class="g-fig">${figures[g.id]}</div>` : '',
      g.example ? (Array.isArray(g.example) ? `<p class="g-example"><b>Examples:</b>${g.example.map((line) => `<span class="g-line">${link(line)}</span>`).join('')}</p>` : `<p class="g-example"><b>Example:</b> ${link(g.example)}</p>`) : '',
      g.watch ? `<p class="g-watch"><b>Watch out:</b> ${link(g.watch)}</p>` : '',
      g.flip ? `<p class="g-flip"><b>Flip it:</b> ${link(g.flip)}</p>` : '',
      see ? `<p class="g-see"><b>See also:</b> ${see}</p>` : '',
      usedHtml,
    ].filter(Boolean).join('\n          ');
    const level = levelChip(g);
    return `<article class="g-entry strand-${strandClass(g.strand)}" id="${g.id}" data-strand="${strandClass(g.strand)}">
          <h3>${g.term} <span class="chip chip-${strandClass(g.strand)}">${strands[g.strand].short}</span> ${level}</h3>
          ${parts}
        </article>`;
  };

  const groups = letters.map((l) => {
    const entries = sorted.filter((g) => g.term[0].toUpperCase() === l).map(entryHtml).join('\n        ');
    return `<section class="g-letter" id="letter-${l}" aria-labelledby="letter-${l}-h">
        <h2 id="letter-${l}-h" class="g-letter-h">${l}</h2>
        ${entries}
      </section>`;
  }).join('\n      ');

  return { jump, groups, count: glossary.length };
}

/** The "Words you need" strip at the top of a topic: the glossary terms it uses, with their plain definitions. */
/** @param {Wording} [wording] */
export function renderWords(id, graph, glossaryById, wording = 'standard') {
  const t = graph.get(id);
  const words = t.words ?? [];
  if (words.length === 0) return '';
  const items = words.map((w) => {
    const g = glossaryById.get(w);
    if (!g) throw new Error(`topics: "${id}" lists unknown word "${w}"`);
    return `<dt>{term:${w}}</dt><dd>${g.def}</dd>`;
  }).join('\n      ');
  return `<aside class="words-strip" aria-labelledby="words-title">
    <h2 id="words-title">Words you need</h2>
    <p class="muted">${wording === 'young' ? 'Tap a teal word to see what it means.' : 'Tap a teal word anywhere on the page to see this again.'}</p>
    <dl>
      ${items}
    </dl>
  </aside>`;
}

/** Topic checkboxes for the mixed-practice page. */
export function renderPracticeTopics(graph) {
  const live = [...graph.values()].filter((t) => t.status === 'live').sort((a, b) => a.layer - b.layer || a.title.localeCompare(b.title));
  const items = live.map((t) => `<li><label><input type="checkbox" name="practice-topic" value="${t.id}"${t.layer <= 3 && !t.internationalOnly ? ' checked' : ''}> ${t.title}${t.internationalOnly ? ` (${INTERNATIONAL_ONLY_LABEL})` : ''}</label></li>`).join('\n        ');
  return `<fieldset class="practice-topics">
      <legend>Topics to mix (the lower layers are ticked: add more when you are ready)</legend>
      <ul>
        ${items}
      </ul>
    </fieldset>`;
}

// ---------- automatic term links inside questions ----------

// Words that are everywhere in questions or too general to be worth a pop-up on every use.
export const NEVER_AUTO = new Set(['work-out', 'calculate', 'write-down', 'show-that', 'explain-command', 'term', 'round', 'operation', 'proof', 'unknown', 'sum', 'mean']);

// Words in a term's brackets that are the entry's own qualifier or far too general to link on their own:
// "Opposite (side)" and "Adjacent (side)" must not turn every "side" into a link, "Root (solution)" every "solution".
const GENERIC_ALIASES = new Set(['side', 'solution', 'variable']);

function termNames(g) {
  const plain = String(g.term).replace(/&[a-z]+;/gi, '');
  const main = plain.replace(/\s*\([^)]*\)\s*/g, ' ').trim();
  // "(of a formula)" and "(the trig ratio)" describe the term; they are not another name for it.
  const inParens = [...plain.matchAll(/\(([^)]+)\)/g)].map((m) => m[1].trim())
    .filter((n) => !/^(of|the)\s/i.test(n) && !GENERIC_ALIASES.has(n.toLowerCase()));
  return [main, ...inParens]
    .filter((n) => n.length >= 3 && !/[.]/.test(n) && /^[A-Za-z' -]+$/.test(n))
    .map((n) => n.toLowerCase());
}

/** Build the list of {id, re} patterns, longest names first. */
export function buildAutoPatterns(glossary, never = NEVER_AUTO) {
  const out = [];
  for (const g of glossary) {
    if (never.has(g.id)) continue;
    for (const name of termNames(g)) {
      const escaped = name.replace(/[.*+?^${}()|[\]\\]/g, '\\$&').replace(/ /g, '\\s+');
      out.push({ id: g.id, len: name.length, re: new RegExp(`(?<![A-Za-z])(${escaped})(?:s|es)?(?![A-Za-z])`, 'i') });
    }
  }
  return out.sort((a, b) => b.len - a.len);
}

/**
 * Link the first use of each glossary term in the question text (<p class="qtext">) as {term:id|text}.
 * Only plain text is touched: tags, entities and existing {..} shorthands are left alone.
 */
export function autoLinkQuestionTerms(html, patterns) {
  return html.replace(/(<p class="qtext">)([\s\S]*?)(<\/p>)/g, (whole, open, inner, close) => open + linkTermsInText(inner, patterns) + close);
}

/**
 * Link the first use of each glossary term inside one piece of page source as {term:id|text}.
 * `already` is a Set of term ids not to link (ids already linked, or the entry's own id); it is added to
 * as terms are linked, so passing the same Set for several pieces links each term once across them.
 */
export function linkTermsInText(inner, patterns, already = new Set()) {
  for (const m of inner.matchAll(/\{term:([a-z0-9-]+)/g)) already.add(m[1]);
  const parts = inner.split(/(<[^>]+>|\{[^}]*\}|&[a-z#0-9]+;)/i);
  // Text between <a ...> and </a> is already a link: nesting a second link in it is invalid HTML.
  let linkDepth = 0;
  const isInsideLink = parts.map((piece) => {
    if (/^<a[\s>]/i.test(piece)) linkDepth += 1;
    const inside = linkDepth > 0;
    if (/^<\/a>/i.test(piece)) linkDepth = Math.max(0, linkDepth - 1);
    return inside;
  });
  for (const { id, re } of patterns) {
    if (already.has(id)) continue;
    for (let i = 0; i < parts.length; i += 1) {
      const piece = parts[i];
      if (!piece || /^(<|\{|&)/.test(piece) || isInsideLink[i]) continue;
      const m = re.exec(piece);
      if (!m) continue;
      const before = piece.slice(0, m.index);
      const matched = piece.slice(m.index, m.index + m[0].length);
      const after = piece.slice(m.index + m[0].length);
      parts.splice(i, 1, before, `{term:${id}|${matched}}`, after);
      isInsideLink.splice(i, 1, false, false, false);
      already.add(id);
      break;
    }
  }
  return parts.join('');
}


// ---------- teacher answer keys ----------
// Built from the same page source as the questions, so a key can never disagree with its page.

const NAMED_ENTITIES = {
  amp: '&', lt: '<', gt: '>', quot: '"', apos: "'", nbsp: ' ', pound: '\u00a3', times: '\u00d7', divide: '\u00f7',
  minus: '\u2212', deg: '\u00b0', sup2: '\u00b2', sup3: '\u00b3', radic: '\u221a', asymp: '\u2248', hellip: '\u2026',
  rarr: '\u2192', larr: '\u2190', pi: '\u03c0', plusmn: '\u00b1', le: '\u2264', ge: '\u2265', ne: '\u2260', frac12: '\u00bd',
  ldquo: '\u201c', rdquo: '\u201d', lsquo: '\u2018', rsquo: '\u2019', ndash: '\u2013', mdash: '\u2014', middot: '\u00b7',
  equiv: '\u2261', theta: '\u03b8', alpha: '\u03b1', beta: '\u03b2', micro: '\u00b5', ohm: '\u03a9', Omega: '\u03a9',
  int: '\u222b', sum: '\u2211', infin: '\u221e', part: '\u2202', Delta: '\u0394', delta: '\u03b4', lambda: '\u03bb', mu: '\u03bc',
  sigma: '\u03c3', phi: '\u03c6', omega: '\u03c9', rArr: '\u21d2', hArr: '\u21d4', lArr: '\u21d0', there4: '\u2234', because: '\u2235',
  eacute: '\u00e9', euro: '\u20ac', isin: '\u2208', cap: '\u2229', cup: '\u222a', prime: '\u2032', xi: '\u03be', prop: '\u221d', frac14: '\u00bc', frac34: '\u00be',
};

/** Plain text of a fragment of page source: shorthands and tags removed, entities decoded. */
export function plainText(html) {
  // Maths is set aside first and put back last: its text can hold < and >, which the tag strip would take for a tag.
  const maths = [];
  return String(html)
    .replace(/\{md?:([^{}]+)\}/g, (_, body) => `\u0001${maths.push(toLinear(body)) - 1}\u0002`)
    .replace(/\{frac:([^}]*?)\/([^}/]*)\}/g, (_, t, u) => `${/^[\w.]+$/.test(t.trim()) ? t.trim() : `(${t.trim()})`}/${/^[\w.]+$/.test(u.trim()) ? u.trim() : `(${u.trim()})`}`)
    .replace(/\{term:[^|}]*\|([^}]*)\}/g, '$1')
    .replace(/\{term:([^}]*)\}/g, '$1')
    .replace(/<svg[\s\S]*?<\/svg>/g, ' ')
    .replace(/<sup>([^<]*)<\/sup>/g, '^$1')
    .replace(/<[^>]+>/g, ' ')
    .replace(/&#(\d+);/g, (_, n) => String.fromCodePoint(Number(n)))
    .replace(/&#x([0-9a-f]+);/gi, (_, n) => String.fromCodePoint(parseInt(n, 16)))
    .replace(/&([a-zA-Z0-9]+);/g, (m, name) => NAMED_ENTITIES[name] ?? m)
    .replace(/\u0001(\d+)\u0002/g, (_, i) => maths[Number(i)])
    .replace(/\s+/g, ' ')
    .trim();
}

const esc = (t) => String(t).replaceAll('&', '&amp;').replaceAll('<', '&lt;').replaceAll('>', '&gt;');

/**
 * The one rule for "what is the answer to this question". `type` is the question's data-type
 * (mc, show or absent), `correct` the text of the option marked data-correct and `answers` the
 * raw data-answers string. The teacher answer keys (extractKey) and the Word build both use it.
 */
export function keyAnswer({ type, correct = '', answers = '' }) {
  if (type === 'mc') return { answer: correct, also: [] };
  if (type === 'show') return { answer: 'Written answer: see the mark scheme', also: [] };
  const list = plainText(answers).split(';').map((x) => x.trim()).filter(Boolean);
  return { answer: list[0] ?? '', also: list.slice(1) };
}

/** The question's `<p>`: any attribute order, any extra attributes, and `qtext` as one class among others (not `qtext-note`). Group 2 is its content. */
const QUESTION_TEXT = /<p\b(?=[^>]*\sclass=(["'])(?:[^"']*\s)?qtext(?:\s[^"']*)?\1)[^>]*>([\s\S]*?)<\/p>/;

/**
 * @typedef {{ kind: 'text', text: string }
 *   | { kind: 'list', ordered: boolean, items: string[] }
 *   | { kind: 'table', caption: string, rows: { text: string, header: 'row' | 'col' | null }[][] }} ContextBlock
 */

/** The question block alone: up to the </div> that closes <div class="q">, so a following section is not read as part of it. */
function questionBlock(part) {
  let depth = 0;
  for (const tag of part.matchAll(/<div\b|<\/div>/g)) {
    depth += tag[0] === '</div>' ? -1 : 1;
    if (depth === 0) return part.slice(0, tag.index);
  }
  return part;
}

/** A paragraph, list or table of a question, as plain text in its own shape; \`restore\` puts the maths back. */
function contextBlock(tag, attrs, inner, restore) {
  const text = (html) => plainText(restore(html));
  if (tag === 'p') return { kind: 'text', text: text(inner) };
  if (tag === 'ul' || tag === 'ol') return { kind: 'list', ordered: tag === 'ol', items: [...inner.matchAll(/<li\b[^>]*>([\s\S]*?)<\/li>/g)].map((m) => text(m[1])) };
  const rows = [...inner.matchAll(/<tr\b[^>]*>([\s\S]*?)<\/tr>/g)].map((row) => [...row[1].matchAll(/<(th|td)\b([^>]*)>([\s\S]*?)<\/\1>/g)]
    .map(([, cellTag, cellAttrs, cell]) => ({ text: text(cell), header: cellTag === 'td' ? null : /scope="row"/.test(cellAttrs) ? 'row' : 'col' })));
  return { kind: 'table', caption: text(/<caption\b[^>]*>([\s\S]*?)<\/caption>/.exec(inner)?.[1] ?? ''), rows };
}

/**
 * What a student reads with the question besides its first qtext: facts, lead-in lines, tables and numbered statements,
 * in page order. Clues, wrong-answer messages, options, figures, the hidden text version of a figure and the solution
 * are left out.
 * @returns {{ before: ContextBlock[], after: ContextBlock[] }}
 */
function questionContext(part) {
  // Maths is set aside first: its < would otherwise read as the start of a tag.
  const maths = [];
  const stashed = part.replace(/\{[^{}]*\}/g, (m) => `\u0003${maths.push(m) - 1}\u0004`);
  const restore = (html) => html.replace(/\u0003(\d+)\u0004/g, (_, i) => maths[Number(i)]);
  const shown = questionBlock(stashed)
    .split('<div class="solution">')[0]
    .replace(/<figure\b[\s\S]*?<\/figure>/g, '')
    .replace(/<div class="sr-only"[^>]*>[\s\S]*?<\/div>/g, '')
    .replace(/<(ol|ul) class="(?:ladder|wrong|options)"[^>]*>[\s\S]*?<\/\1>/g, '');
  const context = { before: [], after: [] };
  let side = context.before;
  for (const [whole, tag, attrs, inner] of shown.matchAll(/<(p|ul|ol|table)\b([^>]*)>([\s\S]*?)<\/\1>/g)) {
    if (side === context.before && QUESTION_TEXT.test(whole)) side = context.after;
    else side.push(contextBlock(tag, attrs, inner, restore));
  }
  return context;
}

function renderContextBlock(block) {
  if (block.kind === 'text') return `<p>${esc(block.text)}</p>`;
  if (block.kind === 'list') {
    const tag = block.ordered ? 'ol' : 'ul';
    return `<${tag}>${block.items.map((item) => `<li>${esc(item)}</li>`).join('')}</${tag}>`;
  }
  const cell = ({ text, header }) => (header ? `<th scope="${header}">${esc(text)}</th>` : `<td>${esc(text)}</td>`);
  const caption = block.caption ? `<caption>${esc(block.caption)}</caption>` : '';
  return `<table class="key-data">${caption}<tbody>${block.rows.map((row) => `<tr>${row.map(cell).join('')}</tr>`).join('')}</tbody></table>`;
}

/** The "Question" cell of an answer key: everything the student reads, then the figure's title. */
export function renderKeyQuestion({ text, figure, context }) {
  const before = context.before.map(renderContextBlock).join('');
  const after = context.after.map(renderContextBlock).join('');
  return `${before}${esc(text)}${after}${figure ? ` [Figure: ${esc(figure)}]` : ''}`;
}

/** One entry per question on a topic page: number, text, answer, marks and mark scheme. */
export function extractKey(raw) {
  const parts = raw.split(/(?=<div class="q")/).filter((p) => p.startsWith('<div class="q"'));
  return parts.map((part, i) => {
    const attrs = /^<div class="q"([^>]*)>/.exec(part)?.[1] ?? '';
    const attr = (name) => new RegExp(`${name}="([^"]*)"`).exec(attrs)?.[1];
    const type = attr('data-type');
    const marks = Number(attr('data-marks') ?? 0) || 0;
    const qtext = plainText(QUESTION_TEXT.exec(part)?.[2] ?? '').replace(/^\[\d+ marks?\]\s*/, '');
    // Only a figure inside the question itself (before its solution): the text after the last question of a set belongs to the next section.
    const figure = plainText(/<figure[^>]*>[\s\S]*?<svg[\s\S]*?<title[^>]*>([\s\S]*?)<\/title>/.exec(part.split('<div class="solution">')[0])?.[1] ?? '');
    const { answer, also } = keyAnswer({
      type,
      correct: plainText(/<li data-correct[^>]*>([\s\S]*?)<\/li>/.exec(part)?.[1] ?? ''),
      answers: attr('data-answers') ?? '',
    });
    const solution = /<div class="solution">([\s\S]*?)<\/div>\s*<\/div>/.exec(part)?.[1] ?? /<div class="solution">([\s\S]*?)<\/div>/.exec(part)?.[1] ?? '';
    const scheme = [...solution.matchAll(/<li>([\s\S]*?)<\/li>/g)].map((m) => plainText(m[1]));
    const working = plainText(solution.replace(/<ul class="markscheme">[\s\S]*?<\/ul>/, ''));
    return { n: i + 1, type: type ?? 'typed', text: qtext, context: questionContext(part), figure, answer, also, marks, scheme: marks > 0 ? scheme : [], working };
  });
}

/** The printable answer-key page for one topic. */
export function renderAnswerKey(topic, raw, { openHref = `../${topic.id}.html`, backHref = '../teachers.html', backText = 'Back to the teacher page', bookId = null } = {}) {
  const rows = extractKey(raw);
  const body = rows.map((r) => {
    const also = r.also.length ? ` <span class="muted">(also accept: ${esc(r.also.join(', '))})</span>` : '';
    const marksCell = r.marks ? `${r.marks}` : '';
    const scheme = r.scheme.length ? `<ol class="key-scheme">${r.scheme.map((s) => `<li>${esc(s)}</li>`).join('')}</ol>` : '';
    const working = r.working ? `<div class="key-working"><b>Working:</b> ${esc(r.working.length > 700 ? `${r.working.slice(0, 697)}...` : r.working)}</div>` : '';
    return `<tr id="q${r.n}"><th scope="row">${r.n}</th><td>${renderKeyQuestion(r)}</td><td><b>${esc(r.answer)}</b>${also}${scheme}${working}</td><td>${marksCell}</td></tr>`;
  }).join('\n');
  const total = rows.reduce((n, r) => n + r.marks, 0);
  return `<main class="book" data-book-page="key"${bookId ? ` data-book-id="${bookId}" data-audio="off"` : ''}>
<section class="hero book-hero">
  <div class="wrap" style="grid-template-columns:1fr;">
    <div>
      <span class="eyebrow">Teacher answer key</span>
      <h1>${esc(topic.title)}: answers</h1>
      <p class="lead">${rows.length} questions, ${rows.filter((r) => r.marks).length} of them marked (${total} marks in all). Question numbers match the page. Use your browser's Print for a copy.</p>
      <div class="hero-actions">
        <a class="btn btn-gold" href="${openHref}">Open the questions</a>
        <a class="btn btn-ghost" href="${backHref}">${backText}</a>
      </div>
    </div>
  </div>
</section>
<section>
  <div class="wrap">
    <div class="qtable-wide" tabindex="0" role="region" aria-label="Answer key table (scroll sideways if it does not fit)">
    <table class="key-table">
      <caption>Answers for ${esc(topic.title)}</caption>
      <thead><tr><th scope="col">No.</th><th scope="col">Question</th><th scope="col">Answer</th><th scope="col">Marks</th></tr></thead>
      <tbody>
${body}
      </tbody>
    </table>
    </div>
  </div>
</section>
</main>`;
}

// The "I want to know more" panel renderer and its coverage check live in know-more-lib.mjs (every course shares them).
export { renderKnowMore, checkExtensionCoverage } from './know-more-lib.mjs';

// Wide diagrams (viewBox wider than 340) were squeezed into the 320-420px figure boxes, shrinking 12px labels to 7-9px.
// Give each one a width attribute 10% above its viewBox width; book.css lets .wide-svg grow to that, never past the column.
export const WIDE_DIAGRAM_MIN_UNITS = 340;
export const WIDE_DIAGRAM_SCALE = 1.1;
export function sizeWideDiagrams(html) {
  return html.replace(/<svg\b[^>]*>/g, (tag) => {
    const viewBoxWidth = Number(/viewBox="[\d.-]+ [\d.-]+ ([\d.]+) /.exec(tag)?.[1]);
    if (!(viewBoxWidth > WIDE_DIAGRAM_MIN_UNITS) || /\swidth=/.test(tag) || !/class="[^"]*\b(geo-svg|scale-svg)\b/.test(tag)) return tag;
    const width = Math.round(viewBoxWidth * WIDE_DIAGRAM_SCALE);
    return tag.replace(/class="/, 'class="wide-svg ').replace(/^<svg\b/, `<svg width="${width}"`);
  });
}
