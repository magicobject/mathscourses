// Pure helpers for the GCSE teacher lesson plans (public/courses/gcse/lessons/). No file I/O here, so
// test-unit/lessons.test.mjs can exercise every function directly. Plan: docs/gcse-lesson-plans-plan.md.
//
// A lesson plan is generated from three things that already exist: the topic page's own source (its sections,
// question numbers, wrong-answer messages and "I can" list), the topic graph (needs and derived unlocks) and the
// topic's "I want to know more" entry. Only src/book/lessons.mjs is written by hand: how a topic splits into
// lessons, plus a hook and teacher notes for each.

import { addHeadingIds, countQuestions, escapeAttr, plainText, strandClass } from './book-lib.mjs';
import { INTERNATIONAL_ONLY_LABEL } from './international-only.mjs';
import { SITE_HOST } from '../site.config.mjs';
import { parseRanges } from '../public/js/book-ranges.mjs';

/** Minutes for each part of a 60-minute lesson (docs/gcse-lesson-plans-plan.md). */
export const LESSON_MINUTES = Object.freeze({ starter: 10, main: 35, plenary: 15 });

const esc = (text) => String(text).replaceAll('&', '&amp;').replaceAll('<', '&lt;').replaceAll('>', '&gt;');
const RANGE_LIST = /^\d{1,4}(-\d{1,4})?(,\d{1,4}(-\d{1,4})?)*$/;
const MOST_MISCONCEPTIONS = 6;
// "Right value, but it can be simplified." is a nudge about form, not a slip in the maths.
const ONLY_A_NUDGE_ABOUT_FORM = /^(right value|correct)/i;

// ---------- reading a topic page ----------

/**
 * @typedef {{ n: number, stem: string, wrong: string[] }} QuestionOutline
 * @typedef {{ id: string, title: string, isHigher: boolean, steps: string[], keyIdea: string, firstQuestion: number, lastQuestion: number, questions: QuestionOutline[] }} SectionOutline
 * @typedef {{ questionCount: number, sections: SectionOutline[], checklist: string[] }} PageOutline
 */

const titleWithoutChip = (inner) => plainText(inner.replace(/<span class="chip[^"]*">[\s\S]*?<\/span>/g, ''));

const COLUMN_VECTOR = /<span role="img" aria-label="column vector[^"]*"[^>]*>\s*<span aria-hidden="true">([\s\S]*?)<\/span>\s*<span aria-hidden="true">([\s\S]*?)<\/span>\s*<\/span>/g;

/** Page source whose stacked column vectors still read as vectors once the layout is gone: "(4 over -1)". */
export const spellVectors = (html) => html.replace(COLUMN_VECTOR, '($1 over $2)');

/** The wrong-answer messages of one question: its "wrong" list and the reasons behind its wrong choices. */
function wrongMessagesOf(questionHtml) {
  const fromTypedAnswers = [...questionHtml.matchAll(/<li data-if="[^"]*">([\s\S]*?)<\/li>/g)].map((m) => plainText(m[1]));
  const fromChoices = [...questionHtml.matchAll(/<li data-why="([^"]*)"/g)].map((m) => plainText(m[1]));
  return [...fromTypedAnswers, ...fromChoices].filter(Boolean);
}

/** The wrong answers a teacher can expect to one question, each with what to say back: [{ answer, reply }]. */
function responsesOf(questionHtml) {
  const choices = [...questionHtml.matchAll(/<li data-why="([^"]*)"[^>]*>([\s\S]*?)<\/li>/g)].map((m) => ({ answer: plainText(m[2]), reply: plainText(m[1]) }));
  const typed = [...questionHtml.matchAll(/<li data-if="([^"]*)">([\s\S]*?)<\/li>/g)].map((m) => ({ answer: plainText(m[1].split(';')[0]), reply: plainText(m[2]) }));
  return [...choices, ...typed].filter((r) => r.answer && r.reply && !ONLY_A_NUDGE_ABOUT_FORM.test(r.reply));
}

/** What a question asks, as plain text without its "[2 marks]" prefix (as the answer key reads it), or ''. */
const questionStemOf = (questionHtml) => plainText(/<p class="qtext"[^>]*>([\s\S]*?)<\/p>/.exec(questionHtml)?.[1] ?? '').replace(/^\[\d+ marks?\]\s*/, '');

const LONGEST_STEM = 120;

/** The start of a question's text, cut at a word and marked with an ellipsis when it runs past LONGEST_STEM characters. */
export function shortStem(text) {
  if (text.length <= LONGEST_STEM) return text;
  const cut = text.slice(0, LONGEST_STEM);
  const lastSpace = cut.lastIndexOf(' ');
  return `${(lastSpace > 0 ? cut.slice(0, lastSpace) : cut).replace(/[\s,;:]+$/, '')}\u2026`;
}

const listItems = (html) => [...html.matchAll(/<li[^>]*>([\s\S]*?)<\/li>/g)].map((m) => plainText(m[1])).filter(Boolean);

/** The topic's "Explain the idea" prompt and checklist (each point naming the section that teaches it), or null. */
function explainOf(sectionHtml) {
  const prompt = plainText(/<p class="explain-prompt">([\s\S]*?)<\/p>/.exec(sectionHtml)?.[1] ?? '');
  if (!prompt) return null;
  const list = /<ul class="explain-points">([\s\S]*?)<\/ul>/.exec(sectionHtml)?.[1] ?? '';
  const points = [...list.matchAll(/<li>([\s\S]*?)<a class="explain-back" href="#([^"]+)"/g)].map((m) => ({ text: plainText(m[1]), back: m[2] }));
  return { prompt, points };
}

/**
 * The sections (every h2), question numbers, wrong-answer messages and "I can" list of a topic page's source.
 * Heading ids are the ones the build gives the page (addHeadingIds), so a lesson can link to them.
 * @returns {PageOutline}
 */
export function outlineTopicPage(raw) {
  const source = addHeadingIds(spellVectors(raw));
  const heads = [...source.matchAll(/<h2 id="([^"]+)">([\s\S]*?)<\/h2>/g)];
  const sections = heads.map((head, i) => {
    const html = source.slice(head.index, i + 1 < heads.length ? heads[i + 1].index : source.length);
    const questionsBefore = countQuestions(source.slice(0, head.index));
    const questionHtml = html.split(/(?=<div class="q")/).filter((part) => part.startsWith('<div class="q"'));
    return {
      id: head[1],
      title: titleWithoutChip(head[2]),
      isHigher: head[2].includes('chip-higher'),
      steps: [...html.matchAll(/<h3[^>]*>([\s\S]*?)<\/h3>/g)].map((m) => titleWithoutChip(m[1])),
      keyIdea: plainText(/<div class="key">\s*<p>([\s\S]*?)<\/p>/.exec(html)?.[1] ?? ''),
      firstQuestion: questionsBefore + 1,
      lastQuestion: questionsBefore + questionHtml.length,
      questions: questionHtml.map((part, k) => ({ n: questionsBefore + k + 1, stem: questionStemOf(part), wrong: wrongMessagesOf(part), responses: responsesOf(part) })),
      html,
    };
  });
  const checklistHtml = /<ul class="checklist"[^>]*>([\s\S]*?)<\/ul>/.exec(source)?.[1] ?? '';
  const sectionTitled = (pattern) => sections.find((s) => pattern.test(s.title));
  return {
    questionCount: countQuestions(source),
    sections,
    explain: explainOf(sectionTitled(/^explain the idea/i)?.html ?? ''),
    traps: listItems(/<ul class="tick traps">([\s\S]*?)<\/ul>/.exec(source)?.[1] ?? ''),
    whyItWorks: listItems(sectionTitled(/^why it works/i)?.html ?? ''),
    checklist: [...checklistHtml.matchAll(/<li>\s*<label>\s*<input[^>]*>([\s\S]*?)<\/label>/g)].map((m) => plainText(m[1])).filter(Boolean),
  };
}

// ---------- checking a lesson against its page ----------

/** The question numbers a `questions` value names, or an Error naming what is wrong with it. */
export function resolveQuestionRange(spec, questionCount, where) {
  if (typeof spec !== 'string' || !RANGE_LIST.test(spec)) {
    throw new Error(`${where}: questions "${spec}" is not a list of numbers or ranges like "6-10" or "1-3,40-42"`);
  }
  for (const part of spec.split(',')) {
    const [first, last = first] = part.split('-').map(Number);
    if (last < first) throw new Error(`${where}: questions "${part}" runs backwards`);
    if (first < 1 || last > questionCount) throw new Error(`${where}: questions "${part}" are not all on the page (it has ${questionCount} questions)`);
  }
  return parseRanges(spec);
}

const SENTENCE_START = (text) => text.charAt(0).toUpperCase() + text.slice(1);

/**
 * Check one lesson of a topic against the topic page, the graph and the extension entry; throw on the first fault.
 * @param {string} topicId
 * @param {number} number the lesson's number, from 1
 * @param {object} lesson an entry of LESSONS
 * @param {{ graph: Map<string, any>, outline: PageOutline, extension?: any }} context
 */
export function checkLesson(topicId, number, lesson, { graph, outline, extension }) {
  const where = `lessons: ${topicId} lesson ${number}`;
  const topic = graph.get(topicId);
  if (!lesson.title) throw new Error(`${where}: needs a title`);
  if (!lesson.hook) throw new Error(`${where}: needs a hook`);
  if (!lesson.notes) throw new Error(`${where}: needs teacher notes`);
  if (!Array.isArray(lesson.sections) || lesson.sections.length === 0) throw new Error(`${where}: needs at least one section`);
  const known = new Map(outline.sections.map((s) => [s.id, s]));
  for (const id of lesson.sections) {
    if (!known.has(id)) throw new Error(`${where}: section "${id}" is not on the ${topicId} page`);
  }
  const wanted = resolveQuestionRange(lesson.questions, outline.questionCount, where);
  const warmUp = outline.sections.find((s) => /^warm-up/i.test(s.title));
  const allowed = new Set(lesson.sections.flatMap((id) => {
    const s = known.get(id);
    return Array.from({ length: s.lastQuestion - s.firstQuestion + 1 }, (_, k) => s.firstQuestion + k);
  }));
  if (number === 1 && warmUp) for (let n = warmUp.firstQuestion; n <= warmUp.lastQuestion; n += 1) allowed.add(n);
  const stray = wanted.filter((n) => !allowed.has(n));
  if (stray.length) throw new Error(`${where}: question ${stray[0]} is not in the lesson's own sections`);
  if (lesson.can && lesson.can.length === 0) throw new Error(`${where}: can is empty`);
  for (const index of lesson.can ?? []) {
    if (!Number.isInteger(index) || index < 1 || index > outline.checklist.length) {
      throw new Error(`${where}: can ${index} is not one of the ${outline.checklist.length} "I can" statements on the page`);
    }
  }
  for (const id of lesson.lookBack ?? []) {
    if (!topic.needs.includes(id)) throw new Error(`${where}: lookBack "${id}" is not one of the topics ${topicId} needs`);
  }
  const lookAheadChoices = lookAheadIds(topic, extension, graph);
  for (const id of lesson.lookAhead ?? []) {
    if (!lookAheadChoices.includes(id)) throw new Error(`${where}: lookAhead "${id}" is not something ${topicId} unlocks or its extension panel leads to`);
  }
}

/** Topics a plenary may point to: the derived unlocks and the ones the extension panel names, never an International GCSE one. */
function lookAheadIds(topic, extension, graph) {
  const named = [...topic.unlocks, ...Object.keys(extension?.next ?? {}), ...(extension?.also ?? []).map((a) => a.id)];
  return [...new Set(named)].filter((id) => !graph.get(id)?.internationalOnly);
}

/**
 * The starter may link only to the topics the lesson's topic needs (or to the topic's own warm-up and earlier lessons);
 * the plenary only to what the topic unlocks or its extension panel names (or to the topic's own sections and next lesson).
 */
export function checkLessonLinks(plan, { graph, extension }) {
  const topic = graph.get(plan.topicId);
  for (const link of plan.starter.links) {
    if (link.topicId !== plan.topicId && !topic.needs.includes(link.topicId)) {
      throw new Error(`lessons: ${plan.slug} starter links to "${link.topicId}", which ${plan.topicId} does not need`);
    }
  }
  const choices = lookAheadIds(topic, extension, graph);
  for (const link of plan.plenary.links) {
    if (link.topicId !== plan.topicId && !choices.includes(link.topicId)) {
      throw new Error(`lessons: ${plan.slug} plenary links to "${link.topicId}", which ${plan.topicId} neither unlocks nor leads to in its extension panel`);
    }
  }
}

// ---------- coverage ----------

/** Sections a lesson plan does not have to teach in class: stretch, and extra practice to come back to later. */
const COME_BACK_LATER = /^(going further|push it|check your knowledge: (on (the|a) |more practice))/i;

/**
 * Every question and every "I can" statement of a topic is in its plans. Class questions are those a lesson lists and the
 * warm-up (lesson 1's starter). The rest may only be in the sections named by COME_BACK_LATER: they are returned, grouped
 * by section, for the last lesson to set as homework and stretch. Anything else left out stops the build.
 * @returns {{ id: string, title: string, spec: string }[]}
 */
export function checkCoverage(topicId, entries, outline) {
  const set = new Set(entries.flatMap((lesson) => parseRanges(lesson.questions)));
  const taught = new Set(entries.flatMap((lesson) => lesson.sections));
  const later = [];
  for (const section of outline.sections) {
    if (/^warm-up/i.test(section.title)) continue;
    const left = section.questions.map((q) => q.n).filter((n) => !set.has(n));
    if (!left.length) continue;
    if (!COME_BACK_LATER.test(section.title)) throw new Error(`lessons: ${topicId} has no lesson for question ${left[0]} ("${section.title}")`);
    later.push({ id: section.id, title: section.title.replace(/^check your knowledge:\s*/i, ''), spec: rangesOf(left) });
  }
  const untaught = outline.sections.find((s) => /^\d+\w?\./.test(s.title) && !taught.has(s.id));
  if (untaught) throw new Error(`lessons: ${topicId} has no lesson for the section "${untaught.title}"`);
  const can = new Set(entries.flatMap((lesson) => lesson.can ?? outline.checklist.map((_, i) => i + 1)));
  const missed = outline.checklist.findIndex((_, i) => !can.has(i + 1));
  if (missed >= 0) throw new Error(`lessons: ${topicId} has no lesson for "I can" statement ${missed + 1}`);
  return later;
}

/** "3-5,9" for [3, 4, 5, 9]. */
export function rangesOf(numbers) {
  const parts = [];
  for (let i = 0; i < numbers.length; i += 1) {
    let j = i;
    while (numbers[j + 1] === numbers[j] + 1) j += 1;
    parts.push(i === j ? `${numbers[i]}` : `${numbers[i]}-${numbers[j]}`);
    i = j;
  }
  return parts.join(',');
}

// ---------- the moments inside a lesson ----------

/**
 * One question to ask the whole class before independent work, with a planned reply to each likely wrong answer: the first
 * multiple-choice question of the lesson with two or more, else the first typed one.
 */
export function pickHinge(sections, questionNumbers) {
  const wanted = new Set(questionNumbers);
  const inLesson = sections.flatMap((s) => s.questions).filter((q) => wanted.has(q.n) && q.responses.length >= 2);
  const question = inLesson[0];
  return question ? { n: question.n, stem: shortStem(question.stem), responses: question.responses.slice(0, 3) } : null;
}

/** Up to two questions from the previous lesson to answer from memory: its first and its last. */
const recallFrom = (previousLesson) => {
  if (!previousLesson) return null;
  const numbers = parseRanges(previousLesson.questions);
  return rangesOf([...new Set([numbers[0], numbers.at(-1)])]);
};

/** What students explain in their own words: the whole topic in the last lesson, else the points this lesson taught. */
function explainFor(explain, sectionIds, isLast) {
  if (!explain) return null;
  if (isLast) return { prompt: explain.prompt, points: explain.points.map((p) => p.text), whole: true };
  const points = explain.points.filter((p) => sectionIds.includes(p.back)).map((p) => p.text);
  return points.length ? { prompt: explain.prompt, points, whole: false } : null;
}

// ---------- timings ----------

const MINUTES_STEP = 5;

/**
 * The main lesson's minutes for each step of the teaching sequence, shared by how many questions each step sets:
 * whole multiples of 5, at least 5 each, adding up to exactly LESSON_MINUTES.main. Steps with no questions get 5;
 * when nothing has questions the time is shared evenly. A tie favours the earlier step.
 * @param {number[]} questionCounts one count per step
 * @returns {number[]}
 */
export function splitMainMinutes(questionCounts) {
  const slots = LESSON_MINUTES.main / MINUTES_STEP;
  if (questionCounts.length > slots) {
    throw new Error(`lessons: ${questionCounts.length} steps cannot each have ${MINUTES_STEP} of ${LESSON_MINUTES.main} minutes`);
  }
  const totalQuestions = questionCounts.reduce((a, b) => a + b, 0);
  const ideal = questionCounts.map((count) => (totalQuestions ? (slots * count) / totalQuestions : slots / questionCounts.length));
  const given = ideal.map((share) => Math.max(1, Math.round(share)));
  const indexes = given.map((_, i) => i);
  let spare = slots - given.reduce((a, b) => a + b, 0);
  while (spare < 0) {
    // Take a slot from the step furthest above its fair share (the later one on a tie), never below one slot.
    const i = indexes.filter((k) => given[k] > 1).reduce((best, k) => (given[k] - ideal[k] >= given[best] - ideal[best] ? k : best));
    given[i] -= 1;
    spare += 1;
  }
  while (spare > 0) {
    // Give a slot to the step furthest below its fair share (the earlier one on a tie).
    const i = indexes.reduce((best, k) => (ideal[k] - given[k] > ideal[best] - given[best] ? k : best));
    given[i] += 1;
    spare -= 1;
  }
  return given.map((count) => count * MINUTES_STEP);
}

/** "0:10" for 10 minutes, "1:00" for 60. */
const clockTime = (minutes) => `${Math.floor(minutes / 60)}:${String(minutes % 60).padStart(2, '0')}`;

// ---------- building a plan ----------

const lessonSlug = (topicId, number) => `${topicId}-${number}`;
const questionsHref = (topicId, spec) => `../${topicId}.html?q=${spec}`;

/** A few wrong-answer messages from a lesson's questions: the first message of each question, spread across the set. */
export function pickMisconceptions(sections, questionNumbers) {
  const wanted = new Set(questionNumbers);
  const seen = new Set();
  const all = [];
  for (const section of sections) {
    for (const question of section.questions) {
      if (!wanted.has(question.n)) continue;
      const message = question.wrong.find((text) => !ONLY_A_NUDGE_ABOUT_FORM.test(text));
      if (!message) continue;
      const text = SENTENCE_START(message);
      const sameShape = text.replace(/[\d.]+/g, '#');
      if (seen.has(sameShape)) continue;
      seen.add(sameShape);
      all.push({ n: question.n, stem: shortStem(question.stem), text });
    }
  }
  if (all.length <= MOST_MISCONCEPTIONS) return all;
  const stride = all.length / MOST_MISCONCEPTIONS;
  return Array.from({ length: MOST_MISCONCEPTIONS }, (_, i) => all[Math.floor(i * stride)]);
}

/** Every live topic of the course has lesson plans: a new topic cannot go live without them. */
export function checkEveryTopicHasLessons(lessons, graph) {
  const missing = [...graph.values()].filter((topic) => topic.status === 'live' && !lessons[topic.id]?.length).map((topic) => topic.id);
  if (missing.length) throw new Error(`lessons: no lesson plans for ${missing.join(', ')}; add them to src/book/lessons.mjs`);
}

/**
 * Plans for every lesson of every topic in `lessons`, checked against the pages and the graph.
 * @param {Record<string, object[]>} lessons
 * @param {{ graph: Map<string, any>, glossaryById: Map<string, any>, extensions: Record<string, any>, outlineOf: (topicId: string) => PageOutline, alevelTitles?: Map<string, string> }} context
 */
export function planLessons(lessons, { graph, glossaryById, extensions, outlineOf, alevelTitles = new Map() }) {
  const plans = [];
  for (const [topicId, entries] of Object.entries(lessons)) {
    const topic = graph.get(topicId);
    if (!topic || topic.status !== 'live') throw new Error(`lessons: "${topicId}" is not a live topic`);
    if (!Array.isArray(entries) || entries.length === 0) throw new Error(`lessons: "${topicId}" has no lessons`);
    const outline = outlineOf(topicId);
    const extension = extensions[topicId];
    entries.forEach((lesson, index) => checkLesson(topicId, index + 1, lesson, { graph, outline, extension }));
    const later = checkCoverage(topicId, entries, outline);
    const topicPlans = entries.map((lesson, index) => {
      return planOneLesson({ later: index === entries.length - 1 ? later : [], topic, topicId, lesson, number: index + 1, count: entries.length, entries, graph, glossaryById, extension, outline, alevelTitles, outlineOf });
    });
    for (const plan of topicPlans) checkLessonLinks(plan, { graph, extension });
    plans.push(...topicPlans);
  }
  return plans;
}

/**
 * What a keen student can read before next time: the next lesson's teaching sections, or, when the topic has no more to
 * teach (the last lesson, or one that is all practice next), the topics it leads on to.
 */
function readAheadOf({ topic, entries, number, outline, bySectionId, graph, nextReasons }) {
  const entry = entries[number];
  const next = entry ? {
    title: entry.title,
    objectives: (entry.can ?? outline.checklist.map((_, i) => i + 1)).map((i) => outline.checklist[i - 1]),
    sections: entry.sections
      .filter((id) => !/^s-(check-your-knowledge|spot-the-mistake|exam-style)/.test(id))
      .map((id) => ({ id, title: bySectionId.get(id).title.replace(/^\d+\.\s*/, '') })),
  } : null;
  if (next?.sections.length) return { next, topics: [] };
  // What the topic unlocks; failing that, what its extension panel names.
  const onward = (ids) => ids.filter((id) => graph.get(id)?.status === 'live' && !graph.get(id).internationalOnly);
  const unlocked = onward(topic.unlocks);
  const topics = (unlocked.length ? unlocked : onward(Object.keys(nextReasons))).slice(0, 3)
    .map((id) => ({ id, title: graph.get(id).title, why: plainText(nextReasons[id] ?? '') }));
  return { next, topics };
}

function planOneLesson({ later, topic, topicId, lesson, number, count, entries, graph, glossaryById, extension, outline, alevelTitles, outlineOf }) {
  const bySectionId = new Map(outline.sections.map((s) => [s.id, s]));
  const sections = outline.sections.filter((s) => lesson.sections.includes(s.id));
  const wanted = parseRanges(lesson.questions);
  const warmUp = outline.sections.find((s) => /^warm-up/i.test(s.title));
  const flip = outline.sections.find((s) => /^flip it/i.test(s.title));
  const knownLink = (id) => graph.get(id);
  const live = (id) => graph.get(id)?.status === 'live';

  // Starter: look back at what the topic stands on (or the topics the lesson narrows that to).
  const lookBackIds = lesson.lookBack ?? topic.needs;
  const starterLinks = lookBackIds.map((id) => {
    const needed = outlineOf(id);
    const needWarmUp = needed.sections.find((s) => /^warm-up/i.test(s.title));
    const spec = needWarmUp && needWarmUp.lastQuestion >= needWarmUp.firstQuestion ? `${needWarmUp.firstQuestion}-${needWarmUp.lastQuestion}` : null;
    return { topicId: id, title: knownLink(id).title, href: `../${id}.html`, warmUpHref: spec ? questionsHref(id, spec) : null, warmUpLabel: spec };
  });
  const recall = recallFrom(entries[number - 2]);
  const previous = number > 1 ? { title: entries[number - 2].title, href: `${lessonSlug(topicId, number - 1)}.html`, recall, recallHref: questionsHref(topicId, recall) } : null;
  const ownWarmUp = number === 1 && warmUp && warmUp.lastQuestion >= warmUp.firstQuestion
    ? { href: questionsHref(topicId, `${warmUp.firstQuestion}-${warmUp.lastQuestion}`), label: `${warmUp.firstQuestion}-${warmUp.lastQuestion}` }
    : null;

  // Main: the page's sections in page order, each with the questions inside it and its share of the minutes.
  // The sequence is a numbered list, so a heading's own "1. " goes; the key idea sits under a "Key idea:" label, so its own goes too.
  const questionsSetIn = (s) => wanted.filter((n) => n >= s.firstQuestion && n <= s.lastQuestion).length;
  const minutesPerSection = splitMainMinutes(sections.map(questionsSetIn));
  const mainSections = sections.map((s, i) => ({
    id: s.id,
    title: s.title.replace(/^\d+\.\s*/, ''),
    isHigher: s.isHigher,
    href: `../${topicId}.html#${s.id}`,
    steps: s.steps,
    keyIdea: s.keyIdea.replace(/^key idea\b[^:]{0,40}:\s*/i, ''),
    questionSpec: s.lastQuestion >= s.firstQuestion ? `${s.firstQuestion}-${s.lastQuestion}` : null,
    minutes: minutesPerSection[i],
  }));
  const misconceptions = pickMisconceptions(sections, wanted).map((m) => ({ ...m, href: questionsHref(topicId, String(m.n)), keyHref: `../key/${topicId}.html#q${m.n}` }));

  // Plenary: look ahead (derived unlocks and the extension panel), the Flip it, and the "I can" exit check.
  const choices = lookAheadIds(topic, extension, graph);
  const aheadIds = lesson.lookAhead ?? choices;
  const nextReasons = extension?.next ?? {};
  const alsoReasons = Object.fromEntries((extension?.also ?? []).map((a) => [a.id, a.why]));
  const leads = aheadIds.filter(live).map((id) => ({
    topicId: id,
    title: graph.get(id).title,
    href: `../${id}.html`,
    why: plainText(nextReasons[id] ?? alsoReasons[id] ?? ''),
  }));
  const alevel = (extension?.alevel ?? []).map((a) => alevelTitles.get(a.id)).filter(Boolean);
  const readAhead = readAheadOf({ topic, entries, number, outline, bySectionId, graph, nextReasons });
  const canIndexes = lesson.can ?? outline.checklist.map((_, i) => i + 1);
  const next = number < count ? { title: entries[number].title, href: `${lessonSlug(topicId, number + 1)}.html` } : null;

  const words = topic.words.map((id) => glossaryById.get(id)).filter(Boolean).map((g) => ({ term: plainText(g.term), def: plainText(g.def) }));
  const prior = topic.needs.map((id) => ({ topicId: id, title: knownLink(id).title, href: `../${id}.html` }));

  const links = [];
  const addLink = (label, href) => { if (!links.some((l) => l.href === href)) links.push({ label, href }); };
  addLink(`${topic.title}: the topic page`, `../${topicId}.html`);
  for (const s of mainSections) addLink(s.title, s.href);
  addLink(`Questions ${lesson.questions} only (a worksheet to print or set)`, questionsHref(topicId, lesson.questions));
  addLink(`Answer key for ${topic.title}`, `../key/${topicId}.html`);
  for (const l of starterLinks) {
    addLink(`${l.title}: the topic page`, l.href);
    if (l.warmUpHref) addLink(`${l.title}: warm-up questions ${l.warmUpLabel}`, l.warmUpHref);
  }
  if (ownWarmUp) addLink(`Warm-up and recap questions ${ownWarmUp.label}`, ownWarmUp.href);
  if (flip) addLink(flip.title, `../${topicId}.html#${flip.id}`);
  addLink('"I can" checklist', `../${topicId}.html#${outline.sections.find((s) => /^i can/i.test(s.title))?.id ?? ''}`);
  for (const l of leads) addLink(l.title, l.href);
  for (const l of later) addLink(`${l.title}: questions ${l.spec}`, questionsHref(topicId, l.spec));
  addLink('All the lesson plans', 'index.html');

  return {
    topicId,
    readAhead,
    number,
    count,
    slug: lessonSlug(topicId, number),
    title: lesson.title,
    topicTitle: topic.title,
    strandClass: strandClass(topic.strand),
    strandName: topic.strandName,
    tierName: topic.internationalOnly ? `Higher &middot; ${INTERNATIONAL_ONLY_LABEL}` : topic.tier === 'H' ? 'Higher' : 'Foundation and Higher',
    internationalOnly: Boolean(topic.internationalOnly),
    summary: {
      objectives: canIndexes.map((i) => outline.checklist[i - 1]),
      prior,
      words,
      questions: lesson.questions,
    },
    starter: { hook: lesson.hook, links: [...starterLinks], previous, ownWarmUp },
    main: { traps: outline.traps, hinge: pickHinge(sections, wanted), sections: mainSections, misconceptions, notes: lesson.notes, questions: lesson.questions, higherSections: mainSections.filter((s) => s.isHigher).map((s) => s.title), hasGoingFurther: bySectionId.has('s-going-further') },
    plenary: {
      exitCheck: canIndexes.map((i) => outline.checklist[i - 1]),
      flip: { text: topic.flip, href: flip ? `../${topicId}.html#${flip.id}` : `../${topicId}.html` },
      links: leads,
      alevel,
      next,
      explain: explainFor(outline.explain, lesson.sections, number === count),
      later: later.map((l) => ({ ...l, href: questionsHref(topicId, l.spec) })),
      whyItWorks: number === count ? outline.whyItWorks : [],
    },
    links,
  };
}

// ---------- the pages ----------

const list = (items, className = '') => `<ul${className ? ` class="${className}"` : ''}>${items.map((i) => `<li>${i}</li>`).join('')}</ul>`;
const higherTag = ' <span class="tier-tag">Higher</span>';
// Printed on side 1 so a teacher holding the paper can find the topic page and its answer key. page-shell.mjs names the same host for canonical links.

/** The printable lesson plan: a summary, the three parts with their clock times, then the links (screen only). */
export function renderLessonPage(plan) {
  const { summary, starter, main, plenary } = plan;
  const minutes = LESSON_MINUTES;
  const needs = summary.prior.length
    ? list(summary.prior.map((p) => `<a href="${p.href}">${esc(p.title)}</a>`))
    : '<p>Nothing: this topic is in step 1, a foundation of the course.</p>';
  const resources = list([
    `<a href="../${plan.topicId}.html">The topic page</a> on the board, or on students' own devices`,
    `<a href="${questionsHref(plan.topicId, summary.questions)}">Questions ${esc(summary.questions)}</a> as a worksheet: open it, then use &ldquo;Print worksheet (questions only)&rdquo;`,
    `<a href="../key/${plan.topicId}.html">The answer key</a>`,
    'Mini whiteboards and pens for the starter',
  ]);
  const starterNeeds = starter.links.length
    ? `<h3>Look back: what this topic stands on</h3>
    <p>Pick one or two. Each earlier topic has warm-up questions students can try cold.</p>
    ${list(starter.links.map((l) => `<a href="${l.href}">${esc(l.title)}</a>${l.warmUpHref ? `: <a href="${l.warmUpHref}">warm-up questions ${l.warmUpLabel}</a>` : ''}`))}`
    : '';
  const lastLesson = starter.previous ? `<p><b>Last lesson:</b> <a href="${starter.previous.href}">${esc(starter.previous.title)}</a>. Without notes, students try <a href="${starter.previous.recallHref}">questions ${starter.previous.recall}</a> again.</p>` : '';
  const ownWarmUp = starter.ownWarmUp ? `<p><b>Warm-up:</b> students try <a href="${starter.ownWarmUp.href}">questions ${starter.ownWarmUp.label}</a> on this topic page before any teaching.</p>` : '';

  const sequence = main.sections.map((s) => {
    const steps = s.steps.length ? `<p class="lesson-steps">Includes: ${s.steps.map(esc).join('; ')}.</p>` : '';
    const key = s.keyIdea ? `<p class="lesson-key"><b>Key idea:</b> ${esc(s.keyIdea)}</p>` : '';
    const questions = s.questionSpec ? ` <span class="lesson-qs">(<a href="${questionsHref(plan.topicId, s.questionSpec)}">questions ${s.questionSpec}</a>)</span>` : '';
    return `<li><a href="${s.href}">${esc(s.title)}</a>${s.isHigher ? higherTag : ''}${questions}, <span class="lesson-minutes">about ${s.minutes} min</span>${steps}${key}</li>`;
  });
  const misconceptions = main.misconceptions.length
    ? `<h3>Watch for these slips</h3>
    <p>From the wrong-answer messages students see on the page.</p>
    ${list(main.misconceptions.map((m) => `<b><a href="${m.href}">Question ${m.n}</a>:</b>${m.stem ? ` <span class="lesson-stem">${esc(m.stem)}</span>` : ''} <b>Slip:</b> ${esc(m.text)} <a href="${m.keyHref}" aria-label="Question ${m.n} answer">(answer)</a>`), 'lesson-slips')}`
    : '';
  const hinge = main.hinge
    ? `<h3>Hinge question</h3>
    <p>Before independent work, everyone answers <a href="${questionsHref(plan.topicId, String(main.hinge.n))}">question ${main.hinge.n}</a> on a whiteboard: ${esc(main.hinge.stem)}</p>
    ${list(main.hinge.responses.map((r) => `<b>${esc(r.answer)}:</b> ${esc(r.reply)}`), 'lesson-hinge')}`
    : '';
  const traps = main.traps.length ? `<p class="lesson-traps"><b>Common traps on this topic:</b> ${main.traps.map((t) => esc(t.replace(/\.$/, ''))).join('; ')}.</p>` : '';
  const explain = plenary.explain
    ? `<h3>Explain the idea</h3>
    <p>In pairs, out loud${plenary.explain.whole ? '' : ' (the part this lesson covers)'}: ${esc(plenary.explain.prompt)}</p>
    <p>Listen for: ${plenary.explain.points.map((p) => esc(p.replace(/\.$/, ''))).join('; ')}.</p>`
    : '';
  const later = plenary.later.length
    ? `<h3>Homework and stretch</h3>
    <p>To come back to after a few days: ${plenary.later.map((l) => `<a href="${l.href}">${esc(l.title)} (questions ${l.spec})</a>`).join(', ')}.</p>`
    : '';
  const why = plenary.whyItWorks.length ? `<p class="lesson-why"><a href="../${plan.topicId}.html#s-why-it-works">Why it works</a> pulls the topic together.</p>` : '';
  const slides = `<a class="btn btn-ghost" href="${plan.slug}.pptx" download>Slides (PowerPoint)</a>`;
  const higher = main.higherSections.length ? `<p>Higher tier only: ${main.higherSections.map(esc).join('; ')}.</p>` : '';
  const stretch = main.hasGoingFurther ? ` For stretch, use <a href="../${plan.topicId}.html#s-going-further">Going further</a>.` : '';

  const leads = plenary.links.length
    ? list(plenary.links.map((l) => `<a href="${l.href}">${esc(l.title)}</a>${l.why ? `: ${esc(l.why)}` : ''}`))
    : '<p>No later GCSE topic stands directly on this one.</p>';
  const alevel = plenary.alevel.length ? `<p>At A level, it leads to ${plenary.alevel.map(esc).join(', ')}.</p>` : '';
  const pagerLinks = [
    starter.previous ? `<a href="${starter.previous.href}"><span aria-hidden="true">&larr;</span> Previous lesson: ${esc(starter.previous.title)}</a>` : '',
    plenary.next ? `<a href="${plenary.next.href}">Next lesson: ${esc(plenary.next.title)} <span aria-hidden="true">&rarr;</span></a>` : '',
  ].filter(Boolean);
  const pager = pagerLinks.length ? `<nav class="lesson-pager" aria-label="Other lessons on this topic">${pagerLinks.join(' ')}</nav>` : '';
  const clock = {
    starter: `${clockTime(0)} to ${clockTime(minutes.starter)}`,
    main: `${clockTime(minutes.starter)} to ${clockTime(minutes.starter + minutes.main)}`,
    plenary: `${clockTime(minutes.starter + minutes.main)} to ${clockTime(minutes.starter + minutes.main + minutes.plenary)}`,
  };
  const nextLesson = plenary.next ? `<p><b>Next lesson:</b> <a href="${plenary.next.href}">${esc(plenary.next.title)}</a>.</p>` : '<p>This is the last lesson of the topic.</p>';

  return `<main class="book strand-${plan.strandClass} lesson-plan" data-book-page="lesson" data-book-id="gcse" data-audio="off">
<section class="lesson-head">
  <div class="wrap">
    <nav class="crumbs" aria-label="Breadcrumb"><a href="../index.html">GCSE Maths Course</a> <span aria-hidden="true">/</span> <a href="../teachers.html">For teachers</a> <span aria-hidden="true">/</span> <a href="index.html">Lesson plans</a> <span aria-hidden="true">/</span> <span>${esc(plan.topicTitle)}, lesson ${plan.number}</span></nav>
    <span class="eyebrow">Teacher lesson plan &middot; ${esc(plan.strandName)} &middot; ${plan.tierName}</span>
    <h1>${esc(plan.topicTitle)}: ${esc(plan.title)}</h1>
    <p class="lead">Lesson ${plan.number} of ${plan.count}. About ${minutes.starter + minutes.main + minutes.plenary} minutes: ${minutes.starter} to start, ${minutes.main} for the main lesson, ${minutes.plenary} to finish.</p>
    <p class="lesson-address">Topic page: ${SITE_HOST}/courses/gcse/${plan.topicId}.html &middot; Answer key: ${SITE_HOST}/courses/gcse/key/${plan.topicId}.html</p>
    ${pager}
    <p class="hero-actions"><a class="btn btn-navy" href="../${plan.topicId}.html">Open the topic page</a> ${slides} <a class="btn btn-ghost" href="index.html">All lesson plans</a></p>
  </div>
</section>

<section class="lesson-summary" aria-labelledby="lesson-glance">
  <div class="wrap">
    <h2 id="lesson-glance">At a glance</h2>
    <div class="lesson-facts">
      <div class="lesson-fact"><h3>Objectives</h3><p>By the end, students can:</p>${list(summary.objectives.map(esc))}</div>
      <div class="lesson-fact"><h3>Prior knowledge</h3>${needs}</div>
      <div class="lesson-fact"><h3>Resources</h3>${resources}</div>
      <div class="lesson-fact lesson-fact-wide"><h3>Key words</h3>${list(summary.words.map((w) => `<b>${esc(w.term)}</b>: ${esc(w.def)}`))}</div>
    </div>
  </div>
</section>

<section class="lesson-part lesson-starter" aria-labelledby="lesson-starter">
  <div class="wrap">
    <h2 id="lesson-starter">Starter: look back (${clock.starter})</h2>
    <h3>Hook</h3>
    <p class="lesson-hook">${esc(starter.hook)}</p>
    ${lastLesson}
    ${ownWarmUp}
    ${starterNeeds}
  </div>
</section>

<section class="lesson-part lesson-main" aria-labelledby="lesson-main">
  <div class="wrap">
    <h2 id="lesson-main">Main lesson (${clock.main})</h2>
    <h3>Teaching sequence</h3>
    <p>The sections of the topic page, in order. Work through them with the class, then set <a href="${questionsHref(plan.topicId, main.questions)}">questions ${esc(main.questions)}</a> (<a href="../key/${plan.topicId}.html">answers</a>).</p>
    <ol class="lesson-sequence">${sequence.join('')}</ol>
    ${hinge}
    ${misconceptions}
    ${traps}
    <h3>Teacher notes</h3>
    <div class="key"><p>${esc(main.notes)}</p></div>
    <h3>Support and stretch</h3>
    <p>Every question has a &ldquo;Help, I'm stuck!&rdquo; ladder of clues for students who need support.${stretch}</p>
    ${higher}
  </div>
</section>

<section class="lesson-part lesson-plenary" aria-labelledby="lesson-plenary">
  <div class="wrap">
    <h2 id="lesson-plenary">Plenary: look ahead (${clock.plenary})</h2>
    <h3>Exit check</h3>
    <p>Ask students to tick what they can do now, then show you one example of each.</p>
    ${list(plenary.exitCheck.map(esc), 'lesson-checks')}
    ${explain}
    <h3>Flip it</h3>
    <p>Turn the topic round: <a href="${plenary.flip.href}">${esc(plenary.flip.text)}</a>.</p>
    <h3>Where this leads</h3>
    ${nextLesson}
    ${leads}
    ${alevel}
    ${why}
    ${later}
  </div>
</section>

<section class="lesson-links" aria-labelledby="lesson-links">
  <div class="wrap">
    <h2 id="lesson-links">Links into the course</h2>
    ${list(plan.links.map((l) => `<a href="${escapeAttr(l.href)}">${esc(l.label)}</a>`))}
  </div>
</section>
</main>`;
}

/** The index of every lesson plan, grouped by topic. */
export function renderLessonIndex(plans) {
  const byTopic = new Map();
  for (const plan of plans) byTopic.set(plan.topicId, [...(byTopic.get(plan.topicId) ?? []), plan]);
  const groups = [...byTopic.entries()].map(([topicId, topicPlans]) => `<h2 id="${topicId}">${esc(topicPlans[0].topicTitle)}${topicPlans[0].internationalOnly ? ` (${INTERNATIONAL_ONLY_LABEL})` : ''}</h2>
    <p><a href="../${topicId}.html">The topic page</a> &middot; <a href="../key/${topicId}.html">Answer key</a></p>
    <ol class="lesson-list">${topicPlans.map((p) => `<li><a href="${p.slug}.html">${esc(p.title)}</a> <span class="muted">(questions ${esc(p.summary.questions)})</span></li>`).join('')}</ol>`);
  return `<main class="book lesson-plan" data-book-page="lesson" data-book-id="gcse" data-audio="off">
<section class="lesson-head">
  <div class="wrap narrow">
    <nav class="crumbs" aria-label="Breadcrumb"><a href="../index.html">GCSE Maths Course</a> <span aria-hidden="true">/</span> <a href="../teachers.html">For teachers</a> <span aria-hidden="true">/</span> <span>Lesson plans</span></nav>
    <span class="eyebrow">For teachers &middot; pilot</span>
    <h1>Lesson plans</h1>
    <p class="lead">A ready-to-teach plan for each lesson: a starter that looks back, a main lesson that follows the topic page, and a plenary that looks ahead. Each plan prints on two sides of A4 and comes with a set of PowerPoint slides. There are ${plans.length} lesson plans, for ${byTopic.size} topics.</p>
  </div>
</section>
<section>
  <div class="wrap narrow">
    ${groups.join('\n    ')}
  </div>
</section>
</main>`;
}

/** The "Lesson plans" cell of the teachers' topics table: a link to the topic's lessons, or a dash. */
export function lessonPlansCell(topicId, plans) {
  const count = plans.filter((p) => p.topicId === topicId).length;
  return count ? `<a href="lessons/index.html#${topicId}">${count} lesson plans</a>` : '&ndash;';
}
