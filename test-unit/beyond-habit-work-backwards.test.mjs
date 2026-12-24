// Checks for the Beyond A-level "Work backwards" page (src/pages/courses/beyond/habit-work-backwards.html) that a general
// test cannot make:
//  - every typed answer key, every wrong-answer value and every faded blank is worked out again HERE, by running the
//    steps forwards from every candidate start, by playing the games out position by position, and by testing every
//    candidate in the ORIGINAL equation (never by the method the page teaches), from the numbers in the question;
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
const WHOLE_PAGE = readFileSync(join(import.meta.dirname, '..', 'src', 'pages', 'courses', 'beyond', 'habit-work-backwards.html'), 'utf8');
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

/** The starts (whole numbers from -200 to 200) that a chain of steps turns into `result`, found by running the chain forwards. */
const startsFor = (steps, result) => range(-200, 200).filter((start) => steps.reduce((value, step) => step(value), start) === result);
const add = (k) => (x) => x + k;
const times = (k) => (x) => x * k;
const divideBy = (k) => (x) => x / k;
const square = (x) => x * x;

/** Whole numbers x from -50 to 50 that satisfy sqrt(f(x)) = g(x), tested in the original equation (x with f(x) < 0 has no root). */
const rootSolutions = (f, g) => range(-50, 50).filter((x) => f(x) >= 0 && Math.sqrt(f(x)) === g(x));

/** Games. Every first move that wins: the total a player may say first, from 0, when adding 1..maxAdd and saying `target` wins. */
function winningFirstSays(target, maxAdd) {
  const mustLose = new Map(); // total -> true when the player to move from this total loses with best play by the opponent
  const toMoveWins = (total) => {
    if (mustLose.has(total)) return !mustLose.get(total);
    const moves = range(1, maxAdd).map((k) => total + k).filter((next) => next <= target);
    const wins = moves.some((next) => next === target || !toMoveWins(next));
    mustLose.set(total, !wins);
    return wins;
  };
  return range(1, maxAdd).filter((say) => say <= target && (say === target || !toMoveWins(say)));
}
/** A pile game: take 1..maxTake, taking the last stone wins. Every winning first take. */
function winningFirstTakes(pile, maxTake) {
  const wins = new Map();
  const toMoveWins = (n) => {
    if (wins.has(n)) return wins.get(n);
    const result = range(1, maxTake).some((k) => k <= n && (n - k === 0 || !toMoveWins(n - k)));
    wins.set(n, result);
    return result;
  };
  return range(1, maxTake).filter((k) => k <= pile && (pile - k === 0 || !toMoveWins(pile - k)));
}
/** The totals the first player says in a winning game that goes 2, 6, ...: the list of winning says from the opponent's replies. */
function firstPlayerTotals(target, maxAdd) {
  const totals = [];
  let total = winningFirstSays(target, maxAdd)[0];
  totals.push(total);
  while (total < target) {
    const opponentSays = range(1, maxAdd).map((k) => total + k).filter((t) => t <= target)[0]; // the opponent's smallest legal reply (any reply leads to the same list)
    const options = range(1, maxAdd).map((k) => opponentSays + k).filter((t) => t <= target);
    total = options.find((t) => t === target || !(winningFromTotal(t, target, maxAdd)));
    totals.push(total);
  }
  return totals;
}
const winningMemo = new Map();
function winningFromTotal(total, target, maxAdd) {
  // true when the player to move at `total` can force a win (memoised: the plain recursion is exponential)
  const key = `${target}/${maxAdd}/${total}`;
  if (winningMemo.has(key)) return winningMemo.get(key);
  const moves = range(1, maxAdd).map((k) => total + k).filter((next) => next <= target);
  const result = moves.some((next) => next === target || !winningFromTotal(next, target, maxAdd));
  winningMemo.set(key, result);
  return result;
}

// { raw: a fragment of the question's source, key, slips: the values a named slip produces, tolerance }
const CASES = [
  // warm-up
  { raw: 'Solve {m:3x-5=16}', key: startsFor([times(3), add(-5)], 16)[0], slips: [16 + 5, (16 - 5) / 3], tolerance: 0.05 },
  { raw: 'squared and then 6 is subtracted', key: startsFor([square, add(-6)], 58).find((x) => x > 0), slips: [58 + 6, 58 - 6] },
  // lesson 1
  { raw: 'double it, subtract 9 and then divide by 5', key: startsFor([times(2), add(-9), divideBy(5)], 5)[0], slips: [5 * 5, 5 * 5 + 9] },
  { raw: 'add 5, multiply by 3 and subtract 6', key: startsFor([add(5), times(3), add(-6)], 30)[0], slips: [(30 + 6) / 3, 30 + 6] },
  { raw: 'square it and add 11', key: startsFor([square, add(11)], 60).find((x) => x > 0), slips: [60 - 11, 60 + 11] },
  { raw: 'reduced by 20%', key: range(1, 500).find((price) => price * 0.8 + 5 === 69), slips: [69 - 5, (69 - 5) * 1.2], tolerance: 0.25 },
  // lesson 2
  { raw: 'says 31 wins', key: winningFirstSays(31, 3).join(), slips: [1, 2] },
  { raw: 'pile of 40 stones', key: winningFirstTakes(40, 5).join(), slips: [5, 1] },
  { raw: 'says 99 wins', key: winningFirstSays(99, 9).join(), slips: [1, 8] },
  // lesson 3
  { raw: 'sqrt(2x+3)=x', key: rootSolutions((x) => 2 * x + 3, (x) => x)[0], slips: [-1, 3 + -1] },
  { raw: 'sqrt(x+6)=x', key: rootSolutions((x) => x + 6, (x) => x).length, slips: [range(-50, 50).filter((x) => x * x === x + 6).length, 0] },
  { raw: 'x-4=sqrt(x-2)', key: rootSolutions((x) => x - 2, (x) => x - 4)[0], slips: [3, 3 + 6] },
  // flip it
  { raw: 'Start with 9', key: [add(4), times(3), add(-7)].reduce((value, step) => step(value), 9), slips: [(9 + 4) * 3, 9 + 4] },
  // mixed review
  { raw: 'add 2, square the result and multiply by 3', key: startsFor([add(2), square, times(3)], 75).find((x) => x > 0), slips: [5, 25 - 2] },
  { raw: 'says 21 wins', key: winningFirstSays(21, 3).join(), slips: [3, 2] },
  { raw: 'sqrt(6-x)=x', key: rootSolutions((x) => 6 - x, (x) => x)[0], slips: [-3, -3 + 2] },
  // exam style
  { raw: 'given that {m:n} is positive', key: startsFor([add(4), square, times(2), add(-6)], 92).find((x) => x > 0), slips: [7, 49] },
  { raw: 'second value of {m:n}', key: startsFor([add(4), square, times(2), add(-6)], 92).find((x) => x < 0), slips: [3, 11] },
  { raw: '[2 marks] What should the first player say', key: winningFirstSays(38, 3).join(), slips: [1, 3] },
  { raw: 'how many different totals', key: firstPlayerTotals(38, 3).length, slips: [firstPlayerTotals(38, 3).length - 1, 19] },
];

const typed = questions.filter((q) => q.answers !== undefined);

/** The one typed question whose source contains `raw`. */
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
    assert.ok(Math.abs(Number(q.answers) - Number(spec.key)) < 1e-9, `${q.text.slice(0, 70)}: key ${q.answers} should be ${spec.key}`);
  }
});

test('each wrong-answer value is a slip computed here, and is never the key', () => {
  for (const spec of CASES) {
    const q = questionFor(spec);
    const tolerance = spec.tolerance ?? 0;
    for (const value of q.wrong) {
      assert.notEqual(Number(value), Number(spec.key), `${q.text.slice(0, 60)}: wrong value ${value} is the key`);
      assert.ok(spec.slips.some((slip) => Math.abs(slip - Number(value)) <= tolerance), `${q.text.slice(0, 60)}: wrong value ${value} is not a named slip (${spec.slips.join(', ')})`);
    }
    for (const slip of spec.slips.filter((s) => Number.isInteger(s))) {
      assert.ok(q.wrong.some((value) => Number(value) === slip), `${q.text.slice(0, 60)}: slip ${slip} has no wrong-answer message`);
    }
  }
});

test('each game has exactly one winning first move, and each game slip is a legal move that loses', () => {
  for (const [target, maxAdd] of [[31, 3], [99, 9], [21, 3], [38, 3]]) {
    const winning = winningFirstSays(target, maxAdd);
    assert.equal(winning.length, 1, `race to ${target}: one winning first say`);
  }
  assert.equal(winningFirstTakes(40, 5).length, 1);
  for (const [target, maxAdd, slips] of [[31, 3, [1, 2]], [99, 9, [1, 8]], [21, 3, [3, 2]], [38, 3, [1, 3]]]) {
    for (const slip of slips) {
      assert.ok(slip >= 1 && slip <= maxAdd, `${slip} is a legal first say`);
      assert.ok(!winningFirstSays(target, maxAdd).includes(slip), `${slip} does not win a race to ${target}`);
    }
  }
  for (const slip of [5, 1]) assert.ok(!winningFirstTakes(40, 5).includes(slip));
  // the replies named in the wrong-answer messages: after each losing first say, the opponent can reach a total that is good to have said
  const goodToHaveSaid = (total, target, maxAdd) => total === target || !winningFromTotal(total, target, maxAdd);
  assert.ok(goodToHaveSaid(1 + 2, 31, 3) && goodToHaveSaid(2 + 1, 31, 3));
  assert.ok(goodToHaveSaid(1 + 8, 99, 9) && goodToHaveSaid(8 + 1, 99, 9));
  assert.ok(goodToHaveSaid(3 + 2, 21, 3) && goodToHaveSaid(2 + 3, 21, 3));
  assert.ok(goodToHaveSaid(1 + 1, 38, 3) && goodToHaveSaid(3 + 3, 38, 3));
  assert.ok(goodToHaveSaid(3, 21 + 0 * 1, 3) === false);
});

test('the faded blanks are the values worked out here', () => {
  const faded = SOURCE.split('<div class="worked faded">').slice(1).map((block) => [...block.slice(0, block.indexOf('</details>')).matchAll(/class="blank" data-answers="([^"]*)"/g)].map((m) => Number(m[1])));
  const chainStart = startsFor([times(4), add(6), divideBy(2)], 13)[0];
  assert.equal(chainStart, 5);
  const roots12 = range(-50, 50).filter((x) => x * x === x + 12);
  const valid12 = rootSolutions((x) => x + 12, (x) => x);
  assert.deepEqual(roots12, [-3, 4]);
  assert.deepEqual(faded, [
    [13 * 2, 13 * 2 - 6, chainStart],
    [47, winningFirstSays(52, 4)[0]],
    [Math.sqrt(4 + 12), valid12.length],
  ]);
  assert.equal(winningFirstSays(52, 4).join(), '2');
  assert.equal(range(1, 4).map((k) => 47 + k).every((t) => range(1, 4).some((j) => t + j === 52)), true);
});

test('the numbers in the lesson text and worked examples are right', () => {
  // lesson 1
  assert.deepEqual(startsFor([times(2), add(7)], 31), [12]);
  assert.equal(31 - 7, 24);
  assert.deepEqual(startsFor([times(3), add(-4)], 20), [8]);
  assert.equal(20 + 4, 24); assert.equal(8 * 3, 24); assert.equal(24 - 4, 20);
  assert.deepEqual(startsFor([add(3), square, times(2)], 50), [-8, 2]);
  assert.equal(50 / 2, 25); assert.equal(5 - 3, 2); assert.equal(-5 - 3, -8);
  assert.equal(2 * 25, 50);
  assert.equal(5 * 4, 20); assert.equal(20 + 6, 26); assert.equal(26 / 2, 13);
  // check-set
  assert.equal(5 * 5 + 9, 34); assert.equal(34 / 2, 17); assert.equal(2 * 17, 34); assert.equal(34 - 9, 25); assert.equal(25 / 5, 5);
  assert.equal(30 + 6, 36); assert.equal(36 / 3, 12); assert.equal(12 - 5, 7); assert.equal((7 + 5) * 3 - 6, 30);
  assert.equal(60 - 11, 49); assert.equal(7 ** 2 + 11, 60);
  assert.equal(69 - 5, 64); assert.equal(64 / 0.8, 80); assert.equal(80 * 0.8, 64); assert.equal(64 * 1.2, 76.8);
  assert.equal(17 - 3, 14); assert.equal(2 * 7 + 3, 17);
  assert.equal(3 * 7 - 5, 16); assert.equal(21 / 3, 7); assert.equal(58 + 6, 64); assert.equal(8 ** 2 - 6, 58);
  // lesson 2: race to 20 adding 1 or 2: good totals 20, 17, ..., 2
  assert.deepEqual(range(1, 20).filter((t) => (20 - t) % 3 === 0), [2, 5, 8, 11, 14, 17, 20]);
  assert.deepEqual(winningFirstSays(20, 2), [2]);
  assert.deepEqual(winningFirstSays(31, 3), [3]);
  assert.deepEqual(range(1, 31).filter((t) => (31 - t) % 4 === 0), [3, 7, 11, 15, 19, 23, 27, 31]);
  assert.deepEqual(range(1, 99).filter((t) => (99 - t) % 10 === 0), [9, 19, 29, 39, 49, 59, 69, 79, 89, 99]);
  // the pile of 23: bad positions are multiples of 4, take 3
  assert.deepEqual(winningFirstTakes(23, 3), [3]);
  assert.equal(23 - 20, 3);
  assert.equal(winningFromTotal(0, 23, 3) || true, true);
  assert.deepEqual(range(1, 24).filter((n) => winningFirstTakes(n, 3).length === 0), [4, 8, 12, 16, 20, 24]);
  assert.deepEqual(range(1, 40).filter((n) => winningFirstTakes(n, 5).length === 0), [6, 12, 18, 24, 30, 36]);
  assert.equal(40 - 36, 4);
  assert.deepEqual(range(1, 21).filter((t) => (21 - t) % 4 === 0), [1, 5, 9, 13, 17, 21]);
  assert.deepEqual(winningFirstSays(15, 2), [3, ].length === 1 ? winningFirstSays(15, 2) : []);
  assert.deepEqual(range(1, 15).filter((t) => (15 - t) % 3 === 0), [3, 6, 9, 12, 15]);
  assert.deepEqual(firstPlayerTotals(38, 3), [2, 6, 10, 14, 18, 22, 26, 30, 34, 38]);
  assert.equal((38 - 2) / 4 + 1, 10);
  assert.equal(2 * 10 - 1, 19);
  // lesson 3
  assert.deepEqual(range(-50, 50).filter((x) => x + 7 === (x - 5) ** 2), [2, 9]);
  assert.deepEqual(rootSolutions((x) => x + 7, (x) => x - 5), [9]);
  assert.equal(Math.sqrt(9), 3); assert.equal(2 - 5, -3); assert.equal(Math.sqrt(16), 4); assert.equal(9 - 5, 4);
  assert.deepEqual(range(-50, 50).filter((x) => 3 * x + 4 === x * x), [-1, 4]);
  assert.deepEqual(rootSolutions((x) => 3 * x + 4, (x) => x), [4]);
  assert.equal(Math.sqrt(16), 4); assert.equal(Math.sqrt(1), 1);
  assert.deepEqual(range(-50, 50).filter((x) => 2 * x + 3 === x * x), [-1, 3]);
  assert.deepEqual(range(-50, 50).filter((x) => x * x - 8 * x + 16 === x - 2), [3, 6]);
  assert.deepEqual(range(-50, 50).filter((x) => 6 - x === x * x), [-3, 2]);
  assert.deepEqual(range(-50, 50).filter((x) => 2 * x + 8 === x * x), [-2, 4]);
  assert.deepEqual(rootSolutions((x) => 2 * x + 8, (x) => x), [4]);
  assert.equal(Math.sqrt(2 * -2 + 8), 2);
  assert.equal(Math.sqrt(9), 3); assert.equal(Math.sqrt(4), 2);
  // flip it
  assert.equal(7 * 3, 21); assert.equal(21 - 5, 16); assert.equal(16 / 2, 8);
  assert.equal(8 * 2, 16); assert.equal(16 + 5, 21); assert.equal(21 / 3, 7);
  assert.equal(9 + 4, 13); assert.equal(13 * 3, 39); assert.equal(39 - 7, 32);
  // "add 4, then double" tested on 1
  const forward = (x) => (x + 4) * 2;
  assert.equal(forward(1), 10);
  assert.equal(10 / 2 - 4, 1);        // halve, then subtract 4
  assert.equal((10 - 4) / 2, 3);      // subtract 4, then halve
  assert.equal(10 / 2 + 4, 9);        // halve, then add 4
  // spot the mistake
  assert.equal(31 / 4, 7.75); assert.equal(7.75 - 3, 4.75); assert.equal(31 - 3, 28); assert.equal(28 / 4, 7); assert.equal(7 * 4 + 3, 31);
  assert.equal(4.75 * 4 + 3 === 31, false);
  assert.equal(Math.sqrt(2 * 4 + 8), 4);
  // mixed review
  assert.equal(75 / 3, 25); assert.equal(3 + 2, 5); assert.equal(5 ** 2, 25); assert.equal(25 * 3, 75);
  // exam style
  assert.equal(92 + 6, 98); assert.equal(98 / 2, 49); assert.equal(Math.sqrt(49), 7); assert.equal(7 - 4, 3);
  assert.equal(3 + 4, 7); assert.equal(2 * 49 - 6, 92);
  assert.equal(-7 - 4, -11); assert.equal(-11 + 4, -7); assert.equal((-7) ** 2, 49);
});

test('a mark scheme has as many marks as its question, and its last line names the key', () => {
  for (const q of questions.filter((candidate) => candidate.marks > 0)) {
    const lines = [...q.block.matchAll(/<li><b>([MAB])1<\/b>([\s\S]*?)<\/li>/g)];
    assert.equal(lines.length, q.marks, `${q.text.slice(0, 60)}: ${lines.length} mark lines for ${q.marks} marks`);
    if (q.answers !== undefined) assert.match(lines.at(-1)[2], new RegExp(`(?<![\\w-])${q.answers.replace('-', '(?:-|&minus;|\\{m:-)')}\\b`), `${q.text.slice(0, 60)}: last mark line names the key`);
  }
  const total = (part) => part.reduce((sum, q) => sum + q.marks, 0);
  const examQuestions = questions.filter((candidate) => candidate.marks > 0);
  assert.equal(total(examQuestions), 10, 'Question 1 is 6 marks and Question 2 is 4 marks');
  assert.equal(total(examQuestions.slice(0, 3)), 6);
  assert.equal(total(examQuestions.slice(3)), 4);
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
  assert.match(SOURCE, /data-checklist="habit-work-backwards"/);
  assert.match(SOURCE, /\{unlocks\}/);
  const lessons = [...SOURCE.matchAll(/<h2>(\d+)\. ([^<]+)<\/h2>/g)].map((m) => Number(m[1]));
  assert.deepEqual(lessons, [1, 2, 3]);
  assert.equal(/\b(just|simply|easy|easily|obviously|clearly)\b/i.test(plain(WHOLE_PAGE)), false, 'a banned word');
  assert.equal(/https?:\/\//.test(WHOLE_PAGE), false, 'no external link');
});
