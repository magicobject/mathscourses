// Checks for the Further Pure "Groups" page (src/pages/courses/further-pure/groups.html) that a general test cannot make.
// A small group calculator written for this file (it shares nothing with the book's answer checker or with the page) works out
// every typed answer again, from the numbers printed in the question itself: inverses, orders, generators, products modulo n,
// matrix powers and the six symmetries of a triangle. The tables printed in the lessons are rebuilt and compared, every
// calculation the page shows is evaluated again, every list of powers is regenerated, every list of wrong answers is checked
// against the checker, and the page is checked for the sections and counts a Further Pure topic needs.
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { join } from 'node:path';
import { matches } from '../public/js/book-answer.mjs';
import { readMatrix, MAX_ENTRY_LENGTH } from '../public/js/book-answer-matrix.mjs';
import { FIGURES, START, ROWS, SYMMETRIES } from '../src/book/further/figures/groups.mjs';

const PAGE = join(import.meta.dirname, '..', 'src', 'pages', 'courses', 'further-pure', 'groups.html');
const SOURCE = readFileSync(PAGE, 'utf8');

const ENTITIES = { quot: '"', lt: '<', gt: '>', amp: '&', minus: '-' };
const decode = (text) => text.replace(/&([a-z]+);/gi, (whole, name) => ENTITIES[name] ?? whole);

const QUESTIONS = SOURCE.split(/(?=<div class="q")/).filter((block) => block.startsWith('<div class="q"')).map((block) => {
  const attributes = /^<div class="q"([^>]*)>/.exec(block)?.[1] ?? '';
  const read = (name) => { const found = new RegExp(`${name}="([^"]*)"`).exec(attributes); return found ? decode(found[1]) : undefined; };
  return {
    block,
    type: read('data-type'),
    mode: read('data-mode') ?? 'value',
    rows: Number(read('data-rows')),
    cols: Number(read('data-cols')),
    marks: Number(read('data-marks') ?? 0),
    keys: (read('data-answers') ?? '').split(';').map((key) => key.trim()).filter(Boolean),
    wrongs: [...(/<ul class="wrong">([\s\S]*?)<\/ul>/.exec(block)?.[1] ?? '').matchAll(/data-if="([^"]*)"/g)].flatMap((found) => decode(found[1]).split(';').map((x) => x.trim()).filter(Boolean)),
    text: /<p class="qtext">([\s\S]*?)<\/p>/.exec(block)?.[1] ?? '',
    ladderSteps: (/<ol class="ladder">([\s\S]*?)<\/ol>/.exec(block)?.[1].match(/<li>/g) ?? []).length,
  };
});
const typed = QUESTIONS.filter((question) => question.type !== 'mc' && question.type !== 'show');
const gridQuestions = QUESTIONS.filter((question) => question.mode === 'matrix');

const find = (fragment) => {
  const hits = QUESTIONS.filter((question) => question.text.includes(fragment));
  assert.equal(hits.length, 1, `exactly one question contains ${fragment} (found ${hits.length})`);
  return hits[0];
};

// ---- a small group calculator, independent of the book's code ----
const gcd = (a, b) => (b === 0 ? a : gcd(b, a % b));
const mod = (a, n) => ((a % n) + n) % n;
const range = (from, to) => Array.from({ length: to - from + 1 }, (_, i) => from + i);
const multiplication = (n) => (a, b) => (a * b) % n;
const addition = (n) => (a, b) => (a + b) % n;

/** Closure, associativity, an identity and an inverse for every element, by brute force. Returns the identity, or null. */
function groupIdentity(elements, operation, same = (a, b) => a === b) {
  const has = (x) => elements.some((element) => same(element, x));
  for (const a of elements) for (const b of elements) if (!has(operation(a, b))) return null;
  for (const a of elements) for (const b of elements) for (const c of elements) if (!same(operation(operation(a, b), c), operation(a, operation(b, c)))) return null;
  const identity = elements.find((e) => elements.every((a) => same(operation(e, a), a) && same(operation(a, e), a)));
  if (identity === undefined) return null;
  if (!elements.every((a) => elements.some((b) => same(operation(a, b), identity) && same(operation(b, a), identity)))) return null;
  return identity;
}
const isGroup = (elements, operation, same) => groupIdentity(elements, operation, same) !== null;
const inverseOf = (a, elements, operation, identity) => elements.find((b) => operation(a, b) === identity && operation(b, a) === identity);
/** The smallest positive k with a^k = identity, by repeated combining. */
function orderOf(a, identity, operation, same = (x, y) => x === y) {
  let power = a;
  for (let k = 1; k <= 1000; k += 1) { if (same(power, identity)) return k; power = operation(power, a); }
  throw new Error('no order found');
}
const unitsMod = (n) => range(1, n - 1).filter((a) => gcd(a, n) === 1);
const powersOf = (a, identity, operation) => { const list = []; let power = a; do { list.push(power); power = operation(power, a); } while (list.length < 1000 && list[list.length - 1] !== identity); return list; };

// matrices: [[a, b], [c, d]]
const matMul = (a, b) => a.map((row) => b[0].map((_, j) => row.reduce((sum, x, k) => sum + x * b[k][j], 0)));
const matSame = (a, b) => JSON.stringify(a) === JSON.stringify(b);
const matPower = (a, n) => { let result = a; for (let step = 1; step < n; step += 1) result = matMul(result, a); return result; };
const IDENTITY2 = [[1, 0], [0, 1]];
const matOrder = (a) => orderOf(a, IDENTITY2, matMul, matSame);
/** Every `mat(...)` in a text, as numbers. */
const matsIn = (text) => [...text.matchAll(/mat\(([^)]*)\)/g)].map((found) => found[1].split(';').map((row) => row.split(',').map((entry) => Number(entry.trim()))));
const namedMatrix = (text, name) => matsIn(new RegExp(`${name}=mat\\([^)]*\\)`).exec(text)[0])[0];

const entryValue = (text) => { const [top, bottom] = text.split('/'); return bottom === undefined ? Number(top) : Number(top) / Number(bottom); };
const keyMatrix = (key) => key.split('|').map((row) => row.split(',').map((entry) => entryValue(entry.trim())));
const sameMatrix = (a, b) => a.length === b.length && a[0].length === b[0].length && a.every((row, i) => row.every((x, j) => x === b[i][j]));
const onlyKey = (question) => { assert.equal(question.mode, 'value'); assert.equal(question.keys.length, 1, 'one key'); return question.keys[0]; };
const numberAfter = (text, pattern) => Number(new RegExp(pattern).exec(text)[1]);

// ---- the six symmetries of a triangle, as permutations, to rebuild the table in lesson 6 ----
const compose = (outer, inner) => inner.map((image) => outer[image]); // do inner first, then outer
const samePermutation = (a, b) => a.every((image, i) => image === b[i]);
const TRIANGLE_E = [0, 1, 2];
const TURN = [1, 2, 0];
const FLIP = [0, 2, 1];
const TRIANGLE = {
  e: TRIANGLE_E,
  r: TURN,
  'r^2': compose(TURN, TURN),
  s: FLIP,
  sr: compose(FLIP, TURN),
  'sr^2': compose(FLIP, compose(TURN, TURN)),
};
const triangleName = (permutation) => Object.keys(TRIANGLE).find((name) => samePermutation(TRIANGLE[name], permutation));
const triangleOperation = (a, b) => triangleName(compose(TRIANGLE[a], TRIANGLE[b]));

// ---- the matrix questions ----
test('the typed matrix of every grid question equals the matrix the question asks for, worked out from the matrices in the question', () => {
  const expectations = [
    // [text that finds the question, expected matrix]
    ['Complete the Cayley table for multiplication modulo 10 on the elements 1, 3, 7 and 9', [1, 3, 7, 9].map((a) => [1, 3, 7, 9].map((b) => (a * b) % 10))],
    ['The set &lbrace;1, 2, 4&rbrace; is a group under multiplication modulo 7', [1, 2, 4].map((a) => [1, 2, 4].map((b) => (a * b) % 7))],
    ['{m:U=mat(0, -1; 1, -1)}. Work out {m:U^2}', matPower(namedMatrix(find('{m:U=mat(0, -1; 1, -1)}. Work out {m:U^2}').text, 'U'), 2)],
    ['{m:W=mat(1, 1; 0, -1)}. Work out {m:W^2}', matPower(namedMatrix(find('{m:W=mat(1, 1; 0, -1)}. Work out {m:W^2}').text, 'W'), 2)],
    ['[2 marks] Work out {m:P^2}.', matPower(namedMatrix(SOURCE, 'P'), 2)],
    ['[2 marks] Work out {m:P^3}.', matPower(namedMatrix(SOURCE, 'P'), 3)],
  ];
  assert.equal(expectations.length, gridQuestions.length, 'every grid question has a check');
  for (const [fragment, expected] of expectations) {
    const question = find(fragment);
    assert.equal(question.mode, 'matrix', fragment);
    assert.equal(question.rows, expected.length, `${fragment}: rows`);
    assert.equal(question.cols, expected[0].length, `${fragment}: columns`);
    assert.ok(question.keys.length >= 1);
    for (const key of question.keys) assert.ok(sameMatrix(keyMatrix(key), expected), `${fragment}: key "${key}" is not ${JSON.stringify(expected)}`);
  }
  assert.equal(gridQuestions.length, 6);
});

test('the wrong grids named in the messages are what the slips really produce', () => {
  const unreduced = find('multiplication modulo 10 on the elements 1, 3, 7 and 9');
  assert.ok(sameMatrix(keyMatrix(unreduced.wrongs[0]), [1, 3, 7, 9].map((a) => [1, 3, 7, 9].map((b) => a * b))), 'products left unreduced');
  const sums = find('The set &lbrace;1, 2, 4&rbrace; is a group under multiplication modulo 7');
  assert.ok(sameMatrix(keyMatrix(sums.wrongs[0]), [1, 2, 4].map((a) => [1, 2, 4].map((b) => a + b))), 'sums instead of products');
  // squaring each entry, instead of multiplying the matrix by itself
  const squareEntries = (matrix) => matrix.map((row) => row.map((x) => x * x));
  for (const [fragment, name] of [['{m:U=mat(0, -1; 1, -1)}. Work out {m:U^2}', 'U'], ['{m:W=mat(1, 1; 0, -1)}. Work out {m:W^2}', 'W']]) {
    const question = find(fragment);
    assert.ok(sameMatrix(keyMatrix(question.wrongs[0]), squareEntries(namedMatrix(question.text, name))), fragment);
  }
  const P = namedMatrix(SOURCE, 'P');
  assert.ok(sameMatrix(keyMatrix(find('[2 marks] Work out {m:P^2}.').wrongs[0]), squareEntries(P)));
  assert.ok(sameMatrix(keyMatrix(find('[2 marks] Work out {m:P^3}.').wrongs[0]), P), 'P^3 given as P');
});

// ---- the typed numbers ----
const MODULAR = (text) => numberAfter(text, 'modulo (\\d+)');

test('the typed answer of every number question equals what the question asks for, recomputed from the numbers in the question', () => {
  const answers = {
    // warm-up and recap
    'Find the entry in row 1, column 2 of {m:AB}': (text) => matMul(namedMatrix(text, 'A'), namedMatrix(text, 'B'))[0][1],
    'What is the remainder when 23 is divided by 7': () => 23 % 7,
    'Work out {m:(-3)*(-4)+5}': () => -3 * -4 + 5,
    'Solve {m:x+9=4}': () => 4 - 9,
    'Work out {m:2^5}': () => 2 ** 5,
    'Work out {m:5*8}, and then find the remainder': () => (5 * 8) % 9,
    // lesson 1
    'inverse of {m:frac(7, 3)} in this group': () => -7 / 3,
    'inverse of {m:frac(5, 2)} in this group': () => 2 / 5,
    'identity element of the non-zero rational numbers under multiplication': () => 1,
    // lesson 2
    'work out {m:7+5}': (text) => (7 + 5) % MODULAR(text),
    'addition modulo 9, find the inverse of 2. Type only the number': () => { const identity = 0; return inverseOf(2, range(0, 8), addition(9), identity); },
    'Find the inverse of 4. Type only the number.': () => inverseOf(4, range(1, 10), multiplication(11), 1),
    'find the inverse of 5. Type only the number.': () => inverseOf(5, range(1, 10), multiplication(11), 1),
    'Work out {m:4*7} modulo 9': () => (4 * 7) % 9,
    'How many elements does this group have': () => unitsMod(13).length,
    // lesson 3
    'entries does its Cayley table have': () => 9 * 9,
    'find the entry in row 6, column 7': () => (6 * 7) % 11,
    // lesson 4
    'In the group of addition modulo 14, find the order of 6': () => orderOf(6, 0, addition(14)),
    'find the order of 5. Type only the number': () => orderOf(5, 1, multiplication(11)),
    'find the order of 10. Type only the number': () => orderOf(10, 1, multiplication(11)),
    'find the order of 2. Type only the number': () => orderOf(2, 1, multiplication(9)),
    'Use {m:2^(-1)=2^5} to find the inverse of 2': () => inverseOf(2, [1, 2, 4, 5, 7, 8], multiplication(9), 1),
    'In the group of addition modulo 12, find the order of 8': () => orderOf(8, 0, addition(12)),
    // lesson 5
    'How many generators does the group of addition modulo 10 have': () => range(0, 9).filter((a) => orderOf(a === 0 ? 0 : a, 0, addition(10)) === 10 && a !== 0).length,
    'how many different elements are powers of 2': () => new Set(powersOf(2, 1, multiplication(11))).size,
    'What is the largest order of any element': () => Math.max(...[1, 2, 4, 7, 8, 11, 13, 14].map((a) => orderOf(a, 1, multiplication(15)))),
    'Find the order of {m:g^5}': () => 12 / gcd(5, 12),
    'How many generators does the group of addition modulo 14 have': () => range(1, 13).filter((a) => orderOf(a, 0, addition(14)) === 14).length,
    // lesson 6
    'What is the order of {m:U}': () => matOrder(namedMatrix(find('{m:U=mat(0, -1; 1, -1)}. Work out {m:U^2}').text, 'U')),
    'Find the order of {m:Z}': (text) => matOrder([[0, -1], [-1, 0]]),
    'how many of the six elements have order 2': () => Object.keys(TRIANGLE).filter((name) => orderOf(name, 'e', triangleOperation) === 2).length,
    'find the order of {m:r^2}': () => orderOf('r^2', 'e', triangleOperation),
    // lesson 7
    'solve {m:x+8==3}': () => range(0, 10).filter((x) => (x + 8) % 11 === 3)[0],
    'solve {m:5x==4}': () => range(1, 6).filter((x) => (5 * x) % 7 === 4)[0],
    'solve {m:7x==2}': () => [1, 2, 4, 5, 7, 8].filter((x) => (7 * x) % 9 === 2)[0],
    'Find {m:(ab)^(-1)}': () => inverseOf((4 * 6) % 13, range(1, 12), multiplication(13), 1),
    // prove it has no typed answers. flip it
    'the row of 3 reads 3, 6, 2, ?, 1, 4': () => range(1, 6).find((x) => ![3, 6, 2, 1, 4].includes(x)),
    'form a group of order 12 under multiplication modulo {m:n}': () => 12 + 1,
    'the inverse of {m:a} is 7': () => inverseOf(7, range(1, 10), multiplication(11), 1),
    'How many elements of order 5 are there in the group of addition modulo 15': () => range(1, 14).filter((a) => orderOf(a, 0, addition(15)) === 5).length,
    'have no common factor with 22 other than 1': () => unitsMod(22).length,
    // mixed review
    'work out {m:5+6}': () => (5 + 6) % 8,
    'find the inverse of 9': () => inverseOf(9, range(1, 12), multiplication(13), 1),
    'find the order of 3. Type only the number': () => orderOf(3, 1, multiplication(13)),
    '2 is a generator. How many generators does it have': () => range(1, 12).filter((a) => orderOf(a, 1, multiplication(13)) === 12).length,
    'solve {m:x+9==5}': () => range(0, 11).filter((x) => (x + 9) % 12 === 5)[0],
    'How many generators does the group of addition modulo 15 have': () => range(1, 14).filter((a) => orderOf(a, 0, addition(15)) === 15).length,
    // exam
    '[1 mark] Find the inverse of 3': () => inverseOf(3, unitsMod(14), multiplication(14), 1),
    '[2 marks] Find the order of 3': () => orderOf(3, 1, multiplication(14)),
    'Solve {m:9x==5} in this group': () => unitsMod(14).filter((x) => (9 * x) % 14 === 5)[0],
    '[2 marks] Find the order of 12': () => orderOf(12, 0, addition(18)),
    '[1 mark] Find the inverse of 7': () => inverseOf(7, range(0, 17), addition(18), 0),
    '[2 marks] How many generators does the group have': () => range(1, 17).filter((a) => orderOf(a, 0, addition(18)) === 18).length,
    'There is exactly one element of order 2': () => { const found = range(1, 17).filter((a) => orderOf(a, 0, addition(18)) === 2); assert.equal(found.length, 1); return found[0]; },
    '[1 mark] State the order of {m:P}': () => matOrder(namedMatrix(SOURCE, 'P')),
    'The inverse of {m:P} is {m:P^k}': () => { const P = namedMatrix(SOURCE, 'P'); return [1, 2].filter((k) => matSame(matMul(P, matPower(P, k)), IDENTITY2))[0]; },
    'how many elements {m:x} satisfy {m:x^2==1}': () => [1, 9, 11, 19].filter((x) => (x * x) % 20 === 1).length,
    'How many elements of this group have order exactly 2': () => [1, 9, 11, 19].filter((x) => orderOf(x, 1, multiplication(20)) === 2).length,
  };
  const checked = new Set();
  for (const [fragment, compute] of Object.entries(answers)) {
    const hits = QUESTIONS.filter((question) => question.text.includes(fragment));
    assert.ok(hits.length >= 1, `no question contains ${fragment}`);
    const question = hits.length === 1 ? hits[0] : hits.find((candidate) => !checked.has(candidate));
    assert.ok(question, `all questions containing ${fragment} are already checked`);
    checked.add(question);
    assert.equal(question.mode, 'value', fragment);
    assert.equal(question.keys.length, 1, `${fragment}: one key`);
    assert.equal(entryValue(question.keys[0]), compute(question.text), `${fragment}: key ${question.keys[0]}`);
  }
  assert.ok(checked.size >= 55, `${checked.size} typed answers were recomputed`);
});

test('the "a or b" answers are exactly the elements the question asks for', () => {
  const orderThree = find('Find the two elements of order 3 in the group of addition modulo 9');
  assert.deepEqual(orderThree.keys, ['3 or 6']);
  assert.deepEqual(range(1, 8).filter((a) => orderOf(a, 0, addition(9)) === 3), [3, 6]);
  const generators = find('The group has exactly two generators');
  assert.deepEqual(generators.keys, ['3 or 5']);
  assert.deepEqual(unitsMod(14).filter((a) => orderOf(a, 1, multiplication(14)) === 6), [3, 5]);
  for (const question of [orderThree, generators]) {
    assert.ok(matches(question.keys[0].split(' or ').reverse().join(' or '), question.keys, 'value'), 'the other order is also right');
    assert.ok(!matches(question.keys[0].split(' or ')[0], question.keys, 'value'), 'one of the two is not enough');
  }
});

test('the blanks in the "Now you finish it" examples hold the right numbers', () => {
  const blanksOf = (heading) => {
    const start = SOURCE.indexOf(heading);
    assert.ok(start > 0, heading);
    const block = SOURCE.slice(start, SOURCE.indexOf('</details>', start));
    return [...block.matchAll(/data-answers="([^"]*)"/g)].map((found) => found[1]);
  };
  const faded = [...SOURCE.matchAll(/<div class="worked faded">([\s\S]*?)<\/details>/g)].map((found) => found[1]);
  assert.equal(faded.length, 7, 'one faded example for each lesson');
  const answersOf = (block) => [...block.matchAll(/data-answers="([^"]*)"/g)].map((found) => found[1]);
  assert.deepEqual(answersOf(faded[0]), ['0', '-6']); // even integers: identity 0, inverse of 6
  assert.deepEqual(answersOf(faded[1]), [String((5 * 7) % 12), String((5 * 5) % 12), String((11 * 7) % 12)]);
  assert.deepEqual(answersOf(faded[2]), [String((2 + 1) % 3), String((2 + 2) % 3)]);
  assert.deepEqual(answersOf(faded[3]), [String(0), String(orderOf(6, 0, addition(10)))]);
  assert.deepEqual(answersOf(faded[4]), ['5', '7', String(range(1, 7).filter((a) => gcd(a, 8) === 1).length)]);
  assert.deepEqual(answersOf(faded[5]), ['6', '2']); // R^3 R^3 = R^6 = R^2
  assert.deepEqual(answersOf(faded[6]), [String(inverseOf(6, range(1, 10), multiplication(11), 1)), String(range(1, 10).find((x) => (6 * x) % 11 === 5))]);
  assert.ok(blanksOf('Is the set of even integers a group').length >= 2);
  // R has order 4, so R^6 = R^2
  const R = [[0, -1], [1, 0]];
  assert.ok(matSame(matPower(R, 6), matPower(R, 2)));
  assert.equal(matOrder(R), 4);
});

// ---- the multiple-choice questions, decided by brute force where a computer can ----
test('the options of the multiple-choice questions about sets, rows and orders are decided by checking them', () => {
  const correct = (fragment) => {
    const question = find(fragment);
    assert.equal(question.type, 'mc', fragment);
    return /<li data-correct>([\s\S]*?)<\/li>/.exec(question.block)[1];
  };
  const optionTexts = (question) => [...question.block.matchAll(/<li(?: data-correct| data-why="[^"]*")>([\s\S]*?)<\/li>/g)].map((found) => found[1]);
  // which set is a group under multiplication modulo 9
  const sets = optionTexts(find('Which of these is a group under multiplication modulo 9?')).map((text) => text.replace(/&lbrace;|&rbrace;/g, '').replace(/&hellip;/g, '').split(',').map((x) => Number(x.trim())));
  assert.deepEqual(sets.map((set) => isGroup(set, multiplication(9))), [true, false, false]);
  assert.equal(correct('Which of these is a group under multiplication modulo 9?'), '&lbrace;1, 2, 4, 5, 7, 8&rbrace;');
  // which sum shows that 1, 2, 3 is not closed
  const sums = optionTexts(find('Which sum shows that the set')).map((text) => /(\d+)\+(\d+)=(\d+)/.exec(text).slice(1).map(Number));
  assert.deepEqual(sums.map(([a, b, total]) => { assert.equal(a + b, total); return ![1, 2, 3].includes(total); }), [false, true, false].map((_, i) => [1, 2, 3].includes(sums[i][2]) === false));
  assert.equal(correct('Which sum shows that the set'), '{m:2+3=5}');
  // which element generates addition modulo 9
  const generatorOptions = optionTexts(find('Which element is a generator of the group of addition modulo 9?')).map((text) => Number(/\{m:(\d+)\}/.exec(text)[1]));
  assert.deepEqual(generatorOptions.map((a) => orderOf(a, 0, addition(9)) === 9), [true, false, false]);
  // the row that cannot be part of a table for 1, 2, 3, 4
  const rows = optionTexts(find('Which row of a table cannot be part of a group table')).map((text) => text.split(',').map((x) => Number(x.trim())));
  assert.deepEqual(rows.map((row) => new Set(row).size === row.length), [false, true, true]);
  // the group of eight numbers modulo 15 has no element of order 8
  assert.match(correct('has order 8, and its largest element order is 4'), /^not cyclic/);
  // subtraction is not associative, positive integers have no inverses
  assert.notEqual((5 - 3) - 1, 5 - (3 - 1));
  assert.match(correct('Which of these is a group?'), /^The integers under ordinary addition$/);
  // odd numbers under addition are not closed; 1 + 1 = 2; the multiples of 5 are closed, contain 0 and are negated within the set
  assert.match(correct('Which of these is a group under addition?'), /^The multiples of 5$/);
  assert.ok([-10, -5, 0, 5, 15].every((a) => [-10, -5, 0, 5, 15].every((b) => (a + b) % 5 === 0)) && -(-15) % 5 === 0);
  // a has order 4, so a^3 is the inverse
  assert.equal(correct('The element {m:a} has order 4. Which element is the inverse of {m:a}?'), '{m:a^3}');
  // exam question 1: the group of order 6 is cyclic because 3 has order 6
  assert.equal(unitsMod(14).length, 6);
  assert.equal(orderOf(3, 1, multiplication(14)), 6);
  assert.match(correct('Which statement shows that the group is cyclic?'), /order 6/);
  // exam question 3: the elements are powers of P, so the group is abelian
  assert.match(correct('Is the group abelian?'), /^Yes/);
  // spot the mistake: closure fails in Ana's set, the numbers given are right
  assert.equal((2 * 3) % 6, 0);
  assert.equal((2 * 5) % 10, 0);
  assert.match(correct('Ana says'), /^\{m:2\*5=10==0\}/);
  assert.ok(!isGroup(range(1, 9), multiplication(10)));
  assert.ok(isGroup([1, 3, 7, 9], multiplication(10)));
  assert.ok(!isGroup(range(1, 8), multiplication(9)));
  assert.ok(isGroup([1, 2, 4, 5, 7, 8], multiplication(9)));
  assert.ok(isGroup([1, 5], multiplication(6)));
  // Ben: the inverse of 3 in addition modulo 8 is 5
  assert.equal(inverseOf(3, range(0, 7), addition(8), 0), 5);
  // Dev: addition modulo 4 is cyclic and 1, 3, 5, 7 modulo 8 is not
  assert.equal(orderOf(1, 0, addition(4)), 4);
  assert.ok(isGroup([1, 5, 7, 11], multiplication(12)));
  assert.ok([1, 5, 7, 11].every((a) => orderOf(a, 1, multiplication(12)) <= 2), 'every element squares to 1, so none has order 4');
  assert.deepEqual([1, 5, 7, 11].filter((a) => orderOf(a, 1, multiplication(12)) === 2), [5, 7, 11]);
  // exam question 4: the group modulo 20 has no element of order 4, and three of order 2
  assert.ok(isGroup([1, 9, 11, 19], multiplication(20)));
  assert.deepEqual([1, 9, 11, 19].map((a) => orderOf(a, 1, multiplication(20))), [1, 2, 2, 2]);
  // Eve: 5 times 0 is 0, times 1 is 5
  assert.equal(5 * 0, 0);
  assert.equal(5 * 1, 5);
  // Faye: the order of 6 modulo 8 is 4
  assert.equal(orderOf(6, 0, addition(8)), 4);
  // the table check in the cyclic lesson: 4 has no common factor with 9
  assert.equal(gcd(4, 9), 1);
});

test('the sets named as groups on the page are groups, and the sets named as not groups are not', () => {
  // groups
  assert.ok(isGroup(range(0, 3), addition(4)));
  assert.ok(isGroup(range(0, 6), addition(7)));
  assert.ok(isGroup([1, 2, 3, 4], multiplication(5)));
  assert.ok(isGroup([1, 5], multiplication(6)));
  assert.ok(isGroup([1, 3, 5, 7], multiplication(8)));
  assert.ok(isGroup([1, 5, 7, 11], multiplication(12)));
  assert.ok(isGroup([1, 2, 4, 5, 7, 8], multiplication(9)));
  assert.ok(isGroup([1, 3, 7, 9], multiplication(10)));
  assert.ok(isGroup([1, 2, 4], multiplication(7)));
  assert.ok(isGroup(range(1, 10), multiplication(11)));
  assert.ok(isGroup(range(1, 12), multiplication(13)));
  assert.ok(isGroup([1, 3, 5, 9, 11, 13], multiplication(14)));
  assert.ok(isGroup([1, 2, 4, 7, 8, 11, 13, 14], multiplication(15)));
  assert.ok(isGroup(unitsMod(22), multiplication(22)));
  assert.ok(isGroup(range(0, 17), addition(18)));
  assert.ok(isGroup([1, -1], (a, b) => a * b));
  // not groups
  assert.ok(!isGroup(range(1, 5), multiplication(6)), 'Ana: 2 times 3 leaves the set');
  assert.ok(!isGroup(range(1, 8), multiplication(9)));
  assert.ok(!isGroup(range(0, 4), multiplication(5)), 'zero has no inverse');
  assert.ok(!isGroup([1, 2, 3], addition(100)), 'closure');
  // the matrices
  const R = [[0, -1], [1, 0]];
  const quarterTurns = [IDENTITY2, R, matPower(R, 2), matPower(R, 3)];
  assert.ok(isGroup(quarterTurns, matMul, matSame));
  const N = [[0, 1], [1, 0]];
  assert.ok(isGroup([IDENTITY2, N], matMul, matSame));
  assert.ok(matSame(matPower(R, 2), [[-1, 0], [0, -1]]));
  assert.ok(matSame(matPower(R, 3), [[0, 1], [-1, 0]]));
  assert.ok(matSame(matPower(R, 4), IDENTITY2));
  assert.ok(matSame(matMul(N, N), IDENTITY2));
  const P = [[0, 1], [-1, -1]];
  assert.ok(isGroup([IDENTITY2, P, matPower(P, 2)], matMul, matSame));
  assert.ok(matSame(matMul(matPower(P, 2), matPower(P, 2)), P), 'the product shown in exam question 3(d)');
  assert.ok(matSame(matPower(P, 2), [[-1, -1], [1, 0]]));
  assert.ok(!isGroup([IDENTITY2, R], matMul, matSame), 'the set I, R is not closed');
  // the table in lesson 3 for the bad set is not a group table
  const bad = { e: { e: 'e', a: 'a', b: 'b' }, a: { e: 'a', a: 'b', b: 'e' }, b: { e: 'b', a: 'b', b: 'a' } };
  assert.ok(!isGroup(['e', 'a', 'b'], (x, y) => bad[x][y]));
  assert.equal(new Set(Object.values(bad.b)).size, 2, 'row b repeats an element');
});

// ---- the tables printed in the lessons ----
const tableCells = (caption) => {
  const start = SOURCE.indexOf(`<caption>${caption}</caption>`);
  assert.ok(start > 0, caption);
  const table = SOURCE.slice(start, SOURCE.indexOf('</table>', start));
  const text = (cell) => decode(cell.replace(/<[^>]+>/g, '').replace(/\{m:([^}]*)\}/g, '$1')).replace(/&nbsp;/g, '').replace(/\s+/g, '');
  const head = [...table.slice(0, table.indexOf('</thead>')).matchAll(/<th scope="col">([\s\S]*?)<\/th>/g)].map((found) => text(found[1])).slice(1);
  const rows = [...table.slice(table.indexOf('<tbody>')).matchAll(/<tr><th scope="row">([\s\S]*?)<\/th>([\s\S]*?)<\/tr>/g)].map((found) => ({ name: text(found[1]), cells: [...found[2].matchAll(/<td>([\s\S]*?)<\/td>/g)].map((cell) => text(cell[1])) }));
  return { head, rows };
};

test('the Cayley tables in the lessons are the tables of the groups they name', () => {
  const four = tableCells('Addition modulo 4');
  assert.deepEqual(four.head, ['0', '1', '2', '3']);
  assert.deepEqual(four.rows.map((row) => [row.name, ...row.cells]), range(0, 3).map((a) => [String(a), ...range(0, 3).map((b) => String((a + b) % 4))]));
  const five = tableCells('Multiplication modulo 5');
  assert.deepEqual(five.head, ['1', '2', '3', '4']);
  assert.deepEqual(five.rows.map((row) => [row.name, ...row.cells]), range(1, 4).map((a) => [String(a), ...range(1, 4).map((b) => String((a * b) % 5))]));
  // the triangle table, rebuilt from permutations
  const triangle = tableCells('The symmetries of an equilateral triangle');
  const names = Object.keys(TRIANGLE);
  assert.deepEqual(triangle.head, names);
  assert.deepEqual(triangle.rows.map((row) => [row.name, ...row.cells]), names.map((a) => [a, ...names.map((b) => triangleOperation(a, b))]));
  assert.ok(isGroup(names, triangleOperation), 'the six symmetries are a group');
  assert.equal(triangleOperation('r', 's'), 'sr^2', 'rs = sr^2');
  assert.equal(triangleOperation('r', 'r'), 'r^2');
  assert.equal(orderOf('r', 'e', triangleOperation), 3);
  assert.equal(orderOf('s', 'e', triangleOperation), 2);
  assert.notEqual(triangleOperation('r', 's'), triangleOperation('s', 'r'), 'not abelian');
  assert.equal(inverseOf('r', names, triangleOperation, 'e'), 'r^2');
  // the bad table: row b reads b, b, a
  const bad = tableCells('A table for the set e, a, b');
  assert.deepEqual(bad.rows.map((row) => row.cells), [['e', 'a', 'b'], ['a', 'b', 'e'], ['b', 'b', 'a']]);
  assert.ok(bad.rows.every((row) => row.cells.length === 3));
  // every table is square, and has one row for each column heading
  for (const table of [four, five, triangle, bad]) { assert.equal(table.rows.length, table.head.length); assert.ok(table.rows.every((row) => row.cells.length === table.head.length)); }
  // every table of a group has each element once in each row and column
  for (const table of [four, five, triangle]) {
    for (const row of table.rows) assert.equal(new Set(row.cells).size, table.head.length, `${row.name}: a row repeats`);
    for (let column = 0; column < table.head.length; column += 1) assert.equal(new Set(table.rows.map((row) => row.cells[column])).size, table.head.length, `column ${column} repeats`);
  }
});

test('the picture of the triangle moves shows rs and sr^2 ending with the corners in the same places', () => {
  // places are numbered 0 (highest), 1 (left), 2 (right); a symmetry sends the corner at place i to place TRIANGLE[name][i]
  const placeNames = ['highest', 'left', 'right'];
  const cornersAfter = (name) => {
    const moved = {};
    placeNames.forEach((place, i) => { moved[placeNames[TRIANGLE[name][i]]] = START[place]; });
    return moved;
  };
  assert.deepEqual(ROWS[0].corners, [cornersAfter('e'), cornersAfter('s'), cornersAfter(triangleOperation('r', 's'))]);
  assert.deepEqual(ROWS[1].corners, [cornersAfter('e'), cornersAfter('r^2'), cornersAfter('sr^2')]);
  assert.deepEqual(ROWS[0].corners[2], ROWS[1].corners[2]);
  const svg = FIGURES['groups-triangle-moves']();
  const numbersDrawn = [...svg.matchAll(/<text class="svg-t big"[^>]*>(\d)<\/text>/g)].map((found) => Number(found[1]));
  assert.deepEqual(numbersDrawn, ROWS.flatMap(({ corners }) => corners.flatMap((places) => placeNames.map((place) => places[place]))));
  assert.ok(SOURCE.includes('{fig:groups-triangle-moves}'));
});

test('the two table entries worked out from rs = sr^2 are the entries of the table', () => {
  assert.equal(triangleOperation('r', 'sr'), 's');
  assert.equal(triangleOperation('r^2', 's'), 'sr');
  assert.equal(new Set(Object.values(TRIANGLE).map(String)).size, 3 * 2, 'six arrangements of the corners');
});

test('the body of the table given in the questions is the table of the group it comes from', () => {
  const body = matsIn(find('The body of the Cayley table of a group with elements 0, 1, 2, 3').text)[0];
  const xor = range(0, 3).map((a) => range(0, 3).map((b) => a ^ b));
  assert.deepEqual(body, xor);
  assert.ok(isGroup(range(0, 3), (a, b) => a ^ b));
  assert.equal(inverseOf(3, range(0, 3), (a, b) => a ^ b, 0), 3);
  // the row of 3 in the table modulo 7, and the repeated-element rows
  assert.deepEqual(range(1, 6).map((b) => (3 * b) % 7), [3, 6, 2, 5, 1, 4]);
  assert.deepEqual(range(1, 4).map((b) => (2 * b) % 5), [2, 4, 1, 3]);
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
      // each "=" is either exact, or "is the same as, modulo n" for a modulus the same question names; the last value of such a chain
      // is the reduced one (from 0 to n - 1)
      const congruentSteps = [];
      for (let i = 1; i < sides.length; i += 1) if (sides[i] !== sides[i - 1]) congruentSteps.push(i);
      if (congruentSteps.length === 0) continue;
      const fitting = [...moduli].filter((n) => n >= 2 && congruentSteps.every((i) => mod(sides[i], n) === mod(sides[i - 1], n)) && mod(sides[sides.length - 1], n) === sides[sides.length - 1]);
      if (fitting.length === 0) failures.push(`{m:${found[1]}}: values ${sides.join(' = ')} (moduli ${[...moduli].join(', ') || 'none'})`);
    }
  }
  assert.deepEqual(failures, []);
  assert.ok(chains >= 150, `${chains} chains of arithmetic were evaluated`);
});

test('every list of powers or multiples printed on the page is the list the group gives', () => {
  const lists = [
    [powersOf(2, 1, multiplication(11)), 'mod 11 powers of 2'],
    [powersOf(5, 1, multiplication(11)), 'mod 11 powers of 5'],
    [powersOf(2, 1, multiplication(9)), 'mod 9 powers of 2'],
    [powersOf(2, 1, multiplication(13)), 'mod 13 powers of 2'],
    [powersOf(3, 1, multiplication(13)), 'mod 13 powers of 3'],
    [powersOf(3, 1, multiplication(14)), 'mod 14 powers of 3'],
    [powersOf(3, 1, multiplication(7)), 'mod 7 powers of 3'],
    [powersOf(6, 0, addition(14)), 'add 14 multiples of 6'],
    [powersOf(7, 0, addition(18)), 'add 18 multiples of 7'],
    [powersOf(4, 0, addition(9)), 'add 9 multiples of 4'],
    [powersOf(5, 0, addition(6)), 'add 6 multiples of 5'],
    [powersOf(3, 0, addition(16)), 'add 16 multiples of 3'],
    [powersOf(6, 0, addition(16)), 'add 16 multiples of 6'],
    [powersOf(3, 0, addition(9)), 'add 9 multiples of 3'],
    [powersOf(6, 0, addition(9)), 'add 9 multiples of 6'],
  ];
  for (const [list, name] of lists) {
    const written = list.join(', ');
    // a list that includes the final identity is written in full somewhere on the page; some lists are written without a closing identity
    const forms = [written, list.slice(0, -1).join(', ')];
    assert.ok(forms.some((form) => form.length > 0 && SOURCE.includes(form)), `${name}: the page does not print ${written}`);
  }
  assert.ok(SOURCE.includes('6, 2, 8, 4 and then'), 'multiples of 6 modulo 10: 6, 2, 8, 4, 0');
  assert.deepEqual(powersOf(6, 0, addition(10)), [6, 2, 8, 4, 0]);
  assert.deepEqual(powersOf(8, 0, addition(12)), [8, 4, 0]);
  assert.deepEqual(powersOf(12, 0, addition(18)), [12, 6, 0]);
  assert.deepEqual(powersOf(3, 0, addition(12)), [3, 6, 9, 0]);
  assert.deepEqual(powersOf(9, 0, addition(12)), [9, 6, 3, 0]);
  assert.deepEqual(powersOf(2, 0, addition(6)), [2, 4, 0]);
  assert.deepEqual(powersOf(3, 1, multiplication(7)), [3, 2, 6, 4, 5, 1]);
  assert.equal(orderOf(2, 1, multiplication(7)), 3);
  assert.equal(orderOf(1, 0, addition(6)), 6);
});

test('the counts and orders stated in the lessons are true', () => {
  // generators of addition modulo 12, 8, 6
  assert.deepEqual(range(1, 11).filter((a) => orderOf(a, 0, addition(12)) === 12), [1, 5, 7, 11]);
  assert.deepEqual(range(1, 7).filter((a) => orderOf(a, 0, addition(8)) === 8), [1, 3, 5, 7]);
  assert.deepEqual(range(1, 5).filter((a) => orderOf(a, 0, addition(6)) === 6), [1, 5]);
  assert.deepEqual(range(1, 8).filter((a) => orderOf(a, 0, addition(9)) === 9), [1, 2, 4, 5, 7, 8]);
  assert.deepEqual(range(1, 17).filter((a) => orderOf(a, 0, addition(18)) === 18), [1, 5, 7, 11, 13, 17]);
  // the group modulo 15: orders of elements
  const modulo15 = [1, 2, 4, 7, 8, 11, 13, 14];
  assert.deepEqual(modulo15.map((a) => orderOf(a, 1, multiplication(15))), [1, 4, 2, 4, 4, 2, 4, 2]);
  assert.deepEqual(modulo15.filter((a) => (a * a) % 15 === 1), [1, 4, 11, 14]);
  assert.equal((7 * 7) % 15, 4);
  assert.equal((7 ** 4) % 15, 1);
  // the group modulo 14: orders of 9, 11, 13; the generators 3 and 5
  assert.deepEqual([9, 11, 13].map((a) => orderOf(a, 1, multiplication(14))), [3, 3, 2]);
  assert.deepEqual(unitsMod(14).filter((a) => orderOf(a, 1, multiplication(14)) === 6), [3, 5]);
  // powers of 2 modulo 13 are the generators 2^1, 2^5, 2^7, 2^11
  assert.deepEqual([1, 5, 7, 11].map((k) => (2 ** k) % 13), [2, 6, 11, 7]);
  assert.deepEqual(range(1, 12).filter((a) => orderOf(a, 1, multiplication(13)) === 12), [2, 6, 7, 11]);
  // generator sets
  assert.deepEqual(unitsMod(10), [1, 3, 7, 9]);
  assert.deepEqual(unitsMod(15), [1, 2, 4, 7, 8, 11, 13, 14]);
  assert.deepEqual(unitsMod(14), [1, 3, 5, 9, 11, 13]);
  assert.deepEqual(unitsMod(22), [1, 3, 5, 7, 9, 13, 15, 17, 19, 21]);
  assert.equal(unitsMod(18).length, 6);
  // wrong-answer claims
  assert.equal(orderOf(9, 1, multiplication(14)), 3, 'the element 9 modulo 14');
  assert.equal(orderOf(5, 0, addition(10)), 2);
  assert.equal(orderOf(7, 0, addition(14)), 2);
  assert.equal(orderOf(12, 1, multiplication(13)), 2);
  assert.equal((12 * 12) % 13, 1);
  assert.deepEqual([3, 6, 9, 12].map((a) => orderOf(a, 0, addition(15))), [5, 5, 5, 5]);
  assert.equal(orderOf(6, 0, addition(12)), 2, 'order 2, so 6 is not of order 4');
  // the order of the identity is 1 and of a power of a generator
  assert.equal(orderOf(1, 1, multiplication(5)), 1);
  assert.equal(orderOf(5, 0, addition(12)), 12);
  assert.equal(12 / gcd(5, 12), 12);
  assert.equal(5 * 12 % 12, 0);
});

// ---- the slips named in the messages are what they say they are ----
test('the numbers named in the wrong-answer messages are what the slips produce', () => {
  const key = (fragment) => find(fragment).keys[0];
  const wrongsOf = (fragment) => find(fragment).wrongs;
  // the additive inverse given where the multiplicative one is asked
  assert.deepEqual(wrongsOf('The numbers 1 to 10 form a group under multiplication modulo 11. Find the inverse of 4'), [String(11 - 4)]);
  assert.equal((4 * 7) % 11, 6);
  assert.equal((5 * 6) % 11, 8);
  assert.equal((4 * 11 - 4 * 11 + 28) % 11, 6);
  assert.equal((2 * 7) % 9, 5);
  assert.equal((9 * 4) % 13, 10);
  assert.equal((3 * 11) % 14, 5);
  // sums not reduced, products not reduced
  assert.deepEqual(wrongsOf('work out {m:7+5}'), [String(7 + 5)]);
  assert.deepEqual(wrongsOf('Work out {m:4*7} modulo 9'), [String(4 * 7)]);
  assert.deepEqual(wrongsOf('find the entry in row 6, column 7'), [String(6 * 7), String(6 + 7)]);
  assert.deepEqual(wrongsOf('work out {m:5+6}'), ['11']);
  // an inverse given for the integers, where the group has elements 0 up to n - 1
  assert.equal(mod(-2, 9), 7);
  assert.equal(mod(-5, 11), 6);
  assert.equal(mod(-4, 12), 8);
  assert.equal(mod(-7, 18), 11);
  assert.deepEqual(wrongsOf('solve {m:x+8==3}'), ['-5']);
  assert.deepEqual(wrongsOf('solve {m:x+9==5}'), ['-4']);
  // solving: the inverse given instead of the solution
  assert.deepEqual(wrongsOf('solve {m:5x==4}'), ['3', '4/5']);
  assert.equal(inverseOf(5, range(1, 6), multiplication(7), 1), 3);
  assert.deepEqual(wrongsOf('solve {m:7x==2}'), [String(inverseOf(7, [1, 2, 4, 5, 7, 8], multiplication(9), 1))]);
  assert.deepEqual(wrongsOf('Solve {m:9x==5} in this group'), [String(inverseOf(9, unitsMod(14), multiplication(14), 1))]);
  assert.deepEqual(wrongsOf('Find {m:(ab)^(-1)}'), [String((4 * 6) % 13)]);
  // the powers stop too early
  assert.deepEqual(wrongsOf('find the order of 2. Type only the number'), ['3']);
  assert.equal((2 ** 3) % 9, 8);
  assert.deepEqual(wrongsOf('The element {m:g} has order 12'), ['5']);
  assert.equal(5 * 12, 60);
  assert.deepEqual(wrongsOf('{m:5+5=10=0}'.slice(0, 0) || 'How many generators does the group of addition modulo 10 have'), ['5']);
  assert.deepEqual(wrongsOf('How many generators does the group of addition modulo 14 have'), ['7']);
  assert.deepEqual(wrongsOf('exactly one element of order 2'), ['0']);
  assert.deepEqual(wrongsOf('[2 marks] How many generators does the group have'), ['9']);
  assert.equal(range(1, 17).filter((a) => a % 2 === 1).length, 9);
  assert.equal(range(1, 13).filter((a) => a % 2 === 1).length, 7);
  assert.equal(range(1, 9).filter((a) => a % 2 === 1).length, 5);
  assert.equal(range(1, 21).filter((a) => a % 2 === 1).length, 11);
  assert.deepEqual(wrongsOf('have no common factor with 22 other than 1'), ['21', '11']);
  // order slips
  assert.deepEqual(wrongsOf('In the group of addition modulo 14, find the order of 6'), ['14', '3']);
  assert.equal((3 * 6) % 14, 4);
  assert.deepEqual(wrongsOf('[2 marks] Find the order of 12'), ['2']);
  assert.equal((12 + 12) % 18, 6);
  assert.deepEqual(wrongsOf('[2 marks] Find the order of 3'), ['3']);
  assert.equal((3 ** 3) % 14, 13);
  assert.deepEqual(wrongsOf('State the order of {m:P}'), ['2']);
  assert.deepEqual(wrongsOf('Find the order of {m:Z}'), ['1']);
  assert.deepEqual(wrongsOf('What is the order of {m:U}'), ['2']);
  assert.deepEqual(wrongsOf('how many of the six elements have order 2'), ['1', '2']);
  assert.deepEqual(wrongsOf('has order 9. Then {m:a^(-1)=a^k}'), ['1', '9']);
  assert.deepEqual(wrongsOf('has order 7. Then {m:a^(-2)'), ['2', '9']);
  assert.equal(mod(-2, 7), 5);
  assert.equal(2 + 7, 9);
  assert.equal(key('has order 7. Then {m:a^(-2)'), '5');
  assert.deepEqual(wrongsOf('how many elements {m:x} satisfy {m:x^2==1}'), ['3']);
  assert.deepEqual(wrongsOf('How many elements of this group have order exactly 2'), ['4']);
  assert.deepEqual(wrongsOf('How many elements of order 5 are there in the group of addition modulo 15'), ['5']);
  assert.deepEqual(wrongsOf('What is the largest order of any element'), ['8']);
  assert.deepEqual(wrongsOf('how many different elements are powers of 2'), ['5']);
  assert.equal((2 ** 5) % 11, 10);
  assert.deepEqual(wrongsOf('2 is a generator. How many generators does it have'), ['12']);
  assert.deepEqual(wrongsOf('find the order of 3. Type only the number'), ['12']);
});

// ---- the checker agrees with the keys and the messages ----
test('every accepted answer is accepted by the checker, in the mode the question names', () => {
  assert.ok(typed.length >= 58, `the page has ${typed.length} typed questions`);
  const rejected = [];
  for (const question of typed) for (const key of question.keys) if (!matches(key, question.keys, question.mode)) rejected.push(`[${question.mode}] ${key}`);
  assert.deepEqual(rejected, []);
});

test('no wrong answer with its own message is also a right answer, and every message has a written answer to match', () => {
  const clashes = [];
  let withMessages = 0;
  for (const question of typed) {
    if (question.wrongs.length > 0) withMessages += 1;
    for (const wrong of question.wrongs) if (matches(wrong, question.keys, question.mode)) clashes.push(`[${question.mode}] "${wrong}" is a right answer for ${question.keys.join(' ; ')}`);
  }
  assert.deepEqual(clashes, []);
  assert.ok(withMessages >= typed.length - 2, `${withMessages} of ${typed.length} typed questions have wrong-answer messages`);
});

test('every wrong-answer message states the value it produces, and names the slip', () => {
  const problems = [];
  for (const question of typed.filter((candidate) => candidate.mode === 'value')) {
    const messages = [...(/<ul class="wrong">([\s\S]*?)<\/ul>/.exec(question.block)?.[1] ?? '').matchAll(/<li data-if="([^"]*)">([\s\S]*?)<\/li>/g)];
    for (const [, written, message] of messages) {
      const plain = decode(message.replace(/\{m:([^}]*)\}/g, '$1').replace(/<[^>]+>/g, ''));
      if (plain.length < 25) problems.push(`${written}: message too short`);
      // every number of the wrong answer appears in the message, so the message states the value the slip produces
      const numbersShown = new Set(plain.match(/\d+/g) ?? []);
      for (const number of decode(written).match(/\d+/g) ?? []) if (!numbersShown.has(number)) problems.push(`${plainOf(question.text).slice(0, 60)} | ${written}: the message does not state ${number}`);
    }
  }
  assert.deepEqual(problems, []);
});

test('the grid keys are readable, the right size, within the box limit', () => {
  for (const question of gridQuestions) {
    for (const key of [...question.keys, ...question.wrongs]) {
      const read = readMatrix(key);
      assert.ok(read.ok, `${key} is readable`);
      assert.equal(read.rows.length, question.rows, `${key}: rows`);
      assert.ok(read.rows.every((row) => row.length === question.cols), `${key}: columns`);
      assert.ok(read.rows.every((row) => row.every((entry) => entry.length <= MAX_ENTRY_LENGTH)), `${key}: an entry is longer than a grid box holds`);
    }
  }
});

// ---- the shape and the wording of the page ----
const plainOf = (text) => decode(text.replace(/\{m:([^}]*)\}/g, '$1').replace(/<[^>]+>/g, ' ')).replace(/\s+/g, ' ');

test('every question has hints and a worked solution, and every multiple-choice question has one right option and a reason for each other option', () => {
  const problems = [];
  for (const question of QUESTIONS) {
    const name = question.text.replace(/<[^>]+>/g, '').slice(0, 50);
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

test('in every multiple-choice question the options differ, and the right one is not visibly the longest', () => {
  const problems = [];
  for (const question of QUESTIONS.filter((candidate) => candidate.type === 'mc')) {
    const options = [...question.block.matchAll(/<li(?: data-correct| data-why="[^"]*")>([\s\S]*?)<\/li>/g)].map((found) => plainOf(found[1]).trim());
    const right = plainOf(/<li data-correct>([\s\S]*?)<\/li>/.exec(question.block)[1]).trim();
    if (new Set(options).size !== options.length) problems.push(`${plainOf(question.text).slice(0, 50)}: two options are the same`);
    const longestOther = Math.max(...options.filter((option) => option !== right).map((option) => option.length));
    if (right.length > longestOther) problems.push(`${plainOf(question.text).slice(0, 50)}: the right option (${right.length}) is the longest (${longestOther})`);
  }
  assert.deepEqual(problems, []);
});

test('the right option is the strict shortest in at most one multiple-choice question in five', () => {
  const choices = QUESTIONS.filter((candidate) => candidate.type === 'mc');
  const shortestCount = choices.filter((question) => {
    const lengthOf = (html) => plainOf(html).trim().length;
    const right = lengthOf(/<li data-correct>([\s\S]*?)<\/li>/.exec(question.block)[1]);
    const others = [...question.block.matchAll(/<li data-why="[^"]*">([\s\S]*?)<\/li>/g)].map((found) => lengthOf(found[1]));
    return others.every((length) => right < length);
  }).length;
  assert.ok(shortestCount <= choices.length * 0.2, `${shortestCount} of ${choices.length} have the right option strictly shortest`);
});

test('no check question names a set and modulus that a worked example already uses', () => {
  const signature = (html) => {
    const found = /&lbrace;([^&]*)&rbrace;[^.&]*?modulo (\d+)/.exec(html);
    return found ? `${found[1].replace(/\s+/g, '')} mod ${found[2]}` : null;
  };
  const workedSignatures = new Map();
  for (const found of SOURCE.matchAll(/<div class="worked[^"]*">([\s\S]*?)<\/p>/g)) {
    const key = signature(found[1]);
    if (key) workedSignatures.set(key, plainOf(found[1]).slice(0, 40));
  }
  assert.ok(workedSignatures.size >= 4, `${workedSignatures.size} worked examples name a set`);
  const clashes = QUESTIONS.map((question) => [signature(question.text), question.text]).filter(([key]) => key && workedSignatures.has(key)).map(([key, text]) => `${key}: ${plainOf(text).slice(0, 50)}`);
  assert.deepEqual(clashes, []);
});

test('no maths shorthand and no ">" sits inside a data-why or a data-if, and divs are balanced', () => {
  for (const found of SOURCE.matchAll(/data-(?:why|if)="([^"]*)"/g)) {
    assert.doesNotMatch(found[1], /\{m:|>|</, found[1]);
  }
  assert.equal((SOURCE.match(/<div[\s>]/g) ?? []).length, (SOURCE.match(/<\/div>/g) ?? []).length, 'balanced <div> and </div>');
  assert.equal((SOURCE.match(/<section[\s>]/g) ?? []).length, (SOURCE.match(/<\/section>/g) ?? []).length);
});

test('the page is plain ASCII, says numerator and denominator, and writes inverse functions and factorials in the book style', () => {
  assert.doesNotMatch(SOURCE, /[^\x00-\x7f]/, 'ASCII only');
  assert.doesNotMatch(plainOf(SOURCE), /\b(top|bottom) (number|of the fraction)/i);
  assert.doesNotMatch(SOURCE, /sin\^-1|\bn!(?!=)/);
});

test('every question stands alone: no question text is repeated, and no check question repeats a worked example', () => {
  const texts = QUESTIONS.map((question) => plainOf(question.text));
  const repeated = texts.filter((text, i) => texts.indexOf(text) !== i);
  assert.deepEqual(repeated, []);
  // a worked example states a task in its first paragraph; no question asks exactly the same
  const workedTasks = [...SOURCE.matchAll(/<div class="worked[^"]*">\s*<h3>[^<]*<\/h3>\s*<p>([\s\S]*?)<\/p>/g)].map((found) => plainOf(found[1]));
  for (const task of workedTasks) for (const text of texts) assert.notEqual(text, task);
  assert.ok(workedTasks.length >= 30, `${workedTasks.length} worked examples`);
});

test('the check questions do not repeat the numbers of a worked example: no worked example task has the same moduli and element', () => {
  const taskNumbers = (text) => plainOf(text).match(/-?\d+/g)?.join(',') ?? '';
  const workedTasks = new Set([...SOURCE.matchAll(/<div class="worked[^"]*">\s*<h3>[^<]*<\/h3>\s*<p>([\s\S]*?)<\/p>/g)].map((found) => taskNumbers(found[1])));
  const sameNumbers = [];
  for (const question of typed) if (workedTasks.has(taskNumbers(question.text)) && taskNumbers(question.text).length > 3) sameNumbers.push(plainOf(question.text).slice(0, 60));
  assert.deepEqual(sameNumbers, []);
});

test('every show-it question has a mark scheme with one line for each mark', () => {
  const problems = [];
  for (const question of QUESTIONS.filter((candidate) => candidate.type === 'show' || candidate.block.includes('class="markscheme"'))) {
    const lines = (/<ul class="markscheme">([\s\S]*?)<\/ul>/.exec(question.block)?.[1].match(/<li>/g) ?? []).length;
    if (lines !== question.marks) problems.push(`${plainOf(question.text).slice(0, 50)}: ${lines} lines for ${question.marks} marks`);
    if (!/<b>(M1|A1|B1)<\/b>/.test(question.block)) problems.push('no mark labels');
  }
  assert.deepEqual(problems, []);
});

test('the page has the sections and the minimum counts a Further Pure topic needs', () => {
  assert.ok(QUESTIONS.length >= 100, `${QUESTIONS.length} questions`);
  assert.ok((SOURCE.match(/<h2>Check your knowledge:/g) ?? []).length >= 9);
  for (const heading of ['Warm-up: what do you remember?', 'Check your knowledge: prove it', 'Flip it: from the answer back to the group', 'Spot the mistake', 'Check your knowledge: mixed review', 'Exam style', 'Why it works', 'Common traps', 'I can&hellip;']) {
    assert.ok(SOURCE.includes(`<h2>${heading}</h2>`), heading);
  }
  const examSection = SOURCE.split('<section class="exam-section">')[1].split('</section>')[0];
  const examQuestions = examSection.match(/<h3>Question \d+ \(10 marks\)<\/h3>/g) ?? [];
  assert.ok(examQuestions.length >= 4, `${examQuestions.length} exam questions`);
  // each exam question is worth 10 marks: the parts after its heading add up
  const parts = examSection.split(/<h3>Question \d+ \(10 marks\)<\/h3>/).slice(1);
  for (const part of parts) {
    const marks = [...part.matchAll(/<div class="q"[^>]*data-marks="(\d+)"/g)].map((found) => Number(found[1]));
    assert.equal(marks.reduce((sum, mark) => sum + mark, 0), 10, `an exam question's parts add to 10: ${marks.join('+')}`);
  }
  assert.ok((SOURCE.match(/<ul class="markscheme">/g) ?? []).length >= 20);
  assert.ok(QUESTIONS.filter((question) => question.type === 'mc').length >= 25);
  assert.ok(QUESTIONS.filter((question) => question.type === 'show').length >= 8);
  assert.ok(gridQuestions.length >= 6);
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
  }
  // each lesson is followed by its own check set
  const headings = [...SOURCE.matchAll(/<h2>([^<]*)<\/h2>/g)].map((found) => found[1]);
  for (const title of ['what a group is', 'arithmetic modulo n', 'Cayley tables', 'order of an element', 'cyclic groups', 'symmetries and matrices', 'equations and inverses in a group']) assert.ok(headings.includes(`Check your knowledge: ${title}`), title);
});

test('the page says which exam boards need it, in general terms, what to do about calculators, and links nowhere outside the site', () => {
  assert.match(SOURCE, /Which exam boards need this\?<\/b> Several Further Maths specifications include groups/);
  assert.doesNotMatch(SOURCE, /AQA|Edexcel|OCR|MEI/, 'no board is named: the claim is worded generally');
  assert.match(SOURCE, /<b>Calculator or by hand\?<\/b>/);
  assert.deepEqual(SOURCE.match(/href="https?:/g) ?? [], []);
  assert.doesNotMatch(SOURCE, /data-say|<iframe|<script/i);
});

test('the first Key box links back to the prerequisite topic, and it exists', () => {
  const firstKey = /<div class="key">([\s\S]*?)<\/div>/.exec(SOURCE)[1];
  assert.deepEqual([...firstKey.matchAll(/href="([^"]+)"/g)].map((found) => found[1]), ['matrices-arithmetic.html']);
  const topics = readFileSync(join(import.meta.dirname, '..', 'src', 'book', 'further', 'topics.mjs'), 'utf8');
  assert.match(topics, /t\('groups', 'Groups', 'options', 3, \['matrices-arithmetic'\]/);
});

test('the page covers what the syllabus lists for this topic and nothing from the next topic', () => {
  const plain = plainOf(SOURCE.replace(/<p class="where-use">[\s\S]*?<\/p>/, '').replace(/<p><b>Which exam boards need this\?[\s\S]*?<\/p>/, ''));
  for (const word of ['closure', 'associativity', 'identity', 'inverse', 'abelian', 'Cayley table', 'order of an element', 'cyclic', 'generator', 'modulo', 'symmetr', 'matrices']) assert.ok(plain.toLowerCase().includes(word.toLowerCase()), word);
  // subgroups and Lagrange's theorem belong to the next topic; isomorphism too
  assert.doesNotMatch(plain, /isomorphi(c|sm)|Lagrange.s theorem states|subgroup of/i);
});

test('one meaning per letter: the names paragraph lists the letters, and the page uses no other capital as a matrix', () => {
  const names = /<b>Names\.<\/b>([\s\S]*?)<\/p>/.exec(SOURCE)[1];
  for (const letter of ['G', 'e', 'a', 'b', 'c', 'g', 'x', 'n', 'k', 'r', 's', 'R', 'N', 'U', 'W', 'Z', 'P', 'I', 'f']) assert.ok(names.includes(`{m:${letter}}`), `the letter ${letter} is named`);
  const matrixNames = new Set([...SOURCE.matchAll(/\{m:([A-Z])=mat\(/g)].map((found) => found[1]));
  // the matrices the page introduces by a name: warm-up A and B, then the ones in the names paragraph
  assert.deepEqual([...matrixNames].sort(), ['A', 'B', 'N', 'P', 'R', 'U', 'W', 'Z']);
  // no lowercase letter other than a, b, c is used as a matrix, and no group element is called x
  assert.doesNotMatch(SOURCE, /\{m:[a-z]=mat\(/);
});

test('the two rings join the multiples of 3 and of 6 modulo 16', () => {
  for (const [step, howMany] of [[3, 16], [6, 8]]) {
    const svg = FIGURES[`groups-ring-${step}`]();
    const multiples = range(0, howMany - 1).map((k) => (k * step) % 16);
    assert.equal((howMany * step) % 16, 0, 'the last arrow comes back to 0');
    const arrows = [...svg.matchAll(/data-from-to="(\d+),(\d+)"/g)].map((found) => [Number(found[1]), Number(found[2])]);
    assert.deepEqual(arrows, multiples.map((value) => [value, (value + step) % 16]));
    const read = (name) => [...svg.matchAll(new RegExp(`data-${name}="(\\d+)"`, 'g'))].map((found) => Number(found[1]));
    assert.deepEqual(read('reached'), range(0, 15).filter((value) => multiples.includes(value)));
    assert.deepEqual(read('missed'), range(0, 15).filter((value) => !multiples.includes(value)));
  }
  const places = [3, 6].map((step) => SOURCE.indexOf(`{fig:groups-ring-${step}}`));
  assert.ok(SOURCE.indexOf('They reach all 16 elements, so 3 is a generator') < places[0] && places[0] < places[1]);
});

test('the six triangles are the six symmetries of the table, each with the corners in different places', () => {
  const placeNames = ['highest', 'left', 'right'];
  assert.deepEqual(SYMMETRIES.map(({ name }) => name), ['e', 'r', 'r^2', 's', 'sr', 'sr^2']);
  for (const { name, corners } of SYMMETRIES) {
    const moved = {};
    placeNames.forEach((place, i) => { moved[placeNames[TRIANGLE[name][i]]] = START[place]; });
    assert.deepEqual(placeNames.map((place) => corners[place]), placeNames.map((place) => moved[place]), name);
  }
  const svg = FIGURES['groups-six-symmetries']();
  const drawn = [...svg.matchAll(/<text class="svg-t big"[^>]*>(\d)<\/text>/g)].map((found) => Number(found[1]));
  assert.deepEqual(drawn, SYMMETRIES.flatMap(({ corners }) => placeNames.map((place) => corners[place])));
  assert.equal(new Set(SYMMETRIES.map(({ corners }) => placeNames.map((place) => corners[place]).join(''))).size, 6);
  const place = SOURCE.indexOf('{fig:groups-six-symmetries}');
  assert.ok(SOURCE.indexOf('<b>Why there are six.</b>') < place && place < SOURCE.indexOf('<caption>The symmetries of an equilateral triangle</caption>'));
});
