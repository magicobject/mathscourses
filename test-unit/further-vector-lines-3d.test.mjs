// Checks for the Further Pure "Lines in 3-D" page (src/pages/courses/further-pure/vector-lines-3d.html) that a general test cannot make.
//
// Every typed answer, grid answer and multiple-choice claim is worked out again here by code that shares nothing with the page's
// method: a point on a line is a + t d; two lines are compared by solving two component equations for the two parameters and testing
// the third (or by the cross product, for parallel lines); an angle is Math.acos of the ratio, in degrees. Each question is found by a
// piece of its own wording, so the lines and numbers printed in the question are the ones used. Every wrong answer that has its own
// message is shown to be the value its named slip gives (each slip is written out again here and matched to its message by wording).
// Every sum, product, length, scalar product and column written in a hint, message, solution or mark scheme is worked out again.
// The static 3-D figures are read back and compared with the lines they stand for.
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { join } from 'node:path';
import { matches } from '../public/js/book-answer.mjs';
import { readMatrix, MAX_ENTRY_LENGTH } from '../public/js/book-answer-matrix.mjs';
import { FIGURES, LINES } from '../src/book/further/figures/vector-lines-3d.mjs';
import { withoutPushIt } from './support/further-push-it.mjs';

const ROOT = join(import.meta.dirname, '..');
const SOURCE = withoutPushIt(readFileSync(join(ROOT, 'src', 'pages', 'courses', 'further-pure', 'vector-lines-3d.html'), 'utf8')); // the optional "Push it!" questions are checked in further-push-it.test.mjs

const ENTITIES = { quot: '"', lt: '<', gt: '>', amp: '&', minus: '-', deg: 'deg', rsquo: "'", ldquo: '"', rdquo: '"', hellip: '...', middot: '.', prime: "'" };
const decode = (text) => text.replace(/&([a-z]+);/gi, (whole, name) => ENTITIES[name] ?? whole);
const plain = (text) => decode(text.replace(/<[^>]+>/g, ' ')).replace(/\s+/g, ' ').trim();
const spoken = (text) => plain(text).replace(/\{m:([^{}]*)\}/g, '$1');

// ---------------------------------------------------------------- reading the page
const QUESTIONS = SOURCE.split(/(?=<div class="q")/).filter((block) => block.startsWith('<div class="q"')).map((block) => {
  const attributes = /^<div class="q"([^>]*)>/.exec(block)?.[1] ?? '';
  const read = (name) => { const found = new RegExp(`${name}="([^"]*)"`).exec(attributes); return found ? decode(found[1]) : undefined; };
  const wrongBlock = /<ul class="wrong">([\s\S]*?)<\/ul>/.exec(block)?.[1] ?? '';
  const options = [...block.matchAll(/<li data-correct>([\s\S]*?)<\/li>|<li data-why="([^"]*)">([\s\S]*?)<\/li>/g)]
    .map((found) => (found[1] !== undefined ? { html: found[1], correct: true, why: '' } : { html: found[3], correct: false, why: decode(found[2]) }));
  return {
    block,
    type: read('data-type'),
    mode: read('data-mode') ?? 'value',
    rows: Number(read('data-rows')),
    cols: Number(read('data-cols')),
    marks: Number(read('data-marks') ?? 0),
    keys: (read('data-answers') ?? '').split(';').map((key) => key.trim()).filter(Boolean),
    wrongs: [...wrongBlock.matchAll(/<li data-if="([^"]*)">([\s\S]*?)<\/li>/g)].map((found) => ({ value: decode(found[1]).trim(), message: found[2] })),
    text: /<p class="qtext">([\s\S]*?)<\/p>/.exec(block)?.[1] ?? '',
    ladderSteps: (/<ol class="ladder">([\s\S]*?)<\/ol>/.exec(block)?.[1].match(/<li>/g) ?? []).length,
    options,
  };
});
const typed = QUESTIONS.filter((question) => question.type === undefined);
const choices = QUESTIONS.filter((question) => question.type === 'mc');
const written = QUESTIONS.filter((question) => question.type === 'show');
const gridQuestions = typed.filter((question) => question.mode === 'matrix');

// ---------------------------------------------------------------- small vector arithmetic, written for this file
const near = (a, b) => Math.abs(a - b) <= 1e-9 * Math.max(1, Math.abs(a), Math.abs(b));
const sum = (values) => values.reduce((total, x) => total + x, 0);
const dotProduct = (u, v) => { assert.equal(u.length, v.length, 'vectors of the same size'); return sum(u.map((x, i) => x * v[i])); };
const lengthOf = (u) => Math.sqrt(dotProduct(u, u));
const toDegrees = (radians) => (radians * 180) / Math.PI;
const toRadians = (degrees) => (degrees * Math.PI) / 180;
const angleBetween = (u, v) => toDegrees(Math.acos(dotProduct(u, v) / (lengthOf(u) * lengthOf(v))));
const acuteAngle = (u, v) => { const angle = angleBetween(u, v); return angle > 90 + 1e-9 ? 180 - angle : angle; };
const oneDecimal = (x) => Math.round(x * 10) / 10;
const minus = (u, v) => u.map((x, i) => x - v[i]);
const plus = (u, v) => u.map((x, i) => x + v[i]);
const scaled = (k, u) => u.map((x) => k * x);
const negated = (u) => scaled(-1, u);
const sameVector = (u, v) => u.length === v.length && u.every((x, i) => near(x, v[i]));
const keyEntry = (text) => Function(`return (${text.trim()});`)();
const keyColumn = (key) => key.split('|').map((row) => keyEntry(row));
const pointAt = (line, t) => plus(line.point, scaled(t, line.direction));
const crossProduct = (u, v) => [u[1] * v[2] - u[2] * v[1], u[2] * v[0] - u[0] * v[2], u[0] * v[1] - u[1] * v[0]];
const isMultiple = (u, v) => crossProduct(u, v).every((x) => near(x, 0));
/** Is `point` on `line`? One value of t must fit all three components. */
function isOnLine(line, point) {
  const axis = line.direction.findIndex((entry) => entry !== 0);
  const t = (point[axis] - line.point[axis]) / line.direction[axis];
  return sameVector(pointAt(line, t), point);
}
const throughPoints = (from, to) => ({ point: from, direction: minus(to, from) });
/** How two lines are related, found by solving two component equations for the two parameters and testing the third. */
function relation(first, second) {
  if (isMultiple(first.direction, second.direction)) return { kind: isOnLine(first, second.point) ? 'same' : 'parallel' };
  const gap = minus(second.point, first.point);
  for (const [i, j, k] of [[0, 1, 2], [0, 2, 1], [1, 2, 0]]) {
    // lambda d1 - mu d2 = gap, for components i and j
    const determinant = first.direction[i] * -second.direction[j] - -second.direction[i] * first.direction[j];
    if (Math.abs(determinant) < 1e-12) continue;
    const lambda = (gap[i] * -second.direction[j] - -second.direction[i] * gap[j]) / determinant;
    const mu = (first.direction[i] * gap[j] - gap[i] * first.direction[j]) / determinant;
    const thirdHolds = near(first.point[k] + lambda * first.direction[k], second.point[k] + mu * second.direction[k]);
    return thirdHolds ? { kind: 'meet', lambda, mu, point: pointAt(first, lambda) } : { kind: 'skew', lambda, mu };
  }
  throw new Error('no pair of components could be solved');
}
const lineOf = (point, direction) => ({ point, direction });
/** The line as the page prints it: r=col(1, 2, 3)+lambda col(2, -1, 4). Entries may be letters. */
const lineText = (name, point, direction, letter = 'lambda') => `${name}=col(${point.join(', ')})+${letter} col(${direction.join(', ')})`;

// ---------------------------------------------------------------- an evaluator for the page's maths shorthand
class Unreadable extends Error {}
/** A number, or a vector (an array), from numbers, + - * / ^, frac, sqrt, abs, col(...), cos and arccos (degrees) and the dot written "."; letters are unreadable. */
function evaluate(source) {
  const tokens = [];
  let rest = source.trim();
  while (rest.length > 0) {
    const found = /^(\s+|\d+(?:\.\d+)?(?:deg)?|frac|sqrt|abs|col|arccos|cos|"\."|[+\-*/^(),])/.exec(rest);
    if (!found) throw new Unreadable(rest.slice(0, 12));
    if (found[1].trim() !== '') tokens.push(found[1]);
    rest = rest.slice(found[1].length);
  }
  let position = 0;
  const peek = () => tokens[position];
  const take = () => tokens[position++];
  const expect = (token) => { if (take() !== token) throw new Unreadable(`expected ${token}`); };
  const isVector = Array.isArray;
  const isStart = (token) => token !== undefined && (/^\d/.test(token) || ['frac', 'sqrt', 'abs', 'col', 'cos', 'arccos', '('].includes(token));
  const times = (a, b) => {
    if (!isVector(a) && !isVector(b)) return a * b;
    if (isVector(a) && isVector(b)) throw new Unreadable('vector times vector');
    return isVector(a) ? a.map((x) => x * b) : b.map((x) => x * a);
  };
  function expression() {
    let value = term();
    while (peek() === '+' || peek() === '-') {
      const sign = take() === '+' ? 1 : -1;
      const next = term();
      if (isVector(value) !== isVector(next)) throw new Unreadable('mixed sum');
      value = isVector(value) ? value.map((x, i) => x + sign * next[i]) : value + sign * next;
    }
    return value;
  }
  function term() {
    let value = unary();
    for (;;) {
      if (peek() === '*') { take(); value = times(value, unary()); } else if (peek() === '/') { take(); const d = unary(); if (isVector(value) || isVector(d)) throw new Unreadable('division'); value /= d; } else if (peek() === '"."') {
        take();
        const other = unary();
        if (!isVector(value) || !isVector(other)) throw new Unreadable('dot needs vectors');
        value = dotProduct(value, other);
      } else if (isStart(peek())) value = times(value, power());
      else return value;
    }
  }
  function unary() {
    if (peek() === '-') { take(); const v = unary(); return isVector(v) ? v.map((x) => -x) : -v; }
    return power();
  }
  function power() {
    const base = atom();
    if (peek() !== '^') return base;
    take();
    const exponent = atom();
    if (isVector(base) || isVector(exponent)) throw new Unreadable('power');
    return base ** exponent;
  }
  function atom() {
    const token = take();
    if (token === undefined) throw new Unreadable('end');
    if (/^\d/.test(token)) return Number(token.replace('deg', ''));
    if (token === '(') { const v = expression(); expect(')'); return v; }
    if (token === 'frac') { expect('('); const a = expression(); expect(','); const b = expression(); expect(')'); return a / b; }
    if (token === 'sqrt') { expect('('); const a = expression(); expect(')'); return Math.sqrt(a); }
    if (token === 'abs') { expect('('); const a = expression(); expect(')'); return isVector(a) ? lengthOf(a) : Math.abs(a); }
    if (token === 'arccos') { expect('('); const a = expression(); expect(')'); return toDegrees(Math.acos(a)); }
    if (token === 'cos') { const a = atom(); return Math.cos(toRadians(a)); }
    if (token === 'col') {
      expect('(');
      const entries = [expression()];
      while (peek() === ',') { take(); entries.push(expression()); }
      expect(')');
      return entries;
    }
    throw new Unreadable(token);
  }
  const value = expression();
  if (position !== tokens.length) throw new Unreadable('left over');
  return value;
}
const sameValue = (a, b, roundedTo = 0) => (Array.isArray(a) && Array.isArray(b) ? sameVector(a, b) : !Array.isArray(a) && !Array.isArray(b) && (near(a, b) || Math.abs(a - b) <= roundedTo));
/** Two wrong options that are deliberately false (a spot-the-mistake option and a worked contradiction). */
const DELIBERATELY_FALSE = ['col(3, 6, 10)=3col(1, 2, 3)', '0=2'];

// ---------------------------------------------------------------- finding a question by its own wording, and checking it
const covered = new Set();
const nameOf = (question) => plain(question.text).slice(0, 70);
function find(snippet) {
  const hits = QUESTIONS.filter((question) => decode(question.text).includes(snippet));
  assert.equal(hits.length, 1, `"${snippet}" should find exactly one question, found ${hits.length}`);
  return hits[0];
}
/**
 * The question found by `snippet` has the key `expected` (a number, or a column for a grid), and every wrong answer it names is the value
 * of one of the `slips` (a regular expression for the wording of the message, and the value that slip gives).
 */
function check(snippet, expected, slips = []) {
  const question = find(snippet);
  covered.add(question);
  const name = nameOf(question);
  const grid = Array.isArray(expected);
  assert.equal(question.mode, grid ? 'matrix' : 'value', `${name}: mode`);
  for (const key of question.keys) {
    if (grid) assert.ok(sameVector(keyColumn(key), expected), `${name}: key "${key}" is not ${JSON.stringify(expected)}`);
    else assert.ok(near(keyEntry(key), expected), `${name}: key "${key}" is not ${expected}`);
  }
  const used = new Set();
  for (const wrong of question.wrongs) {
    const words = spoken(wrong.message);
    const matchesValue = (slipValue) => (grid ? sameVector(keyColumn(wrong.value), slipValue) : near(keyEntry(wrong.value), slipValue));
    const hits = slips.filter(([, slipValue]) => matchesValue(slipValue));
    assert.ok(hits.length >= 1, `${name}: wrong answer "${wrong.value}" (${words.slice(0, 50)}) is not the value of any slip written here`);
    const named = hits.filter(([wording]) => wording.test(words));
    for (const hit of named.length > 0 ? named : hits) used.add(hit);
    const slipValue = hits[0][1];
    assert.ok(grid ? !sameVector(slipValue, expected) : !near(slipValue, expected), `${name}: a slip equals the answer`);
  }
  assert.ok(question.wrongs.length >= 1, `${name}: at least one named slip`);
  assert.equal(used.size, slips.length, `${name}: every slip written here is on the page`);
  return question;
}
const optionsOf = (question) => question.options.map((option) => ({ ...option, text: decode(option.html).trim() }));
const correctText = (question) => optionsOf(question).find((option) => option.correct).text;
const wrongTexts = (question) => optionsOf(question).filter((option) => !option.correct).map((option) => option.text);
/** The question is multiple choice, found by its wording; its right option reads `correct`. */
function checkChoice(snippet, correct) {
  const question = find(snippet);
  assert.equal(question.type, 'mc', `${nameOf(question)}: multiple choice`);
  covered.add(question);
  assert.match(correctText(question), correct, `${nameOf(question)}: the right option`);
  return question;
}
/** The lines printed in a question as r=col(..)+lambda col(..) (numbers only), in order. */
function printedLines(question) {
  const lines = [];
  for (const found of decode(question.text).matchAll(/r(?:_\d)?=col\(([-\d, ]*)\)\+(?:lambda|mu) col\(([-\d, ]*)\)/g)) {
    lines.push(lineOf(found[1].split(',').map(Number), found[2].split(',').map(Number)));
  }
  return lines;
}
const cartesian = (point, direction) => ['x', 'y', 'z'].map((letter, i) => `frac(${letter}${point[i] === 0 ? '' : point[i] > 0 ? `-${point[i]}` : `+${-point[i]}`}, ${direction[i]})`).join('=');

// ---------------------------------------------------------------- the typed and grid questions, each worked out again
const GIVEN_MESSAGE = { radians: /calculator was in radians/, obtuse: /gave the obtuse angle/ };
const radiansSlip = (degrees) => [GIVEN_MESSAGE.radians, oneDecimal(toRadians(degrees))];
const acuteTo1dp = (u, v) => oneDecimal(acuteAngle(u, v));

test('the warm-up and recap', () => {
  const [a, b] = [[2, -1, 3], [1, 4, 2]];
  check('{m:a=col(2, -1, 3)} and {m:b=col(1, 4, 2)}. Find {m:a"."b}', dotProduct(a, b), [[/added the components/, sum(a) + sum(b)], [/dropped the minus sign/, sum(a.map((x, i) => Math.abs(x) * b[i]))]]);
  // lambda + mu = 5 and lambda - mu = 1
  const lambda = (5 + 1) / 2;
  check('{m:lambda+mu=5} and {m:lambda-mu=1}. Find {m:lambda}', lambda, [[/value of mu/, 5 - lambda], [/did not divide by 2/, 6]]);
  const [A, B] = [[1, 4, -2], [3, 1, 4]];
  check('Find the z-component of {m:vec(AB)}', minus(B, A)[2], [[/A minus B/, minus(A, B)[2]], [/added the two z-coordinates/, A[2] + B[2]]]);
  const length = lengthOf([2, 6, 3]);
  check('{m:a=col(2, 6, 3)}. Find {m:abs(a)}', length, [[/forgot the square root/, length * length], [/did not square/, 2 + 6 + 3]]);
  const k = (5 - 11) / 2;
  check('Solve {m:5-2c=11}', k, [[/lost a minus sign/, -k], [/added 5 to the right/, (11 + 5) / 2 * -1]]);
  assert.equal((11 + 5) / 2 * -1, -8, 'adding 5 instead of taking it away: -2k = 16');
});

test('1. a line from a point and a direction: every answer and slip', () => {
  const l1 = lineOf([2, 1, -3], [1, 4, 2]);
  check(`${lineText('r', l1.point, l1.direction)}}. Find the position vector`, pointAt(l1, 3), [[/gave only/, scaled(3, l1.direction)], [/used lambda=-3/, pointAt(l1, -3)]]);
  const l2 = lineOf([1, -2, 4], [3, 0, -1]);
  check(`${lineText('r', l2.point, l2.direction)}} has a point with {m:lambda=2}`, pointAt(l2, 2)[2], [[/added the direction once/, l2.point[2] + l2.direction[2]], [/multiplied the position vector/, l2.point[2] * 2 + l2.direction[2]]]);
  const [A, B] = [[1, 3, -2], [4, 2, 0]];
  check('{m:A(1, 3, -2)} and {m:B(4, 2, 0)}. Find a direction vector', minus(B, A), [[/A minus B/, minus(A, B)]]);
  const l3 = lineOf([3, 1, -2], [-1, 2, 4]);
  const lambdaAtZero = -l3.point[0] / l3.direction[0];
  check(`${lineText('r', l3.point, l3.direction)}} passes through a point whose x-coordinate is 0. Find the value`, lambdaAtZero, [[/moved the 3 across/, -lambdaAtZero]]);
  check(`${lineText('r', l3.point, l3.direction)}} passes through a point whose x-coordinate is 0. Find the y-coordinate`, pointAt(l3, lambdaAtZero)[1], [[/left out the 1/, lambdaAtZero * l3.direction[1]], [/used lambda=-3/, pointAt(l3, -lambdaAtZero)[1]]]);
  const l4 = lineOf([2, 1, -3], [1, 2, 2]);
  const t = (5 - l4.point[1]) / l4.direction[1];
  assert.ok(isOnLine(l4, [pointAt(l4, t)[0], 5, 1]), '(k, 5, 1) is on the line for one value of t');
  check('The point {m:(c, 5, 1)}', pointAt(l4, t)[0], [[/x-component of the position vector/, l4.point[0]], [/x-component of the direction/, l4.direction[0]]]);
});

test('2. the Cartesian form: every answer and slip', () => {
  const l1 = lineOf([3, -1, 4], [4, 3, 2]);
  assert.equal(cartesian(l1.point, l1.direction), 'frac(x-3, 4)=frac(y+1, 3)=frac(z-4, 2)');
  check('Find its direction vector. Type it in the grid', l1.direction, [[/That is a point on the line/, l1.point]]);
  check('Find the position vector of one point on it', l1.point, [[/each number with the sign/, l1.point.map((value) => -value)], [/y and z numbers with the signs/, l1.point.map((value, axis) => axis === 0 ? value : -value)]]);
  const l2 = lineOf([2, -1, 4], [3, 2, 6]);
  assert.equal(cartesian(l2.point, l2.direction), 'frac(x-2, 3)=frac(y+1, 2)=frac(z-4, 6)');
  const lambdaAtFive = (5 - l2.point[0]) / l2.direction[0];
  check('Find the y-coordinate of the point of the line whose x-coordinate is 5', pointAt(l2, lambdaAtFive)[1], [[/stopped at/, pointAt(l2, lambdaAtFive)[1] + 1], [/added 1 instead of taking it away/, pointAt(l2, lambdaAtFive)[1] + 2]]);
  const [A, B] = [[2, 1, 4], [5, 3, 3]];
  assert.equal(cartesian(A, minus(B, A)), 'frac(x-2, 3)=frac(y-1, 2)=frac(z-4, -1)');
  check('frac(y-1, c)', minus(B, A)[1], [[/y-coordinate of B/, B[1]], [/added the two y-coordinates/, A[1] + B[1]]]);
});

test('3. parallel lines: every answer and slip', () => {
  const [d1, d2] = [[1, -2, 4], [3, -6, 12]];
  assert.ok(isMultiple(d1, d2));
  check('col(c, -6, 12)}', 3 * d1[0], [[/multiple is positive 3/, -3], [/did not multiply the first entry/, d1[0]]]);
  const first = lineOf([1, -1, 2], [2, 1, -1]);
  const a = first.point[0] + 2 * ((0 - first.point[1]) / first.direction[1]);
  assert.ok(isOnLine(first, [a, 0, 1]) && isMultiple(first.direction, [4, 2, -2]), 'a point of the second line is on the first');
  check('are the same line. Find {m:c}', a, [[/x-component of the first line/, first.point[0]], [/used lambda=2/, pointAt(first, 2)[0]]]);

  const p = 6 * (2 / 4);
  assert.ok(isMultiple([p, 2, -1], [6, 4, -2]));
  check('col(c, 2, -1)} and {m:r=col(0, 1, 1)+mu col(6, 4, -2)} are parallel. Find {m:c}', p, [[/multiplied by 2 instead of dividing/, 6 * 2], [/lost the sign/, -p]]);
});

test('4. meeting lines: every answer and slip', () => {
  const l1 = lineOf([1, 0, 2], [2, 1, 0]);
  const l2 = lineOf([9, 1, -2], [-1, 1, 2]);
  const found = relation(l1, l2);
  assert.equal(found.kind, 'meet');
  check('Find the value of {m:mu} at that point', found.mu, [[/did not divide by 2/, 4], [/took 2 from the wrong side/, 0]]);
  check('Find the value of {m:lambda} at that point', found.lambda, [[/took lambda equal to mu/, found.mu], [/took 1 away from mu/, found.mu - 1]]);
  check('col(-1, 1, 2)}. They meet at a single point. Find the position vector', found.point, [[/put mu=2 into/, pointAt(l1, found.mu)]]);
  assert.deepEqual([found.lambda, found.mu], [3, 2]);
  const m1 = lineOf([2, 1, 0], [1, -1, 2]);
  const m2 = lineOf([4, 1, 1], [1, 1, -1]);
  const meetsAgain = relation(m1, m2);
  assert.equal(meetsAgain.kind, 'meet');
  check(`${lineText('r', m1.point, m1.direction)}} and {m:${lineText('r', m2.point, m2.direction, 'mu')}} meet`, meetsAgain.point, [[/first line with lambda=0/, m1.point]]);
  // 3 + lambda = 1 + 2 mu and 2 - lambda = 4 - mu: lambda - 2 mu = -2 and -lambda + mu = 2
  const pair = relation(lineOf([3, 2, 0], [1, -1, 0]), lineOf([1, 4, 0], [2, -1, 1]));
  assert.equal(pair.kind, 'meet');
  check('{m:3+lambda=1+2mu}', pair.lambda, [[/value of mu/, pair.mu], [/lost a minus sign/, -pair.lambda]]);
  const n1 = lineOf([0, 1, 2], [1, 1, -1]);
  const n2 = lineOf([4, 2, -2], [-1, 2, 1]);
  const third = relation(n1, n2);
  assert.equal(third.kind, 'meet');
  check('meet at a single point. Find the z-coordinate', third.point[2], [[/added lambda to 2/, n1.point[2] + third.lambda], [/z-component of the position vector of l_2/, n2.point[2]]]);
});

test('5. the angle between lines: every answer and slip', () => {
  const d1 = [1, 2, 2];
  const d2 = [2, 3, -6];
  check('col(2, 3, -6)}. Find the acute angle', acuteTo1dp(d1, d2), [[GIVEN_MESSAGE.obtuse, oneDecimal(angleBetween(d1, d2))], radiansSlip(acuteAngle(d1, d2))]);
  assert.ok(dotProduct(d1, d2) < 0);
  check('Find {m:cos theta}, where {m:theta} is the acute angle', Math.abs(dotProduct(d1, d2)) / (lengthOf(d1) * lengthOf(d2)), [[/obtuse angle between the vectors/, dotProduct(d1, d2) / (lengthOf(d1) * lengthOf(d2))], [/added the lengths/, 4 / (lengthOf(d1) + lengthOf(d2))]]);
  const [e1, e2] = [[1, -1, 2], [2, 1, -3]];
  assert.ok(find('{m:r=col(2, -1, 0)+lambda col(1, -1, 2)}'));
  check('{m:r=col(2, -1, 0)+lambda col(1, -1, 2)}', acuteTo1dp(e1, e2), [[GIVEN_MESSAGE.obtuse, oneDecimal(angleBetween(e1, e2))], radiansSlip(acuteAngle(e1, e2))]);
  // perpendicular: (1, -2, k) . (4, 3, -2) = 0
  const kValue = (-(1 * 4 + -2 * 3)) / -2;
  assert.ok(near(dotProduct([1, -2, kValue], [4, 3, -2]), 0));
  const kFromBadSecond = -(4 * 1 + 3 * -2) / 2; // the last entry of the second direction taken as +2
  assert.ok(near(dotProduct([1, -2, kFromBadSecond], [4, 3, 2]), 0));
  const kFromBadFirst = -(4 * 1 + 3 * 2) / -2; // the middle entry of the first direction taken as +2
  assert.ok(near(dotProduct([1, 2, kFromBadFirst], [4, 3, -2]), 0));
  check('col(1, -2, c)', kValue, [[/last entry of the second direction/, kFromBadSecond], [/middle entry of the first direction/, kFromBadFirst]]);
  const cartesianFirst = [2, 1, 2];
  const cartesianSecond = [2, 3, 6];
  assert.equal(cartesian([1, -2, 0], cartesianFirst), 'frac(x-1, 2)=frac(y+2, 1)=frac(z, 2)');
  check('{m:frac(x, 2)=frac(y+1, 3)=frac(z-5, 6)}', acuteTo1dp(cartesianFirst, cartesianSecond), [[/numbers in the tops/, acuteTo1dp([1, -2, 0], [0, -1, 5])], radiansSlip(acuteAngle(cartesianFirst, cartesianSecond))]);
  const skewFirst = lineOf([1, 0, 0], [1, 2, 2]);
  const skewSecond = lineOf([0, 3, 1], [0, 0, 1]);
  assert.equal(relation(skewFirst, skewSecond).kind, 'skew');
  check('{m:r=col(1, 0, 0)+lambda col(1, 2, 2)}', acuteTo1dp(skewFirst.direction, skewSecond.direction), [[/angle whose sine/, oneDecimal(Math.asin(2 / 3) * 180 / Math.PI)], radiansSlip(acuteAngle(skewFirst.direction, skewSecond.direction))]);
  assert.ok(near(Math.asin(0.5) * 180 / Math.PI, 30));
  const [p1, p2] = [[2, 2, 1], [1, -2, 2]];
  check('Find the scalar product of the two direction vectors', dotProduct(p1, p2), [[/dropped the minus sign/, 2 * 1 + 2 * 2 + 1 * 2], [/left out the last pair/, 2 * 1 + 2 * -2]]);
});

test('6. putting it together: every answer and slip', () => {
  const [A, B] = [[1, 2, 0], [3, 3, 2]];
  const m = [3, -2, 6];
  check('Find the acute angle between the line {m:AB}', acuteTo1dp(minus(B, A), m), [[/position vector of B/, acuteTo1dp(B, m)], radiansSlip(acuteAngle(minus(B, A), m))]);
  const l1 = lineOf([2, 0, 1], [1, 2, -1]);
  const l2 = lineOf([-1, -4, 2], [2, 3, -1]);
  const found = relation(l1, l2);
  assert.equal(found.kind, 'meet');
  check('{m:r=col(-1, -4, 2)+mu col(2, 3, -1)} meet. Find the position vector', found.point, [[/put the value of mu into the first line/, pointAt(l1, found.mu)]]);
  assert.deepEqual(found.point, [3, 2, 0]);
  check('{m:r=col(-1, -4, 2)+mu col(2, 3, -1)} meet. Find the acute angle', acuteTo1dp(l1.direction, l2.direction), [[/90deg-10.9deg/, oneDecimal(90 - acuteAngle(l1.direction, l2.direction))], radiansSlip(acuteAngle(l1.direction, l2.direction))]);
  // (3, -1, 2) . (1, k, -1) = 0
  const k = 3 - 2;
  assert.ok(near(dotProduct([3, -1, 2], [1, k, -1]), 0));
  check('col(1, c, -1)', k, [[/lost the minus sign on the middle product/, -1], [/left out the last pair/, 3]]);
  assert.ok(near(dotProduct([3, 1, 2], [1, -1, -1]), 0) && near(dotProduct([3, -1], [1, 3]), 0), 'the slips: 3 + k - 2 = 0 gives k = -1, and 3 - k = 0 gives k = 3');
});

test('flip it: every answer and slip', () => {
  const a = lineOf([1, -2, 3], [2, 1, -1]);
  assert.ok(isOnLine(a, [7, 1, 0]));
  check('{m:P(7, 1, 0)} is on the line', 3, [[/did not divide by 2/, 6], [/added 1 to 7/, 4]]);
  const b = lineOf([3, -1, 2], [2, 3, -2]);
  assert.ok(isOnLine(b, [7, 5, -2]));
  check('The point {m:(7, c, -2)}', 5, [[/y-component of the direction/, b.direction[1]], [/value of lambda/, 2]]);
  const c1 = lineOf([2, 1, 0], [1, 1, 2]);
  const c2 = lineOf([5, 0, 4], [-1, 1, -1]);
  const meets = relation(c1, c2);
  assert.equal(meets.kind, 'meet');
  check('col(5, 0, c)', c2.point[2], [[/left out mu/, c1.direction[2] * meets.lambda], [/lost a sign/, c1.direction[2] * meets.lambda - meets.mu]]);
  assert.equal(c1.direction[2] * meets.lambda + meets.mu, 4);
  const d = lineOf([2, 0, 1], [1, -2, 3]);
  check('parallel to {m:r=col(1, 1, 1)+lambda col(1, -2, 3)}', pointAt(d, 2), [[/position vector of the other line/, pointAt(lineOf([1, 1, 1], [1, -2, 3]), 2)], [/gave only \{m:2d\}/, scaled(2, d.direction)]]);
  const e = lineOf([1, 2, 1], [3, -1, 2]);
  assert.ok(isOnLine(e, [7, 0, 5]));
  check('{m:r=col(1, 2, c)+lambda col(3, -1, 2)} passes through', 1, [[/added 2lambda to 5/, 9], [/value of lambda/, 2]]);
  const f = lineOf([1, 1, 1], [2, 1, 4]);
  const lambdaAtNine = (9 - f.point[2]) / f.direction[2];
  check('passes through the point with z-coordinate 9', lambdaAtNine, [[/forgot to take the 1 away/, 9 / 4], [/added 1 instead of taking it away/, (9 + 1) / 4]]);
});

test('mixed review and exam parts: every answer and slip', () => {
  const [a, b] = [[3, -1, 2], [2, 5, -4]];
  check('{m:a=col(3, -1, 2)} and {m:b=col(2, 5, -4)}', dotProduct(a, b), [[/dropped the minus signs/, sum(a.map((x, i) => Math.abs(x) * Math.abs(b[i])))], [/left out the last pair/, dotProduct(a.slice(0, 2), b.slice(0, 2))]]);
  const [c, d] = [[1, 4, -1], [2, 0, 2]];
  check('Find the angle between the lines with directions', oneDecimal(angleBetween(c, d)), [[/That is the scalar product/, dotProduct(c, d)], radiansSlip(angleBetween(c, d))]);
  check('{m:A(0, 5, -2)} and {m:B(3, 1, 4)}', minus([3, 1, 4], [0, 5, -2]), [[/A minus B/, minus([0, 5, -2], [3, 1, 4])]]);
  const l = lineOf([4, 0, 3], [1, 2, -1]);
  check('has a point with {m:lambda=-1}', pointAt(l, -1), [[/used lambda=1/, pointAt(l, 1)]]);
  const m = lineOf([2, -1, 4], [-1, 3, 2]);
  const lambdaAtSix = (6 - m.point[1]) / m.direction[1];
  check('passes through a point with y-coordinate 6', lambdaAtSix, [[/moved the -1 across/, 5 / 3], [/left out the -1/, 6 / 3]]);
  const [e, f] = [[1, 1, 0], [0, 1, 1]];
  check('Two lines have direction vectors {m:col(1, 1, 0)} and {m:col(0, 1, 1)}', acuteTo1dp(e, f), [[/angle whose sine/, 30], radiansSlip(acuteAngle(e, f))]);
  const k = 1;
  assert.ok(near(dotProduct([2, k, 1], [1, 3, -5]), 0));
  check('{m:col(2, c, 1)} and {m:col(1, 3, -5)} are perpendicular', k, [[/lost the minus sign on/, -7 / 3], [/added 2 and 5/, 7 / 3]]);
  const pair = relation(lineOf([0, 0, 0], [2, 1, 0]), lineOf([1, 5, 0], [1, -1, 0]));
  assert.equal(pair.kind, 'meet');
  check('{m:2lambda-mu=1} and {m:lambda+mu=5}', 2, [[/value of mu/, 3], [/did not divide by 3/, 6]]);

  // exam
  const [A, B] = [[2, -1, 3], [4, 1, 2]];
  const lineAB = throughPoints(A, B);
  check('<b>(a)</b> [1 mark]', lineAB.direction, [[/A minus B/, negated(lineAB.direction)]]);
  assert.deepEqual(lineAB.direction, [2, 2, -1]);
  const kExam = (() => { const t = (8 - lineAB.point[0]) / lineAB.direction[0]; assert.ok(isOnLine(lineAB, [8, pointAt(lineAB, t)[1], 0])); return pointAt(lineAB, t)[1]; })();
  check('<b>(c)</b> [2 marks]', kExam, [[/value of lambda/, 3], [/added 1 to 2lambda/, 1 + 6]]);
  const l1 = lineOf([1, -1, 2], [2, 1, -1]);
  const l2 = lineOf([5, -2, -5], [-1, 1, 3]);
  const together = relation(l1, l2);
  assert.equal(together.kind, 'meet');
  check('<b>(e)</b> [1 mark]', together.point, [[/put mu=2 into l_1/, pointAt(l1, together.mu)]]);
  assert.deepEqual([together.lambda, together.mu], [1, 2]);
  check('<b>(f)</b> [3 marks]', acuteTo1dp(l1.direction, l2.direction), [[GIVEN_MESSAGE.obtuse, oneDecimal(angleBetween(l1.direction, l2.direction))], radiansSlip(acuteAngle(l1.direction, l2.direction))]);
  const l3 = lineOf([1, -1, 2], [2, 3, -1]);
  const l4 = lineOf([0, 2, 3], [1, -1, 2]);
  check('<b>(g)</b> [1 mark]', l3.direction, [[/point on the line/, [1, -1, 2]]]);
  assert.equal(relation(l3, l4).kind, 'skew');
  check('<b>(i)</b> [3 marks]', acuteTo1dp(l3.direction, l4.direction), [[GIVEN_MESSAGE.obtuse, oneDecimal(angleBetween(l3.direction, l4.direction))], radiansSlip(acuteAngle(l3.direction, l4.direction))]);
  const [P, Q, R] = [[1, 2, 3], [3, 0, 4], [2, 4, 5]];
  const angleABC = angleBetween(minus(P, Q), minus(R, Q));
  check('<b>(k)</b> [3 marks]', oneDecimal(angleABC), [[/angle at A/, oneDecimal(angleBetween(minus(Q, P), minus(R, P)))], radiansSlip(angleABC)]);
  const pValue = -(2 * 1 + 1 * -1);
  assert.ok(near(dotProduct([2, 1, pValue], [1, -1, 1]), 0));
  check('<b>(l)</b> [2 marks]', pValue, [[/lost a sign/, 1], [/middle product/, -(2 * 1 + 1 * 1)]]);
});

test('every typed question on the page was checked above', () => {
  const unvisited = typed.filter((question) => !covered.has(question)).map(nameOf);
  assert.deepEqual(unvisited, []);
});

// ---------------------------------------------------------------- the multiple-choice questions
test('multiple choice: each right option is true, and the wrong options are the slips they are named after', () => {
  // 1. which equation
  const q1 = checkChoice('through {m:A(1, 2, 3)} with direction {m:2i-j+k}', /^\{m:r=col\(1, 2, 3\)\+lambda col\(2, -1, 1\)\}$/);
  assert.deepEqual(wrongTexts(q1), ['{m:r=col(2, -1, 1)+lambda col(1, 2, 3)}', '{m:r=col(1, 2, 3)+col(2, -1, 1)}']);
  // the line AB
  const [A, B] = [[1, 0, 2], [3, 2, 6]];
  const lineAB = throughPoints(A, B);
  const q2 = checkChoice('Which is a vector equation of the line {m:AB}', /r=col\(3, 2, 6\)\+lambda col\(1, 1, 2\)/);
  assert.ok(isOnLine(lineAB, [3, 2, 6]) && isMultiple(lineAB.direction, [1, 1, 2]));
  const [swapped, summed] = wrongTexts(q2);
  assert.match(swapped, /col\(1, 0, 2\)\+lambda col\(3, 2, 6\)/);
  assert.ok(!isMultiple(lineAB.direction, B) && !isMultiple(lineAB.direction, plus(A, B)));
  assert.match(summed, /col\(1, 0, 2\)\+lambda col\(4, 2, 8\)/);
  assert.deepEqual(plus(A, B), [4, 2, 8]);
  // is P on the line
  const q3 = checkChoice('Is the point {m:P(5, 0, 3)} on {m:l}', /^No: /);
  assert.ok(!isOnLine(lineOf([1, 2, -2], [2, -1, 2]), [5, 0, 3]));
  assert.ok(near(pointAt(lineOf([1, 2, -2], [2, -1, 2]), 2)[2], 2));
  assert.equal(wrongTexts(q3).length, 2);
  // Cartesian form of a vector line
  const q4 = checkChoice('Which is the Cartesian form of {m:r=col(3, -2, 1)+lambda col(4, 1, -5)}', /.*/);
  assert.equal(correctText(q4), `{m:${cartesian([3, -2, 1], [4, 1, -5])}}`);
  assert.ok(wrongTexts(q4).every((text) => text !== correctText(q4)));
  assert.equal(wrongTexts(q4)[0], `{m:${cartesian([-3, 2, -1], [4, 1, -5])}}`, 'the signs of the point turned the wrong way');
  assert.equal(wrongTexts(q4)[1], `{m:${cartesian([4, 1, -5].map((x) => -x), [3, -2, 1]).replace(/frac\(x\+4/, 'frac(x-4').replace('frac(y+1', 'frac(y-1').replace('frac(z-5', 'frac(z+5')}}`);
  // directions read from the bottoms
  const q5 = checkChoice('Which is a direction vector of the line {m:frac(x-1, 3)=frac(3-y, 2)=frac(z+2, 4)}', /^\{m:col\(3, -2, 4\)\}$/);
  assert.ok(isMultiple([3, 2 * -1, 4], [3, -2, 4]), '3 - y over 2 is y - 3 over -2');
  assert.equal(wrongTexts(q5).length, 2);
  checkChoice('Which is a direction vector of the line {m:x=2}', /^\{m:col\(0, 4, 5\)\}$/);
  const q6 = checkChoice('Which vector equation is the line {m:frac(x+1, 3)=frac(y-2, -4)=frac(z-5, 2)}', /^\{m:r=col\(-1, 2, 5\)\+lambda col\(3, -4, 2\)\}$/);
  assert.equal(cartesian([-1, 2, 5], [3, -4, 2]), 'frac(x+1, 3)=frac(y-2, -4)=frac(z-5, 2)');
  assert.equal(wrongTexts(q6).length, 2);
});

test('multiple choice: parallel, same, meet, skew', () => {
  // 3: which line is parallel
  const q1 = checkChoice('Which line is parallel to {m:r=col(1, 0, 2)+lambda col(2, -3, 1)}', /col\(1, 0, 2\)\+lambda col\(-4, 6, -2\)/);
  assert.ok(isMultiple([2, -3, 1], [-4, 6, -2]) && !isMultiple([2, -3, 1], [4, -6, 3]) && !isMultiple([2, -3, 1], [1, 0, 2]));
  assert.equal(wrongTexts(q1).length, 2);
  // the same line / parallel / not parallel
  const same = lineOf([1, 2, 3], [1, 2, -1]);
  const other = lineOf([3, 6, 1], [2, 4, -2]);
  assert.equal(relation(same, other).kind, 'same');
  checkChoice('{m:l_1} is {m:r=col(1, 2, 3)+lambda col(1, 2, -1)} and {m:l_2} is {m:r=col(3, 6, 1)+mu col(2, 4, -2)}', /^They are the same line$/);
  const third = lineOf([0, 0, 1], [1, 1, 1]);
  const fourth = lineOf([1, 2, 4], [2, 2, 2]);
  assert.equal(relation(third, fourth).kind, 'parallel');
  checkChoice('{m:l_1} is {m:r=col(0, 0, 1)+lambda col(1, 1, 1)} and {m:l_2} is {m:r=col(1, 2, 4)+mu col(2, 2, 2)}', /^They are parallel, but different lines$/);
  assert.ok(!isMultiple([1, 2, 3], [3, 6, 10]));
  checkChoice('Two lines have direction vectors {m:col(1, 2, 3)} and {m:col(3, 6, 10)}', /^The lines are not parallel/);
  // 4: the skew question with its figure
  const skewOne = lineOf([1, 2, 0], [1, 0, 1]);
  const skewTwo = lineOf([0, 1, 2], [1, 1, 0]);
  assert.equal(relation(skewOne, skewTwo).kind, 'skew');
  assert.deepEqual([relation(skewOne, skewTwo).lambda + 0, relation(skewOne, skewTwo).mu + 0], [0, 1], 'the x and y equations give lambda = 0 and mu = 1');
  const whichQuestion = checkChoice('{m:l_2} is {m:r=col(0, 1, 2)+mu col(1, 1, 0)}. Which is true?', /^The lines are skew$/);
  assert.match(whichQuestion.block, /\{fig:vector-lines-3d-which\}/);
  checkChoice('Two different lines in three dimensions are parallel', /^They never meet, and they are not skew$/);
  checkChoice('Two lines in three dimensions are not parallel. Which is true?', /^They meet at exactly one point, or they are skew$/);
  // 6: same line again, the four points, the number of common points
  assert.equal(relation(lineOf([1, 1, 1], [1, 2, 3]), lineOf([2, 3, 4], [1, 2, 3])).kind, 'same');
  checkChoice('{m:l_1} is {m:r=col(1, 1, 1)+lambda col(1, 2, 3)} and {m:l_2} is {m:r=col(2, 3, 4)+mu col(1, 2, 3)}', /^They are the same line$/);
  const [pA, pB, pC, pD] = [[0, 1, 2], [2, 2, 5], [3, -1, 0], [4, 1, 2]];
  const fourPoints = relation(throughPoints(pA, pB), throughPoints(pC, pD));
  assert.equal(fourPoints.kind, 'skew');
  assert.ok(near(fourPoints.lambda, 8 / 3) && near(fourPoints.mu, 7 / 3));
  const [qA, qB, qC, qD] = [[1, 0, 2], [2, 1, 3], [0, 3, 1], [1, 2, 3]];
  const fourAgain = relation(throughPoints(qA, qB), throughPoints(qC, qD));
  assert.equal(fourAgain.kind, 'skew');
  assert.ok(near(fourAgain.lambda, 1) && near(fourAgain.mu, 2));
  checkChoice('{m:A(1, 0, 2)}, {m:B(2, 1, 3)}, {m:C(0, 3, 1)} and {m:D(1, 2, 3)}. Which is true', /^They are skew$/);
  checkChoice('have how many points in common', /^None or exactly one$/);
  assert.equal(relation(lineOf([1, 0, 0], [1, 1, 0]), lineOf([0, 1, 1], [1, 1, 0])).kind, 'parallel');
  checkChoice('{m:r=col(1, 0, 0)+lambda col(1, 1, 0)} and {m:r=col(0, 1, 1)+mu col(1, 1, 0)}. Which is true?', /^They are parallel, but different lines$/);
});

test('multiple choice: angles, directions and the figure that asks for them', () => {
  const q = checkChoice('They cross at the point {m:P}. Which two vectors give the angle', /^\{m:col\(-2, 1, 0\)\} and \{m:col\(-1, 1, 1\)\}$/);
  assert.match(q.block, /\{fig:vector-lines-3d-angle\}/);
  const [first, second] = printedLines(q);
  assert.deepEqual(first, LINES.angle.first);
  assert.deepEqual(second, LINES.angle.second);
  assert.equal(relation(first, second).kind, 'meet');
  assert.deepEqual(relation(first, second).point, LINES.angle.crossAt);
  checkChoice('The angle between the direction vectors of two lines is {m:120deg}', /^\{m:60deg\}$/);
  assert.equal(180 - 120, 60);
  checkChoice('A line has Cartesian form {m:frac(x-2, 5)=frac(y, -3)=frac(z+1, 1)}', /^\{m:col\(5, -3, 1\)\}$/);
});

test('spot the mistake: each slip is the one the right option names', () => {
  // Ana: (2, -1, 4) and (6, -3, 10)
  assert.ok(!isMultiple([2, -1, 4], [6, -3, 10]) && near(3 * 4, 12));
  checkChoice('<b>Ana says:</b>', /not check the third component/);
  // Ben: lambda = 1 and mu = -2 from the x and y equations; z gives 3 and -1
  const ben = relation(lineOf([0, 1, 2], [1, 1, 1]), lineOf([3, 0, 1], [1, -1, 1]));
  assert.equal(ben.kind, 'skew');
  assert.ok(near(ben.lambda, 1) && near(ben.mu, -2));
  assert.deepEqual([2 + ben.lambda, 1 + ben.mu], [3, -1]);
  assert.deepEqual(pointAt(lineOf([0, 1, 2], [1, 1, 1]), 1), [1, 2, 3]);
  checkChoice('<b>Ben says:</b>', /did not test the z equation/);
  // Chloe: (1, 0, -1) . (1, 1, 2) = -1, the obtuse angle 106.8, the acute angle 73.2
  assert.equal(dotProduct([1, 0, -1], [1, 1, 2]), -1);
  assert.equal(oneDecimal(angleBetween([1, 0, -1], [1, 1, 2])), 106.8);
  assert.equal(oneDecimal(acuteAngle([1, 0, -1], [1, 1, 2])), 73.2);
  checkChoice('<b>Chloe says:</b>', /obtuse angle between the vectors/);
  // Dev: the point of frac(x-4, 2)=frac(y+3, 5)=frac(z-1, -3) is (4, -3, 1)
  assert.equal(cartesian([4, -3, 1], [2, 5, -3]), 'frac(x-4, 2)=frac(y+3, 5)=frac(z-1, -3)');
  checkChoice('<b>Dev says:</b>', /\(4, -3, 1\)/);
  // Eve: the direction is b - a = (3, -2, -4) and her equation at lambda = 1 is (5, 2, 2), not B
  assert.deepEqual(minus([4, 0, -1], [1, 2, 3]), [3, -2, -4]);
  assert.deepEqual(pointAt(lineOf([1, 2, 3], [4, 0, -1]), 1), [5, 2, 2]);
  checkChoice('<b>Eve says:</b>', /b-a=col\(3, -2, -4\)/);
  // Frank: parallel, and different
  assert.equal(relation(lineOf([0, 0, 0], [1, 2, 3]), lineOf([1, 0, 0], [2, 4, 6])).kind, 'parallel');
  checkChoice('<b>Frank says:</b>', /parallel/);
  const claims = QUESTIONS.filter((question) => /<b>(Ana|Ben|Chloe|Dev|Eve|Frank) says:<\/b>/.test(question.text));
  assert.equal(claims.length, 6);
  claims.forEach((question) => covered.add(question));
  // a direction of the line in the Cartesian-form mixed question: (5, -3, 1), and the parallel pair that is not the same line
  assert.equal(relation(lineOf([1, 0, 0], [1, 1, 0]), lineOf([0, 1, 1], [1, 1, 0])).kind, 'parallel');
});

// ---------------------------------------------------------------- the working written anywhere on the page
test('every sum, product, length, scalar product and column written anywhere on the page is true when worked out again', () => {
  let checked = 0;
  let vectorChains = 0;
  let dotChains = 0;
  const wrong = [];
  for (const found of SOURCE.matchAll(/\{m:([^{}]*)\}/g)) {
    const text = decode(found[1]);
    if (!text.includes('=') || /!=|<=|>=/.test(text)) continue;
    const parts = text.split('=');
    if (parts.some((part) => part.trim() === '')) continue;
    const values = [];
    for (const part of parts) {
      try { values.push(evaluate(part)); } catch (error) { if (!(error instanceof Unreadable)) throw error; }
    }
    if (values.length < 2) continue;
    checked += 1;
    if (values.some(Array.isArray)) vectorChains += 1;
    if (text.includes('"."')) dotChains += 1;
    if (DELIBERATELY_FALSE.includes(text)) continue;
    const roundedTo = /\d\.\ddeg|\d\.\d(?!\d)/.test(text) ? 0.051 : 0;
    if (!values.every((value) => sameValue(value, values[0], roundedTo))) wrong.push(found[1]);
  }
  assert.deepEqual(wrong, []);
  assert.ok(checked >= 200, `only ${checked} equations were checked`);
  assert.ok(vectorChains >= 40, `only ${vectorChains} of them were columns`);
  assert.ok(dotChains >= 15, `only ${dotChains} of them were scalar products`);
});

test('every "which is about" value agrees with the working in front of it', () => {
  let about = 0;
  const wrong = [];
  for (const found of SOURCE.matchAll(/\{m:([^{}]*)\}, which is about \{m:([^{}]*)\}/g)) {
    const working = decode(found[1]).split('=').map((part) => { try { return evaluate(part); } catch { return undefined; } }).filter((value) => typeof value === 'number').pop();
    const stated = evaluate(decode(found[2]));
    about += 1;
    const tolerance = Math.abs(stated) >= 10 ? 0.06 : 0.00055;
    if (working === undefined || Math.abs(working - stated) > tolerance) wrong.push(`${found[1]} is about ${found[2]} (worked out ${working})`);
  }
  assert.deepEqual(wrong, []);
  assert.ok(about >= 5, `only ${about} approximate values`);
});

test('every angle written on the page is the angle between the vectors written beside it', () => {
  const found = [];
  for (const question of QUESTIONS) {
    const lines = printedLines(question);
    if (lines.length === 2 && /acute angle between/.test(spoken(question.text)) && question.keys.length === 1 && !question.keys[0].includes('/')) {
      found.push([acuteTo1dp(lines[0].direction, lines[1].direction), Number(question.keys[0])]);
    }
  }
  assert.ok(found.length >= 3, `${found.length} angle questions with printed lines`);
  for (const [expected, key] of found) assert.equal(expected, key);
});

test('the worked examples: lines, points, angles and unknowns are right', () => {
  // 1: points on a line, the line through two points, and is a point on the line
  const w1 = lineOf([1, 2, 3], [2, -1, 4]);
  assert.deepEqual([pointAt(w1, 0), pointAt(w1, 1), pointAt(w1, -2)], [[1, 2, 3], [3, 1, 7], [-3, 4, -5]]);
  assert.deepEqual(throughPoints([2, -1, 3], [5, 1, -1]).direction, [3, 2, -4]);
  assert.ok(isOnLine(lineOf([1, 0, 2], [3, 1, -2]), [7, 2, -2]) && !isOnLine(lineOf([1, 0, 2], [3, 1, -2]), [4, 1, 1]));
  assert.deepEqual(throughPoints([2, 0, 1], [5, 4, -1]).direction, [3, 4, -2]);
  assert.ok(isOnLine(lineOf([1, 1, 1], [1, 2, 1]), [3, 5, 3]) && isMultiple([1, 2, 1], [-2, -4, -2]));
  // 2: Cartesian form
  assert.equal(cartesian([2, -1, 5], [3, 4, -2]), 'frac(x-2, 3)=frac(y+1, 4)=frac(z-5, -2)');

  assert.equal(cartesian([1, 2, 3], throughPoints([1, 2, 3], [3, 5, 2]).direction), 'frac(x-1, 2)=frac(y-2, 3)=frac(z-3, -1)');
  assert.ok(near(((3 - 1) / 2), 1) && near((5 - 2) / 3, 1) && near((2 - 3) / -1, 1), 'B satisfies the Cartesian form');
  assert.ok(near((3 - 1) / 2, (3 - -1) / 4) && near((3 - -1) / 4, (1 + 2) / 3), 't = 1 on the 3 - y example');
  assert.deepEqual(plus([1, 3, -2], [2, -4, 3]), [3, -1, 1]);
  assert.ok(near((5 - 1) / 4, 1) && near((-1 + 3) / 2, 1) && near((1 - 2) / -1, 1), 'the faded Cartesian check');
  // 3: parallel and the same line
  const l1 = lineOf([1, 2, 3], [2, -4, 6]);
  assert.equal(relation(l1, lineOf([0, 1, 5], [-1, 2, -3])).kind, 'parallel');
  assert.ok(near(-1 / 2, (0 - 1) / 2) && near(2 - 4 * (-1 / 2), 4));
  assert.equal(relation(l1, lineOf([3, -2, 9], [1, -2, 3])).kind, 'same');
  assert.ok(!isMultiple([2, -4, 6], [1, 2, 3]));
  assert.equal(relation(lineOf([1, 0, 0], [1, 2, -3]), lineOf([0, 1, 1], [3, 6, -9])).kind, 'parallel');
  // 4: meeting and skew
  const m1 = lineOf([1, 2, 3], [2, 1, -1]);
  const meet = relation(m1, lineOf([4, 5, 2], [1, -1, -1]));
  assert.equal(meet.kind, 'meet');
  assert.deepEqual([meet.lambda, meet.mu, meet.point], [2, 1, [5, 4, 1]]);
  assert.deepEqual([meet.lambda, meet.mu, meet.point], [2, 1, LINES.meet.meetsAt]);
  const skew = relation(m1, lineOf([4, 5, 0], [1, -1, -1]));
  assert.equal(skew.kind, 'skew');
  assert.deepEqual([skew.lambda, skew.mu], [2, 1]);
  assert.deepEqual([3 - skew.lambda, 0 - skew.mu], [1, -1]);
  const sub = relation(lineOf([2, 0, 1], [1, 2, 3]), lineOf([4, 1, 6], [1, -1, 2]));
  assert.equal(sub.kind, 'meet');
  assert.deepEqual([sub.lambda, sub.mu, sub.point], [1, -1, [3, 2, 4]]);
  const faded = relation(lineOf([1, 0, 2], [1, 2, -1]), lineOf([0, 3, 1], [2, -1, 0]));
  assert.equal(faded.kind, 'meet');
  assert.deepEqual([faded.lambda, faded.mu, faded.point], [1, 1, [2, 2, 1]]);
  // 5: angles
  assert.equal(oneDecimal(acuteAngle([2, 1, -1], [1, -1, -1])), 61.9);
  assert.equal(dotProduct([2, 1, -1], [1, -1, -1]), 2);
  assert.ok(near(2 / (Math.sqrt(6) * Math.sqrt(3)), 0.4714045207910317));
  assert.equal(dotProduct([2, -1, 2], [1, 2, -2]), -4);
  assert.equal(oneDecimal(angleBetween([2, -1, 2], [1, 2, -2])), 116.4);
  assert.equal(oneDecimal(acuteAngle([2, -1, 2], [1, 2, -2])), 63.6);
  assert.equal(dotProduct([3, 4, 12], [1, -2, 2]), 19);
  assert.equal(lengthOf([3, 4, 12]), 13);
  assert.equal(oneDecimal(angleBetween([3, 4, 12], [1, -2, 2])), 60.8);

  assert.equal(dotProduct([2, -2, 2], [3, 4, -2]) + 0, -6);
  const kW = -(2 * 3 + (-1) * -2) / 4;
  assert.equal(kW, -2);
  assert.ok(near(dotProduct([2, kW, -1], [3, 4, -2]), 0));
  assert.equal(dotProduct([3, 0, 4], [1, 2, 2]), 11);
  assert.equal(oneDecimal(angleBetween([3, 0, 4], [1, 2, 2])), 42.8);
  // 6: putting it together
  const first = throughPoints([2, 1, -1], [4, 2, 1]);
  assert.deepEqual(first.direction, [2, 1, 2]);
  const second = lineOf([5, 1, 5], [1, 2, -2]);
  const together = relation(first, second);
  assert.equal(together.kind, 'meet');
  assert.deepEqual([together.lambda, together.mu, together.point], [2, 1, [6, 3, 3]]);
  assert.equal(dotProduct(first.direction, second.direction), 0);
  const skewPoints = relation(throughPoints([0, 1, 2], [2, 2, 5]), throughPoints([3, -1, 0], [4, 1, 2]));
  assert.equal(skewPoints.kind, 'skew');
  assert.deepEqual([2 + 3 * skewPoints.lambda, 2 * skewPoints.mu].map((x) => Math.round(x * 3) / 3), [10, 14 / 3].map((x) => Math.round(x * 3) / 3));
  const fadedTogether = relation(lineOf([0, 1, 1], [1, 2, 2]), lineOf([-1, 2, 1], [2, 1, 2]));
  assert.deepEqual([fadedTogether.kind, fadedTogether.lambda, fadedTogether.mu, fadedTogether.point], ['meet', 1, 1, [1, 3, 3]]);
  assert.equal(dotProduct([1, 2, 2], [2, 1, 2]), 8);
  assert.equal(oneDecimal(angleBetween([1, 2, 2], [2, 1, 2])), 27.3);
  // flip it
  assert.ok(isOnLine(lineOf([1, 2, 3], [2, -1, 4]), [5, 0, 11]));
  assert.ok(isOnLine(lineOf([2, 0, -1], [1, 3, 2]), [4, 6, 3]));
  const kSolved = relation(lineOf([1, 0, 2], [1, 2, 1]), lineOf([3, 1, 2], [-1, 1, 1]));
  assert.ok(near(kSolved.lambda, 1) && near(kSolved.mu, 1) && near(2 + kSolved.lambda - kSolved.mu, 2));
  assert.equal(relation(lineOf([1, 0, 2], [1, 2, 1]), lineOf([3, 1, 2], [-1, 1, 1])).kind, 'meet');
  assert.ok(isOnLine(lineOf([1, -2, 3], [2, 1, -1]), [7, 1, 0]) && isOnLine(lineOf([1, 2, 3], [2, -1, 4]), pointAt(lineOf([1, 2, 3], [2, -1, 4]), 2)));
  assert.ok(isOnLine(lineOf([1, 0, 2], [1, 2, 1]), [2, 2, 3]), 'the flip-it forwards example point (5, 2, 5) is a different line: see below');
  assert.deepEqual(pointAt(lineOf([1, 0, 3], [2, 1, 1]), 2), [5, 2, 5]);

});

test('every blank in a "Now you finish it" example is right', () => {
  const blocks = SOURCE.split(/(?=<div class="worked faded")/).filter((block) => block.startsWith('<div class="worked faded"')).map((block) => block.split('</details>')[0]);
  assert.equal(blocks.length, 6);
  const answers = blocks.map((block) => [...block.matchAll(/data-answers="([^"]*)"/g)].map((found) => Number(found[1])));
  // 1: the line through A(2, 0, 1) and B(5, 4, -1)
  assert.deepEqual(answers[0], throughPoints([2, 0, 1], [5, 4, -1]).direction);
  // 2: r = col(1, -3, 2) + lambda col(4, 2, -1) in Cartesian form: the bottoms, then the number in y + 3
  assert.deepEqual(answers[1], [4, 2, -1, 3]);
  // 3: col(3, 6, -9) = 3 col(1, 2, -3); lambda = -1 at (0, 1, 1) on the first line; the y-component is -2
  const line = lineOf([1, 0, 0], [1, 2, -3]);
  assert.deepEqual(answers[2], [3, (0 - 1) / 1, pointAt(line, -1)[1]]);
  assert.ok(isMultiple([3, 6, -9], [1, 2, -3]) && near(3 * 1, 3));
  // 4: the lines meet at lambda = 1, mu = 1; the y equation 2 lambda and 3 - mu are both 2
  const meet = relation(lineOf([1, 0, 2], [1, 2, -1]), lineOf([0, 3, 1], [2, -1, 0]));
  assert.deepEqual(answers[3], [meet.lambda, meet.mu, 2 * meet.lambda, 3 - meet.mu]);
  // 5: the scalar product and the two lengths
  assert.deepEqual(answers[4], [dotProduct([3, 0, 4], [1, 2, 2]), lengthOf([3, 0, 4]), lengthOf([1, 2, 2])]);
  // 6: mu = 1, the scalar product 8, and the angle 27.3
  assert.deepEqual(answers[5], [1, dotProduct([1, 2, 2], [2, 1, 2]), oneDecimal(angleBetween([1, 2, 2], [2, 1, 2]))]);
});

// ---------------------------------------------------------------- the figures
function arrowsOf(svg) {
  return [...svg.matchAll(/<g class="vec" data-name="([^"]*)" data-from="([^"]*)" data-vec="([^"]*)">/g)]
    .map((found) => ({ name: found[1], from: found[2].split(',').map(Number), vec: found[3].split(',').map(Number) }));
}
const guidesOf = (svg) => [...svg.matchAll(/<line class="guide" data-name="([^"]*)" data-from="([^"]*)" data-vec="([^"]*)"/g)]
  .map((found) => ({ name: found[1], from: found[2].split(',').map(Number), vec: found[3].split(',').map(Number) }));
/** The arrow lies along the line: it starts on it and runs in its direction. */
const liesAlong = (arrow, line) => isOnLine(line, arrow.from) && isMultiple(arrow.vec, line.direction);

test('the figures are drawn from the lines they stand for', () => {
  const draw = (id) => FIGURES[id]();
  const lineFigure = arrowsOf(draw('vector-lines-3d-line'));
  assert.ok(lineFigure.some((arrow) => arrow.name === 'a' && sameVector(arrow.vec, LINES.line.point)), 'the position vector a');
  assert.ok(lineFigure.some((arrow) => arrow.name === 'l' && liesAlong(arrow, LINES.line)));
  // the two parallel lines of the worked example: each arrow is the direction vector the page prints, lying along its line
  const parallelSvg = draw('vector-lines-3d-parallel');
  const { first: parallelFirst, second: parallelSecond } = LINES.parallel;
  const parallelArrows = arrowsOf(parallelSvg);
  for (const [name, line] of [['d1', parallelFirst], ['d2', parallelSecond]]) {
    const direction = parallelArrows.find((arrow) => arrow.name === name);
    assert.ok(liesAlong(direction, line) && sameVector(direction.vec, line.direction), name);
  }
  const edges = [...parallelSvg.matchAll(/data-edge="(l[12])" data-from="([^"]*)" data-to="([^"]*)"/g)];
  assert.deepEqual(edges.map((found) => found[1]), ['l1', 'l2']);
  for (const [, name, ...ends] of edges) for (const end of ends) assert.ok(isOnLine(LINES.parallel[name === 'l1' ? 'first' : 'second'], end.split(',').map(Number)), name);
  assert.ok(isMultiple(parallelFirst.direction, parallelSecond.direction) && !isOnLine(parallelFirst, parallelSecond.point));
  assert.deepEqual([parallelSecond.point, parallelFirst.direction, parallelSecond.direction].map((vec) => [...vec]), [[0, 1, 5], [2, -4, 6], [-1, 2, -3]]);
  assert.ok(SOURCE.includes('{m:l_1} is {m:r=col(1, 2, 3)+lambda col(2, -4, 6)} and {m:l_2} is {m:r=col(0, 1, 5)+mu col(-1, 2, -3)}'));
  assert.ok(SOURCE.indexOf('so they are different parallel lines.') < SOURCE.indexOf('{fig:vector-lines-3d-parallel}'), 'after the example it draws');
  const meetFigure = arrowsOf(draw('vector-lines-3d-meet'));
  assert.ok(liesAlong(meetFigure.find((arrow) => arrow.name === 'l1'), LINES.meet.first));
  assert.ok(liesAlong(meetFigure.find((arrow) => arrow.name === 'l2'), LINES.meet.second));
  const skewFigure = arrowsOf(draw('vector-lines-3d-skew'));
  assert.ok(liesAlong(skewFigure.find((arrow) => arrow.name === 'l1'), LINES.skew.first));
  assert.ok(liesAlong(skewFigure.find((arrow) => arrow.name === 'l2'), LINES.skew.second));
  const whichFigure = arrowsOf(draw('vector-lines-3d-which'));
  assert.ok(liesAlong(whichFigure.find((arrow) => arrow.name === 'l1'), LINES.which.first));
  assert.ok(liesAlong(whichFigure.find((arrow) => arrow.name === 'l2'), LINES.which.second));
  const angleFigure = arrowsOf(draw('vector-lines-3d-angle'));
  assert.ok(liesAlong(angleFigure.find((arrow) => arrow.name === 'l1'), LINES.angle.first));
  assert.ok(liesAlong(angleFigure.find((arrow) => arrow.name === 'l2'), LINES.angle.second));
});

test('the figures agree with the geometry: where lines meet, where they pass, and the gap between skew lines', () => {
  assert.equal(relation(LINES.meet.first, LINES.meet.second).kind, 'meet');
  assert.deepEqual(relation(LINES.meet.first, LINES.meet.second).point, LINES.meet.meetsAt);
  const skew = relation(LINES.skew.first, LINES.skew.second);
  assert.equal(skew.kind, 'skew');
  // at the place they pass, the same x and y: the heights differ by the gap that is drawn
  const [firstPoint, secondPoint] = [pointAt(LINES.skew.first, skew.lambda), pointAt(LINES.skew.second, skew.mu)];
  assert.deepEqual(firstPoint.slice(0, 2), secondPoint.slice(0, 2));
  assert.deepEqual(secondPoint, LINES.skew.gapFrom);
  assert.equal(firstPoint[2] - secondPoint[2], LINES.skew.gapHeight);
  const gap = guidesOf(FIGURES['vector-lines-3d-skew']()).find((guide) => guide.name === 'gap');
  assert.deepEqual([gap.from, gap.vec], [LINES.skew.gapFrom, [0, 0, LINES.skew.gapHeight]]);
  assert.equal(relation(LINES.which.first, LINES.which.second).kind, 'skew');
  assert.deepEqual(relation(LINES.angle.first, LINES.angle.second).point, LINES.angle.crossAt);
  assert.deepEqual(pointAt(LINES.line, LINES.line.steps), [2, 3, 2]);
});

test('every figure has a title and a description, an id from the topic, and the question figures do not give the answer', () => {
  const ids = Object.keys(FIGURES);
  assert.equal(ids.length, 6);
  for (const id of ids) {
    assert.ok(id.startsWith('vector-lines-3d-'), id);
    const svg = FIGURES[id]();
    assert.match(svg, /role="img"/);
    assert.match(svg, new RegExp(`aria-labelledby="${id}-t ${id}-d"`));
    const title = /<title id="[^"]*">([^<]*)<\/title>/.exec(svg)[1];
    const description = /<desc id="[^"]*">([^<]*)<\/desc>/.exec(svg)[1];
    assert.ok(title.length > 10 && description.length > 80, id);
    assert.doesNotMatch(svg, /<script|href="http|xlink:href/);
  }
  for (const id of ['vector-lines-3d-which', 'vector-lines-3d-angle']) {
    const svg = FIGURES[id]();
    const words = `${/<title[^>]*>([^<]*)</.exec(svg)[1]} ${/<desc[^>]*>([^<]*)</.exec(svg)[1]}`;
    assert.doesNotMatch(words, /skew|parallel|perpendicular|acute|degrees|\b\d+\.\d\b|never meet|do not meet|does not meet/i, `${id} gives away its answer`);
  }
  // every figure the page uses exists, and every figure is used
  const used = [...SOURCE.matchAll(/\{fig:([a-z0-9-]+)\}/g)].map((found) => found[1]).sort();
  assert.deepEqual(used, [...ids].sort());
});

test('the page prints the lines the figures draw', () => {
  const text = decode(SOURCE);
  assert.ok(text.includes(lineText('r', LINES.line.point, LINES.line.direction)), 'the line figure');
  assert.ok(text.includes(lineText('r', LINES.meet.first.point, LINES.meet.first.direction)) && text.includes(lineText('r', LINES.meet.second.point, LINES.meet.second.direction, 'mu')), 'the meeting lines');
  assert.ok(text.includes(lineText('r', LINES.skew.second.point, LINES.skew.second.direction, 'mu')), 'the skew lines');
  assert.ok(text.includes(lineText('r', LINES.which.first.point, LINES.which.first.direction)) && text.includes(lineText('r', LINES.which.second.point, LINES.which.second.direction, 'mu')), 'the question lines');
  assert.ok(text.includes(lineText('r', LINES.angle.first.point, LINES.angle.first.direction)), 'the angle lines');
  assert.ok(text.includes(lineText('r', LINES.angle.second.point, LINES.angle.second.direction, 'mu')));
});

// ---------------------------------------------------------------- the checker, the keys and the structure
test('every accepted answer is accepted by the checker, in the mode the question names, and no wrong answer with a message is also right', () => {
  assert.ok(typed.length >= 55, `the page has ${typed.length} typed questions`);
  const rejected = [];
  const clashes = [];
  for (const question of typed) {
    for (const key of question.keys) if (!matches(key, question.keys, question.mode)) rejected.push(`[${question.mode}] ${key}`);
    for (const wrong of question.wrongs) {
      for (const alternative of wrong.value.split(';')) if (matches(alternative, question.keys, question.mode)) clashes.push(`[${question.mode}] "${alternative}" is also right for ${question.keys.join(' ; ')}`);
    }
  }
  assert.deepEqual(rejected, []);
  assert.deepEqual(clashes, []);
  assert.deepEqual([...new Set(typed.map((question) => question.mode))].sort(), ['matrix', 'value']);
  const fraction = typed.find((question) => question.keys[0] === '4/21');
  assert.ok(matches('4/21', fraction.keys, 'value') && !matches('0.19', fraction.keys, 'value'), 'a rounded decimal is not the fraction');
  const angle = typed.find((question) => question.keys[0] === '79');
  assert.ok(matches('79.0', angle.keys, 'value') && !matches('79.1', angle.keys, 'value'));
});

test('the matrix keys are readable, the right size, within the box limit, and are columns of three', () => {
  for (const question of gridQuestions) {
    for (const key of question.keys) {
      const read = readMatrix(key);
      assert.ok(read.ok, `${key} is readable`);
      assert.equal(read.rows.length, question.rows, `${key}: rows`);
      assert.ok(read.rows.every((row) => row.length === question.cols), `${key}: columns`);
      assert.ok(read.rows.every((row) => row.every((entry) => entry.length <= MAX_ENTRY_LENGTH)), `${key}: an entry is longer than a grid box holds`);
    }
    for (const wrong of question.wrongs) assert.ok(readMatrix(wrong.value).ok, `${wrong.value} is readable as a matrix`);
    assert.equal(question.cols, 1, 'a column vector');
    assert.equal(question.rows, 3);
  }
  assert.ok(gridQuestions.length >= 12, `${gridQuestions.length} matrix questions`);
});

test('every question has hints and a worked solution, and every multiple-choice question has one right option and a reason for each other option', () => {
  const problems = [];
  for (const question of QUESTIONS) {
    const name = plain(question.text).slice(0, 50);
    if (question.ladderSteps < 2) problems.push(`${name}: fewer than two hints`);
    if (!/<div class="solution">/.test(question.block)) problems.push(`${name}: no solution`);
    if (question.type === 'mc') {
      const rightOptions = question.block.match(/<li data-correct>/g) ?? [];
      const reasons = question.block.match(/<li data-why="[^"]+">/g) ?? [];
      if (rightOptions.length !== 1) problems.push(`${name}: ${rightOptions.length} right options`);
      if (reasons.length < 2) problems.push(`${name}: fewer than two reasons`);
      if (reasons.length !== question.options.length - 1) problems.push(`${name}: a reason for every other option`);
      for (const option of question.options) if (/\{m:/.test(option.why)) problems.push(`${name}: maths shorthand in an attribute`);
    }
  }
  assert.deepEqual(problems, []);
});

test('every typed question has at least one named wrong answer, each with a different value', () => {
  for (const question of typed) {
    assert.ok(question.wrongs.length >= 1, nameOf(question));
    const values = question.wrongs.map((wrong) => wrong.value);
    assert.equal(new Set(values).size, values.length, nameOf(question));
  }
});

test('the real slips are all on the page: no third equation, parallel not skew, obtuse for acute, direction for position, signs of the point', () => {
  const everything = spoken(SOURCE);
  for (const slip of [/did not test the z equation/, /not check the third component/, /obtuse angle/, /calculator was in radians/, /position vector of B/, /A minus B/, /skew lines are not parallel/i, /signs of the point/i, /position vector as the direction|position vector of \{?m?:?B/]) {
    assert.match(everything, slip);
  }
});

test('the page has the sections and the minimum counts a Further Pure topic needs', () => {
  assert.ok(QUESTIONS.length >= 80, `${QUESTIONS.length} questions`);
  assert.ok((SOURCE.match(/<h2>Check your knowledge:/g) ?? []).length >= 8);
  for (const heading of ['Warm-up: what do you remember?', 'Flip it: from the point back to the line', 'Spot the mistake', 'Check your knowledge: mixed review', 'Exam style', 'Why it works', 'Common traps', 'I can&hellip;']) {
    assert.ok(SOURCE.includes(`<h2>${heading}</h2>`), heading);
  }
  assert.ok(choices.length >= 20, `${choices.length} multiple-choice questions`);
  assert.equal(SOURCE.split('<h2>Spot the mistake</h2>')[1].split('</section>')[0].match(/<div class="q"/g).length, 6);
  assert.equal(SOURCE.split('<h2>Check your knowledge: mixed review</h2>')[1].split('</section>')[0].match(/<div class="q"/g).length, 10);
  assert.ok(written.length >= 5, 'written answers with a mark scheme');
});

test('every numbered lesson has a Key idea, a worked example and a "Now you finish it" example, and they run 1 to 6', () => {
  const numbers = [...SOURCE.matchAll(/<h2>(\d+)\.\s/g)].map((found) => found[1]);
  assert.deepEqual(numbers, ['1', '2', '3', '4', '5', '6']);
  for (const chunk of SOURCE.split(/(?=<section[ >])/)) {
    const heading = /<h2>(\d+\.\s[\s\S]*?)<\/h2>/.exec(chunk)?.[1];
    if (!heading) continue;
    assert.match(chunk, /class="key"/, `${heading}: Key idea`);
    assert.match(chunk, /class="worked"/, `${heading}: worked example`);
    assert.match(chunk, /class="worked faded"/, `${heading}: faded example`);
  }
  const order = [...SOURCE.matchAll(/<h2>(\d+\. [^<]*|Check your knowledge: [^<]*)<\/h2>/g)].map((found) => found[1]);
  order.forEach((heading, i) => { if (/^\d/.test(heading)) assert.match(order[i + 1], /^Check your knowledge: /, `${heading} is followed by its check set`); });
});

test('every exam part has a mark scheme with one line for each mark, and the marks in its text agree', () => {
  const examSection = SOURCE.split('<section class="exam-section">')[1].split('</section>')[0];
  const parts = QUESTIONS.filter((question) => examSection.includes(question.block.slice(0, 200)));
  assert.equal(parts.length, 13, 'thirteen exam parts');
  let totalMarks = 0;
  for (const part of parts) {
    const lines = [...(/<ul class="markscheme">([\s\S]*?)<\/ul>/.exec(part.block)?.[1] ?? '').matchAll(/<li><b>([MAB])1<\/b>/g)];
    const stated = /\[(\d+) marks?\]/.exec(part.text);
    assert.ok(stated, `${plain(part.text).slice(0, 40)}: a mark total in the text`);
    assert.equal(part.marks, Number(stated[1]), 'data-marks agrees with the text');
    assert.equal(lines.length, part.marks, `${plain(part.text).slice(0, 40)}: one mark-scheme line per mark`);
    totalMarks += part.marks;
  }
  assert.equal(totalMarks, 31);
  assert.ok(parts.filter((part) => part.type === 'show').length >= 4, 'written parts');
  assert.deepEqual(parts.map((part) => /<b>\(([a-z])\)<\/b>/.exec(part.text)?.[1]), 'abcdefghijklm'.split(''));
  assert.equal((examSection.match(/<p><b>Question \d\.<\/b>/g) ?? []).length, 5, 'five exam questions');
  // at least two questions use another topic: the scalar product and angles
  assert.ok(parts.filter((part) => /angle|perpendicular/.test(plain(part.text))).length >= 4);
});

test('the page names the calculator advice, the boards and the next topic, links nowhere outside the site, and is plain ASCII', () => {
  assert.match(SOURCE, /<b>Which exam boards need this\?<\/b>/);
  assert.match(SOURCE, /<b>Calculator or by hand\?<\/b>/);
  assert.match(SOURCE, /degrees<\/b> mode/);
  assert.match(SOURCE, /check your own specification/);
  assert.match(SOURCE, /in the topic on planes/);
  assert.deepEqual(SOURCE.match(/href="https?:/g) ?? [], []);
  assert.doesNotMatch(SOURCE, /data-say|<iframe|<script/);
  assert.ok(/^[\x00-\x7f]*$/.test(SOURCE), 'plain ASCII');
  assert.doesNotMatch(SOURCE, /\{know-more/);
});

test('a "How to type a matrix answer" list comes before the first matrix question', () => {
  const box = /<div class="key" id="how-to-type-matrix">([\s\S]*?)<\/div>/.exec(SOURCE);
  assert.ok(box, 'the box is there');
  assert.ok(SOURCE.indexOf('id="how-to-type-matrix"') < SOURCE.indexOf('data-mode="matrix"'));
  const bullets = box[1].match(/<li>/g) ?? [];
  assert.ok(bullets.length >= 4 && bullets.length <= 8, `${bullets.length} bullets`);
  for (const rule of ['Tab', 'arrow', 'Enter', '-3', '1/2', 'column']) assert.ok(box[1].includes(rule), rule);
});

test('the page covers what the syllabus lists for this topic and leaves the later topics alone', () => {
  const text = plain(SOURCE).toLowerCase();
  for (const word of ['direction vector', 'position vector', 'parameter', 'cartesian form', 'parallel', 'skew', 'point where', 'acute', 'perpendicular', 'scalar product', 'degrees']) assert.ok(text.includes(word), word);
  // planes, the vector product and distances are later topics, only named
  assert.doesNotMatch(text, /\b(cross product|vector product|equation of a plane|normal vector|shortest distance of)\b/);
  assert.doesNotMatch(text, /\bperpendicular distance\b/);
});
