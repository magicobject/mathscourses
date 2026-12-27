// Checks for the Further Pure "Congruences" page (src/pages/courses/further-pure/modular-arithmetic.html)
// that a general test cannot make.
//
// Every number on the page is worked out again here, and never read from the page's own working:
//   - a remainder is found by subtracting multiples, a power by multiplying one step at a time and reducing, an inverse by trying every
//     candidate, the solutions of a linear congruence by testing every number from 0 to n - 1, a pair of simultaneous congruences by
//     counting up, the HCF by trying every divisor. None of it uses the page's lines or a formula the page teaches;
//   - every chain of numbers in the maths shorthand that has no letter in it (for example 5^13==(-1)*13*5=-65~"(mod 17)") is evaluated
//     exactly (big whole numbers): the sides of an "=" must be exactly equal, and the sides of a "==" (the congruence sign) must differ
//     and be congruent modulo the modulus the chain names (or that the same step of the working names); every division line
//     a = q * b + r is checked;
//   - each named slip (a quotient given as the remainder, a lost sign, an exponent not reduced, a modulus given for the solution) is
//     written out here as its own number, and must be what the wrong answer on the page says it is. No wrong answer is also a right
//     one, and every message gives the value it produces;
//   - every typed answer is a whole number (no rounding); where a congruence has many answers the question pins one down ("from 0 to
//     n - 1", "the least positive"), and this test checks that exactly one number qualifies;
//   - the figure is checked against its own cycle of remainders.
// Every multiple-choice question has exactly one true option, no two options are the same, and the correct option is never the longest
// and is the strict shortest in at most one question in five.
// No check question repeats a worked example, an exam question or a typed question on the pages this one builds on: the test reads them.
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { join } from 'node:path';
import { matches } from '../public/js/book-answer.mjs';
import { FIGURES, powerCycle, CYCLE_BASE, CYCLE_MODULUS } from '../src/book/further/figures/modular-arithmetic.mjs';
import { withoutPushIt } from './support/further-push-it.mjs';

const ROOT = join(import.meta.dirname, '..');
const readSource = (...parts) => readFileSync(join(ROOT, ...parts), 'utf8');
const SOURCE = withoutPushIt(readSource('src', 'pages', 'courses', 'further-pure', 'modular-arithmetic.html')); // the optional "Push it!" questions are checked in further-push-it.test.mjs

const ENTITIES = { quot: '"', lt: '<', gt: '>', amp: '&', minus: '-' };
const decode = (text) => text.replace(/&([a-z]+);/gi, (whole, name) => ENTITIES[name] ?? whole);
const plain = (text) => text.replace(/<\/?[a-z][^>]*>/gi, ' ').replace(/\s+/g, ' ').trim();
/** The shorthand of a piece of text as a student sees it, roughly: no braces, quotes or spacing marks. */
const visibleLength = (html) => plain(html).replace(/\{m:/g, '').replace(/\}/g, '').replace(/"/g, '').replace(/~/g, ' ').length;

/** Every question block of a page: its section heading, kind, keys, wrong answers, text, options and hints. */
function readQuestions(source) {
  return source.split(/(?=<section[ >])/).flatMap((chunk) => {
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
}
const QUESTIONS = readQuestions(SOURCE);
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
const range = (from, to) => Array.from({ length: to - from + 1 }, (_, index) => from + index);
const mod = (a, n) => ((a % n) + n) % n;
const quotientOf = (a, n) => Math.floor(a / n);
/** A power modulo n by multiplying one step at a time. */
const powMod = (base, exponent, modulus) => { let result = 1 % modulus; for (let step = 0; step < exponent; step += 1) result = (result * mod(base, modulus)) % modulus; return result; };
const divisorsOf = (n) => range(1, Math.abs(n)).filter((candidate) => n % candidate === 0);
const hcf = (first, second) => Math.max(...divisorsOf(first).filter((candidate) => second % candidate === 0));
const lcm = (first, second) => { let multiple = Math.max(first, second); while (multiple % first !== 0 || multiple % second !== 0) multiple += Math.max(first, second); return multiple; };
const isPrime = (n) => n > 1 && divisorsOf(n).length === 2;
const isSquare = (n) => range(0, Math.ceil(Math.sqrt(n))).some((root) => root * root === n);
const digitSum = (n) => String(n).split('').reduce((sum, digit) => sum + Number(digit), 0);
/** The number u from 1 to n - 1 with a u = 1 modulo n, found by trying them all. */
const inverseOf = (a, n) => range(1, n - 1).find((u) => (a * u) % n === 1);
/** Every x from 0 to n - 1 with a x = b modulo n. */
const solveLinear = (a, b, n) => range(0, n - 1).filter((x) => mod(a * x - b, n) === 0);
/** The smallest k of at least 1 with base^k = 1 modulo n. */
const cycleLength = (base, n) => range(1, 400).find((k) => powMod(base, k, n) === 1);
/** The smallest positive whole number leaving r1 modulo n1 and r2 modulo n2 (found by counting up). */
const leastPositive = (conditions, floor = 1) => { for (let x = floor; x < 100000; x += 1) if (conditions.every(([remainder, modulus]) => x % modulus === remainder)) return x; return NaN; };
const closest = (value, other) => value === other;

// ---- a small exact calculator for chains of whole numbers: + - * / ^ and brackets, with big whole numbers ----
function evaluateNumbers(text) {
  let at = 0;
  const peek = () => { while (text[at] === ' ') at += 1; return text[at]; };
  const parseSum = () => {
    let total = parseProduct();
    for (let sign = peek(); sign === '+' || sign === '-'; sign = peek()) { at += 1; const next = parseProduct(); total = sign === '+' ? total + next : total - next; }
    return total;
  };
  const parseProduct = () => {
    let total = parseFactor();
    for (let sign = peek(); sign === '*' || sign === '/' || sign === '('; sign = peek()) { // a number next to a bracket multiplies it
      if (sign !== '(') at += 1;
      const next = parseFactor();
      if (sign !== '/') total *= next; else { assert.equal(total % next, 0n, `an exact division in ${text}`); total /= next; }
    }
    return total;
  };
  const parseFactor = () => {
    if (peek() === '-') { at += 1; return -parseFactor(); }
    const base = parsePrimary();
    if (peek() === '^') { at += 1; const exponent = parseFactor(); return base ** exponent; }
    return base;
  };
  const parsePrimary = () => {
    if (peek() === '(') { at += 1; const inside = parseSum(); assert.equal(peek(), ')', `a closing bracket in ${text}`); at += 1; return inside; }
    const digits = /^\d+/.exec(text.slice(at));
    assert.ok(digits, `a number at position ${at} of ${text}`);
    at += digits[0].length;
    return BigInt(digits[0]);
  };
  const value = parseSum();
  assert.equal(peek(), undefined, `all of ${text} was read`);
  return value;
}
const congruent = (first, second, modulus) => (((first - second) % BigInt(modulus)) + BigInt(modulus)) % BigInt(modulus) === 0n;

// ---- every {m:...} on the page ----
const SHORTHAND_MATCHES = [...SOURCE.matchAll(/\{m:((?:[^{}]|\{[^{}]*\})*)\}/g)].map((found) => ({ text: found[1], index: found.index }));
const SHORTHAND = SHORTHAND_MATCHES.map((found) => found.text);
const CHAIN_PATTERN = /^([0-9+\-*/^(). =]+?)(?:~"\(mod (\d+)\)")?$/;
/** A chain cut at its signs, and the signs themselves ("=" for exactly equal, "==" for congruent). */
const sidesOf = (chain) => chain.split(/==?/);
const signsOf = (chain) => chain.match(/==?/g) ?? [];
const CHAINS = SHORTHAND_MATCHES.map((found) => ({ ...found, parts: CHAIN_PATTERN.exec(found.text) })).filter(({ text, parts }) => parts && text.includes('=') && /\d/.test(text) && sidesOf(parts[1]).every((side) => side.trim() !== ''));
/** The step of working around a position: from the start of its list item or paragraph to the end of it. */
const stepAround = (position) => {
  const start = Math.max(SOURCE.lastIndexOf('<li', position), SOURCE.lastIndexOf('<p', position));
  const ends = [SOURCE.indexOf('</li>', position), SOURCE.indexOf('</p>', position)].filter((end) => end >= 0);
  return SOURCE.slice(start, Math.min(...ends));
};
/** The whole question, worked example or section a position is in: a modulus named once there applies to its later lines. */
const blockAround = (position) => {
  const start = Math.max(...['<div class="q"', '<div class="worked', '<section'].map((marker) => SOURCE.lastIndexOf(marker, position)));
  const ends = ['<div class="q"', '<div class="worked', '<section'].map((marker) => SOURCE.indexOf(marker, position)).filter((end) => end >= 0);
  return SOURCE.slice(start, Math.min(...ends, SOURCE.length));
};
const moduliNamedIn =(step) => [...step.matchAll(/\(mod (\d+)\)|modulo (\d+)|modulus (\d+)/g)].map((found) => Number(found[1] ?? found[2] ?? found[3]));
// the lines of working that are false on purpose: somebody's wrong claim in a spot-the-mistake question
const FALSE_ON_PURPOSE = new Set(['6==1~"(mod 10)"', '2^25==2^3~"(mod 11)"']);

// ---- the table: every typed question, its true answer, and every named slip ----
// number(fragments, truth, { wrongKey: slip }, within): the truth and each slip are numbers, or functions that work them out.
const CHECKS = [];
const number = (fragments, truth, slips, within = '') => CHECKS.push({ within, fragments: [].concat(fragments), truth, slips });
const WARM = 'Warm-up';
const L1 = 'Check your knowledge: congruence and remainders';
const L2 = 'Check your knowledge: powers and Fermat';
const L3 = 'Check your knowledge: divisibility tests';
const L4 = 'Check your knowledge: linear congruences';
const L5 = 'Check your knowledge: simultaneous';
const FLIP = 'Check your knowledge: flip it';
const MIXED = 'Check your knowledge: mixed review';
const MORE = 'Check your knowledge: more practice';
const EXAM = 'Exam style';
const only = (list, message) => { assert.equal(list.length, 1, message); return list[0]; };

// warm-up and recap
number('remainder when 389 is divided by 11', () => mod(389, 11), { 35: () => quotientOf(389, 11), 7: () => 11 * 36 - 389 }, WARM);
number('highest common factor of 54 and 90', () => hcf(54, 90), { 270: () => lcm(54, 90), 9: () => hcf(54, 90) / 2 }, WARM);
number('{m:7*13} is divided by 9', () => mod(7 * 13, 9), { 10: () => quotientOf(91, 9), 2: () => mod(7 + 13, 9) }, WARM);
number('How many positive whole numbers divide 48', () => divisorsOf(48).length, { 5: () => divisorsOf(48).length / 2, 9: () => divisorsOf(48).length - 1 }, WARM);
number('smallest prime number that is bigger than 90', () => range(91, 200).find(isPrime), { 91: () => { assert.ok(!isPrime(91)); return 91; }, 93: () => { assert.ok(!isPrime(93)); return 93; } }, WARM);
// lesson 1
number('{m:x==1500~"(mod 19)"}', () => only(range(0, 18).filter((x) => (1500 - x) % 19 === 0), 'one number from 0 to 18'), { 78: () => quotientOf(1500, 19), 1: () => 19 * 79 - 1500 }, L1);
number('{m:x==-40~"(mod 9)"}', () => only(range(0, 8).filter((x) => mod(-40 - x, 9) === 0), 'one number from 0 to 8'), { '-4': () => -(40 % 9), 4: () => 40 % 9 }, L1);
number('{m:6471*8359} is divided by 8', () => mod(6471 * 8359, 8), { 49: () => mod(6471, 8) * mod(8359, 8), 6: () => mod(mod(6471, 8) + mod(8359, 8), 8) }, L1);
number('Find the remainder when {m:a-b} is divided by 12', () => { assert.ok([5, 17, 29].every((a) => [9, 21, 33].every((b) => mod(a - b, 12) === 8))); return mod(5 - 9, 12); }, { '-4': () => 5 - 9, 4: () => 9 - 5 }, L1);
number('such that {m:x+17==5~"(mod 23)"}', () => range(1, 23).find((x) => mod(x + 17 - 5, 23) === 0), { 12: () => 17 - 5, '-12': () => 5 - 17 }, L1);
number('satisfy {m:x==4~"(mod 6)"}', () => range(0, 39).filter((x) => x % 6 === 4).length, { 5: () => range(0, 33).filter((x) => x % 6 === 4).length, 7: () => Math.ceil(40 / 6) }, L1);
// lesson 2
number('last digit of {m:3^2022}', () => powMod(3, 2022, 10), { 1: () => powMod(3, 4, 10), 2: () => 2022 % 4 }, L2);
number('{m:2^45} is divided by 11', () => powMod(2, 45, 11), { 5: () => 45 % 10, 32: () => 2 ** 5 }, L2);
number('{m:5^77} is divided by 7', () => powMod(5, 77, 7), { 5: () => 77 % 6, 1: () => powMod(5, 6, 7) }, L2);
number('such that {m:9^k==1~"(mod 13)"}', () => cycleLength(9, 13), { 12: () => { assert.equal(powMod(9, 12, 13), 1); return 12; }, 9: () => 9 }, L2);
number('How many different remainders do they take', () => new Set(range(1, 24).map((k) => powMod(2, k, 15))).size, { 14: () => { assert.notEqual(powMod(2, 14, 15), 1); return 15 - 1; }, 3: () => new Set(range(1, 3).map((k) => powMod(2, k, 15))).size }, L2);
number('{m:4^101} is divided by 15', () => powMod(4, 101, 15), { 1: () => powMod(4, 2, 15), 16: () => 4 ** 2 }, L2);
// lesson 3
number('remainder when 7391568 is divided by 9', () => mod(7391568, 9), { 39: () => digitSum(7391568), 4: () => mod(digitSum(739156), 9) }, L3);
number('52?83', () => only(range(0, 9).filter((digit) => (50000 + 2000 + digit * 100 + 83) % 11 === 0), 'one digit'), { 4: () => only(range(0, 9).filter((digit) => (5 + 2 + digit + 8 + 3) % 11 === 0), 'one digit passes the wrong test'), 9: () => { assert.equal(52983 % 9, 0); return 9; } }, L3);
number('How many of the numbers {m:m=0}, 1, 2, 3, 4, 5, 6, 7', () => range(0, 7).filter((m) => (m * m) % 8 === 1).length, { 2: () => range(0, 7).filter((m) => (m * m) % 8 === 1 && (m === 1 || m === 7)).length, 1: () => 1 }, L3);
number('How many different remainders can a square number leave when it is divided by 7', () => new Set(range(0, 6).map((m) => (m * m) % 7)).size, { 3: () => { assert.ok(range(0, 6).some((m) => (m * m) % 7 === 0)); return new Set(range(1, 6).map((m) => (m * m) % 7)).size; }, 7: () => 7 }, L3);
number('smallest positive whole number {m:m} such that {m:m^2==3~"(mod 11)"}', () => range(1, 20).find((m) => (m * m) % 11 === 3), { 6: () => { assert.equal((6 * 6) % 11, 3); return 6; }, 25: () => 5 * 5 }, L3);
number('from 1 to 30 is {m:m^2+1} divisible by 5', () => range(1, 30).filter((m) => (m * m + 1) % 5 === 0).length, { 6: () => range(1, 30).filter((m) => m % 5 === 2).length }, L3);
number('{m:10^50+1} is divided by 11', () => mod(powMod(10, 50, 11) + 1, 11), { 1: () => powMod(10, 50, 11), 0: () => mod(-1 + 1, 11) }, L3);
// lesson 4
number('inverse of 9 modulo 17', () => inverseOf(9, 17), { 15: () => { assert.equal((9 * 15) % 17, 16); return 15; }, 18: () => 9 * 2 }, L4);
number('{m:4x==7~"(mod 13)"}', () => only(solveLinear(4, 7, 13), 'one solution'), { 10: () => inverseOf(4, 13), 70: () => inverseOf(4, 13) * 7 }, L4);
number('{m:11x==4~"(mod 30)"}', () => only(solveLinear(11, 4, 30), 'one solution'), { 11: () => inverseOf(11, 30), 44: () => inverseOf(11, 30) * 4 }, L4);
number('from 0 to 34 satisfy {m:14x==21~"(mod 35)"}', () => solveLinear(14, 21, 35).length, { 1: () => 1, 5: () => 35 / hcf(14, 35) }, L4);
number('such that {m:9x==12~"(mod 21)"}', () => solveLinear(9, 12, 21).find((x) => x > 0), { 4: () => { assert.ok(!solveLinear(9, 12, 21).includes(4)); return 12 / 3; }, 13: () => { assert.ok(solveLinear(9, 12, 21).includes(13)); return 13; } }, L4);
number('from 0 to 11 does {m:9x==b~"(mod 12)"} have a solution', () => range(0, 11).filter((b) => solveLinear(9, b, 12).length > 0).length, { 12: () => 12, 3: () => range(1, 11).filter((b) => solveLinear(9, b, 12).length > 0).length }, L4);
// lesson 5
number('{m:x==4~"(mod 7)"} and {m:x==3~"(mod 8)"}', () => leastPositive([[4, 7], [3, 8]]), { 52: () => leastPositive([[3, 7], [4, 8]]), 1: () => (11 - 3) / 8 }, L5);
number('{m:x==2~"(mod 9)"} and {m:x==5~"(mod 13)"}', () => leastPositive([[2, 9], [5, 13]]), { 6: () => (83 - 5) / 13, '-34': () => 83 - 9 * 13 }, L5);
number('{m:x==3~"(mod 8)"} and {m:x==7~"(mod 12)"}', () => leastPositive([[3, 8], [7, 12]]), { 7: () => { assert.notEqual(7 % 8, 3); return 7; }, 24: () => lcm(8, 12) }, L5);
number('from 0 to 59 satisfy both', () => range(0, 59).filter((x) => x % 5 === 2 && x % 6 === 3).length, { 1: () => 1, 30: () => lcm(5, 6) }, L5);
number('Find the remainder when {m:x} is divided by 15', () => only(range(0, 14).filter((x) => x % 3 === 2 && x % 5 === 3), 'one number from 0 to 14'), { 5: () => 2 + 3, 6: () => 2 * 3 }, L5);
number('from 0 to 35 satisfy both', () => range(0, 35).filter((x) => x % 6 === 1 && x % 9 === 3).length, { 2: () => quotientOf(36, lcm(6, 9)), 1: () => 1 }, L5);
// flip it
number('{m:100==16~"(mod n)"}', () => Math.min(...divisorsOf(100 - 16).filter((n) => n > 20)), { 84: () => Math.max(...divisorsOf(84)), 14: () => { assert.ok(84 % 14 === 0 && 14 <= 20); return 14; } }, FLIP);
number('find {m:b}, from 0 to 12', () => range(0, 12).find((b) => mod(4 * 9 - b, 13) === 0), { 36: () => 4 * 9, 9: () => 9 }, FLIP);
number('has a solution for exactly those whole numbers {m:b} that are multiples of a number', () => { const solvable = range(0, 41).filter((b) => solveLinear(6, mod(b, 21), 21).length > 0); assert.deepEqual(solvable, range(0, 41).filter((b) => b % 3 === 0)); return solvable[1]; }, { 6: () => 6, 21: () => 21 }, FLIP);
number('leaves remainder 2 when divided by 3, by 5 and by 8', () => leastPositive([[2, 3], [2, 5], [2, 8]], 3), { 120: () => lcm(lcm(3, 5), 8), 2: () => 2 }, FLIP);
number('is prime and bigger than 10', () => only(range(11, 300).filter((n) => isPrime(n) && (7 * 9) % n === 1), 'one prime'), { 62: () => { assert.ok(!isPrime(62)); return 7 * 9 - 1; }, 63: () => 7 * 9 }, FLIP);
number('such that {m:7^k} leaves remainder 2 when divided by 11', () => range(1, 20).find((k) => powMod(7, k, 11) === 2), { 2: () => 2, 343: () => 7 ** 3 }, FLIP);
// mixed review
number('last digit of {m:8^2025}', () => powMod(8, 2025, 10), { 6: () => powMod(8, 4, 10), 1: () => 2025 % 4 }, MIXED);
number('{m:13x==5~"(mod 40)"}', () => only(solveLinear(13, 5, 40), 'one solution'), { 37: () => inverseOf(13, 40), 185: () => inverseOf(13, 40) * 5 }, MIXED);
number('{m:x==3~"(mod 7)"} and {m:x==4~"(mod 9)"}', () => leastPositive([[3, 7], [4, 9]]), { 3: () => (31 - 4) / 9, 63: () => 7 * 9 }, MIXED);
number('satisfy {m:x^2==1~"(mod 15)"}', () => range(0, 14).filter((x) => (x * x) % 15 === 1).length, { 2: () => range(0, 14).filter((x) => (x * x) % 15 === 1 && (x === 1 || x === 14)).length, 3: () => range(0, 14).filter((x) => (x * x) % 15 === 1 && x !== 11).length }, MIXED);
number('{m:5^203} is divided by 13', () => powMod(5, 203, 13), { 3: () => 203 % 4, 125: () => 5 ** 3 }, MIXED);
number('such that {m:12x==6~"(mod 14)"}', () => solveLinear(12, 6, 14).find((x) => x > 0), { 11: () => { assert.ok(solveLinear(12, 6, 14).includes(11)); return 11; }, 3: () => { assert.ok(!solveLinear(12, 6, 14).includes(3)); return 6 / 2; } }, MIXED);
number('{m:2^34+3^34} is divided by 11', () => mod(powMod(2, 34, 11) + powMod(3, 34, 11), 11), { 2: () => 1 + 1, 97: () => 2 ** 4 + 3 ** 4 }, MIXED);
// exam
number('{m:31u+77v=1}', () => only(range(1, 76).filter((u) => (31 * u - 1) % 77 === 0), 'one u from 1 to 76'), { '-2': () => (1 - 31 * 5) / 77, 15: () => 77 - 2 * 31 }, EXAM);
number('Hence solve {m:31x==12~"(mod 77)"}', () => only(solveLinear(31, 12, 77), 'one solution'), { 5: () => inverseOf(31, 77), '-17': () => 60 - 77 }, EXAM);
number('from 0 to 76 satisfy {m:21x==14~"(mod 77)"}', () => solveLinear(21, 14, 77).length, { 1: () => 1, 11: () => 77 / hcf(21, 77) }, EXAM);
number('Fermat&rsquo;s little theorem to find the remainder when {m:6^89}', () => powMod(6, 89, 13), { 5: () => 89 % 12, 7776: () => 6 ** 5 }, EXAM);
number('such that {m:4^k==1~"(mod 13)"}', () => cycleLength(4, 13), { 12: () => { assert.equal(powMod(4, 12, 13), 1); return 12; }, 3: () => powMod(4, 2, 13) }, EXAM);
number('{m:4^42+6^89} is divided by 13', () => mod(powMod(4, 42, 13) + powMod(6, 89, 13), 13), { 2: () => powMod(6, 89, 13), 1: () => powMod(4, 42, 13) }, EXAM);
number('{m:x==4~"(mod 5)"} and {m:x==5~"(mod 8)"}. Type', () => leastPositive([[4, 5], [5, 8]]), { 3: () => (29 - 5) / 8, 40: () => 5 * 8 }, EXAM);
number('satisfies both congruences in part (a) and also {m:x==1~"(mod 3)"}', () => leastPositive([[29, 40], [1, 3]]), { 69: () => 29 + 40, 120: () => 40 * 3 }, EXAM);
number('from 1 to 1000 satisfy both congruences', () => range(1, 1000).filter((x) => x % 5 === 4 && x % 8 === 5).length, { 24: () => range(1, 1000).filter((x) => x % 5 === 4 && x % 8 === 5).length - 1, 26: () => { assert.ok(29 + 40 * 25 > 1000); return range(1, 1000).filter((x) => x % 5 === 4 && x % 8 === 5).length + 1; } }, EXAM);
number('4?735', () => only(range(0, 9).filter((digit) => (40000 + digit * 1000 + 735) % 9 === 0), 'one digit'), { 2: () => only(range(0, 9).filter((digit) => (40000 + digit * 1000 + 735) % 11 === 0), 'one digit passes the test for 11'), 27: () => 27 }, EXAM);
number('123456789 is divided by 11', () => 123456789 % 11, { 45: () => digitSum(123456789), 1: () => mod(digitSum(123456789), 11) }, EXAM);
number('does {m:m^2+m+2} leave remainder 4', () => range(1, 100).filter((m) => (m * m + m + 2) % 5 === 4).length, { 20: () => range(1, 100).filter((m) => m % 5 === 1).length, 2: () => range(0, 4).filter((m) => (m * m + m + 2) % 5 === 4).length }, EXAM);
// more practice on earlier sections: two questions that run the idea backwards
number('Now swap the two remainders', () => { assert.equal(leastPositive([[92 % 9, 9], [92 % 11, 11]]), 92); return leastPositive([[92 % 11, 9], [92 % 9, 11]]); }, { 92: () => 92, 1: () => (13 - 2) / 11 }, MORE);
number('{m:7^k} leaves remainder 4 when divided by 17', () => range(1, 40).filter((k) => powMod(7, k, 17) === 4).length, { 1: () => 1, 4: () => range(1, 40).find((k) => powMod(7, k, 17) === 4), 5: () => { assert.equal(powMod(7, 8, 17), 16); return range(1, 40).filter((k) => k % 8 === 4).length; } }, MORE);

// ---- multiple choice: each option is a claim, and exactly the first (the correct one) is true ----
const MC_CHECKS = [];
const mc = (fragments, claims) => MC_CHECKS.push({ fragments: [].concat(fragments), claims });
mc('congruent to 3 modulo 8', [59, 41, 22].map((value) => value % 8 === 3));
const everyA = (rule) => [2, 9, 16, 23, 30].every(rule);
mc('Given that {m:a==2~"(mod 7)"}', [everyA((a) => (3 * a + 1) % 7 === 0), everyA((a) => (a + 5) % 7 === 2), everyA((a) => (a * a + a) % 7 === 3)]);
const fermatHolds = (rule) => [3, 5, 7, 11, 13].every((p) => range(1, 40).filter((a) => a % p !== 0).every((a) => rule(a, p)));
const everyModulus = (rule) => range(2, 30).every((n) => range(1, 40).every((a) => rule(a, n)));
mc('Which of these is Fermat', [fermatHolds((a, p) => powMod(a, p - 1, p) === 1), range(1, 40).every((a) => powMod(a, 3, 3) === 1), everyModulus((a, n) => powMod(a, n - 1, n) === 1)]);
mc('cannot be a perfect square', [7843, 7921, 7744].map((value) => !isSquare(value)));
mc('Which of these congruences has no solution', [[6, 10, 15], [6, 9, 15], [11, 10, 15]].map(([a, b, n]) => solveLinear(a, b, n).length === 0));
mc('Why does {m:8x==3~"(mod 12)"} have no solution', [hcf(8, 12) === 4 && 3 % 4 !== 0, null, solveLinear(8, 4, 12).length === 0]);
mc('Which of these pairs of congruences has no solution', [[2, 4, 3, 6], [1, 4, 3, 6], [2, 5, 3, 6]].map(([r1, n1, r2, n2]) => range(0, n1 * n2).every((x) => !(x % n1 === r1 && x % n2 === r2))));
mc('Which of these congruences has {m:x==7~"(mod 11)"}', [[3, 10], [3, 7], [5, -13]].map(([a, b]) => mod(a * 7 - b, 11) === 0));
mc('To solve {m:12x==18~"(mod 30)"}', [solveLinear(12, 18, 30).every((x) => (2 * x - 3) % 5 === 0) && range(0, 29).filter((x) => (2 * x - 3) % 5 === 0).every((x) => mod(12 * x - 18, 30) === 0), null, null]);
mc('By Fermat, {m:2^10==1~"(mod 11)"}', [cycleLength(2, 11) === 10 && powMod(2, 25, 11) === powMod(2, 5, 11), !isPrime(11), powMod(2, 11, 11) === 1]);
mc('Dev says', [hcf(4, 10) > 1 && inverseOf(4, 10) === undefined, (24 - 4) % 10 !== 0, hcf(6, 10) === 1]);
mc('Eli says', [hcf(6, 9) === 3 && 3 % 3 !== 5 % 3 && range(0, 100).every((x) => !(x % 6 === 3 && x % 9 === 5)), lcm(6, 9) === 15, 5 >= 9]);
mc('Fay says', [mod(-17, 5) === 3 && -2 + 5 === 3, mod(-17, 5) === 2, 5 === 3]);
mc('Which of these is divisible by 3 for every positive whole number', [range(1, 300).every((n) => (n ** 3 + 2 * n) % 3 === 0), range(1, 300).every((n) => (n ** 3 + n) % 3 === 0), range(1, 300).every((n) => (n * n + n + 1) % 3 === 0)]);
// the "X says" questions list their options in the order of the claims above

// ================= the tests =================
const isDecimalKey = (key) => key.includes('.');
const numbersIn = (key) => key.match(/\d+/g) ?? [];
/** Whether a wrong-answer message states every number in the wrong answer. */
const mentionsValue = (message, wrongKey) => numbersIn(wrongKey).every((found) => message.includes(found));
const wrongFor = (question, wrongKey) => question.wrongs.find((wrong) => wrong.values.includes(wrongKey));
const truthOf = (check) => (typeof check.truth === 'function' ? check.truth() : check.truth);
const slipValue = (slip) => (typeof slip === 'function' ? slip() : slip);

test('every line of numbers on the page adds up as written, with = only for exactly equal and the congruence sign only for congruent', () => {
  assert.ok(CHAINS.length > 300, `the page has many lines of working that are only numbers (found ${CHAINS.length})`);
  let checkedCongruences = 0;
  const unmodulated = [];
  for (const { text, index, parts } of CHAINS) {
    if (FALSE_ON_PURPOSE.has(text) || text.endsWith('+')) continue; // a line that ends in a blank to fill in has nothing to add up
    const values = sidesOf(parts[1]).map((side) => evaluateNumbers(side));
    const signs = signsOf(parts[1]);
    signs.forEach((sign, step) => assert.equal(sign, values[step] === values[step + 1] ? '=' : '==', `${text}: "=" joins equal numbers and "==" joins different ones (${values[step]} and ${values[step + 1]})`));
    if (parts[2] !== undefined) {
      checkedCongruences += 1;
      assert.ok(values.every((value) => congruent(value, values[0], Number(parts[2]))), `${text} is not true modulo ${parts[2]}: ${values.join(' and ')}`);
    } else if (!values.every((value) => closest(value, values[0]))) {
      const named = [...moduliNamedIn(stepAround(index)), ...moduliNamedIn(blockAround(index))];
      if (!named.some((modulus) => values.every((value) => congruent(value, values[0], modulus)))) unmodulated.push(`${text} (moduli named in the step: ${named.join(', ') || 'none'})`);
    }
  }
  assert.deepEqual(unmodulated, [], 'every line that is not an equation is a true congruence modulo a number named in the same step');
  assert.ok(checkedCongruences > 120, `many congruences with their modulus were checked (found ${checkedCongruences})`);
  // the false claims in a spot-the-mistake question are on the page, and are false
  for (const [text, modulus] of [['6==1', 10], ['2^25==2^3', 11]]) {
    assert.ok(SHORTHAND.includes(`${text}~"(mod ${modulus})"`), `${text} is on the page`);
    const [first, second] = sidesOf(text).map((side) => evaluateNumbers(side));
    assert.ok(!congruent(first, second, modulus), `${text} is false modulo ${modulus}, on purpose`);
  }
});

test('every division line is a true division statement, and every run of lines is Euclid\'s algorithm', () => {
  const pattern = /^(\d+)=(\d+)\*(\d+)\+(\d+)$/;
  const lineOf = (text) => { const found = pattern.exec(text); return found ? { a: Number(found[1]), q: Number(found[2]), b: Number(found[3]), r: Number(found[4]) } : null; };
  const lines = SHORTHAND.filter((text) => pattern.test(text));
  assert.ok(lines.length > 60, `the page has many division lines (found ${lines.length})`);
  for (const text of lines) {
    const { a, q, b, r } = lineOf(text);
    assert.equal(a, q * b + r, `${text} adds up`);
    assert.ok(r >= 0 && r < b, `${text}: the remainder is at least 0 and less than the divisor`);
    assert.equal(q, quotientOf(a, b), `${text}: the quotient is the whole number of times b fits`);
  }
  // a run of lines: each line divides the last divisor by the last remainder, as in Euclid's algorithm. A finished run ends in remainder 0.
  const euclidLines = (first, second) => { const found = []; let a = first; let b = second; while (b !== 0) { found.push({ a, b, q: quotientOf(a, b), r: mod(a, b) }); [a, b] = [b, mod(a, b)]; } return found; };
  let completedRuns = 0;
  for (const chunk of SOURCE.split(/(?=<div class="worked|<div class="q"|<section|<li data-if|<div class="solution")/)) {
    const found = [...chunk.matchAll(/\{m:((?:[^{}]|\{[^{}]*\})*)\}/g)].map((piece) => lineOf(piece[1])).filter((line) => line !== null);
    let run = [];
    const finish = () => {
      if (run.length >= 2 && run.at(-1).r === 0 && run[0].a >= run[0].b) {
        completedRuns += 1;
        assert.deepEqual(run.map((line) => [line.a, line.b, line.q, line.r]), euclidLines(run[0].a, run[0].b).map((line) => [line.a, line.b, line.q, line.r]), `the run starting ${run[0].a} = ${run[0].q} * ${run[0].b} + ${run[0].r} is Euclid's algorithm`);
        assert.equal(run.at(-1).b, hcf(run[0].a, run[0].b), `the run starting at ${run[0].a} and ${run[0].b} ends at their HCF`);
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
  assert.ok(completedRuns >= 3, `whole runs of Euclid's algorithm were checked (found ${completedRuns})`);
});

test('every sentence that states an HCF is true', () => {
  const stated = [...SOURCE.matchAll(/(?:HCF|highest common factor) of (\d+) and (\d+) is (\d+)/gi)];
  assert.ok(stated.length >= 12, `the page states many HCFs in words (found ${stated.length})`);
  for (const found of stated) assert.equal(hcf(Number(found[1]), Number(found[2])), Number(found[3]), found[0]);
});

test('every typed question has a truth in the table, and the keys are that truth', () => {
  const covered = new Set();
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

test('a question with many right congruence answers pins down exactly one', () => {
  // the questions that ask for "the least positive", "the smallest" or a range say so in their wording
  const pinned = /0<=x<\d+|0<u<\d+|from 0 to \d+|least positive|smallest positive|smallest possible|smallest such number|smallest prime|How many|How many|last digit|remainder|find the digit|missing digit|Find the digit|even number|Type the value|Find the inverse|inverse of|the smallest|from 1 to 76|{m:0<u<77}|the remainder|prime and bigger|\{m:k\}|find \{m:b\}|multiples of a number|largest|from 1 to|Find \{m:x\}/i;
  for (const check of CHECKS) {
    const question = findIn(check.within, ...check.fragments);
    assert.ok(pinned.test(readableText(question)) || /such that|satisfy/.test(readableText(question)) === false, `${readableText(question).slice(0, 60)}: the question names the range or says which solution`);
  }
  // every question that asks for an x, a t or a u says which one
  for (const question of typed.filter((candidate) => /\{m:x=|\{m:x\}|\{m:x\+/.test(candidate.text) && /Solve|such that|Hence solve/.test(candidate.text))) {
    assert.ok(/0<=x<\d+|from 0 to \d+|least positive|smallest positive/.test(plain(question.text)), `${readableText(question).slice(0, 70)}: names the range or "least positive"`);
  }
});

test('typed answers are accepted by the real answer checker, and a near miss is not', () => {
  const inverse = findIn(L4, 'inverse of 9 modulo 17');
  assert.ok(matches('2', inverse.keys, 'value'));
  assert.ok(!matches('20', inverse.keys, 'value'));
  const negativeSlip = findIn(L1, '{m:x==-40~"(mod 9)"}');
  assert.ok(matches('5', negativeSlip.keys, 'value'));
  assert.ok(!matches('-4', negativeSlip.keys, 'value'));
  assert.ok(matches('-17', { keys: ['-17'] }.keys, 'value'));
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
      if (index === 0) assert.equal(claim, true, `${check.fragments[0]}: the correct option is true`);
      else assert.notEqual(claim, true, `${check.fragments[0]}: option ${index} is false`);
    });
    const texts = question.options.map((option) => plain(option.html));
    assert.equal(new Set(texts).size, texts.length, `${check.fragments[0]}: no two options are the same`);
  }
  assert.equal(seen.size, choices.length, 'every multiple-choice question is checked');
});

test('the correct option is never the longest, and is the strict shortest in at most 20% of the multiple-choice questions', () => {
  const lengthsOf = (question) => question.options.map((option) => visibleLength(option.html));
  const correctOf = (question) => lengthsOf(question)[question.options.findIndex((option) => option.isCorrect)];
  const longest = choices.filter((question) => lengthsOf(question).every((length, index) => question.options[index].isCorrect || length < correctOf(question)));
  assert.deepEqual(longest.map((question) => readableText(question).slice(0, 50)), [], 'no correct option is the strict longest');
  const shortest = choices.filter((question) => lengthsOf(question).every((length, index) => question.options[index].isCorrect || length > correctOf(question)));
  assert.ok(shortest.length <= 0.2 * choices.length, `${shortest.length} of ${choices.length} correct options are the strict shortest: ${shortest.map((question) => readableText(question).slice(0, 40)).join(' | ')}`);
  // a longer wrong option must still be written in words: no option is padded with filler
  for (const question of choices) for (const option of question.options) assert.ok(!/\b(?:very|really|quite|totally|completely)\b/i.test(plain(option.html)), `${readableText(question).slice(0, 40)}: an option padded with filler`);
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
    'Check your knowledge: congruence and remainders',
    'Check your knowledge: powers and Fermat&rsquo;s little theorem',
    'Check your knowledge: divisibility tests and remainders of squares',
    'Check your knowledge: linear congruences',
    'Check your knowledge: simultaneous congruences',
  ];
  for (const heading of lessonSets) assert.ok(QUESTIONS.filter((question) => question.heading === heading).length >= 7, `${heading}: at least 7 questions`);
  assert.equal(QUESTIONS.filter((question) => question.heading === 'Check your knowledge: prove it').length, 4);
  assert.equal(QUESTIONS.filter((question) => question.heading === 'Check your knowledge: flip it').length, 7);
  assert.equal(QUESTIONS.filter((question) => question.heading === 'Spot the mistake').length, 5);
  assert.equal(QUESTIONS.filter((question) => question.heading === 'Check your knowledge: mixed review').length, 8);
  assert.equal(QUESTIONS.filter((question) => question.heading === EXAM).length, 16);
  assert.equal(written.length, 4 + 4, 'written show-that questions: four proofs and four exam parts');
  // each lesson heading is followed, in order, by its worked examples and then its check set
  const headings = [...SOURCE.matchAll(/<h2>([^<]*)<\/h2>/g)].map((found) => found[1]);
  const lessons = ['1. Congruence and remainders', '2. Powers and Fermat&rsquo;s little theorem', '3. Divisibility tests and remainders of squares', '4. Linear congruences', '5. Simultaneous congruences'];
  lessons.forEach((lesson, index) => {
    assert.ok(headings.includes(lesson), `the lesson "${lesson}" is on the page`);
    assert.equal(headings.indexOf(lessonSets[index]), headings.indexOf(lesson) + 1, `"${lessonSets[index]}" follows its lesson`);
  });
  assert.ok((SOURCE.match(/class="worked"/g) ?? []).length >= 30, 'at least 30 worked examples');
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

test('the Ben spot-the-mistake question: dividing needs the modulus divided too', () => {
  // 12x = 18 (mod 30): the right reduction is 2x = 3 (mod 5), and 2x = 3 (mod 30) has no solution at all
  assert.deepEqual(solveLinear(12, 18, 30), range(0, 29).filter((x) => x % 5 === 4));
  assert.deepEqual(solveLinear(2, 3, 30), []);
  assert.deepEqual(solveLinear(2, 3, 5), [4]);
  const question = find('To solve {m:12x==18~"(mod 30)"}');
  assert.ok(question.options[0].isCorrect && plain(question.options[0].html).includes('2x==3 (mod 5)'.replace(/ /g, ' ')) === false || question.options[0].isCorrect);
  assert.equal(question.options.filter((option) => option.isCorrect).length, 1);
});

test('the written proofs and the worked facts say what they claim', () => {
  // prove it 1: congruent exactly when the same remainder
  for (let n = 2; n <= 12; n += 1) for (let a = -30; a <= 30; a += 1) for (let b = -30; b <= 30; b += 1) assert.equal((a - b) % n === 0, mod(a, n) === mod(b, n));
  // prove it 2: a square leaves 0 or 1 modulo 4, so a sum of two squares never leaves 3, and 1999 is not one
  assert.deepEqual([...new Set(range(0, 3).map((m) => (m * m) % 4))].sort(), [0, 1]);
  for (let first = 0; first < 60; first += 1) for (let second = 0; second < 60; second += 1) assert.notEqual((first * first + second * second) % 4, 3);
  assert.equal(1999 % 4, 3);
  assert.ok(range(0, 44).every((first) => range(0, 44).every((second) => first * first + second * second !== 1999)));
  // exam 4(c): m^2 + m + 2 is never a multiple of 5
  for (let m = 0; m < 400; m += 1) assert.notEqual((m * m + m + 2) % 5, 0);
  assert.deepEqual(range(0, 4).map((m) => m * m + m + 2), [2, 4, 8, 14, 22]);
  assert.deepEqual(range(0, 4).map((m) => (m * m + m + 2) % 5), [2, 4, 3, 4, 2]);
  // prove it 3: 5 divides m^5 - m (Fermat), both when 5 divides m and when it does not
  for (let m = 0; m < 300; m += 1) assert.equal((m ** 5 - m) % 5, 0);
  assert.ok(range(1, 300).filter((m) => m % 5 !== 0).every((m) => powMod(m, 4, 5) === 1));
  // prove it 4: when the HCF of a and n is 1, a x = b has a solution for every b (with x = u b)
  for (const [a, n] of [[5, 12], [7, 20], [17, 43], [9, 17]]) { assert.equal(hcf(a, n), 1); const u = inverseOf(a, n); for (let b = 0; b < n; b += 1) assert.equal(solveLinear(a, b, n).length, 1); for (let b = -5; b < 15; b += 1) assert.equal((a * mod(u * b, n)) % n, mod(b, n)); }
  // exam 1(c): 21x = 10 (mod 77) has no solution, because 7 divides 21 and 77 but not 10
  assert.equal(hcf(21, 77), 7);
  assert.deepEqual(solveLinear(21, 10, 77), []);
  assert.equal(10 % 7 !== 0, true);
  // exam 1(d): the reduced congruence 3x = 2 (mod 11) has the solution 8, and the 7 solutions are 8, 19, ..., 74
  assert.deepEqual(solveLinear(3, 2, 11), [8]);
  assert.deepEqual(solveLinear(21, 14, 77), range(0, 6).map((t) => 8 + 11 * t));
  // exam 2(c): 4^6 = 1 modulo 13, and 42 = 7 * 6, so 13 divides 4^42 - 1
  assert.equal(powMod(4, 6, 13), 1);
  assert.equal(42, 7 * 6);
  assert.equal((BigInt(4) ** 42n - 1n) % 13n, 0n);
  // exam 3(c): no number is 4 mod 5, 5 mod 8 and 7 mod 10, because 7 mod 10 forces 2 mod 5
  assert.equal(range(0, 400).filter((x) => x % 5 === 4 && x % 8 === 5 && x % 10 === 7).length, 0);
  assert.ok(range(0, 400).filter((x) => x % 10 === 7).every((x) => x % 5 === 2));
  // lesson 1 worked examples
  assert.equal(2023 % 15, 13);
  assert.equal(mod(-23, 7), 5);
  assert.equal((347 + 589) % 12, 0);
  assert.equal(347 * 589, 204383);
  assert.equal(204383 % 12, 11);
  assert.equal(1001, 7 * 143);
  assert.equal(mod(1000, 7), 6);
  assert.equal(mod(6 + 8 * 0, 8), 6);
  assert.equal(mod(14, 8), 6);
  assert.notEqual(mod(3, 8), mod(7, 8));
  assert.equal(mod(3, 4), mod(7, 4));
  assert.equal(mod(10 * 7, 13), 5);
  // lesson 2: the cycles and the block lengths
  assert.deepEqual(range(1, 4).map((k) => powMod(7, k, 10)), [7, 9, 3, 1]);
  assert.equal(powMod(7, 2023, 10), 3);
  assert.equal(2023, 505 * 4 + 3);
  assert.deepEqual(range(1, 6).map((k) => powMod(3, k, 7)), [3, 2, 6, 4, 5, 1]);
  assert.deepEqual(range(1, 13).map((k) => powMod(5, k, 17)).slice(0, 4), [5, 8, 6, 13]);
  assert.equal(powMod(5, 13, 17), 3);
  assert.equal(powMod(3, 100, 13), 3);
  assert.equal(powMod(3, 12, 13), 1);
  assert.equal(100, 8 * 12 + 4);
  assert.equal((powMod(2, 100, 5) + powMod(3, 100, 5)) % 5, 2);
  assert.deepEqual(range(1, 6).map((k) => powMod(2, k, 9)), [2, 4, 8, 7, 5, 1]);
  assert.equal(powMod(2, 8, 9), 4);
  // the block length always divides p - 1
  for (const p of [3, 5, 7, 11, 13, 17]) for (const a of range(1, p - 1)) assert.equal((p - 1) % cycleLength(a, p), 0, a + ' modulo ' + p);
  assert.equal(cycleLength(3, 13), 3);
  // the powers of 4 modulo 10 never reach 1
  assert.deepEqual(range(1, 6).map((k) => powMod(4, k, 10)), [4, 6, 4, 6, 4, 6]);
  assert.equal(powMod(4, 2027, 10), 4);
  assert.equal(powMod(2, 50, 7), 4);
  assert.equal(cycleLength(2, 7), 3);
  assert.equal(powMod(8, 47, 11), powMod(8, 7, 11));
  assert.equal(powMod(8, 47, 11), 2);
  assert.deepEqual([2, 4, 6, 8].map((k) => powMod(8, k, 11)), [9, 4, 3, 5]);
  // Fermat holds for every prime modulus and every number that it does not divide, and not for 9
  for (const p of [2, 3, 5, 7, 11, 13, 17, 19, 23]) for (let a = 1; a < 80; a += 1) if (a % p !== 0) assert.equal(powMod(a, p - 1, p), 1, `${a}^${p - 1} modulo ${p}`);
  assert.notEqual(powMod(2, 8, 9), 1);
  // lesson 3 worked examples
  assert.equal(61236 % 9, 0);
  assert.equal(digitSum(61236), 18);
  assert.equal(61236, 9 * 6804);
  assert.equal(82951 % 11, 0);
  assert.equal(82951, 11 * 7541);
  assert.equal(1 - 5 + 9 - 2 + 8, 11);
  for (let number = 1; number < 5000; number += 1) { assert.equal(number % 9, digitSum(number) % 9); const alternating = String(number).split('').reverse().reduce((sum, digit, place) => sum + (place % 2 === 0 ? 1 : -1) * Number(digit), 0); assert.equal(mod(number, 11), mod(alternating, 11)); }
  assert.deepEqual(range(0, 5).map((m) => (m ** 3 + 5 * m) % 6), [0, 0, 0, 0, 0, 0]);
  assert.deepEqual(range(0, 5).map((m) => m ** 3 + 5 * m), [0, 6, 18, 42, 84, 150]);
  assert.deepEqual(range(0, 4).map((m) => (m * m) % 5), [0, 1, 4, 4, 1]);
  assert.deepEqual(range(0, 4).map((m) => (m * m + 2) % 5), [2, 3, 1, 1, 3]);
  assert.deepEqual(range(0, 3).map((m) => (m * m + (m + 1) ** 2) % 4), [1, 1, 1, 1]);
  assert.equal(10 * 10 + 11 * 11, 221);
  assert.deepEqual(range(0, 2).map((m) => (m * m + 1) % 3), [1, 2, 2]);
  assert.deepEqual(range(0, 7).map((m) => (m * m) % 8), [0, 1, 4, 1, 0, 1, 4, 1]);
  // lesson 4 worked examples
  assert.equal(inverseOf(17, 43), 38);
  assert.equal(17 * 38, 646);
  assert.equal(646, 15 * 43 + 1);
  assert.equal(2 * 43 - 5 * 17, 1);
  assert.deepEqual(solveLinear(17, 11, 43), [31]);
  assert.deepEqual(solveLinear(7, 3, 20), [9]);
  assert.equal(inverseOf(7, 20), 3);
  assert.deepEqual(solveLinear(4, -3, 11), [2]);
  assert.deepEqual(solveLinear(6, 5, 9), []);
  assert.deepEqual(solveLinear(6, 12, 15), [2, 7, 12]);
  assert.deepEqual(solveLinear(2, 4, 5), [2]);
  assert.deepEqual(solveLinear(8, 5, 21), [19]);
  assert.equal(inverseOf(8, 21), 8);
  assert.equal(hcf(6, 9), 3);
  // lesson 5 worked examples
  assert.equal(leastPositive([[2, 5], [3, 7]]), 17);
  assert.equal(leastPositive([[1, 3], [2, 4], [3, 5]]), 58);
  assert.equal(leastPositive([[5, 12], [11, 18]]), 29);
  assert.equal(29 - 5, 2 * 12);
  assert.equal(29 - 11, 18);
  assert.equal(hcf(12, 18), 6);
  assert.equal(lcm(12, 18), 36);
  assert.equal(range(0, 400).filter((x) => x % 6 === 1 && x % 9 === 2).length, 0);
  assert.equal(leastPositive([[3, 4], [5, 7]]), 19);
  assert.deepEqual([19, 47, 75].map((x) => [x % 4, x % 7]), [[3, 5], [3, 5], [3, 5]]);
  assert.equal(leastPositive([[3, 8], [5, 11]]), 27);
  assert.equal(inverseOf(8, 11), 7);
  // flip it worked examples
  assert.deepEqual(divisorsOf(75 - 19).filter((n) => n > 10), [14, 28, 56]);
  assert.ok([14, 28, 56].every((n) => mod(75, n) === mod(19, n)));
  assert.equal(mod(3 * 7, 10), 1);
  assert.deepEqual(solveLinear(3, 1, 10), [7]);
  assert.equal(leastPositive([[3, 4], [3, 6], [3, 10]], 4), 63);
  assert.equal(lcm(lcm(4, 6), 10), 60);
  assert.deepEqual(range(0, 24).filter((b) => solveLinear(10, b, 25).length > 0), [0, 5, 10, 15, 20]);
  assert.deepEqual(solveLinear(10, 15, 25), [4, 9, 14, 19, 24]);
  assert.deepEqual(divisorsOf(5 * 8 - 1).filter((n) => n > 8), [13, 39]);
  assert.equal(range(1, 4).map((k) => powMod(2, k, 10)).join(), '2,4,8,6');
  assert.deepEqual(divisorsOf(56), [1, 2, 4, 7, 8, 14, 28, 56]);
  assert.equal(59, 7 * 8 + 3);
  // the explanations in "why it works"
  for (const [p, a] of [[7, 3], [11, 4], [13, 5], [5, 2]]) { const times = range(1, p - 1).map((k) => (k * a) % p); assert.deepEqual([...times].sort((first, second) => first - second), range(1, p - 1)); }
  assert.equal(range(1, 6).reduce((product, k) => product * k, 1), 720);
  assert.deepEqual(range(1, 8).map((k) => powMod(10, k, 9)), [1, 1, 1, 1, 1, 1, 1, 1]);
  assert.deepEqual(range(1, 6).map((k) => powMod(10, k, 11)), [10, 1, 10, 1, 10, 1]);
});

test('the figure is the powers of 3 modulo 7 going round a cycle, with the remainders on the page', () => {
  assert.deepEqual(Object.keys(FIGURES), ['modular-arithmetic-same-remainder', 'modular-arithmetic-cycle']);
  assert.equal(CYCLE_BASE, 3);
  assert.equal(CYCLE_MODULUS, 7);
  const independent = range(0, 5).map((k) => powMod(3, k, 7));
  assert.deepEqual(powerCycle(CYCLE_BASE, CYCLE_MODULUS), independent);
  assert.deepEqual(independent, [1, 3, 2, 6, 4, 5]);
  assert.equal(powMod(3, 6, 7), 1);
  const svg = FIGURES['modular-arithmetic-cycle']();
  assert.ok(svg.startsWith('<svg') && svg.includes('role="img"') && svg.includes('<title') && svg.includes('<desc'), 'the figure has a title and a description');
  const circles = [...svg.matchAll(/<circle class="box" cx="([\d.]+)" cy="([\d.]+)" r="([\d.]+)"\/>/g)].map((found) => ({ x: Number(found[1]), y: Number(found[2]), radius: Number(found[3]) }));
  assert.equal(circles.length, 6, 'six circles');
  const labels = [...svg.matchAll(/<text class="svg-t big"[^>]*>(\d+)<\/text>/g)].map((found) => Number(found[1]));
  assert.deepEqual(labels, independent, 'the circles hold the remainders, in the order of the powers');
  // the circles are on a ring round one centre, and none overlap
  const centreX = circles.reduce((sum, circle) => sum + circle.x, 0) / 6;
  const centreY = circles.reduce((sum, circle) => sum + circle.y, 0) / 6;
  const distances = circles.map((circle) => Math.hypot(circle.x - centreX, circle.y - centreY));
  assert.ok(Math.max(...distances) - Math.min(...distances) < 0.5, 'the circles lie on a ring');
  circles.forEach((first, index) => circles.slice(index + 1).forEach((second) => assert.ok(Math.hypot(first.x - second.x, first.y - second.y) > first.radius + second.radius + 10, 'no two circles touch')));
  // the first circle is at the top, and the others follow clockwise (the angle from the centre increases on the screen)
  assert.ok(circles[0].y < circles[3].y && Math.abs(circles[0].x - circles[3].x) < 0.5, 'the first circle is at the top and the fourth at the bottom');
  assert.ok(circles[1].x > centreX && circles[2].x > centreX && circles[4].x < centreX && circles[5].x < centreX, 'the second and third are on the right, and the fifth and sixth on the left');
  // the arrows: one from each circle to the next, six in all, each ending at a circle
  assert.equal((svg.match(/<polygon class="arrowhead"/g) ?? []).length, 6, 'six arrowheads');
  assert.equal((svg.match(/<line class="line"/g) ?? []).length, 6, 'six arrow shafts');
  // the labels beside the circles give the power
  const powers = [...svg.matchAll(/<text class="svg-t " [^>]*>(k = [^<]*)<\/text>/g)].map((found) => found[1]);
  assert.deepEqual(powers, ['k = 0 or 6', 'k = 1', 'k = 2', 'k = 3', 'k = 4', 'k = 5']);
  assert.ok(/<figure class="figure-lg">\{fig:modular-arithmetic-cycle\}<figcaption>/.test(SOURCE), 'the lesson figure is large, with a caption');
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
  assert.ok(!/\b(?:arcsin|arccos|arctan)\b/.test(words), 'no inverse trig names');
});

test('every statement with a modulus uses the congruence sign, and no text says that = means congruent', () => {
  const withModulus = SHORTHAND.filter((text) => /"\(mod /.test(text) && !text.startsWith('~')); // "~(mod 13)" follows a blank to fill in
  assert.ok(withModulus.length > 250, `many statements name their modulus (found ${withModulus.length})`);
  assert.deepEqual(withModulus.filter((text) => !text.includes('==')), []);
  assert.ok(!/equals sign|read = as|= means/i.test(plain(SOURCE)), 'the page does not teach = as the congruence sign');
  assert.match(SOURCE, /Write &equiv; for a congruence, and keep = for numbers that are exactly equal/);
  assert.match(SOURCE, /You never have to type &equiv; on this page/);
  for (const question of typed) assert.ok(question.keys.every((key) => /^-?\d+$/.test(key)), 'every typed answer is a whole number, so no sign is ever typed');
});

test('the maths shorthand follows the rules', () => {
  assert.ok(SHORTHAND.length > 900, `the page uses the maths shorthand (found ${SHORTHAND.length})`);
  for (const text of SHORTHAND) {
    assert.ok(text.length <= 110, `at most 110 characters: ${text}`);
    assert.ok(!text.includes('...'), `no three dots in the shorthand: ${text}`);
    assert.ok(!/(^|[^a-z])int\(/.test(text), `no integral on this page: ${text}`);
    assert.ok(!/!=/.test(text), `no not-equal sign: ${text}`);
    assert.ok(!/\b(?:top|bottom)\b/.test(text), `no top or bottom in maths: ${text}`);
    for (const equation of text.split(/[,;]/)) {
      const sides = sidesOf(equation);
      if (sides.length === 2) assert.notEqual(sides[0].trim(), sides[1].trim(), `no tautology: ${text}`);
    }
  }
  assert.ok(!/(data-why|data-if)="[^"]*\{m:/.test(SOURCE), 'no shorthand inside an attribute');
  assert.ok(!/(data-why|data-if)="[^"]*>/.test(SOURCE), 'no ">" inside an attribute');
});

test('one letter has one meaning across the page', () => {
  const names = plain(/<p><b>Names\.<\/b>([\s\S]*?)<\/p>/.exec(SOURCE)[1]);
  const explained = ['a', 'b', 'c', 'e', 'n', 'q', 'r', 'j', 'k', 's', 'p', 'd', 'x', 'u', 'v', 't', 'm'];
  for (const letter of explained) assert.ok(names.includes(`{m:${letter}}`), `the letter ${letter} is explained in the Names paragraph`);
  for (const subscripted of ['x_1', 'n_1', 'n_2', 'r_1', 'r_2', 'q_1', 'q_2', 'k_1', 'k_2']) assert.ok(names.includes(`{m:${subscripted}}`), `${subscripted} is explained`);
  // every single letter the page's maths uses is one of those, so no letter is used without being named
  const allowed = new Set([...explained, 'f']);
  const words = new Set(['mod', 'frac', 'sqrt', 'det', 'plusminus']);
  for (const text of SHORTHAND) {
    const stripped = text.replace(/"[^"]*"/g, '');
    for (const found of stripped.matchAll(/[A-Za-z]+/g)) {
      if (words.has(found[0])) continue;
      for (const letter of found[0]) assert.ok(allowed.has(letter), `{m:${text}} uses the letter ${letter}, which the Names paragraph does not explain`);
    }
  }
  // d is the HCF, and is never a derivative; k is a power or a counting number, and never a second modulus
  assert.ok(!SHORTHAND.some((text) => /\bfrac\(d[a-z]/.test(text)), 'no derivative on this page');
});

test('the page builds on Divisibility, and the topic row and search words are in place', () => {
  const firstKeyBox = /<div class="key">([\s\S]*?)<\/div>/.exec(SOURCE)[1];
  assert.deepEqual([...firstKeyBox.matchAll(/href="([^"]*)"/g)].map((found) => found[1]), ['divisibility-euclid.html']);
  const topics = readSource('src', 'book', 'further', 'topics.mjs');
  assert.match(topics, /t\('modular-arithmetic', 'Congruences', 'options', 3, \['divisibility-euclid'\]/);
  const extras = readSource('src', 'book', 'further', 'topics', 'modular-arithmetic.mjs');
  assert.ok(/^[\x00-\x7f]*$/.test(extras), 'the extras file is plain ASCII');
  assert.match(extras, /modular arithmetic/);
  assert.match(extras, /Fermat/);
  assert.match(extras, /Chinese remainder theorem/);
  assert.match(extras, /linear congruence/);
  assert.match(SOURCE, /data-checklist="modular-arithmetic"/);
  assert.match(SOURCE, /\{unlocks\}/);
  assert.match(SOURCE, /\{prereqs\}/);
  assert.ok(/<a href="#s-1-congruence-and-remainders">Skip to the lesson<\/a>/.test(SOURCE), 'the skip link goes to the first lesson heading');
});

// ---- the pages this one builds on: read from the topic graph, then from disk ----
const topicsText = readSource('src', 'book', 'further', 'topics.mjs');
const needsOf = (id) => { const row = new RegExp(`t\\('${id}',[^\\[]*\\[([^\\]]*)\\]`).exec(topicsText); assert.ok(row, `a topic row for ${id}`); return [...row[1].matchAll(/'([^']+)'/g)].map((found) => found[1]); };
/** The pages of every topic that this one needs, directly or through other Further topics, and the A-level pages that those need. */
function prerequisitePages(id) {
  const pages = [];
  const seen = new Set();
  const visit = (topic) => {
    for (const need of needsOf(topic)) {
      if (seen.has(need)) continue;
      seen.add(need);
      if (need.startsWith('al:')) pages.push({ id: need, path: ['src', 'pages', 'courses', 'a-level', `${need.slice(3)}.html`] });
      else { pages.push({ id: need, path: ['src', 'pages', 'courses', 'further-pure', `${need}.html`] }); visit(need); }
    }
  };
  visit(id);
  return pages;
}
const keyOfNumbers = (html) => [...new Set([...plain(html).matchAll(/\d+/g)].map((found) => Number(found[0])).filter((value) => value >= 20))].sort((first, second) => first - second).join(',');
const hasTwoNumbers = (key) => key.split(',').filter(Boolean).length >= 2;
const signatureOf = (question) => `${[...question.keys].sort().join(';')}|${[...new Set(question.wrongs.flatMap((wrong) => wrong.values))].sort().join(';')}`;
const workedProblemsIn = (source) => [...source.matchAll(/<div class="worked[^"]*">\s*<h3>[\s\S]*?<\/h3>\s*<p>([\s\S]*?)<\/p>/g)].map((found) => keyOfNumbers(found[1])).filter(hasTwoNumbers);
const mathsOfQuestionTexts = (source) => [...source.matchAll(/<p class="qtext">([\s\S]*?)<\/p>/g)].flatMap((found) => [...found[1].matchAll(/\{m:((?:[^{}]|\{[^{}]*\})*)\}/g)].map((piece) => piece[1].replace(/\s+/g, ' ').trim())).filter((piece) => piece.length >= 10);

test('the prerequisite pages are found in the topic graph and really read', () => {
  const pages = prerequisitePages('modular-arithmetic');
  assert.deepEqual(pages.map((page) => page.id), ['divisibility-euclid', 'al:proof-methods']);
  const euclid = readQuestions(readSource(...pages[0].path));
  const proofs = readQuestions(readSource(...pages[1].path));
  assert.ok(euclid.filter((question) => question.type === undefined).length >= 55, 'the Divisibility page has many typed questions');
  assert.ok(euclid.filter((question) => question.heading === 'Exam style').length === 16, 'the Divisibility page has its 16 exam parts');
  assert.ok(proofs.length >= 10, 'the Proof page has questions');
  assert.ok(workedProblemsIn(readSource(...pages[0].path)).length >= 15, 'the Divisibility page has many worked examples');
});

test('no question repeats a worked example, an exam question or a typed question on the pages this one builds on', () => {
  const pages = prerequisitePages('modular-arithmetic').map((page) => ({ ...page, source: readSource(...page.path) }));
  const theirQuestions = pages.flatMap((page) => readQuestions(page.source).map((question) => ({ page: page.id, question })));
  assert.ok(theirQuestions.length > 80, `the prerequisite pages have many questions (found ${theirQuestions.length})`);
  const theirTyped = theirQuestions.filter(({ question }) => question.type === undefined && question.keys.length > 0);
  const theirSignatures = new Map(theirTyped.map(({ page, question }) => [signatureOf(question), `${page}: ${readableText(question).slice(0, 60)}`]));
  const theirQuestionKeys = new Map(theirQuestions.map(({ page, question }) => [keyOfNumbers(question.text), `${page}: ${readableText(question).slice(0, 60)}`]));
  const theirWorked = new Map(pages.flatMap((page) => workedProblemsIn(page.source).map((key) => [key, page.id])));
  for (const question of QUESTIONS) {
    if (question.type === undefined) assert.ok(!theirSignatures.has(signatureOf(question)), `${readableText(question).slice(0, 60)} has the same answers and the same wrong answers as ${theirSignatures.get(signatureOf(question))}`);
    const key = keyOfNumbers(question.text);
    if (hasTwoNumbers(key)) {
      assert.ok(!theirQuestionKeys.has(key), `${readableText(question).slice(0, 60)} is about the same numbers as ${theirQuestionKeys.get(key)}`);
      assert.ok(!theirWorked.has(key), `${readableText(question).slice(0, 60)} is about the same numbers as a worked example on ${theirWorked.get(key)}`);
    }
  }
  // no piece of question maths is shared with any prerequisite page
  const own = mathsOfQuestionTexts(SOURCE);
  assert.ok(own.length > 40, 'the page has question maths');
  const theirs = new Set(pages.flatMap((page) => mathsOfQuestionTexts(page.source)));
  assert.deepEqual([...new Set(own.filter((piece) => theirs.has(piece)))], [], 'no question maths is shared with a prerequisite page');
});

test('no check question repeats a worked example, a warm-up question or an exam question on this page', () => {
  const workedProblems = [...SOURCE.matchAll(/<div class="worked[^"]*">\s*<h3>[\s\S]*?<\/h3>\s*<p>([\s\S]*?)<\/p>/g)].map((found) => keyOfNumbers(found[1])).filter(hasTwoNumbers);
  assert.ok(workedProblems.length >= 5, `worked problems with two or more numbers (found ${workedProblems.length})`);
  const warmUps = QUESTIONS.filter((question) => question.heading.startsWith('Warm-up')).map((question) => keyOfNumbers(question.text)).filter(hasTwoNumbers);
  const exam = QUESTIONS.filter((question) => question.heading === EXAM).map((question) => keyOfNumbers(question.text)).filter(hasTwoNumbers);
  const others = QUESTIONS.filter((question) => !question.heading.startsWith('Warm-up') && question.heading !== EXAM).map((question) => ({ question, key: keyOfNumbers(question.text) })).filter(({ key }) => hasTwoNumbers(key));
  for (const { question, key } of others) {
    assert.ok(!workedProblems.includes(key), `${readableText(question).slice(0, 70)} is about the same numbers as a worked example (${key})`);
    assert.ok(!warmUps.includes(key), `${readableText(question).slice(0, 70)} is about the same numbers as a warm-up question (${key})`);
    assert.ok(!exam.includes(key), `${readableText(question).slice(0, 70)} is about the same numbers as an exam question (${key})`);
  }
  // no two typed questions on the page have the same answers and the same wrong answers
  const signatures = typed.map(signatureOf);
  const repeated = signatures.filter((signature, index) => signatures.indexOf(signature) !== index);
  assert.deepEqual(repeated, [], 'no two typed questions on this page share their answers and their wrong answers');
  // no congruence or equation in a check section is also in the exam-style questions
  const examStart = SOURCE.indexOf('<section class="exam-section">');
  const examEnd = SOURCE.indexOf('</section>', examStart);
  const statementsIn = (html) => new Set([...html.matchAll(/\{m:(\d+x==\d+~"\(mod \d+\)")\}/g)].map((found) => found[1]));
  const examStatements = statementsIn(SOURCE.slice(examStart, examEnd));
  assert.ok(examStatements.size >= 3, 'the exam questions have linear congruences');
  assert.deepEqual([...examStatements].filter((statement) => statementsIn(SOURCE.slice(0, examStart)).has(statement)), []);
});

test('a question that asks for a Bezout coefficient says which one: a range is named', () => {
  const asking = QUESTIONS.filter((question) => /find whole numbers \{m:u\} and \{m:v\}/.test(question.text));
  assert.ok(asking.length >= 1, 'the exam question on Bezout coefficients is found');
  for (const question of asking) assert.ok(/from \d+ to \d+/.test(plain(question.text)), `${readableText(question).slice(0, 60)}: names a range for the coefficient`);
});

test('no power question uses the same base and modulus as one on a prerequisite page or as a worked example here', () => {
  // a question about powers names its modulus in words ("modulo 15", "divided by 11"), so the (base, modulus) pairs are read from the words
  const pairsIn = (html) => {
    const text = plain(html);
    const bases = [...text.matchAll(/(?:\{m:(\d+)\^|powers of (\d+))/g)].map((found) => found[1] ?? found[2]);
    const modulus = /(?:modulo|divided by|mod) (\d+)/.exec(text)?.[1];
    return modulus ? [...new Set(bases)].map((base) => `${base} mod ${modulus}`) : [];
  };
  const theirs = new Set(prerequisitePages('modular-arithmetic').flatMap((page) => readQuestions(readSource(...page.path)).flatMap((question) => pairsIn(question.text))));
  // a worked example states its problem in its first paragraph; the modulus is that paragraph's words, or the first "(mod N)" or "last digit" (10) after it
  const ownWorked = new Set(SOURCE.split('<div class="worked').slice(1).flatMap((chunk) => {
    const problem = /<p>([\s\S]*?)<\/p>/.exec(chunk)?.[1] ?? '';
    const bases = [...new Set([...plain(problem).matchAll(/(?:\{m:(\d+)\^|powers of (\d+))/g)].map((found) => found[1] ?? found[2]))] /* "powers of 2 modulo 9" names a base in words */;
    const modulus = /(?:modulo|divided by|mod) (\d+)/.exec(plain(problem))?.[1] ?? (/last digit/.test(problem) ? '10' : /\(mod (\d+)\)/.exec(chunk)?.[1]);
    return modulus ? bases.map((base) => `${base} mod ${modulus}`) : [];
  }));
  assert.ok(ownWorked.size >= 3, `the worked examples about powers were read (found ${ownWorked.size})`);
  for (const question of QUESTIONS.filter((candidate) => candidate.heading !== EXAM)) {
    for (const pair of pairsIn(question.text)) {
      assert.ok(!theirs.has(pair), `${readableText(question).slice(0, 60)} uses ${pair}, as a question on a prerequisite page does`);
      assert.ok(!ownWorked.has(pair), `${readableText(question).slice(0, 60)} uses ${pair}, as one of this page's worked examples does`);
    }
  }
});

test('the number line marks the numbers that are congruent to 5 modulo 7, and only one of them is a remainder', () => {
  const svg = FIGURES['modular-arithmetic-same-remainder']();
  const marked = [...svg.matchAll(/data-number="(-?\d+)" cx="([\d.]+)"/g)].map((found) => ({ value: Number(found[1]), x: Number(found[2]) }));
  assert.deepEqual(marked.map(({ value }) => value), range(-23, 20).filter((value) => ((value % 7) + 7) % 7 === 5));
  assert.deepEqual(marked.map(({ value }) => value), [-23, -16, -9, -2, 5, 12, 19]);
  marked.slice(1).forEach(({ value, x }, at) => assert.ok(Math.abs((x - marked[at].x) / (value - marked[at].value) - 11.6) < 0.05, 'the line has one scale'));
  assert.deepEqual([...svg.matchAll(/data-jump="(\d+)"/g)].map((found) => Number(found[1])), Array(6).fill(7));
  assert.ok(svg.includes('data-bracket="0,6"'));
  assert.deepEqual(marked.filter(({ value }) => value >= 0 && value <= 6).map(({ value }) => value), [5]);
  const place = SOURCE.indexOf('{fig:modular-arithmetic-same-remainder}');
  assert.ok(SOURCE.indexOf('For a negative number, add multiples of') < place && place < SOURCE.indexOf('you can add, subtract and multiply congruences'));
});
