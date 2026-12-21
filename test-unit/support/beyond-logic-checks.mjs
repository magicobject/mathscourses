// Shared checks for the Beyond A-level logic pages (logic-language, logic-necessary-sufficient, logic-quantifiers,
// logic-judging-proofs, logic-ordering-proofs) and the two habit pages they build on.
// Each page's own test file lists its multiple-choice questions with the right option and a check, worked out by
// brute force (truth-table rows, whole numbers in a range, a grid of real numbers, sample functions), and calls the
// helpers below for the parts every logic page must have.
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { join } from 'node:path';
import { TOPICS } from '../../src/book/beyond/topics.mjs';

export const readBeyondPage = (id) => readFileSync(join(import.meta.dirname, '..', '..', 'src', 'pages', 'courses', 'beyond', `${id}.html`), 'utf8');

export const plain = (html) => html
  .replace(/\{md?:([^{}]*)\}/g, (whole, maths) => ` ${maths.replace(/</g, '\u0001').replace(/>/g, '\u0002')} `)
  .replace(/<[^>]+>/g, ' ').replace(/&[a-z]+;/g, ' ').replace(/\s+/g, ' ').replace(/ ([,.;:?])/g, '$1').trim()
  .replace(/\u0001/g, '<').replace(/\u0002/g, '>');

/** Splits a page into its questions, with the parts a check needs. */
export function parseQuestions(source) {
  return source.split(/(?=<div class="q[" ])/).slice(1).map((chunk) => {
    const end = chunk.indexOf('<div class="solution">');
    const block = end === -1 ? chunk : chunk.slice(0, chunk.indexOf('</div>', end) + 6);
    const opening = block.slice(0, block.indexOf('>') + 1);
    const raw = /<p class="qtext">([\s\S]*?)<\/p>/.exec(block)?.[1] ?? '';
    const options = [...block.matchAll(/<li( data-correct| data-why="([^"]*)")?>([\s\S]*?)<\/li>/g)]
      .filter((m) => block.indexOf('<ul class="options">') !== -1 && m.index > block.indexOf('<ul class="options">') && m.index < block.indexOf('</ul>', block.indexOf('<ul class="options">')))
      .map((m) => ({ isCorrect: m[1] === ' data-correct', why: m[2], html: m[3], text: plain(m[3]) }));
    return {
      block,
      raw,
      text: plain(raw),
      type: /data-type="([^"]*)"/.exec(opening)?.[1],
      answers: /data-answers="([^"]*)"/.exec(opening)?.[1],
      isFixedOrder: /data-fixed-order/.test(opening),
      options,
      ladder: [...(/<ol class="ladder">([\s\S]*?)<\/ol>/.exec(block)?.[1] ?? '').matchAll(/<li>/g)].length,
      hasSolution: /<div class="solution">/.test(block),
    };
  });
}

/** The section of the page under one h2, up to the next h2. */
export function sectionUnder(source, heading) {
  const start = source.indexOf(`<h2>${heading}</h2>`);
  assert.notEqual(start, -1, `the page has an h2 "${heading}"`);
  const next = source.indexOf('<h2>', start + 4);
  return source.slice(start, next === -1 ? undefined : next);
}

/** Every case finds exactly one MC question; its right option is the one named; its check passes; every MC question has a case. */
export function checkCases(source, cases) {
  const questions = parseQuestions(source).filter((q) => q.type === 'mc');
  const matched = cases.map((spec) => {
    const found = questions.filter((q) => q.raw.includes(spec.raw));
    assert.equal(found.length, 1, `exactly one MC question matches "${spec.raw.slice(0, 60)}", found ${found.length}`);
    const question = found[0];
    const right = question.options.filter((o) => o.isCorrect);
    assert.equal(right.length, 1, `${spec.raw.slice(0, 50)}: exactly one right option`);
    assert.ok(right[0].text.includes(spec.correct), `${spec.raw.slice(0, 50)}: the right option is "${spec.correct}", page has "${right[0].text}"`);
    if (spec.check) spec.check();
    if (spec.wrongAreWrong) {
      for (const option of question.options.filter((o) => !o.isCorrect)) {
        const isWrong = spec.wrongAreWrong(option.text);
        assert.equal(isWrong, true, `${spec.raw.slice(0, 50)}: the option "${option.text}" is checked here and is wrong`);
      }
    }
    return question;
  });
  assert.equal(new Set(matched).size, cases.length, 'no two cases match the same question');
  assert.deepEqual(questions.filter((q) => !matched.includes(q)).map((q) => q.text.slice(0, 80)), [], 'every MC question on the page has a case');
}

/** Rules for every question: one right option, a reason on each wrong one, a ladder, a solution. */
export function checkEveryQuestion(source) {
  const questions = parseQuestions(source);
  assert.ok(questions.length > 0);
  for (const q of questions) {
    const label = q.text.slice(0, 60);
    assert.ok(q.ladder >= 1, `${label}: a "Help, I'm stuck!" ladder`);
    assert.ok(q.hasSolution, `${label}: a solution`);
    if (q.type === 'mc') {
      assert.ok(q.options.length >= 4, `${label}: at least four options`);
      assert.equal(q.options.filter((o) => o.isCorrect).length, 1, `${label}: exactly one right option`);
      for (const option of q.options.filter((o) => !o.isCorrect)) assert.ok(option.why && option.why.length > 20, `${label}: the wrong option "${option.text}" says why it is wrong`);
      assert.equal(new Set(q.options.map((o) => o.text)).size, q.options.length, `${label}: no two options the same`);
    }
  }
}

/** The exam-style questions: 4 to 6, multiple choice, at least 5 options, lettered A, B, C ... in a fixed order. */
export function checkExamStyle(source) {
  const questions = parseQuestions(sectionUnder(source, 'Exam style'));
  assert.ok(questions.length >= 4 && questions.length <= 6, `4 to 6 exam-style questions, found ${questions.length}`);
  for (const q of questions) {
    const label = q.text.slice(0, 60);
    assert.equal(q.type, 'mc', `${label}: multiple choice`);
    assert.ok(q.isFixedOrder, `${label}: options in a fixed order`);
    assert.ok(q.options.length >= 5, `${label}: at least five options`);
    q.options.forEach((option, index) => assert.ok(option.html.startsWith(`<b>${String.fromCharCode(65 + index)}</b> `), `${label}: option ${index + 1} is lettered ${String.fromCharCode(65 + index)}`));
  }
}

/** The parts every rewritten logic page has: path box, drill-to-exam box, next link, and no arrow symbols. */
export function checkLogicPageParts(source, { id, nextId, nextTitle, numberedSections }) {
  assert.match(source, /\{page-facts\}\s*\{\/page-facts\}/);
  assert.match(source, /<div class="key path-box">\s*<h2>Your path on this page<\/h2>/, 'a "Your path on this page" box at the top');
  assert.ok(source.indexOf('<h2>Your path on this page</h2>') === source.indexOf('<h2>'), 'the path box comes before the first section');
  for (const line of ['Time:', 'If you already know it:', 'Leave with this one habit:']) assert.ok(source.includes(`<p><b>${line}</b> `), `the path box has a "${line}" line`);
  assert.match(source, /class="flip-section"/);
  assert.match(source, /<h2>Spot the mistake<\/h2>/);
  assert.match(source, /<h2>From drill to exam<\/h2>/);
  const drill = sectionUnder(source, 'From drill to exam');
  assert.match(drill, /<div class="worked">\s*<h3>Worked example: /, 'From drill to exam shows a worked exam-hard question');
  for (const heading of ['Why the examples on this page are small', 'What the real question looks like', 'Scaling up from the drill']) assert.ok(drill.includes(`<h3>${heading}</h3>`), `From drill to exam has "${heading}"`);
  assert.doesNotMatch(drill, /<div class="q[" ]/, 'the exam-hard question is shown, not asked');
  assert.match(source, /<h2>Exam style<\/h2>/);
  assert.ok(source.indexOf('<h2>From drill to exam</h2>') < source.indexOf('<h2>Exam style</h2>'));
  assert.match(source, new RegExp(`data-checklist="${id}"`));
  assert.match(source, /\{unlocks\}/);
  const index = TOPICS.findIndex((topic) => topic.id === id);
  const [back, next] = [TOPICS[index - 1], TOPICS[index + 1]];
  assert.equal(next.id, nextId, 'the next topic in course order');
  assert.equal(next.title, nextTitle, 'the next topic title');
  assert.ok(source.includes(`<p><b>Next:</b> <a href="${next.id}.html">${next.title}</a>. <b>Back:</b> <a href="${back.id}.html">${back.title}</a>.</p>`), `Next and Back links to ${next.id} and ${back.id}`);
  assert.deepEqual([...source.matchAll(/<h2>(\d+)\. ([^<]+)<\/h2>/g)].map((m) => Number(m[1])), Array.from({ length: numberedSections }, (_, i) => i + 1));
  assert.equal(/\b(just|simply|easy|easily|obviously|clearly)\b/i.test(plain(source)), false, 'a banned word');
  assert.equal(/https?:\/\//.test(source), false, 'no external link');
  const warmUp = sectionUnder(source, 'Warm-up: what do you remember?');
  if ((warmUp.match(/<div class="q[" ]/g) ?? []).length === 1) assert.doesNotMatch(source, /(both|every) warm-up answer/i, 'the path box speaks of one warm-up question');
  checkNoArrows(source);
}

/** Task brief for the logic rewrite (21 Dec 2026): no arrow symbols on the logic pages; implication is written in words. */
export function checkNoArrows(source) {
  assert.equal(/[\u2190-\u21FF\u27F0-\u27FF]/.test(source), false, 'no arrow character');
  assert.equal(/&(rArr|hArr|lArr|rarr|larr|harr|implies|iff|Rightarrow|Leftarrow|Leftrightarrow|longrightarrow);/i.test(source), false, 'no arrow entity');
  const maths = [...source.matchAll(/\{md?:([^{}]*)\}/g)].map((m) => m[1]);
  assert.deepEqual(maths.filter((m) => /=>|->/.test(m.replace(/<=/g, ' ').replace(/>=/g, ' '))), [], 'no arrow written in maths');
}

// Brute-force helpers.
export const range = (low, high) => Array.from({ length: high - low + 1 }, (_, i) => low + i);
export const implies = (p, q) => !p || q;
export const isPrime = (n) => n > 1 && range(2, Math.floor(Math.sqrt(n))).every((d) => n % d !== 0);
export const isEven = (n) => n % 2 === 0;
export const isMultipleOf = (k) => (n) => n % k === 0;
export const ROWS2 = [[true, true], [true, false], [false, true], [false, false]];
/** True when the two sentences agree in every row of the truth table for P and Q. */
export const sameInEveryRow = (first, second) => ROWS2.every(([p, q]) => first(p, q) === second(p, q));
/** A grid of real numbers from -10 to 10 in steps of 0.05. */
export const REAL_GRID = range(-200, 200).map((i) => i / 20);
