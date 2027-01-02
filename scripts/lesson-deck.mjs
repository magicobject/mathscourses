// The slides for one lesson plan (public/courses/gcse/lessons/<topic>-<n>.pptx). Everything comes from the plan and the
// topic page it was made from, so the slides cannot disagree with either. Questions go on the slides; their answers,
// working and the replies to wrong answers go in the speaker notes, where the class cannot see them.

import { extractKey, plainText } from './book-lib.mjs';
import { LESSON_MINUTES, spellVectors } from './lessons-lib.mjs';
import { INTERNATIONAL_ONLY_LABEL } from './international-only.mjs';
import { SITE_HOST } from '../site.config.mjs';
import { parseRanges } from '../public/js/book-ranges.mjs';

// The check questions a class does together have a slide each; the rest are independent practice, and short ones share a
// slide. Every question of the lesson is on the slides, because there may be no internet in the room.
const MOST_CHECK_SLIDES_PER_SECTION = 4;
const MOST_PRACTICE_PER_SLIDE = 4;
const LONGEST_SHARED_QUESTION = 90;
// A taste of the next lesson, so that the last slide stays one slide.
const MOST_AIMS_AHEAD = 3;
const SVG = /<svg\b[\s\S]*?<\/svg>/;
const LETTERS = 'ABCDEFGH';

const MOST_WORDS_PER_SLIDE = 4;
const sentence = (line) => line.charAt(0).toUpperCase() + line.slice(1).replace(/\s+([.,;:?])/g, '$1');

/** A question as it reads on a board: without the sentences that tell a student how to type the answer into the page. */
export const forTheBoard = (question) => question
  // "Type them like (2, 5)." only says how to fill the box in; "Type the value of x." asks for something, so it is written.
  .replace(/(^|[.?!]\s+)Type (?:them like|your answers? like|only) [\s\S]*?(?:\.(?=\s|$)|$)/g, '$1')
  .replace(/In the answer boxes below[\s\S]*$/, '')
  .replace(/\s*\((?:type|write) it like[^()]*(?:\([^()]*\)[^()]*)*\)/gi, '')
  .replace(/\s*Type it like .*?(?:\.(?=\s|$)|$)/g, '')
  .replace(/:\s*type it like .*?(?=\.(?:\s|$)|$)/g, '')
  .replace(/(^|[.?!]\)?\s+)Type(?=\s(?!\d))/g, '$1Write')
  .replace(/^Non-calculator(?=\s)/, 'Non-calculator:')
  .trim();

/** Page source made ready for slides: subscripts, column vectors and tier chips survive the loss of their styling. */
export const forSlides = (html) => spellVectors(html)
  .replace(/<sub>([\s\S]*?)<\/sub>/g, '_{$1}')
  .replace(/<span class="chip[^"]*">([\s\S]*?)<\/span>/g, '$1: ');

const TABLE = /<table\b[\s\S]*?<\/table>/;
const NEEDS_A_PICTURE = /\b(graph|diagram|Venn)\b/i;

/** The first table of a fragment as { caption, rows: [[cell, ...], ...] }, or null. */
export function tableOf(html) {
  const table = TABLE.exec(html)?.[0];
  if (!table) return null;
  const rows = [...table.matchAll(/<tr\b[^>]*>([\s\S]*?)<\/tr>/g)].map((tr) => [...tr[1].matchAll(/<t[hd]\b[^>]*>([\s\S]*?)<\/t[hd]>/g)].map((cell) => text(cell[1])));
  return { caption: text(/<caption[^>]*>([\s\S]*?)<\/caption>/.exec(table)?.[1] ?? ''), rows };
}

/** Text of a fragment of page source, with a fill-in blank shown as a line rather than as its answer. */
const text = (html) => plainText(String(html).replace(/<span class="blank"[^>]*>[\s\S]*?<\/span>/g, '_____')).replace(/\s+([.,;:?])(?!\d)/g, '$1');

const paragraphs = (lines, extra = {}) => lines.filter(Boolean).map((line) => ({ text: line, ...extra }));
const bullets = (lines) => paragraphs(lines, { bullet: true });

// The facts shared by the parts of an exam question sit between its heading and part (a), outside every question.
const SHARED_STEM = /<h3[^>]*>(?:(?!<\/h3>)[\s\S])*<\/h3>\s*<p class="muted">((?:(?!<\/p>)[\s\S])*)<\/p>\s*$/;
const HEADING = /<h[23]\b/;
// "The same shape as in the last question" cannot be answered from its own slide.
const FOLLOWS_ON = /\bthe last question\b/i;

// "Use the table above" and "Use the same table" mean the last table the page showed before the question.
const POINTS_AT_A_TABLE = /\btable\b[^.?!]*\babove\b|\bsame table\b/i;

/** The topic page's questions by number: what a slide shows, and what its notes say. */
export function deckQuestions(source) {
  const raw = forSlides(source);
  const key = extractKey(raw);
  const chunks = raw.split(/(?=<div class="q")/);
  const parts = chunks.filter((p) => p.startsWith('<div class="q"'));
  const ahead = chunks.length - parts.length;
  const earlierTable = (i) => tableOf(chunks.slice(0, ahead + i).join('').match(new RegExp(TABLE, 'g'))?.at(-1) ?? '');
  let stem = '';
  const questions = parts.map((part, i) => {
    const lead = chunks[ahead + i - 1] ?? '';
    const shared = SHARED_STEM.exec(lead)?.[1];
    if (shared) stem = text(shared);
    else if (HEADING.test(lead)) stem = '';
    const front = part.split('<div class="solution">')[0];
    const options = /<ul class="options">([\s\S]*?)<\/ul>/.exec(front)?.[1] ?? '';
    return {
      ...key[i],
      context: stem ? { ...key[i].context, before: [{ kind: 'text', text: stem }, ...key[i].context.before] } : key[i].context,
      table: tableOf(front) ?? (POINTS_AT_A_TABLE.test(key[i].text) ? earlierTable(i) : null),
      options: [...options.matchAll(/<li([^>]*)>([\s\S]*?)<\/li>/g)].map((m) => ({ text: text(m[2]), correct: /data-correct/.test(m[1]), why: plainText(/data-why="([^"]*)"/.exec(m[1])?.[1] ?? '') })),
      svg: SVG.exec(/<figure[\s\S]*?<\/figure>/.exec(front)?.[0] ?? '')?.[0] ?? null,
    };
  });
  // A question that follows on brings the last one with it: its words, and its drawing or table if it has neither.
  questions.forEach((q, i) => {
    const last = questions[i - 1];
    if (!last || q.svg || q.table || !FOLLOWS_ON.test(q.text)) return;
    const facts = last.context.before.filter((block) => !q.context.before.some((own) => own.text === block.text));
    q.context = { ...q.context, before: [...q.context.before, ...facts, { kind: 'text', text: `The last question: ${forTheBoard(last.text)}` }] };
    Object.assign(q, { svg: last.svg, table: last.table });
  });
  return new Map(questions.map((q, i) => [i + 1, q]));
}

/** The worked and faded examples of a section, in order. */
export function examplesOf(sectionHtml) {
  const chunks = forSlides(sectionHtml).split(/(?=<div class="worked(?: faded)?">)/);
  return chunks.slice(1).map((chunk, i) => {
    const faded = chunk.startsWith('<div class="worked faded">');
    const end = faded ? chunk.indexOf('</details>') : chunk.indexOf('</ol>');
    const block = end < 0 ? chunk.slice(0, chunk.indexOf('</div>')) : chunk.slice(0, end);
    const [beforeSteps, steps = ''] = block.split(/<ol class="steps">/);
    return {
      faded,
      question: [...beforeSteps.matchAll(/<p[^>]*>([\s\S]*?)<\/p>/g)].map((m) => forTheBoard(text(m[1]))),
      steps: [...steps.split('</ol>')[0].matchAll(/<li>([\s\S]*?)<\/li>/g)].map((m) => forTheBoard(text(m[1]))),
      answer: faded ? text(/<\/summary>([\s\S]*)$/.exec(block)?.[1] ?? '') : '',
      table: tableOf(block),
      // An example that talks about a graph or diagram it does not hold means the one drawn just before it.
      svg: SVG.exec(block)?.[0] ?? (NEEDS_A_PICTURE.test(beforeSteps) ? [...chunks.slice(0, i + 1).join('').matchAll(/<figure[\s\S]*?<\/figure>/g)].map((m) => SVG.exec(m[0])?.[0]).filter(Boolean).at(-1) ?? null : null),
    };
  });
}

/** The lines a question gives before or after its own sentence (its facts, a list of figures). Tables are drawn as tables. */
const contextLines = (blocks) => blocks.flatMap((b) => {
  if (b.kind === 'text') return [{ text: b.text }];
  if (b.kind === 'list') return b.items.map((item, i) => (b.ordered ? { text: item, label: `${i + 1}.` } : { text: item, bullet: true }));
  return [];
});

/** What the notes say about a question: its answer, its working and the reply to each wrong choice. */
export const answerLines = (q) => [
  `Question ${q.n}: ${q.answer}`,
  q.working ? `Working: ${q.working}` : '',
  ...q.options.filter((o) => !o.correct && o.why).map((o) => `If "${o.text}": ${o.why}`),
].filter(Boolean);

/** What a slide shows of a question: the facts before it, its words, any facts after it, and its choices by letter. */
export const questionBody = (q) => [
  ...contextLines(q.context.before),
  ...paragraphs([forTheBoard(q.text)]),
  ...contextLines(q.context.after),
  ...q.options.map((o, i) => ({ text: o.text, label: LETTERS[i] })),
];

/** The last slide: where a keen student reads on, with links into the course (never anywhere else). */
function readAheadLines({ readAhead: { next, topics }, topicId, topicTitle, count, number }) {
  const course = `${SITE_HOST}/courses/gcse/`;
  const linked = (text, path) => ({ text, bullet: true, link: `https://${course}${path}` });
  const lines = paragraphs([next ? `Keen to get ahead? Next lesson: ${next.title}.` : `Keen to get ahead? That was the last of ${count} ${count === 1 ? 'lesson' : 'lessons'} on ${topicTitle}.`]);
  if (next) lines.push({ text: next.sections.length ? 'You will learn to:' : 'You will practise how to:' }, ...bullets(next.objectives.slice(0, MOST_AIMS_AHEAD)));
  if (next?.sections.length) {
    lines.push({ text: 'Read it first:' }, ...next.sections.map((s) => linked(s.title, `${topicId}.html#${s.id}`)));
  } else if (topics.length) {
    lines.push({ text: 'Where the topic leads:' }, ...topics.map((t) => linked(`${t.title}: ${course}${t.id}.html`, `${t.id}.html`)));
  } else {
    lines.push({ text: 'Choose what to read next on the course map:' }, linked(`${course}index.html`, 'index.html'));
  }
  return lines;
}

/**
 * The deck of one lesson.
 * @param {object} plan an entry of planLessons
 * @param {{ outline: any, questionsOf: (topicId: string) => Map<number, any>, render: (svg: string) => object }} context
 * @returns {{ title: string, slides: object[] }}
 */
export function lessonDeck(plan, { outline, questionsOf, render }) {
  const questions = questionsOf(plan.topicId);
  const { summary, starter, main, plenary } = plan;
  const slides = [];
  const add = (title, body, extra = {}) => slides.push({ title, body, ...extra });
  const picture = (svg) => (svg ? { image: render(svg) } : {});

  const questionSlide = (title, q, notes = [], lead = '') => add(title, [
    ...paragraphs([lead]),
    ...questionBody(q),
  ], { ...picture(q.svg), table: q.table, notes: [...answerLines(q), ...notes] });

  add(`${plan.topicTitle}: ${plan.title}`, paragraphs([`GCSE Maths, ${plan.strandName}. Lesson ${plan.number} of ${plan.count}.`, plan.internationalOnly ? `${INTERNATIONAL_ONLY_LABEL}: not part of English GCSE Maths.` : '', `${SITE_HOST}/courses/gcse/${plan.topicId}.html`]), {
    layout: 'title',
    notes: [`Timings: starter ${LESSON_MINUTES.starter} minutes, main lesson ${LESSON_MINUTES.main}, plenary ${LESSON_MINUTES.plenary}.`, `Plan: ${SITE_HOST}/courses/gcse/lessons/${plan.slug}.html`, main.notes],
  });
  // The hook is written to the teacher and often ends with its own answer, so it is never on a slide.
  add('By the end you can', bullets(summary.objectives), { notes: ['Open the lesson like this:', starter.hook] });

  const isPlain = (q) => !q.svg && !q.table && !q.options.length && !contextLines([...q.context.before, ...q.context.after]).length;

  // Independent practice keeps the page's order, numbered as on the page: a run of short questions shares a slide.
  const practiceSlides = (title, list) => {
    let shared = [];
    const flush = () => {
      if (shared.length) add(title, shared.map((q) => ({ text: forTheBoard(q.text), label: `${q.n}.` })), { notes: shared.flatMap((q) => answerLines(q)) });
      shared = [];
    };
    for (const q of list) {
      if (isPlain(q) && forTheBoard(q.text).length <= LONGEST_SHARED_QUESTION) {
        shared.push(q);
        if (shared.length === MOST_PRACTICE_PER_SLIDE) flush();
      } else {
        flush();
        questionSlide(title, q);
      }
    }
    flush();
  };

  // Short questions with no diagram and no options share a slide; the others have one each.
  const quickQuestions = (title, list, lead = '') => {
    const short = list.filter(isPlain);
    if (short.length) add(title, [...paragraphs([lead]), ...short.map((q, i) => ({ text: forTheBoard(q.text), label: `${i + 1}.` }))], { notes: short.flatMap((q) => answerLines(q)) });
    for (const q of list.filter((item) => !short.includes(item))) questionSlide(title, q, [], lead);
  };

  // ---------- starter ----------
  if (starter.previous) {
    quickQuestions('From last lesson, without notes', parseRanges(starter.previous.recall).map((n) => questions.get(n)));
  } else {
    // The first lesson looks back to the topic this one stands on first, through its warm-up.
    const link = starter.links.find((l) => l.warmUpLabel);
    if (link) {
      const earlier = questionsOf(link.topicId);
      quickQuestions(`Before we start: ${link.title}`, parseRanges(link.warmUpLabel).slice(0, 3).map((n) => earlier.get(n)));
    }
    if (starter.ownWarmUp) quickQuestions('Warm-up: have a go', parseRanges(starter.ownWarmUp.label).map((n) => questions.get(n)), 'A guess is fine.');
  }
  for (let i = 0; i < summary.words.length; i += MOST_WORDS_PER_SLIDE) {
    add('Words you need', summary.words.slice(i, i + MOST_WORDS_PER_SLIDE).map((w) => ({ text: `${w.term}: ${w.def}`, bullet: true })));
  }

  // ---------- main lesson ----------
  const wanted = parseRanges(plan.main.questions);
  let hingeShown = false;
  const hingeSlide = () => {
    if (hingeShown || !main.hinge) return;
    hingeShown = true;
    questionSlide('Show me: everyone answers', questions.get(main.hinge.n), [
      'Hinge question: decide what to do next from the boards before anyone starts independent work.',
      ...main.hinge.responses.map((r) => `${r.answer}: ${r.reply}`),
    ], 'On your whiteboard.');
  };
  for (const planned of main.sections) {
    const section = outline.sections.find((s) => s.id === planned.id);
    const set = wanted.filter((n) => n >= section.firstQuestion && n <= section.lastQuestion);
    if (!set.length) {
      const figure = SVG.exec(/<figure[\s\S]*?<\/figure>/.exec(section.html)?.[0] ?? '')?.[0];
      const intro = text(/<p(?![^>]*class="(?:muted|intro)")[^>]*>([\s\S]*?)<\/p>/.exec(section.html)?.[1] ?? '');
      add(planned.title, paragraphs([forTheBoard(sentence(planned.keyIdea || intro))]), { ...picture(figure), notes: [`About ${planned.minutes} minutes for this part, with its check questions.`, ...planned.steps.map((s) => `Includes: ${s}`)] });
      for (const example of examplesOf(section.html)) {
        add(example.faded ? 'Your turn: finish it' : 'Worked example', [
          ...paragraphs(example.question),
          ...example.steps.map((step, i) => ({ text: step, label: `${i + 1}.` })),
        ], { ...picture(example.svg), table: example.table, notes: example.faded ? [`Answer: ${example.answer}`] : ['Think aloud: say why each step is taken before you write it.'] });
      }
      continue;
    }
    // A Check your knowledge set: a few questions for everyone, then the rest as independent practice.
    const hinge = !hingeShown && set.includes(main.hinge?.n);
    if (hinge) hingeSlide();
    const rest = set.filter((n) => !(hinge && n === main.hinge.n));
    const short = planned.title.replace(/^Check your knowledge:\s*/i, '');
    for (const n of rest.slice(0, MOST_CHECK_SLIDES_PER_SECTION)) questionSlide(`Check: ${short}`, questions.get(n));
    practiceSlides(`Practice: ${short}`, rest.slice(MOST_CHECK_SLIDES_PER_SECTION).map((n) => questions.get(n)));
  }
  hingeSlide();
  if (main.misconceptions.length) add('Watch out', bullets(outline.traps.length ? outline.traps : main.misconceptions.map((m) => m.text)), { notes: main.misconceptions.map((m) => `Question ${m.n}: ${m.text}`) });

  // ---------- plenary ----------
  if (plenary.explain) add('Explain the idea to your partner', paragraphs([plenary.explain.prompt]), { notes: ['Listen for:', ...plenary.explain.points] });
  if (plenary.whyItWorks.length) add('Why it works', bullets(outline.whyItWorks));
  if (plenary.flip.text) add('Flip it', paragraphs([plenary.flip.text]), { notes: ['The topic turned round: ask which is harder, and why.'] });
  add('Can you do it now?', bullets(plenary.exitCheck), { notes: ['Students tick what they can do, then show you one example of each.'] });
  const page = `${SITE_HOST}/courses/gcse/${plan.topicId}.html`;
  const later = plenary.later.map((l) => `${l.title}: questions ${l.spec}`);
  add('Where to review this lesson', [
    ...paragraphs([`Questions for this lesson: ${summary.questions} on the topic page.`, page]),
    ...(later.length ? [{ text: 'To come back to after a few days:' }, ...bullets(later)] : []),
  ], { notes: ['Nothing here is needed during the lesson: every question is on the slides.'] });
  add('Read ahead', readAheadLines(plan), {
    notes: ['Optional, for anyone who wants a head start. Not part of this lesson.', ...plenary.links.map((l) => `Leads to: ${l.title}${l.why ? `. ${l.why}` : ''}`)],
  });

  return { title: `${plan.topicTitle}, lesson ${plan.number}: ${plan.title}`, slides };
}

/** A lookup that reads each topic page once. */
export function memoised(read) {
  const cache = new Map();
  return (id) => {
    if (!cache.has(id)) cache.set(id, read(id));
    return cache.get(id);
  };
}
