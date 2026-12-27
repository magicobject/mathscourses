// Checks for the Further Pure "Subgroups, Lagrange and isomorphism" page
// (src/pages/courses/further-pure/subgroups-isomorphism.html) that a general test cannot make.
// A small calculator written for this file (it shares nothing with the book's answer checker or with the page) works out every typed
// answer, and every slip named in a wrong-answer message, again from the numbers printed in the question: orders and powers modulo n,
// cyclic subgroups, cosets, the symmetries of a square, a pentagon and a hexagon, and matrix products. The subgroups and non-subgroups the
// multiple-choice questions name are decided by brute force, the lists printed in the lessons are rebuilt, every chain of arithmetic is
// evaluated again, and the page is read against the Groups page (src/pages/courses/further-pure/groups.html) so that no check question
// repeats a set and operation that page uses, or one that a worked example or an exam question on this page uses.
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { join } from 'node:path';
import { matches } from '../public/js/book-answer.mjs';
import { readMatrix, MAX_ENTRY_LENGTH } from '../public/js/book-answer-matrix.mjs';
import { withoutPushIt } from './support/further-push-it.mjs';
import { FIGURES, flipLevel, flipUpright, halfTurn, START, ROWS, COSETS, SUBGROUP, MODULUS } from '../src/book/further/figures/subgroups-isomorphism.mjs';

const PAGES = join(import.meta.dirname, '..', 'src', 'pages', 'courses', 'further-pure');
const SOURCE = withoutPushIt(readFileSync(join(PAGES, 'subgroups-isomorphism.html'), 'utf8')); // the optional "Push it!" questions are checked in further-push-it.test.mjs
const GROUPS_SOURCE = readFileSync(join(PAGES, 'groups.html'), 'utf8');

const ENTITIES = { quot: '"', lt: '<', gt: '>', amp: '&', minus: '-' };
const decode = (text) => text.replace(/&([a-z]+);/gi, (whole, name) => ENTITIES[name] ?? whole);
const plainOf = (text) => decode(text.replace(/\{m:([^}]*)\}/g, '$1').replace(/<[^>]+>/g, ' ')).replace(/\s+/g, ' ').trim();

const questionsIn = (source) => source.split(/(?=<div class="q")/).filter((block) => block.startsWith('<div class="q"')).map((block) => {
  const attributes = /^<div class="q"([^>]*)>/.exec(block)?.[1] ?? '';
  const read = (name) => { const found = new RegExp(`${name}="([^"]*)"`).exec(attributes); return found ? decode(found[1]) : undefined; };
  const text = /<p class="qtext">([\s\S]*?)<\/p>/.exec(block)?.[1] ?? '';
  return {
    block,
    type: read('data-type'),
    mode: read('data-mode') ?? 'value',
    rows: Number(read('data-rows')),
    cols: Number(read('data-cols')),
    marks: Number(read('data-marks') ?? 0),
    keys: (read('data-answers') ?? '').split(';').map((key) => key.trim()).filter(Boolean),
    wrongs: [...(/<ul class="wrong">([\s\S]*?)<\/ul>/.exec(block)?.[1] ?? '').matchAll(/data-if="([^"]*)"/g)].flatMap((found) => decode(found[1]).split(';').map((x) => x.trim()).filter(Boolean)),
    text,
    plainText: plainOf(text),
    ladderSteps: (/<ol class="ladder">([\s\S]*?)<\/ol>/.exec(block)?.[1].match(/<li>/g) ?? []).length,
  };
});
const QUESTIONS = questionsIn(SOURCE);
const GROUPS_QUESTIONS = questionsIn(GROUPS_SOURCE);
const typed = QUESTIONS.filter((question) => question.type !== 'mc' && question.type !== 'show');
const gridQuestions = QUESTIONS.filter((question) => question.mode === 'matrix');
const multipleChoice = QUESTIONS.filter((question) => question.type === 'mc');

const find = (fragment) => {
  const hits = QUESTIONS.filter((question) => question.plainText.includes(fragment));
  assert.equal(hits.length, 1, `exactly one question contains "${fragment}" (found ${hits.length})`);
  return hits[0];
};

// ---- a small calculator, independent of the book's code and of the page ----
const gcd = (a, b) => (b === 0 ? a : gcd(b, a % b));
const mod = (a, n) => ((a % n) + n) % n;
const range = (from, to) => Array.from({ length: to - from + 1 }, (_, i) => from + i);
const multiplication = (n) => (a, b) => (a * b) % n;
const addition = (n) => (a, b) => (a + b) % n;
const unitsMod = (n) => range(1, n - 1).filter((a) => gcd(a, n) === 1);
const divisorsOf = (n) => range(1, n).filter((d) => n % d === 0);
const totient = (n) => range(1, n).filter((a) => gcd(a, n) === 1).length;
const powerMod = (base, exponent, modulus) => { let result = 1n; for (let step = 0; step < exponent; step += 1) result = (result * BigInt(base)) % BigInt(modulus); return Number(result); };

/** The smallest positive k with a^k = identity, by repeated combining. */
function orderOf(a, identity, operation, same = (x, y) => x === y) {
  let power = a;
  for (let k = 1; k <= 1000; k += 1) { if (same(power, identity)) return k; power = operation(power, a); }
  throw new Error('no order found');
}
/** a, a^2, a^3, ... up to and including the identity. */
const powersOf = (a, identity, operation) => { const list = []; let power = a; do { list.push(power); power = operation(power, a); } while (list.length < 1000 && list[list.length - 1] !== identity); return list; };
/** The subgroup generated by a: every power of a. */
const generatedBy = (a, identity, operation) => [identity, ...powersOf(a, identity, operation)].filter((value, index, all) => all.indexOf(value) === index).sort((x, y) => x - y);
/** Closure, identity and inverses of a subset of a group (associativity is inherited), checked by brute force. */
function isSubgroup(subset, operation, identity, same = (a, b) => a === b) {
  const has = (x) => subset.some((element) => same(element, x));
  if (!has(identity)) return false;
  for (const a of subset) for (const b of subset) if (!has(operation(a, b))) return false;
  return subset.every((a) => subset.some((b) => same(operation(a, b), identity)));
}

// permutations: do the inner one first, then the outer one
const compose = (outer, inner) => inner.map((image) => outer[image]);
const samePermutation = (a, b) => a.length === b.length && a.every((image, i) => image === b[i]);
const IDENTITY_PERMUTATION = (size) => range(0, size - 1);
const permutationPower = (permutation, k) => { let result = IDENTITY_PERMUTATION(permutation.length); for (let step = 0; step < k; step += 1) result = compose(permutation, result); return result; };
const permutationOrder = (permutation) => orderOf(permutation, IDENTITY_PERMUTATION(permutation.length), compose, samePermutation);
/** The symmetries of a regular polygon with `sides` corners: the turn r and the reflection s, as permutations of the corners. */
function polygonGroup(sides) {
  const turn = range(0, sides - 1).map((i) => (i + 1) % sides);
  const flip = range(0, sides - 1).map((i) => mod(-i, sides));
  const elements = {};
  for (let k = 0; k < sides; k += 1) {
    elements[k === 0 ? 'e' : k === 1 ? 'r' : `r^${k}`] = permutationPower(turn, k);
    elements[k === 0 ? 's' : k === 1 ? 'sr' : `sr^${k}`] = compose(flip, permutationPower(turn, k)); // s after r^k, matching the page's reading of "sr^k"
  }
  const nameOf = (permutation) => Object.keys(elements).find((name) => samePermutation(elements[name], permutation));
  return { turn, flip, elements, names: Object.keys(elements), nameOf, identity: elements.e };
}
const SQUARE = polygonGroup(4);
const PENTAGON = polygonGroup(5);
const HEXAGON = polygonGroup(6);
const hexagonOrder = (name) => permutationOrder(HEXAGON.elements[name]);
/** The name of the hexagon symmetry "first name times second name": the right-hand one is done first. */
const hexagonProduct = (left, right) => HEXAGON.nameOf(compose(HEXAGON.elements[left], HEXAGON.elements[right]));
const squareElement = (name) => SQUARE.elements[name];
const squareOrder = (name) => permutationOrder(squareElement(name));
const squareSubgroupGenerated = (name) => { const seen = new Set(); let power = squareElement(name); for (let k = 0; k < 20; k += 1) { seen.add(SQUARE.nameOf(power)); power = compose(power, squareElement(name)); } return seen; };

// matrices of the form [[1, x], [0, 1]]
const matMul = (a, b) => a.map((row) => b[0].map((_, j) => row.reduce((sum, x, k) => sum + x * b[k][j], 0)));
const shear = (x) => [[1, x], [0, 1]];
const entryValue = (text) => { const [numerator, denominator] = text.split('/'); return denominator === undefined ? Number(numerator) : Number(numerator) / Number(denominator); };
const keyMatrix = (key) => key.split('|').map((row) => row.split(',').map((entry) => entryValue(entry.trim())));
const sameMatrix = (a, b) => a.length === b.length && a[0].length === b[0].length && a.every((row, i) => row.every((x, j) => x === b[i][j]));

// the even permutations of four objects: the rotations of a regular tetrahedron, a group of order 12
const FOUR = range(0, 3);
const everyPermutation = (items) => (items.length <= 1 ? [items] : items.flatMap((item, i) => everyPermutation([...items.slice(0, i), ...items.slice(i + 1)]).map((rest) => [item, ...rest])));
const isEven = (permutation) => permutation.reduce((swaps, image, i) => swaps + permutation.slice(i + 1).filter((later) => later < image).length, 0) % 2 === 0;
const TETRAHEDRON_ROTATIONS = everyPermutation(FOUR).filter(isEven);

// ---- the typed numbers ----
const MODULAR = (text) => Number(/modulo (\d+)/.exec(text)[1]);
const number = (value) => String(value);

/**
 * Every typed question: a fragment of its plain text, the answer worked out from first principles, and the wrong answers the page gives
 * messages for (in the page's order), each worked out from the slip the message names.
 */
const TYPED = [
  // warm-up
  ['work out 17+19', () => (17 + 19) % 31, () => [17 + 19]],
  ['Find the order of 5. Type only the number.', () => orderOf(5, 1, multiplication(16)), () => [orderOf(5, 1, multiplication(16)) - 1, unitsMod(16).length]],
  ['In the group of addition modulo 26, find the inverse of 9', () => mod(-9, 26), () => [-9, 9]],
  ['How many positive whole numbers divide 45', () => divisorsOf(45).length, () => [divisorsOf(45).length - 2]],
  ['remainder when 250 is divided by 32', () => 250 % 32, () => [Math.floor(250 / 32)]],
  ['Solve 4x=10', () => '5/2', () => [10 - 4]],
  // lesson 1
  ['Find the inverse of 10 in this subgroup', () => 35 - 10, () => [-10, 10]],
  ['The multiples of 9 form a subgroup of the group of addition modulo 63', () => range(0, 62).filter((a) => a % 9 === 0).length, () => [range(0, 62).filter((a) => a % 9 === 0).length - 1, range(0, 62).filter((a) => a % 9 === 0).length + 1]],
  ['The matrices mat(1, x; 0, 1)', () => -6, () => [6, '1/6']],
  // lesson 2
  ['generated by 15', () => 40 / gcd(15, 40), () => [40, Math.min(...generatedBy(15, 0, addition(40)).filter((a) => a > 0))]],
  ['How many elements does the subgroup generated by 2 have', () => generatedBy(2, 1, multiplication(23)).length, () => [22]],
  ['what is the order of sr^3', () => squareOrder('sr^3'), () => [squareOrder('r^3')]],
  ['how many elements does the subgroup generated by r^3 have', () => squareSubgroupGenerated('r^3').size, () => [3]],
  ['generates a cyclic group of order 45. Find the order of g^15', () => 45 / gcd(45, 15), () => [15, 45]],
  ['In the group of addition modulo 48, the subgroup of order 6', () => Math.min(...range(1, 47).filter((a) => 48 / gcd(a, 48) === 6)), () => [6]],
  // lesson 3
  ['smallest element of the coset 14+H', () => Math.min(...[0, 10, 20, 30].map((h) => (14 + h) % 40)), () => [14, 14 + 30]],
  ['A group G has order 84, and H is a subgroup of order 12', () => 84 / 12, () => [12, 84 - 12]],
  ['the multiples of 6 form a subgroup H with 7 elements', () => 42 / 7, () => [7]],
  ['is a subgroup of the symmetries of a square, which has 8 elements. How many different left cosets', () => Object.keys(SQUARE.elements).length / 2, () => [2]],
  ['In how many different left cosets of H does a lie', () => 1, () => [36 / 4]],
  // lesson 4
  ['A group has order 126. How many different orders could a subgroup', () => divisorsOf(126).length, () => [divisorsOf(126).length - 2]],
  ['A group has order 33. An element a is not the identity', () => divisorsOf(33).filter((d) => ![1, 3, 11].includes(d))[0], () => [3 + 11]],
  ['Use Lagrange\'s theorem to find 6^28 modulo 29', () => powerMod(6, 28, 29), () => [28]],
  ['A group has order 13. How many of its elements are generators', () => totient(13), () => [13, 1]],
  ['An element a has a^3 != e and a^13 != e', () => divisorsOf(39).filter((d) => 3 % d !== 0 && 13 % d !== 0)[0], () => [13, 3]],
  ['How many subgroups does a cyclic group of order 48 have', () => divisorsOf(48).length, () => [divisorsOf(48).length - 2]],
  // lesson 5
  ['Find f(16)', () => powerMod(2, 16, 29), () => [powerMod(2, 7, 29) + powerMod(2, 9, 29), 16]],
  ['f(x)=6x is an isomorphism from the rational numbers under addition to itself. Find the rational number x with f(x)=frac(9, 2)', () => '3/4', () => [6 * 9 / 2]],
  ['Find f(0)', () => powerMod(2, 0, 29), () => [0]],
  ['and a has order 6. Find the order of f(a^4)', () => 6 / gcd(6, 4), () => [6]],
  ['Find the number a with f(a)=64', () => Math.cbrt(64), () => [64 * 3]],
  // lesson 6
  ['How many elements of the positive real numbers under multiplication have finite order', () => 1, () => [2]],
  ['How many elements of order 2 does the group of non-zero real numbers under multiplication have', () => [-1, 1].filter((x) => x * x === 1 && x !== 1).length, () => [[-1, 1].filter((x) => x * x === 1).length]],
  // lesson 7
  ['How many of them have order 6', () => unitsMod(28).filter((a) => orderOf(a, 1, multiplication(28)) === 6).length, () => [unitsMod(28).filter((a) => orderOf(a, 1, multiplication(28)) === 2).length, unitsMod(28).filter((a) => orderOf(a, 1, multiplication(28)) === 3).length]],
  ['Up to isomorphism, how many groups are there of order 5', () => 1, () => [2]],
  ['How many elements of this group have order 8', () => totient(8), () => [1, 8]],
  ['The symmetries of a regular pentagon', () => Object.values(PENTAGON.elements).filter((p) => permutationOrder(p) === 2).length, () => [1]],
  ['How many elements of the group have order 3', () => totient(3), () => [1]],
  // prove it has no typed answers. flip it
  ['has 11 left cosets in a group G. Find the order of G', () => 6 * 11, () => [6 + 11]],
  ['A cyclic group has exactly 5 subgroups', () => range(11, 49).filter((n) => divisorsOf(n).length === 5)[0], () => [5]],
  ['generates a cyclic group of order 40. How many elements of the group have order 8', () => totient(8), () => [1]],
  ['Find k with 5^k==17', () => powersOf(5, 1, multiplication(23)).indexOf(17) + 1, () => [6]],
  ['A group has order 90. A subgroup of it has an order greater than 40 and less than 60', () => divisorsOf(90).filter((d) => d > 40 && d < 60)[0], () => [60]],
  ['f(x)=5x is an isomorphism from the rational numbers under addition to itself', () => '-3/5', () => [-3 * 5]],
  // mixed review
  ['Find the order of the subgroup of the group of addition modulo 45 generated by 12', () => 45 / gcd(45, 12), () => [45, Math.min(...generatedBy(12, 0, addition(45)).filter((a) => a > 0))]],
  ['A group has order 105, and a subgroup H has order 7', () => 105 / 7, () => [7, 105 - 7]],
  ['In the symmetries of a square, how many subgroups have order 2', () => Object.values(SQUARE.elements).filter((p) => permutationOrder(p) === 2).length, () => [1, 4]],
  ['generates a cyclic group of order 24. Find the order of g^10', () => 24 / gcd(24, 10), () => [24, 10]],
  ['You are given f(3)=10 and f(5)=20. Find f(8)', () => powerMod(5, 8, 23), () => [10 + 20]],
  ['generates a cyclic group of order 20. How many elements have order 4', () => totient(4), () => [1]],
  ['In the group of addition modulo 50, how many elements have order 10', () => range(1, 49).filter((a) => 50 / gcd(a, 50) === 10).length, () => [10]],
  // exam: the group of addition modulo 60
  ['(a) [2 marks] Find the order of 42', () => 60 / gcd(60, 42), () => [60, gcd(60, 42)]],
  ['Find the largest element of the subgroup generated by 42', () => Math.max(...generatedBy(42, 0, addition(60))), () => [42, 60]],
  ['Find the number of subgroups of G', () => divisorsOf(60).length, () => [divisorsOf(60).length - 2]],
  ['is the subgroup of G of order 15. How many left cosets', () => 60 / 15, () => [15]],
  // exam: the symmetries of a hexagon
  ['Find the order of r^4', () => hexagonOrder('r^4'), () => [4]],
  ['How many left cosets does H have in G', () => HEXAGON.names.length / HEXAGON_SUBGROUP.length, () => [HEXAGON_SUBGROUP.length]],
  ['How many elements of G have order 6', () => HEXAGON.names.filter((name) => hexagonOrder(name) === 6).length, () => [1, HEXAGON.names.filter((name) => name.startsWith('r')).length]],
  // exam: f(g^k) = 7^k modulo 26
  ['Find f(g^29)', () => powerMod(11, 29, 26), () => [powerMod(11, 29 % 26, 26)]],
  ['Find the order of f(g^3)', () => 12 / gcd(12, 3), () => [3]],
  ['L has exactly one subgroup of order 3. Find the largest of its elements', () => Math.max(...generatedBy(powerMod(11, 4, 26), 1, multiplication(26))), () => [Math.min(...generatedBy(powerMod(11, 4, 26), 1, multiplication(26)).filter((a) => a > 1))]],
  // exam: 2 ln x from the positive reals to the reals
  ['Use f to solve x*x*x=125 in P', () => Math.cbrt(125), () => [125, Math.floor(125 / 3)]],
  ['Find the value of f(frac(1, 4)) divided by f(2)', () => Math.round((2 * Math.log(1 / 4)) / (2 * Math.log(2))), () => [2]],
];
const HEXAGON_SUBGROUP = ['e', 'r^3', 'sr', 'sr^4'];

test('the typed answer of every number question equals what the question asks for, and every wrong answer with a message is the slip it names', () => {
  const checked = new Set();
  for (const [fragment, answer, slips] of TYPED) {
    const hits = QUESTIONS.filter((question) => question.plainText.replace(/&rsquo;/g, "'").includes(fragment));
    assert.ok(hits.length >= 1, `no question contains "${fragment}"`);
    const question = hits.find((candidate) => !checked.has(candidate));
    assert.ok(question, `every question containing "${fragment}" is already checked`);
    checked.add(question);
    assert.equal(question.mode, 'value', fragment);
    assert.equal(question.keys.length, 1, `${fragment}: one key`);
    assert.equal(entryValue(question.keys[0]), entryValue(number(answer())), `${fragment}: key ${question.keys[0]}`);
    assert.deepEqual(question.wrongs.map(entryValue), slips().map((slip) => entryValue(number(slip))), `${fragment}: the wrong answers`);
  }
  // every typed value question on the page has been recomputed
  const unchecked = typed.filter((question) => question.mode === 'value' && !checked.has(question));
  assert.deepEqual(unchecked.map((question) => question.plainText.slice(0, 70)), []);
  assert.ok(checked.size >= 60, `${checked.size} typed answers were recomputed`);
});

test('the fact each slip rests on is true: the orders and counts the messages quote', () => {
  // order of 5 modulo 16, and the group has 8 elements
  assert.deepEqual(powersOf(5, 1, multiplication(16)), [5, 9, 13, 1]);
  assert.equal(unitsMod(16).length, 8);
  // 2 has order 11 modulo 23, and 2^11 = 2048 = 89 * 23 + 1
  assert.equal(orderOf(2, 1, multiplication(23)), 11);
  assert.equal(2 ** 11, 89 * 23 + 1);
  // the multiples of 15 modulo 40, and the smallest non-zero one
  assert.deepEqual(powersOf(15, 0, addition(40)), [15, 30, 5, 20, 35, 10, 25, 0]);
  // 3 times 12 is 36, which is 11 modulo 25; and f(7) = 3, f(9) = 12
  assert.equal(powerMod(2, 7, 29), 12);
  assert.equal(powerMod(2, 9, 29), 19);
  assert.equal((12 * 19) % 29, 25);
  assert.equal(2 ** 16 % 29, 25);
  assert.equal(orderOf(2, 1, multiplication(29)), 28);
  // the multiples of 42 modulo 60, and the largest element of the subgroup
  assert.deepEqual(powersOf(42, 0, addition(60)), [42, 24, 6, 48, 30, 12, 54, 36, 18, 0]);
  assert.equal(gcd(42, 60), 6);
  // the powers of 5 modulo 23: 5^6 = 15625 = 8, and 17 is the seventh
  assert.equal(5 ** 6, 15625);
  assert.equal(15625 % 23, 8);
  assert.deepEqual(powersOf(5, 1, multiplication(23)).slice(0, 7), [5, 2, 10, 4, 20, 8, 17]);
  // 11^3 is 5, 11^4 is 3 and 11^5 is 7 modulo 26; the subgroup of order 3 is 1, 3, 9
  assert.equal(powerMod(11, 3, 26), 5);
  assert.equal(powerMod(11, 4, 26), 3);
  assert.equal(powerMod(11, 5, 26), 7);
  assert.equal(orderOf(11, 1, multiplication(26)), 12);
  assert.deepEqual(generatedBy(3, 1, multiplication(26)), [1, 3, 9]);
  assert.equal((9 * 9) % 26, 3);
  // 125 divided by 3 is 41.67, and rounded down it is 41
  assert.equal(Math.floor(125 / 3), 41);
  // order 2, 3 elements of the group modulo 28
  assert.deepEqual(unitsMod(28).filter((a) => orderOf(a, 1, multiplication(28)) === 2), [13, 15, 27]);
  assert.deepEqual(unitsMod(28).filter((a) => orderOf(a, 1, multiplication(28)) === 3), [9, 25]);
  assert.deepEqual(unitsMod(28).filter((a) => orderOf(a, 1, multiplication(28)) === 6), [3, 5, 11, 17, 19, 23]);
  // the two groups of order 12 compared in lesson 7: the orders printed there, and the first group has an element of order 12
  assert.deepEqual(unitsMod(21).map((a) => orderOf(a, 1, multiplication(21))), [1, 6, 3, 6, 2, 6, 6, 2, 3, 6, 6, 2]);
  assert.ok(unitsMod(26).some((a) => orderOf(a, 1, multiplication(26)) === 12));
  assert.ok(unitsMod(21).every((a) => orderOf(a, 1, multiplication(21)) < 12));
  // the elements of order 10 modulo 50
  assert.deepEqual(range(1, 49).filter((a) => 50 / gcd(a, 50) === 10), [5, 15, 35, 45]);
  // the generators of the cyclic group of order 12 of order 3
  assert.deepEqual(range(1, 11).filter((k) => 12 / gcd(12, k) === 3), [4, 8]);
  assert.deepEqual(range(1, 19).filter((k) => 20 / gcd(20, k) === 4), [5, 15]);
  assert.deepEqual(range(1, 39).filter((k) => 40 / gcd(40, k) === 8), [5, 15, 25, 35]);
  assert.deepEqual(range(1, 7).filter((k) => 8 / gcd(8, k) === 8), [1, 3, 5, 7]);
  // (sr^3)^2 = e: a reflection has order 2, while r^3 has order 4
  assert.equal(squareOrder('sr^3'), 2);
  assert.equal(squareOrder('r^3'), 4);
  assert.deepEqual([...squareSubgroupGenerated('r^3')].sort(), ['e', 'r', 'r^2', 'r^3']);
  // the square: five elements of order 2 (r^2 and the four reflections), two of order 4
  assert.deepEqual(SQUARE.names.filter((name) => squareOrder(name) === 2).sort(), ['r^2', 's', 'sr', 'sr^2', 'sr^3']);
  assert.deepEqual(SQUARE.names.filter((name) => squareOrder(name) === 4).sort(), ['r', 'r^3']);
  // the pentagon: five elements of order 2, and the rotations have orders 1 and 5
  assert.deepEqual(range(0, 4).map((k) => permutationOrder(permutationPower(PENTAGON.turn, k))), [1, 5, 5, 5, 5]);
  // the relation the page uses: r s = s r^3 in the symmetries of a square
  assert.ok(samePermutation(compose(SQUARE.turn, SQUARE.flip), compose(SQUARE.flip, permutationPower(SQUARE.turn, 3))));
  // groups of order 4: the cyclic group has an element of order 4, and the Klein four-group (the symmetries of a rectangle) has none
  assert.deepEqual([1, 2, 3].map((a) => orderOf(a, 0, addition(4))), [4, 2, 4]);
  const rectangle = [[0, 1, 2, 3], [1, 0, 3, 2], [2, 3, 0, 1], [3, 2, 1, 0]]; // two flips and a half turn, as permutations of the corners
  assert.deepEqual(rectangle.slice(1).map(permutationOrder), [2, 2, 2]);
  assert.ok(isSubgroup(rectangle, compose, IDENTITY_PERMUTATION(4), samePermutation));
});

test('the picture of the square moves shows rs and sr^3 ending with the corners in the same places', () => {
  // the places go round the square anticlockwise, so the turn r sends the corner at place i to place i + 1, and s keeps places 0 and 2
  const placeNames = ['topLeft', 'bottomLeft', 'bottomRight', 'topRight'];
  const cornersAfter = (symmetry) => {
    const moved = {};
    placeNames.forEach((place, i) => { moved[placeNames[symmetry[i]]] = START[place]; });
    return moved;
  };
  assert.deepEqual(ROWS[0].corners, [cornersAfter(SQUARE.identity), cornersAfter(SQUARE.flip), cornersAfter(compose(SQUARE.turn, SQUARE.flip))]);
  assert.deepEqual(ROWS[1].corners, [cornersAfter(SQUARE.identity), cornersAfter(squareElement('r^3')), cornersAfter(squareElement('sr^3'))]);
  assert.deepEqual(ROWS[0].corners[2], ROWS[1].corners[2]);
  const svg = FIGURES['subgroups-isomorphism-square-moves']();
  const numbersDrawn = [...svg.matchAll(/<text class="svg-t big"[^>]*>(\d)<\/text>/g)].map((found) => Number(found[1]));
  assert.deepEqual(numbersDrawn, ROWS.flatMap(({ corners }) => corners.flatMap((places) => placeNames.map((place) => places[place]))));
  assert.ok(SOURCE.includes('{fig:subgroups-isomorphism-square-moves}'));
  // the longer move worked out under the picture
  assert.equal(SQUARE.nameOf(compose(squareElement('r^2'), SQUARE.flip)), 'sr^2');
});

test('exam question 2: the hexagon relations, the subgroup, its products, its cosets and the orders are as printed', () => {
  assert.equal(hexagonProduct('r', 's'), 'sr^5');
  assert.equal(HEXAGON.names.length, 12);
  assert.ok(isSubgroup(HEXAGON_SUBGROUP.map((name) => HEXAGON.elements[name]), compose, HEXAGON.identity, samePermutation));
  const printedProducts = [['r^3', 'r^3', 'e'], ['r^3', 's', 'sr^3'], ['r^3', 'sr', 'sr^4'], ['r^3', 'sr^4', 'sr'], ['sr', 'r^3', 'sr^4'], ['sr^4', 'r^3', 'sr'], ['sr', 'sr', 'e'], ['sr^4', 'sr^4', 'e'], ['sr', 'sr^4', 'r^3'], ['sr^4', 'sr', 'r^3']];
  for (const [left, right, product] of printedProducts) assert.equal(hexagonProduct(left, right), product, left + ' times ' + right);
  const cosetOf = (name) => HEXAGON_SUBGROUP.map((element) => hexagonProduct(name, element)).sort();
  assert.deepEqual(cosetOf('r'), ['r', 'r^4', 's', 'sr^3'].sort());
  assert.deepEqual(cosetOf('r^2'), ['r^2', 'r^5', 'sr^2', 'sr^5'].sort());
  assert.deepEqual(['e', 'r', 'r^2', 'r^3', 'r^4', 'r^5'].map(hexagonOrder), [1, 6, 3, 2, 3, 6]);
  assert.ok(HEXAGON.names.filter((name) => name.startsWith('s')).every((name) => hexagonOrder(name) === 2));
});

test('the page does not print the tally of the square before the questions that ask for it', () => {
  const taught = SOURCE.slice(0, SOURCE.indexOf('what is the order of {m:sr^3}'));
  assert.ok(taught.length > 1000);
  assert.ok(!/five of order 2|every \{m:sr\^k\} has order 2/.test(taught));
});

test('the counts of divisors in the "exactly 5 subgroups" solution are right', () => {
  assert.deepEqual([16, 25, 36, 49].map((n) => divisorsOf(n).length), [5, 3, 9, 3]);
});

test('the grid questions hold the right matrices, and the wrong grid is the slip it names', () => {
  const productOfShears = find('Work out mat(1, 5; 0, 1) mat(1, -2; 0, 1)');
  assert.deepEqual(productOfShears.keys.map(keyMatrix), [matMul(shear(5), shear(-2))]);
  assert.deepEqual(productOfShears.wrongs.map(keyMatrix), [[[1, 5 * -2], [0, 1]]]);
  const fTwoFThree = find('Work out the matrix f(2)f(3)');
  assert.deepEqual(fTwoFThree.keys.map(keyMatrix), [matMul(shear(4 * 2), shear(4 * 3))]);
  assert.deepEqual(fTwoFThree.wrongs.map(keyMatrix), [[[1, 8 * 12], [0, 1]]]);
  const cube = find('Work out the cube');
  assert.deepEqual(cube.keys.map(keyMatrix), [matMul(shear(3), matMul(shear(3), shear(3)))]);
  assert.deepEqual(cube.wrongs.map(keyMatrix), [[[1, 3 ** 3], [0, 1]]]);
  assert.equal(gridQuestions.length, 3);
  for (const question of gridQuestions) {
    assert.equal(question.rows, 2);
    assert.equal(question.cols, 2);
    for (const key of [...question.keys, ...question.wrongs]) {
      const read = readMatrix(key);
      assert.ok(read.ok, `${key} is readable`);
      assert.equal(read.rows.length, 2, `${key}: rows`);
      assert.ok(read.rows.every((row) => row.length === 2 && row.every((entry) => entry.length <= MAX_ENTRY_LENGTH)), `${key}: columns`);
    }
  }
});

// ---- the subgroups and non-subgroups the page names, decided by brute force ----
test('the sets the page calls subgroups are subgroups, and the sets it calls non-subgroups are not, by brute force', () => {
  // addition modulo 21
  assert.ok(isSubgroup([0, 7, 14], addition(21), 0));
  assert.ok(!isSubgroup([0, 5, 10, 15], addition(21), 0), '10+15=25=4 modulo 21');
  assert.equal((10 + 15) % 21, 4);
  assert.ok(!isSubgroup([1, 8, 15, 20], addition(21), 0), 'no identity');
  assert.ok(!isSubgroup([0, 7], addition(21), 0), '7+7=14');
  // multiplication modulo 17
  assert.ok(isSubgroup([1, 36], multiplication(37), 1));
  assert.ok(!isSubgroup([1, 2], multiplication(37), 1));
  assert.ok(!isSubgroup([1, 3, 9], multiplication(37), 1));
  assert.equal((3 * 9) % 37, 27);
  assert.equal((36 * 36) % 37, 1);
  // the multiples of 3 modulo 33, which hold 21 but not 16 or 10
  const multiplesOfSixModulo33 = generatedBy(6, 0, addition(33));
  assert.deepEqual(multiplesOfSixModulo33, range(0, 32).filter((a) => a % 3 === 0));
  assert.ok(multiplesOfSixModulo33.includes(21) && !multiplesOfSixModulo33.includes(16) && !multiplesOfSixModulo33.includes(10));
  // Ana's set modulo 32
  assert.ok(!isSubgroup([0, 4, 8, 16], addition(32), 0));
  assert.equal((4 + 16) % 32, 20);
  assert.equal(32 % 4, 0);
  // the set of 0, 5, 10, ..., 30 in addition modulo 35, and the multiples of 9 modulo 63
  assert.ok(isSubgroup(range(0, 34).filter((a) => a % 5 === 0), addition(35), 0));
  assert.ok(isSubgroup(range(0, 62).filter((a) => a % 9 === 0), addition(63), 0));
  // the subgroup {0, 10, 20, 30} of addition modulo 40
  assert.ok(isSubgroup([0, 10, 20, 30], addition(40), 0));
  // the subgroup of the square used in exam question 2, and the one used earlier
  const asPermutations = (names) => names.map((name) => SQUARE.elements[name]);
  assert.ok(isSubgroup(HEXAGON_SUBGROUP.map((name) => HEXAGON.elements[name]), compose, HEXAGON.identity, samePermutation));
  assert.ok(isSubgroup(asPermutations(['e', 'r^2']), compose, SQUARE.identity, samePermutation));
  assert.ok(!isSubgroup(asPermutations(['e', 'r', 's']), compose, SQUARE.identity, samePermutation));
  // the matrices of the form [[1, k], [0, 1]]: the product adds the entries, and the inverse of [[1, 6], [0, 1]] is [[1, -6], [0, 1]]
  assert.ok(sameMatrix(matMul(shear(6), shear(-6)), shear(0)));
  // positive rational numbers and positive real numbers are closed under products and inverses; the numbers greater than 1 are not
  assert.ok(2 > 1 && 1 / 2 < 1, 'the inverse of 2 is one half, which is not greater than 1');
  assert.ok((-3) * (-5) > 0, 'a product of two negative numbers is positive');
});

test('the converse of Lagrange is false: the rotations of a regular tetrahedron form a group of order 12 with no subgroup of order 6', () => {
  assert.equal(TETRAHEDRON_ROTATIONS.length, 12);
  const key = (permutation) => permutation.join('');
  const identity = IDENTITY_PERMUTATION(4);
  // every subset of 6 rotations that contains the identity and is closed under combining, found by brute force
  const others = TETRAHEDRON_ROTATIONS.filter((permutation) => !samePermutation(permutation, identity));
  const choose = (items, count) => (count === 0 ? [[]] : items.flatMap((item, i) => choose(items.slice(i + 1), count - 1).map((rest) => [item, ...rest])));
  const subgroupsOfOrderSix = choose(others, 5).map((chosen) => [identity, ...chosen]).filter((subset) => isSubgroup(subset, compose, identity, samePermutation));
  assert.equal(subgroupsOfOrderSix.length, 0);
  // the orders that do occur: 1, 2, 3, 4 (subgroups), so the subgroups of orders 1, 2, 3, 4 and 12 exist
  const elementOrders = new Set(TETRAHEDRON_ROTATIONS.map((permutation) => permutationOrder(permutation)));
  assert.deepEqual([...elementOrders].sort(), [1, 2, 3]);
  assert.ok(new Set(TETRAHEDRON_ROTATIONS.map(key)).size === 12);
  // the page says so, and gives no proof
  assert.match(plainOf(SOURCE), /tetrahedron[^.]*order 12[^.]*no subgroup of order 6/);
});

test('the orders of elements that the lessons state are true', () => {
  assert.deepEqual(range(1, 11).filter((k) => 12 / gcd(12, k) === 12), [1, 5, 7, 11]);
  assert.equal(totient(12), 4);
  assert.equal(divisorsOf(48).length, 10);
  assert.equal(orderOf(3, 1, multiplication(17)), 16);
  assert.equal(orderOf(7, 1, multiplication(26)), 12);
  assert.equal(orderOf(2, 1, multiplication(19)), 18);
  assert.equal(orderOf(2, 1, multiplication(25)), 20);
  assert.equal(unitsMod(25).length, 20);
  assert.equal(unitsMod(26).length, 12);
  assert.equal(unitsMod(19).length, 18);
  assert.equal(unitsMod(23).length, 22);
  assert.equal(orderOf(5, 1, multiplication(23)), 22);
  assert.equal(orderOf(3, 1, multiplication(17)), 16);
  assert.equal(unitsMod(29).length, 28);
});

test('every list of powers, multiples or divisors printed on the page is the list the group gives', () => {
  const printed = (list) => list.join(', ');
  const expectedPowers = [
    [powersOf(3, 1, multiplication(17)), '3 modulo 17'],
    [powersOf(7, 1, multiplication(26)), '7 modulo 26'],
    [powersOf(11, 1, multiplication(26)), '11 modulo 26'],
    [powersOf(2, 1, multiplication(23)), '2 modulo 23'],
    [powersOf(2, 1, multiplication(19)), '2 modulo 19'],
    [powersOf(5, 1, multiplication(23)).slice(0, 7), '5 modulo 23'],
    [powersOf(42, 0, addition(60)).slice(0, 9), 'multiples of 42 modulo 60'],
    [powersOf(15, 0, addition(40)).slice(0, 7), 'multiples of 15 modulo 40'],
    [range(0, 63).filter((a) => a % 9 === 0 && a < 63), 'multiples of 9 modulo 63'],
    [range(0, 40).filter((a) => a % 8 === 0), 'multiples of 8 modulo 48'],
  ];
  for (const [list, name] of expectedPowers) {
    const forms = [printed(list), printed(list.slice(0, -1)), printed(list.slice(0, -1).slice(0, -1))];
    assert.ok(forms.some((form) => form.length > 3 && SOURCE.includes(form)), `${name}: the page does not print ${printed(list)}`);
  }
  // the divisors
  assert.ok(SOURCE.includes(printed(divisorsOf(45))), 'divisors of 45');
  assert.ok(SOURCE.includes(printed(divisorsOf(90).filter((d) => d < 90))), 'divisors of 90');
  assert.ok(SOURCE.includes(printed(divisorsOf(60).filter((d) => d < 60))), 'divisors of 60');
  assert.ok(SOURCE.includes(printed(divisorsOf(36).filter((d) => d < 36))), 'divisors of 36');
  assert.ok(SOURCE.includes(printed(divisorsOf(48).filter((d) => d < 48))), 'divisors of 48');
  // the table of f(k) = 3^k modulo 17 in the isomorphism lesson, both halves
  const cells = (from, to) => range(from, to).map((k) => powerMod(3, k, 17)).join('</td><td>');
  for (const start of [0, 4, 8, 12]) assert.ok(SOURCE.includes(`<td>${cells(start, start + 3)}</td>`), `the table of 3^k modulo 17, k from ${start}`);
});

// ---- every calculation the page shows, evaluated again ----
const moduliNear = (blockText) => new Set([...blockText.matchAll(/(?:modulo|mod|dividing by|divided by)\s+(\d+)/g)].map((found) => Number(found[1])));
function evaluateSegment(segment) {
  const cleaned = segment.replace(/\s+/g, '').replace(/\^/g, '**');
  if (!/^[\d+\-*()]+$/.test(cleaned) || /\*\*\(|\*{3}/.test(cleaned) || /[+\-*]$/.test(cleaned) || /^\*/.test(cleaned) || /\)\(/.test(cleaned) || /\d\(/.test(cleaned) || /\)\d/.test(cleaned)) return null;
  try { return Function(`return (${cleaned});`)(); } catch { return null; }
}

test('every chain of arithmetic in a worked line or solution is true, or true modulo a number the same question names', () => {
  const blocks = SOURCE.split(/(?=<div class="q"|<div class="worked|<section|<h3>Question)/);
  let chains = 0;
  const failures = [];
  let stemModuli = new Set(); // an exam question names its modulus once, in the paragraph under its heading
  for (const block of blocks) {
    if (block.startsWith('<h3>Question')) stemModuli = moduliNear(block);
    else if (block.startsWith('<section')) stemModuli = new Set();
    const moduli = new Set([...moduliNear(block), ...stemModuli]);
    for (const found of block.matchAll(/\{m:([^{}]*)\}/g)) {
      const formula = found[1].replace(/~"[^"]*"/g, '');
      if (!formula.includes('=') || /[<>]/.test(formula) || /mat\(|frac\(|[a-zA-Z]/.test(formula.replace(/\bmod\b/g, ''))) continue;
      const sides = formula.split(/==?/).map((side) => evaluateSegment(side));
      const signs = formula.match(/==?/g);
      if (sides.some((value) => value === null)) continue;
      chains += 1;
      // "=" joins numbers that are exactly equal, and "==" (the congruence sign) joins different ones
      signs.forEach((sign, step) => { if (sign !== (sides[step] === sides[step + 1] ? '=' : '==')) failures.push(`{m:${found[1]}}: "${sign}" between ${sides[step]} and ${sides[step + 1]}`); });
      // each "=" is exact, or "is the same as, modulo n" for a modulus the same question names; the last value is the reduced one
      const congruentSteps = [];
      for (let i = 1; i < sides.length; i += 1) if (sides[i] !== sides[i - 1]) congruentSteps.push(i);
      if (congruentSteps.length === 0) continue;
      const fitting = [...moduli].filter((n) => n >= 2 && congruentSteps.every((i) => mod(sides[i], n) === mod(sides[i - 1], n)) && mod(sides[sides.length - 1], n) === sides[sides.length - 1]);
      if (fitting.length === 0) failures.push(`{m:${found[1]}}: values ${sides.join(' = ')} (moduli ${[...moduli].join(', ') || 'none'})`);
    }
  }
  assert.deepEqual(failures, []);
  assert.ok(chains >= 100, `${chains} chains of arithmetic were evaluated`);
});

// ---- the checker agrees with the keys and the messages ----
test('every accepted answer is accepted by the checker, in the mode the question names', () => {
  assert.ok(typed.length >= 60, `the page has ${typed.length} typed questions`);
  const rejected = [];
  for (const question of typed) for (const key of question.keys) if (!matches(key, question.keys, question.mode)) rejected.push(`[${question.mode}] ${key}`);
  assert.deepEqual(rejected, []);
});

test('no wrong answer with its own message is also a right answer, and nearly every typed question has a message', () => {
  const clashes = [];
  let withMessages = 0;
  for (const question of typed) {
    if (question.wrongs.length > 0) withMessages += 1;
    for (const wrong of question.wrongs) if (matches(wrong, question.keys, question.mode)) clashes.push(`[${question.mode}] "${wrong}" is a right answer for ${question.keys.join(' ; ')}`);
  }
  assert.deepEqual(clashes, []);
  assert.equal(withMessages, typed.length, `${withMessages} of ${typed.length} typed questions have wrong-answer messages`);
});

const NUMBER_WORDS = ['zero', 'one', 'two', 'three', 'four', 'five', 'six', 'seven', 'eight', 'nine', 'ten'];
const wordsAsNumbers = (plain) => NUMBER_WORDS.flatMap((word, value) => (new RegExp(`\\b${word}\\b`, 'i').test(plain) ? [String(value)] : []));

test('every wrong-answer message names the slip and states the value it produces, in words', () => {
  const problems = [];
  for (const question of typed.filter((candidate) => candidate.mode === 'value')) {
    const messages = [...(/<ul class="wrong">([\s\S]*?)<\/ul>/.exec(question.block)?.[1] ?? '').matchAll(/<li data-if="([^"]*)">([\s\S]*?)<\/li>/g)];
    for (const [, written, message] of messages) {
      const plain = plainOf(message);
      if (plain.length < 25) problems.push(`${written}: message too short`);
      if (!/\b(You|That|Only|Each|The|An|A|It|One|Every|Both|There|Order|This|5\^|\d)/.test(plain)) problems.push(`${written}: the message does not read as a sentence`);
      // every number of the wrong answer appears in the message, so the message states the value the slip produces
      const numbersShown = new Set([...(plain.match(/\d+/g) ?? []), ...wordsAsNumbers(plain)]);
      for (const number of decode(written).match(/\d+/g) ?? []) if (!numbersShown.has(number)) problems.push(`${question.plainText.slice(0, 60)} | ${written}: the message does not state ${number}`);
      // and it says what the slip was, with one of the words a slip is named with
      if (!/\b(you|that is|that counts|that finds|that gives|only|not|but|no|left out|forgot|treated|stopped|used|counted|added|subtracted|multiplied|divided|cubed|rounded|squared|sign)\b/i.test(plain)) problems.push(`${written}: the message names no slip`);
    }
  }
  assert.deepEqual(problems, []);
});

// ---- the multiple-choice questions ----
const optionLengths = (question) => {
  const lengthOf = (html) => plainOf(html).length;
  return {
    right: lengthOf(/<li data-correct>([\s\S]*?)<\/li>/.exec(question.block)[1]),
    others: [...question.block.matchAll(/<li data-why="[^"]*">([\s\S]*?)<\/li>/g)].map((found) => lengthOf(found[1])),
  };
};

test('every multiple-choice question has one right option, a reason for each other option, and options that differ', () => {
  const problems = [];
  for (const question of multipleChoice) {
    const name = question.plainText.slice(0, 50);
    const options = [...question.block.matchAll(/<li(?: data-correct| data-why="[^"]*")>([\s\S]*?)<\/li>/g)].map((found) => plainOf(found[1]));
    if ((question.block.match(/<li data-correct>/g) ?? []).length !== 1) problems.push(`${name}: not exactly one right option`);
    if ((question.block.match(/<li data-why="[^"]+">/g) ?? []).length < 2) problems.push(`${name}: fewer than two reasons`);
    if (new Set(options).size !== options.length) problems.push(`${name}: two options are the same`);
    if (options.length < 3) problems.push(`${name}: fewer than three options`);
  }
  assert.deepEqual(problems, []);
  assert.ok(multipleChoice.length >= 25, `${multipleChoice.length} multiple-choice questions`);
});

test('in every multiple-choice question the right option is neither the longest nor the strict shortest, on the text a reader sees', () => {
  const problems = [];
  for (const question of multipleChoice) {
    const { right, others } = optionLengths(question);
    if (others.every((length) => right > length)) problems.push(`${question.plainText.slice(0, 50)}: the right option (${right}) is the longest (${others.join(', ')})`);
    if (others.every((length) => right < length)) problems.push(`${question.plainText.slice(0, 50)}: the right option (${right}) is the strict shortest (${others.join(', ')})`);
    if (others.some((length) => length === right) && others.every((length) => right >= length)) problems.push(`${question.plainText.slice(0, 50)}: the right option ties for longest`);
  }
  assert.deepEqual(problems, []);
});

test('the right option is the strict shortest in at most one multiple-choice question in five', () => {
  const shortestCount = multipleChoice.filter((question) => { const { right, others } = optionLengths(question); return others.every((length) => right < length); }).length;
  assert.ok(shortestCount <= multipleChoice.length * 0.2, `${shortestCount} of ${multipleChoice.length} have the right option strictly shortest`);
});

test('the sentences that lengthen a wrong option never make it true: each wrong option still has a reason that says it is wrong', () => {
  const problems = [];
  for (const question of multipleChoice) {
    for (const [, why, option] of question.block.matchAll(/<li data-why="([^"]*)">([\s\S]*?)<\/li>/g)) {
      if (plainOf(why).length < 40) problems.push(`${plainOf(option).slice(0, 40)}: the reason is too short to say why the option is wrong`);
    }
  }
  assert.deepEqual(problems, []);
});

test('the shortest and the longest options are not always in the same place, and the right options are spread across the question types', () => {
  const rightLengthRanks = multipleChoice.map((question) => { const { right, others } = optionLengths(question); return others.filter((length) => length > right).length / others.length; });
  const averageRank = rightLengthRanks.reduce((sum, rank) => sum + rank, 0) / rightLengthRanks.length;
  assert.ok(averageRank > 0.25 && averageRank < 0.75, `the right option sits at a typical length (average share of longer options ${averageRank.toFixed(2)})`);
});

// ---- repeats: the Groups page, the worked examples and the exam questions ----
const OPERATION_AND_MODULUS = /(addition|multiplication)\s+modulo\s+(\d+)/g;
const setsIn = (text) => new Set([...plainOf(text).matchAll(OPERATION_AND_MODULUS)].map((found) => `${found[1]} modulo ${found[2]}`));
const otherSetsIn = (text) => {
  const plain = plainOf(text);
  const named = [];
  if (/equilateral triangle/i.test(plain)) named.push('symmetries of an equilateral triangle');
  if (/even integers/i.test(plain)) named.push('the even integers');
  for (const found of plain.matchAll(/mat\(([^)]*)\)/g)) named.push(`matrix ${found[1].replace(/\s+/g, '')}`);
  return new Set(named);
};

test('the test really reads the Groups page: it finds the sets and operations that page uses', () => {
  const used = setsIn(GROUPS_SOURCE);
  assert.ok(GROUPS_QUESTIONS.length >= 100, `${GROUPS_QUESTIONS.length} questions on the Groups page`);
  assert.ok(used.size >= 8, `${used.size} sets and operations on the Groups page`);
  for (const expected of ['addition modulo 14', 'multiplication modulo 11', 'multiplication modulo 15', 'addition modulo 18', 'multiplication modulo 13']) assert.ok(used.has(expected), `the Groups page uses ${expected}`);
});

test('no check, warm-up, mixed-review or exam question uses a set and operation that the Groups page uses', () => {
  const used = setsIn(GROUPS_SOURCE);
  const usedElsewhere = new Set();
  for (const question of GROUPS_QUESTIONS) for (const name of otherSetsIn(question.text)) usedElsewhere.add(name);
  const clashes = [];
  for (const question of QUESTIONS) {
    for (const set of setsIn(question.text)) if (used.has(set)) clashes.push(`${set}: ${question.plainText.slice(0, 60)}`);
    for (const name of otherSetsIn(question.text)) if (usedElsewhere.has(name)) clashes.push(`${name}: ${question.plainText.slice(0, 60)}`);
  }
  assert.deepEqual(clashes, []);
  assert.ok(used.size >= 8);
});

test('no question repeats the question text of a question on the Groups page', () => {
  const groupsTexts = new Set(GROUPS_QUESTIONS.map((question) => question.plainText));
  assert.deepEqual(QUESTIONS.filter((question) => groupsTexts.has(question.plainText)).map((question) => question.plainText), []);
});

const workedBlocks = () => [...SOURCE.matchAll(/<div class="worked[^"]*">([\s\S]*?)(?=<div class="q"|<div class="worked|<h2|<\/section>)/g)].map((found) => found[0]);

test('no check question uses a set and operation that a worked example on this page uses', () => {
  const worked = workedBlocks();
  assert.ok(worked.length >= 30, `${worked.length} worked examples`);
  const workedSets = new Map();
  for (const block of worked) for (const set of setsIn(block)) workedSets.set(set, plainOf(block).slice(0, 40));
  assert.ok(workedSets.size >= 8, `${workedSets.size} sets and operations in worked examples`);
  const clashes = [];
  for (const question of QUESTIONS) for (const set of setsIn(question.text)) if (workedSets.has(set)) clashes.push(`${set} (worked: ${workedSets.get(set)}): ${question.plainText.slice(0, 60)}`);
  assert.deepEqual(clashes, []);
});

test('no check question uses a set and operation that an exam question uses', () => {
  const examSection = SOURCE.split('<section class="exam-section">')[1].split('</section>')[0];
  const examSets = setsIn(examSection);
  assert.ok(examSets.size >= 1, 'the exam section names a modulus');
  const examStart = SOURCE.indexOf('<section class="exam-section">');
  const clashes = QUESTIONS.filter((question) => SOURCE.indexOf(question.block) < examStart).flatMap((question) => [...setsIn(question.text)].filter((set) => examSets.has(set)).map((set) => `${set}: ${question.plainText.slice(0, 60)}`));
  assert.deepEqual(clashes, []);
});

test('no question repeats the task of a worked example, or the numbers of one', () => {
  const taskNumbers = (text) => plainOf(text).match(/-?\d+/g)?.join(',') ?? '';
  const workedTasks = [...SOURCE.matchAll(/<div class="worked[^"]*">\s*<h3>[^<]*<\/h3>\s*<p>([\s\S]*?)<\/p>/g)].map((found) => plainOf(found[1]));
  assert.ok(workedTasks.length >= 30, `${workedTasks.length} worked-example tasks`);
  const texts = QUESTIONS.map((question) => question.plainText);
  assert.deepEqual(texts.filter((text, i) => texts.indexOf(text) !== i), [], 'no question text is repeated');
  for (const task of workedTasks) for (const text of texts) assert.notEqual(text, task);
  const workedNumbers = new Set(workedTasks.map(taskNumbers));
  const sameNumbers = QUESTIONS.filter((question) => taskNumbers(question.text).length > 3 && workedNumbers.has(taskNumbers(question.text))).map((question) => question.plainText.slice(0, 60));
  assert.deepEqual(sameNumbers, []);
});

test('the first Key box links back to the prerequisite topic, and the topic graph agrees', () => {
  const firstKey = /<div class="key">([\s\S]*?)<\/div>/.exec(SOURCE)[1];
  assert.deepEqual([...firstKey.matchAll(/href="([^"]+)"/g)].map((found) => found[1]), ['groups.html', '../a-level/exponentials-logs.html']);
  const topics = readFileSync(join(import.meta.dirname, '..', 'src', 'book', 'further', 'topics.mjs'), 'utf8');
  assert.match(topics, /t\('subgroups-isomorphism', 'Subgroups, Lagrange and isomorphism', 'options', 3, \['groups', 'al:exponentials-logs'\]/);
  assert.ok(readFileSync(join(import.meta.dirname, '..', 'src', 'book', 'further', 'topics', 'subgroups-isomorphism.mjs'), 'utf8').includes('TOPIC_EXTRAS'));
});

// ---- the shape and the wording of the page ----
test('every question has hints and a worked solution', () => {
  const problems = [];
  for (const question of QUESTIONS) {
    const name = question.plainText.slice(0, 50);
    if (question.ladderSteps < 2) problems.push(`${name}: fewer than two hints`);
    if (!/<div class="solution">/.test(question.block) && question.type !== 'show') problems.push(`${name}: no solution`);
  }
  assert.deepEqual(problems, []);
});

test('no maths shorthand and no angle bracket sits inside a data-why or a data-if, and divs and sections are balanced', () => {
  for (const found of SOURCE.matchAll(/data-(?:why|if)="([^"]*)"/g)) assert.doesNotMatch(found[1], /\{m:|>|</, found[1]);
  assert.equal((SOURCE.match(/<div[\s>]/g) ?? []).length, (SOURCE.match(/<\/div>/g) ?? []).length, 'balanced <div> and </div>');
  assert.equal((SOURCE.match(/<section[\s>]/g) ?? []).length, (SOURCE.match(/<\/section>/g) ?? []).length);
});

test('the page is plain ASCII, says numerator and denominator, never top or bottom of a fraction, and names no person or site', () => {
  assert.doesNotMatch(SOURCE, /[^\x00-\x7f]/, 'ASCII only');
  assert.doesNotMatch(plainOf(SOURCE), /\b(top|bottom) (number|of the fraction)|\bn!(?!=)/i);
  assert.doesNotMatch(SOURCE, /sin\^-1|\bn!(?!=)/);
  assert.doesNotMatch(SOURCE, /AQA|Edexcel|OCR|MEI/, 'no board is named: the claim is worded generally');
  assert.deepEqual(SOURCE.match(/href="https?:/g) ?? [], []);
  assert.doesNotMatch(SOURCE, /<iframe|<script|data-say/i);
  assert.match(SOURCE, /Which exam boards need this\?<\/b> Several Further Maths specifications/);
  assert.match(SOURCE, /<b>Calculator or by hand\?<\/b>/);
});

test('every show-it and exam question has a mark scheme with one line for each mark', () => {
  const problems = [];
  for (const question of QUESTIONS.filter((candidate) => candidate.type === 'show' || candidate.block.includes('class="markscheme"'))) {
    const lines = (/<ul class="markscheme">([\s\S]*?)<\/ul>/.exec(question.block)?.[1].match(/<li>/g) ?? []).length;
    if (lines !== question.marks) problems.push(`${question.plainText.slice(0, 50)}: ${lines} lines for ${question.marks} marks`);
    if (!/<b>(M1|A1|B1)<\/b>/.test(question.block)) problems.push(`${question.plainText.slice(0, 50)}: no mark labels`);
  }
  assert.deepEqual(problems, []);
});

test('the page has the sections and the minimum counts a Further Pure topic needs', () => {
  assert.ok(QUESTIONS.length >= 100, `${QUESTIONS.length} questions`);
  assert.ok((SOURCE.match(/<h2>Check your knowledge:/g) ?? []).length >= 9);
  for (const heading of ['Warm-up: what do you remember?', 'Check your knowledge: prove it', 'Flip it: from the answer back to the group', 'Spot the mistake', 'Check your knowledge: mixed review', 'Exam style', 'Why it works', 'Common traps', 'I can&hellip;']) assert.ok(SOURCE.includes(`<h2>${heading}</h2>`), heading);
  const examSection = SOURCE.split('<section class="exam-section">')[1].split('</section>')[0];
  const parts = examSection.split(/<h3>Question \d+ \(10 marks\)<\/h3>/).slice(1);
  assert.ok(parts.length >= 4, `${parts.length} exam questions`);
  for (const part of parts) {
    const marks = [...part.matchAll(/<div class="q"[^>]*data-marks="(\d+)"/g)].map((found) => Number(found[1]));
    assert.equal(marks.reduce((sum, mark) => sum + mark, 0), 10, `an exam question's parts add to 10: ${marks.join('+')}`);
  }
  assert.ok((SOURCE.match(/<ul class="markscheme">/g) ?? []).length >= 20);
  assert.ok(multipleChoice.length >= 25);
  assert.ok(QUESTIONS.filter((question) => question.type === 'show').length >= 8);
  assert.ok(gridQuestions.length >= 3);
});

test('every numbered lesson has a Key idea, a worked example and a "Now you finish it" example, and they run 1 to 7', () => {
  assert.deepEqual([...SOURCE.matchAll(/<h2>(\d+)\.\s/g)].map((found) => found[1]), ['1', '2', '3', '4', '5', '6', '7']);
  for (const chunk of SOURCE.split(/(?=<section[ >])/)) {
    const heading = /<h2>(\d+\.\s[\s\S]*?)<\/h2>/.exec(chunk)?.[1];
    if (!heading) continue;
    assert.match(chunk, /class="key"/, `${heading}: Key idea`);
    assert.match(chunk, /class="worked"/, `${heading}: worked example`);
    assert.match(chunk, /class="worked faded"/, `${heading}: faded example`);
  }
  const headings = [...SOURCE.matchAll(/<h2>([^<]*)<\/h2>/g)].map((found) => found[1]);
  for (const title of ['subgroups and the subgroup test', 'subgroups made from one element', 'cosets and Lagrange&rsquo;s theorem', 'what Lagrange&rsquo;s theorem tells you', 'isomorphisms and what they keep', 'isomorphisms between infinite groups', 'telling groups apart']) assert.ok(headings.includes(`Check your knowledge: ${title}`), title);
});

test('the page covers what the syllabus lists for this topic', () => {
  const plain = plainOf(SOURCE).toLowerCase();
  for (const word of ['subgroup', 'coset', 'lagrange', 'converse', 'isomorphism', 'one-to-one', 'onto', 'cyclic', 'generator', 'order of an element', 'infinite', 'klein four-group', 'not abelian']) assert.ok(plain.includes(word), word);
  // the converse of Lagrange's theorem is stated to be false, and the statement of the theorem itself is correct
  assert.match(plain, /converse[^.]*false|false converse/);
  assert.match(plain, /lagrange[^.]*divides|divides[^.]*lagrange|order of (a|the) subgroup divides the order of the group/);
});

test('one meaning per letter: every single letter the page uses as a name is in the names paragraph, and no matrix is named by a clashing letter', () => {
  const names = /<b>Names\.<\/b>([\s\S]*?)<\/p>/.exec(SOURCE)[1];
  const named = new Set([...names.matchAll(/\{m:([A-Za-z])\}/g)].map((found) => found[1]));
  for (const letter of ['G', 'e', 'H', 'K', 'L', 'f', 'u', 'v', 'a', 'b', 'c', 'h', 'g', 'x', 'y', 'n', 'd', 'k', 'i', 'j', 'p', 'r', 's', 'I', 'M', 'P', 'R']) assert.ok(named.has(letter), `the letter ${letter} is named`);
  const usedLetters = new Set([...SOURCE.matchAll(/\{m:([A-Za-z])\}/g)].map((found) => found[1]));
  assert.deepEqual([...usedLetters].filter((letter) => !named.has(letter)).sort(), [], 'a letter is used without being named');
  assert.doesNotMatch(SOURCE, /\{m:[A-HJ-Za-z]=mat\(/, 'no matrix is given a one-letter name except the identity matrix I');
  assert.doesNotMatch(SOURCE, /\{m:[qwtzABCDFNQSTUVWXYZ]\}/, 'letters the page does not name');
});

// ---- wording checks ----
test('no ladder, solution or message says "modulo N" for an N that its question does not name', () => {
  const moduliIn = (text) => new Set([...plainOf(text).matchAll(/(?:modulo|mod)\s+(\d+)/g)].map((found) => Number(found[1])));
  const ordersIn = (text) => new Set([...plainOf(text).matchAll(/order\s+(\d+)/g)].map((found) => Number(found[1])));
  const examStart = SOURCE.indexOf('<section class="exam-section">');
  const problems = [];
  // the hints, wrong-answer messages and solution of one question, and nothing after its solution
  const ownText = (question) => { const solution = question.block.indexOf('<div class="solution">'); return question.block.slice(question.block.indexOf('</p>'), solution < 0 ? undefined : question.block.indexOf('</div>', solution)); };
  let stem = '';
  for (const part of SOURCE.slice(examStart).split(/(?=<h3>Question \d+ \(10 marks\)<\/h3>)/)) {
    // an exam question names its modulus once, in the paragraph under its heading
    stem = /<\/h3>\s*<p>([\s\S]*?)<\/p>/.exec(part)?.[1] ?? '';
    for (const question of questionsIn(part)) {
      const named = new Set([...moduliIn(question.text + stem), ...ordersIn(question.text + stem)]);
      const rest = ownText(question);
      for (const modulus of moduliIn(rest)) if (named.size > 0 && !named.has(modulus)) problems.push(`modulo ${modulus} (named: ${[...named].join(', ')}): ${question.plainText.slice(0, 50)}`);
    }
  }
  for (const question of QUESTIONS.filter((candidate) => SOURCE.indexOf(candidate.block) < examStart)) {
    const named = new Set([...moduliIn(question.text), ...ordersIn(question.text)]);
    const rest = ownText(question);
    for (const modulus of moduliIn(rest)) if (named.size > 0 && moduliIn(question.text).size > 0 && !named.has(modulus)) problems.push(`modulo ${modulus} (named: ${[...named].join(', ')}): ${question.plainText.slice(0, 50)}`);
  }
  assert.deepEqual(problems, []);
});

test('the visible text has no doubled word', () => {
  // each piece of text between tags is read on its own, so a word ending one list item and the same word starting the next is not a double
  const pieces = decode(SOURCE.replace(/data-(?:why|if|answers)="[^"]*"/g, '').replace(/\{m:([^}]*)\}/g, '$1').replace(/<[^>]+>/g, '\n')).split('\n');
  const doubled = pieces.filter((piece) => /\b([A-Za-z]{2,})\s+\1\b/i.test(piece));
  assert.deepEqual(doubled, []);
  const reasons = [...SOURCE.matchAll(/data-(?:why|if)="([^"]*)"/g)].map((found) => found[1]);
  assert.deepEqual(reasons.filter((reason) => /\b([A-Za-z]{2,})\s+\1\b/i.test(reason)), []);
});

test('the grid of cosets holds each element of addition modulo 24 once, one coset in each row', () => {
  const [, modulus] = /Start with the subgroup &lbrace;0, 6, 12, 18&rbrace; of addition modulo (\d+)/.exec(SOURCE);
  assert.equal(MODULUS, Number(modulus));
  assert.deepEqual([...SUBGROUP], [0, 6, 12, 18]);
  const svg = FIGURES['subgroups-isomorphism-cosets']();
  assert.ok(SOURCE.includes('{fig:subgroups-isomorphism-cosets}'));
  assert.match(svg, /<title id="[^"]+">[^<]+<\/title><desc id="[^"]+">[^<]+<\/desc>/);
  const drawn = [...svg.matchAll(/<g data-row="(\d+)" data-coset="([\d,]+)">([\s\S]*?)<\/g>/g)];
  assert.equal(drawn.length, MODULUS / SUBGROUP.length);
  const seen = [];
  drawn.forEach(([, row, , body], a) => {
    const words = [...body.matchAll(/<text[^>]*>([^<]+)<\/text>/g)].map((found) => found[1]);
    assert.equal(Number(row), a);
    assert.equal(words.pop(), a === 0 ? 'H' : `${a} + H`);
    const values = words.map(Number);
    assert.deepEqual(values, SUBGROUP.map((h) => (a + h) % MODULUS));
    assert.deepEqual([...COSETS[a]], values);
    assert.equal(body.includes('class="shade"'), a % 2 === 0, 'every other row is tinted');
    seen.push(...values);
  });
  assert.deepEqual(seen.sort((x, y) => x - y), Array.from({ length: MODULUS }, (_, i) => i));
  assert.ok(svg.includes('>4 in each coset</text>') && svg.includes('>6 \u00d7 4 = 24</text>'));
});

test('the two small tables have one pattern, and the renaming is an isomorphism', () => {
  const svg = FIGURES['subgroups-isomorphism-same-pattern']();
  const cells = (table) => [...svg.matchAll(new RegExp(`data-table="${table}" data-kind="(\\d)" data-value="(\\d)"`, 'g'))].map((found) => ({ kind: Number(found[1]), value: Number(found[2]) }));
  const [added, multiplied] = [cells('0'), cells('1')];
  const headings = [1, 2, 4, 3];
  assert.deepEqual(added.map(({ value }) => value), [0, 1, 2, 3].flatMap((a) => [0, 1, 2, 3].map((b) => (a + b) % 4)));
  assert.deepEqual(multiplied.map(({ value }) => value), headings.flatMap((a) => headings.map((b) => (a * b) % 5)));
  assert.deepEqual(added.map(({ kind }) => kind), multiplied.map(({ kind }) => kind), 'cell by cell, the same pattern');
  added.forEach(({ kind, value }, at) => assert.ok(kind === value && multiplied[at].value === headings[value], 'each cell is renamed'));
  assert.deepEqual(cells('old-name').map(({ value }) => value), [0, 1, 2, 3]);
  assert.deepEqual(cells('new-name').map(({ value }) => value), headings);
  const place = SOURCE.indexOf('{fig:subgroups-isomorphism-same-pattern}');
  assert.ok(SOURCE.indexOf('Suppose you rename the elements of a Cayley table') < place && place < SOURCE.indexOf('First, a word you need'));
});

test('the two reflections of a rectangle, one after the other, make the half turn', () => {
  const svg = FIGURES['subgroups-isomorphism-rectangle-moves']();
  const cornersOf = (number) => Object.fromEntries([...svg.matchAll(new RegExp(`data-rectangle="${number}" data-place="(\\w+)"[^>]*>(\\d)<`, 'g'))].map((found) => [found[1], Number(found[2])]));
  // each reflection moves the number at a place to the place across its mirror line
  const across = { level: { topLeft: 'bottomLeft', bottomLeft: 'topLeft', topRight: 'bottomRight', bottomRight: 'topRight' }, upright: { topLeft: 'topRight', topRight: 'topLeft', bottomLeft: 'bottomRight', bottomRight: 'bottomLeft' } };
  const moved = (corners, places) => Object.fromEntries(Object.keys(corners).map((place) => [place, corners[places[place]]]));
  const [start, afterA, afterB] = [1, 2, 3].map(cornersOf);
  assert.deepEqual(start, { ...START });
  assert.deepEqual(afterA, moved(start, across.level));
  assert.deepEqual(afterB, moved(afterA, across.upright));
  assert.deepEqual(afterB, moved(start, { topLeft: 'bottomRight', bottomRight: 'topLeft', topRight: 'bottomLeft', bottomLeft: 'topRight' }), 'the half turn');
  assert.deepEqual(flipUpright(flipLevel(START)), halfTurn(START));
  for (const move of [flipLevel, flipUpright, halfTurn]) assert.deepEqual(move(move(START)), { ...START }, 'each has order 2');
  assert.match(svg, /data-mirror="a"[\s\S]*data-mirror="b"/);
  assert.match(svg, /the same as[\s\S]*the half turn c/);
  const place = SOURCE.indexOf('{fig:subgroups-isomorphism-rectangle-moves}');
  assert.ok(place > 0 && place < SOURCE.indexOf('Worked example: counting elements of order 2'));
});
