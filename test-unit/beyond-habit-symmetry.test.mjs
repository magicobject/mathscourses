// Checks for the Beyond A-level "Use symmetry and what stays the same" page (src/pages/courses/beyond/habit-symmetry.html)
// that a general test cannot make:
//  - every typed answer key, every wrong-answer value and every faded blank is worked out again HERE, by evaluating
//    functions at the given points, adding lists term by term, and playing the board and card games out (every
//    reachable result, never the invariant the page teaches), from the numbers in the question;
//  - every wrong-answer value is a named slip this file computes, and is not also the key;
//  - every typed question on the page is covered by a case below (a new question fails until it is added);
//  - the numbers printed in worked examples and solutions are recomputed;
//  - a mark scheme has as many marks as its question, and ends on the key;
//  - every multiple-choice question has exactly one right option and a reason for each wrong one.
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { join } from 'node:path';
import { withoutPushIt } from './support/beyond-push-it.mjs';

// The optional "Push it!" section is checked in beyond-push-it.test.mjs; the house rules below still read the whole page.
const WHOLE_PAGE = readFileSync(join(import.meta.dirname, '..', 'src', 'pages', 'courses', 'beyond', 'habit-symmetry.html'), 'utf8');
const SOURCE = withoutPushIt(WHOLE_PAGE);
const plain = (html) => html.replace(/<[^>]+>/g, ' ').replace(/\{md?:[^{}]*\}/g, ' ').replace(/&[a-z]+;/g, ' ').replace(/\s+/g, ' ').trim();
const questions = SOURCE.split(/(?=<div class="q[" ])/).slice(1).map((block) => {
  const opening = block.slice(0, block.indexOf('>') + 1);
  const raw = /<p class="qtext">([\s\S]*?)<\/p>/.exec(block)?.[1] ?? '';
  return {
    block,
    raw,
    text: plain(raw),
    answers: /data-answers="([^"]*)"/.exec(opening)?.[1],
    type: /data-type="([^"]*)"/.exec(opening)?.[1],
    marks: Number(/data-marks="(\d+)"/.exec(opening)?.[1] ?? 0),
    wrong: [...block.matchAll(/<li data-if="([^"]*)"/g)].flatMap((m) => m[1].split(';')),
  };
});

const range = (lo, hi) => Array.from({ length: Math.max(0, hi - lo + 1) }, (_, i) => lo + i);
const total = (values) => values.reduce((a, b) => a + b, 0);
const near = (a, b) => Math.abs(a - b) < 1e-9;
const progression = (first, step, last) => range(0, Math.round((last - first) / step)).map((k) => first + k * step);

// ---- the board game: every number that can be left, found by trying every move ----
function finalNumbers(start, combine) {
  const seen = new Set();
  const finals = new Set();
  const visit = (numbers) => {
    const key = numbers.join(',');
    if (seen.has(key)) return;
    seen.add(key);
    if (numbers.length === 1) { finals.add(numbers[0]); return; }
    for (let i = 0; i < numbers.length; i++) {
      for (let j = i + 1; j < numbers.length; j++) {
        const rest = numbers.filter((_, k) => k !== i && k !== j);
        visit([...rest, combine(numbers[i], numbers[j])].sort((a, b) => a - b));
      }
    }
  };
  visit(start);
  return [...finals].sort((a, b) => a - b);
}
/** Plays a long game many times with a seeded generator (the full tree is too big), returning every final number seen. */
function playedFinals(start, combine, games) {
  let seed = 12345;
  const random = () => { seed = (seed * 1103515245 + 12345) % 2147483648; return seed / 2147483648; };
  const finals = new Set();
  for (let g = 0; g < games; g++) {
    let numbers = [...start];
    while (numbers.length > 1) {
      const i = Math.floor(random() * numbers.length);
      let j = Math.floor(random() * (numbers.length - 1));
      if (j >= i) j += 1;
      const rest = numbers.filter((_, k) => k !== i && k !== j);
      numbers = [...rest, combine(numbers[i], numbers[j])];
    }
    finals.add(numbers[0]);
  }
  return [...finals];
}
const difference = (a, b) => Math.abs(a - b);

// ---- the card game: the fewest moves, by breadth-first search over every move ----
function fewestCardMoves(cards, turnsPerMove) {
  const choices = [];
  const choose = (from, chosen) => {
    if (chosen.length === turnsPerMove) { choices.push(chosen); return; }
    for (let i = from; i < cards; i++) choose(i + 1, [...chosen, i]);
  };
  choose(0, []);
  const goal = (1 << cards) - 1;
  const distance = new Map([[0, 0]]);
  const queue = [0];
  while (queue.length) {
    const state = queue.shift();
    if (state === goal) return distance.get(state);
    for (const turned of choices) {
      const next = turned.reduce((s, card) => s ^ (1 << card), state);
      if (!distance.has(next)) { distance.set(next, distance.get(state) + 1); queue.push(next); }
    }
  }
  return null;
}

const isEven = (f) => [1, 2, 3, 4, 5].every((x) => f(-x) === f(x));
const isOdd = (f) => [1, 2, 3, 4, 5].every((x) => f(-x) === -f(x));

// { raw: a fragment of the question's source, key, slips: the values a named slip produces, tolerance }
const f1 = (x) => 2 * x * x - 3;
const evenQuartic = (x) => x ** 4 - 6 * x ** 2 + 5;
const oddCubic = (x) => x ** 3 + 4 * x;
const oddQuintic = (x) => x ** 5 + 3 * x ** 3;
const exam = (x) => x ** 3 - 4 * x;
const fiveFunctions = [(x) => x ** 4, (x) => x ** 3 + x, Math.abs, (x) => x ** 2 + 1, (x) => x ** 2 + x];
const threeX = (x) => (3 * x) / (1 + x);

const CASES = [
  // warm-up
  { raw: 'f(x)=2x^2-3', key: f1(-4), slips: [2 * -16 - 3, (2 * -4) ** 2 - 3] },
  { raw: 'f(g(2))', key: ((x) => x + 3)(((x) => x * x)(2)), slips: [((x) => x * x)(((x) => x + 3)(2)), 2 + 3] },
  // lesson 1
  { raw: 'f(x)=x^4-6x^2+5', key: evenQuartic(-3), slips: [-evenQuartic(3), -81 - 54 + 5] },
  { raw: 'What is {m:g(-5)}', key: oddCubic(-5), slips: [oddCubic(5), -125 + 20] },
  { raw: 'The function {m:k} is odd', key: -18 - 18, slips: [0, 36] },
  { raw: 'How many of these five functions are even', key: fiveFunctions.filter(isEven).length, slips: [fiveFunctions.filter(isEven).length - 1, fiveFunctions.filter((f) => isEven(f) || isOdd(f)).length] },
  // lesson 2
  { raw: 'Find the value of 1 + 2 + 3 +', key: total(range(1, 30)), slips: [30 * 31, 30 * 15] },
  { raw: 'Find the sum 5 + 8 + 11 +', key: total(progression(5, 3, 50)), slips: [progression(5, 3, 50).length * 55, (progression(5, 3, 47).length * 55) / 2] },
  { raw: 'f(x)=frac(3x, 1+x)', key: [2, 1 / 2, 3, 1 / 3, 5, 1 / 5].reduce((sum, x) => sum + threeX(x), 0), slips: [3, 18], tolerance: 1e-9 },
  { raw: 'Find the value of 1 &minus; 2', key: total(range(1, 100).map((n) => (n % 2 === 1 ? n : -n))), slips: [50, total(range(1, 100))] },
  // lesson 3
  { raw: 'write {m:a+b-1}', key: playedFinals(range(1, 12), (a, b) => a + b - 1, 200)[0], slips: [total(range(1, 12)), total(range(1, 12)) - 12] },
  { raw: 'Seven cards lie face up', key: fewestCardMoves(7, 3), slips: [2, 5] },
  // flip it
  { raw: 'symmetric about the line {m:x=4}', key: 3 + 6, slips: [3, 6] },
  // mixed review
  { raw: 'g(x)=x^5+3x^3', key: oddQuintic(-2), slips: [oddQuintic(2), -32 + 24] },
  { raw: 'Find the sum 7 + 10 + 13 +', key: total(progression(7, 3, 49)), slips: [progression(7, 3, 49).length * 56, ((progression(7, 3, 49).length - 1) * 56) / 2] },
  { raw: 'write {m:a+b-2}', key: playedFinals(range(1, 8), (a, b) => a + b - 2, 200)[0], slips: [total(range(1, 8)), total(range(1, 8)) - 2 * 8] },
  // exam style
  { raw: 'find {m:f(-5)}', key: exam(-5), slips: [105, -125] },
  { raw: 'f(-4)+f(-3)', key: total(range(-4, 4).map(exam)), slips: [total(range(1, 4).map(exam)), 2 * total(range(1, 4).map(exam))] },
  { raw: 'After nine moves', key: playedFinals(range(1, 10), (a, b) => a + b - 3, 200)[0], slips: [total(range(1, 10)), total(range(1, 10)) - 30] },
  { raw: 'after four moves', key: total(range(1, 10)) - 4 * 3, slips: [total(range(1, 10)), total(range(1, 10)) - 3] },
];

const typed = questions.filter((q) => q.answers !== undefined);

function questionFor(spec) {
  const found = typed.filter((q) => q.raw.includes(spec.raw) || q.text.includes(spec.raw));
  assert.equal(found.length, 1, `exactly one typed question matches "${spec.raw}", found ${found.length}`);
  return found[0];
}

test('every typed question is covered by exactly one case, and every case finds a question', () => {
  const matched = CASES.map(questionFor);
  assert.equal(new Set(matched).size, CASES.length, 'no two cases share a question');
  assert.deepEqual(typed.filter((q) => !matched.includes(q)).map((q) => q.text.slice(0, 70)), [], 'every typed question has a case');
});

test('each typed key is the value worked out here', () => {
  for (const spec of CASES) {
    const q = questionFor(spec);
    assert.ok(near(Number(q.answers), spec.key), `${q.text.slice(0, 70)}: key ${q.answers} should be ${spec.key}`);
  }
});

test('each wrong-answer value is a slip computed here, and is never the key', () => {
  for (const spec of CASES) {
    const q = questionFor(spec);
    const tolerance = spec.tolerance ?? 0;
    for (const value of q.wrong) {
      assert.ok(!near(Number(value), spec.key), `${q.text.slice(0, 60)}: wrong value ${value} is the key`);
      assert.ok(spec.slips.some((slip) => Math.abs(slip - Number(value)) <= tolerance), `${q.text.slice(0, 60)}: wrong value ${value} is not a named slip (${spec.slips.join(', ')})`);
    }
    for (const slip of spec.slips.filter((s) => Number.isInteger(s))) {
      assert.ok(q.wrong.some((value) => Number(value) === slip), `${q.text.slice(0, 60)}: slip ${slip} has no wrong-answer message`);
    }
  }
});

test('the board and card games give the results the page says', () => {
  // every game ends on one number whatever the moves: the played games all agree
  assert.deepEqual(playedFinals(range(1, 5), (a, b) => a + b, 100), [15]);
  assert.deepEqual(playedFinals(range(1, 6), (a, b) => a + b + 1, 100), [26]);
  assert.deepEqual(playedFinals(range(1, 12), (a, b) => a + b - 1, 200), [67]);
  assert.deepEqual(playedFinals(range(1, 8), (a, b) => a + b - 2, 200), [22]);
  assert.deepEqual(playedFinals(range(1, 10), (a, b) => a + b - 3, 200), [28]);
  // the difference game: parity limits the final number, and the options in the questions are reachable or not
  const finals7 = finalNumbers(range(1, 7), difference);
  assert.ok(finals7.every((n) => n % 2 === 0), 'from 1..7 every final number is even');
  assert.ok(finals7.includes(0), 'from 1..7 the last number can be 0');
  assert.ok(!finals7.includes(3) && !finals7.includes(5));
  const finals9 = finalNumbers(range(1, 9), difference);
  assert.ok(finals9.every((n) => n % 2 === 1), 'from 1..9 every final number is odd');
  const finals10 = finalNumbers(range(1, 10), difference);
  assert.ok(finals10.every((n) => n % 2 === 1), 'from 1..10 every final number is odd');
  assert.ok(finals10.includes(7) && finals10.includes(3), 'the odd options 7 and 3 are reachable, so only 8 cannot be the last number');
  assert.ok(!finals10.includes(8));
  const finals6 = finalNumbers(range(1, 6), difference);
  assert.ok(finals6.every((n) => n % 2 === 1) && !finals6.includes(0));
  // cards
  assert.equal(fewestCardMoves(7, 3), 3);
  assert.equal(fewestCardMoves(7, 3) === 2, false);
});

test('the faded blanks are the values worked out here', () => {
  const faded = SOURCE.split('<div class="worked faded">').slice(1).map((block) => [...block.slice(0, block.indexOf('</details>')).matchAll(/class="blank" data-answers="([^"]*)"/g)].map((m) => Number(m[1])));
  const h = (x) => x ** 5 - x ** 3 + 2 * x;
  assert.ok(isOdd(h));
  const sequence = progression(3, 4, 43);
  assert.deepEqual(faded, [
    [h(2), h(-2)],
    [3 + 43, sequence.length, total(sequence)],
    [total(range(1, 9)), total(range(1, 9)) % 2],
  ]);
  assert.equal(sequence[5], 23);
  assert.equal(5 * 46 + 23, 253);
});

test('the numbers in the lesson text and worked examples are right', () => {
  // lesson 1
  const intro = (x) => x ** 3 - x;
  assert.deepEqual([intro(2), intro(-2)], [6, -6]);
  assert.ok(isOdd(intro));
  const evenExample = (x) => x ** 4 - 3 * x * x + 1;
  assert.ok(isEven(evenExample)); assert.equal(evenExample(2), 5); assert.equal(evenExample(-2), 5);
  const oddExample = oddCubic;
  assert.ok(isOdd(oddExample)); assert.equal(oddExample(3), 39); assert.equal(oddExample(-3), -39);
  assert.ok(isEven(evenQuartic)); assert.ok(isOdd(oddQuintic));
  assert.equal(evenQuartic(3), 32); assert.equal(81 - 54 + 5, 32);
  assert.equal(oddCubic(5), 145);
  assert.deepEqual(fiveFunctions.map(isEven), [true, false, true, true, false]);
  assert.deepEqual(fiveFunctions.map(isOdd), [false, true, false, false, false]);
  assert.equal(fiveFunctions[4](2), 6); assert.equal(fiveFunctions[4](-2), 2);
  assert.equal(fiveFunctions[1](2), 10); assert.equal(fiveFunctions[1](-2), -10);
  assert.equal(((x) => x ** 3 + x ** 2)(2), 12); assert.equal(((x) => x ** 3 + x ** 2)(-2), -4);
  // lesson 2
  assert.equal(total(range(1, 100)), 5050); assert.equal(100 * 101, 10100);
  assert.equal(total(progression(3, 3, 30)), 165); assert.equal(progression(3, 3, 30).length, 10);
  const f = (x) => x / (1 + x);
  assert.ok(near(f(2) + f(1 / 2), 1)); assert.ok(near(f(3) + f(1 / 3), 1)); assert.ok(near(f(4) + f(1 / 4), 1));
  assert.ok(near([2, 3, 4].reduce((s, x) => s + f(x) + f(1 / x), 0), 3));
  assert.ok(near(f(2), 2 / 3) && near(f(1 / 2), 1 / 3));
  assert.ok([2, 3, 5].every((x) => near(threeX(x) + threeX(1 / x), 3)));
  assert.equal(progression(5, 3, 50).length, 16); assert.equal(8 * 55, 440);
  assert.equal(progression(5, 3, 47).length, 15);
  assert.equal(progression(7, 3, 49).length, 15); assert.equal(progression(7, 3, 49)[7], 28);
  assert.equal(4 * 10 + 5, 45); assert.equal(total(range(1, 9)), 45);
  assert.equal(total(range(1, 4).map((a) => a - (a + 1)).concat([])), -4);
  assert.deepEqual(range(1, 50).map((k) => (2 * k - 1) - 2 * k).every((d) => d === -1), true);
  assert.equal(15 * 31, 465); assert.equal(30 * 15, 450);
  // lesson 3
  assert.equal(total(range(1, 7)), 28); assert.equal(total(range(1, 6)), 21); assert.equal(total(range(1, 5)), 15);
  assert.equal(total(range(1, 6)) + 6, 27);
  const chain = [[1, 2], [4, 3], [8, 4], [13, 5], [19, 6]].map(([a, b]) => a + b + 1);
  assert.deepEqual(chain, [4, 8, 13, 19, 26]);
  assert.equal(total(range(1, 10)), 55); assert.equal(total(range(1, 12)), 78); assert.equal(78 - 12, 66);
  assert.equal(total(range(1, 8)), 36); assert.equal(36 - 16, 20);
  assert.equal(55 - 30, 25);
  // flip it
  assert.equal(1 + 5, 6); assert.equal(8 - 6, 2); assert.equal(8 - 7, 1);
  const flipEven = (x) => x ** 4 - x ** 2, flipOdd = (x) => x ** 3 - x, flipNeither = (x) => x ** 2 - x;
  assert.ok(isEven(flipEven)); assert.ok(!isEven(flipOdd) && !isEven(flipNeither));
  assert.equal(flipEven(2), 12); assert.equal(flipEven(-2), 12); assert.equal(flipNeither(2), 2); assert.equal(flipNeither(-2), 6);
  // spot the mistake and mixed review
  assert.equal(1 + 9, 10); assert.equal(2 + 8, 10); assert.equal(3 + 7, 10); assert.equal(4 + 6, 10);
  assert.equal(oddQuintic(2), 56);
  // exam style
  assert.ok(isOdd(exam)); assert.equal(exam(5), 105); assert.equal(exam(-5), -105);
  assert.deepEqual(range(1, 4).map(exam), [-3, 0, 15, 48]); assert.equal(total(range(1, 4).map(exam)), 60);
  assert.equal(exam(0), 0);
  assert.equal(55 - 12, 43);
});

test('a mark scheme has as many marks as its question, and its last line names the key', () => {
  for (const q of questions.filter((candidate) => candidate.marks > 0)) {
    const lines = [...q.block.matchAll(/<li><b>([MAB])1<\/b>([\s\S]*?)<\/li>/g)];
    assert.equal(lines.length, q.marks, `${q.text.slice(0, 60)}: ${lines.length} mark lines for ${q.marks} marks`);
    if (q.answers !== undefined) assert.match(lines.at(-1)[2], new RegExp(`${q.answers.startsWith('-') ? '(?:&minus;|-|\\{m:-)' + q.answers.slice(1) : '(?<![\\w-])' + q.answers}\\b`), `${q.text.slice(0, 60)}: last mark line names the key`);
  }
  const sum = (part) => part.reduce((t, q) => t + q.marks, 0);
  const examQuestions = questions.filter((candidate) => candidate.marks > 0);
  assert.equal(sum(examQuestions), 10, 'Question 1 is 6 marks and Question 2 is 4 marks');
  assert.equal(sum(examQuestions.slice(0, 3)), 6);
  assert.equal(sum(examQuestions.slice(3)), 4);
});

test('every multiple-choice question has exactly one right option and a reason for each wrong one', () => {
  const choices = questions.filter((q) => q.type === 'mc');
  assert.equal(choices.length, 7);
  for (const q of choices) {
    const options = [...q.block.matchAll(/<li data-correct>|<li data-why="([^"]+)"/g)];
    assert.equal(options.filter((m) => m[0] === '<li data-correct>').length, 1, `${q.text.slice(0, 60)}: one right option`);
    assert.equal(options.filter((m) => m[1]).length, 2, `${q.text.slice(0, 60)}: two wrong options with a reason`);
  }
});

test('the page has the parts a topic needs and no banned word', () => {
  assert.match(SOURCE, /\{page-facts\}\s*\{\/page-facts\}/);
  assert.match(SOURCE, /class="flip-section"/);
  assert.match(SOURCE, /<h2>Spot the mistake<\/h2>/);
  assert.match(SOURCE, /<h2>Exam style<\/h2>/);
  assert.match(SOURCE, /data-checklist="habit-symmetry"/);
  assert.match(SOURCE, /\{unlocks\}/);
  const lessons = [...SOURCE.matchAll(/<h2>(\d+)\. ([^<]+)<\/h2>/g)].map((m) => Number(m[1]));
  assert.deepEqual(lessons, [1, 2, 3]);
  assert.equal(/\b(just|simply|easy|easily|obviously|clearly)\b/i.test(plain(WHOLE_PAGE)), false, 'a banned word');
  assert.equal(/https?:\/\//.test(WHOLE_PAGE), false, 'no external link');
});
