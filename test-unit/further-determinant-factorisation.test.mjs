// Checks for the Further Pure "Factorising determinants" page (src/pages/courses/further-pure/determinant-factorisation.html)
// that a general test cannot make.
//
// Every typed answer is worked out again here, and never read from the page's own working:
//   - each determinant is written in this file as its rows of numbers (or of letters, as a function of the letters), and its value
//     is found by cofactor expansion here. That expansion is itself checked against the six-term permutation formula;
//   - a factorised answer is tested as a function: it must equal the determinant at several different choices of the letters, so a
//     factorisation that is only right for one choice cannot pass;
//   - each named slip (a lost sign, a factor forgotten, two diagonals added, a row operation that also multiplies the row) is
//     written out here as its own number or function, and must be what the wrong answer in the page says it is. No wrong answer is
//     also a right one, and every message states the value it produces;
//   - every row operation claimed on the page (a swap changes the sign, adding a multiple of another row changes nothing, doubling a
//     row doubles the value) is tested on matrices written here.
// Every multiple-choice question has exactly one true option and no two options are the same. Every line of working in a
// {m:...} that is made of numbers only is evaluated, so a line that does not add up as written fails.
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { join } from 'node:path';
import { matches } from '../public/js/book-answer.mjs';
import { FIGURES } from '../src/book/further/figures/determinant-factorisation.mjs';
import { withoutPushIt } from './support/further-push-it.mjs';

const ROOT = join(import.meta.dirname, '..');
const SOURCE = withoutPushIt(readFileSync(join(ROOT, 'src', 'pages', 'courses', 'further-pure', 'determinant-factorisation.html'), 'utf8')); // the optional "Push it!" questions are checked in further-push-it.test.mjs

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
      // each <li data-if="a;b"> is one slip written in several accepted forms: values holds them all
      wrongs: [...(/<ul class="wrong">([\s\S]*?)<\/ul>/.exec(block)?.[1] ?? '').matchAll(/<li data-if="([^"]*)">([\s\S]*?)<\/li>/g)].map((found) => ({ values: decode(found[1]).split(';').map((value) => value.trim()).filter(Boolean), message: plain(found[2]) })),
      text: /<p class="qtext">([\s\S]*?)<\/p>/.exec(block)?.[1] ?? '',
      options: [...(/<ul class="options">([\s\S]*?)<\/ul>/.exec(block)?.[1] ?? '').matchAll(/<li( data-correct| data-why="([^"]*)")?>([\s\S]*?)<\/li>/g)].map((found) => ({ isCorrect: found[1] === ' data-correct', why: found[2], html: found[3] })),
      ladderSteps: (/<ol class="ladder">([\s\S]*?)<\/ol>/.exec(block)?.[1].match(/<li>/g) ?? []).length,
    };
  });
});
const typed = QUESTIONS.filter((question) => question.type === undefined);
const choices = QUESTIONS.filter((question) => question.type === 'mc');
const written = QUESTIONS.filter((question) => question.type === 'show');
const readableText = (question) => plain(question.text.replace(/<span class="typed">[^<]*<\/span>/g, 'TYPED'));

// ---- determinants: nothing here uses a value from the page ----
const det2 = ([[a, b], [c, d]]) => a * d - b * c;
const det3 = (m) => m[0][0] * det2([[m[1][1], m[1][2]], [m[2][1], m[2][2]]]) - m[0][1] * det2([[m[1][0], m[1][2]], [m[2][0], m[2][2]]]) + m[0][2] * det2([[m[1][0], m[1][1]], [m[2][0], m[2][1]]]);
/** The six-term permutation formula, used only to check det3. */
const permutationDet3 = (m) => m[0][0] * m[1][1] * m[2][2] + m[0][1] * m[1][2] * m[2][0] + m[0][2] * m[1][0] * m[2][1] - m[0][2] * m[1][1] * m[2][0] - m[0][0] * m[1][2] * m[2][1] - m[0][1] * m[1][0] * m[2][2];
const swapRows = (m, first, second) => m.map((row, index) => (index === first ? m[second] : index === second ? m[first] : row));
const addMultiple = (m, target, source, factor) => m.map((row, index) => (index === target ? row.map((entry, column) => entry + factor * m[source][column]) : row));
const scaleRow = (m, target, factor) => m.map((row, index) => (index === target ? row.map((entry) => entry * factor) : row));
const scaleAll = (m, factor) => m.map((row) => row.map((entry) => entry * factor));
const transpose = (m) => m[0].map((_, column) => m.map((row) => row[column]));
const close = (a, b, tolerance = 1e-9) => Math.abs(a - b) <= tolerance * (1 + Math.abs(a) + Math.abs(b));
/** The whole numbers between -300 and 300 that make a function of one number exactly zero. */
const integerRootsOf = (fn) => { const found = []; for (let n = -300; n <= 300; n += 1) if (fn(n) === 0) found.push(n); return found; };

// ---- a small calculator: numbers, single-letter variables, + - * / ^ and implied multiplication ----
function compile(source) {
  const tokens = [];
  for (let at = 0; at < source.length;) {
    const rest = source.slice(at);
    const space = /^\s+/.exec(rest);
    if (space) { at += space[0].length; continue; }
    const number = /^\d+(?:\.\d+)?/.exec(rest);
    if (number) { tokens.push({ kind: 'number', value: Number(number[0]) }); at += number[0].length; continue; }
    if (/^[a-z]/.test(rest)) { tokens.push({ kind: 'name', value: rest[0] }); at += 1; continue; }
    if ('+-*/^()'.includes(rest[0])) { tokens.push({ kind: 'symbol', value: rest[0] }); at += 1; continue; }
    throw new Error(`unreadable "${rest.slice(0, 6)}" in ${source}`);
  }
  let position = 0;
  const isSymbol = (value) => tokens[position]?.kind === 'symbol' && tokens[position].value === value;
  const startsAtom = () => tokens[position] !== undefined && (tokens[position].kind !== 'symbol' || tokens[position].value === '(');
  function expression() {
    const first = term();
    const rest = [];
    while (isSymbol('+') || isSymbol('-')) { const sign = tokens[position].value; position += 1; rest.push([sign, term()]); }
    return (v) => rest.reduce((total, [sign, part]) => (sign === '+' ? total + part(v) : total - part(v)), first(v));
  }
  function term() {
    const first = unary();
    const rest = [];
    for (;;) {
      if (isSymbol('*')) { position += 1; rest.push(['*', unary()]); } else if (isSymbol('/')) { position += 1; rest.push(['/', unary()]); } else if (startsAtom()) rest.push(['*', unary()]);
      else break;
    }
    return (v) => rest.reduce((total, [sign, part]) => (sign === '*' ? total * part(v) : total / part(v)), first(v));
  }
  function unary() {
    if (isSymbol('-')) { position += 1; const inner = unary(); return (v) => -inner(v); }
    const base = atom();
    if (!isSymbol('^')) return base;
    position += 1;
    const exponent = isSymbol('-') ? (position += 1, (() => { const inner = atom(); return (v) => -inner(v); })()) : atom();
    return (v) => base(v) ** exponent(v);
  }
  function atom() {
    const token = tokens[position];
    position += 1;
    assert.ok(token, `the expression ends too soon: ${source}`);
    if (token.kind === 'number') return () => token.value;
    if (token.kind === 'name') return (v) => { assert.ok(token.value in v, `a value for ${token.value} in ${source}`); return v[token.value]; };
    assert.equal(token.value, '(', `unexpected "${token.value}" in ${source}`);
    const inner = expression();
    assert.ok(isSymbol(')'), `a closing bracket in ${source}`);
    position += 1;
    return inner;
  }
  const whole = expression();
  assert.equal(position, tokens.length, `unread tokens in ${source}`);
  return whole;
}

// choices of the letters, all different, none of them 0 or 1
const LETTER_SETS = [
  { a: 2, b: 5, c: 11, x: 3, k: 7 }, { a: -3, b: 4, c: 1.5, x: -2, k: 5 }, { a: 0.5, b: 7, c: -2, x: 1.5, k: -4 }, { a: 6, b: -1, c: 3, x: 5, k: 2 }, { a: 9, b: 2, c: -5, x: -6, k: 0.5 },
];
const sameFunction = (first, second) => LETTER_SETS.every((letters) => close(first(letters), second(letters), 1e-9));

// ---- the table: every typed question in page order, its true answer, and every named slip ----
// number(fragment, truth, { 'first written form': slipValue })      a number
// list(fragment, truthList, { 'first written form': slipList })     two or three numbers, typed in any order
// formula(fragment, truth(letters), { 'first written form': slip(letters) or { fn, sameValue: true } })   a formula in the letters
const CHECKS = [];
const number = (fragment, truth, slips = {}) => CHECKS.push({ fragment, truth, slips, kind: 'number' });
const list = (fragment, truth, slips = {}) => CHECKS.push({ fragment, truth, slips, kind: 'list' });
const formula = (fragment, truth, slips = {}) => CHECKS.push({ fragment, truth, slips, kind: 'formula' });

// a 3 by 3 matrix of letters, as a function of the letters
const withLetters = (build) => (v) => det3(build(v));
const M_EXAM = (v) => [[1, 3, 2], [2, 7, v.k], [3, 8, 5]];
const rowPieces = [[2, 5, 1], [4, 10, 2], [7, 3, 9]];
const topPieces = (m) => [m[0][0] * det2([[m[1][1], m[1][2]], [m[2][1], m[2][2]]]), -m[0][1] * det2([[m[1][0], m[1][2]], [m[2][0], m[2][2]]]), m[0][2] * det2([[m[1][0], m[1][1]], [m[2][0], m[2][1]]])];
const diagonalMatrix = (first, second, third) => [[first, 0, 0], [0, second, 0], [0, 0, third]];
const quadraticRoot = (fn) => { // the zero of a function that is linear in its input
  const atZero = fn(0);
  return -atZero / (fn(1) - atZero);
};

// warm-up and recap
number('Find {m:dmat(3, -2; 4, 5)}', det2([[3, -2], [4, 5]]), { 7: 3 * 5 + (-2) * 4, '-23': (-2) * 4 - 3 * 5 });
number('by expanding along the top row', det3([[1, 0, 2], [0, 3, 1], [2, 1, 0]]), { '-1': topPieces([[1, 0, 2], [0, 3, 1], [2, 1, 0]])[0], 11: topPieces([[1, 0, 2], [0, 3, 1], [2, 1, 0]])[0] - topPieces([[1, 0, 2], [0, 3, 1], [2, 1, 0]])[2] });
formula('Factorise {m:b^2-a^2}', (v) => (v.b - v.a) * (v.b + v.a), { '(b-a)^2': (v) => (v.b - v.a) ** 2 });
number('Find {m:det(A B)}', 5 * -2, { 3: 5 + -2 });
number('Find {m:det(2A)}', det3(scaleAll(diagonalMatrix(5, 1, 1), 2)), { 10: 2 * 5, 20: 2 ** 2 * 5 });
// lesson 1
number('Two of its rows are swapped', det3(swapRows(diagonalMatrix(7, 1, 1), 0, 1)), { 7: 7 });
number('Replace {m:R_2} by {m:R_2-5R_1}', det3(addMultiple(diagonalMatrix(1, 4, 1), 1, 0, -5)), { '-16': 4 * (1 - 5), 20: 5 * 4 });
number('Every entry of {m:R_2} is multiplied by 3', det3(scaleRow(diagonalMatrix(1, 4, 1), 1, 3)), { 7: 4 + 3, 108: 3 ** 3 * 4 });
number('Find {m:dmat(2, 5, 1; 4, 10, 2; 7, 3, 9)}', det3(rowPieces), { 220: topPieces(rowPieces)[0] - topPieces(rowPieces)[1] + topPieces(rowPieces)[2] });
number('Find {m:det(-M)}', det3(scaleAll(diagonalMatrix(3, 1, 1), -1)), { 3: (-1) ** 2 * 3 });
// lesson 2
number('Take the common factor out of row 1, then find {m:dmat(5, 10, 15', det3([[5, 10, 15], [2, 3, 1], [1, 4, 0]]), { 13: det3([[1, 2, 3], [2, 3, 1], [1, 4, 0]]), 325: 5 * det3([[5, 10, 15], [2, 3, 1], [1, 4, 0]]) });
number('out of each of two rows', det3([[2, 6, 4], [5, 10, 0], [3, 1, 4]]), { '-14': det3([[1, 3, 2], [1, 2, 0], [3, 1, 4]]), '-28': 2 * det3([[1, 3, 2], [1, 2, 0], [3, 1, 4]]) });
number('out of every row', det3(diagonalMatrix(3, 3, 3)), { 9: 3 ** 2 });
formula('dmat(x, 1, 2; x, 3, 4; x, 1, 5)', withLetters((v) => [[v.x, 1, 2], [v.x, 3, 4], [v.x, 1, 5]]), { 6: () => 6, '6+x': (v) => 6 + v.x });
number('dmat(2, 3, 1; 4, 1, 0; 8, 6, 5)', det3([[2, 3, 1], [4, 1, 0], [8, 6, 5]]), { '-17': det3([[1, 3, 1], [2, 1, 0], [4, 6, 5]]) });
// lesson 3
const columnTwo = [[3, 0, 2], [1, 4, 0], [5, 1, 2]];
number('by expanding along column 2', det3(columnTwo), { '-18': 4 * det2([[3, 2], [5, 2]]) + 1 * det2([[3, 2], [1, 0]]) });
number('R_3 -> R_3-R_1} to make zeros', det3([[1, 3, 2], [2, 5, 7], [1, 4, 6]]), { '-1': (-1) * 4 + 3 * 1, 7: 3 * 1 - (-1) * 4 });
number('Find the value of {m:k} that makes {m:dmat(1, 2, 4', quadraticRoot((k) => det3([[1, 2, 4], [3, 7, 5], [2, 5, k]])), { 15: 15 });
number('C_3 -> C_3-2C_1}, then find', det3([[1, 4, 2], [3, 7, 5], [2, 1, 9]]), { '-18': (-5) * 5 - (-7) });
number('Make zeros in column 1', det3([[3, 2, 1], [6, 5, 3], [9, 4, 8]]), { 7: det2([[1, 1], [-2, 5]]), 9: 3 * (1 * 5 + 1 * (-2)) });
// lesson 4
list('dmat(1, x, x^2; 1, 2, 4; 1, 3, 9)', integerRootsOf((x) => det3([[1, x, x * x], [1, 2, 4], [1, 3, 9]])), { '-2, -3': [-2, -3] });
number('to find {m:dmat(1, 1, 1; 1, 3, 7; 1, 9, 49)}', det3([[1, 1, 1], [1, 3, 7], [1, 9, 49]]), { '-48': (1 - 3) * (1 - 7) * (3 - 7), 12: (3 - 1) * (7 - 1) });
number('find {m:k}', () => { const ratio = (x) => det3([[x, 4, 1], [x * x, 16, 1], [x ** 3, 64, 1]]) / (x * (x - 1) * (x - 4)); assert.ok(close(ratio(2), ratio(3)) && close(ratio(2), ratio(7)), 'the ratio is a constant'); return ratio(2); }, { 12: 16 - 4, 4: 4 });
number('Two of them are {m:2} and {m:3}. Find the third', (() => { const zeros = integerRootsOf((x) => det3([[1, 1, 1], [x, 2, 3], [x ** 3, 8, 27]])); assert.deepEqual(zeros, [-5, 2, 3]); return zeros[0]; })(), { 5: 2 + 3 });
number('Find {m:dmat(1, 1, 1; 2, 3, 5; 4, 9, 25)}', det3([[1, 1, 1], [2, 3, 5], [4, 9, 25]]), { '-6': (2 - 3) * (2 - 5) * (3 - 5), 3: (3 - 2) * (5 - 2) });
// lesson 5
formula('dmat(x, 5, 5; 5, x, 5; 5, 5, x)', withLetters((v) => [[v.x, 5, 5], [5, v.x, 5], [5, 5, v.x]]), { '(x+5)(x-5)^2': (v) => (v.x + 5) * (v.x - 5) ** 2, '(x+10)(x-5)': (v) => (v.x + 10) * (v.x - 5) });
list('Solve {m:dmat(5-x, 2, 2', integerRootsOf((x) => det3([[5 - x, 2, 2], [2, 5 - x, 2], [2, 2, 5 - x]])), { '2, -4': [2, -4] });
list('dmat(x, 1, 6; 1, x, 6; 1, 6, x)} zero', integerRootsOf((x) => det3([[x, 1, 6], [1, x, 6], [1, 6, x]])), { '1, 6, 7': [1, 6, 7] });
formula('dmat(a+3, a, a', withLetters((v) => [[v.a + 3, v.a, v.a], [v.a, v.a + 3, v.a], [v.a, v.a, v.a + 3]]), { '9(a+1)': (v) => 9 * (v.a + 1) });
number('Find {m:dmat(2, 5, 9; 4, 25, 81; 1, 1, 1)}', det3([[2, 5, 9], [4, 25, 81], [1, 1, 1]]), { '-84': -(5 - 2) * (9 - 2) * (9 - 5) });
// flip it
list('dmat(1, 1, 1; 1, 5, k; 1, 25, k^2)', integerRootsOf((k) => det3([[1, 1, 1], [1, 5, k], [1, 25, k * k]])), { '1, 25': [1, 25] });
number('Find {m:k} so that {m:dmat(2, 4, 6; 1, 3, 5; 7, 9, k)=0}', quadraticRoot((k) => det3([[2, 4, 6], [1, 3, 5], [7, 9, k]])), { 9: 9 });
number('Find {m:b}. Type only the number', (() => {
  const fits = (b, c) => [-4, 0, 1, 2, 5].every((x) => det3([[x + c, b, b], [b, x + c, b], [b, b, x + c]]) === (x + 9) * (x - 3) ** 2);
  const pairs = [];
  for (let b = -20; b <= 20; b += 1) for (let c = -20; c <= 20; c += 1) if (fits(b, c)) pairs.push([b, c]);
  assert.deepEqual(pairs, [[4, 1]], 'one pair of numbers fits');
  return pairs[0][0];
})(), { 1: 9 - 2 * 4, 2: (9 - 3) / 3 });
number('its value is {m:-18} when {m:x=0}', -18 / ((0 - 1) * (0 - 2) * (0 - 3)), { '-3': -18 / ((1 - 0) * (2 - 0) * (3 - 0)), 108: 18 * 6 });
list('make the determinant equal to 6', integerRootsOf((c) => det3([[1, 1, 1], [1, 2, c], [1, 4, c * c]]) - 6), { '7, 8': [7, 8] });
// mixed review
number('Find {m:dmat(2, 1, 3; 0, 4, 1; 0, 0, 5)}', det3([[2, 1, 3], [0, 4, 1], [0, 0, 5]]), { 11: 2 + 4 + 5 });
number('after rows 1 and 2 are swapped', -det3([[3, 1, 2], [1, 0, 4], [2, 5, 1]]), { '-43': det3([[3, 1, 2], [1, 0, 4], [2, 5, 1]]) });
number('What is the determinant of {m:3A}', det3(scaleAll(diagonalMatrix(3, 1, 1), 3)), { 9: 3 * 3 });
formula('dmat(x+1, 2, 2; 2, x+1, 2; 2, 2, x+1)', withLetters((v) => [[v.x + 1, 2, 2], [2, v.x + 1, 2], [2, 2, v.x + 1]]), { '(x+4)(x-2)^2': (v) => (v.x + 4) * (v.x - 2) ** 2 });
list('dmat(x, x^2, x^3; 1, 6, 36; 1, 7, 49)', integerRootsOf((x) => det3([[x, x * x, x ** 3], [1, 6, 36], [1, 7, 49]])), { '6, 7': [6, 7] });
number('Find {m:dmat(1, 1, 1; 2, 3, 6; 4, 9, 36)}', det3([[1, 1, 1], [2, 3, 6], [4, 9, 36]]), { '-12': (2 - 3) * (2 - 6) * (3 - 6) });
number('Find {m:dmat(1, 1, 1; 1, 2, 3; 1, 8, 27)}', det3([[1, 1, 1], [1, 2, 3], [1, 8, 27]]), { 2: (2 - 1) * (3 - 1) * (3 - 2) });
number('Use {m:dmat(a, b, c; b, c, a; c, a, b)', det3([[2, 1, 0], [1, 0, 2], [0, 2, 1]]), { 9: (2 + 1 + 0) * ((2 * 2 + 1 * 1 + 0 * 0) - (2 * 1 + 1 * 0 + 0 * 2)) });
formula('dmat(a, a, a; 1, 2, 3; 4, 5, 7)', withLetters((v) => [[v.a, v.a, v.a], [1, 2, 3], [4, 5, 7]]), { 1: () => 1 });
// exam style
formula('Find the new entry in row 2, column 3', (v) => addMultiple(M_EXAM(v), 1, 0, -2)[1][2], { 'k-2': (v) => v.k - 2 });
formula('Hence find {m:det M} in terms of {m:k}', withLetters(M_EXAM), { '3-k': (v) => -1 - (v.k - 4) });
number('Find the value of {m:k} for which {m:M} is singular', quadraticRoot((k) => det3(M_EXAM({ k }))), { 4: quadraticRoot((k) => addMultiple(M_EXAM({ k }), 1, 0, -2)[1][2]) });
const POWERS = (v) => [1, 2, 3].map((power) => [v.a ** power, (2 * v.b) ** power, (3 * v.c) ** power]);
const BASIC = (v) => [[1, 1, 1], [v.a, v.b, v.c], [v.a ** 2, v.b ** 2, v.c ** 2]];
formula('so that {m:D=p*dmat(1, 1, 1; a, 2b, 3c; a^2, 4b^2, 9c^2)}', (v) => det3(POWERS(v)) / det3(BASIC({ a: v.a, b: 2 * v.b, c: 3 * v.c })), { 'a+2b+3c': (v) => v.a + 2 * v.b + 3 * v.c, abc: (v) => v.a * v.b * v.c });
formula('Fully factorise {m:D}. Type it like TYPED', withLetters(POWERS), { '(2b-a)(3c-a)(3c-2b)': (v) => (2 * v.b - v.a) * (3 * v.c - v.a) * (3 * v.c - 2 * v.b), '6abc(b-a)(c-a)(c-b)': (v) => 6 * v.a * v.b * v.c * (v.b - v.a) * (v.c - v.a) * (v.c - v.b) });
number('Find {m:D} when {m:a=1}, {m:b=2} and {m:c=1}', det3(POWERS({ a: 1, b: 2, c: 1 })), { '-6': (4 - 1) * (3 - 1) * (3 - 4), 72: 12 * 3 * 2 * 1 });
const SYMMETRIC_SIX = (v) => [[v.x, 6, 6], [6, v.x, 6], [6, 6, v.x]];
formula('Find {m:p}. Type it like TYPED', (v) => SYMMETRIC_SIX(v).reduce((total, row) => total + row[0], 0), { 'x+6': (v) => v.x + 6 });
formula('Hence fully factorise {m:D}. Type it like TYPED', withLetters(SYMMETRIC_SIX), { '(x+12)(x+6)^2': (v) => (v.x + 12) * (v.x + 6) ** 2 });
list('Solve {m:D=0}', integerRootsOf((x) => det3(SYMMETRIC_SIX({ x }))), { '12, -6': [12, -6] });
// exam question 4: D has rows (1, 1, 1), (a^2, b^2, c^2), (2a, 2b, 2c)
const TWICE = (v) => [[2 * v.a, 2 * v.b, 2 * v.c], [1, 1, 1], [v.a ** 2, v.b ** 2, v.c ** 2]];
const ROW_ONE_OUT = (v) => [[v.a, v.b, v.c], [1, 1, 1], [v.a ** 2, v.b ** 2, v.c ** 2]];
const constantRatio = (top, bottom) => { const ratios = LETTER_SETS.map((v) => det3(top(v)) / det3(bottom(v))); assert.ok(ratios.every((ratio) => close(ratio, ratios[0])), 'the ratio is the same for every choice of the letters'); return ratios[0]; };
number('Find {m:p}. Type only the number', constantRatio(TWICE, ROW_ONE_OUT), { 8: 2 ** 3 });
number('Find {m:q}. Type only the number', constantRatio(ROW_ONE_OUT, BASIC), { 1: 1 });
formula('Hence fully factorise {m:D}. Type it like TYPED', withLetters(TWICE), { '2(b-a)(c-a)(c-b)': (v) => 2 * (v.b - v.a) * (v.c - v.a) * (v.c - v.b), '-(b-a)(c-a)(c-b)': (v) => -(v.b - v.a) * (v.c - v.a) * (v.c - v.b) });

// ---- every multiple-choice claim, in the order the page lists the options (the correct option first). null = a claim in words only ----
const MC_CHECKS = [];
const mc = (fragment, claims) => MC_CHECKS.push({ fragment, claims });
const BASE_ROWS = [[2, 3, 1], [4, 6, 5], [7, 2, 9]];
const valueAfter = (rows, apply) => det3(apply(rows));
const SAMPLE = det3(BASE_ROWS);
{
  const changesValue = (apply) => !close(valueAfter(BASE_ROWS, apply), SAMPLE);
  mc('Which of these changes to a determinant changes its value?', [
    changesValue((m) => addMultiple(scaleRow(m, 2, 2), 2, 0, 1)), // R_3 -> 2R_3 + R_1
    changesValue((m) => addMultiple(addMultiple(m, 0, 2, -3), 0, 1, 1)), // R_1 -> R_1 - 3R_3 + R_2
    changesValue((m) => addMultiple(addMultiple(m, 1, 0, 4), 1, 2, -2)), // R_2 -> R_2 + 4R_1 - 2R_3
  ]);
}
{
  const afterSwapAndChange = det3(addMultiple(swapRows(diagonalMatrix(5, 1, 1), 0, 1), 0, 1, -2));
  mc('Two rows are swapped, and then', [close(afterSwapAndChange, -5), close(afterSwapAndChange, 5), close(afterSwapAndChange, -15)]);
}
mc('Which expression is equal to {m:dmat(2, 4, 6; 1, 5, 9; 3, 2, 7)}', (() => {
  const original = det3([[2, 4, 6], [1, 5, 9], [3, 2, 7]]);
  const inner = det3([[1, 2, 3], [1, 5, 9], [3, 2, 7]]);
  return [close(2 * inner, original), close(inner, original), close(inner / 2, original)];
})());
mc('Which is the value of {m:dmat(x, 2x, 3x; 4, 5, 6; 7, 8, 9)}', [LETTER_SETS.every((v) => close(det3([[v.x, 2 * v.x, 3 * v.x], [4, 5, 6], [7, 8, 9]]), 0)), LETTER_SETS.every((v) => close(det3([[v.x, 2 * v.x, 3 * v.x], [4, 5, 6], [7, 8, 9]]), v.x)), LETTER_SETS.every((v) => close(det3([[v.x, 2 * v.x, 3 * v.x], [4, 5, 6], [7, 8, 9]]), 6 * v.x))]);
mc('which sign goes with the entry in row 2, column 3', [(-1) ** (2 + 3) === -1, (-1) ** (2 + 3) === 1, null]);
mc('is to have zeros made below the 1 in column 1', (() => {
  const original = [[1, 5, 2], [4, 3, 7], [6, 1, 8]];
  const clears = (secondFactor, thirdFactor) => addMultiple(addMultiple(original, 1, 0, secondFactor), 2, 0, thirdFactor).every((row, index) => index === 0 || row[0] === 0);
  return [clears(-4, -6), clears(4, 6), clears(-1, -1)];
})());
mc('Why is {m:(a-b)} a factor', [null, null, null]);
mc('What else is there?', (() => {
  const full = (v) => det3([0, 2, 3].map((power) => [v.a ** power, v.b ** power, v.c ** power]));
  const three = (v) => (v.a - v.b) * (v.b - v.c) * (v.c - v.a);
  return [LETTER_SETS.every((v) => close(full(v) / three(v), v.a * v.b + v.b * v.c + v.c * v.a)), LETTER_SETS.every((v) => close(full(v) / three(v), full(LETTER_SETS[0]) / three(LETTER_SETS[0]))), LETTER_SETS.every((v) => close(full(v) / three(v), v.a + v.b + v.c))];
})());
mc('What is the best first step?', [null, null, null]);
mc('What is {m:dmat(x+2, 2, 2; 2, x+2, 2; 2, 2, x+2)}?', (() => {
  const full = (v) => det3([[v.x + 2, 2, 2], [2, v.x + 2, 2], [2, 2, v.x + 2]]);
  return [sameFunction((v) => full(v), (v) => v.x ** 2 * (v.x + 6)), sameFunction((v) => full(v), (v) => v.x * (v.x + 6) ** 2), sameFunction((v) => full(v), (v) => v.x ** 2 * (v.x + 4))];
})());
mc('A determinant equals {m:k(x+1)(x-3)(x-5)}', (() => {
  const product = (x) => (x + 1) * (x - 3) * (x - 5);
  const allZero = (values) => values.every((x) => product(x) === 0);
  return [allZero([-1, 3, 5]), allZero([1, -3, -5]), allZero([-1, -3, -5])];
})());
mc('For which values of {m:x} is {m:dmat(1, x, x^2; 1, 4, 16; 1, 5, 25)} zero', (() => {
  const value = (x) => det3([[1, x, x * x], [1, 4, 16], [1, 5, 25]]);
  const allZero = (values) => values.every((x) => value(x) === 0);
  return [allZero([4, 5]), allZero([16, 25]), allZero([-4, -5])];
})());
mc('Ana says', [det3([[2, 4, 2], [4, 2, 6], [2, 6, 4]]) === 8 * det3([[1, 2, 1], [2, 1, 3], [1, 3, 2]]) && det3([[1, 2, 1], [2, 1, 3], [1, 3, 2]]) === -4 && det3([[2, 4, 2], [4, 2, 6], [2, 6, 4]]) === -32, null, null]);
mc('Ben says', [det3([[0, 1, 2], [1, 3, 4], [2, 0, 1]]) === -5 && det3([[1, 3, 4], [0, 1, 2], [2, 0, 1]]) === 5, null, null]);
mc('Cleo says', [det3([[1, 2, 3], [2, 7, 4], [1, 0, 5]]) === 2 && det3([[1, 2, 3], [0, 6, -4], [1, 0, 5]]) === 4 && det3(addMultiple(scaleRow([[1, 2, 3], [2, 7, 4], [1, 0, 5]], 1, 2), 1, 0, -4)) === 4, null, null]);
mc('Dan says', [LETTER_SETS.every((v) => close(det3(BASIC(v)), (v.b - v.a) * (v.c - v.a) * (v.c - v.b))), null, null]);
mc('Eve says', [sameFunction(withLetters((v) => [[v.x + 2, 1, 1], [1, v.x + 2, 1], [1, 1, v.x + 2]]), (v) => (v.x + 1) ** 2 * (v.x + 4)), sameFunction(withLetters((v) => [[v.x + 2, 1, 1], [1, v.x + 2, 1], [1, 1, v.x + 2]]), (v) => (v.x + 1) * (v.x + 3)), sameFunction(withLetters((v) => [[v.x + 2, 1, 1], [1, v.x + 2, 1], [1, 1, v.x + 2]]), (v) => (v.x + 1) * (v.x + 4) ** 2)]);
mc('Which row operation leaves the value of a determinant unchanged?', (() => {
  const unchanged = (apply) => close(det3(apply(BASE_ROWS)), SAMPLE);
  return [unchanged((m) => addMultiple(m, 1, 0, -3)), unchanged((m) => addMultiple(scaleRow(m, 1, 3), 1, 0, -1)), unchanged((m) => swapRows(m, 0, 1))];
})());

// ================= the tests =================
const keysOf = (question) => question.keys;
const numbersIn = (key) => key.match(/\d+\/\d+|\d+(?:\.\d+)?/g) ?? [];
const mentionsValue = (message, wrongKey) => numbersIn(wrongKey).every((found) => message.includes(found));
const numbersTyped = (text) => (text.match(/-?\d+(?:\.\d+)?/g) ?? []).map(Number).sort((first, second) => first - second);
const sameList = (first, second) => first.length === second.length && first.every((value, index) => close(value, second[index], 1e-9));
const wrongFor = (question, wrongKey) => question.wrongs.find((wrong) => wrong.values.includes(wrongKey));

test('the cofactor expansion used here agrees with the six-term formula, and the three row rules hold', () => {
  for (const letters of LETTER_SETS) {
    const m = [[letters.a, letters.b, letters.c], [letters.x, letters.k, 2], [1, letters.a * 2, letters.c - 1]];
    assert.ok(close(det3(m), permutationDet3(m)), 'the two formulas agree');
    assert.ok(close(det3(swapRows(m, 0, 2)), -det3(m)), 'a swap of two rows changes the sign');
    assert.ok(close(det3(addMultiple(m, 1, 0, letters.k)), det3(m)), 'adding a multiple of another row changes nothing');
    assert.ok(close(det3(scaleRow(m, 1, letters.b)), letters.b * det3(m)), 'multiplying one row multiplies the determinant');
    assert.ok(close(det3(scaleAll(m, letters.a)), letters.a ** 3 * det3(m)), 'multiplying every entry by k multiplies by k cubed');
    assert.ok(close(det3(transpose(m)), det3(m)), 'rows and columns behave the same way');
    assert.equal(det3([m[0], m[1], m[0]]), 0, 'two equal rows give zero');
  }
});

test('every typed question has a truth in the table, and the keys are that truth', () => {
  assert.equal(CHECKS.length, typed.length, 'every typed question is in the table, in page order');
  CHECKS.forEach((check, index) => {
    const question = typed[index];
    const label = `question ${index + 1} (${check.fragment})`;
    const text = question.text.replace(/<span class="typed">[^<]*<\/span>/g, 'TYPED');
    assert.ok(plain(text).includes(check.fragment), `${label}: the table is about the question on the page`);
    assert.ok(question.keys.length > 0, `${label}: has keys`);
    const truth = typeof check.truth === 'function' && check.kind === 'number' ? check.truth() : check.truth;
    if (check.kind === 'number') {
      for (const key of question.keys) assert.ok(close(compile(key)({}), truth, 1e-9), `${label}: key ${key} is ${truth}`);
    } else if (check.kind === 'list') {
      for (const key of question.keys) assert.ok(sameList(numbersTyped(key), truth), `${label}: key ${key} is the values ${truth}`);
    } else {
      assert.equal(question.mode, 'exact', `${label}: a formula is marked in exact mode`);
      for (const key of question.keys) {
        const typedFunction = compile(key);
        assert.ok(sameFunction(typedFunction, check.truth), `${label}: ${key} is the same function as the determinant`);
      }
    }
  });
});

test('every wrong answer is a named slip with its own value, never also a right answer', () => {
  CHECKS.forEach((check, index) => {
    const question = typed[index];
    const label = `question ${index + 1} (${check.fragment})`;
    assert.equal(question.wrongs.length, Object.keys(check.slips).length, `${label}: every wrong-answer message is in the table, and every slip has a message`);
    const truth = typeof check.truth === 'function' && check.kind === 'number' ? check.truth() : check.truth;
    for (const [wrongKey, slip] of Object.entries(check.slips)) {
      const wrong = wrongFor(question, wrongKey);
      assert.ok(wrong, `${label}: a message for ${wrongKey}`);
      assert.ok(mentionsValue(wrong.message, wrongKey), `${label}: the message for ${wrongKey} states its value`);
      assert.ok(wrong.message.length > 40, `${label}: the message for ${wrongKey} says what went wrong`);
      for (const value of wrong.values) {
        assert.ok(!matches(value, question.keys, question.mode), `${label}: ${value} is not also a right answer`);
        if (check.kind === 'number') {
          assert.ok(close(compile(value)({}), slip, 1e-9), `${label}: the slip ${value} is ${slip}`);
          assert.ok(!close(slip, truth, 1e-9), `${label}: the slip ${value} differs from the truth`);
        } else if (check.kind === 'list') {
          assert.ok(sameList(numbersTyped(value), [...slip].sort((first, second) => first - second)), `${label}: the slip ${value} is the values ${slip}`);
          assert.ok(!sameList(numbersTyped(value), truth), `${label}: the slip differs from the truth`);
        } else {
          const slipFunction = typeof slip === 'function' ? slip : slip.fn;
          assert.ok(sameFunction(compile(value), slipFunction), `${label}: the slip ${value} is the stated function`);
          if (typeof slip === 'function') assert.ok(!LETTER_SETS.every((letters) => close(slipFunction(letters), check.truth(letters), 1e-9)), `${label}: the slip ${wrongKey} is not the determinant`);
          else assert.ok(sameFunction(slipFunction, check.truth), `${label}: ${wrongKey} has the right value but is not fully factorised`);
        }
      }
    }
  });
});

test('some slips tell a story that the numbers confirm', () => {
  // the slip 12 in "a determinant equals k(x-1)(x-2)(x-3)": 18 times 6 is 108, not the value k
  assert.equal(18 * 6, 108);
  // dmat(2,4,6;1,3,5;7,9,k) is 2k-22, which is -4 at k = 9 (the wrong answer says so)
  assert.equal(det3([[2, 4, 6], [1, 3, 5], [7, 9, 9]]), -4);
  // the three pieces of the expansion of the row-proportional determinant are 168, -110 and -58
  assert.deepEqual(topPieces(rowPieces), [168, -110, -58]);
  // dmat(1,1,1;1,2,c;1,4,c^2) is (c-1)(c-2) so equal to 6 gives c^2-3c-4 = 0
  for (const c of [4, -1]) assert.equal(det3([[1, 1, 1], [1, 2, c], [1, 4, c * c]]), 6);
  // the wrong values 7 and 8 come from setting each bracket equal to 6
  assert.equal(7 - 1, 6);
  assert.equal(8 - 2, 6);
  // the row total of dmat(a+3,a,a;...) is 3a+3, and the other two entries leave 3 times 3
  for (const { a } of LETTER_SETS) assert.ok(close(det3([[a + 3, a, a], [a, a + 3, a], [a, a, a + 3]]), 9 * (3 * a + 3)));
  // y = 5 - x: the values of y are 2 and -4, so x is 3 and 9
  assert.deepEqual([2, -4].map((y) => 5 - y), [3, 9]);
});

test('typed answers are accepted in their other written forms', () => {
  assert.ok(matches('5 or 2', ['2, 5', '5, 2', '2 or 5', '5 or 2'], 'value'));
  assert.ok(matches('(x-2)^2(x+4)', findKeys('(x+4)(x-2)^2;(x+4)(x-2)(x-2)'), 'exact'));
  assert.ok(matches('(x+4)(x-2)(x-2)', findKeys('(x+4)(x-2)^2;(x+4)(x-2)(x-2)'), 'exact'));
  assert.ok(!matches('x^3-12x+16', findKeys('(x+4)(x-2)^2;(x+4)(x-2)(x-2)'), 'exact'), 'an expanded form is not accepted for a factorisation');
  assert.ok(matches('c b a', ['abc'], 'exact'));
});
function findKeys(joined) { return joined.split(';'); }

test('every multiple-choice question has one true option, and every other option is false', () => {
  assert.equal(MC_CHECKS.length, choices.length, 'every multiple-choice question is in the table, in page order');
  MC_CHECKS.forEach((check, index) => {
    const question = choices[index];
    assert.ok(readableText(question).includes(check.fragment.replace(/<[^>]*>/g, '')) || question.text.includes(check.fragment), `${check.fragment}: the table is about question ${index + 1}`);
    assert.equal(question.options.length, check.claims.length, `${check.fragment}: one claim per option`);
    assert.equal(question.options.filter((option) => option.isCorrect).length, 1, `${check.fragment}: one correct option`);
    assert.ok(question.options[0].isCorrect, `${check.fragment}: the correct option is written first (the page shuffles them)`);
    check.claims.forEach((claim, position) => {
      if (position === 0) assert.notEqual(claim, false, `${check.fragment}: the correct option is true`);
      else assert.notEqual(claim, true, `${check.fragment}: option ${position} is false`);
    });
    const texts = question.options.map((option) => plain(option.html));
    assert.equal(new Set(texts).size, texts.length, `${check.fragment}: no two options are the same`);
    const longest = Math.max(...texts.map((text) => text.length));
    assert.ok(texts[0].length < longest || texts.filter((text) => text.length === longest).length > 1, `${check.fragment}: the correct option is not the longest`);
  });
});

test('every wrong option explains why it is wrong in plain text', () => {
  for (const question of choices) {
    for (const option of question.options.filter((candidate) => !candidate.isCorrect)) {
      assert.ok(option.why && option.why.length >= 40, `${readableText(question).slice(0, 50)}: a reason of at least 40 characters`);
      assert.ok(!/[{}<>^_=]/.test(option.why), `${readableText(question).slice(0, 50)}: the reason is plain text`);
    }
  }
});

test('the claims in the proof questions are true: tested with numbers', () => {
  for (const v of LETTER_SETS) {
    // equal rows give zero, and adding k times row 1 to row 2 changes nothing (the proofs in "prove it")
    const m = [[v.a, v.b, v.c], [v.x, v.k, 2], [3, v.a - 1, v.b]];
    assert.equal(det3([m[0], m[0], m[2]]), 0);
    assert.ok(close(det3(addMultiple(m, 1, 0, v.k)), det3(m)));
    // det(kA) = k^3 det A
    assert.ok(close(det3(scaleAll(m, v.k)), v.k ** 3 * det3(m)));
    // the 3 by 3 determinant with entries x, x+1, ... x+8 is zero
    const arithmetic = [[v.x, v.x + 1, v.x + 2], [v.x + 3, v.x + 4, v.x + 5], [v.x + 6, v.x + 7, v.x + 8]];
    assert.ok(close(det3(arithmetic), 0));
    assert.ok(close(det3(addMultiple(addMultiple(transpose(arithmetic), 1, 0, -1), 2, 0, -2)) , det3(transpose(arithmetic))));
    // the third column minus the first is twice the second column minus the first
    for (const row of arithmetic) assert.equal(row[2] - row[0], 2 * (row[1] - row[0]));
  }
});

test('every exam-style show-that part is true', () => {
  // Q1(d): doubling row 2 doubles the determinant, det N = 2(k-5), which is zero at k = 5
  for (const v of LETTER_SETS) assert.ok(close(det3(scaleRow(M_EXAM(v), 1, 2)), 2 * v.k - 10));
  // Q2(d): for a, 2b, 3c = n-1, n, n+1 the determinant is 2n(n-1)(n+1)
  for (const n of [-3, 2, 5, 10.5]) assert.ok(close(det3(POWERS({ a: n - 1, b: n / 2, c: (n + 1) / 3 })), 2 * n * (n - 1) * (n + 1)));
  // Q3(d): for x > 6 each factor is positive
  for (const x of [6.01, 7, 10, 100]) assert.ok(det3(SYMMETRIC_SIX({ x })) > 0 && x + 12 > 18 && (x - 6) > 0);
  // Q4(d): D is zero exactly when two of a, b, c are equal, and its value is -2(b-a)(c-a)(c-b)
  for (const [a, b, c] of [[1, 1, 3], [2, 5, 2], [4, 7, 7], [1, 2, 3], [-1, 4, 6]]) {
    const value = det3(TWICE({ a, b, c }));
    assert.equal(value + 0, -2 * (b - a) * (c - a) * (c - b) + 0);
    assert.equal(value === 0, a === b || a === c || b === c, `a, b, c = ${a}, ${b}, ${c}`);
  }
});

test('every worked example and result stated in a lesson is true', () => {
  // lesson 4: the three-factor Vandermonde-type results
  for (const v of LETTER_SETS) {
    assert.ok(close(det3([[1, v.a, v.a ** 2], [1, v.b, v.b ** 2], [1, v.c, v.c ** 2]]), (v.a - v.b) * (v.b - v.c) * (v.c - v.a)));
    assert.ok(close(det3(BASIC(v)), (v.b - v.a) * (v.c - v.a) * (v.c - v.b)));
    assert.ok(close(det3([[1, v.a, v.a ** 2], [1, v.b, v.b ** 2], [1, v.c, v.c ** 2]]), v.b * v.c ** 2 - v.b ** 2 * v.c - v.a * v.c ** 2 + v.a * v.b ** 2 + v.a ** 2 * v.c - v.a ** 2 * v.b), 'the six terms in full');
    assert.ok(close(det3([[1, 1, 1], [v.a, v.b, v.c], [v.a ** 3, v.b ** 3, v.c ** 3]]), (v.b - v.a) * (v.c - v.a) * (v.c - v.b) * (v.a + v.b + v.c)));
    assert.ok(close(det3([[1, 1, 1], [v.a, v.b, v.c], [v.b * v.c, v.c * v.a, v.a * v.b]]), (v.a - v.b) * (v.b - v.c) * (v.c - v.a)));
    assert.ok(close(det3([[1, v.a, v.b + v.c], [1, v.b, v.c + v.a], [1, v.c, v.a + v.b]]), 0));
    assert.ok(close(det3([[v.x, 2, 1], [v.x ** 2, 4, 1], [v.x ** 3, 8, 1]]), -2 * v.x * (v.x - 1) * (v.x - 2)));
    assert.ok(close(det3([[v.x, 3, 1], [v.x ** 2, 9, 1], [v.x ** 3, 27, 1]]), -6 * v.x * (v.x - 1) * (v.x - 3)));
    // lesson 5
    assert.ok(close(det3([[v.x, 3, 3], [3, v.x, 3], [3, 3, v.x]]), (v.x + 6) * (v.x - 3) ** 2));
    assert.ok(close(det3([[1 + v.x, 1, 1], [1, 1 + v.x, 1], [1, 1, 1 + v.x]]), v.x ** 2 * (v.x + 3)));
    assert.ok(close(det3([[v.a, v.b, v.c], [v.b, v.c, v.a], [v.c, v.a, v.b]]), (v.a + v.b + v.c) * (v.a * v.b + v.b * v.c + v.c * v.a - v.a ** 2 - v.b ** 2 - v.c ** 2)));
    assert.ok(close(det3([[v.a, v.b, v.c], [v.a ** 2, v.b ** 2, v.c ** 2], [1, 1, 1]]), (v.b - v.a) * (v.c - v.a) * (v.c - v.b)));
    assert.ok(close(det3([[v.a + 2, v.a, v.a], [v.a, v.a + 2, v.a], [v.a, v.a, v.a + 2]]), 4 * (3 * v.a + 2)));
    assert.ok(close(det3([[v.x + 2, 2, 2], [2, v.x + 2, 2], [2, 2, v.x + 2]]), v.x ** 2 * (v.x + 6)));
    assert.ok(close(det3([[v.x, 2, 2], [2, v.x, 2], [2, 2, v.x]]), (v.x + 4) * (v.x - 2) ** 2));
  }
  // lesson 5: the eigenvalue example, 4 - x = y gives x = 3 and 6
  assert.deepEqual(integerRootsOf((x) => det3([[4 - x, 1, 1], [1, 4 - x, 1], [1, 1, 4 - x]])), [3, 6]);
  // lesson 3: the worked numbers
  assert.equal(det3([[2, 0, 1], [3, 5, 0], [1, 4, 6]]), 67);
  assert.equal(det3([[1, 2, 3], [4, 5, 6], [7, 8, 10]]), -3);
  assert.equal(det3([[2, 5, 7], [0, 3, 4], [0, 0, 6]]), 36);
  assert.equal(det3([[4, 1, 7], [5, 1, 9], [6, 1, 8]]), 3);
  assert.equal(det3([[2, 1, 3], [4, 5, 2], [6, 4, 9]]), 8);
  assert.equal(det3([[2, 1, 4], [3, 2, 5], [5, 3, 9]]), 0);
  assert.equal(det3([[1, 3, 2], [3, 10, 1], [2, 5, 7]]), -2);
  assert.equal(quadraticRoot((k) => det3([[1, 2, 3], [2, 5, 4], [3, 7, k]])), 7);
  // flip it: the worked unknowns
  assert.deepEqual(integerRootsOf((k) => det3([[1, 1, 1], [1, 3, k], [1, 9, k * k]])), [1, 3]);
  assert.equal(quadraticRoot((k) => det3([[1, 2, 3], [4, 5, 6], [7, 8, k]])), 9);
  assert.deepEqual(integerRootsOf((x) => det3([[x, 2, 2], [2, x, 2], [2, 2, x]])), [-4, 2]);
  assert.equal(30 / ((4 - 1) * (4 - 2) * (4 - 3)), 5);
  // lesson 2: the worked numbers
  assert.equal(det3([[3, 6, 9], [1, 4, 2], [2, 5, 7]]), 9);
  assert.equal(det3([[2, 5, 1], [4, 0, 3], [6, 5, 2]]), 40);
  assert.equal(det3([[2, 4, 6], [3, 9, 3], [1, 5, 7]]), 60);
  assert.equal(det3([[2, 4, 6], [4, 2, 8], [6, 10, 2]]), 176);
  assert.equal(det3([[4, 8, 12], [2, 1, 5], [3, 0, 2]]), 60);
  // lesson 1: the column changes to M
  assert.equal(det3([[2, 1, 3], [1, 3, 2], [4, 0, 1]]), -23);
  assert.equal(det3([[2, -1, 3], [1, 2, 2], [4, -4, 1]]), -23);
  assert.equal(det3([[1, 2, 3], [3, 1, 2], [0, 4, 1]]), 23);
  // lesson 1: the box area
  assert.equal(det2([[3, 1], [1, 2]]), 5);
  assert.equal(det2([[3, -2], [1, 1]]), 5);
});

test('the two figures show boxes of the same area, 5, and say so', () => {
  const area = (corners) => Math.abs(corners.reduce((total, [x, y], at) => { const [nextX, nextY] = corners[(at + 1) % corners.length]; return total + (x * nextY - nextX * y); }, 0)) / 2;
  const before = FIGURES['determinant-factorisation-before']();
  const after = FIGURES['determinant-factorisation-after']();
  for (const picture of [before, after]) assert.ok(picture.includes('<svg') && picture.includes('<title') && picture.includes('<desc'));
  assert.equal(area([[0, 0], [3, 1], [4, 3], [1, 2]]), 5);
  assert.equal(area([[0, 0], [3, 1], [1, 2], [-2, 1]]), 5);
  assert.ok(before.includes('(4, 3)') && before.includes('The area of the box is 5'));
  assert.ok(after.includes('(-2, 1)') && after.includes('the same area, 5'));
  assert.ok(Object.keys(FIGURES).every((id) => id.startsWith('determinant-factorisation')), 'every figure id starts with the topic id');
});

// ---- working that is numbers only must add up as written ----
function splitTopLevel(text, separator) {
  const parts = [];
  let depth = 0;
  let start = 0;
  for (let at = 0; at < text.length; at += 1) {
    if (text[at] === '(') depth += 1;
    else if (text[at] === ')') depth -= 1;
    else if (text[at] === separator && depth === 0) { parts.push(text.slice(start, at)); start = at + 1; }
  }
  parts.push(text.slice(start));
  return parts;
}
/** A side of a line of working as a number or a tuple of numbers, or null when it has letters in it. */
function evaluateSide(side) {
  let text = side.trim();
  // a determinant of numbers is replaced by its value
  for (;;) {
    const found = /dmat\(([^()]*)\)/.exec(text);
    if (!found) break;
    const rows = found[1].split(';').map((row) => row.split(',').map((entry) => entry.trim()));
    if (rows.some((row) => row.some((entry) => /[a-z]/.test(entry) || entry === ''))) return null;
    const values = rows.map((row) => row.map((entry) => compile(entry)({})));
    if (values.length === 2 && values.every((row) => row.length === 2)) text = text.replace(found[0], `(${det2(values)})`);
    else if (values.length === 3 && values.every((row) => row.length === 3)) text = text.replace(found[0], `(${det3(values)})`);
    else return null;
  }
  if (/[a-z]/i.test(text) || text.includes('->') || text.includes(';')) return null;
  const tuple = /^\((.*)\)$/.exec(text);
  if (tuple && splitTopLevel(tuple[1], ',').length > 1) return splitTopLevel(tuple[1], ',').map((entry) => compile(entry)({}));
  if (text.includes(',')) return null;
  return compile(text)({});
}
test('every line of working made of numbers adds up as written', () => {
  let checked = 0;
  for (const found of SOURCE.matchAll(/\{m:((?:[^{}]|\{[^{}]*\})*)\}/g)) {
    const sides = found[1].split('=');
    if (sides.length < 2) continue;
    if (sides.some((side) => /[<>]/.test(side))) continue;
    const values = sides.map((side) => { try { return evaluateSide(side); } catch { return null; } });
    if (values.some((value) => value === null)) continue;
    checked += 1;
    values.slice(1).forEach((value) => {
      const same = Array.isArray(value) ? Array.isArray(values[0]) && sameList(value, values[0]) : !Array.isArray(values[0]) && close(value, values[0], 1e-9);
      assert.ok(same, `the working does not add up: ${found[1]}`);
    });
  }
  assert.ok(checked > 60, `many lines of numeric working are checked (${checked})`);
});

test('the page has the planned shape: questions, check sets, help and mark schemes', () => {
  assert.equal(choices.length, 18, 'multiple-choice questions');
  assert.equal(written.length, 8, 'written show-that questions');
  assert.equal(typed.length, 56, 'typed questions');
  for (const question of QUESTIONS) {
    assert.ok(question.ladderSteps >= 2, `${readableText(question).slice(0, 60)}: a help ladder of at least two steps`);
    assert.ok(question.block.includes('class="solution"'), `${readableText(question).slice(0, 60)}: a solution`);
  }
  for (const question of typed) assert.ok(question.wrongs.length >= 1, `${readableText(question).slice(0, 60)}: at least one wrong-answer message`);
  const countUnder = (heading) => QUESTIONS.filter((question) => question.heading === heading).length;
  for (const heading of ['row and column operations', 'taking out common factors', 'making zeros and expanding', 'spotting factors', 'fully factorising']) assert.ok(countUnder(`Check your knowledge: ${heading}`) >= 7, `${heading}: at least 7 questions`);
  assert.equal(countUnder('Warm-up: what do you remember?'), 5);
  assert.equal(countUnder('Check your knowledge: prove it'), 4);
  assert.equal(countUnder('Check your knowledge: flip it'), 7);
  assert.equal(countUnder('Spot the mistake'), 5);
  assert.equal(countUnder('Check your knowledge: mixed review'), 10);
  assert.equal(countUnder('Exam style'), 16);
  assert.equal((SOURCE.match(/<div class="worked faded">/g) ?? []).length, 5, 'one faded example in each lesson');
  assert.equal((SOURCE.match(/<div class="worked">/g) ?? []).length >= 25, true, 'at least 25 worked examples');
});

test('the exam-style questions have four ten-mark questions, each part with a matching mark scheme', () => {
  const examParts = QUESTIONS.filter((question) => question.heading === 'Exam style');
  for (let at = 0; at < examParts.length; at += 4) {
    const total = examParts.slice(at, at + 4).reduce((sum, part) => sum + part.marks, 0);
    assert.equal(total, 10, `exam question ${at / 4 + 1} is worth 10 marks`);
  }
  assert.equal((SOURCE.match(/<h3>Question \d \(10 marks\)<\/h3>/g) ?? []).length, 4);
  for (const part of QUESTIONS.filter((question) => question.block.includes('class="markscheme"'))) {
    const scheme = /<ul class="markscheme">([\s\S]*?)<\/ul>/.exec(part.block)[1];
    assert.equal((scheme.match(/<li><b>(?:M|A|B)1<\/b>/g) ?? []).length, part.marks, `${readableText(part).slice(0, 60)}: one mark-scheme line per mark`);
  }
  assert.equal(QUESTIONS.filter((question) => question.type === 'show' && question.heading === 'Exam style').length, 4);
  assert.equal(written.length - 4, QUESTIONS.filter((question) => question.heading === 'Check your knowledge: prove it').length, 'the other written questions are in prove it');
});

test('the page wording follows the house style', () => {
  const words = plain(SOURCE.replace(/\{m:[^}]*\}/g, ' '));
  // "the top row" names a row of a determinant and is allowed; the parts of a fraction are the numerator and the denominator
  assert.ok(!/\b(?:top|bottom) (?:of|number)\b/i.test(words), 'no "top" or "bottom" for the parts of a fraction');
  for (const banned of ['simply', 'obviously', 'easy', 'clearly']) assert.ok(!new RegExp(`\\b${banned}\\b`, 'i').test(words), `the page does not say "${banned}"`);
  assert.ok(/^[\x00-\x7f]*$/.test(SOURCE), 'the page source is plain ASCII');
  assert.ok(!/href="https?:/.test(SOURCE) && !/src="https?:/.test(SOURCE), 'no outside links or files');
  assert.ok(!/data-say/.test(SOURCE), 'no data-say attributes');
  assert.ok(!new RegExp(['Wri', 'ght', 'Maths'].join(''), 'i').test(SOURCE), 'the page never names the sister site');
  assert.ok(!/\b(?:AQA|OCR|Edexcel|MEI)\b/.test(SOURCE), 'no exam board is named on the page');
});

test('the maths shorthand follows the rules', () => {
  const shorthand = [...SOURCE.matchAll(/\{m:((?:[^{}]|\{[^{}]*\})*)\}/g)].map((found) => found[1]);
  assert.ok(shorthand.length > 400, 'the page uses the maths shorthand');
  for (const text of shorthand) {
    assert.ok(text.length <= 130, `at most 130 characters: ${text}`);
    assert.ok(!/\bint\(/.test(text), `no integral on this page: ${text}`);
    assert.ok(!/!=/.test(text), `no "!=" on this page: ${text}`);
    assert.ok(!/\bsin\^-1|\barcsin|\bsin\^\(-1\)/.test(text), `no inverse functions on this page: ${text}`);
    for (const equation of text.split(/[,;]/)) {
      const sides = equation.split('=');
      if (sides.length === 2) assert.notEqual(sides[0].trim(), sides[1].trim(), `no tautology: ${text}`);
    }
  }
  assert.ok(!/(data-why|data-if)="[^"]*\{m:/.test(SOURCE), 'no shorthand inside an attribute');
  assert.ok(!/(data-why|data-if)="[^"]*>/.test(SOURCE), 'no ">" inside an attribute');
});

test('the page builds on determinants and nothing else, and the topic row is in place', () => {
  const firstKeyBox = /<div class="key">([\s\S]*?)<\/div>/.exec(SOURCE)[1];
  assert.deepEqual([...firstKeyBox.matchAll(/href="([^"]*)"/g)].map((found) => found[1]), ['determinants.html']);
  assert.match(SOURCE, /^<main class="book strand-fp-matrices" data-calc="scientific" data-book-page="topic" data-topic="determinant-factorisation">/);
  const topics = readFileSync(join(ROOT, 'src', 'book', 'further', 'topics.mjs'), 'utf8');
  assert.match(topics, /t\('determinant-factorisation', 'Factorising determinants', 'matrices', 3, \['determinants'\]/);
  const extras = readFileSync(join(ROOT, 'src', 'book', 'further', 'topics', 'determinant-factorisation.mjs'), 'utf8');
  assert.ok(/^[\x00-\x7f]*$/.test(extras), 'the extras file is plain ASCII');
  assert.match(extras, /factorise determinant/);
  const figures = readFileSync(join(ROOT, 'src', 'book', 'further', 'figures', 'determinant-factorisation.mjs'), 'utf8');
  assert.ok(/^[\x00-\x7f]*$/.test(figures), 'the figures file is plain ASCII');
  assert.match(SOURCE, /\{fig:determinant-factorisation-before\}/);
  assert.match(SOURCE, /\{fig:determinant-factorisation-after\}/);
  assert.match(SOURCE, /data-checklist="determinant-factorisation"/);
});

// ---- no two worked examples or questions are about the same determinant ----
// Each worked example is identified by the problem it sets and each question by its text; the determinants written as dmat(...) in
// them are compared with the spaces taken out. The same determinant may appear twice only where the page means it to, and every
// such reuse is listed here with the reason.
const DELIBERATE_REUSE = {
  // the Vandermonde result is quoted in many questions as the fact to use: it is given, not asked
  'dmat(1,1,1;a,b,c;a^2,b^2,c^2)': 'the result of section 4, quoted as a given in several questions',
  // the cyclic determinant is worked in section 5, and a later question gives the result and asks for a number
  'dmat(a,b,c;b,c,a;c,a,b)': 'section 5 worked example, then quoted as a given in a mixed-review question',
  'dmat(1,1,1;a,b,c;a^3,b^3,c^3)': 'section 4 worked example, then quoted as a given in a mixed-review question',
  // the letter-as-factor example says it uses the numbers from the first example and reuses its remaining determinant on purpose
  'dmat(1,2,3;1,4,2;2,5,7)': 'section 2: the letter-as-factor example reuses the first example, as it says',
  // the example that takes a letter from every row ends on this determinant, and section 4 factorises it, as that example says
  'dmat(1,a,a^2;1,b,b^2;1,c,c^2)': 'section 2 ends on it and section 4 factorises it',
  // exam question 4, parts (a) and (b), work on the same determinant in two steps
  'dmat(a,b,c;1,1,1;a^2,b^2,c^2)': 'exam question 4, parts (a) and (b)',
};
// how many worked examples and questions each listed determinant appears in today
const REUSE_PLACES = {
  'dmat(1,1,1;a,b,c;a^2,b^2,c^2)': 5,
  'dmat(1,1,1;a,b,c;a^3,b^3,c^3)': 2,
  'dmat(1,2,3;1,4,2;2,5,7)': 2,
  'dmat(1,a,a^2;1,b,b^2;1,c,c^2)': 2,
  'dmat(a,b,c;1,1,1;a^2,b^2,c^2)': 2,
  'dmat(a,b,c;b,c,a;c,a,b)': 2,
};
test('no two worked examples or questions are about the same determinant, except where listed', () => {
  const items = [
    // a worked example is its whole block: the problem and every step
    ...SOURCE.split(/(?=<div class="worked)/).filter((block) => block.startsWith('<div class="worked')).map((block) => ({ label: `worked example: ${/<h3>([^<]*)<\/h3>/.exec(block)?.[1]}`, text: block.split(/<div class="q"|<\/section>/)[0] })),
    ...QUESTIONS.map((question) => ({ label: `question: ${readableText(question).slice(0, 60)}`, text: question.text })),
  ];
  const seenIn = new Map();
  for (const item of items) {
    const forms = new Set([...item.text.matchAll(/dmat\(([^()]*)\)/g)].map((found) => found[1].replace(/\s+/g, '')));
    for (const form of forms) seenIn.set(form, [...(seenIn.get(form) ?? []), item.label]);
  }
  const repeats = [...seenIn].filter(([, labels]) => labels.length > 1).map(([form, labels]) => ({ form: `dmat(${form})`, labels }));
  const unlisted = repeats.filter(({ form }) => !(form in DELIBERATE_REUSE));
  assert.deepEqual(unlisted, [], 'a determinant is used twice without being listed as deliberate');
  for (const form of Object.keys(DELIBERATE_REUSE)) assert.ok(repeats.some((repeat) => repeat.form === form), `${form} is listed as deliberate reuse but is not reused`);
  // a listed reuse is a fixed set of places, so a new example or question that lands on the same determinant still fails
  const placesUsed = Object.fromEntries(repeats.filter(({ form }) => form in DELIBERATE_REUSE).map(({ form, labels }) => [form, labels.length]));
  assert.deepEqual(placesUsed, REUSE_PLACES, 'a deliberately reused determinant now appears in a different number of places: check the new one is meant');
});
test('each wrong Eve option message gives that option\'s value at x = 1 and the true value', () => {
  const eve = choices.find((question) => /Eve says/.test(readableText(question)));
  const trueValue = det3([[3, 1, 1], [1, 3, 1], [1, 1, 3]]);
  assert.equal(trueValue, 20);
  const valuesAtOne = [(x) => (x + 1) ** 2 * (x + 4), (x) => (x + 1) * (x + 3), (x) => (x + 1) * (x + 4) * (x + 4)].map((fn) => fn(1));
  assert.deepEqual(valuesAtOne, [20, 8, 50]);
  eve.options.forEach((option, index) => {
    if (option.isCorrect) { assert.equal(valuesAtOne[index], trueValue, 'the correct option gives the true value'); return; }
    assert.match(option.why, new RegExp(`gives ${valuesAtOne[index]}\.`), `option ${index + 1} message states its value ${valuesAtOne[index]}`);
    assert.match(option.why, new RegExp(`true value is ${trueValue},`), `option ${index + 1} message states the true value`);
  });
});
