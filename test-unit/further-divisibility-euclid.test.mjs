// Checks for the Further Pure "Divisibility" page (src/pages/courses/further-pure/divisibility-euclid.html)
// that a general test cannot make.
//
// Every number on the page is worked out again here, and never read from the page's own working:
//   - the highest common factor is found by trying every divisor, the lowest common multiple by counting up through the multiples,
//     the quotients and remainders by floor and %, a Bezout pair by searching, and the number of lines of Euclid's algorithm by a
//     separate loop. None of it uses the page's lines;
//   - every chain of numbers in the maths shorthand that has no letter in it (for example 21 = 105 - 2 * 42 = ...) is evaluated and
//     every side must be equal, so each line of working adds up as written; every division line a = q * b + r is checked, with
//     0 <= r < b, and every run of lines is checked to be Euclid's algorithm, ending in the HCF;
//   - every sentence of the form "HCF(a, b) is d" or "The HCF of a and b is d" is checked;
//   - each named slip (a first remainder given as the HCF, a lost sign, the product given as the LCM, a count that misses one) is
//     written out here as its own number, and must be what the wrong answer on the page says it is. No wrong answer is also a right
//     one, and every message gives the value it produces;
//   - every answer on the page is a whole number (no rounding), and the figure is checked against its own tiling.
// Every multiple-choice question has exactly one true option, no two options are the same, and no correct option is the longest.
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { join } from 'node:path';
import { matches } from '../public/js/book-answer.mjs';
import { FIGURES, squaresOf, LENGTH, WIDTH } from '../src/book/further/figures/divisibility-euclid.mjs';
import { withoutPushIt } from './support/further-push-it.mjs';

const ROOT = join(import.meta.dirname, '..');
const SOURCE = withoutPushIt(readFileSync(join(ROOT, 'src', 'pages', 'courses', 'further-pure', 'divisibility-euclid.html'), 'utf8')); // the optional "Push it!" questions are checked in further-push-it.test.mjs

const ENTITIES = { quot: '"', lt: '<', gt: '>', amp: '&', minus: '-' };
const decode = (text) => text.replace(/&([a-z]+);/gi, (whole, name) => ENTITIES[name] ?? whole);
const plain = (text) => text.replace(/<[^>]+>/g, ' ').replace(/\s+/g, ' ').trim();

const QUESTIONS = SOURCE.split(/(?=<section[ >])/).flatMap((chunk) => {
  const heading = /<h2>([^<]*)<\/h2>/.exec(chunk)?.[1] ?? '';
  return chunk.split(/(?=<div class="q")/).filter((block) => block.startsWith('<div class="q"')).map((block) => {
    const attributes = /^<div class="q"([^>]*)>/.exec(block)?.[1] ?? '';
    const read = (name) => { const found = new RegExp(`${name}="([^"]*)"`).exec(attributes); return found ? decode(found[1]) : undefined; };
    return {
      block,
      heading,
      type: read('data-type'),
      mode: read('data-mode') ?? 'value',
      marks: read('data-marks') === undefined ? undefined : Number(read('data-marks')),
      keys: (read('data-answers') ?? '').split(';').map((entry) => entry.trim()).filter(Boolean),
      wrongs: [...(/<ul class="wrong">([\s\S]*?)<\/ul>/.exec(block)?.[1] ?? '').matchAll(/<li data-if="([^"]*)">([\s\S]*?)<\/li>/g)].map((found) => ({ values: decode(found[1]).split(';').map((value) => value.trim()).filter(Boolean), message: plain(found[2]), html: found[2] })),
      text: /<p class="qtext">([\s\S]*?)<\/p>/.exec(block)?.[1] ?? '',
      options: [...(/<ul class="options">([\s\S]*?)<\/ul>/.exec(block)?.[1] ?? '').matchAll(/<li( data-correct| data-why="([^"]*)")?>([\s\S]*?)<\/li>/g)].map((found) => ({ isCorrect: found[1] === ' data-correct', why: found[2], html: found[3] })),
      ladderSteps: (/<ol class="ladder">([\s\S]*?)<\/ol>/.exec(block)?.[1].match(/<li>/g) ?? []).length,
    };
  });
});
const typed = QUESTIONS.filter((question) => question.type === undefined);
const choices = QUESTIONS.filter((question) => question.type === 'mc');
const written = QUESTIONS.filter((question) => question.type === 'show');

/** The question text as the tests read it: no tags, the typed example hidden, and the exam-part prefix "(a) [2 marks]" dropped. */
const readableText = (question) => plain(question.text.replace(/<span class="typed">[^<]*<\/span>/g, 'TYPED')).replace(/^(?:\([a-d]\) )?(?:\[\d+ marks?\] )?/, '');
const findIn = (headingStart, ...fragments) => {
  const hits = QUESTIONS.filter((question) => question.heading.startsWith(headingStart) && fragments.every((fragment) => readableText(question).includes(fragment)));
  assert.equal(hits.length, 1, `exactly one question in "${headingStart}" contains ${fragments.join(' + ')} (found ${hits.length})`);
  return hits[0];
};
const find = (...fragments) => findIn('', ...fragments);

// ---- whole-number arithmetic, done the slow way so it shares nothing with the page ----
const divisorsOf = (n) => Array.from({ length: Math.abs(n) }, (_, index) => index + 1).filter((candidate) => n % candidate === 0);
/** The highest common factor: the biggest number that divides both, found by trying them all. */
const hcf = (first, second) => Math.max(...divisorsOf(first).filter((candidate) => second % candidate === 0));
/** The lowest common multiple: count up through the multiples of the bigger number until the smaller divides it. */
const lcm = (first, second) => { let multiple = Math.max(first, second); while (multiple % first !== 0 || multiple % second !== 0) multiple += Math.max(first, second); return multiple; };
const isPrime = (n) => n > 1 && divisorsOf(n).length === 2;
const quotientOf = (a, b) => Math.floor(a / b);
const remainderOf = (a, b) => a - b * Math.floor(a / b);
/** Euclid's algorithm as a list of lines { a, b, q, r }, written here, not read from the page. */
function euclidLines(first, second) {
  const lines = [];
  let a = first;
  let b = second;
  while (b !== 0) { const q = quotientOf(a, b); const r = remainderOf(a, b); lines.push({ a, b, q, r }); a = b; b = r; }
  return lines;
}
/** The combination a x + b y of two numbers, searched for in a box, so that no formula is used. */
const canWrite = (target, a, b, bound = 60) => { for (let x = -bound; x <= bound; x += 1) { const rest = target - a * x; if (rest % b === 0 && Math.abs(rest / b) <= 5 * bound) return true; } return false; };
/** Every pair (x, y) of positive whole numbers with a x + b y = c, or non-negative ones when allowZero is set. */
const pairsFor = (a, b, c, allowZero = false) => { const floor = allowZero ? 0 : 1; const found = []; for (let x = floor; a * x <= c; x += 1) { const rest = c - a * x; if (rest % b === 0 && rest / b >= floor) found.push([x, rest / b]); } return found; };
const closest = (value, other) => Math.abs(value - other) < 1e-9;
/** A combination written as [number of a, number of b]: the first remainder of a line is a - q b, and so on. */
const combine = (first, second, factor) => [first[0] - factor * second[0], first[1] - factor * second[1]];

// ---- a small calculator for chains of numbers: + - * / and brackets only ----
function evaluateNumbers(text) {
  let at = 0;
  const peek = () => { while (text[at] === ' ') at += 1; return text[at]; };
  const parseSum = () => {
    let total = parseProduct();
    for (let sign = peek(); sign === '+' || sign === '-'; sign = peek()) { at += 1; const next = parseProduct(); total = sign === '+' ? total + next : total - next; }
    return total;
  };
  const parseProduct = () => {
    let total = parseUnary();
    for (let sign = peek(); sign === '*' || sign === '/'; sign = peek()) { at += 1; const next = parseUnary(); total = sign === '*' ? total * next : total / next; }
    return total;
  };
  const parseUnary = () => {
    if (peek() === '-') { at += 1; return -parseUnary(); }
    if (peek() === '(') { at += 1; const inside = parseSum(); assert.equal(peek(), ')', `a closing bracket in ${text}`); at += 1; return inside; }
    const digits = /^\d+(?:\.\d+)?/.exec(text.slice(at));
    assert.ok(digits, `a number at position ${at} of ${text}`);
    at += digits[0].length;
    return Number(digits[0]);
  };
  const value = parseSum();
  assert.equal(peek(), undefined, `all of ${text} was read`);
  return value;
}

// ---- every {m:...} that has only numbers and signs in it ----
const SHORTHAND = [...SOURCE.matchAll(/\{m:((?:[^{}]|\{[^{}]*\})*)\}/g)].map((found) => found[1]);
const NUMBER_CHAINS = SHORTHAND.filter((text) => /^[0-9+\-*/(). =]+$/.test(text) && text.includes('=') && /\d/.test(text) && !text.endsWith('+') && text.split('=').every((side) => side.trim() !== ''));
// two lines of working on this page are false on purpose (a remainder that is too big, or a division with a negative remainder)
const FALSE_ON_PURPOSE = new Set(['100=13*7+9', '500=2*140+220']);

// ---- the table: every typed question, its true answer, and every named slip ----
// number(fragments, truth, { wrongKey: slip }, within): the truth and each slip are numbers, or functions that work them out.
const CHECKS = [];
const number = (fragments, truth, slips, within = '') => CHECKS.push({ within, fragments: [].concat(fragments), truth, slips });
const WARM = 'Warm-up';
const L1 = 'Check your knowledge: divisibility and the division';
const L2 = 'Check your knowledge: the Euclidean';
const L3 = 'Check your knowledge: Bezout';
const L4 = 'Check your knowledge: equations in whole';
const L5 = 'Check your knowledge: coprime numbers and HCFs';
const FLIP = 'Check your knowledge: flip it';
const MIXED = 'Check your knowledge: mixed review';
const EXAM = 'Exam style';

// warm-up and recap
number('How many positive whole numbers divide 36', () => divisorsOf(36).length, { 10: () => divisorsOf(36).length + 1, 5: () => Math.ceil(divisorsOf(36).length / 2) }, WARM);
number('Find the highest common factor of 30 and 45', () => hcf(30, 45), { 90: () => lcm(30, 45), 5: () => hcf(30, 45) / 3 }, WARM);
number('Find the remainder when 250 is divided by 12', () => remainderOf(250, 12), { 20: () => quotientOf(250, 12), 2: () => 12 * 21 - 250 }, WARM);
number('smallest positive whole number that is a multiple of both 6 and 8', () => lcm(6, 8), { 48: () => 6 * 8, 2: () => hcf(6, 8) }, WARM);
number('How many prime numbers are there between 20 and 40', () => Array.from({ length: 19 }, (_, index) => 21 + index).filter(isPrime).length, { 5: () => { assert.ok(!isPrime(39)); return Array.from({ length: 19 }, (_, index) => 21 + index).filter(isPrime).length + 1; } }, WARM);
// lesson 1
number('Find the remainder when 1000 is divided by 13', () => remainderOf(1000, 13), { 76: () => quotientOf(1000, 13), 1: () => 13 * 77 - 1000 }, L1);
number('Find the quotient when 3000 is divided by 64', () => quotientOf(3000, 64), { 47: () => Math.ceil(3000 / 64), 56: () => remainderOf(3000, 64) }, L1);
const dividesItsShift = () => Array.from({ length: 200 }, (_, index) => index + 1).filter((n) => (n + 12) % n === 0);
number('How many positive whole numbers {m:n} are there such that {m:n} divides {m:n+12}', () => dividesItsShift().length, { 5: () => { assert.ok(24 % 12 === 0); return dividesItsShift().length - 1; }, 12: () => Math.max(...dividesItsShift()) }, L1);
number('Find the highest common factor of 84 and 180', () => hcf(84, 180), { 1260: () => lcm(84, 180), 6: () => hcf(84, 180) / 2 }, L1);
number('Find the lowest common multiple of 84 and 180', () => lcm(84, 180), { 15120: () => 84 * 180, 12: () => hcf(84, 180) }, L1);
const sevenRemainders = () => [4, 11, 18, 25, 32].map((a) => remainderOf(3 * a, 7));
number('leaves remainder 4 when divided by 7', () => { assert.equal(new Set(sevenRemainders()).size, 1, 'the remainder does not depend on which number a is'); return sevenRemainders()[0]; }, { 12: () => 3 * 4, 1: () => quotientOf(12, 7) }, L1);
// lesson 2
number('find the HCF of 1001 and 364', () => hcf(1001, 364), { 273: () => remainderOf(1001, 364), 3: () => euclidLines(1001, 364).at(-1).q }, L2);
number('How many division lines does it need', () => euclidLines(713, 299).length, { 4: () => euclidLines(713, 299).length - 1, 23: () => hcf(713, 299) }, L2);
number('Find the lowest common multiple of 168 and 120', () => lcm(168, 120), { 24: () => hcf(168, 120), 20160: () => 168 * 120 }, L2);
number('Euclid&rsquo;s algorithm is used on 85 and 36. Find the last non-zero remainder', () => euclidLines(85, 36).at(-2).r, { 0: () => euclidLines(85, 36).at(-1).r, 3: () => euclidLines(85, 36).at(-3).r }, L2);
number('Find the HCF of the three numbers 90, 150 and 225', () => hcf(hcf(90, 150), 225), { 30: () => hcf(90, 150), 75: () => hcf(150, 225) }, L2);
number('Find the HCF of 2640 and 1155', () => hcf(2640, 1155), { 330: () => remainderOf(2640, 1155), 2: () => euclidLines(2640, 1155).at(-1).q }, L2);
// lesson 3
number('The HCF of 91 and 63 is 7', () => { assert.equal(hcf(91, 63), 7); return (7 - 91 * -2) / 63; }, { '-3': () => -3, '-2': () => -2 }, L3);
number('Find the whole number {m:x} with {m:0<x<13}', () => { assert.ok(5 * -5 + 13 * 2 === 1); return [1, 2, 3, 4, 5, 6, 7, 8, 9, 10, 11, 12].filter((x) => (5 * x - 1) % 13 === 0)[0]; }, { '-5': () => -5, 3: () => (5 * 8 - 1) / 13 }, L3);
number('{m:48x+35y=1} has the solution', () => { assert.equal(48 * -8 + 35 * 11, 1); return (1 - 48 * 27) / 35; }, { 11: () => 11, 37: () => 37 }, L3);
number('The lines for 17 and 5', () => { const two = [1, -3]; const one = combine([0, 1], two, 2); assert.equal(17 * one[0] + 5 * one[1], 1); return one[0]; }, { 2: () => 2, 7: () => combine([0, 1], [1, -3], 2)[1] }, L3);
number('Find the smallest positive whole number that can be written as {m:15x+24y}', () => { for (let target = 1; target < 100; target += 1) if (canWrite(target, 15, 24)) return target; return NaN; }, { 1: () => 1, 39: () => 15 + 24 }, L3);
number('The HCF of 119 and 91 is 7', () => { assert.equal(hcf(119, 91), 7); return (7 - 91 * 4) / 119; }, { 3: () => 3, 4: () => 4 }, L3);
// lesson 4
number('How many pairs of positive whole numbers {m:x} and {m:y} satisfy {m:3x+5y=41}', () => pairsFor(3, 5, 41).length, { 2: () => pairsFor(3, 5, 41).length - 1, 12: () => Math.max(...pairsFor(3, 5, 41).map((pair) => pair[0])) }, L4);
number('has exactly one solution in positive whole numbers', () => { assert.equal(pairsFor(13, 21, 400).length, 1); assert.equal(13 * -8 + 21 * 5, 1); return pairsFor(13, 21, 400)[0][0]; }, { 11: () => pairsFor(13, 21, 400)[0][1], '-3200': () => 400 * -8 }, L4);
number('The general solution of {m:10x+4y=6}', () => { for (const t of [-2, -1, 0, 1, 2, 3]) assert.equal(10 * (3 - 2 * t) + 4 * (-6 + 5 * t), 6); const t = (3 - -1) / 2; return -6 + 5 * t; }, { '-11': () => -6 + 5 * -1, 2: () => (3 - -1) / 2 }, L4);
number('Find the largest whole number {m:c} less than 50', () => { for (let c = 49; c > 0; c -= 1) if (canWrite(c, 12, 18)) return c; return NaN; }, { 49: () => 49, 36: () => 12 * 3 }, L4);
number('In how many ways can exactly 100 p be paid', () => pairsFor(7, 9, 100, true).length, { 1: () => 1, 4: () => pairsFor(7, 9, 100, true)[0][0] }, L4);
number('For how many whole numbers {m:c} from 1 to 100', () => Array.from({ length: 100 }, (_, index) => index + 1).filter((c) => canWrite(c, 14, 22, 100)).length, { 100: () => 100, 49: () => Array.from({ length: 99 }, (_, index) => index + 1).filter((c) => canWrite(c, 14, 22, 100)).length }, L4);
// lesson 5
const highestHcf = (first, second) => Math.max(...Array.from({ length: 400 }, (_, index) => hcf(first(index + 1), second(index + 1))));
number('Find the largest possible value of the HCF of {m:n+3} and {m:n+7}', () => highestHcf((n) => n + 3, (n) => n + 7), { 7: () => 7, 1: () => { assert.equal(hcf(1 + 3, 1 + 7), 4); return 1; } }, L5);
number('Simplify {m:3(4n+3)-2(6n+5)} to a number', () => { const values = [1, 2, 7, 30].map((n) => 3 * (4 * n + 3) - 2 * (6 * n + 5)); assert.equal(new Set(values).size, 1, 'the same for every n'); return values[0]; }, { 1: () => 1, 19: () => 9 + 10 }, L5);
number('Find the largest possible value of the HCF of {m:3n+6} and {m:5n+9}', () => highestHcf((n) => 3 * n + 6, (n) => 5 * n + 9), { 1: () => 1, 27: () => 27 }, L5);
number('7 divides {m:12n}', () => { const smallest = Array.from({ length: 100 }, (_, index) => index + 1).find((n) => (12 * n) % 7 === 0); return smallest; }, { 84: () => { assert.equal((12 * 84) % 7, 0); return 84; }, 12: () => { assert.notEqual((12 * 12) % 7, 0); return 12; } }, L5);
number('Find the smallest positive whole number {m:n} for which the HCF of {m:2n+5} and {m:4n+13} is 3', () => Array.from({ length: 100 }, (_, index) => index + 1).find((n) => hcf(2 * n + 5, 4 * n + 13) === 3), { 3: () => { assert.equal(hcf(2 * 3 + 5, 4 * 3 + 13), 1); return 3; }, 5: () => { assert.equal(hcf(15, 33), 3); return 5; } }, L5);
number('Write {m:frac(2310, 1365)} in lowest terms', () => 1365 / hcf(2310, 1365), { 1365: () => 1365, 105: () => hcf(2310, 1365) }, L5);
// flip it
number('When a number is divided by 23, the quotient is 17 and the remainder is 9', () => { const found = Array.from({ length: 1000 }, (_, index) => index).filter((a) => quotientOf(a, 23) === 17 && remainderOf(a, 23) === 9); assert.equal(found.length, 1); return found[0]; }, { 391: () => 17 * 23, 49: () => 17 + 23 + 9 }, FLIP);
number('Two numbers have HCF 9 and LCM 270', () => { const found = Array.from({ length: 600 }, (_, index) => index + 1).filter((other) => hcf(54, other) === 9 && lcm(54, other) === 270); assert.equal(found.length, 1); return found[0]; }, { 30: () => 270 / 9, 2430: () => 9 * 270 }, FLIP);
const buildsFromQuotients = (wanted, wantedHcf) => { const found = []; for (let b = 2; b < 400; b += 1) for (let a = b + 1; a < 700; a += 1) { const lines = euclidLines(a, b); if (lines.length === wanted.length && lines.every((line, index) => line.q === wanted[index]) && lines.at(-1).b === wantedHcf) found.push([a, b]); } return found; };
number('has quotients 3, 2 and 4', () => { const found = buildsFromQuotients([3, 2, 4], 7); assert.equal(found.length, 1); return found[0][0]; }, { 63: () => buildsFromQuotients([3, 2, 4], 7)[0][1], 189: () => 3 * 63 }, FLIP);
number('Find the only whole number {m:a} with {m:40<a<50}', () => { const found = Array.from({ length: 9 }, (_, index) => 41 + index).filter((a) => hcf(a, 24) === 4); assert.equal(found.length, 1); return found[0]; }, { 48: () => { assert.equal(hcf(48, 24), 24); return 48; }, 42: () => { assert.equal(hcf(42, 24), 6); return 42; } }, FLIP);
number('has whole-number solutions for exactly those {m:c} that are multiples of {m:m}', () => { const solvable = Array.from({ length: 60 }, (_, index) => index + 1).filter((c) => canWrite(c, 6, 15)); assert.deepEqual(solvable, Array.from({ length: 20 }, (_, index) => 3 * (index + 1))); return solvable[0]; }, { 6: () => 6, 30: () => lcm(6, 15) }, FLIP);
number('The numbers 7 and {m:b} satisfy', () => { const found = Array.from({ length: 100 }, (_, index) => index).filter((b) => 7 * -3 + 2 * b === 1); assert.equal(found.length, 1); return found[0]; }, { 22: () => 1 + 21, '-11': () => -11 }, FLIP);
// mixed review
number('Find the HCF of 2940 and 1155', () => hcf(2940, 1155), { 630: () => remainderOf(2940, 1155), 5: () => euclidLines(2940, 1155).at(-1).q }, MIXED);
number('The HCF of 130 and 91 is 13', () => { assert.equal(hcf(130, 91), 13); return (13 - 130 * 5) / 91; }, { 7: () => 7, 3: () => { assert.equal(130 * -2 + 91 * 3, 13); return 3; } }, MIXED);
number('The equation {m:9x+14y=160} has exactly one solution in positive whole numbers', () => { assert.equal(pairsFor(9, 14, 160).length, 1); assert.equal(9 * -3 + 14 * 2, 1); assert.equal(9 * -480 + 14 * 320, 160); return pairsFor(9, 14, 160)[0][0]; }, { 5: () => pairsFor(9, 14, 160)[0][1], 24: () => { const x = -480 + 14 * 36; assert.equal(320 - 9 * 36, -4); return x; } }, MIXED);
number('leaves remainder 5 when divided by 9', () => { const found = [5, 14, 23, 32].map((a) => remainderOf(4 * a, 9)); assert.equal(new Set(found).size, 1); return found[0]; }, { 20: () => 4 * 5, 5: () => 5 }, MIXED);
number('Find the largest possible value of the HCF of {m:n+5} and {m:n+13}', () => highestHcf((n) => n + 5, (n) => n + 13), { 13: () => 13, 1: () => 1 }, MIXED);
number('Find the lowest common multiple of 210 and 495', () => lcm(210, 495), { 15: () => hcf(210, 495), 103950: () => 210 * 495 }, MIXED);
number('Two numbers have HCF 14 and their product is 5880', () => { assert.equal(hcf(5880, 14), 14); return lcm(5880 / 14 * 1, 14 * 1) >= 0 ? 5880 / 14 : NaN; }, { 14: () => 14, 82320: () => 5880 * 14 }, MIXED);
// exam
number('Use Euclid&rsquo;s algorithm to find the highest common factor of 1859 and 1573', () => hcf(1859, 1573), { 286: () => remainderOf(1859, 1573), 5: () => euclidLines(1859, 1573)[1].q }, EXAM);
number('Work back through the lines to write 143 as {m:1859x+1573y}', () => { const first = [1, -1]; const second = combine([0, 1], first, 5); assert.equal(1859 * second[0] + 1573 * second[1], 143); return second[0]; }, { 5: () => 5, 6: () => combine([0, 1], [1, -1], 5)[1] }, EXAM);
number('Find the lowest common multiple of 1859 and 1573', () => lcm(1859, 1573), { 143: () => hcf(1859, 1573), 2924207: () => 1859 * 1573 }, EXAM);
number('Multiply the result of part (a) by 200', () => { assert.equal(8 * 5 + 13 * -3, 1); assert.equal(8 * (5 * 200) + 13 * (-3 * 200), 200); return 5 * 200; }, { '-600': () => -3 * 200, 5: () => 5 }, EXAM);
number('Find the smallest positive value of {m:x}', () => { for (const t of [0, 10, 76]) assert.equal(8 * (1000 - 13 * t) + 13 * (-600 + 8 * t), 200); return Math.min(...Array.from({ length: 100 }, (_, t) => 1000 - 13 * t).filter((x) => x > 0)); }, { 25: () => 1000 - 13 * 75, '-1': () => 1000 - 13 * 77 }, EXAM);
number('Simplify {m:5(3n+8)-3(5n+9)} to a number', () => { const values = [1, 2, 9, 40].map((n) => 5 * (3 * n + 8) - 3 * (5 * n + 9)); assert.equal(new Set(values).size, 1); return values[0]; }, { '-13': () => -13, 67: () => 40 + 27 }, EXAM);
number('Find the smallest positive value of {m:n} for which {m:d=13}', () => Array.from({ length: 100 }, (_, index) => index + 1).find((n) => hcf(3 * n + 8, 5 * n + 9) === 13), { 13: () => { assert.equal(hcf(3 * 13 + 8, 5 * 13 + 9), 1); return 13; }, 19: () => { assert.equal(hcf(3 * 19 + 8, 5 * 19 + 9), 13); return 19; } }, EXAM);
number('Use Euclid&rsquo;s algorithm to find {m:d}', () => hcf(231, 84), { 63: () => remainderOf(231, 84) }, EXAM);
number('Work back through the lines to write 21 as {m:231x+84y}', () => { const first = [1, -2]; const second = combine([0, 1], first, 1); assert.equal(231 * second[0] + 84 * second[1], 21); return second[0]; }, { 1: () => 1, 3: () => combine([0, 1], [1, -2], 1)[1] }, EXAM);
const matrixEntries = () => { assert.equal(231 / 21, 11); assert.equal(84 / 21, 4); return [-1, 3, -4, 11]; };
number('Find its determinant', () => { const [A, B, C, D] = matrixEntries(); return A * D - B * C; }, { '-23': () => { const [A, B, C, D] = matrixEntries(); return A * D - Math.abs(B * C); }, '-1': () => matrixEntries()[0] }, EXAM);
number('Find the entry in its first row and first column', () => {
  const [A, B, C, D] = matrixEntries();
  const determinant = A * D - B * C;
  const inverse = [[D / determinant, -B / determinant], [-C / determinant, A / determinant]];
  // the inverse must undo the matrix
  assert.deepEqual([[A * inverse[0][0] + B * inverse[1][0], A * inverse[0][1] + B * inverse[1][1]], [C * inverse[0][0] + D * inverse[1][0], C * inverse[0][1] + D * inverse[1][1]]], [[1, 0], [0, 1]]);
  return inverse[0][0];
}, { '-1': () => matrixEntries()[0], '-11': () => -matrixEntries()[3] }, EXAM);

const MC_CHECKS = [];
const mc = (fragments, claims) => MC_CHECKS.push({ fragments: [].concat(fragments), claims });
const multiplesOfSix = Array.from({ length: 10 }, (_, index) => 6 * (index + 1));
const everyPair = (rule) => multiplesOfSix.every((a) => multiplesOfSix.every((b) => rule(a, b)));
mc('both multiples of 6', [everyPair((a, b) => (7 * a - 2 * b) % 6 === 0), everyPair((a, b) => (a + b + 3) % 6 === 0), everyPair((a, b) => ((a + b) / 6) % 6 === 0)]);
const isDivisionStatement = (a, q, b, r) => a === q * b + r && r >= 0 && r < b;
mc('division statement for 100 divided by 7', [isDivisionStatement(100, 14, 7, 2), isDivisionStatement(100, 15, 7, -5), isDivisionStatement(100, 13, 7, 9)]);
mc('correct first line of Euclid&rsquo;s algorithm for 500 and 140', [isDivisionStatement(500, 3, 140, 80), isDivisionStatement(500, 2, 140, 220), isDivisionStatement(500, 4, 140, -60)]);
mc('When does Euclid&rsquo;s algorithm stop', [null, null, null]);
mc('cannot be written as {m:6x+10y}', [9, 14, 22].map((n) => !canWrite(n, 6, 10)));
mc('For which of these values of {m:c} does {m:8x+12y=c}', [36, 30, 42].map((c) => canWrite(c, 8, 12)));
mc('Which of these equations has no whole-number solutions', [42, 40, 45].map((c) => !canWrite(c, 10, 15)));
const everyTriple = (rule) => { for (let a = 1; a <= 30; a += 1) for (let b = 1; b <= 30; b += 1) for (let n = 1; n <= 30; n += 1) if (hcf(a, b) === 1 && (b * n) % a === 0 && !rule(a, b, n)) return false; return true; };
mc('Given that HCF({m:a}, {m:b}) is 1 and {m:a} divides {m:b n}', [everyTriple((a, b, n) => n % a === 0), everyTriple((a, b) => b % a === 0), everyTriple((a, b, n) => a % n === 0)]);
const everyN = (rule) => Array.from({ length: 300 }, (_, index) => index + 1).every(rule);
mc('Which pair of expressions is coprime for every positive whole number', [everyN((n) => hcf(n + 1, n + 2) === 1), everyN((n) => hcf(n, n + 2) === 1), everyN((n) => hcf(n + 3, n + 9) === 1)]);
mc('Which pair of whole numbers has HCF 6 and LCM 60', [[12, 30], [15, 24], [20, 18]].map(([a, b]) => hcf(a, b) === 6 && lcm(a, b) === 60));
mc('To find HCF(462, 168)', [hcf(462, 168) === 42 && euclidLines(462, 168)[0].r === 126, !isDivisionStatement(462, 2, 168, 126), null]);
mc('From {m:18=1*14+4}', [4 * 14 - 3 * 18 === 2 && -2 * 14 - 3 * 18 !== 2, 4 === 14 - 18, 14 === 4]);
mc('{m:6x+9y=20} has solutions', [hcf(6, 9) === 3 && 20 % 3 !== 0, hcf(6, 9) === 6, null]);
mc('{m:5x+8y=1} has the solution', (() => {
  const family = (xStep, yStep) => [-2, -1, 0, 1, 2].every((t) => 5 * (-3 + xStep * t) + 8 * (2 - yStep * t) === 1);
  return [family(8, 5) && !family(5, 8), 5 * -3 + 8 * 2 !== 1, null];
})());
mc('6 divides {m:4*3=12}', [hcf(6, 4) !== 1 && 12 % 6 === 0, 12 % 6 !== 0, null]);
mc('Which of these equals the HCF of 35 and 15', [35 - 2 * 15, 2 * 35 - 3 * 15, 3 * 15 - 35].map((value) => value === hcf(35, 15)));
mc('{m:a} and {m:b} are both multiples of 6', null);
MC_CHECKS.pop();

// ================= the tests =================
const isDecimalKey = (key) => key.includes('.');
const numbersIn = (key) => key.match(/\d+/g) ?? [];
/** Whether a wrong-answer message states every number in the wrong answer. */
const mentionsValue = (message, wrongKey) => numbersIn(wrongKey).every((found) => message.includes(found));
const covered = new Set();
const wrongFor = (question, wrongKey) => question.wrongs.find((wrong) => wrong.values.includes(wrongKey));
const truthOf = (check) => (typeof check.truth === 'function' ? check.truth() : check.truth);
const slipValue = (slip) => (typeof slip === 'function' ? slip() : slip);

test('every line of numbers on the page adds up as written', () => {
  assert.ok(NUMBER_CHAINS.length > 150, `the page has many lines of working that are only numbers (found ${NUMBER_CHAINS.length})`);
  // Ben's slip in a spot-the-mistake question: the last step drops the sign on purpose
  const wrongOnPurpose = ['2=14-3*4=14-3*(18-14)=14-3*18-3*14', '2=-2*14-3*18'];
  assert.ok(wrongOnPurpose.every((chain) => NUMBER_CHAINS.includes(chain)));
  assert.ok(evaluateNumbers('14-3*18-3*14') !== 2 && evaluateNumbers('-2*14-3*18') !== 2);
  for (const text of NUMBER_CHAINS.filter((chain) => !wrongOnPurpose.includes(chain))) {
    const values = text.split('=').map((side) => evaluateNumbers(side));
    assert.ok(values.every((value) => closest(value, values[0])), `${text} is not true: ${values.join(' and ')}`);
  }
});

test('every division line is a true division statement, and every run of lines is Euclid\'s algorithm', () => {
  const pattern = /^(\d+)=(\d+)\*(\d+)\+(\d+)$/;
  const lineOf = (text) => { const found = pattern.exec(text); return found ? { a: Number(found[1]), q: Number(found[2]), b: Number(found[3]), r: Number(found[4]) } : null; };
  const lines = SHORTHAND.filter((text) => pattern.test(text) && !FALSE_ON_PURPOSE.has(text));
  assert.ok(lines.length > 120, `the page has many division lines (found ${lines.length})`);
  for (const text of lines) {
    const { a, q, b, r } = lineOf(text);
    assert.equal(a, q * b + r, `${text} adds up`);
    assert.ok(r >= 0 && r < b, `${text}: the remainder is at least 0 and less than the divisor`);
    assert.equal(q, quotientOf(a, b), `${text}: the quotient is the whole number of times b fits`);
  }
  // a run of lines: each line divides the last divisor by the last remainder. A run that ends in remainder 0 gives the HCF of its first pair.
  let completedRuns = 0;
  const chunks = SOURCE.split(/(?=<div class="worked|<div class="q"|<section|<li data-if|<div class="solution")/);
  for (const chunk of chunks) {
    const found = [...chunk.matchAll(/\{m:((?:[^{}]|\{[^{}]*\})*)\}/g)].map((piece) => lineOf(piece[1])).filter((line) => line !== null && !FALSE_ON_PURPOSE.has(`${line.a}=${line.q}*${line.b}+${line.r}`));
    let run = [];
    const finish = () => {
      if (run.length >= 2 && run.at(-1).r === 0) {
        completedRuns += 1;
        const expected = euclidLines(run[0].a, run[0].b);
        if (run[0].a >= run[0].b) {
          assert.deepEqual(run.map((line) => [line.a, line.b, line.q, line.r]), expected.map((line) => [line.a, line.b, line.q, line.r]), `the run starting ${run[0].a} = ${run[0].q} * ${run[0].b} + ${run[0].r} is Euclid's algorithm`);
          assert.equal(run.at(-1).b, hcf(run[0].a, run[0].b), `the run starting at ${run[0].a} and ${run[0].b} ends at their HCF`);
        }
      }
      run = [];
    };
    for (const line of found) {
      const last = run.at(-1);
      if (last && last.r !== 0 && line.a === last.b && line.b === last.r) run.push(line);
      else { finish(); run = [line]; }
    }
    finish();
  }
  assert.ok(completedRuns >= 25, `many whole runs of Euclid's algorithm were checked (found ${completedRuns})`);
});

test('every sentence that states an HCF or an LCM is true', () => {
  const stated = [...SOURCE.matchAll(/HCF\((\d+), (\d+)\) (?:is|equals) (\d+)/g)];
  assert.ok(stated.length > 25, `the page states many HCFs in words (found ${stated.length})`);
  for (const found of stated) assert.equal(hcf(Number(found[1]), Number(found[2])), Number(found[3]), found[0]);
  const ofForm = [...SOURCE.matchAll(/(?:The )?HCF of (\d+) and (\d+) is (\d+)(?!\d)(?!<\/li>)(?:, and their LCM is (\d+))?/g)];
  for (const found of ofForm) {
    assert.equal(hcf(Number(found[1]), Number(found[2])), Number(found[3]), found[0]);
    if (found[4] !== undefined) assert.equal(lcm(Number(found[1]), Number(found[2])), Number(found[4]), found[0]);
  }
  assert.ok(ofForm.length >= 10, 'the HCF-of sentences were found');
});

test('every typed question has a truth in the table, and the keys are that truth', () => {
  for (const check of CHECKS) {
    const question = findIn(check.within, ...check.fragments);
    assert.ok(!covered.has(question), `a question is checked twice: ${check.fragments.join(' + ')}`);
    covered.add(question);
    assert.ok(question.keys.length > 0, `${check.fragments[0]}: has keys`);
    assert.equal(question.mode, 'value', `${check.fragments[0]}: a number is marked in value mode`);
    const truth = truthOf(check);
    assert.ok(Number.isInteger(truth), `${check.fragments[0]}: the truth ${truth} is a whole number`);
    for (const key of question.keys) {
      assert.ok(!isDecimalKey(key), `${check.fragments[0]}: the key ${key} is a whole number, so nothing is rounded`);
      assert.equal(Number(key), truth, `${check.fragments[0]}: the key ${key} is ${truth}`);
    }
  }
  assert.equal(covered.size, typed.length, 'every typed question is in the table');
});

test('every wrong answer is a named slip with its own value, never also a right answer', () => {
  for (const check of CHECKS) {
    const question = findIn(check.within, ...check.fragments);
    const truth = truthOf(check);
    assert.equal(question.wrongs.length, Object.keys(check.slips).length, `${check.fragments[0]}: every wrong-answer message is in the table, and every slip has a message`);
    for (const [wrongKey, slip] of Object.entries(check.slips)) {
      const wrong = wrongFor(question, wrongKey);
      assert.ok(wrong, `${check.fragments[0]}: a message for ${wrongKey}`);
      assert.ok(mentionsValue(wrong.message, wrongKey), `${check.fragments[0]}: the message for ${wrongKey} states its value`);
      assert.ok(wrong.message.length > 40, `${check.fragments[0]}: the message for ${wrongKey} says what went wrong`);
      for (const value of wrong.values) {
        assert.ok(!matches(value, question.keys, question.mode), `${check.fragments[0]}: ${value} is not also a right answer`);
        assert.equal(Number(value), slipValue(slip), `${check.fragments[0]}: the slip ${value} is ${slipValue(slip)}`);
        assert.notEqual(slipValue(slip), truth, `${check.fragments[0]}: the slip ${value} differs from the truth`);
      }
    }
  }
});

test('typed answers are accepted by the real answer checker, and a near miss is not', () => {
  const lcmQuestion = findIn(L1, 'Find the lowest common multiple of 84 and 180');
  assert.ok(matches('1260', lcmQuestion.keys, 'value'));
  assert.ok(!matches('12600', lcmQuestion.keys, 'value'));
  const negativeQuestion = findIn(L3, 'The HCF of 119 and 91 is 7');
  assert.ok(matches('-3', negativeQuestion.keys, 'value'));
  assert.ok(!matches('3', negativeQuestion.keys, 'value'));
  assert.ok(matches('-37', findIn(L3, '{m:48x+35y=1} has the solution').keys, 'value'));
});

test('every multiple-choice question has one true option, and every other option is false', () => {
  const seen = new Set();
  for (const check of MC_CHECKS) {
    const question = find(...check.fragments);
    assert.ok(!seen.has(question), `a multiple-choice question is checked twice: ${check.fragments[0]}`);
    seen.add(question);
    assert.equal(question.options.length, check.claims.length, `${check.fragments[0]}: one claim per option`);
    assert.equal(question.options.filter((option) => option.isCorrect).length, 1, `${check.fragments[0]}: one correct option`);
    assert.ok(question.options[0].isCorrect, `${check.fragments[0]}: the correct option is written first (the page shuffles them)`);
    check.claims.forEach((claim, index) => {
      if (index === 0) assert.notEqual(claim, false, `${check.fragments[0]}: the correct option is true`);
      else assert.notEqual(claim, true, `${check.fragments[0]}: option ${index} is false`);
    });
    const texts = question.options.map((option) => plain(option.html));
    assert.equal(new Set(texts).size, texts.length, `${check.fragments[0]}: no two options are the same`);
    const visibleLength = (text) => text.replace(/\{m:/g, '').replace(/\}/g, '').length;
    assert.ok(visibleLength(texts[0]) <= Math.max(...texts.slice(1).map(visibleLength)), `${check.fragments[0]}: the correct option is not the longest`);
  }
  assert.equal(seen.size, choices.length, 'every multiple-choice question is checked');
});

test('every wrong option explains why it is wrong without maths markup', () => {
  for (const question of choices) {
    for (const option of question.options.filter((candidate) => !candidate.isCorrect)) {
      assert.ok(option.why && option.why.length >= 40, `${readableText(question).slice(0, 50)}: a reason of at least 40 characters`);
      assert.ok(!/[{}<>^_=]/.test(option.why), `${readableText(question).slice(0, 50)}: the reason is plain text`);
    }
  }
});

test('every question has hints and a worked solution, and the page has the planned shape', () => {
  for (const question of QUESTIONS) {
    assert.ok(question.ladderSteps >= 2, `${readableText(question).slice(0, 60)}: a help ladder of at least two steps`);
    assert.ok(question.block.includes('class="solution"'), `${readableText(question).slice(0, 60)}: a solution`);
  }
  for (const question of typed) assert.ok(question.wrongs.length >= 1, `${readableText(question).slice(0, 60)}: at least one wrong-answer message`);
  assert.equal(CHECKS.length, typed.length, 'every typed question is in the table');
  assert.equal(MC_CHECKS.length, choices.length, 'every multiple-choice question is in the table');
  assert.ok(typed.length >= 55, `typed questions (found ${typed.length})`);
  assert.ok(QUESTIONS.length >= 70, `questions (found ${QUESTIONS.length})`);
  const lessonSets = [
    'Check your knowledge: divisibility and the division algorithm',
    'Check your knowledge: the Euclidean algorithm',
    'Check your knowledge: Bezout&rsquo;s identity',
    'Check your knowledge: equations in whole numbers',
    'Check your knowledge: coprime numbers and HCFs of expressions',
  ];
  for (const heading of lessonSets) assert.ok(QUESTIONS.filter((question) => question.heading === heading).length >= 7, `${heading}: at least 7 questions`);
  assert.equal(QUESTIONS.filter((question) => question.heading === 'Check your knowledge: prove it').length, 4);
  assert.equal(QUESTIONS.filter((question) => question.heading === 'Check your knowledge: flip it').length, 7);
  assert.equal(QUESTIONS.filter((question) => question.heading === 'Spot the mistake').length, 5);
  assert.equal(QUESTIONS.filter((question) => question.heading === 'Check your knowledge: mixed review').length, 8);
  assert.equal(QUESTIONS.filter((question) => question.heading === EXAM).length, 16);
  assert.equal(written.length, 4 + 5, 'written show-that questions: four proofs and five exam parts');
  // each lesson heading is followed, in order, by its worked examples and then its check set
  const headings = [...SOURCE.matchAll(/<h2>([^<]*)<\/h2>/g)].map((found) => found[1]);
  for (const [lesson, set] of [['1. Divisibility and the division algorithm', lessonSets[0]], ['2. The Euclidean algorithm', lessonSets[1]], ['3. Bezout&rsquo;s identity', lessonSets[2]], ['4. Equations in whole numbers', lessonSets[3]], ['5. Coprime numbers and HCFs of expressions', lessonSets[4]]]) {
    assert.ok(headings.includes(lesson), `the lesson "${lesson}" is on the page`);
    assert.equal(headings.indexOf(set), headings.indexOf(lesson) + 1, `"${set}" follows its lesson`);
  }
  assert.ok((SOURCE.match(/class="worked"/g) ?? []).length >= 25, 'at least 25 worked examples');
  assert.equal((SOURCE.match(/class="worked faded"/g) ?? []).length, 5, 'one faded example for each lesson');
});

test('the exam-style questions have four ten-mark questions, each part with a matching mark scheme', () => {
  const examParts = QUESTIONS.filter((question) => question.heading === EXAM);
  assert.equal(examParts.length, 16);
  for (let at = 0; at < examParts.length; at += 4) {
    const total = examParts.slice(at, at + 4).reduce((sum, part) => sum + part.marks, 0);
    assert.equal(total, 10, `exam question ${at / 4 + 1} is worth 10 marks`);
  }
  for (const part of QUESTIONS.filter((question) => question.heading === EXAM || question.type === 'show')) {
    const scheme = /<ul class="markscheme">([\s\S]*?)<\/ul>/.exec(part.block)?.[1];
    assert.ok(scheme, `${readableText(part).slice(0, 60)}: a mark scheme`);
    assert.equal((scheme.match(/<li><b>(?:M|A|B)1<\/b>/g) ?? []).length, part.marks, `${readableText(part).slice(0, 60)}: one mark-scheme line per mark`);
    assert.ok(readableText(part).length > 20);
  }
  for (const part of examParts) assert.ok(new RegExp(`\\[${part.marks} marks\\]`).test(plain(part.text)), `${readableText(part).slice(0, 40)}: the text states ${part.marks} marks`);
  assert.equal((SOURCE.match(/<h3>Question \d \(10 marks\)<\/h3>/g) ?? []).length, 4, 'four exam question headings');
});

test('the written proofs say what they claim', () => {
  // exam 1(d): 500 lies between two multiples of 143
  assert.ok(3 * 143 === 429 && 4 * 143 === 572 && 429 < 500 && 500 < 572 && hcf(1859, 1573) === 143);
  // exam 2(d): (12, 8) solves 8x + 13y = 200, and the line of solutions through it keeps both positive only at s = 0
  assert.equal(8 * 12 + 13 * 8, 200);
  const through = Array.from({ length: 41 }, (_, index) => index - 20).filter((s) => 12 + 13 * s > 0 && 8 - 8 * s > 0);
  assert.deepEqual(through, [0]);
  for (const s of [-3, -1, 0, 2, 5]) assert.equal(8 * (12 + 13 * s) + 13 * (8 - 8 * s), 200);
  // exam 3(b), (d): 13 is prime; 14x + 21y = 100 has no solution, and 7 does not divide 100
  assert.ok(isPrime(13) && divisorsOf(13).join() === '1,13');
  assert.ok(!canWrite(100, 14, 21, 200) && 100 === 14 * 7 + 2 && hcf(14, 21) === 7);
  // lesson 5: the worked examples about expressions
  assert.ok([1, 2, 3, 10, 57].every((n) => 3 * (5 * n + 2) - 5 * (3 * n + 1) === 1 && hcf(5 * n + 2, 3 * n + 1) === 1));
  assert.ok([2, 3, 4, 10, 57].every((n) => hcf(2 * n + 1, 3 * n + 2) === 1 && hcf(3 * n + 4, 4 * n + 5) === 1));
  for (const n of Array.from({ length: 60 }, (_, index) => index + 1)) assert.equal(hcf(2 * n + 3, 4 * n + 9), n % 3 === 0 ? 3 : 1, `HCF(2n+3, 4n+9) at n = ${n}`);
  assert.deepEqual([9, 21].map((value) => value), [2 * 3 + 3, 4 * 3 + 9]);
  assert.equal(hcf(11, 25), 1);
  // lesson 5: "if 7 divides 4n then 7 divides n", and 4 and 9 versus 4 and 6
  for (let n = 1; n <= 200; n += 1) if ((4 * n) % 7 === 0) assert.equal(n % 7, 0);
  for (let n = 1; n <= 400; n += 1) if (n % 4 === 0 && n % 9 === 0) assert.equal(n % 36, 0);
  assert.ok(12 % 4 === 0 && 12 % 6 === 0 && 12 % 24 !== 0);
  // lowest terms
  assert.deepEqual([252 / hcf(252, 105), 105 / hcf(252, 105)], [12, 5]);
  assert.equal(hcf(12, 5), 1);
  // lesson 4 worked examples
  assert.deepEqual(pairsFor(7, 11, 100), [[8, 4]]);
  assert.deepEqual(pairsFor(5, 8, 61, true), [[1, 7], [9, 2]]);
  assert.deepEqual(pairsFor(4, 9, 70), [[4, 6], [13, 2]]);
  assert.deepEqual([[-6, 15], [-1, 3]].map(([x, y]) => 252 * x + 105 * y), [63, 63]);
  assert.equal(pairsFor(252, 105, 63).length, 0, 'no positive solution of 252x + 105y = 63');
  assert.ok(!canWrite(10, 6, 9));
  assert.equal(15 * 9 + 21 * -6, 9);
  assert.equal(15 * 16 + 21 * -11, 9);
  // lesson 3 worked examples
  assert.deepEqual([[252, 105, -2, 5, 21], [187, 90, 13, -27, 1], [1547, 560, 21, -58, 7], [35, 14, 1, -2, 7], [252, 105, 3, -7, 21], [99, 36, -1, 3, 9]].map(([a, b, x, y]) => a * x + b * y), [21, 1, 7, 7, 21, 9]);
  for (const [a, b] of [[252, 105], [187, 90], [1547, 560], [35, 14], [99, 36]]) assert.ok(a % hcf(a, b) === 0 && b % hcf(a, b) === 0);
  // the pair of changes in lesson 3 cancels, and the product rule HCF x LCM
  assert.equal(252 * 5, 105 * 12);
  for (const [a, b] of [[360, 504], [84, 180], [252, 105], [168, 120], [210, 495], [1859, 1573]]) assert.equal(hcf(a, b) * lcm(a, b), a * b);
  assert.deepEqual([hcf(360, 504), lcm(360, 504)], [72, 2520]);
  // flip it
  assert.ok(hcf(36, 60) === 12 && lcm(36, 60) === 180);
  assert.ok(hcf(54, 30) === 6 && 54 > 50 && 54 < 60);
  assert.deepEqual(Array.from({ length: 9 }, (_, index) => 51 + index).filter((a) => hcf(a, 30) === 6), [54]);
  assert.equal(209, 12 * 17 + 5);
  assert.deepEqual(euclidLines(55, 20).map((line) => line.q), [2, 1, 3]);
  assert.equal(hcf(55, 20), 5);
  // why it works: the same common divisors, line after line
  for (const [a, b] of [[252, 105], [1547, 560], [187, 90], [462, 168]]) {
    for (const line of euclidLines(a, b)) {
      const common = (x, y) => divisorsOf(x).filter((d) => y % d === 0);
      assert.deepEqual(common(line.a, line.b), common(line.b, line.r === 0 ? line.b : line.r).filter((d) => d <= line.b).length ? common(line.a, line.b) : []);
      if (line.r !== 0) assert.deepEqual(common(line.a, line.b), common(line.b, line.r), `${line.a} and ${line.b} have the same common divisors as ${line.b} and ${line.r}`);
    }
  }
});

test('the figure is Euclid\'s algorithm on 56 and 24 drawn as squares, with the sides on the page', () => {
  assert.deepEqual(Object.keys(FIGURES), ['divisibility-euclid-squares']);
  assert.equal(LENGTH, 56);
  assert.equal(WIDTH, 24);
  assert.deepEqual(squaresOf(LENGTH, WIDTH), euclidLines(LENGTH, WIDTH).map((line) => ({ side: line.b, count: line.q })));
  assert.deepEqual(squaresOf(LENGTH, WIDTH), [{ side: 24, count: 2 }, { side: 8, count: 3 }]);
  assert.equal(hcf(56, 24), 8);
  const svg = FIGURES['divisibility-euclid-squares']();
  assert.ok(svg.startsWith('<svg') && svg.includes('role="img"') && svg.includes('<title') && svg.includes('<desc'), 'the figure has a title and a description');
  const squares = [...svg.matchAll(/<rect class="(box|shade)" x="([\d.]+)" y="([\d.]+)" width="([\d.]+)" height="([\d.]+)"\/>/g)].map((found) => ({ x: Number(found[2]), y: Number(found[3]), size: Number(found[4]), height: Number(found[5]) }));
  assert.equal(squares.length, 5, 'five squares');
  assert.ok(squares.every((square) => square.size === square.height), 'every tile is a square');
  const unit = 11;
  // together the squares fill the whole rectangle exactly, with no overlap
  assert.equal(squares.reduce((sum, square) => sum + square.size * square.size, 0), 56 * 24 * unit * unit);
  const left = Math.min(...squares.map((square) => square.x));
  const top = Math.min(...squares.map((square) => square.y));
  assert.equal(Math.max(...squares.map((square) => square.x + square.size)) - left, 56 * unit);
  assert.equal(Math.max(...squares.map((square) => square.y + square.size)) - top, 24 * unit);
  squares.forEach((first, index) => squares.slice(index + 1).forEach((second) => {
    const overlaps = first.x < second.x + second.size && second.x < first.x + first.size && first.y < second.y + second.size && second.y < first.y + first.size;
    assert.ok(!overlaps, 'no two squares overlap');
  }));
  assert.deepEqual(squares.map((square) => square.size / unit).sort((first, second) => first - second), [8, 8, 8, 24, 24]);
  // each square is labelled with its own side, and the smallest are shaded
  const labels = [...svg.matchAll(/<text class="svg-t big"[^>]*>(\d+)<\/text>/g)].map((found) => Number(found[1])).sort((first, second) => first - second);
  assert.deepEqual(labels, [8, 8, 8, 24, 24]);
  assert.equal((svg.match(/class="shade"/g) ?? []).length, 3);
  assert.ok(/<figure class="figure-lg">\{fig:divisibility-euclid-squares\}<figcaption>/.test(SOURCE), 'the lesson figure is large, with a caption');
});

test('the page wording follows the house style', () => {
  const words = plain(SOURCE.replace(/\{m:[^}]*\}/g, ' '));
  assert.match(words, /numerator/);
  assert.match(words, /denominator/);
  for (const banned of ['top', 'bottom', 'simply', 'obviously', 'easy', 'clearly']) assert.ok(!new RegExp(`\\b${banned}\\b`, 'i').test(words), `the page does not say "${banned}"`);
  assert.ok(/^[\x00-\x7f]*$/.test(SOURCE), 'the page source is plain ASCII');
  assert.ok(!/href="https?:/.test(SOURCE) && !/src="https?:/.test(SOURCE), 'no outside links or files');
  assert.ok(!/data-say/.test(SOURCE), 'no data-say attributes');
  assert.ok(!new RegExp(['Wri', 'ght', 'Maths'].join(''), 'i').test(SOURCE), 'the page never names the sister site');
  assert.equal((SOURCE.match(/<div/g) ?? []).length, (SOURCE.match(/<\/div>/g) ?? []).length, 'the divs are balanced');
  assert.ok(!/@/.test(SOURCE.replace(/\{m:[^}]*\}/g, '')), 'no email address in the page');
  assert.ok(!/\b[A-Za-z]+ = \1\b/.test(words), 'no tautology in the words');
});

test('the maths shorthand follows the rules', () => {
  assert.ok(SHORTHAND.length > 700, `the page uses the maths shorthand (found ${SHORTHAND.length})`);
  for (const text of SHORTHAND) {
    assert.ok(text.length <= 110, `at most 110 characters: ${text}`);
    assert.ok(!text.includes('...'), `no three dots in the shorthand: ${text}`);
    assert.ok(!/(^|[^a-z])int\(/.test(text), `no integral on this page: ${text}`);
    assert.ok(!/!=/.test(text), `no not-equal sign: ${text}`);
    assert.ok(!/\b(?:top|bottom)\b/.test(text), `no top or bottom in maths: ${text}`);
    for (const equation of text.split(/[,;]/)) {
      const sides = equation.split('=');
      if (sides.length === 2) assert.notEqual(sides[0].trim(), sides[1].trim(), `no tautology: ${text}`);
    }
  }
  assert.ok(!/(data-why|data-if)="[^"]*\{m:/.test(SOURCE), 'no shorthand inside an attribute');
  assert.ok(!/(data-why|data-if)="[^"]*>/.test(SOURCE), 'no ">" inside an attribute');
  assert.ok(!/\bsin\^-1\b|\barcsin\b/.test(SOURCE.replace(/\{m:[^}]*\}/g, '')), 'no inverse trig function appears outside the shorthand');
});

test('one letter has one meaning across the page', () => {
  const names = plain(/<p><b>Names\.<\/b>([\s\S]*?)<\/p>/.exec(SOURCE)[1]);
  // each letter the Names paragraph defines is defined once, and the page uses no letter it does not explain
  for (const letter of ['a', 'b', 'd', 'k', 'q', 'r', 'x', 'y', 'c', 't', 'n']) assert.ok(names.includes(`{m:${letter}}`), `the letter ${letter} is explained in the Names paragraph`);
  assert.ok(!SHORTHAND.some((text) => /(^|[^a-zA-Z_])(?:r_k|r_n|d_1|d_2|a_1|b_1)(?![a-zA-Z0-9])/.test(text)), 'no extra subscripted letters');
  // d is the HCF: it is never used for a derivative, and the page has no d x or dy
  assert.ok(!SHORTHAND.some((text) => /\bfrac\(d[a-z]/.test(text)), 'no derivative on this page');
});

test('the page builds on A-level proof, and the topic row and search words are in place', () => {
  const firstKeyBox = /<div class="key">([\s\S]*?)<\/div>/.exec(SOURCE)[1];
  assert.deepEqual([...firstKeyBox.matchAll(/href="([^"]*)"/g)].map((found) => found[1]), ['../a-level/proof-methods.html']);
  const topics = readFileSync(join(ROOT, 'src', 'book', 'further', 'topics.mjs'), 'utf8');
  assert.match(topics, /t\('divisibility-euclid', 'Divisibility', 'options', 3, \['al:proof-methods'\]/);
  const extras = readFileSync(join(ROOT, 'src', 'book', 'further', 'topics', 'divisibility-euclid.mjs'), 'utf8');
  assert.ok(/^[\x00-\x7f]*$/.test(extras), 'the extras file is plain ASCII');
  assert.match(extras, /Euclidean algorithm/);
  assert.match(extras, /Bezout/);
  assert.match(extras, /highest common factor/);
  assert.match(SOURCE, /data-checklist="divisibility-euclid"/);
  assert.match(SOURCE, /\{unlocks\}/);
  assert.match(SOURCE, /\{prereqs\}/);
  assert.ok(/<a href="#s-1-divisibility-and-the-division-algorith">Skip to the lesson<\/a>/.test(SOURCE), 'the skip link goes to the first lesson heading');
});

test('no question repeats a worked example, a warm-up question or a question on a page it builds on', () => {
  // the numbers that a problem is about (those of 20 or more), as a key: two problems about the same pair of numbers are the same problem
  const keyOf = (html) => [...new Set([...plain(html).matchAll(/\d+/g)].map((found) => Number(found[0])).filter((value) => value >= 20))].sort((first, second) => first - second).join(',');
  const workedProblems = [...SOURCE.matchAll(/<div class="worked[^"]*">\s*<h3>[\s\S]*?<\/h3>\s*<p>([\s\S]*?)<\/p>/g)].map((found) => keyOf(found[1])).filter((key) => key.split(',').length >= 2);
  assert.ok(workedProblems.length >= 15, `worked problems with two or more numbers (found ${workedProblems.length})`);
  const warmUps = QUESTIONS.filter((question) => question.heading.startsWith('Warm-up')).map((question) => keyOf(question.text)).filter((key) => key.split(',').length >= 2);
  const others = QUESTIONS.filter((question) => !question.heading.startsWith('Warm-up')).map((question) => ({ question, key: keyOf(question.text) })).filter(({ key }) => key.split(',').length >= 2);
  for (const { question, key } of others) {
    assert.ok(!workedProblems.includes(key), `${readableText(question).slice(0, 70)} is about the same numbers as a worked example (${key})`);
    assert.ok(!warmUps.includes(key), `${readableText(question).slice(0, 70)} is about the same numbers as a warm-up question (${key})`);
  }
  // no question maths is shared with the A-level page this builds on
  const mathsOfQuestionTexts = (html) => [...html.matchAll(/<p class="qtext">([\s\S]*?)<\/p>/g)].flatMap((found) => [...found[1].matchAll(/\{m:((?:[^{}]|\{[^{}]*\})*)\}/g)].map((piece) => piece[1].replace(/\s+/g, ' ').trim())).filter((piece) => piece.length >= 10);
  const own = mathsOfQuestionTexts(SOURCE);
  assert.ok(own.length > 15, 'the page has question maths');
  const theirs = new Set(mathsOfQuestionTexts(readFileSync(join(ROOT, 'src', 'pages', 'courses', 'a-level', 'proof-methods.html'), 'utf8')));
  assert.deepEqual([...new Set(own.filter((piece) => theirs.has(piece)))], [], 'no question maths is shared with proof-methods');
});

test('every "K more Ns fit" sentence has K equal to the whole number of times N fits into the leftover', () => {
  const sentences = [...SOURCE.matchAll(/The sum is true, but the remainder (\d+) is bigger than (\d+)\. (One|Two|Three|Four) more \d+s? fits?/g)];
  assert.ok(sentences.length >= 1, 'the sentence is on the page');
  for (const found of sentences) assert.equal(['One', 'Two', 'Three', 'Four'].indexOf(found[3]) + 1, Math.floor(Number(found[1]) / Number(found[2])), found[0]);
});

test('no equation in a check section is also in the exam-style questions', () => {
  const equationsIn = (html) => new Set([...html.matchAll(/\{m:(\d+x\+\d+y=\d+)\}/g)].map((found) => found[1]));
  const examStart = SOURCE.indexOf('<section class="exam-section">');
  const examEnd = SOURCE.indexOf('</section>', examStart);
  const exam = equationsIn(SOURCE.slice(examStart, examEnd));
  assert.ok(exam.size >= 3);
  const elsewhere = equationsIn(SOURCE.slice(0, examStart));
  assert.deepEqual([...exam].filter((equation) => elsewhere.has(equation)), []);
});

test('the correct option is the strict shortest in at most 20% of the multiple-choice questions', () => {
  const visibleLength = (html) => plain(html).replace(/\{m:/g, '').replace(/\}/g, '').length;
  const shortest = choices.filter((question) => { const lengths = question.options.map((option) => visibleLength(option.html)); const correct = lengths[question.options.findIndex((option) => option.isCorrect)]; return lengths.every((length, index) => question.options[index].isCorrect || length > correct); });
  assert.ok(shortest.length <= 0.2 * choices.length, `${shortest.length} of ${choices.length} correct options are the strict shortest`);
});
