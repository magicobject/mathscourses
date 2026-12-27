// The Beyond A-level course's sample practice papers: the registry checks, the page and answer-key renderers and the
// build step. scripts/build-beyond.mjs calls buildBeyondPapers() after the topic pages are built (the papers' links back
// into the course are resolved against those built pages). How to write a paper: docs/beyond-papers-authoring.md.
//
// A paper's source (src/pages/courses/beyond/papers/<id>.html) holds only its questions, written exactly like the
// questions on a topic page. The build writes everything else from the registry (src/book/beyond/papers.mjs): the
// heading, the facts line, the notice that the questions are made-up samples (with the real papers named in plain
// text, never linked), "Before you start", "How this paper works", and on an exam-conditions paper the timer and the
// "Check my paper" box, which public/js/beyond-paper.mjs brings to life.
//
// The pure functions are exported for test-unit/beyond-papers.test.mjs; only buildBeyondPapers reads and writes files.

import { readFileSync, writeFileSync, existsSync, mkdirSync, readdirSync } from 'node:fs';
import { dirname, join } from 'node:path';
import { pathToFileURL } from 'node:url';
import { NAV } from '../src/pages.config.mjs';
import { paperLength, renderFinishFirst } from '../src/book/beyond/route.mjs';
import { addQuestionIds, checkClosedAttributes, expandInline, addHeadingIds, renderAnswerKey, plainText } from './book-lib.mjs';
import { buildSearchIndex, renderSearchBox } from './book-search-lib.mjs';
import { loadShell, renderShell } from './page-shell.mjs';

export const PAPERS_SOURCE = 'src/pages/courses/beyond/papers';
const PAPER_ID = /^[a-z0-9]+(?:-[a-z0-9]+)*$/;
const NAMED = /\b(STEP|TMUA|MAT|Oxford|Cambridge|Imperial|Warwick|Durham|LSE|OCR|UAT-UK)\b/;
export const MC_OPTIONS = { least: 5, most: 8 };
const LETTERS = 'ABCDEFGH';
const STRAND_OF_PART = { 1: 'be-habits', 2: 'be-fluency', 3: 'be-logic', 4: 'be-step' };
// The words a student might type to find a paper (the search box).
const PAPER_SEARCH_WORDS = 'practice paper sample papers exam mock test timed questions past papers';

/**
 * Check the registry against the topic list. Throws on the first problem, naming the paper.
 * @param {readonly object[]} papers PAPERS from src/book/beyond/papers.mjs
 * @param {{ topics: { id: string }[], parts: Record<string, unknown>, kinds: Record<string, unknown>, styles: Record<string, unknown>, hasTopicPage: (id: string) => boolean }} context
 */
export function validatePapers(papers, { topics, parts, kinds, styles, hasTopicPage }) {
  const topicIds = new Set(topics.map((t) => t.id));
  const seen = new Set();
  const FIELDS = new Set(['id', 'title', 'kind', 'style', 'minutes', 'questions', 'parts', 'needs', 'summary', 'placeholder', 'choose']);
  for (const paper of papers) {
    const where = `beyond papers: "${paper.id}"`;
    for (const key of Object.keys(paper)) if (!FIELDS.has(key)) throw new Error(`${where} has an unknown field "${key}"`);
    if (typeof paper.id !== 'string' || !PAPER_ID.test(paper.id)) throw new Error(`${where}: the id must be lower-case words joined by hyphens`);
    if (seen.has(paper.id)) throw new Error(`${where} is listed twice`);
    seen.add(paper.id);
    if (topicIds.has(paper.id)) throw new Error(`${where} is also a topic id`);
    if (typeof paper.title !== 'string' || paper.title.trim() === '') throw new Error(`${where} has no title`);
    if (typeof paper.summary !== 'string' || paper.summary.trim() === '') throw new Error(`${where} has no summary`);
    if (NAMED.test(`${paper.title} ${paper.summary}`)) throw new Error(`${where}: the title and summary name no test, board or university (owner decision, 19 Dec 2026)`);
    if (!(paper.kind in kinds)) throw new Error(`${where}: kind must be one of ${Object.keys(kinds).join(', ')}`);
    if (!(paper.style in styles)) throw new Error(`${where}: style must be one of ${Object.keys(styles).join(', ')}`);
    if (!Number.isInteger(paper.minutes) || paper.minutes < 1 || paper.minutes > 240) throw new Error(`${where}: minutes must be a whole number from 1 to 240`);
    if (!Number.isInteger(paper.questions) || paper.questions < 1) throw new Error(`${where}: questions must be a positive whole number`);
    if (!Array.isArray(paper.parts) || paper.parts.length === 0) throw new Error(`${where}: parts must list at least one part`);
    for (const part of paper.parts) if (!(String(part) in parts)) throw new Error(`${where}: part ${part} is not a part of the course`);
    if (!Array.isArray(paper.needs) || paper.needs.length === 0) throw new Error(`${where}: needs must list the pages to finish first`);
    for (const need of paper.needs) {
      if (!topicIds.has(need)) throw new Error(`${where} needs unknown topic "${need}"`);
      if (!hasTopicPage(need)) throw new Error(`${where} needs "${need}", which has no page yet`);
    }
    if ('placeholder' in paper && paper.placeholder !== true) throw new Error(`${where}: placeholder is either true or left out`);
    if ('choose' in paper) {
      const { answer, from, ...other } = paper.choose ?? {};
      if (paper.style !== 'long') throw new Error(`${where}: choose is for a long-question paper only`);
      if (Object.keys(other).length || !Number.isInteger(answer) || !Number.isInteger(from) || answer < 1 || answer > from || from > paper.questions) {
        throw new Error(`${where}: choose is { answer, from }: answer any "answer" of "from" questions, whole numbers with 1 <= answer <= from <= questions`);
      }
    }
  }
}

/** The h2 and h3 headings of a built page (or a source after addHeadingIds): id, plain text and lesson number. */
export function sectionsOf(html) {
  return [...html.matchAll(/<h([23]) id="([^"]+)"[^>]*>([\s\S]*?)<\/h\1>/g)].map((m) => {
    const text = m[3].replace(/<[^>]+>/g, ' ').replace(/\s+/g, ' ').trim();
    const number = /^(\d+)\.\s/.exec(text)?.[1];
    return { level: Number(m[1]), id: m[2], text, number: number ? Number(number) : null };
  });
}

/**
 * Resolve the body of a {see:...} link: "topic-id", "topic-id#N" (the lesson section numbered N) or "topic-id#s-id"
 * (a heading id), optionally followed by "|link text". Throws when the page or the section does not exist.
 * @param {string} body the text between "{see:" and "}"
 * @param {{ titleOf: (id: string) => string | undefined, sectionsOfTopic: (id: string) => ReturnType<typeof sectionsOf> | undefined }} pages
 * @returns {{ topic: string, id: string | null, href: string, text: string }} href is relative to the papers folder
 */
export function resolveSee(body, { titleOf, sectionsOfTopic }) {
  const [target, label] = body.split('|');
  const found = /^([a-z0-9-]+)(?:#([a-z0-9-]+))?$/.exec(target.trim());
  if (!found) throw new Error(`{see:${body}}: write {see:topic-id}, {see:topic-id#2} or {see:topic-id#s-heading-id}`);
  const [, topic, anchor] = found;
  const title = titleOf(topic);
  const sections = sectionsOfTopic(topic);
  if (!title || !sections) throw new Error(`{see:${body}}: "${topic}" is not a live topic page of this course`);
  if (!anchor) return { topic, id: null, href: `../${topic}.html`, text: label?.trim() || title };
  const matches = /^\d+$/.test(anchor)
    ? sections.filter((s) => s.level === 2 && s.number === Number(anchor))
    : sections.filter((s) => s.id === anchor);
  if (matches.length !== 1) throw new Error(`{see:${body}}: ${topic}.html has ${matches.length === 0 ? 'no' : 'more than one'} ${/^\d+$/.test(anchor) ? `lesson section numbered ${anchor}` : `heading with the id "${anchor}"`}`);
  return { topic, id: matches[0].id, href: `../${topic}.html#${matches[0].id}`, text: label?.trim() || `${title}: ${matches[0].text}` };
}

/** Replace every {see:...} with a link back into the course. */
export function expandSee(html, pages) {
  return html.replace(/\{see:([^{}]+)\}/g, (_, body) => {
    const link = resolveSee(body, pages);
    return `<a class="see-course" href="${link.href}">${link.text}</a>`;
  });
}

/**
 * The long questions of a paper with "choose": each h3 heading ("Question 1 (20 marks)") and the parts (one
 * <div class="q"> each) under it, up to the next h3. `stated` is the mark total the heading states, or null.
 */
export function questionGroupsOfPaper(html) {
  return html.split(/(?=<h3[\s>])/).filter((chunk) => chunk.startsWith('<h3')).map((chunk) => {
    const heading = /^<h3[^>]*>([\s\S]*?)<\/h3>/.exec(chunk)?.[1].replace(/<[^>]+>/g, '').trim() ?? '';
    const parts = questionsOfPaper(chunk);
    return { heading, stated: Number(/\((\d+) marks\)/.exec(heading)?.[1] ?? NaN), marks: parts.reduce((sum, q) => sum + q.marks, 0), parts: parts.length };
  });
}

/** True when a paper to choose from sets its long questions in parts (one <div class="q"> a part), not as whole questions. */
const isInParts = (paper) => Boolean(paper.choose) && paper.questions > paper.choose.from;

// A part of a long question starts its text with its label: <p class="qtext"><b>(ii)</b> ...
const PART_LABEL = /<div class="q"([^>]*)>\s*<p class="qtext"><b>\(([ivx]+)\)<\/b>/;

/**
 * On a paper with "choose", give every part its question number and label (data-question="2" data-part="2(ii)"), so
 * the page numbers the parts by question (public/js/book.mjs, public/js/beyond-paper.mjs) instead of 1 to 16.
 */
export function labelParts(html) {
  let question = 0;
  return html.split(/(?=<h3[\s>])/).map((chunk) => {
    if (!chunk.startsWith('<h3')) return chunk;
    question += 1;
    return chunk.replace(new RegExp(PART_LABEL.source, 'g'), (whole, attrs, label) => whole.replace(`<div class="q"${attrs}>`, `<div class="q"${attrs} data-question="${question}" data-part="${question}(${label})">`));
  }).join('');
}

/** Each question of a paper source: its opening tag's attributes and its whole block. */
export function questionsOfPaper(html) {
  return html.split(/(?=<div class="q"[\s>])/).filter((part) => part.startsWith('<div class="q"')).map((block) => {
    const opening = block.slice(0, block.indexOf('>') + 1);
    const attr = (name) => new RegExp(`\\s${name}="([^"]*)"`).exec(opening)?.[1];
    const options = /<ul class="options">([\s\S]*?)<\/ul>/.exec(block)?.[1];
    return {
      block,
      type: attr('data-type') ?? 'typed',
      marks: Number(attr('data-marks') ?? 0),
      ladder: /<ol class="ladder">([\s\S]*?)<\/ol>/.exec(block)?.[1] ?? null,
      options: options === undefined ? null : [...options.matchAll(/<li\b([^>]*)>([\s\S]*?)<\/li>/g)].map((m) => ({
        correct: /\sdata-correct\b/.test(m[1]),
        why: /\sdata-why="([^"]*)"/.exec(m[1])?.[1] ?? null,
        html: m[2],
      })),
      solution: /<div class="solution">([\s\S]*)<\/div>\s*<\/div>\s*$/.exec(block.trimEnd())?.[1] ?? /<div class="solution">([\s\S]*?)<\/div>/.exec(block)?.[1] ?? null,
    };
  });
}

/**
 * The source split at its worked solutions. `outside` is everything that is not inside a properly closed
 * <div class="solution"> (divs nest, so their depth is counted). A solution that never closes, or that only closes after
 * the next question has started, is `unclosed`: nothing of it is treated as inside, so a sketch cannot hide behind it.
 */
function splitAtSolutions(source) {
  const marker = '<div class="solution">';
  let outside = '';
  let unclosed = false;
  let from = 0;
  for (let start = source.indexOf(marker); start >= 0; start = source.indexOf(marker, from)) {
    const tags = /<div\b|<\/div>/g;
    tags.lastIndex = start;
    let depth = 0;
    let end = -1;
    for (let tag = tags.exec(source); tag; tag = tags.exec(source)) {
      depth += tag[0] === '</div>' ? -1 : 1;
      if (depth === 0) { end = tags.lastIndex; break; }
    }
    if (end < 0 || /<div class="q[" ]/.test(source.slice(start, end))) {
      unclosed = true;
      outside += source.slice(from, start + marker.length);
      from = start + marker.length;
    } else {
      outside += source.slice(from, start);
      from = end;
    }
  }
  return { outside: outside + source.slice(from), unclosed };
}

/** The source with every properly closed worked solution removed. */
export function withoutSolutions(source) {
  return splitAtSolutions(source).outside;
}

const FIGURE_TOKEN = /\{fig:([a-z0-9-]+)\}/g;

/** The drawn figures of one paper (src/book/beyond/figures/<paper-id>.mjs), or none when it has no such file. */
export async function loadPaperFigures(root, paperId) {
  const file = join(root, 'src/book/beyond/figures', `${paperId}.mjs`);
  if (!existsSync(file)) return {};
  const { FIGURES = {} } = await import(pathToFileURL(file).href);
  const stranger = Object.keys(FIGURES).find((id) => !id.startsWith(`${paperId}-`));
  if (stranger) throw new Error(`beyond papers figures/${paperId}.mjs: "${stranger}" must start with "${paperId}-"`);
  return FIGURES;
}

/** Replace every {fig:...} with its drawing. An unknown id throws, so the build fails. */
export function expandPaperFigures(html, figures, where) {
  return html.replace(FIGURE_TOKEN, (_, id) => {
    if (!Object.hasOwn(figures, id)) throw new Error(`${where}: unknown figure "${id}"`);
    return figures[id]();
  });
}

/**
 * The rules every paper source keeps, by kind and style (docs/beyond-papers-authoring.md). Returns a list of faults
 * (empty when the paper is right); the build fails on any, and the unit test runs the same check.
 *  - every paper: the registry's question count; no h1 or h2 (the build writes those); no link that leaves the site;
 *    a worked solution on every question that names the habit ("Habit:") and links back ({see:...}); a sketch
 *    ({fig:...}) only inside a worked solution, never in a question or a clue;
 *  - style mc: every question is multiple choice with 5 to 8 options, exactly one marked data-correct, a data-why on
 *    every other one, and the solution ends with "Answer:" and the correct letter;
 *  - style long: every question is a written answer (data-type="show") with data-marks and a mark scheme of that many marks;
 *  - kind guided: a "Help, I'm stuck!" ladder on every question with at least one {see:...} link back into the course;
 *  - kind open (exam conditions): no ladder on any question, and no wrong-answer messages (nothing shows until the
 *    student checks the whole paper). This is the formal exemption from the ladder rule, keyed on the registry's kind.
 * @param {string} source the paper's source html
 * @param {{ id: string, kind: string, style: string, questions: number }} paper
 */
export function paperFaults(source, paper) {
  const faults = [];
  const questions = questionsOfPaper(source);
  if (questions.length !== paper.questions) faults.push(`has ${questions.length} questions, but the registry says ${paper.questions}`);
  if (/<h[12][\s>]/.test(source)) faults.push('has an h1 or h2: the build writes those; use h3 for a group of questions');
  if (/\shref="(?:[a-z]+:|\/\/)/i.test(source)) faults.push('links outside the site');
  // The sketch check reads the raw text, so it must read it as a browser does: no comments, and divs written one way only.
  if (source.includes('<!--')) faults.push('has an HTML comment: take it out');
  if ((source.match(/<\/?div\b[^>]*>?/gi) ?? []).some((tag) => !/^(<div[\s>]|<\/div>$)/.test(tag))) faults.push('has a div tag not written as <div ...> or </div>');
  const { outside, unclosed } = splitAtSolutions(source);
  if (unclosed) faults.push('has a worked solution that is not closed before the next question (a missing </div>)');
  if (outside.includes('{fig:')) faults.push('has a {fig:} outside a worked solution: a sketch may only sit inside <div class="solution">');
  if (isInParts(paper)) {
    // A long-question paper in parts that the student chooses from: every part sits under its question's h3, which states its marks.
    const groups = questionGroupsOfPaper(source);
    if (/<div class="q"[\s>]/.test(source.split(/<h3[\s>]/)[0])) faults.push('has a part before the first question heading (h3)');
    if (groups.length !== paper.choose.from) faults.push(`has ${groups.length} question headings (h3), but choose.from is ${paper.choose.from}`);
    const unlabelled = questions.findIndex((q) => !PART_LABEL.test(q.block));
    if (unlabelled >= 0) faults.push(`part ${unlabelled + 1} must start its text with its label, such as <b>(i)</b>`);
    for (const group of groups) {
      if (group.parts === 0) faults.push(`"${group.heading}" has no parts`);
      else if (group.stated !== group.marks) faults.push(`"${group.heading}" must say "(${group.marks} marks)", the total of its parts`);
    }
  }
  questions.forEach((q, i) => {
    const n = `question ${i + 1}`;
    if (!q.solution) faults.push(`${n} has no worked solution`);
    else {
      if (!/<b>Habit:<\/b>/.test(q.solution)) faults.push(`${n}: the solution must name the habit ("<b>Habit:</b> ...")`);
      if (!/\{see:[^{}]+\}/.test(q.solution)) faults.push(`${n}: the solution must link back into the course with {see:...}`);
    }
    if (paper.style === 'mc') {
      if (q.type !== 'mc' || !q.options) faults.push(`${n} must be multiple choice (data-type="mc" with <ul class="options">)`);
      else {
        if (q.options.length < MC_OPTIONS.least || q.options.length > MC_OPTIONS.most) faults.push(`${n} has ${q.options.length} options: a paper's multiple-choice question has ${MC_OPTIONS.least} to ${MC_OPTIONS.most}`);
        const right = q.options.filter((o) => o.correct);
        if (right.length !== 1) faults.push(`${n} has ${right.length} options marked data-correct: it needs exactly one`);
        if (q.options.some((o) => !o.correct && !o.why)) faults.push(`${n}: every wrong option needs a data-why saying which slip gives it`);
        if (q.options.some((o) => o.correct && o.why)) faults.push(`${n}: the correct option has a data-why`);
        const letter = LETTERS[q.options.findIndex((o) => o.correct)];
        if (right.length === 1 && q.solution && !new RegExp(`<b>Answer:</b> ${letter}\\b`).test(q.solution)) faults.push(`${n}: the solution must say "<b>Answer:</b> ${letter}"`);
      }
    } else if (paper.style === 'long') {
      if (q.type !== 'show') faults.push(`${n} must be a written answer (data-type="show")`);
      const scheme = /<ul class="markscheme">([\s\S]*?)<\/ul>/.exec(q.solution ?? '')?.[1];
      const items = scheme ? (scheme.match(/<li>/g) ?? []).length : 0;
      if (!q.marks) faults.push(`${n} needs data-marks`);
      else if (items !== q.marks) faults.push(`${n} is worth ${q.marks} marks but its mark scheme has ${items}`);
    }
    if (paper.kind === 'guided') {
      if (!q.ladder) faults.push(`${n} needs a "Help, I'm stuck!" ladder (<ol class="ladder">)`);
      else if (!/\{see:[^{}]+\}/.test(q.ladder)) faults.push(`${n}: at least one clue must link back into the course with {see:...}`);
    } else if (paper.kind === 'open') {
      if (q.ladder) faults.push(`${n} has a ladder, but an exam-conditions paper has no clues`);
      if (/<ul class="wrong">/.test(q.block)) faults.push(`${n} has wrong-answer messages, but an exam-conditions paper gives no feedback until it is checked`);
    }
  });
  return faults;
}

/**
 * Letter the options of every multiple-choice question (A to H, in the written order) and fix that order, so a worked
 * solution can say "option C". The letter is part of the option's text, so it is read out and printed with it.
 */
export function letterOptions(html) {
  return html.replace(/(<div class="q"[^>]*\sdata-type="mc")([^>]*>[\s\S]*?<ul class="options">)([\s\S]*?)(<\/ul>)/g, (_, open, rest, items, close) => {
    let n = 0;
    const lettered = items.replace(/<li\b([^>]*)>/g, (whole, attrs) => `<li${attrs}><span class="opt-letter">${LETTERS[n++]}</span> `);
    return `${open} data-fixed-order${rest}${lettered}${close}`;
  });
}

/** The notice near the top of every paper: made-up samples, which test they imitate (in the body only), and the real papers. */
export function renderNotice(paper, styles) {
  const style = styles[paper.style];
  const made = paper.kind === 'open'
    ? `<p><b>These are made-up sample questions.</b> They were written for this course to add to the real thing, not to replace it. For real practice, use ${style.realPapers}, and time yourself on those too.</p>`
    : `<p><b>These are made-up sample questions,</b> written for this course to practise the habits with help at hand. For real practice, use ${style.realPapers}.</p>`;
  return `<div class="key paper-notice">\n      ${made}\n      <p>${style.imitates}</p>\n    </div>`;
}

const plural = (n, word) => `${n} ${word}${n === 1 ? '' : 's'}`;

/** The whole page content (the <main> element) for one paper. */
export function renderPaperPage(paper, body, { kinds, styles, titleOf }) {
  const strand = STRAND_OF_PART[paper.parts[0]] ?? 'be-habits';
  const kind = kinds[paper.kind];
  const needs = paper.needs.map((id) => `<li><a href="../${id}.html">${titleOf(id)}</a></li>`).join('\n        ');
  const choose = paper.choose
    ? `\n        <li>There are ${paper.choose.from} questions. Answer any ${paper.choose.answer} of them.${isInParts(paper) ? ' Each question is in parts that build, so read all its parts before you start: an early part is often the tool for a later one.' : ''}</li>`
    : '';
  const feedbackLine = paper.style === 'long'
    ? '<li>Write each part on paper first. Then press &ldquo;I have written my answer&rdquo; to see the model answer and the mark scheme, and tick each mark you earned.</li>'
    : '<li>You are told at once whether an answer is right. A wrong answer gets a message about the slip that usually gives it.</li>';
  const how = paper.kind === 'guided'
    ? `<ul class="tick">${choose}
        <li>Try each question before you ask for help. When you are stuck, press &ldquo;Give me a clue&rdquo;: each clue is a small step, and most of them link back to the part of the course that teaches the idea.</li>
        ${feedbackLine}
        <li>Every worked solution names the habit it uses, the trap to avoid and what the question was testing.</li>
      </ul>`
    : `<ul class="tick">${choose}
        <li>Work as you would in the exam: on paper, with no calculator, no clues and no notes.</li>
        <li>Nothing is marked until you press &ldquo;Check my paper&rdquo; at the end. Then you see your score, the right answers and a full worked solution for every question.</li>
        <li>The timer is optional. It runs on this device only, you can pause it, and nothing is sent anywhere. Once started, the clock stays at the top of the screen, beside the count of questions you have answered.</li>${paper.style === 'long' ? '\n        <li>You mark your written answers yourself, against the mark scheme that appears when you check: tick each mark you earned.</li>' : ''}
      </ul>`;
  const noScript = paper.kind === 'open'
    ? '\n    <noscript><p class="note-box paper-noscript">This paper needs JavaScript to hide its answers. JavaScript is off, so the answers and the worked solutions are shown below, under each question. Cover them while you work.</p></noscript>'
    : '';
  const timer = paper.kind === 'open'
    ? `\n    <div class="paper-timer" data-paper-timer>\n      <h3>Timer (optional)</h3>\n      <p>This paper is meant to take ${plural(paper.minutes, 'minute')}. Start the timer when you are ready, or work without one.</p>\n    </div>`
    : '';
  const check = paper.kind === 'open'
    ? `\n    <div class="paper-check" data-paper-check>\n      <h3>Finished?</h3>\n      <p>When you have answered every question you can, check your paper to see your score, the answers and the worked solutions.</p>\n    </div>`
    : '';
  // The source ends with "What to do next", which belongs after the results: the check box goes in front of it.
  const [questions, whatNext] = body.trim().split(/(?=<div class="key paper-next">)/);
  const progress = paper.kind === 'guided' ? '\n      <p class="progress-line" data-topic-progress aria-live="polite"></p>' : '';
  return `<main class="book strand-${strand} paper-page" data-book-page="paper" data-topic="paper-${paper.id}" data-paper-id="${paper.id}" data-paper-kind="${paper.kind}" data-paper-style="${paper.style}" data-paper-minutes="${paper.minutes}"${paper.choose ? ` data-paper-answer="${paper.choose.answer}" data-paper-from="${paper.choose.from}"` : ''}>
<section class="hero book-hero">
  <div class="wrap" style="grid-template-columns:1fr;">
    <div>
      <span class="eyebrow">Practice paper &middot; ${kind.name}</span>
      <h1>${paper.title}</h1>
      <p class="lead">${paper.summary}</p>
      <p class="paper-facts">${kind.plain} &middot; ${paperLength(paper).replace(', ', ' &middot; ')} &middot; ${styles[paper.style].name} &middot; about ${plural(paper.minutes, 'minute')}</p>${progress}
    </div>
  </div>
</section>

<section>
  <div class="wrap narrow">
    <nav class="crumbs" aria-label="Breadcrumb"><a href="../index.html">Beyond A-level Course</a> <span aria-hidden="true">/</span> <a href="../index.html#practice-papers">Practice papers</a> <span aria-hidden="true">/</span> <span>${paper.title}</span></nav>
    ${renderNotice(paper, styles)}
    <h2>Before you start</h2>
    <p>This paper uses these pages of the course. Finish them first:</p>
    <ul>
        ${needs}
    </ul>
    <h2>How this paper works</h2>
    ${how}
  </div>
</section>

<section class="paper-questions">
  <div class="wrap narrow">
    <h2>The questions</h2>${noScript}${timer}
${questions.trim()}${check}${whatNext ? `\n${whatNext}` : ''}
  </div>
</section>
</main>`;
}

/** The "Practice papers" list on the hub ({practice-papers}). Links are relative to the hub. */
export function renderPapersList(papers, { kinds, styles, titleOf }) {
  if (papers.length === 0) return '<p>No practice papers yet.</p>';
  const items = papers.map((paper) => {
    const needs = paper.needs.map((id) => ({ title: titleOf(id), href: `${id}.html` }));
    const sample = paper.placeholder ? ' <span class="soon">short sample</span>' : '';
    return `<li><a href="papers/${paper.id}.html">${paper.title}</a> <span class="chip paper-chip">${kinds[paper.kind].name}</span>${sample}<br>
          <span class="paper-line">${kinds[paper.kind].plain}: ${paperLength(paper)}, ${styles[paper.style].name}, about ${plural(paper.minutes, 'minute')}.</span>${renderFinishFirst(needs)}</li>`;
  }).join('\n        ');
  return `<ul class="year-list paper-list" aria-label="Practice papers">\n        ${items}\n      </ul>`;
}

/** The answer key's source: each option's letter written "C:" so the key's answer column reads "C: 8". */
const keySource = (html) => html.replace(/<span class="opt-letter">([A-H])<\/span>\s*/g, '$1: ');

/**
 * Build every paper page, its answer key and its search entries. Run after the topic pages are built.
 * @returns {{ built: string[] }}
 */
export async function buildBeyondPapers({ root, papers, kinds, styles, topics, parts, glossary, strands, extraCss }) {
  const label = 'beyond papers';
  const topicIds = topics.map((t) => t.id);
  const builtTopic = (id) => join(root, 'public', 'courses', 'beyond', `${id}.html`);
  const hasTopicPage = (id) => topicIds.includes(id) && existsSync(join(root, 'src/pages/courses/beyond', `${id}.html`));
  validatePapers(papers, { topics, parts, kinds, styles, hasTopicPage });

  const sourceFolder = join(root, PAPERS_SOURCE);
  const files = existsSync(sourceFolder) ? readdirSync(sourceFolder).filter((f) => f.endsWith('.html')).map((f) => f.replace(/\.html$/, '')) : [];
  const orphan = files.find((id) => !papers.some((p) => p.id === id));
  if (orphan) throw new Error(`${label}: ${PAPERS_SOURCE}/${orphan}.html has no entry in src/book/beyond/papers.mjs`);

  const titleOf = (id) => topics.find((t) => t.id === id)?.title;
  const sectionCache = new Map();
  const pages = {
    titleOf: (id) => (hasTopicPage(id) ? titleOf(id) : undefined),
    sectionsOfTopic: (id) => {
      if (!hasTopicPage(id) || !existsSync(builtTopic(id))) return undefined;
      if (!sectionCache.has(id)) sectionCache.set(id, sectionsOf(readFileSync(builtTopic(id), 'utf8')));
      return sectionCache.get(id);
    },
  };
  const glossaryById = new Map(glossary.map((g) => [g.id, g]));
  const shell = loadShell(root);
  const searchPages = [];
  const built = [];

  for (const paper of papers) {
    const where = `${label} ${paper.id}`;
    const file = join(sourceFolder, `${paper.id}.html`);
    if (!existsSync(file)) throw new Error(`${where}: no source file ${PAPERS_SOURCE}/${paper.id}.html`);
    const source = readFileSync(file, 'utf8');
    checkClosedAttributes(source, where);
    // Maths or a link inside an attribute (data-why, data-if ...) would put markup and quotes inside the quotes and break the page.
    const inAttribute = source.match(/[\w-]+="[^"]*\{(?:md?|see):[^"]*"/);
    if (inAttribute) throw new Error(`${where}: maths or {see:} inside an attribute (use plain text and entities there): ${inAttribute[0].slice(0, 80)}`);
    const faults = paperFaults(source, paper);
    if (faults.length) throw new Error(`${where}:\n  ${faults.join('\n  ')}`);

    const slug = `courses/beyond/papers/${paper.id}`;
    let body = letterOptions(addQuestionIds(source, `paper-${paper.id}`));
    if (isInParts(paper)) body = labelParts(body);
    body = expandSee(body, pages);
    let content = renderPaperPage(paper, body, { kinds, styles, titleOf });
    content = addHeadingIds(content);
    content = expandInline(content, { glossaryById, page: slug })
      .replaceAll('href="glossary.html#', 'href="../glossary.html#'); // a term links to the glossary one folder up
    content = expandPaperFigures(content, await loadPaperFigures(root, paper.id), where);
    const leftover = content.match(/\{(?:see|term|frac|m|md|fig):/);
    if (leftover) throw new Error(`${where}: unexpanded shorthand ${leftover[0]}`);
    content = content.replace('<main class="book', '<main id="main" tabindex="-1" data-book-id="beyond" data-audio="off" class="book');

    const title = `${paper.title} | Practice paper | Beyond A-level Course | Maths Courses`;
    const merged = {
      slug, title, description: paper.summary, base: '../../../', active: null, extraCss,
      preloadFonts: ['fonts/source-sans-3-latin-700-normal.woff2'],
      extraBootScripts: ['js/book-boot.js'],
      extraModuleScripts: ['js/book.mjs', 'js/book-search-ui.mjs', ...(paper.kind === 'open' ? ['js/beyond-paper.mjs'] : [])],
    };
    write(root, slug, renderShell({ shell, nav: NAV, merged, content, isBook: true, searchBox: renderSearchBox(merged.base, 'courses/beyond') }));
    built.push(slug);

    // The answer key: generated, noindex and out of the sitemap, like a topic's.
    const keySlug = `courses/beyond/key/papers/${paper.id}`;
    const keyContent = renderAnswerKey({ id: paper.id, title: paper.title }, keySource(expandSee(letterOptions(source), pages)).replace(FIGURE_TOKEN, ''), {
      openHref: `../../papers/${paper.id}.html`, backHref: '../../index.html', backText: 'Back to the course', bookId: 'beyond',
    }).replace('<main class="book', '<main id="main" tabindex="-1" class="book');
    const keyMerged = {
      slug: keySlug, base: '../../../../', robots: 'noindex, nofollow', active: null, extraCss,
      title: `${paper.title}: answer key | Beyond A-level Course | Maths Courses`,
      description: `Answers and worked solutions for every question on the practice paper ${paper.title}.`,
      preloadFonts: ['fonts/source-sans-3-latin-700-normal.woff2'], extraBootScripts: ['js/book-boot.js'], extraModuleScripts: ['js/book.mjs', 'js/book-search-ui.mjs'],
    };
    write(root, keySlug, renderShell({ shell, nav: NAV, merged: keyMerged, content: keyContent, isBook: true, searchBox: renderSearchBox(keyMerged.base, 'courses/beyond') }));
    built.push(keySlug);

    searchPages.push({
      href: `papers/${paper.id}.html`,
      title: plainText(paper.title),
      kind: 'Page',
      sub: 'Practice paper',
      snippet: paper.summary,
      sections: false,
      aliases: `${PAPER_SEARCH_WORDS} ${kinds[paper.kind].name} ${styles[paper.style].name}`,
      html: content,
    });
  }

  // Add the papers to the course's search index (written by the topic build just before this).
  const indexFile = join(root, 'public/courses/beyond/search-index.json');
  const index = JSON.parse(readFileSync(indexFile, 'utf8'));
  const extra = buildSearchIndex({ pages: searchPages, glossary: [], strands, glossaryHref: 'glossary.html', synonyms: {} });
  writeFileSync(indexFile, JSON.stringify([...index, ...extra]));
  console.log(`built ${papers.length} Beyond practice papers and their answer keys (${extra.length} search entries)`);
  return { built };
}

function write(root, slug, html) {
  const outFile = join(root, 'public', `${slug}.html`);
  mkdirSync(dirname(outFile), { recursive: true });
  writeFileSync(outFile, html);
  console.log(`built public/${slug}.html`);
}
