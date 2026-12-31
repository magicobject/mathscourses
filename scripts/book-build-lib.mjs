// The parts of a "small book" build (KS2 and KS3) that do not depend on the book: loading a glossary folder, the
// "Before you start" rule, the hero Start button, and writing every page plus the search index.
// scripts/build-ks2.mjs and scripts/build-ks3.mjs both use it (plan: docs/ks3-plan.md section 7, question 6), so a fix to
// any of this is made once. Nothing here knows a book's years, strands or wording: the caller passes those in.

import { readdirSync, existsSync, writeFileSync, mkdirSync } from 'node:fs';
import { join, dirname } from 'node:path';
import { pathToFileURL } from 'node:url';
import { renderPrereqs, plainText } from './book-lib.mjs';
import { buildSearchIndex, renderSearchBox } from './book-search-lib.mjs';
import { renderShell } from './page-shell.mjs';

/** One file per glossary term: `<id>.mjs` exporting TERM = { term, def, example?, strand? }. A missing folder is an empty glossary. */
export async function loadGlossaryFolder(dir, label, defaultStrand) {
  if (!existsSync(dir)) return [];
  const terms = [];
  for (const file of readdirSync(dir).filter((f) => f.endsWith('.mjs')).sort()) {
    const { TERM: t } = await import(pathToFileURL(join(dir, file)).href);
    const id = file.replace(/\.mjs$/, '');
    if (!t || !t.term || !t.def) throw new Error(`${label} glossary: ${file} needs term and def`);
    terms.push({ id, strand: defaultStrand, ...t });
  }
  return terms;
}

/**
 * The prerequisite box lists only units that are live: a link to a page that does not exist helps nobody.
 * Returns the graph to hand to renderPrereqs, or null when the unit has prerequisites but none is live yet
 * (the box is then left out). A unit with no prerequisites at all keeps the "Before you start: step 1" box.
 */
export function graphForLivePrereqs(graph, id) {
  const topic = graph.get(id);
  const liveNeeds = topic.needs.filter((need) => graph.get(need).status === 'live');
  if (topic.needs.length > 0 && liveNeeds.length === 0) return null;
  return new Map(graph).set(id, { ...topic, needs: liveNeeds });
}

/** @param {'standard' | 'young'} [wording] see renderPrereqs */
export function renderLivePrereqs(graph, id, wording = 'standard') {
  const liveGraph = graphForLivePrereqs(graph, id);
  return liveGraph ? renderPrereqs(id, liveGraph, wording) : '';
}

/**
 * A big button in the hero that jumps to the first lesson section ("1. ..."), skipping the warm-up, so a student on a
 * phone does not have to scroll past the grown-up parts. It is a plain in-page link; the book's script moves focus to the heading.
 * `cls` is the link's class (and the wrapper's, as `<cls>-wrap`); `label` is its text.
 */
export function addStartButton(html, id, { book, cls, label }) {
  const lesson = html.match(/<h2 id="(s-1-[^"]*)"/);
  if (!lesson) throw new Error(`${book} ${id}: no "1." lesson section for the Start button`);
  const hook = html.match(/<p class="lead">[\s\S]*?<\/p>/);
  if (!hook) throw new Error(`${book} ${id}: no lead paragraph in the hero to put the Start button after`);
  return html.replace(hook[0], () => `${hook[0]}\n      <p class="${cls}-wrap"><a class="${cls}" href="#${lesson[1]}">${label}</a></p>`);
}

/**
 * Write every page of a book and return the search entries (pages marked `isKey` or `isPrivate` are written but not searchable).
 * Each page: { slug, title, description, content, unit?, isKey?, isPrivate?, ...overrides of pageDefaults }.
 * `unitKind` is the search result's kind for a unit page ("Mission", "Unit"); `unitSub(unit)` is its sub-label.
 */
export function writeBookPages({ root, shell, nav, bookId, pages, pageDefaults, unitKind, unitSub }) {
  const searchPages = [];
  for (const page of pages) {
    // KS2 and KS3 pages (younger children) link to nothing outside the site (test/ks3-fast.spec.ts), so no footer YouTube link.
    const merged = { ...pageDefaults, ...page, ...(bookId === 'ks1' || bookId === 'ks2' || bookId === 'ks3' ? { insideLinksOnly: true } : {}), ...(bookId === 'ks3' && page.unit ? { cta: false } : {}) };
    // Every page carries the book id (progress goes to mc-<id>-v1) and the voice switch hook.
    const content = merged.content.replace('<main class="book', `<main data-book-id="${bookId}" data-voice-switch class="book`);
    if (!page.isKey && !page.isPrivate) {
      searchPages.push({
        href: `${merged.slug.replace(`courses/${bookId}/`, '')}.html`,
        title: plainText(merged.title.split(' | ')[0]),
        kind: page.unit ? unitKind : 'Page',
        sub: page.unit ? unitSub(page.unit) : 'Course',
        snippet: merged.description,
        sections: page.unit ? undefined : false,
        html: content,
      });
    }
    const html = renderShell({ shell, nav, merged, content, isBook: true, searchBox: renderSearchBox(merged.base, `courses/${bookId}`) });
    const out = join(root, 'public', `${merged.slug}.html`);
    mkdirSync(dirname(out), { recursive: true });
    writeFileSync(out, html);
    console.log(`built public/${merged.slug}.html`);
  }
  return searchPages;
}

export function writeSearchIndex({ root, bookId, searchPages, glossary, strands, liveCount, totalCount, unitWord }) {
  const index = buildSearchIndex({ pages: searchPages, glossary, strands, glossaryHref: 'glossary.html', synonyms: {} });
  writeFileSync(join(root, `public/courses/${bookId}/search-index.json`), JSON.stringify(index));
  console.log(`built public/courses/${bookId}/search-index.json (${index.length} entries; ${liveCount} of ${totalCount} ${unitWord} live)`);
}

/**
 * The optional "I want to know more" entry for a unit or mission: `more.mjs` in its folder, exporting MORE (see
 * docs/extension-plan.md). Returns undefined when the folder has none, so a unit PR that adds a panel adds one file
 * and edits nothing shared.
 */
export async function loadMore(folder, id) {
  const file = join(folder, 'more.mjs');
  if (!existsSync(file)) return undefined;
  const { MORE: more } = await import(pathToFileURL(file).href);
  if (!more || typeof more !== 'object' || Array.isArray(more)) throw new Error(`${id}: more.mjs must export MORE as an object`);
  return more;
}

// {nb:n + 3} keeps a short expression on one line: its spaces become non-breaking spaces (not inside {frac:...} and the like, and never inside an HTML tag).
// A long one (more than LONG_FORMULA characters of text, like 2 × 12 + 2 × 5 = 24 + 10 = 34) may also break before
// " = ", and before " + ", " − ", " × " or " ÷ ", as the A-level course's formulas do, so it never runs past a 320px phone.
const LONG_FORMULA = 16;
const BREAKABLE_BEFORE = /&nbsp;(=|\+|−|×|÷)&nbsp;/g;
export const keepTogether = (html) => html.replace(/\{nb:((?:[^{}]|\{[^}]*\})*)\}/g, (_, body) => {
  const isLong = body.replace(/\{[^}]*\}/g, 'x').length > LONG_FORMULA;
  const inner = body.split(/(\{[^}]*\}|<[^>]*>)/).map((part) => {
    if (part.startsWith('{') || part.startsWith('<')) return part;
    const unbroken = part.replaceAll(' ', '&nbsp;');
    return isLong ? unbroken.replace(BREAKABLE_BEFORE, ' $1&nbsp;') : unbroken;
  }).join('');
  return `<span class="m${isLong ? ' m-long' : ''}">${inner}</span>`;
});

/**
 * "Push it!" (decision, 23 Dec 2026): a topic's optional stretch questions, under one heading after the Challenge.
 * A page may have one such section; the build marks it as extra, so the wording and look live in one place. (KS2 has its
 * own wording about stickers, in build-ks2.mjs.)
 */
export function markPushSection(html, where) {
  const headings = html.match(/<h2[^>]*>Push it!<\/h2>/g) ?? [];
  if (headings.length === 0) return html;
  const opening = /<section class="ckw">(\s*<div class="wrap narrow">\s*<h2[^>]*>Push it!<\/h2>)/;
  if (headings.length !== 1 || !opening.test(html)) throw new Error(`${where}: "Push it!" must head one ckw section`);
  return html.replace(opening, (_, head) => `<section class="ckw push-it" data-push>${head}
<p class="push-note"><span class="push-badge">Extra</span> ${PUSH_NOTE}</p>`);
}

const PUSH_NOTE = 'Want to go further? These have a twist: run the idea backwards, find every case, or spot a clever way in. They are optional.';
