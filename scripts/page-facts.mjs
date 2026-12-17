// Page facts: a topic page declares the facts that open it, and the build writes the blocks from them.
// Opt-in: a page uses this only if it contains {page-facts} ... {/page-facts}. Every other page, in every other course,
// goes through none of this code. Design and the list of facts: docs/alevel-mechanics-plan.md, section "Page facts".
//
// The facts live in the topic's own file, src/book/<book>/topics/<id>.mjs, as TOPIC_EXTRAS.facts:
//   buildsOn      { '<need>': 'what it is used for' }  one entry for every need in topics.mjs, no more, no fewer. The
//                 phrase completes "..., for <phrase>". Which topics are needed is not repeated here: it comes from `needs`.
//   examBoards    html: what to say about the exam boards (after "Which exam boards need this?")
//   calculator    { byHand: true } or { use: '<what to use it for>' }
//   accuracyNotes (optional) html: a page's own sentences about accuracy, units and how to type an answer
//   usesGravity   (optional, default true) false for a page where no answer uses a value of g (the letter g may still appear, as a quantity): the g sentences are left out
//   lessonAims    (optional) { <lesson number>: 'one line' } shown under that lesson's name in the roadmap
// The page itself keeps only what is its own: the paragraphs between {page-facts} and {/page-facts} (which way is
// positive, the letters, how to read the figures) are placed in the same box, above the accuracy line.

import { renderPrereqs } from './book-lib.mjs';

/** The accuracy convention of the Mechanics book (plan section 7a), and its wording for a page where g never appears. */
export const ACCURACY_WITH_GRAVITY = 'Take {m:g=9.8} metres per second squared unless a question says otherwise. Every question that asks for a number says how accurately to give it. &ldquo;Exactly&rdquo; is used when the numbers in the question are exact and {m:g} is not needed. Any answer that uses {m:g=9.8} is asked to 3 significant figures, because {m:g=9.8} is itself rounded.';
export const ACCURACY_WITHOUT_GRAVITY = 'Every question that asks for a number says how accurately to give it. &ldquo;Exactly&rdquo; is used when the numbers in the question are exact.';
const TYPE_THE_NUMBER = 'Type the number only, with no units.';

const OPEN = '{page-facts}';
const CLOSE = '{/page-facts}';
const FACT_KEYS = ['buildsOn', 'examBoards', 'calculator', 'accuracyNotes', 'usesGravity', 'lessonAims'];

/** The headings of the blocks this file writes: a page that opts in must not also write them by hand. */
const GENERATED_BLOCK_MARKERS = [
  [/<p>This page builds on\b/, 'the "This page builds on" note'],
  [/<b>Before you start\.<\/b>/, 'the "Before you start" paragraph'],
  [/<b>Which exam boards need this\?<\/b>/, 'the "Which exam boards need this?" paragraph'],
  [/<b>Calculator or by hand\?<\/b>/, 'the "Calculator or by hand?" paragraph'],
  [/<b>Calculator or tables\?<\/b>/, 'the "Calculator or tables?" paragraph'],
  [/<b>Accuracy(?: and units)?\.<\/b>/, 'the accuracy paragraph'],
];

const isNonEmptyString = (value) => typeof value === 'string' && value.trim() !== '';

/**
 * Check one topic's facts against its needs. Throws, naming the topic and the fact, on the first problem.
 * @param {string} topicId
 * @param {unknown} facts the topic's TOPIC_EXTRAS.facts
 * @param {string[]} needRefs every need of the topic as written in topics.mjs ("suvat", "al:quadratics")
 */
export function validatePageFacts(topicId, facts, needRefs) {
  const where = `topics/${topicId}.mjs facts`;
  if (typeof facts !== 'object' || facts === null || Array.isArray(facts)) throw new Error(`${where}: this page uses {page-facts}, so TOPIC_EXTRAS needs a facts object`);
  const record = /** @type {Record<string, unknown>} */ (facts);
  for (const key of Object.keys(record)) {
    if (!FACT_KEYS.includes(key)) throw new Error(`${where}: unknown fact "${key}" (known: ${FACT_KEYS.join(', ')})`);
  }
  if (!isNonEmptyString(record.examBoards)) throw new Error(`${where}: examBoards is missing (say what the exam boards need, or "check your own board's specification")`);
  const calculator = /** @type {{ byHand?: unknown, use?: unknown } | undefined} */ (record.calculator);
  if (typeof calculator !== 'object' || calculator === null) throw new Error(`${where}: calculator is missing (write { byHand: true } or { use: '...' })`);
  const isByHand = calculator.byHand === true;
  const hasUse = isNonEmptyString(calculator.use);
  if (isByHand === hasUse) throw new Error(`${where}: calculator must be exactly one of { byHand: true } or { use: '...' }`);
  const buildsOn = /** @type {Record<string, unknown> | undefined} */ (record.buildsOn);
  if (typeof buildsOn !== 'object' || buildsOn === null) throw new Error(`${where}: buildsOn is missing (one phrase for every need)`);
  for (const need of needRefs) {
    if (!isNonEmptyString(buildsOn[need])) throw new Error(`${where}: buildsOn has no phrase for the need "${need}"`);
  }
  for (const need of Object.keys(buildsOn)) {
    if (!needRefs.includes(need)) throw new Error(`${where}: buildsOn names "${need}", which is not a need of this topic (needs: ${needRefs.join(', ') || 'none'})`);
  }
  if (record.accuracyNotes !== undefined && !isNonEmptyString(record.accuracyNotes)) throw new Error(`${where}: accuracyNotes must be a non-empty string`);
  if (record.usesGravity !== undefined && typeof record.usesGravity !== 'boolean') throw new Error(`${where}: usesGravity must be true or false`);
  const lessonAims = record.lessonAims;
  if (lessonAims !== undefined) {
    if (typeof lessonAims !== 'object' || lessonAims === null || Array.isArray(lessonAims)) throw new Error(`${where}: lessonAims must be an object of lesson number to one line`);
    for (const [lesson, aim] of Object.entries(lessonAims)) {
      if (!/^[1-9]\d*$/.test(lesson) || !isNonEmptyString(aim)) throw new Error(`${where}: lessonAims entry "${lesson}" must be a lesson number and a non-empty line`);
    }
  }
}

/** Fails if a page that uses {page-facts} also writes one of the blocks the build generates. */
export function assertNoHandWrittenFactBlocks(html, slug) {
  for (const [marker, name] of GENERATED_BLOCK_MARKERS) {
    if (marker.test(html)) throw new Error(`${slug}: ${name} is generated from the topic's facts (topics/<id>.mjs); remove it from the page`);
  }
}

/** The "This page builds on ..." note, from the topic's needs (the list) and its buildsOn phrases (what each is for). */
function renderBuildsOn(topic, buildsOn, externalBookNames) {
  const items = [
    ...topic.needs.map((need) => ({ phrase: buildsOn[need], name: `${topic.titleOf(need)} in this course` })),
    ...topic.externalNeeds.map((need) => {
      const bookName = externalBookNames[need.ref.split(':')[0]] ?? need.bookLabel;
      const title = need.href ? `<a href="${need.href}">${need.title}</a>` : need.title;
      return { phrase: buildsOn[need.ref], name: `${bookName} ${title}` };
    }),
  ].map(({ name, phrase }) => `${name}, for ${phrase}`);
  if (items.length === 0) return '';
  const joined = items.length === 1
    ? items[0]
    : `${items.slice(0, -1).join(', on ')}, and on ${items[items.length - 1]}`;
  return `<div class="key"><p>This page builds on ${joined}. The warm-up shows you where to look if you have forgotten any of it.</p></div>`;
}

function renderMechanicsCalculator(calculator) {
  return calculator.byHand
    ? 'Everything on this page can be done by hand. The calculator on this page is a scientific one: use it to check your arithmetic.'
    : `The calculator on this page is a scientific one. Use it for ${calculator.use}. Keep the full values while you work, and round only the final answer.`;
}

/**
 * The wording of the calculator and accuracy paragraphs. A book gives its own in its config (`pageFacts.wording`);
 * this is the Mechanics book's, and the default, so a book that gives none is unchanged.
 * @typedef {{ calculatorHeading: string, renderCalculator: (calculator: { byHand?: boolean, use?: string }) => string, accuracyHeading: string, renderAccuracy: (facts: Record<string, unknown>) => string }} PageFactsWording
 * @type {PageFactsWording}
 */
export const MECHANICS_WORDING = {
  calculatorHeading: 'Calculator or by hand?',
  renderCalculator: renderMechanicsCalculator,
  accuracyHeading: 'Accuracy and units',
  renderAccuracy: (facts) => [
    facts.usesGravity === false ? ACCURACY_WITHOUT_GRAVITY : ACCURACY_WITH_GRAVITY,
    facts.accuracyNotes,
    TYPE_THE_NUMBER,
  ].filter(Boolean).join(' '),
};

/**
 * The blocks that open a topic page, in order: the roadmap, the prerequisites box, the "builds on" note, and the key
 * box (before you start, exam boards, calculator, the page's own notes, accuracy). This is the one template: a change
 * to the layout of every page that uses it is a change here.
 * @param {{ id: string, needs: string[], externalNeeds: { ref: string, title: string, bookLabel: string, href?: string }[] }} topic
 *   a graph topic (needs are this course's topic ids)
 */
export function renderPageFacts({ topic, facts, graph, firstLessonId, notesHtml, externalBookNames = {}, wording = MECHANICS_WORDING }) {
  const topicWithTitles = { ...topic, titleOf: (id) => graph.get(id).title };
  const notes = notesHtml.trim() === '' ? '' : `\n${notesHtml.trim()}`;
  return [
    '{roadmap}',
    renderPrereqs(topic.id, graph),
    renderBuildsOn(topicWithTitles, facts.buildsOn, externalBookNames),
    `<div class="key"><p><b>Before you start.</b> <a href="#${firstLessonId}">Skip to the lesson</a> if you are confident with the warm-up topics.</p>
    <p><b>Which exam boards need this?</b> ${facts.examBoards}</p>
    <p><b>${wording.calculatorHeading}</b> ${wording.renderCalculator(facts.calculator)}</p>${notes}
    <p><b>${wording.accuracyHeading}.</b> ${wording.renderAccuracy(facts)}</p></div>`,
  ].filter(Boolean).join('\n    ');
}

/**
 * Replace the {page-facts} ... {/page-facts} block of a page with the blocks generated from the topic's facts.
 * Returns the html unchanged when the page has no {page-facts}. Run after addHeadingIds (the skip link needs the first
 * lesson's id) and before renderRoadmap (which turns the {roadmap} this writes into the roadmap).
 */
export function expandPageFacts(html, { slug, topic, graph, externalBookNames, wording }) {
  return expandPageFactsAt(html, { slug, topic, graph, externalBookNames, wording, firstLessonId: findFirstLessonId(html) });
}

/** The id of the first lesson heading ("<h2 id=...>1. Name</h2>"), or undefined. */
export function findFirstLessonId(html) {
  return /<h2 id="([^"]+)">\s*1\./.exec(html)?.[1];
}

/** expandPageFacts with the first lesson's id given (for a caller whose html has no heading ids yet). */
export function expandPageFactsAt(html, { slug, topic, graph, externalBookNames, wording, firstLessonId }) {
  const start = html.indexOf(OPEN);
  if (start < 0) return html;
  const end = html.indexOf(CLOSE, start);
  if (end < 0) throw new Error(`${slug}: {page-facts} needs a closing {/page-facts}`);
  if (html.indexOf(OPEN, start + 1) >= 0) throw new Error(`${slug}: {page-facts} may be used once`);
  if (!topic) throw new Error(`${slug}: {page-facts} belongs on a topic page`);
  const notesHtml = html.slice(start + OPEN.length, end);
  assertNoHandWrittenFactBlocks(html, slug); // the notes between the markers too
  const needRefs = [...topic.needs, ...topic.externalNeeds.map((need) => need.ref)];
  validatePageFacts(topic.id, topic.facts, needRefs);
  if (!firstLessonId) throw new Error(`${slug}: {page-facts} needs a first lesson heading ("<h2>1. Name</h2>") to skip to`);
  const generated = renderPageFacts({ topic, facts: topic.facts, graph, firstLessonId, notesHtml, externalBookNames, wording });
  return html.slice(0, start) + generated + html.slice(end + CLOSE.length);
}
