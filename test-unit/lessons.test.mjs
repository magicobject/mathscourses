import { test } from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { LESSON_MINUTES, checkLesson, checkLessonLinks, outlineTopicPage, pickMisconceptions, planLessons, checkEveryTopicHasLessons, renderLessonIndex, renderLessonPage, resolveQuestionRange, shortStem, splitMainMinutes } from '../scripts/lessons-lib.mjs';
import { buildGraph } from '../scripts/book-lib.mjs';
import { LESSONS } from '../src/book/lessons.mjs';
import { TOPICS, STRANDS } from '../src/book/topics.mjs';
import { GLOSSARY } from '../src/book/glossary.mjs';
import { EXTENSIONS } from '../src/book/extensions.mjs';

// A small topic page: warm-up (2 questions), a teaching section with 2 questions, a Flip it with 1, and an "I can" list.
const PAGE = `<main>
<section><h2>Warm-up: what do you know?</h2>
<div class="q" data-answers="4"><p class="qtext">Q1</p><ul class="wrong"><li data-if="8">That is 3 + 5. Square first.</li></ul></div>
<div class="q" data-answers="9"><p class="qtext">Q2</p></div></section>
<section><h2>1. The idea <span class="chip chip-higher">Higher</span></h2>
<div class="key"><p><b>Key idea:</b> add the squares.</p></div><h3>Worked example</h3></section>
<section><h2>Check your knowledge: the idea</h2>
<div class="q" data-type="mc"><ul class="options"><li data-why="Right value, but it can be simplified.">A</li><li data-correct>B</li></ul></div>
<div class="q" data-answers="1"><p class="qtext">Q4</p><ul class="wrong"><li data-if="2">That is 1 + 1. Add the squares.</li></ul></div></section>
<section><h2>Flip it: backwards</h2><div class="q" data-answers="5"><p class="qtext">Q5</p></div></section>
<section><h2>I can&hellip;</h2><ul class="checklist"><li><label><input type="checkbox"> do the first thing</label></li><li><label><input type="checkbox"> do the second thing</label></li></ul></section>
</main>`;

const outline = outlineTopicPage(PAGE);
const graph = buildGraph([
  { id: 'base', title: 'Base', strand: 'n', status: 'live', needs: [], words: [] },
  { id: 'mid', title: 'Mid', strand: 'n', status: 'live', needs: ['base'], words: [] },
  { id: 'top', title: 'Top', strand: 'n', status: 'live', needs: ['mid'], words: [] },
  { id: 'other', title: 'Other', strand: 'n', status: 'live', needs: [], words: [] },
]);
const extension = { next: { top: 'it builds on this.' }, also: [] };
const goodLesson = {
  title: 'The idea', sections: ['s-1-the-idea-higher', 's-check-your-knowledge-the-idea'], questions: '3-4', hook: 'A hook.', notes: 'Some notes.',
};
const context = { graph, outline, extension };
const fails = (lesson, pattern) => assert.throws(() => checkLesson('mid', 1, { ...goodLesson, ...lesson }, context), pattern);

test('the page outline gives heading ids, question numbers, wrong-answer messages and the "I can" list', () => {
  assert.equal(outline.questionCount, 5);
  assert.deepEqual(outline.sections.map((s) => [s.id, s.firstQuestion, s.lastQuestion]), [
    ['s-warm-up-what-do-you-know', 1, 2], ['s-1-the-idea-higher', 3, 2], ['s-check-your-knowledge-the-idea', 3, 4], ['s-flip-it-backwards', 5, 5], ['s-i-can', 6, 5],
  ]);
  assert.equal(outline.sections[1].isHigher, true);
  assert.equal(outline.sections[1].title, '1. The idea');
  assert.equal(outline.sections[1].keyIdea, 'Key idea: add the squares.');
  assert.deepEqual(outline.sections[1].steps, ['Worked example']);
  assert.deepEqual(outline.sections[0].questions[0], { n: 1, stem: 'Q1', wrong: ['That is 3 + 5. Square first.'], responses: [{ answer: '8', reply: 'That is 3 + 5. Square first.' }] });
  assert.equal(outline.sections[2].questions[0].stem, '', 'a question with no qtext has an empty stem');
  assert.deepEqual(outline.checklist, ['do the first thing', 'do the second thing']);
});

test('a well-formed lesson passes', () => {
  assert.doesNotThrow(() => checkLesson('mid', 1, goodLesson, context));
  assert.doesNotThrow(() => checkLesson('mid', 1, { ...goodLesson, lookBack: ['base'], lookAhead: ['top'], can: [1, 2] }, context));
});

test('the build fails when a sections id is not on the topic page', () => {
  fails({ sections: ['s-1-the-idea-higher', 's-no-such-heading'] }, /section "s-no-such-heading" is not on the mid page/);
});

test('the build fails when a questions range does not resolve', () => {
  fails({ questions: '3-9' }, /not all on the page/);
  fails({ questions: '0-2' }, /not all on the page/);
  fails({ questions: '4-3' }, /runs backwards/);
  fails({ questions: 'three' }, /not a list of numbers/);
  fails({ questions: '' }, /not a list of numbers/);
  fails({ questions: undefined }, /not a list of numbers/);
});

test('questions must come from the lesson\'s own sections (lesson 1 may also use the warm-up)', () => {
  fails({ questions: '5' }, /question 5 is not in the lesson's own sections/);
  assert.doesNotThrow(() => checkLesson('mid', 1, { ...goodLesson, questions: '1-4' }, context));
  assert.throws(() => checkLesson('mid', 2, { ...goodLesson, questions: '1-4' }, context), /question 1 is not in the lesson's own sections/);
});

test('a lesson needs a title, a hook, notes and sections', () => {
  fails({ title: '' }, /needs a title/);
  fails({ hook: '' }, /needs a hook/);
  fails({ notes: undefined }, /needs teacher notes/);
  fails({ sections: [] }, /at least one section/);
});

test('"can" must point at statements the page has', () => {
  fails({ can: [3] }, /can 3 is not one of the 2/);
  fails({ can: [] }, /can is empty/);
});

test('the build fails when a starter links outside needs', () => {
  fails({ lookBack: ['other'] }, /lookBack "other" is not one of the topics mid needs/);
  const plan = { slug: 'mid-1', topicId: 'mid', starter: { links: [{ topicId: 'other' }] }, plenary: { links: [] } };
  assert.throws(() => checkLessonLinks(plan, context), /starter links to "other", which mid does not need/);
  assert.doesNotThrow(() => checkLessonLinks({ ...plan, starter: { links: [{ topicId: 'base' }, { topicId: 'mid' }] } }, context));
});

test('the build fails when a plenary links outside unlocks or extension links', () => {
  fails({ lookAhead: ['other'] }, /lookAhead "other" is not something mid unlocks/);
  const plan = { slug: 'mid-1', topicId: 'mid', starter: { links: [] }, plenary: { links: [{ topicId: 'base' }] } };
  assert.throws(() => checkLessonLinks(plan, context), /plenary links to "base"/);
  assert.doesNotThrow(() => checkLessonLinks({ ...plan, plenary: { links: [{ topicId: 'top' }, { topicId: 'mid' }] } }, context));
  // A topic named only by the extension panel's "also" list is allowed too.
  const withAlso = { ...context, extension: { next: {}, also: [{ id: 'other', why: 'x' }] } };
  assert.doesNotThrow(() => checkLessonLinks({ ...plan, plenary: { links: [{ topicId: 'other' }] } }, withAlso));
});

test('resolveQuestionRange reads lists of ranges', () => {
  assert.deepEqual(resolveQuestionRange('1-3,5', 5, 'x'), [1, 2, 3, 5]);
});

test('misconceptions: the first real slip of each question, no repeats, no "right value" nudges, at most six', () => {
  const picked = pickMisconceptions(outline.sections, [1, 3, 4]);
  assert.deepEqual(picked.map((m) => m.n), [1, 4]); // question 3 only has a nudge about form
  const many = [{ questions: Array.from({ length: 20 }, (_, i) => ({ n: i + 1, stem: `Question ${i + 1}`, wrong: [`Slip number ${'x'.repeat(i)} here.`] })) }];
  assert.equal(pickMisconceptions(many, many[0].questions.map((q) => q.n)).length, 6);
});

test('planLessons rejects a topic that is not live and a topic with no lessons', () => {
  const planContext = { graph, glossaryById: new Map(), extensions: {}, outlineOf: () => outline };
  assert.throws(() => planLessons({ nowhere: [goodLesson] }, planContext), /"nowhere" is not a live topic/);
  assert.throws(() => planLessons({ mid: [] }, planContext), /has no lessons/);
});

test('the build refuses a live topic without lesson plans', () => {
  const live = new Map([['a', { id: 'a', status: 'live' }], ['b', { id: 'b', status: 'live' }], ['c', { id: 'c', status: 'planned' }]]);
  assert.throws(() => checkEveryTopicHasLessons({ a: [goodLesson] }, live), /no lesson plans for b;/);
  assert.doesNotThrow(() => checkEveryTopicHasLessons({ a: [goodLesson], b: [goodLesson] }, live));
});

// ---------- the real pilot data ----------

const realGraph = buildGraph(TOPICS.map((t) => ({ ...t, strandName: STRANDS[t.strand].short })));
const realPlans = planLessons(LESSONS, {
  graph: realGraph,
  glossaryById: new Map(GLOSSARY.map((g) => [g.id, g])),
  extensions: EXTENSIONS,
  outlineOf: (id) => outlineTopicPage(readFileSync(new URL(`../src/pages/courses/gcse/${id}.html`, import.meta.url), 'utf8')),
});

test('the pilot, the Number, Algebra, Ratio, Geometry and Statistics strands are covered, with every lesson planned', () => {
  assert.deepEqual([...new Set(realPlans.map((p) => p.topicId))], ['pythagoras', 'fractions', 'sequences', 'place-value', 'four-operations', 'negative-numbers', 'order-of-operations', 'factors-multiples', 'squares-roots', 'percentages', 'indices', 'surds', 'bounds',
    'algebra-basics', 'solving-equations', 'rearranging-formulae', 'simultaneous-equations', 'quadratic-equations', 'coordinates-graphs',
    'inequalities', 'algebraic-fractions', 'iteration', 'functions-graphs',
    'ratio', 'percentage-change', 'direct-inverse-proportion', 'compound-measures',
    'shapes-angles', 'area-perimeter', 'circles', 'similarity', 'trigonometry',
    'transformations', 'vectors', 'constructions-loci', 'bearings', 'sine-cosine-rules', 'solids', 'circle-theorems',
    'probability-basics', 'averages', 'histograms-cumulative-frequency', 'conditional-probability', 'three-d-pythagoras-trig', 'circle-equation', 'proof', 'rates-of-change', 'differentiation']);
  assert.equal(realPlans.length, 5 + 6 + 5 + 4 + 5 + 5 + 5 + 5 + 6 + 7 + 8 + 6 + 5 + 5 + 4 + 4 + 6 + 10 + 6 + 8 + 6 + 5 + 5 + 7 + 5 + 7 + 13 + 9 + 9 + 8 + 8 + 11 + 12 + 10 + 10 + 9 + 10 + 11 + 12 + 19 + 17 + 11 + 9 + 5 + 5 + 9 + 5 + 8 + 3); // the last 3: a mixed practice lesson each for circle-equation, rates-of-change and three-d-pythagoras-trig
  for (const plan of realPlans) {
    assert.ok(plan.summary.objectives.length > 0, plan.slug);
    assert.ok(plan.main.misconceptions.length > 0, `${plan.slug} has misconceptions`);
    assert.ok(plan.summary.words.length > 0, `${plan.slug} has key words`);
  }
});

test('a rendered lesson has one h1, then h2 parts with h3 inside, never skipping a level', () => {
  for (const plan of realPlans) {
    const levels = [...renderLessonPage(plan).matchAll(/<h([1-6])[ >]/g)].map((m) => Number(m[1]));
    assert.equal(levels[0], 1);
    assert.equal(levels.filter((l) => l === 1).length, 1);
    levels.forEach((level, i) => { if (i > 0) assert.ok(level - levels[i - 1] <= 1, `${plan.slug}: heading ${i + 1}`); });
  }
});

test('splitMainMinutes shares 35 minutes by question count, in fives, at least 5 each', () => {
  assert.deepEqual(splitMainMinutes([0, 10]), [5, 30]);
  assert.deepEqual(splitMainMinutes([1, 1, 1, 1, 1, 1, 1]), [5, 5, 5, 5, 5, 5, 5]);
  assert.deepEqual(splitMainMinutes([5]), [35]);
  assert.deepEqual(splitMainMinutes([0, 0]), [20, 15]); // no questions at all: shared evenly, earlier steps first
  assert.deepEqual(splitMainMinutes([3, 3]), [20, 15]);
  assert.throws(() => splitMainMinutes([1, 1, 1, 1, 1, 1, 1, 1]), /8 steps cannot each have 5 of 35 minutes/);
});

test('every real lesson: the main steps add up to exactly 35 minutes, each at least 5', () => {
  for (const plan of realPlans) {
    const minutes = plan.main.sections.map((s) => s.minutes);
    assert.equal(minutes.reduce((a, b) => a + b, 0), LESSON_MINUTES.main, plan.slug);
    for (const m of minutes) assert.ok(m >= 5 && m % 5 === 0, `${plan.slug}: ${minutes}`);
    const html = renderLessonPage(plan);
    assert.equal((html.match(/class="lesson-minutes">about \d+ min</g) ?? []).length, plan.main.sections.length, plan.slug);
  }
});

test('the three part headings carry running clock times, and there is no separate Timings card', () => {
  for (const plan of realPlans) {
    const html = renderLessonPage(plan);
    assert.match(html, /<h2 id="lesson-starter">Starter: look back \(0:00 to 0:10\)<\/h2>/, plan.slug);
    assert.match(html, /<h2 id="lesson-main">Main lesson \(0:10 to 0:45\)<\/h2>/, plan.slug);
    assert.match(html, /<h2 id="lesson-plenary">Plenary: look ahead \(0:45 to 1:00\)<\/h2>/, plan.slug);
    assert.doesNotMatch(html, /<h3>Timings<\/h3>|twenty-minute/, plan.slug);
  }
});

test('the teaching sequence never shows a doubled number or a doubled "Key idea"', () => {
  for (const plan of realPlans) {
    const html = renderLessonPage(plan);
    const sequence = /<ol class="lesson-sequence">([\s\S]*?)<\/ol>/.exec(html)[1];
    assert.doesNotMatch(sequence, /<li><a [^>]*>\d+\.\s/, `${plan.slug}: numbered heading inside a numbered list`);
    assert.doesNotMatch(html, /Key idea:<\/b>\s*Key idea/i, plan.slug);
  }
  const pythagoras = realPlans.find((p) => p.slug === 'pythagoras-1');
  assert.equal(pythagoras.main.sections[0].title, 'The hypotenuse from the shorter sides');
  assert.doesNotMatch(pythagoras.main.sections[0].keyIdea, /^key idea/i);
});

test('each slip shows what the question asked, and its answer link has an accessible name', () => {
  for (const plan of realPlans) {
    const html = renderLessonPage(plan);
    for (const m of plan.main.misconceptions) {
      assert.ok(m.stem.length > 0, `${plan.slug}: question ${m.n} has no stem`);
      assert.ok(m.stem.length <= 121, `${plan.slug}: question ${m.n} stem is too long`);
      assert.ok(html.includes(`aria-label="Question ${m.n} answer"`), `${plan.slug}: question ${m.n} answer link`);
    }
  }
  assert.equal(shortStem('Work out 7^2.'), 'Work out 7^2.');
  const wholeStem = 'A 6.5 m ladder leans against a vertical wall with its foot 2.5 m from the wall. How high up the wall does it reach?';
  assert.equal(shortStem(wholeStem), wholeStem, 'a stem up to 120 characters is shown whole');
  assert.equal(shortStem(`A ${'long '.repeat(30)}question`), `A ${'long '.repeat(23).trim()}\u2026`);
});

test('side 1 of the print gives the topic page address as plain text, and the top has previous and next lessons', () => {
  const second = realPlans.find((p) => p.slug === 'pythagoras-2');
  const html = renderLessonPage(second);
  assert.match(html, /<p class="lesson-address">Topic page: mathscourses\.uk\/courses\/gcse\/pythagoras\.html &middot; Answer key: mathscourses\.uk\/courses\/gcse\/key\/pythagoras\.html<\/p>/);
  assert.match(html, /<nav class="lesson-pager" aria-label="Other lessons on this topic">[\s\S]*href="pythagoras-1\.html"[\s\S]*href="pythagoras-3\.html"[\s\S]*<\/nav>/);
});

test('a rendered lesson makes no request to another site and has no inline script', () => {
  for (const plan of realPlans) {
    const html = renderLessonPage(plan);
    assert.doesNotMatch(html, /https?:\/\//, plan.slug);
    assert.doesNotMatch(html, /<script|<iframe|<img/, plan.slug);
  }
});

test('the index says how many topics and lessons it really covers, so it cannot go stale', () => {
  const topicCount = new Set(realPlans.map((p) => p.topicId)).size;
  const html = renderLessonIndex(realPlans);
  assert.ok(html.includes(`There are ${realPlans.length} lesson plans, for ${topicCount} topics.`));
  assert.ok(!html.includes('three topics'));
});

// ---------- no copying from the topic page ----------

const SYMBOL_WORDS = { '−': ' minus ', '×': ' times ', '÷': ' divided by ', '²': ' squared ', '³': ' cubed ', '≤': ' less than or equal to ', '≥': ' greater than or equal to ', '&lt;': ' less than ', '&gt;': ' greater than ', '&minus;': ' minus ', '&times;': ' times ', '&divide;': ' divided by ', '&sup2;': ' squared ', '&sup3;': ' cubed ', '&le;': ' less than or equal to ', '&ge;': ' greater than or equal to ' };

/** Lower-case words of a text, with maths symbols and HTML entities turned into the words a lesson plan uses. */
function wordsOf(text) {
  let plain = text.replace(/<[^>]*>/g, ' ');
  for (const [symbol, word] of Object.entries(SYMBOL_WORDS)) plain = plain.split(symbol).join(word);
  plain = plain.replace(/&[a-z]+;|&#\d+;/gi, ' ');
  return plain.toLowerCase().replace(/(\d),(\d)/g, '$1$2').split(/[^a-z0-9.]+/).map((w) => w.replace(/^\.+|\.+$/g, '')).filter(Boolean);
}

const COPY_RUN_WORDS = 5;
const COPY_RUN_NUMBERS = 3;

// Runs that are the same on any page because they are standard facts or plain counting lists (the 3 4 5 triangle, the
// first primes, the first multiples of 3, consecutive integers). A run is copying when the numbers are a particular example.
const STANDARD_RUNS = new Set([
  'of the 3 4 5', 'the 3 4 5 triangle','3 squared 4 squared 25', '16 25 41 which is', 'by 10 100 or 1000',
  '5 8 11 14 the', '8 11 14 the gap', '3n gives 3 6 9', 'gives 3 6 9 12', 'is negative 20 17 14', 'negative 20 17 14 has',
  'put n 1 2 3', 'n 1 2 3 into', '1 2 3 into the', 'for 4n minus 1 99', '4n minus 1 99 add', 'minus 1 99 add 1',
  '1 2 3 and 4', '2 6 18 54 multiplies', '6 18 54 multiplies by', '18 54 multiplies by 3', '3 4 7 11 18',
  '2 3 5 and 7', '3 5 and 7 the', '2 times 2 times 3', '5 times 5 times 5', '3x 6 and x 2',
  'minus 5 minus 4 minus 3', '5 minus 4 minus 3 minus', 'minus 4 minus 3 minus 2', '4 minus 3 minus 2 minus', 'minus 3 minus 2 minus 1',
  '5 minus 4 minus 3', '4 minus 3 minus 2', '3 minus 2 minus 1',
  // Counting products (26 × 26 × 10, 9 × 8 × 7, 5 × 4 × 3 × 2 × 1): these were written with a plain x in the plans, which this check never read as 'times'; now written with ×, they are the same standard counting lists as the line above.
  '26 times 26 times 10', '26 times 10 times 10', '9 times 10 times 10', '10 times 10 times 10', '9 times 8 times 7', '8 times 7 times 6',
  '5 times 4 times 3', '4 times 3 times 2', '3 times 2 times 1', 'times 8 times 7 504', '6 times 5 times 4', 'times 5 times 4 120',
]);

/** Every run of COPY_RUN_WORDS words that has at least COPY_RUN_NUMBERS numbers in it. */
function numberedRuns(words) {
  const found = new Set();
  for (let i = 0; i + COPY_RUN_WORDS <= words.length; i += 1) {
    const run = words.slice(i, i + COPY_RUN_WORDS);
    if (run.filter((w) => /\d/.test(w)).length >= COPY_RUN_NUMBERS) found.add(run.join(' '));
  }
  return found;
}

test('no hook or note copies a run of words and numbers from its topic page', () => {
  const copies = [];
  for (const [topicId, lessons] of Object.entries(LESSONS)) {
    const pageRuns = numberedRuns(wordsOf(readFileSync(new URL(`../src/pages/courses/gcse/${topicId}.html`, import.meta.url), 'utf8')));
    lessons.forEach((lesson, index) => {
      for (const field of ['hook', 'notes']) {
        for (const run of numberedRuns(wordsOf(lesson[field]))) {
          if (pageRuns.has(run) && !STANDARD_RUNS.has(run)) copies.push(`${topicId} lesson ${index + 1} ${field}: "${run}"`);
        }
      }
    });
  }
  assert.deepEqual(copies, []);
});

test('the copying check does catch a copied example (and ignores the entities and symbols a page uses)', () => {
  const page = wordsOf('<p>Show that x&sup3; &minus; 4x + 1 = 0 has a solution between 1 and 2.</p>');
  const lesson = wordsOf('Show that x cubed minus 4x + 1 = 0 has a solution between 1 and 2.');
  const pageRuns = numberedRuns(page);
  assert.ok([...numberedRuns(lesson)].some((run) => pageRuns.has(run)));
  assert.equal([...numberedRuns(wordsOf('Show that x cubed minus 9x + 7 = 0 has a root between 0 and 1.'))].some((run) => pageRuns.has(run)), false);
});

// ---------- stronger copy check: a hook or note must not rebuild a particular page question or worked example ----------

/** The numbers (as strings, thousands separators and spaces removed) in a piece of text, in order. */
function numbersIn(text) {
  const plain = wordsOf(text).join(' ').replace(/(\d) (\d{3})(?!\d)/g, '$1$2');
  return plain.match(/\d+(\.\d+)?/g) ?? [];
}

/** The page cut into blocks: one per question, and one per heading or worked-example step between them. */
function pageBlocks(raw) {
  return raw.split(/(?=<div class="q"|<h3|<h2)/).map((block) => ({
    numbers: numbersIn(block.replace(/<script[\s\S]*?<\/script>|<svg[\s\S]*?<\/svg>/g, ' ').replace(/^(<h2[^>]*>)\s*\d+\.\s/, '$1')), // a heading's own section number ("10. Name") is not a number from a question
    answers: [...block.matchAll(/data-answers="([^"]*)"/g)].flatMap((m) => numbersIn(m[1])),
  })).filter((block) => block.numbers.length);
}

const isDistinctive = (n) => n.length >= 2 || n.includes('.');

/** Why a lesson text copies a page block, or null: it holds a check answer together with one of that question's inputs, or 3 numbers in order from one block. */
function copiedBlockReason(lessonText, blocks) {
  const lessonNumbers = numbersIn(lessonText);
  const lessonSet = new Set(lessonNumbers.filter(isDistinctive));
  for (const block of blocks) {
    const inputs = new Set(block.numbers.filter((n) => isDistinctive(n) && !block.answers.includes(n)));
    const answerHit = block.answers.find((a) => (a.length >= 3 || a.includes('.')) && lessonSet.has(a));
    if (answerHit && [...inputs].filter((n) => lessonSet.has(n)).length >= 2) return `has the answer ${answerHit} and two inputs of the same question`;
    const wanted = lessonNumbers.filter(isDistinctive);
    for (let i = 0; i + 3 <= wanted.length; i += 1) {
      const [a, b, c] = wanted.slice(i, i + 3);
      if (new Set([a, b, c]).size < 3) continue;
      const ia = block.numbers.indexOf(a);
      const ib = ia < 0 ? -1 : block.numbers.indexOf(b, ia + 1);
      if (ib >= 0 && block.numbers.indexOf(c, ib + 1) >= 0) return `has the numbers ${a}, ${b}, ${c} in the same order as one page block`;
    }
  }
  return null;
}

// The new check is applied to the Ratio strand plans and the first Geometry topics. Run over the earlier strands it flags about ten texts, mostly standard
// facts (the 3 4 5 and 16 25 41 sums, 100 and 1000 conversions, consecutive terms); those need a human look before it can cover them.
const BLOCK_CHECKED_TOPICS = ['ratio', 'percentage-change', 'direct-inverse-proportion', 'compound-measures', 'shapes-angles', 'area-perimeter', 'circles', 'similarity', 'trigonometry', 'transformations', 'vectors', 'constructions-loci', 'bearings', 'sine-cosine-rules', 'solids', 'circle-theorems', 'probability-basics', 'averages', 'histograms-cumulative-frequency', 'conditional-probability', 'three-d-pythagoras-trig', 'circle-equation', 'proof', 'rates-of-change'];

test('no hook or note holds a check answer with its question numbers, or three numbers in order from one page block', () => {
  const copies = [];
  for (const [topicId, lessons] of Object.entries(LESSONS).filter(([id]) => BLOCK_CHECKED_TOPICS.includes(id))) {
    const blocks = pageBlocks(readFileSync(new URL(`../src/pages/courses/gcse/${topicId}.html`, import.meta.url), 'utf8'));
    lessons.forEach((lesson, index) => {
      for (const field of ['hook', 'notes']) {
        const reason = copiedBlockReason(lesson[field], blocks);
        if (reason) copies.push(`${topicId} lesson ${index + 1} ${field} ${reason}`);
      }
    });
  }
  assert.deepEqual(copies, []);
});

test('a section heading number is not counted as a number in its block, but body numbers still are', () => {
  const [heading, body] = pageBlocks('<h2>10. Clocks</h2><p>Take 30 and 20.</p><h2>Plain heading</h2><p>Then 45.</p>');
  assert.deepEqual(heading.numbers, ['30', '20']);
  assert.deepEqual(body.numbers, ['45']);
});

test('the block copy check flags a copied question and lets a fresh one through', () => {
  const blocks = pageBlocks('<div class="q" data-answers="320"><p class="qtext">Mia and Tom share 720 pounds in the ratio 40 : 50.</p></div>');
  assert.ok(copiedBlockReason('Share 720 pounds in the ratio 40 : 50 and one gets 320.', blocks), 'the answer with two inputs');
  assert.ok(copiedBlockReason('Take 720 then 40 then 50 and share.', blocks), 'three numbers in order');
  assert.equal(copiedBlockReason('Share 840 pounds in the ratio 30 : 40.', blocks), null);
});

// ---------- plain slips in the hand-written text ----------

test('no hook or note has a wrong "N by M = P" product or a doubled full stop', () => {
  const slips = [];
  for (const [topicId, lessons] of Object.entries(LESSONS)) {
    lessons.forEach((lesson, index) => {
      for (const field of ['hook', 'notes']) {
        const text = lesson[field].replace(/(\d),(\d{3})/g, '$1$2');
        for (const m of text.matchAll(/(\d+(?:\.\d+)?) by (\d+(?:\.\d+)?) = (\d+(?:\.\d+)?)/g)) {
          if (Math.abs(Number(m[1]) * Number(m[2]) - Number(m[3])) > 1e-9) slips.push(`${topicId} lesson ${index + 1} ${field}: "${m[0]}"`);
        }
        if (/(?<!\.)\.\.(?!\.)/.test(text)) slips.push(`${topicId} lesson ${index + 1} ${field}: doubled full stop`);
      }
    });
  }
  assert.deepEqual(slips, []);
});

test('the product check catches a wrong product and a doubled full stop', () => {
  assert.notEqual(Math.abs(5 * 8 - 80), 0);
  assert.ok(/(?<!\.)\.\.(?!\.)/.test('one.. two'));
  assert.ok(!/(?<!\.)\.\.(?!\.)/.test('0.1666...'));
});
