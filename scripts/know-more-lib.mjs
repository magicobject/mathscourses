// The "I want to know more" panel, for every course (plan: docs/extension-plan.md; GCSE history: docs/gcse-extension-plan.md).
//
// One renderer, one profile per course. A profile says which fields an entry may use, which it must have, what the
// panel's subtitle is, and how each field becomes a section. Anything outside the profile throws, so a KS2 entry can
// never carry an A-level link and a renamed topic can never leave a dead one. No profile ever produces an external link,
// and nothing here uses question markup (qtext, qtag, data-q), so a panel puzzle can never be counted, tracked or
// recorded as a question.
import { INTERNATIONAL_ONLY_LABEL } from './international-only.mjs';

/** A graph node that stands for a topic of another book (the KS2 stubs in the KS3 graph carry an `href` into that book). */
const isOtherBook = (topic) => Boolean(topic.href);

/** Any link or source that leaves the site (a scheme such as https:, mailto: or javascript:, or a // address). */
const OFF_SITE = /\b(?:href|src)\s*=\s*["']?\s*(?:[a-z][a-z0-9+.-]*:|\/\/)/i;

/**
 * A `resolveOther` for the books that are named but not linked (a hidden preview): `titlesByBook` maps a book name to a
 * Map of topic ids to titles. A book that is linked gives { title, href } from its own resolver instead.
 * It returns { title } for a known id and undefined for an unknown one, so the renderer can throw.
 */
export const namesOnly = (titlesByBook) => (book, id) => {
  const title = titlesByBook[book]?.get(id);
  return title === undefined ? undefined : { title };
};

/**
 * Every live topic of `course` must have an entry and a {know-more} marker on its page, and every entry must be a live topic.
 * `pageHasMarker(id)` says whether that topic's source page contains {know-more}.
 * With `enforce: false` (a course whose panels are still being written) the entries that exist are validated and a missing
 * entry is fine; a marker with no entry, and an entry with no marker, still fail. `courseLabel` names the course in messages.
 */
export function checkExtensionCoverage(graph, extensions, pageHasMarker, { courseLabel = 'GCSE', enforce = true, file = 'src/book/extensions.mjs' } = {}) {
  const fail = (msg) => { throw new Error(`extensions: ${msg}`); };
  for (const id of Object.keys(extensions)) {
    if (!graph.has(id) || graph.get(id).status !== 'live' || isOtherBook(graph.get(id))) fail(`"${id}" is not a live ${courseLabel} topic`);
  }
  for (const topic of graph.values()) {
    if (topic.status !== 'live' || isOtherBook(topic)) continue;
    const hasEntry = Boolean(extensions[topic.id]);
    const hasMarker = pageHasMarker(topic.id);
    if (enforce && !hasEntry) fail(`live topic "${topic.id}" has no entry in ${file}`);
    if (hasEntry && !hasMarker) fail(`${topic.id}.html has no {know-more}`);
    if (hasMarker && !hasEntry) fail(`${topic.id}.html has {know-more} but no entry in ${file}`);
  }
}

/**
 * Put the panel where a page has its `{know-more}` marker. A marker with no entry, an entry with no marker, or two
 * markers all throw, so a page and its entry can never drift apart. `render()` makes the panel; `where` names the page.
 */
export function expandKnowMore(html, { entry, render, where, entryFile = 'its entry' }) {
  const markerCount = html.split('{know-more}').length - 1;
  if (markerCount > 1) throw new Error(`${where}: {know-more} appears ${markerCount} times (use it once)`);
  if (markerCount === 1 && !entry) throw new Error(`${where}: {know-more} with no entry in ${entryFile}`);
  if (markerCount === 0 && entry) throw new Error(`${where}: has an entry in ${entryFile} but no {know-more} on the page`);
  return markerCount === 1 ? html.replace('{know-more}', () => render()) : html;
}

// A fraction and the punctuation straight after it never split across lines on a 320px phone (public/css/book.css).
const FRACTION_THEN_PUNCTUATION = /\{frac:[^}]+\}[,.;:!?)]+/g;

// ---------- building blocks ----------

const list = (cls, items) => `<ul class="${cls}">\n        ${items.join('\n        ')}\n      </ul>`;

/** A link to a topic in the same course (live pages link; others are named with "coming soon"). */
function sameCourseItem(graph, id, why) {
  const topic = graph.get(id);
  const name = topic.status === 'live'
    ? `<a href="${topic.href ?? `${id}.html`}">${topic.title}</a>`
    : `${topic.title} <span class="soon">coming soon</span>`;
  const label = topic.internationalOnly ? ` (${INTERNATIONAL_ONLY_LABEL})` : '';
  return `<li>${name}${label} &ndash; ${why}</li>`;
}

/** A line about a topic in another book: linked when the resolver gives an href, named when it does not. */
function otherBookItem(resolved, why) {
  const name = resolved.href ? `<a href="${resolved.href}">${resolved.title}</a>` : resolved.title;
  return `<li>${name} &ndash; ${why}</li>`;
}

/** Text that already starts with a paragraph or list is left alone, so a <p> is never nested inside a <p>. */
const paragraph = (html) => (/^\s*<(p|ul|ol)[\s>]/.test(html) ? html : `<p>${html}</p>`);

function puzzleBody({ q, hint, a }) {
  const hintBox = hint ? `\n      <details class="know-more-hint"><summary>Need a hint?</summary>${paragraph(hint)}</details>` : '';
  return `${paragraph(q)}\n      <p class="muted">Have a go first, then check.</p>${hintBox}\n      <details class="know-more-answer"><summary>Show one way to do it</summary>${paragraph(a)}</details>`;
}

/** The puzzles of an entry as a list: one { q, a } or an array of { q, hint?, a }. */
function puzzlesOf(ext, fail) {
  const puzzles = ext.puzzle === undefined ? [] : [].concat(ext.puzzle);
  for (const puzzle of puzzles) {
    if (!puzzle?.q?.trim() || !puzzle?.a?.trim()) fail('each puzzle needs "q" and "a"');
  }
  return puzzles;
}

function puzzleSection(puzzles) {
  if (!puzzles.length) return [];
  const body = puzzles.map(puzzleBody).join('\n      ');
  return [{ heading: puzzles.length > 1 ? 'Some puzzles to try' : 'Something to try', body }];
}

const subjectItems = (rows) => rows.map((s) => `<li>${s.subject}: ${s.note}</li>`);

/** For plain-text fields (names a reader will meet later): no markup, so nothing can become a link. */
function plainText(value, fieldName, fail) {
  if (/[<>]/.test(value)) fail(`"${fieldName}" is plain text: no HTML or links`);
  return value;
}

/** Throws when `ids` (from a "next" object) are not all unlocked by the topic. */
function checkNextNames(topic, nextIds, fail, { mustCoverAll }) {
  for (const unlocked of topic.unlocks) {
    if (mustCoverAll && !nextIds.includes(unlocked)) fail(`no "next" reason for "${unlocked}", which it unlocks`);
  }
  for (const named of nextIds) {
    if (!topic.unlocks.includes(named)) fail(`"next" names "${named}", which it does not unlock${mustCoverAll ? ' (use "also")' : ''}`);
  }
}

function resolveOther(ctx, book, id, fail) {
  const resolved = ctx.resolveOther?.(book, id);
  if (!resolved) fail(`unknown ${book} topic "${id}"`);
  return resolved;
}

// ---------- the profiles ----------

/**
 * Each profile: `subtitle`, `allowed` fields, `required` fields, `build(id, ext, ctx, fail)` returning the sections
 * [{ heading, body }] in page order.
 */
const PROFILES = {
  gcse: {
    subtitle: 'Extra ideas and a puzzle. Not on the exam.',
    allowed: ['deeper', 'next', 'also', 'alevel', 'subjects', 'puzzle'],
    required: ['deeper', 'subjects'],
    build(id, ext, ctx, fail) {
      const { graph } = ctx;
      const topic = graph.get(id);
      const nextIds = Object.keys(ext.next ?? {});
      checkNextNames(topic, nextIds, fail, { mustCoverAll: true });
      for (const a of ext.also ?? []) {
        if (!graph.has(a.id)) fail(`"also" names unknown GCSE topic "${a.id}"`);
        if (topic.unlocks.includes(a.id)) fail(`"${a.id}" is unlocked directly: put it in "next"`);
      }
      const alevelItems = (ext.alevel ?? []).map((a) => otherBookItem(resolveOther(ctx, 'alevel', a.id, fail), a.why));
      if (!(ext.subjects ?? []).length) fail('needs "deeper" and at least one "subjects" entry');
      if (!nextIds.length && !(ext.also ?? []).length && !alevelItems.length) fail('nothing under "Where this leads"');
      const leads = [
        ...nextIds.map((u) => sameCourseItem(graph, u, ext.next[u])),
        ...(ext.also ?? []).map((a) => sameCourseItem(graph, a.id, a.why)),
      ];
      const alevel = alevelItems.length
        ? `\n      <p>Later, at A level (the course after GCSE; that course is not online yet):</p>\n      ${list('know-more-alevel', alevelItems)}`
        : '';
      return [
        { heading: 'Going deeper', body: ext.deeper },
        { heading: 'Where this leads', body: `${leads.length ? list('know-more-leads', leads) : ''}${alevel}` },
        { heading: 'Where else you will meet it', body: list('know-more-subjects', subjectItems(ext.subjects)) },
        ...puzzleSection(puzzlesOf(ext, fail)),
      ];
    },
  },

  alevel: {
    subtitle: 'Beyond the specification',
    allowed: ['deeper', 'next', 'further', 'university', 'subjects', 'puzzle', 'gcse'],
    required: ['deeper', 'subjects'],
    build(id, ext, ctx, fail) {
      const nextIds = Object.keys(ext.next ?? {});
      checkNextNames(ctx.graph.get(id), nextIds, fail, { mustCoverAll: false });
      const gcse = (ext.gcse ?? []).map((g) => otherBookItem(resolveOther(ctx, 'gcse', g.id, fail), g.why));
      const further = (ext.further ?? []).map((f) => `<li>${plainText(f.name, 'further', fail)} &ndash; ${plainText(f.why, 'further', fail)}</li>`);
      const university = (ext.university ?? []).map((u) => `<li>${plainText(u.name, 'university', fail)} &ndash; ${plainText(u.why, 'university', fail)}</li>`);
      const leads = nextIds.map((u) => sameCourseItem(ctx.graph, u, ext.next[u]));
      if (!(ext.subjects ?? []).length) fail('needs "deeper" and at least one "subjects" entry');
      return [
        { heading: 'Going deeper', body: ext.deeper },
        ...(gcse.length ? [{ heading: 'Where you met this before', body: list('know-more-gcse', gcse) }] : []),
        ...(leads.length ? [{ heading: 'Where this leads in A level', body: list('know-more-leads', leads) }] : []),
        ...(further.length ? [{ heading: 'Further mathematics', body: list('know-more-further', further) }] : []),
        ...(university.length ? [{ heading: 'At university', body: list('know-more-university', university) }] : []),
        { heading: 'Where else you will meet it', body: list('know-more-subjects', subjectItems(ext.subjects)) },
        ...puzzleSection(puzzlesOf(ext, fail)),
      ];
    },
  },

  ks3: {
    subtitle: 'Extra ideas and a puzzle. Optional.',
    allowed: ['deeper', 'next', 'gcse', 'subjects', 'puzzle'],
    required: ['deeper', 'subjects'],
    build(id, ext, ctx, fail) {
      const unit = ctx.graph.get(id);
      const nextIds = Object.keys(ext.next ?? {});
      checkNextNames(unit, nextIds, fail, { mustCoverAll: false });
      // Each GCSE link must be one the unit's own `leadsTo` (src/book/ks3/units/<id>/unit.mjs) already names.
      const gcse = (ext.gcse ?? []).map((g) => {
        if (!(unit.leadsTo ?? []).includes(g.id)) fail(`"gcse" names "${g.id}", which is not in this unit's leadsTo`);
        return otherBookItem(resolveOther(ctx, 'gcse', g.id, fail), g.why);
      });
      if (!(ext.subjects ?? []).length) fail('needs "deeper" and at least one "subjects" entry');
      const leads = nextIds.map((u) => sameCourseItem(ctx.graph, u, ext.next[u]));
      return [
        { heading: 'Going deeper', body: ext.deeper },
        ...(leads.length || gcse.length
          ? [{ heading: 'Coming up', body: [leads.length ? list('know-more-leads', leads) : '', gcse.length ? `<p>Later, at GCSE:</p>\n      ${list('know-more-gcse', gcse)}` : ''].filter(Boolean).join('\n      ') }]
          : []),
        { heading: 'Where else you will meet it', body: list('know-more-subjects', subjectItems(ext.subjects)) },
        ...puzzleSection(puzzlesOf(ext, fail)),
      ];
    },
  },

  ks2: {
    subtitle: 'Extra puzzles for curious minds',
    allowed: ['wonder', 'puzzle', 'next', 'ks3', 'everyday'],
    required: ['wonder', 'puzzle'],
    build(id, ext, ctx, fail) {
      const nextIds = Object.keys(ext.next ?? {});
      checkNextNames(ctx.graph.get(id), nextIds, fail, { mustCoverAll: false });
      const secondary = (ext.ks3 ?? []).map((k) => otherBookItem(resolveOther(ctx, 'ks3', k.id, fail), k.why));
      const puzzles = puzzlesOf(ext, fail);
      if (!puzzles.length) fail('needs at least one puzzle');
      const leads = nextIds.map((u) => sameCourseItem(ctx.graph, u, ext.next[u]));
      const everyday = (ext.everyday ?? []).map((e) => `<li>${e.where}: ${e.note}</li>`);
      return [
        { heading: 'I wonder...', body: ext.wonder },
        ...puzzleSection(puzzles),
        ...(leads.length ? [{ heading: 'Coming up', body: list('know-more-leads', leads) }] : []),
        ...(secondary.length ? [{ heading: 'In secondary school', body: list('know-more-ks3', secondary) }] : []),
        ...(everyday.length ? [{ heading: 'In everyday life', body: list('know-more-everyday', everyday) }] : []),
      ];
    },
  },
};

/**
 * The "I want to know more" panel for topic `id` of a course.
 * ctx: { course, graph, resolveOther(book, id) }. `graph` is the course's own topic graph; `resolveOther` answers for the
 * other books an entry may name: { title, href? } (a link when href is there, a name when not) or undefined for an unknown id.
 * Throws on any field the course's profile does not allow, a missing required field, or anything that does not match the graph.
 */
export function renderKnowMore(id, ext, ctx) {
  const profile = PROFILES[ctx.course];
  const fail = (msg) => { throw new Error(`extensions: ${id}: ${msg}`); };
  if (!profile) fail(`unknown course "${ctx.course}"`);
  if (!ctx.graph.has(id)) fail(`not a topic of the ${ctx.course} book`);
  for (const field of Object.keys(ext)) {
    if (!profile.allowed.includes(field)) fail(`"${field}" is not a field of ${ctx.course} panels (allowed: ${profile.allowed.join(', ')})`);
  }
  for (const field of profile.required) {
    if (!ext[field]) fail(`needs "${field}"`);
  }
  const sections = profile.build(id, ext, ctx, fail);
  const body = sections.map((s) => `<h3>${s.heading}</h3>\n      ${s.body}`).join('\n      ').replace(FRACTION_THEN_PUNCTUATION, '<span class="keep-together">$&</span>');
  const panel = `<details class="know-more" data-know-more="${id}">
      <summary>I want to know more <span class="know-more-sub">${profile.subtitle}</span></summary>
      ${body}
    </details>`;
  const offSite = OFF_SITE.exec(panel);
  if (offSite) fail(`panels stay inside this site, but found a link or source that leaves it: ${offSite[0]}`);
  return panel;
}

