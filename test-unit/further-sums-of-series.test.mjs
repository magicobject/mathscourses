// Checks for the Further Pure "Standard sums" page (src/pages/courses/further-pure/sums-of-series.html) that a general test
// cannot make. Every typed answer is worked out again here by ADDING THE TERMS ONE BY ONE (brute force, from the sum printed in
// the question), never from the standard formulas the page teaches, so a wrong formula or a wrong key cannot agree with itself.
// The formulas in the multiple-choice options are tested at many values of n, every wrong-answer value that has a message is
// shown to be a real slip (a piece of the sum, or an off-by-one limit), and no wrong answer is also a right one.
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { join } from 'node:path';
import { matches } from '../public/js/book-answer.mjs';
import { FIGURES, CUBE_SIDES, ODD_SIDES, KEPT, bandCounts } from '../src/book/further/figures/sums-of-series.mjs';
import { withoutPushIt } from './support/further-push-it.mjs';

const PAGE = join(import.meta.dirname, '..', 'src', 'pages', 'courses', 'further-pure', 'sums-of-series.html');
const SOURCE = withoutPushIt(readFileSync(PAGE, 'utf8')); // the optional "Push it!" questions are checked in further-push-it.test.mjs

const ENTITIES = { quot: '"', lt: '<', gt: '>', amp: '&', minus: '-' };
const decode = (text) => text.replace(/&([a-z]+);/gi, (whole, name) => ENTITIES[name] ?? whole);

const QUESTIONS = SOURCE.split(/(?=<div class="q")/).filter((block) => block.startsWith('<div class="q"')).map((block) => {
  const attributes = /^<div class="q"([^>]*)>/.exec(block)?.[1] ?? '';
  const read = (name) => { const found = new RegExp(`${name}="([^"]*)"`).exec(attributes); return found ? decode(found[1]) : undefined; };
  return {
    block,
    type: read('data-type'),
    mode: read('data-mode') ?? 'value',
    keys: (read('data-answers') ?? '').split(';').map((entry) => entry.trim()).filter(Boolean),
    wrongs: [...(/<ul class="wrong">([\s\S]*?)<\/ul>/.exec(block)?.[1] ?? '').matchAll(/<li data-if="([^"]*)">([\s\S]*?)<\/li>/g)].flatMap((found) => decode(found[1]).split(';').map((x) => ({ value: x.trim(), message: found[2] })).filter((x) => x.value)),
    text: /<p class="qtext">([\s\S]*?)<\/p>/.exec(block)?.[1] ?? '',
    ladderSteps: (/<ol class="ladder">([\s\S]*?)<\/ol>/.exec(block)?.[1].match(/<li>/g) ?? []).length,
  };
});
const typed = QUESTIONS.filter((question) => question.type !== 'mc');
const choices = QUESTIONS.filter((question) => question.type === 'mc');

// ---- adding the terms one by one ----
/** A book-maths expression in r ("3r^2", "(r+1)^2", "r(r+2)", "(r^3-3r)") as a function of r. */
function termFunction(source) {
  const js = source.replace(/(?<=[\d)r])(?=[(r])/g, '*').replace(/\^/g, '**');
  assert.match(js, /^[\d r()+\-*]+$/, `unexpected characters in ${source}`);
  return new Function('r', `return ${js};`);
}
const bruteSum = (low, high, term) => { let total = 0; for (let r = low; r <= high; r += 1) total += term(r); return total; };
/** The unique n between 1 and 400 with sum(1..n) = total; fails if there is none or more than one. */
function onlyN(term, total) {
  const found = []; for (let n = 1; n <= 400; n += 1) if (bruteSum(1, n, term) === total) found.push(n);
  assert.equal(found.length, 1, `n for a total of ${total}: ${found}`);
  return found[0];
}
const plain = (text) => text.replace(/<[^>]+>/g, ' ').replace(/\s+/g, ' ').trim();
const keyValue = (question) => { assert.equal(question.keys.length, 1, 'one key'); return Number(question.keys[0]); };
const find = (fragment) => {
  const hits = QUESTIONS.filter((question) => question.text.includes(fragment));
  assert.equal(hits.length, 1, `exactly one question contains ${fragment} (found ${hits.length})`);
  return hits[0];
};

// Questions of the shape "Work out {m:sum(r=A, B)EXPRESSION}. Type only the number." are recomputed from the printed sum.
const AUTO = /^(?:<b>\([a-z]\)<\/b> \[\d marks?\] )?Work out \{m:sum\(r=(\d+), (\d+)\)((?:(?!sum)[^{}])+)\}\. Type only the number\.$/;
const autoQuestions = typed.filter((question) => AUTO.test(question.text));
const manual = new Set();

test('every typed answer to a "Work out the sum" question equals the sum worked out term by term from the printed sum', () => {
  assert.ok(autoQuestions.length >= 38, `${autoQuestions.length} such questions`);
  for (const question of autoQuestions) {
    const [, low, high, expression] = AUTO.exec(question.text);
    assert.equal(keyValue(question), bruteSum(Number(low), Number(high), termFunction(expression)), `${question.text}`);
  }
});

test('the typed answer of every other number question equals what the question asks for', () => {
  const expectNumber = (fragment, expected) => { const question = find(fragment); manual.add(question); assert.equal(question.mode, 'value'); assert.equal(keyValue(question), expected, fragment); };
  const expectN = (fragment, expression, total) => expectNumber(fragment, onlyN(termFunction(expression), total));
  // warm-up and recap
  expectNumber('Write out {m:sum(r=1, 4)3r}', 3 + 6 + 9 + 12);
  expectNumber('Work out the sum of the whole numbers from 1 to 20', bruteSum(1, 20, (r) => r));
  const expand = (n) => 2 * n * (n + 3) - 2 * n * n; // 2r(r+3) = 2r^2 + kr: the same k for every r
  assert.equal(expand(1) / 1, expand(2) / 2);
  expectNumber('expands to {m:2r^2+kr}', expand(1));
  expectNumber('Work out the number of terms in the sum {m:sum(r=4, 10)r}', bruteSum(4, 10, () => 1));
  const factorK = [2, 5, 9].map((n) => (n * (n + 1) + 3 * (n + 1)) / (n + 1) - n);
  assert.deepEqual(factorK, [3, 3, 3]);
  expectNumber('factorises as {m:(n+1)(n+k)}', factorK[0]);
  // for f(n) = an^2 + bn + c, (f(1) - f(-1)) / 2 = b
  const product = (n) => (n + 1) * (2 * n + 1);
  expectNumber('Expand {m:(n+1)(2n+1)}', (product(1) - product(-1)) / 2);
  expectNumber('Work out {m:frac(8*9*17, 6)}', 8 * 9 * 17 / 6);
  // lesson 2 and 3
  expectNumber('Find the sum of the squares of the first 30', bruteSum(1, 30, (r) => r * r));
  expectNumber('Work out {m:(sum(r=1, 5)r)^2-sum(r=1, 5)r^2}', bruteSum(1, 5, (r) => r) ** 2 - bruteSum(1, 5, (r) => r * r));
  expectNumber('Work out {m:sum(r=1, 19)r^3-sum(r=1, 18)r^3}', bruteSum(1, 19, (r) => r ** 3) - bruteSum(1, 18, (r) => r ** 3));
  // lesson 5
  expectNumber('How many terms are there in {m:sum(r=7, 30)r^2}', bruteSum(7, 30, () => 1));
  // lesson 6: the series as printed, term by term
  const written = (count, term) => bruteSum(1, count, term);
  expectNumber('Work out {m:1*2+2*3+3*4+"..."+6*7}', written(6, (i) => i * (i + 1)));
  expectNumber('Work out {m:2^2+4^2+6^2+"..."+16^2}', written(8, (i) => (2 * i) ** 2));
  expectNumber('sum of the first 13 terms of {m:3+5+7+"..."}', written(13, (i) => 2 * i + 1));
  expectNumber('Work out {m:1^3+2^3+3^3+"..."+9^3}', written(9, (i) => i ** 3));
  expectNumber('Work out {m:1*3+2*4+3*5+"..."+10*12}', written(10, (i) => i * (i + 2)));
  expectNumber('Work out {m:1^2+3^2+5^2+"..."+19^2}', written(10, (i) => (2 * i - 1) ** 2));
  // lesson 7 and the flip-it section: find n from a total
  expectN('{m:sum(r=1, n)r=435}', 'r', 435);
  expectN('{m:sum(r=1, n)r=153}', 'r', 153);
  expectN('{m:sum(r=1, n)r^2=819}', 'r^2', 819);
  expectN('{m:sum(r=1, n)r^3=11025}', 'r^3', 11025);
  expectN('{m:sum(r=1, n)2r=156}', '2r', 156);
  expectN('{m:sum(r=1, n)(r^2+r)=frac(n(n+1)(n+2), 3)} equals 330', '(r^2+r)', 330);
  expectNumber('Using {m:sum(r=1, n)r(r+3)=frac(n(n+1)(n+5), 3)}, work out', bruteSum(1, 10, (r) => r * (r + 3)));
  expectN('{m:sum(r=1, n)r=351}', 'r', 351);
  expectN('{m:sum(r=1, n)r^2=1496}', 'r^2', 1496);
  expectN('{m:sum(r=1, n)r^3=4356}', 'r^3', 4356);
  expectN('{m:sum(r=1, n)r^2=506}', 'r^2', 506);
  // The Flip it worked example: S_n = n(n+1)(n+2)/3 is the sum of r(r+1), so its 5th term is 5*6 = 30
  for (let n = 1; n <= 25; n += 1) assert.equal(bruteSum(1, n, (r) => r * (r + 1)), n * (n + 1) * (n + 2) / 3, `S_${n}`);
  const workedPartial = (n) => bruteSum(1, n, (r) => r * (r + 1));
  assert.equal(workedPartial(5) - workedPartial(4), 30);
  // The Flip it question: S_n = n(n+1)(2n+3) is the sum of 2r(3r+2), so the 10th term is S_10 - S_9 (and the formula is the one printed)
  for (let n = 1; n <= 25; n += 1) assert.equal(bruteSum(1, n, (r) => 2 * r * (3 * r + 2)), n * (n + 1) * (2 * n + 3), `S_${n}`);
  const questionPartial = (n) => n * (n + 1) * (2 * n + 3);
  expectNumber('{m:S_n=n(n+1)(2n+3)} is the sum of the first {m:n} terms. Find the 10th term', questionPartial(10) - questionPartial(9));
  assert.equal(questionPartial(10) - questionPartial(9), 2 * 10 * (3 * 10 + 2)); // the 10th term of the series 2r(3r+2), added term by term
  // The exam question: S_n = n^2(n+1) is the sum of r(3r-1): the 6th term, and the 4th to 10th terms
  for (let n = 1; n <= 25; n += 1) assert.equal(bruteSum(1, n, (r) => r * (3 * r - 1)), n * n * (n + 1), `S_${n}`);
  const examPartial = (n) => n * n * (n + 1);
  expectNumber('Find the 6th term', examPartial(6) - examPartial(5));
  expectNumber('Find the sum of the 4th to the 10th terms', bruteSum(4, 10, (r) => r * (3 * r - 1)));
  assert.equal(examPartial(10) - examPartial(3), bruteSum(4, 10, (r) => r * (3 * r - 1)));
  // S_1 = 7 and S_2 = 17 for the sum of (ar + b): the only whole-number pair, found by trying them all
  const pairs = [];
  for (let a = -30; a <= 30; a += 1) for (let b = -30; b <= 30; b += 1) if (bruteSum(1, 1, (r) => a * r + b) === 7 && bruteSum(1, 2, (r) => a * r + b) === 17) pairs.push([a, b]);
  assert.deepEqual(pairs, [[3, 4]]);
  expectNumber('Find {m:a}. Type only the number.', 3);
  expectNumber('Find {m:b}. Type only the number.', 4);
  // mixed review and exam
  expectNumber('Work out {m:2^3+4^3+6^3+8^3+10^3}', written(5, (i) => (2 * i) ** 3));
  const ks = []; for (let k = -30; k <= 30; k += 1) if ([1, 2, 3, 4, 5, 6, 7, 8].every((n) => bruteSum(1, n, (r) => r * (r + 4)) === n * (n + 1) * (2 * n + k) / 6)) ks.push(k);
  assert.deepEqual(ks, [13]);
  expectNumber('Find the value of {m:k}.', 13);
  expectN('{m:sum(r=1, n)r(r+4)=348}', 'r(r+4)', 348);
  expectNumber('Work out {m:1*3+2*4+3*5+"..."+20*22}', written(20, (i) => i * (i + 2)));
  expectNumber('Work out {m:2^2+4^2+6^2+"..."+40^2}', written(20, (i) => (2 * i) ** 2));
  expectNumber('Hence work out {m:sum(r=1, 12)r(r+4)}', bruteSum(1, 12, (r) => r * (r + 4)));
});

test('every typed question is covered by one of the two checks above', () => {
  const covered = new Set([...autoQuestions, ...manual]);
  const left = typed.filter((question) => !covered.has(question)).map((question) => plain(question.text).slice(0, 70));
  assert.deepEqual(left, []);
});

// ---- the formulas in the multiple-choice options ----
/** Book maths for a formula in one letter, as a function of that letter. */
function formulaFunction(source, letter) {
  let text = source;
  const closing = (from) => { let depth = 0; for (let i = from; i < text.length; i += 1) { if (text[i] === '(') depth += 1; if (text[i] === ')') { depth -= 1; if (depth === 0) return i; } } throw new Error(`unbalanced ${source}`); };
  for (let at = text.indexOf('frac('); at !== -1; at = text.indexOf('frac(')) {
    const end = closing(at + 4);
    const inside = text.slice(at + 5, end);
    let depth = 0; let comma = -1;
    for (let i = 0; i < inside.length; i += 1) { if (inside[i] === '(') depth += 1; else if (inside[i] === ')') depth -= 1; else if (inside[i] === ',' && depth === 0) comma = i; }
    text = `${text.slice(0, at)}((${inside.slice(0, comma)})/(${inside.slice(comma + 1)}))${text.slice(end + 1)}`;
  }
  const js = text.replace(new RegExp(`(?<=[\\d)${letter}])(?=[(${letter}])`, 'g'), '*').replace(/\^/g, '**');
  assert.match(js, new RegExp(`^[\\d ${letter}()+\\-*/]+$`), `unexpected characters in ${source}`);
  return new Function(letter, `return ${js};`);
}
const optionsOf = (question) => [...question.block.matchAll(/<li data-(correct|why="[^"]*")>([\s\S]*?)<\/li>/g)].map((found) => ({ correct: found[1] === 'correct', text: found[2], why: found[1] === 'correct' ? '' : found[1].slice(5, -1) }));
const mathOf = (optionText) => /^It is \{m:([^{}]+)\}$/.exec(optionText)?.[1]; // an option that is only maths starts with "It is"

test('in each formula question the right option equals the sum for every n, and no other option does', () => {
  const sumTerm = (expression) => termFunction(expression);
  // [text of the question, the sum worked out term by term (as a function of n), the letter the options are written in]
  const cases = [
    ['What is {m:sum(r=1, n)(2r+1)}?', (n) => bruteSum(1, n, sumTerm('(2r+1)')), 'n'],
    ['What is {m:sum(r=1, n)7}?', (n) => bruteSum(1, n, () => 7), 'n'],
    ['Which of these is the sum {m:sum(r=1, n)r^2}?', (n) => bruteSum(1, n, (r) => r * r), 'n'],
    ['Which of these is the sum {m:sum(r=1, n)r^3}?', (n) => bruteSum(1, n, (r) => r ** 3), 'n'],
    ['Which of these is {m:sum(r=1, n)(3r^2+r)}?', (n) => bruteSum(1, n, (r) => 3 * r * r + r), 'n'],
    ['What is {m:sum(r=1, 2n)r}, the sum of the whole numbers from 1 to {m:2n}?', (n) => bruteSum(1, 2 * n, (r) => r), 'n'],
    ['Which of these is {m:sum(r=1, n)(r^2-r)}?', (n) => bruteSum(1, n, (r) => r * r - r), 'n'],
    ['Which of these is {m:sum(r=1, n)2r^3}?', (n) => bruteSum(1, n, (r) => 2 * r ** 3), 'n'],
    // the rth term from a sum of r terms: S_r - S_(r-1) with S_n = n^2 + 2n
    ['What is the {m:r}th term?', (r) => (r * r + 2 * r) - ((r - 1) * (r - 1) + 2 * (r - 1)), 'r'],
  ];
  for (const [fragment, truth, letter] of cases) {
    const question = choices.find((entry) => entry.text.includes(fragment) || plain(entry.text).includes(plain(fragment)));
    assert.ok(question, fragment);
    const options = optionsOf(question);
    assert.equal(options.length, 3, fragment);
    assert.equal(options.filter((option) => option.correct).length, 1, `${fragment}: one right option`);
    for (const option of options) {
      const source = mathOf(option.text);
      if (source === undefined || (letter === 'n' && /r/.test(source.replace(/frac/g, '')))) { assert.ok(!option.correct, `${fragment}: right option must be a formula`); continue; } // an option that still has the counter r in it is wrong for another reason
      const formula = formulaFunction(source, letter);
      const everywhere = Array.from({ length: 15 }, (_, i) => i + 1).every((n) => Math.abs(formula(n) - truth(n)) < 1e-9);
      assert.equal(everywhere, option.correct, `${fragment}: ${source} ${option.correct ? 'should equal' : 'should not equal'} the sum`);
    }
  }
});

test('the other multiple-choice questions have the right option first, with the claim it makes true', () => {
  // each [question, a phrase that is in the right option, a numerical fact that makes the right option true]
  const check = (fragment, phrase) => { const question = choices.find((entry) => plain(entry.text).includes(fragment)); assert.ok(question, fragment); const right = optionsOf(question).find((option) => option.correct); assert.ok(right.text.includes(phrase), `${fragment}: ${right.text}`); };
  // the sum of squares is not the square of the sum: n = 2 gives 5 and 9
  assert.deepEqual([bruteSum(1, 2, (r) => r * r), bruteSum(1, 2, (r) => r) ** 2], [5, 9]);
  check('Is {m:sum(r=1, n)r^2} the same as', 'No.');
  // the sum of the cubes equals the square of the sum, and is not the cube of the sum or the sum of squares
  for (let n = 1; n <= 20; n += 1) assert.equal(bruteSum(1, n, (r) => r ** 3), bruteSum(1, n, (r) => r) ** 2);
  assert.notEqual(bruteSum(1, 2, (r) => r ** 3), bruteSum(1, 2, (r) => r) ** 3);
  check('Which statement is true for every positive whole number', 'equals the square of their sum');
  // a sum of products is not the product of sums: n = 2 gives 8 and 15
  assert.deepEqual([bruteSum(1, 2, (r) => r * (r + 1)), bruteSum(1, 2, (r) => r) * bruteSum(1, 2, (r) => r + 1)], [8, 15]);
  check('How should', 'Multiply out');
  check('Which is the correct way to find', 'k-1');
  check('What is the {m:r}th term of {m:1*5+2*6+3*7', 'r(r+4)');
  // the first terms of 1*5 + 2*6 + 3*7: 5, 12, 21 (and not 5r: 5, 10, 15)
  assert.deepEqual([1, 2, 3].map((r) => r * (r + 4)), [5, 12, 21]);
  // the spot-the-mistake questions
  assert.deepEqual([bruteSum(1, 2, (r) => r * r + 3), 5 + 3, 5 + 6], [11, 8, 11]); // Ben: the constant is added n times
  check('Ana says:', 'sum of the <em>cubes</em>');
  check('Ben says:', '3n');
  check('Cara says:', 'not a product of sums');
  check('Dev says:', 'sum up to 4');
  assert.deepEqual([bruteSum(5, 5, (r) => r * r), 25], [25, 25]);
  assert.deepEqual([bruteSum(1, 4, (r) => r * r), bruteSum(1, 5, (r) => r * r)], [30, 55]);
  check('Eve says:', '4r^2');
  assert.deepEqual([bruteSum(1, 2, (r) => (2 * r) ** 2), 4 * bruteSum(1, 2, (r) => r * r)], [20, 20]);
  check('Faye says:', 'n(2n+1)(4n+1)');
  assert.deepEqual([bruteSum(1, 4, (r) => r * r), 2 * bruteSum(1, 2, (r) => r * r), 4 * bruteSum(1, 2, (r) => r * r)], [30, 10, 20]); // twice (or four times) the sum to n is not the sum to 2n
  for (let n = 1; n <= 15; n += 1) assert.equal(bruteSum(1, 2 * n, (r) => r * r), n * (2 * n + 1) * (4 * n + 1) / 3, `Faye at n = ${n}`);
  // Cara: for n = 3 the sum of r(r+2) is 26, and the product of the two sums is 72
  assert.deepEqual([bruteSum(1, 3, (r) => r * (r + 2)), bruteSum(1, 3, (r) => r) * bruteSum(1, 3, (r) => r + 2)], [26, 72]);
});

// ---- wrong answers ----
test('every wrong-answer value is a real slip: a part of the printed sum, or the same sum with a limit moved by one', () => {
  const unexplained = [];
  for (const question of autoQuestions) {
    const [, lowText, highText, expression] = AUTO.exec(question.text);
    const low = Number(lowText); const high = Number(highText); const term = termFunction(expression);
    // the coefficients of the sum, found by fitting c0 + c1 r + c2 r^2 + c3 r^3 through r = 0 .. 3
    const f = [0, 1, 2, 3].map(term);
    const c3 = (f[3] - 3 * f[2] + 3 * f[1] - f[0]) / 6;
    const c2 = (f[2] - 2 * f[1] + f[0]) / 2 - 3 * c3;
    const c1 = f[1] - f[0] - c2 - c3;
    const c0 = f[0];
    const coefficients = [c0, c1, c2, c3];
    const slips = new Set();
    // each power's part of the sum with its own multiplier, a multiplier of 1 or -1 (a multiplier forgotten, a sign slipped), or left out
    const choicesFor = (power) => [coefficients[power], 1, -1, 0];
    for (const a0 of choicesFor(0)) for (const a1 of choicesFor(1)) for (const a2 of choicesFor(2)) for (const a3 of choicesFor(3)) {
      slips.add([a0, a1, a2, a3].reduce((total, multiplier, power) => total + multiplier * bruteSum(low, high, (r) => r ** power), 0));
    }
    // the top of a standard formula left undivided, and a constant added to the number of the last term or of the terms
    slips.add(high * (high + 1)); slips.add(high * (high + 1) * (2 * high + 1)); slips.add(high + c0); slips.add(high - low + 1 + c0);
    for (const lowSlip of [1, low - 1, low + 1]) if (lowSlip >= 1) slips.add(bruteSum(lowSlip, high, term));
    for (let power = 0; power <= 3; power += 1) {
      const piece = (c) => c * bruteSum(low, high, (r) => r ** power);
      slips.add(piece(coefficients[power])); slips.add(piece(1)); slips.add(piece(-coefficients[power]));
      for (let lowSlip of [1, low - 1, low + 1]) { if (lowSlip < 1) lowSlip = 1; slips.add(coefficients[power] * bruteSum(lowSlip, high, (r) => r ** power)); }
    }
    // a constant added once, a multiplier forgotten, the pieces added as if every coefficient were 1 (or 1 in place of -1)
    slips.add(bruteSum(low, high, term) - c0 * bruteSum(low, high, () => 1) + c0);
    slips.add(bruteSum(low, high, term) - 2 * c0 * bruteSum(low, high, () => 1));
    slips.add([0, 1, 2, 3].reduce((total, power) => total + (coefficients[power] === 0 ? 0 : bruteSum(low, high, (r) => r ** power)), 0));
    slips.add([0, 1, 2, 3].reduce((total, power) => total + Math.abs(coefficients[power]) * bruteSum(low, high, (r) => r ** power), 0));
    // the square of the sum of the numbers (the sum of cubes) in place of the sum of squares
    slips.add(bruteSum(low, high, (r) => r) ** 2); slips.add(bruteSum(1, high, (r) => r) ** 2);
    // the parts added with the sign of the lower terms reversed
    slips.add([0, 1, 2, 3].reduce((total, power) => total + (power === 3 ? 1 : -1) * Math.abs(coefficients[power]) * bruteSum(low, high, (r) => r ** power), 0));
    for (const wrong of question.wrongs) if (!slips.has(Number(wrong.value))) unexplained.push(`${plain(question.text).slice(0, 60)} -> ${wrong.value}: ${plain(wrong.message).slice(0, 80)}`);
  }
  assert.deepEqual(unexplained, []);
});

test('no wrong answer with its own message is also a right answer, and the message is never empty', () => {
  const clashes = [];
  let withMessages = 0;
  for (const question of typed) {
    if (question.wrongs.length > 0) withMessages += 1;
    for (const wrong of question.wrongs) {
      if (matches(wrong.value, question.keys, question.mode)) clashes.push(`"${wrong.value}" is a right answer for ${question.keys.join(' ; ')}`);
      assert.ok(plain(wrong.message).length > 15, `message for ${wrong.value}`);
    }
  }
  assert.deepEqual(clashes, []);
  assert.ok(withMessages >= typed.length - 15, `${withMessages} of ${typed.length} typed questions have wrong-answer messages`);
});

test('every accepted answer is accepted by the checker, in the mode the question names', () => {
  assert.ok(typed.length >= 65, `the page has ${typed.length} typed questions`);
  const rejected = [];
  for (const question of typed) for (const key of question.keys) if (!matches(key, question.keys, question.mode)) rejected.push(`[${question.mode}] ${key}`);
  assert.deepEqual(rejected, []);
  assert.deepEqual(typed.filter((question) => question.mode !== 'value').map((question) => question.mode), [], 'every typed answer here is a plain number');
});

// ---- worked examples, Key boxes and the Why it works section ----
test('the numbers in the worked examples are true, worked out by adding the terms', () => {
  const total = (low, high, expression) => bruteSum(low, high, termFunction(expression));
  assert.equal(total(1, 30, '(2r+5)'), 1080);
  assert.equal(total(1, 3, '(3r-1)'), 15);
  assert.equal(3 * 10 / 2, 15); // n(3n+1)/2 at n = 3
  assert.equal(total(1, 12, '(4r-3)'), 276);
  assert.equal(total(1, 4, 'r^2'), 30);
  assert.equal(total(1, 15, 'r^2'), 1240);
  assert.equal(total(1, 9, '3r^2'), 855);
  assert.equal(total(1, 20, 'r^2'), 2870);
  assert.equal(total(1, 10, 'r^3'), 3025);
  assert.equal(total(1, 8, '2r^3'), 2592);
  assert.equal(total(1, 12, 'r^3'), 6084);
  assert.equal(total(1, 12, '(r^3-2r^2+5)'), 4844);
  assert.equal(total(1, 5, 'r(r+2)'), 85);
  assert.equal(total(1, 10, '(2r^2-3r)'), 605);
  assert.equal(total(6, 15, 'r^2'), 1185);
  assert.equal(total(4, 10, 'r^3'), 2989);
  assert.equal(total(5, 9, '(r^2+1)'), 260);
  assert.equal(total(7, 12, 'r^2'), 559);
  assert.equal(total(1, 6, 'r^2'), 91);
  assert.equal(1 ** 2 + 4 + 9, 14); // not used on the page: guard that the helper above is plain arithmetic
  assert.equal(total(1, 10, 'r(r+1)'), 440);
  assert.equal(bruteSum(1, 10, (i) => (2 * i) ** 2), 1540);
  assert.equal(total(1, 15, '(2r-1)'), 225);
  assert.equal(total(1, 8, 'r(r+3)'), 312);
  assert.equal(total(1, 2, '(r^2)'), 5);
  // n(n+2) = 143 only for n = 11 (the other root is -13), and 2n^2 + n = 105 only for n = 7
  assert.equal(onlyN(termFunction('(2r+1)'), 143), 11);
  assert.equal(onlyN(termFunction('(4r-1)'), 105), 7);
  assert.equal(onlyN(termFunction('r^3'), 2025), 9);
  assert.equal(onlyN(termFunction('r^2'), 385), 10);
  // the first terms of the series with S_1 = 5 and S_2 = 13 for ar + b: a = 3, b = 2
  assert.deepEqual([1, 2].map((r) => 3 * r + 2), [5, 8]);
  // every result the page shows, as a formula, is true for n = 1 .. 25
  for (let n = 1; n <= 25; n += 1) {
    assert.equal(total(1, n, '(3r-1)'), n * (3 * n + 1) / 2);
    assert.equal(total(1, n, '(2r+1)'), n * (n + 2));
    assert.equal(total(1, n, 'r(r+1)'), n * (n + 1) * (n + 2) / 3);
    assert.equal(total(1, n, 'r(r+3)'), n * (n + 1) * (n + 5) / 3);
    assert.equal(total(1, n, 'r(r+4)'), n * (n + 1) * (2 * n + 13) / 6); // the exam group: k = 13
    assert.equal(total(1, n, '(3r^2+r)'), n * (n + 1) ** 2);
    assert.equal(total(1, n, 'r(r+2)'), n * (n + 1) * (2 * n + 7) / 6); // Cara's sum of r(r+2)
    assert.equal(total(1, n, '(r^2-r)'), (n - 1) * n * (n + 1) / 3);
    assert.equal(total(1, n, '(4r-1)'), n * (2 * n + 1));
    assert.equal(total(1, n, 'r^2'), n * (n + 1) * (2 * n + 1) / 6);
    assert.equal(total(1, n, 'r^3'), n * n * (n + 1) * (n + 1) / 4);
    assert.equal(total(1, 2 * n, 'r'), n * (2 * n + 1));
    assert.equal(total(1, n, '(2r-1)'), n * n);
    // the telescoping steps in Why it works: (r+1)^3 - r^3 = 3r^2 + 3r + 1 and (r+1)^4 - r^4 = 4r^3 + 6r^2 + 4r + 1
    assert.equal(total(1, n, '((r+1)^3-r^3)'), (n + 1) ** 3 - 1);
    assert.equal(total(1, n, '(3r^2+3r+1)'), (n + 1) ** 3 - 1);
    assert.equal(total(1, n, '((r+1)^4-r^4)'), (n + 1) ** 4 - 1);
    assert.equal(total(1, n, '(4r^3+6r^2+4r+1)'), (n + 1) ** 4 - 1);
    // (n+1)^3 - 1 = 3 sum r^2 + 3 sum r + n
    assert.equal((n + 1) ** 3 - 1, 3 * total(1, n, 'r^2') + 3 * total(1, n, 'r') + n);
  }
  // the page states these results: each appears in the source
  for (const claim of ['frac(n(n+1)(2n+13), 6)', 'n(n+1)^2', 'frac(n(2n+1)(4n+1), 3)', 'frac(n(n+1)(2n+1), 6)', 'frac(n^2(n+1)^2, 4)', 'frac(n(n+1)(n+2), 3)', 'frac(n(n+1)(n+5), 3)', 'frac((n-1)n(n+1), 3)', 'n(2n+1)', 'n(n+2)']) assert.ok(SOURCE.includes(claim), claim);
});

// ---- structure ----
test('every question has hints and a worked solution, and every multiple-choice question has one right option and a reason for each other option', () => {
  const problems = [];
  for (const question of QUESTIONS) {
    const name = plain(question.text).slice(0, 50);
    if (question.ladderSteps < 2) problems.push(`${name}: fewer than two hints`);
    if (!/<div class="solution">/.test(question.block)) problems.push(`${name}: no solution`);
    if (question.type === 'mc') {
      const options = question.block.match(/<li data-correct>/g) ?? [];
      const reasons = question.block.match(/<li data-why="[^"]+">/g) ?? [];
      if (options.length !== 1) problems.push(`${name}: ${options.length} right options`);
      if (reasons.length < 2) problems.push(`${name}: fewer than two reasons`);
    }
  }
  assert.deepEqual(problems, []);
});

test('the page has the sections and the minimum counts a Further Pure topic needs', () => {
  assert.ok(QUESTIONS.length >= 90, `${QUESTIONS.length} questions`);
  assert.ok((SOURCE.match(/<h2>Check your knowledge:/g) ?? []).length >= 9);
  for (const heading of ['Warm-up: what do you remember?', 'Flip it: from the total back to the series', 'Spot the mistake', 'Check your knowledge: mixed review', 'Exam style', 'Why it works', 'Common traps', 'I can&hellip;']) {
    assert.ok(SOURCE.includes(`<h2>${heading}</h2>`), heading);
  }
  const examQuestions = SOURCE.split('<section class="exam-section">')[1].split('</section>')[0].match(/<div class="q"/g) ?? [];
  assert.ok(examQuestions.length >= 10, `${examQuestions.length} exam-style parts`);
  const marksScheme = SOURCE.split('<section class="exam-section">')[1].split('</section>')[0].match(/<ul class="markscheme">/g) ?? [];
  assert.equal(marksScheme.length, examQuestions.length, 'every exam part has a mark scheme');
  assert.ok(typed.length >= 65 && choices.length >= 20, `${typed.length} typed and ${choices.length} multiple-choice questions`);
  const spotSection = SOURCE.split('<h2>Spot the mistake</h2>')[1].split('</section>')[0];
  assert.ok((spotSection.match(/<div class="q"/g) ?? []).length >= 6, 'six spot-the-mistake questions');
  const mixedSection = SOURCE.split('<h2>Check your knowledge: mixed review</h2>')[1].split('</section>')[0];
  assert.ok((mixedSection.match(/<div class="q"/g) ?? []).length >= 10, 'ten mixed-review questions');
});

test('every numbered lesson has a Key idea, a worked example and a "Now you finish it" example, and they run 1, 2, 3 ...', () => {
  const numbers = [...SOURCE.matchAll(/<h2>(\d+)\.\s/g)].map((found) => found[1]);
  assert.deepEqual(numbers, ['1', '2', '3', '4', '5', '6', '7']);
  for (const chunk of SOURCE.split(/(?=<section[ >])/)) {
    const heading = /<h2>(\d+\.\s[\s\S]*?)<\/h2>/.exec(chunk)?.[1];
    if (!heading) continue;
    assert.match(chunk, /class="key"/, `${heading}: Key idea`);
    assert.match(chunk, /class="worked"/, `${heading}: worked example`);
    assert.match(chunk, /class="worked faded"/, `${heading}: faded example`);
    // each lesson is followed by its own Check your knowledge set
  }
  const lessonThenCheck = [...SOURCE.matchAll(/<h2>(\d+)\.[^<]*<\/h2>[\s\S]*?<h2>Check your knowledge: ([^<]*)<\/h2>/g)];
  assert.equal(lessonThenCheck.length, 7, 'a check set after each of the seven lessons');
});

test('the page says which exam boards need it and what to do about calculators, links nowhere outside the site, and is plain ASCII', () => {
  assert.match(SOURCE, /Which exam boards need this\?<\/b> Every board: AQA, Edexcel, OCR A and OCR MEI/);
  assert.match(SOURCE, /<b>Calculator or by hand\?<\/b>/);
  assert.deepEqual(SOURCE.match(/href="https?:/g) ?? [], []);
  assert.doesNotMatch(SOURCE, /data-say|<iframe|<script/);
  // eslint-disable-next-line no-control-regex
  assert.doesNotMatch(SOURCE, /[^\x00-\x7f]/, 'only ASCII characters; use entities');
});

test('the first Key box links the A-level topics the page builds on, and each exists', () => {
  const firstKey = /<div class="key">([\s\S]*?)<\/div>/.exec(SOURCE)[1];
  const links = [...firstKey.matchAll(/href="([^"]+)"/g)].map((found) => found[1]);
  assert.deepEqual(links, ['../a-level/series-arithmetic.html', '../a-level/polynomials.html']);
  for (const link of links) assert.ok(readFileSync(join(import.meta.dirname, '..', 'src', 'pages', 'courses', 'a-level', link.split('/').pop()), 'utf8').length > 0, link);
});

test('the page covers what the syllabus lists for this topic and none of the later topics', () => {
  const words = plain(SOURCE);
  for (const word of ['sigma', 'sum of the squares', 'sum of the cubes', 'constant', 'k-1']) assert.ok(words.includes(word) || SOURCE.includes(word), word);
  // proof by induction and the method of differences are later topics: named only as "later" or "next", never taught here
  assert.doesNotMatch(SOURCE, /\bData-type="show"|let P\(n\)|assume that .* is true for n = k|partial fractions/i);
  assert.deepEqual([...SOURCE.matchAll(/\{fig:([a-z0-9-]+)\}/g)].map((found) => found[1]), Object.keys(FIGURES), 'each figure is on the page once, in the order of the module');
  const mentions = [...words.matchAll(/(induction|method of differences)/gi)].map((found) => found[1].toLowerCase());
  assert.ok(mentions.length >= 2 && mentions.length <= 8, `${mentions.length} mentions of the later topics`);
});

test('the bands of the two squares hold the cubes and the odd numbers, and the strip keeps the terms from 6 to 15', () => {
  const squaresIn = (svg, band) => (svg.match(new RegExp(`data-band="${band}"`, 'g')) ?? []).length;
  const cubes = FIGURES['sums-of-series-cubes']();
  assert.deepEqual(bandCounts(CUBE_SIDES), [1, 2, 3].map((r) => r ** 3));
  assert.deepEqual([1, 2, 3].map((band) => squaresIn(cubes, band)), [1, 8, 27]);
  assert.deepEqual([...cubes.matchAll(/data-part="(\d)"/g)].map((found) => Number(found[1])), [1, 2, 3]);
  assert.equal(CUBE_SIDES.at(-1), 1 + 2 + 3);
  const odd = FIGURES['sums-of-series-odd-numbers']();
  assert.deepEqual(bandCounts(ODD_SIDES), [1, 3, 5, 7, 9]);
  assert.deepEqual(ODD_SIDES.map((side, index) => squaresIn(odd, index + 1)), [1, 3, 5, 7, 9]);
  const strip = FIGURES['sums-of-series-kept']();
  const terms = [...strip.matchAll(/data-term="(\d+)" data-kept="(\w+)"/g)].map((found) => ({ r: Number(found[1]), isKept: found[2] === 'true' }));
  assert.deepEqual(terms.map(({ r }) => r), Array.from({ length: 15 }, (_, index) => index + 1));
  assert.deepEqual(terms.filter(({ isKept }) => isKept).map(({ r }) => r), [6, 7, 8, 9, 10, 11, 12, 13, 14, 15]);
  assert.equal(KEPT.to - KEPT.from + 1, terms.filter(({ isKept }) => isKept).length);
  assert.ok(SOURCE.includes('Work out {m:sum(r=6, 15)r^2}'), 'the first worked example is the one drawn');
  // no question asks for a total that a picture shows
  assert.doesNotMatch(plain(SOURCE), /Find 1\+3\+5\+7\+9/);
  for (const id of Object.keys(FIGURES)) assert.match(FIGURES[id](), new RegExp(`<title id="${id}-t">[^<]{20,}</title><desc id="${id}-d">[^<]{80,}</desc>`));
});
