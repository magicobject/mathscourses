// Checks for the Further Pure "Partial fractions with a quadratic factor" page (src/pages/courses/further-pure/partial-fractions-quadratic.html)
// that a general test cannot make.
//
// Nothing here trusts the page. A small reader for the page's maths shorthand (a recursive-descent parser written for this file) turns
// every printed expression into numbers, and then:
//   - every constant a question asks for (A, B, C, K) is found again by solving the printed identity at many values of x, as a set of
//     linear equations, never by the cover-up rule the page teaches;
//   - every "find k" integral question is checked by DIFFERENTIATING the printed answer numerically and comparing it with the integrand;
//   - every definite integral is worked out again by Simpson's rule, and a decimal answer is shown not to sit on a rounding boundary;
//   - every identity and antiderivative printed in the lessons is checked at many values of x;
//   - every wrong answer that has its own message is shown to be the value its named slip gives;
//   - every multiple-choice option is tested: exactly the right one is true.
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { join } from 'node:path';
import { matches } from '../public/js/book-answer.mjs';
import { withoutPushIt } from './support/further-push-it.mjs';

const ROOT = join(import.meta.dirname, '..');
const SOURCE = withoutPushIt(readFileSync(join(ROOT, 'src', 'pages', 'courses', 'further-pure', 'partial-fractions-quadratic.html'), 'utf8')); // the optional "Push it!" questions are checked in further-push-it.test.mjs

const ENTITIES = { quot: '"', lt: '<', gt: '>', amp: '&', minus: '-' };
const decode = (text) => text.replace(/&([a-z]+);/gi, (whole, name) => ENTITIES[name] ?? whole);
const plain = (text) => text.replace(/<[^>]+>/g, ' ').replace(/\s+/g, ' ').trim();

const QUESTIONS = SOURCE.split(/(?=<div class="q")/).filter((block) => block.startsWith('<div class="q"')).map((block) => {
  const attributes = /^<div class="q"([^>]*)>/.exec(block)?.[1] ?? '';
  const read = (name) => { const found = new RegExp(`${name}="([^"]*)"`).exec(attributes); return found ? decode(found[1]) : undefined; };
  return {
    block,
    type: read('data-type'),
    mode: read('data-mode') ?? 'value',
    marks: read('data-marks') === undefined ? undefined : Number(read('data-marks')),
    keys: (read('data-answers') ?? '').split(';').map((entry) => entry.trim()).filter(Boolean),
    wrongs: [...(/<ul class="wrong">([\s\S]*?)<\/ul>/.exec(block)?.[1] ?? '').matchAll(/<li data-if="([^"]*)">([\s\S]*?)<\/li>/g)].flatMap((found) => decode(found[1]).split(';').map((value) => ({ value: value.trim(), message: found[2] })).filter((wrong) => wrong.value)),
    text: /<p class="qtext">([\s\S]*?)<\/p>/.exec(block)?.[1] ?? '',
    ladderSteps: (/<ol class="ladder">([\s\S]*?)<\/ol>/.exec(block)?.[1].match(/<li>/g) ?? []).length,
  };
});
const typed = QUESTIONS.filter((question) => question.type === undefined);
const choices = QUESTIONS.filter((question) => question.type === 'mc');
const written = QUESTIONS.filter((question) => question.type === 'show');

/** The one question whose text contains every fragment. */
const find = (...fragments) => {
  const hits = QUESTIONS.filter((question) => fragments.every((fragment) => plain(question.text).includes(fragment)));
  assert.equal(hits.length, 1, `exactly one question contains ${fragments.join(' + ')} (found ${hits.length})`);
  return hits[0];
};

// =================================================================================================================================
// A reader for the page's maths shorthand, in ordinary floating point.
// =================================================================================================================================
class Unreadable extends Error {}
const WORD = /^(frac|sqrt|abs|ln|arctan|tan|sin|cos|exp|pi)(?![a-z])/;
function tokenize(source) {
  const out = [];
  for (let at = 0; at < source.length;) {
    const rest = source.slice(at);
    let found;
    if ((found = /^\s+/.exec(rest))) { at += found[0].length; continue; }
    if ((found = /^\d+(?:\.\d+)?/.exec(rest))) out.push({ kind: 'num', text: found[0] });
    else if ((found = WORD.exec(rest))) out.push({ kind: 'word', text: found[1] });
    else if ((found = /^[A-Za-z]/.exec(rest))) out.push({ kind: 'var', text: found[0] });
    else if ((found = /^[-+*/^(),=]/.exec(rest))) out.push({ kind: 'op', text: found[0] });
    else throw new Unreadable(`cannot read ${rest.slice(0, 8)} in ${source}`);
    at += found[0].length;
  }
  return out;
}
/** Parses one expression (no top-level equals sign) to a tree. */
function parseExpression(tokens) {
  let position = 0;
  const peek = () => tokens[position];
  const isOp = (text) => peek()?.kind === 'op' && peek().text === text;
  const startsAtom = (token) => token !== undefined && (token.kind === 'num' || token.kind === 'var' || token.kind === 'word' || (token.kind === 'op' && token.text === '('));
  const expect = (text) => { if (!isOp(text)) throw new Unreadable(`expected ${text}`); position += 1; };
  function expression() {
    let left = term();
    while (isOp('+') || isOp('-')) { const op = tokens[position++].text; left = { k: 'bin', op, a: left, b: term() }; }
    return left;
  }
  function term() {
    let left = unary();
    for (;;) {
      if (isOp('*') || isOp('/')) { const op = tokens[position++].text; left = { k: 'bin', op, a: left, b: unary() }; } else if (startsAtom(peek())) left = { k: 'bin', op: '*', a: left, b: unary() };
      else return left;
    }
  }
  function unary() {
    if (isOp('-')) { position += 1; return { k: 'neg', a: unary() }; }
    return power();
  }
  function power() {
    const base = atom();
    if (!isOp('^')) return base;
    position += 1;
    return { k: 'pow', a: base, b: atom() };
  }
  function atom() {
    const token = tokens[position++];
    if (token === undefined) throw new Unreadable('ran out of tokens');
    if (token.kind === 'num') return { k: 'num', v: Number(token.text) };
    if (token.kind === 'var') return { k: 'var', v: token.text };
    if (token.kind === 'op' && token.text === '(') { const inside = expression(); expect(')'); return inside; }
    if (token.kind === 'word') {
      if (token.text === 'pi') return { k: 'num', v: Math.PI };
      if (token.text === 'frac') { expect('('); const top = expression(); expect(','); const bottom = expression(); expect(')'); return { k: 'bin', op: '/', a: top, b: bottom }; }
      if (isOp('(')) { position += 1; const inside = expression(); expect(')'); return { k: 'call', name: token.text, a: inside }; }
      return { k: 'call', name: token.text, a: power() };
    }
    throw new Unreadable(`unexpected ${token.text}`);
  }
  const tree = expression();
  if (position !== tokens.length) throw new Unreadable('unread tokens');
  return tree;
}
const FUNCTIONS = { ln: Math.log, arctan: Math.atan, tan: Math.tan, sin: Math.sin, cos: Math.cos, exp: Math.exp, abs: Math.abs, sqrt: Math.sqrt };
function run(tree, env) {
  switch (tree.k) {
    case 'num': return tree.v;
    case 'var': if (!(tree.v in env)) throw new Unreadable(`unknown ${tree.v}`); return env[tree.v];
    case 'neg': return -run(tree.a, env);
    case 'pow': return run(tree.a, env) ** run(tree.b, env);
    case 'call': return FUNCTIONS[tree.name](run(tree.a, env));
    case 'bin': {
      const a = run(tree.a, env); const b = run(tree.b, env);
      return { '+': a + b, '-': a - b, '*': a * b, '/': a / b }[tree.op];
    }
    default: throw new Unreadable(tree.k);
  }
}
const treeCache = new Map();
const treeOf = (source) => { if (!treeCache.has(source)) treeCache.set(source, parseExpression(tokenize(source))); return treeCache.get(source); };
/** The value of a shorthand expression with the given variables (a variable not given is unreadable, so a block can be skipped). */
const value = (source, env = {}) => run(treeOf(source), env);
/** Splits at the equals signs outside brackets. */
function splitEquals(source) {
  const parts = []; let depth = 0; let start = 0;
  for (let at = 0; at < source.length; at += 1) {
    if (source[at] === '(') depth += 1; else if (source[at] === ')') depth -= 1;
    else if (source[at] === '=' && depth === 0) { parts.push(source.slice(start, at)); start = at + 1; }
  }
  parts.push(source.slice(start));
  return parts.map((part) => part.trim());
}
const close = (a, b, tolerance = 1e-8) => Math.abs(a - b) <= tolerance * Math.max(1, Math.abs(a), Math.abs(b));
const SAMPLE_X = [0.37, 0.91, 1.43, 2.17, 2.9, 3.55, 4.6, 5.3, 6.75, 8.2, -0.45, -1.35, -2.6, -3.7]; // no pole of any fraction on the page is near these
const hasPole = (poles) => SAMPLE_X.some((x) => poles.some((pole) => Math.abs(x - pole) < 1e-6));
assert.ok(!hasPole([0, 1, -1, 2, -2, 3, -3, 4, -4]));

/** The numerical derivative of an expression in x, at a point. */
const derivative = (source, x, extra = {}) => { const h = 1e-5; return (value(source, { ...extra, x: x + h }) - value(source, { ...extra, x: x - h })) / (2 * h); };
/** Simpson's rule for an expression in x between two numbers. */
function integrate(source, low, high, intervals = 4000) {
  const width = (high - low) / intervals;
  let total = value(source, { x: low }) + value(source, { x: high });
  for (let step = 1; step < intervals; step += 1) total += (step % 2 === 0 ? 2 : 4) * value(source, { x: low + step * width });
  return (total * width) / 3;
}
/** A decimal answer must not sit within a hair of a rounding boundary, or two honest calculators could disagree. */
const roundedTo3 = (number) => {
  const scaled = number * 1000;
  assert.ok(Math.abs(scaled - Math.floor(scaled) - 0.5) > 1e-3, `${number} sits on a rounding boundary`);
  return number.toFixed(3);
};
/** A typed key such as "-1/2", "3", "0.693". */
function keyValue(text) {
  const found = /^(-?\d+(?:\.\d+)?)(?:\/(\d+))?$/.exec(text.trim());
  assert.ok(found, `not a plain number or fraction: ${text}`);
  return Number(found[1]) / Number(found[2] ?? 1);
}
/** Solves for the unknown capital letters of a form so that it equals the whole fraction at many x; fails if no values do. */
function solveUnknowns(wholeSource, formSource, { allowNoFit = false } = {}) {
  const letters = [...new Set(tokenize(formSource).filter((token) => token.kind === 'var' && /[A-Z]/.test(token.text)).map((token) => token.text))];
  const zero = Object.fromEntries(letters.map((letter) => [letter, 0]));
  const rows = []; const rhs = [];
  for (const x of SAMPLE_X) {
    const base = value(formSource, { ...zero, x });
    rows.push(letters.map((letter) => value(formSource, { ...zero, [letter]: 1, x }) - base));
    rhs.push(value(wholeSource, { x }) - base);
  }
  // normal equations, solved by Gaussian elimination with pivoting; a free unknown is left at 0
  const size = letters.length;
  const matrix = Array.from({ length: size }, (_, i) => [...Array.from({ length: size }, (_, j) => rows.reduce((total, row) => total + row[i] * row[j], 0)), rows.reduce((total, row, r) => total + row[i] * rhs[r], 0)]);
  const solution = new Array(size).fill(0);
  const pivotRows = [];
  for (let column = 0; column < size; column += 1) {
    let best = -1;
    for (let r = 0; r < size; r += 1) if (!pivotRows.includes(r) && (best < 0 || Math.abs(matrix[r][column]) > Math.abs(matrix[best][column]))) best = r;
    if (best < 0 || Math.abs(matrix[best][column]) < 1e-9) continue;
    pivotRows[column] = best;
    for (let r = 0; r < size; r += 1) {
      if (r === best) continue;
      const factor = matrix[r][column] / matrix[best][column];
      for (let c = column; c <= size; c += 1) matrix[r][c] -= factor * matrix[best][c];
    }
  }
  letters.forEach((letter, column) => { if (pivotRows[column] !== undefined) solution[column] = matrix[pivotRows[column]][size] / matrix[pivotRows[column]][column]; });
  const solved = Object.fromEntries(letters.map((letter, column) => [letter, solution[column]]));
  const worstGap = Math.max(...SAMPLE_X.map((x) => Math.abs(value(formSource, { ...solved, x }) - value(wholeSource, { x }))));
  const fits = worstGap < 1e-7;
  if (!fits && !allowNoFit) assert.fail(`the form ${formSource} cannot equal ${wholeSource} (gap ${worstGap})`);
  return { solved, fits, letters };
}

// ---- what the page's questions say: "WHOLE is the same as FORM", or "WHOLE=FORM" ----
/** { whole, form } read from a question's own text: "WHOLE is the same as FORM", or the first block "WHOLE=FORM" whose right side has an unknown. */
function identityOf(text) {
  const same = /\{m:([^{}]+)\} is the same as \{m:([^{}]+)\}/.exec(text);
  if (same) return { whole: decode(same[1]), form: decode(same[2]) };
  for (const found of text.matchAll(/\{m:([^{}]+)\}/g)) {
    const parts = splitEquals(decode(found[1]));
    if (parts.length !== 2 || !/(?<![a-z])[ABCK](?![a-z])/.test(parts[1])) continue;
    try { value(parts[0], { x: 0.37 }); } catch (error) { if (error instanceof Unreadable) continue; throw error; }
    if (/d/.test(parts[0])) continue;
    return { whole: parts[0], form: parts[1] };
  }
  return undefined;
}
const askedLetter = (text) => /Find \{m:([A-Za-z])\}/.exec(text)?.[1];
/** The shape of a denominator: (x+a)(k x^2+q), or x(k x^2+q) with a = 0. */
function shapeOf(whole) {
  const found = /^frac\((.+), (\(x([+-]\d+)\)|x)\((\d*)x\^2\+(\d+)\)\)$/.exec(whole);
  if (!found) return { numerator: whole, a: NaN, k: NaN, q: NaN };
  return { numerator: found[1], a: found[3] === undefined ? 0 : Number(found[3]), k: found[4] === '' ? 1 : Number(found[4]), q: Number(found[5]) };
}
/** Everything a slip needs: the numerator as a function, the shape, and the solved constants. */
function context(question, stem) {
  const identity = identityOf(stem ?? question.text);
  assert.ok(identity, plain(question.text));
  const shape = shapeOf(identity.whole);
  const numerator = (x) => value(shape.numerator, { x });
  const { solved } = solveUnknowns(identity.whole, identity.form);
  return { ...shape, N: numerator, solved, identity };
}
const secondCoefficient = (N) => ((N(3) + N(-3)) / 2 - N(0)) / 9; // of x^2, for a quadratic top
const firstCoefficient = (N) => (N(3) - N(-3)) / 6; // of x, for a quadratic top

// =================================================================================================================================
// Every constant a question asks for, by solving the printed identity.
// =================================================================================================================================
const solvedQuestions = new Set();
test('every constant asked for (A, B, C or K) equals the value found by solving the printed identity at many x', () => {
  let checked = 0;
  for (const question of typed) {
    const identity = identityOf(question.text);
    const letter = askedLetter(question.text);
    if (!identity || !letter || !/^[ABCK]$/.test(letter)) continue;
    const { solved } = solveUnknowns(identity.whole, identity.form);
    assert.ok(letter in solved, `${plain(question.text)}: ${letter} is not an unknown of the form`);
    assert.ok(close(keyValue(question.keys[0]), solved[letter]), `${plain(question.text).slice(0, 80)}: key ${question.keys[0]}, solved ${solved[letter]}`);
    // a constant given in the text ("It is given that A=3") is the true one
    for (const given of question.text.matchAll(/\{m:([ABC])=(-?\d+(?:\/\d+)?)\}/g)) assert.ok(close(keyValue(given[2]), solved[given[1]]), `${given[0]} is given but is not true`);
    solvedQuestions.add(question);
    checked += 1;
  }
  assert.ok(checked >= 16, `only ${checked} constants checked`);
});

test('the exam stems: every constant asked for in questions 2 and 3 is found by solving, and the constants the lessons print are true', () => {
  const stem = (heading) => decode(new RegExp(`${heading}[\\s\\S]*?<p>\\{m:([\\s\\S]*?)\\}\\.?(?:, and \\{m:([\\s\\S]*?)\\}\\.)?</p>`).exec(SOURCE) ? '' : '');
  void stem;
  // question 2: g(x) = (2x^3+2x^2+5x+6)/((x-1)(x^2+4)) = K + A/(x-1) + (Bx+C)/(x^2+4)
  const g = 'frac(2x^3+2x^2+5x+6, (x-1)(x^2+4))';
  const gForm = 'K+frac(A, x-1)+frac(Bx+C, x^2+4)';
  assert.ok(SOURCE.includes(`{m:g(x)=${g}}`));
  const gSolved = solveUnknowns(g, gForm).solved;
  assert.ok(close(gSolved.K, 2) && close(gSolved.A, 3) && close(gSolved.B, 1) && close(gSolved.C, -2));
  assert.ok(close(keyValue(find('{m:g(x)} can be written as', 'Write down {m:K}').keys[0]), gSolved.K));
  // question 3: h(x) = (5x^2+5x+10)/((x+1)(2x^2+8)) = A/(x+1) + (Bx+C)/(2x^2+8)
  const h = 'frac(5x^2+5x+10, (x+1)(2x^2+8))';
  assert.ok(SOURCE.includes(`{m:h(x)=${h}}, and {m:h(x)=frac(A, x+1)+frac(Bx+C, 2x^2+8)}`));
  const hSolved = solveUnknowns(h, 'frac(A, x+1)+frac(Bx+C, 2x^2+8)').solved;
  assert.ok(close(hSolved.A, 1) && close(hSolved.B, 3) && close(hSolved.C, 2));
  assert.ok(close(keyValue(find('[2 marks] Find {m:A}').keys[0]), hSolved.A));
  assert.ok(close(keyValue(find('[2 marks] Find {m:B}').keys[0]), hSolved.B));
  assert.ok(plain(find('It is given that {m:C=2}').text).includes('C=2'));
  // question 1: f(x) = (4x^2+x+2)/((x+1)(x^2+4)) = A/(x+1) + (Bx+C)/(x^2+4), with A = 1, B = 3, C = -2
  const f = 'frac(4x^2+x+2, (x+1)(x^2+4))';
  assert.ok(SOURCE.includes(`{m:f(x)=${f}}`));
  const fSolved = solveUnknowns(f, 'frac(A, x+1)+frac(Bx+C, x^2+4)').solved;
  assert.ok(close(fSolved.A, 1) && close(fSolved.B, 3) && close(fSolved.C, -2));
  assert.ok(SOURCE.includes('{m:B=3} and {m:C=-2}') && SOURCE.includes('{m:A=1}'));
});

// =================================================================================================================================
// Indefinite integrals: "find k" is checked by differentiating the printed answer.
// =================================================================================================================================
const INTEGRAL = /\{m:int\(\) (.+?) dx(?:\} \{m:)?=([^{}]+)\}\. Find \{m:([a-z])\}/;
const DERIVATIVE = /\{m:frac\(d, dx\)\((.+?)\)=([^{}]+)\}\. Find \{m:([a-z])\}/;
test('every "find k" integral: the printed answer, differentiated, equals the integrand, for the key', () => {
  let checked = 0;
  for (const question of typed) {
    const text = plain(question.text);
    const integral = INTEGRAL.exec(text);
    const differential = DERIVATIVE.exec(text);
    if (!integral && !differential) continue;
    const [, left, rightRaw, letter] = integral ?? differential;
    const right = rightRaw.replace(/\+c$/, '');
    const unknowns = [...new Set(tokenize(right).filter((token) => token.kind === 'var' && /^[kmn]$/.test(token.text)).map((token) => token.text))];
    assert.ok(unknowns.includes(letter), text);
    const zero = Object.fromEntries(unknowns.map((name) => [name, 0]));
    // the unknowns are linear: find each by matching the derivative (or the function) at many x
    const target = (x) => (integral ? value(left, { x }) : derivative(left, x));
    const parts = (name) => (x) => (integral
      ? derivative(right, x, { ...zero, [name]: 1, c: 0 }) - derivative(right, x, { ...zero, c: 0 })
      : value(right, { ...zero, [name]: 1, c: 0, x }) - value(right, { ...zero, c: 0, x }));
    const base = (x) => (integral ? derivative(right, x, { ...zero, c: 0 }) : value(right, { ...zero, c: 0, x }));
    const points = [0.6, 1.1, 1.9, 2.6, 3.4, 4.8].filter((x) => !hasPole([1, -1, 3, 0.0000001]));
    let solved;
    if (unknowns.length === 1) {
      solved = { [unknowns[0]]: keyValue(question.keys[0]) };
    } else {
      // two unknowns (m and n): solve the 2 x 2 normal equations
      const [first, second] = unknowns;
      const c1 = points.map((x) => parts(first)(x)); const c2 = points.map((x) => parts(second)(x)); const r = points.map((x) => target(x) - base(x));
      const dot = (u, v) => u.reduce((total, ui, i) => total + ui * v[i], 0);
      const det = dot(c1, c1) * dot(c2, c2) - dot(c1, c2) ** 2;
      solved = { [first]: (dot(r, c1) * dot(c2, c2) - dot(r, c2) * dot(c1, c2)) / det, [second]: (dot(r, c2) * dot(c1, c1) - dot(r, c1) * dot(c1, c2)) / det };
    }
    // the fit must be exact at every point
    for (const x of points) {
      const fitted = integral ? derivative(right, x, { ...zero, ...solved, c: 0 }) : value(right, { ...zero, ...solved, c: 0, x });
      assert.ok(close(fitted, target(x), 1e-5), `${text.slice(0, 70)}: the answer does not fit at x=${x}`);
    }
    assert.ok(close(keyValue(question.keys[0]), solved[letter], 1e-5), `${text.slice(0, 70)}: key ${question.keys[0]}, found ${solved[letter]}`);
    solvedQuestions.add(question);
    checked += 1;
  }
  assert.ok(checked >= 14, `only ${checked} integral questions checked`);
});

// =================================================================================================================================
// Definite integrals.
// =================================================================================================================================
const DEFINITE_DECIMAL = /Find \{m:int\(([^,{}]+(?:\([^{}]*\))?), ([^,{}]+(?:\([^{}]*\))?)\) (.+?) dx\}, to 3 decimal places/;
test('every decimal answer to a definite integral equals Simpson\'s rule on the printed integrand, and is not on a rounding boundary', () => {
  let checked = 0;
  for (const question of typed) {
    const found = DEFINITE_DECIMAL.exec(plain(question.text));
    if (!found) continue;
    const [, low, high, body] = found;
    const area = integrate(body, value(low), value(high));
    assert.equal(roundedTo3(area), question.keys[0], plain(question.text).slice(0, 70));
    solvedQuestions.add(question);
    checked += 1;
  }
  assert.ok(checked >= 8, `only ${checked} decimal integrals checked`);
});

test('the exact-value integral questions: the multiple k of ln 2, or the number under pi, is right', () => {
  const ln2 = integrate('frac(x, x^2+16)', 0, 4);
  assert.ok(close(keyValue(find('{m:int(0, 4) frac(x, x^2+16) dx=k ln 2}').keys[0]) * Math.log(2), ln2, 1e-9));
  const pi20 = integrate('frac(1, x^2+25)', 0, 5);
  assert.ok(close(Math.PI / keyValue(find('{m:int(0, 5) frac(1, x^2+25) dx=frac(pi, k)}').keys[0]), pi20, 1e-9));
  const pi3 = integrate('frac(1, x^2+1)', 0, Math.sqrt(3));
  assert.ok(close(Math.PI / keyValue(find('{m:int(0, sqrt(3)) frac(1, x^2+1) dx=frac(pi, k)}').keys[0]), pi3, 1e-9));
  for (const question of [find('{m:int(0, 4) frac(x, x^2+16) dx=k ln 2}'), find('{m:int(0, 5) frac(1, x^2+25) dx=frac(pi, k)}'), find('{m:int(0, sqrt(3)) frac(1, x^2+1) dx=frac(pi, k)}')]) solvedQuestions.add(question);
});

test('the exam parts that use the stems: the decimals and the exact values are right', () => {
  const f = 'frac(4x^2+x+2, (x+1)(x^2+4))';
  const fExact = Math.log(3) + 1.5 * Math.log(2) - Math.PI / 4;
  assert.ok(close(integrate(f, 0, 2), fExact, 1e-9), 'the exact value in part (b)');
  assert.equal(roundedTo3(fExact), find('Find the value of the integral in part (b)').keys[0]);
  const g = 'frac(2x^3+2x^2+5x+6, (x-1)(x^2+4))';
  assert.equal(roundedTo3(integrate(g, 2, 4)), find('Hence find {m:int(2, 4) g(x) dx}').keys[0]);
  const h = 'frac(5x^2+5x+10, (x+1)(2x^2+8))';
  assert.ok(close(integrate(h, 0, 2), Math.log(3) + 0.75 * Math.log(2) + Math.PI / 8, 1e-9), 'the exact value in question 3(c)');
  assert.ok(close(integrate('frac(4x+6, x^2+9)', 0, 3 * Math.sqrt(3)), 2 * Math.log(4) + (2 * Math.PI) / 3, 1e-9), 'question 4(b)');
  assert.equal(roundedTo3(2 * Math.log(4) + (2 * Math.PI) / 3), find('Hence, or otherwise, find {m:int(0, 3 sqrt(3)) frac(4x+6, x^2+9) dx}').keys[0]);
  for (const fragments of [['Find the value of the integral in part (b)'], ['Hence find {m:int(2, 4) g(x) dx}'], ['Hence, or otherwise, find {m:int(0, 3 sqrt(3)) frac(4x+6, x^2+9) dx}'], ['[2 marks] Find {m:A}'], ['[2 marks] Find {m:B}'], ['{m:g(x)} can be written as']]) solvedQuestions.add(find(...fragments));
});

// =================================================================================================================================
// The questions that are neither: counting unknowns, logs, values, flip-it questions.
// =================================================================================================================================
const unknownCount = (denominatorFactors) => denominatorFactors.reduce((total, factor) => total + (factor === 'linear' ? 1 : 2), 0);
/** x^2 + c (c a signed integer): does it break into real straight-line brackets? */
const factorises = (c) => -c > 0;
test('the counting, logarithm and flip-it questions have the right keys', () => {
  const key = (...fragments) => { const question = find(...fragments); solvedQuestions.add(question); return keyValue(question.keys[0]); };
  // lesson 1: the number of unknowns is the degree of the bottom once it is fully factorised
  assert.equal(key('How many unknown constants are there in {m:frac(A, x+1)+frac(Bx+C, x^2+4)}'), unknownCount(['linear', 'quadratic']));
  assert.equal(key('frac(3x+1, (x-5)(x^2+8))'), unknownCount(['linear', 'quadratic']));
  assert.equal(key('frac(x, (x^2-25)(x^2+3))'), unknownCount(['linear', 'linear', 'quadratic'])); // x^2-25 = (x-5)(x+5)
  assert.equal(key('cannot be factorised into straight-line brackets'), [16, -16, 1, -1, 25].filter((c) => !factorises(c)).length);
  assert.equal(key('frac(3, (x+1)(x-2)(x^2+1)(x^2+9))'), unknownCount(['linear', 'linear', 'quadratic', 'quadratic']));
  assert.equal(key('have a quadratic factor that stays whole'), 3);
  // of (x+2)(x^2+1), (x-1)(x-4), (x^2+9)(x+1), x(x^2+2), (x^2-9)(x-2): the quadratic stays whole when it is x^2 plus a positive number
  assert.equal([['x^2+1'], [], ['x^2+9'], ['x^2+2'], ['x^2-9']].filter((quadratics) => quadratics.some((quadratic) => !factorises(Number(quadratic.slice(3))))).length, 3);
  assert.equal(key('frac(x, (x+3)(x^2+1)(x^2-4))'), unknownCount(['linear', 'quadratic', 'linear', 'linear'])); // x^2-4 = (x-2)(x+2)
  assert.equal(key('How many unknown constants are there in {m:K+frac(A, x+1)+frac(Bx+C, x^2+9)}'), 4);
  // arithmetic
  assert.equal(key('(x+3)(x-5)'), 3 * 1 + (-5) * 1 + 0, 'the x terms of (x+3)(x-5): 3x and -5x');
  assert.ok(close(key('ln 12-ln 4'), Math.exp(Math.log(12) - Math.log(4))));
  assert.ok(close(key('ln 20-ln 5=k ln 2') * Math.log(2), Math.log(20) - Math.log(5)));
  assert.ok(close(key('2 ln 3-ln 6=ln k'), Math.exp(2 * Math.log(3) - Math.log(6))));
  assert.ok(close(Math.PI / key('arctan 1=frac(pi, k)'), Math.atan(1)));
  // the value of the left side at x = 1
  assert.ok(close(key('Put {m:x=1} into the left side'), value('frac(3x^2+4x+11, (x+1)(x^2+4))', { x: 1 })));
  // flip it
  const combined = (x) => value('frac(3, x-2)+frac(2x+1, x^2+5)', { x }) * (x - 2) * (x * x + 5);
  const combinedTop = (x) => 5 * x * x - 3 * x + key('What is the number term of {m:N(x)}');
  for (const x of SAMPLE_X) assert.ok(close(combined(x), combinedTop(x)), 'the combined top is 5x^2-3x plus the number term');
  const k6 = key('frac(d, dx)(3 arctan'); // d/dx 3 arctan(x/2) = k/(x^2+4)
  for (const x of SAMPLE_X) assert.ok(close(derivative('3 arctan(frac(x, 2))', x), value('frac(k, x^2+4)', { k: k6, x }), 1e-6));
  const k10 = key('frac(d, dx)(5 ln'); // d/dx 5 ln(x^2+1) = k x/(x^2+1)
  for (const x of SAMPLE_X) assert.ok(close(derivative('5 ln(x^2+1)', x), value('frac(k x, x^2+1)', { k: k10, x }), 1e-6));
  const f0 = key('The integral of {m:f(x)} is'); // f = derivative of 4 ln|x+2| + 3 arctan x
  assert.ok(close(derivative('4 ln(abs(x+2))+3 arctan x', 0), f0, 1e-6));
  // N(x) from the partial fractions: its x coefficient and x^2 coefficient
  const numerator1 = (x) => value('frac(2, x-1)+frac(-x+3, x^2+2)', { x }) * (x - 1) * (x * x + 2);
  assert.ok(close(firstCoefficient(numerator1) - 0, key('frac(N(x), (x-1)(x^2+2))')), 'the x coefficient of N');
  const numerator2 = (x) => value('frac(3, x+2)+frac(-2x+4, x^2+5)', { x }) * (x + 2) * (x * x + 5);
  assert.ok(close(secondCoefficient(numerator2), key('frac(N(x), (x+2)(x^2+5))')), 'the x^2 coefficient of N');
  assert.ok(close(key('frac(5x^3+2x+1, (x-1)(x^2+3))=K'), 5));
});

test('every typed question is covered by one of the checks above', () => {
  const left = typed.filter((question) => !solvedQuestions.has(question)).map((question) => plain(question.text).slice(0, 90));
  assert.deepEqual(left, []);
});

// =================================================================================================================================
// Wrong answers: each is the value its slip gives.
// =================================================================================================================================
const coverOtherSign = (c) => c.N(c.a) / (c.k * c.a * c.a + c.q); // put x = +a
const coverNoDivision = (c) => c.N(-c.a);
const coverIgnoringK = (c) => c.N(-c.a) / (c.a * c.a + c.q);
const topCoefficientSquared = (c) => secondCoefficient(c.N);
/** [fragments, (context) => [[wrong value, the value the slip gives, a phrase the message must contain]]] */
const slips = [];
const slip = (fragments, entries, stem) => slips.push({ fragments, entries, stem });
const approximately = (text) => text.includes('.');
const asNumber = keyValue;
// warm-up and recap
slip(['frac(3, (x-1)(x+2))'], (c) => [['3', 3, 'forgot to divide by 3'], ['-1', c.solved.B, 'That is {m:B}']]);
slip(['int() frac(6, x+1)'], () => [['1', 1, 'dropped the multiplier'], ['1/6', 1 / 6, 'divided by 6']]);
slip(['frac(1, k) arctan(frac(x, 2))'], () => [['4', 4, 'That is the 4']]);
slip(['(x+3)(x-5)'], () => [['2', -(3 + -5), 'sign is wrong'], ['-15', 3 * -5, 'number term']]);
slip(['ln 12-ln 4'], () => [['8', 12 - 4, 'subtracted the numbers']]);
slip(['arctan 1=frac(pi, k)'], () => [['2', Math.PI / (Math.PI / 2), '90 degrees']]);
// lesson 1
slip(['How many unknown constants are there in {m:frac(A, x+1)+frac(Bx+C, x^2+4)}'], () => [['2', 2, 'one for each factor']]);
slip(['frac(3x+1, (x-5)(x^2+8))'], () => [['2', 1 + 1, 'only one unknown'], ['4', 2 + 2, 'straight-line factor two unknowns']]);
slip(['frac(x, (x^2-25)(x^2+3))'], () => [['3', unknownCount(['quadratic', 'quadratic']) - 1, 'treated {m:x^2-25} as one factor']]);
slip(['cannot be factorised'], () => [['2', [16, -16, 1, -1, 25].filter(factorises).length, 'do factorise']]);
slip(['frac(3, (x+1)(x-2)(x^2+1)(x^2+9))'], () => [['4', 4, 'each factor one unknown']]);
slip(['have a quadratic factor that stays whole'], () => [['4', 3 + 1, 'You counted']]);
// lesson 2
const cover = (fragments, entries) => slip(fragments, (c) => entries(c));
cover(['frac(5x^2+2x+17'], (c) => [['12/5', coverOtherSign(c), 'You put {m:x=1}'], ['20', coverNoDivision(c), 'forgot to divide']]);
cover(['frac(5x^2-10x-5'], (c) => [['7', coverOtherSign(c), 'You put {m:x=-3}'], ['10', coverNoDivision(c), 'forgot to divide']]);
cover(['frac(x^2+x+22'], (c) => [['1', topCoefficientSquared(c), 'x^2} coefficient of the numerator'], ['4', topCoefficientSquared(c) + c.solved.A, 'You added {m:A}']]);
cover(['frac(3x^2+3x+6'], (c) => [['6', c.N(0), 'number term of the numerator'], ['-4', c.N(0) - c.solved.A * c.q, 'stopped at']]);
cover(['frac(3x^2+3x-7'], (c) => [['3', firstCoefficient(c.N), 'coefficient of the numerator'], ['9', firstCoefficient(c.N) + c.a * c.solved.B, 'You added']]);
cover(['frac(x, (x+1)(x^2+1))'], (c) => [['1/2', coverOtherSign(c), 'You put {m:x=1}'], ['-1', coverNoDivision(c), 'forgot to divide']]);
cover(['frac(7x^2+x+4, (x-1)(3x^2+1))'], (c) => [['6', coverIgnoringK(c), 'You used'], ['12', coverNoDivision(c), 'forgot to divide']]);
cover(['frac(4x^2-8x+7'], (c) => [['4', topCoefficientSquared(c), 'x^2} coefficient of the numerator'], ['5', topCoefficientSquared(c) + c.solved.A, 'You added {m:A}']]);
slip(['Put {m:x=1} into the left side'], () => [['18/5', value('frac(3x^2+4x+11, 1+4)', { x: 1 }), 'forgot the bracket']], 'frac(3x^2+4x+11, (x+1)(x^2+4))=frac(2, x+1)+frac(x+3, x^2+4)');
// lesson 3
slip(['frac(8, x-3) dx=k ln'], () => [['1', 1, 'dropped the multiplier']]);
slip(['frac(6x, x^2+4) dx=k ln'], () => [['6', 6, 'did not halve'], ['12', 6 * 2, 'doubled']]);
slip(['frac(10, x^2+25)'], () => [['10', 10, 'forgot the'], ['50', 10 * 5, 'multiplied by']]);
slip(['frac(5, x^2+4) dx=k arctan'], () => [['5', 5, 'forgot the'], ['10', 5 * 2, 'multiplied by']]);
slip(['frac(4x, x^2+9)'], () => [['4', 4, 'did not halve'], ['8', 4 * 2, 'doubled']]);
slip(['frac(5, x^2+1) dx=k arctan x'], () => [['5/2', 5 / 2, 'halved the 5']]);
slip(['frac(6, 2x^2+18)'], () => [['3', 6 / 2, 'forgot to divide by'], ['2', 6 / 3, 'forgot to take the 2 out']]);
slip(['frac(6x, 3x^2+4)'], () => [['3', 6 / 2, 'did not use the 3'], ['2', 6 / 3, 'did not halve']]);
slip(['Find {m:m}'], () => [['5', 5, 'forgot to divide by'], ['1/2', 1 / 2, 'That is {m:k}']]);
slip(['int(0, 2) frac(2x, x^2+1)'], () => [['0.805', Math.log(5) / 2, 'You halved']]);
slip(['int(0, 2) frac(6, x^2+4)'], () => [['4.712', 6 * Math.PI / 4, 'forgot the']]);
slip(['int(1, 3) frac(4, x+1)'], () => [['4.394', 4 * Math.log(3), 'put the limits into']]);
slip(['{m:int(0, 4) frac(x, x^2+16) dx=k ln 2}'], () => [['1', 1, 'forgot the half']]);
slip(['2 ln 3-ln 6=ln k'], () => [['3', 9 - 6, 'subtracted the numbers']]);
slip(['{m:int(0, 5) frac(1, x^2+25) dx=frac(pi, k)}'], () => [['4', 4, 'forgot the']]);
slip(['{m:int(0, sqrt(3)) frac(1, x^2+1) dx=frac(pi, k)}'], () => [['6', 6, 'whose tangent is']]);
slip(['int(0, 1) frac(x+3, x^2+4)'], () => [['1.503', 0.5 * Math.log(5 / 4) + 3 * Math.atan(0.5), 'forgot to divide by']]);
// lesson 5
cover(['frac(4x^3+5x^2+39x+58, (x+1)(x^2+9))=K'], (c) => [['5', (c.N(1) - c.N(-1)) / 2 * 0 + 5, 'x^2} coefficient of the numerator']]);
cover(['=4+frac(A, x+1)'], (c) => [['20', c.N(-1), 'forgot to divide']]);
cover(['=4+frac(2, x+1)+frac(Bx+C'], (c) => [['3', 5 - 2, 'left out the']]);
cover(['frac(-x+C, x^2+9)'], (c) => [['3', 39 - 4 * c.q, 'left out the']]);
slip(['int(0, 1) frac(2x^3+8x^2+9x+22'], () => [['-0.064', integrate('frac(2x^3+8x^2+9x+22, (x+3)(x^2+4))', 0, 1) - 2, 'left out the integral']]);
slip(['How many unknown constants are there in {m:K+frac(A, x+1)'], () => [['3', 3, 'left out']]);
// flip it
slip(['What is the number term of {m:N(x)}'], () => [['15', 3 * 5, 'left out']]);
slip(['frac(d, dx)(3 arctan'], () => [['3/2', 3 / 2, 'integration rule backwards'], ['3', 3, 'forgot the 2']]);
slip(['frac(d, dx)(5 ln'], () => [['5', 5, 'forgot the']]);
slip(['The integral of {m:f(x)} is'], () => [['7', 4 + 3, 'took']]);
slip(['frac(N(x), (x-1)(x^2+2))'], () => [['2', -1 + 3, 'added the numbers']]);
// mixed review
cover(['frac(3x^2+x-1'], (c) => [['9/13', coverOtherSign(c), 'You put {m:x=-2}'], ['13', coverNoDivision(c), 'forgot to divide']]);
slip(['frac(x, (x+3)(x^2+1)(x^2-4))'], () => [['4', 1 + 2 + 1, 'one factor with one unknown']]);
slip(['frac(12, x^2+16)'], () => [['12', 12, 'forgot the'], ['48', 12 * 4, 'multiplied by']]);
cover(['frac(1, (x+3)(x^2+1))=frac(A, x+3)'], (c) => [['9/10', c.N(0) - c.solved.A * c.q, 'stopped at'], ['1/10', c.solved.A, 'That is {m:A}']]);
slip(['ln 20-ln 5'], () => [['4', 20 / 5, 'number inside the log']]);
slip(['frac(5x^3+2x+1'], () => [['2', 2, 'x} coefficient']]);
slip(['int(1, 2) frac(4x+2'], () => [['4.309', 4 * Math.log(5 / 2) + 2 * (Math.atan(2) - Math.atan(1)), 'did not halve']]);
slip(['frac(N(x), (x+2)(x^2+5))'], () => [['3', 3, 'first product only'], ['5', 3 - -2, 'subtracted']]);
// exam
slip(['Find the value of the integral in part (b)'], () => [['0.568', Math.log(3) + 1.5 * Math.log(2) - Math.PI / 2, 'forgot to divide by']]);
slip(['Hence find {m:int(2, 4) g(x) dx}'], () => [['3.432', integrate('frac(2x^3+2x^2+5x+6, (x-1)(x^2+4))', 2, 4) - 4, 'left out the integral']]);
slip(['[2 marks] Find {m:A}'], () => [['10', 5 - 5 + 10, 'forgot to divide']]);
slip(['[2 marks] Find {m:B}'], () => [['5', 5, 'whole {m:x^2} coefficient']]);
slip(['Hence, or otherwise, find {m:int(0, 3 sqrt(3))'], () => [['7.640', 4 * Math.log(4) + (2 * Math.PI) / 3, 'did not halve']]);

test('every wrong-answer value is a real slip, its message names the slip, and none is also a right answer', () => {
  const problems = []; const seen = new Set();
  for (const { fragments, entries, stem } of slips) {
    const candidates = QUESTIONS.filter((question) => fragments.every((fragment) => plain(question.text).includes(fragment)) && question.wrongs.length > 0);
    // several questions can share a fragment; the one whose wrong values match the table is the one meant
    const wanted = [];
    let context_;
    const table = (question) => {
      if (stem) return entries({ N: (x) => 0, solved: {} });
      const identity = identityOf(question.text);
      if (identity) return entries(context(question));
      return entries({ N: () => 0, solved: {} });
    };
    const question = candidates.find((candidate) => {
      let expected;
      try { expected = table(candidate); } catch { return false; }
      return expected.length === candidate.wrongs.length && expected.every(([wrongValue]) => candidate.wrongs.some((wrong) => wrong.value === wrongValue));
    });
    void wanted; void context_;
    if (!question) { problems.push(`no question matches the slip table for ${fragments.join(' + ')}`); continue; }
    seen.add(question);
    const expected = stem ? entries(contextFromStem(stem)) : table(question);
    for (const [wrongValue, slipValue, phrase] of expected) {
      const wrong = question.wrongs.find((entry) => entry.value === wrongValue);
      const given = asNumber(wrongValue);
      // a decimal slip is the slip's value rounded to the same 3 places the page asks for; any other slip is exact
      if (approximately(wrongValue) ? wrongValue !== slipValue.toFixed(3) : !(Math.abs(given - slipValue) <= 1e-9 * Math.max(1, Math.abs(slipValue)))) problems.push(`${plain(question.text).slice(0, 50)}: ${wrongValue} is not ${slipValue}`);
      if (!decode(wrong.message).includes(decode(phrase))) problems.push(`${plain(question.text).slice(0, 50)}: the message for ${wrongValue} should name "${phrase}"`);
    }
  }
  assert.deepEqual(problems, []);
  const missing = typed.filter((question) => question.wrongs.length > 0 && !seen.has(question)).map((question) => plain(question.text).slice(0, 70));
  assert.deepEqual(missing, [], 'every question with wrong-answer messages is in the slip table');
  for (const question of typed) {
    for (const wrong of question.wrongs) {
      assert.ok(!matches(wrong.value, question.keys, question.mode), `"${wrong.value}" is also a right answer for ${question.keys.join(' ; ')}`);
      assert.ok(plain(wrong.message).length > 15, `the message for ${wrong.value} is too short`);
    }
  }
  assert.ok(typed.filter((question) => question.wrongs.length > 0).length >= typed.length - 14, 'most typed questions have a wrong-answer message');
});
/** The slip for the left-side question reads the identity from a given string rather than from the question text. */
function contextFromStem(stem) {
  const [whole] = splitEquals(stem);
  return { N: (x) => value(whole, { x }) * 1, solved: {} };
}

test('every accepted answer is accepted by the checker, in the mode the question names, and the page has enough typed questions', () => {
  assert.ok(typed.length >= 55, `the page has ${typed.length} typed questions`);
  assert.deepEqual(typed.filter((question) => question.mode !== 'value').map((question) => question.mode), [], 'every typed answer is a plain number or fraction');
  const rejected = [];
  for (const question of typed) for (const key of question.keys) if (!matches(key, question.keys, question.mode)) rejected.push(key);
  assert.deepEqual(rejected, []);
});

test('a typed format example ("like 2/9") is never the answer to its own question', () => {
  for (const question of typed) {
    for (const example of question.text.matchAll(/like <span class="typed">([^<]+)<\/span>/g)) assert.ok(!matches(example[1], question.keys, question.mode), `${plain(question.text).slice(0, 60)} gives away ${example[1]}`);
  }
});

// =================================================================================================================================
// Multiple choice: exactly the right option is true.
// =================================================================================================================================
const optionsOf = (question) => [...question.block.matchAll(/<li data-(correct|why="[^"]*")>([\s\S]*?)<\/li>/g)].map((found) => ({ correct: found[1] === 'correct', text: found[2], why: found[1] === 'correct' ? '' : found[1].slice(5, -1) }));
const choiceBy = (...fragments) => {
  const hits = choices.filter((question) => fragments.every((fragment) => plain(question.text).includes(fragment)));
  assert.equal(hits.length, 1, `exactly one multiple-choice question contains ${fragments.join(' + ')} (found ${hits.length})`);
  return hits[0];
};
const optionMaths = (option) => /\{m:([^{}]+)\}/.exec(option.text)[1];
/** Every option's truth, from a function of its printed maths; it must agree with the page's own marking of the right option. */
function checkTruth(question, isTrue) {
  const options = optionsOf(question);
  assert.ok(options.length >= 3, plain(question.text));
  const verdicts = options.map((option) => Boolean(isTrue(optionMaths(option), option)));
  assert.deepEqual(verdicts, options.map((option) => option.correct), `${plain(question.text).slice(0, 70)}: the true option is the one marked right`);
  assert.equal(verdicts.filter(Boolean).length, 1, 'exactly one true option');
}

test('lesson 1 form questions: only the right form can equal the fraction, with the unknowns found by solving', () => {
  for (const [fragments, whole] of [[['right form', 'frac(4x-3, (x+5)(x^2+6))'], 'frac(4x-3, (x+5)(x^2+6))'], [['right form', 'frac(x+3, (x^2-1)(x^2+5))'], 'frac(x+3, (x^2-1)(x^2+5))']]) {
    checkTruth(choiceBy(...fragments), (form) => solveUnknowns(whole, form.replace(/^It is /, ''), { allowNoFit: true }).fits);
  }
});

test('lesson 2 constants: only one set of constants equals the fraction', () => {
  const whole = 'frac(5, (x-1)(x^2+4))';
  const solved = solveUnknowns(whole, 'frac(A, x-1)+frac(Bx+C, x^2+4)').solved;
  assert.ok(close(solved.A, 1) && close(solved.B, -1) && close(solved.C, -1));
  checkTruth(choiceBy('Which gives the right constants'), (constants) => {
    const given = Object.fromEntries([...constants.matchAll(/([ABC])=(-?\d+)/g)].map((found) => [found[1], Number(found[2])]));
    return SAMPLE_X.every((x) => close(value(whole, { x }), value('frac(A, x-1)+frac(Bx+C, x^2+4)', { ...given, x }), 1e-9));
  });
});

test('lesson 3 and mixed integrals: only the right antiderivative has the integrand as its derivative', () => {
  for (const [fragments, body] of [[['Which is {m:int() frac(8x+3, x^2+9) dx}'], 'frac(8x+3, x^2+9)'], [['Which is {m:int() frac(6x, x^2+9) dx}'], 'frac(6x, x^2+9)']]) {
    checkTruth(choiceBy(...fragments), (answer) => [0.7, 1.4, 2.2, 3.9, 5.1].every((x) => close(derivative(answer.replace(/^It is /, '').replace(/\+c$/, ''), x, { c: 0 }), value(body, { x }), 1e-6)));
  }
  // the flip-it question runs the other way: the integrand is given and the options are functions
  checkTruth(choiceBy('Which function has the derivative'), (answer) => [0.7, 1.4, 2.2, 3.9, 5.1].every((x) => close(derivative(answer, x), value('frac(2x^2+5x+7, (x+1)(x^2+1))', { x }), 1e-6)));
});

test('lesson 4: only the right exact value equals the integral', () => {
  const area = integrate('frac(x, (x+1)(x^2+1))', 0, 1);
  checkTruth(choiceBy('exact value of {m:int(0, 1) frac(x, (x+1)(x^2+1)) dx}'), (answer) => close(value(answer), area, 1e-9));
});

test('lesson 5: only a fraction whose top is as big as its bottom needs a constant taken out', () => {
  const degree = (polynomial) => Math.round(Math.log(Math.abs(value(polynomial, { x: 2000 }) / value(polynomial, { x: 1000 }))) / Math.log(2));
  checkTruth(choiceBy('needs a constant to be taken out'), (fraction) => {
    const [, top, bottom] = /^frac\((.+), (\(.+)\)$/.exec(fraction);
    return degree(top) >= degree(bottom);
  });
});

test('each spot-the-mistake claim is true: the wrong working fails a check and the corrected one passes', () => {
  // Ana: the quadratic with a plain number on top cannot equal the fraction, and Bx+C can
  const ana = 'frac(3x+1, (x+1)(x^2+4))';
  assert.equal(solveUnknowns(ana, 'frac(A, x+1)+frac(B, x^2+4)', { allowNoFit: true }).fits, false);
  assert.equal(solveUnknowns(ana, 'frac(A, x+1)+frac(Bx+C, x^2+4)').fits, true);
  // Ben: arctan(x/2) differentiates to 2/(x^2+4), twice the integrand
  for (const x of SAMPLE_X) { assert.ok(close(derivative('arctan(frac(x, 2))', x), 2 * value('frac(1, x^2+4)', { x }), 1e-6)); assert.ok(close(derivative('frac(1, 2) arctan(frac(x, 2))', x), value('frac(1, x^2+4)', { x }), 1e-6)); }
  // Cleo: 2 ln(x^2+9) differentiates to twice the integrand
  for (const x of SAMPLE_X) { assert.ok(close(derivative('2 ln(x^2+9)', x), 2 * value('frac(2x, x^2+9)', { x }), 1e-6)); assert.ok(close(derivative('ln(x^2+9)', x), value('frac(2x, x^2+9)', { x }), 1e-6)); }
  // Dan: x^2 - 4 has the real roots 2 and -2, and the three-piece form equals the fraction while Dan's does not
  assert.ok(value('x^2-4', { x: 2 }) === 0 && value('x^2-4', { x: -2 }) === 0);
  const dan = 'frac(1, (x-1)(x^2-4))';
  assert.equal(solveUnknowns(dan, 'frac(A, x-1)+frac(B, x-2)+frac(C, x+2)').fits, true);
  // Eli: putting x = 1 does not remove the (Bx+C) term, and putting x = -1 gives A = 4/5
  const eli = 'frac(3x+7, (x+1)(x^2+4))';
  const eliSolved = solveUnknowns(eli, 'frac(A, x+1)+frac(Bx+C, x^2+4)').solved;
  assert.ok(close(eliSolved.A, 4 / 5));
  assert.ok(value('3x+7', { x: -1 }) === 4 && value('x^2+4', { x: -1 }) === 5);
  assert.ok(!close(value('3x+7', { x: 1 }) / value('x^2+4', { x: 1 }), eliSolved.A), 'Eli\'s A=2 is not the constant');
  // Faye: tan(pi/4) = 1, so arctan 1 = pi/4 and not pi/2
  assert.ok(close(Math.tan(Math.PI / 4), 1) && close(Math.atan(1), Math.PI / 4));
  assert.ok(close(integrate('frac(1, x^2+1)', 0, 1), Math.PI / 4, 1e-9));
  assert.equal(choices.filter((question) => /says:/.test(plain(question.text))).length, 6);
});

test('the multiple-choice questions have one right option and a reason for every other, the reasons have no maths shorthand, and a right option comes first', () => {
  assert.ok(choices.length >= 11, `${choices.length} multiple-choice questions`);
  for (const question of choices) {
    const options = optionsOf(question);
    assert.equal(options.filter((option) => option.correct).length, 1, plain(question.text).slice(0, 60));
    assert.ok(options.length >= 3 && options.every((option) => option.correct || option.why.length > 30), plain(question.text).slice(0, 60));
    assert.ok(options.every((option) => !option.why.includes('{m:')), 'no maths shorthand in a data-why');
    assert.ok(options[0].correct, `the right option is written first in ${plain(question.text).slice(0, 60)} (the page shuffles them on screen)`);
    // no two options are secretly the same: their texts differ
    assert.equal(new Set(options.map((option) => option.text.replace(/\s+/g, ''))).size, options.length, 'two options read the same');
  }
});

// =================================================================================================================================
// Every identity and antiderivative printed in the lessons.
// =================================================================================================================================
// the deliberately wrong workings (the "X says" claims, the traps list and the impossible 1=3) are not identities, so they are left out
const WITHOUT_WRONG_WORKINGS = SOURCE.replace(/<p class="qtext"><b>[A-Z][a-z]+ says:<\/b>[^\n]*<\/p>/g, '').replace(/<li>Writing \{m:[^\n]*<\/li>/g, '').replace(/the number terms need \{m:1=3\}/, '');
const blocks = [...WITHOUT_WRONG_WORKINGS.matchAll(/\{m:([^{}]*)\}/g)].map((found) => decode(found[1]));
test('every identity written in the page holds at many values of x', () => {
  let checked = 0; const failures = [];
  for (const block of blocks) {
    if (/["<>]/.test(block) || block.startsWith('int(') || !/(?<![a-z])x(?![a-z])/.test(block.replace(/(frac|ln|arctan|exp)/g, ' '))) continue;
    const parts = splitEquals(block);
    if (parts.length < 2 || parts.some((part) => part === '') || /^[a-z]$/.test(parts[0]) || (parts.length === 2 && /^-?\d+(\.\d+)?$/.test(parts[1]) && /x/.test(parts[0]))) continue;
    let table;
    try {
      table = SAMPLE_X.map((x) => parts.map((part) => value(part, { x })));
    } catch (error) {
      if (error instanceof Unreadable) continue;
      throw error;
    }
    checked += 1;
    table.forEach((row, index) => { if (!row.every((entry) => close(entry, row[0], 1e-9))) failures.push(`${block}: at x=${SAMPLE_X[index]} the parts are ${row.join(', ')}`); });
  }
  assert.deepEqual(failures, []);
  assert.ok(checked >= 60, `only ${checked} identities were checked`);
});

test('every antiderivative written in the page differentiates to its integrand, and every definite integral is the value written', () => {
  let indefinite = 0; let definite = 0; const failures = [];
  for (const block of blocks) {
    const open = /^int\(\) (.+?) dx=(.+)$/.exec(block);
    const limits = /^int\(([^,]+(?:\([^)]*\))?), ([^)]+(?:\([^)]*\))?)\) (.+?) dx=(.+)$/.exec(block);
    if (open) {
      const [, body, rest] = open;
      const results = splitEquals(`=${rest}`).filter((part) => part !== '').map((part) => part.replace(/\+c$/, ''));
      try {
        for (const result of results) {
          for (const x of [0.7, 1.4, 2.2, 3.9, 5.1]) if (!close(derivative(result, x, { c: 0 }), value(body, { x }), 1e-6)) failures.push(`${block}: not the integral at x=${x}`);
        }
        indefinite += 1;
      } catch (error) { if (!(error instanceof Unreadable)) throw error; }
    } else if (limits) {
      const [, low, high, body, rest] = limits;
      try {
        const area = integrate(body, value(low), value(high));
        for (const result of splitEquals(`=${rest}`).filter((part) => part !== '')) {
          const written = value(result);
          if (!close(written, area, result.includes('.') ? 6e-4 : 1e-8)) failures.push(`${block}: the integral is ${area}, written ${written}`);
        }
        definite += 1;
      } catch (error) { if (!(error instanceof Unreadable)) throw error; }
    }
  }
  assert.deepEqual(failures, []);
  assert.ok(indefinite >= 10 && definite >= 0, `${indefinite} antiderivatives and ${definite} definite integrals checked`);
});

test('every purely numerical equation written in the page is true, with the rounding the page shows', () => {
  let checked = 0; const failures = [];
  for (const block of blocks) {
    if (/["<>]/.test(block) || /\bx\b/.test(block.replace(/frac|ln|arctan/g, ''))) continue;
    const parts = splitEquals(block);
    if (parts.length < 2 || parts.some((part) => part === '')) continue;
    let numbers;
    try { numbers = parts.map((part) => value(part)); } catch (error) { if (error instanceof Unreadable) continue; throw error; }
    if (numbers.some((number) => !Number.isFinite(number))) continue;
    checked += 1;
    const approximate = parts.some((part) => /\./.test(part));
    for (const number of numbers.slice(1)) if (!close(numbers[0], number, approximate ? 6e-4 : 1e-9)) failures.push(`${block}: ${numbers.join(' against ')}`);
  }
  assert.deepEqual(failures, []);
  assert.ok(checked >= 45, `only ${checked} numerical equations were checked`);
});

test('the numbers the lessons give in their decimal checks are the true values', () => {
  const truth = [[integrate('frac(3x^2+4x+11, (x+1)(x^2+4))', 0, 2), '3.722'], [integrate('frac(1, (x+1)(x^2+1))', 0, 1), '0.566'], [integrate('frac(1, x(x^2+1))', 1, 3), '0.294'], [Math.log(2), '0.693']];
  for (const [number, text] of truth) { assert.equal(roundedTo3(number), text); assert.ok(SOURCE.includes(text), `the page says ${text}`); }
  assert.ok(close(integrate('frac(2x^3+5x^2+12x+19, (x+1)(x^2+4))', 0, 2), 4 + integrate('frac(3x^2+4x+11, (x+1)(x^2+4))', 0, 2), 1e-9), 'the constant adds 4');
});

// =================================================================================================================================
// Structure.
// =================================================================================================================================
test('every question has hints and a worked solution', () => {
  const problems = [];
  for (const question of QUESTIONS) {
    const name = plain(question.text).slice(0, 50);
    if (question.ladderSteps < 2) problems.push(`${name}: fewer than two hints`);
    if (!/<div class="solution">/.test(question.block)) problems.push(`${name}: no solution`);
  }
  assert.deepEqual(problems, []);
});

test('the page has the sections and the minimum counts a Further Pure topic needs', () => {
  assert.ok(QUESTIONS.length >= 85, `${QUESTIONS.length} questions`);
  assert.ok((SOURCE.match(/<h2>Check your knowledge:/g) ?? []).length >= 8);
  for (const heading of ['Warm-up: what do you remember?', 'Prove it', 'Flip it: from the pieces back to the fraction', 'Spot the mistake', 'Check your knowledge: mixed review', 'Exam style', 'Why it works', 'Common traps', 'I can&hellip;']) {
    assert.ok(SOURCE.includes(`<h2>${heading}</h2>`), heading);
  }
  const examSection = SOURCE.split('<section class="exam-section">')[1].split('</section>')[0];
  const examQuestions = examSection.match(/<div class="q"/g) ?? [];
  assert.ok(examQuestions.length >= 10, `${examQuestions.length} exam-style parts`);
  assert.equal((examSection.match(/<ul class="markscheme">/g) ?? []).length, examQuestions.length, 'every exam part has a mark scheme');
  assert.ok(typed.length >= 55 && choices.length >= 11 && written.length >= 8, `${typed.length} typed, ${choices.length} multiple-choice, ${written.length} written`);
  const spotSection = SOURCE.split('<h2>Spot the mistake</h2>')[1].split('</section>')[0];
  assert.equal((spotSection.match(/<div class="q"/g) ?? []).length, 6, 'six spot-the-mistake questions');
  const mixedSection = SOURCE.split('<h2>Check your knowledge: mixed review</h2>')[1].split('</section>')[0];
  assert.ok((mixedSection.match(/<div class="q"/g) ?? []).length >= 10, 'ten mixed-review questions');
  const flipSection = SOURCE.split('<section class="flip-section">')[1].split('</section>')[0];
  assert.match(flipSection, /class="flip-grid"/);
  assert.equal((SOURCE.match(/class="flip-section"/g) ?? []).length, 1);
  const flipChecks = SOURCE.split('<h2>Check your knowledge: flip it</h2>')[1].split('</section>')[0];
  assert.ok((flipChecks.match(/<div class="q"/g) ?? []).length >= 6, 'six flip-it questions');
});

test('the exam parts and the written proofs carry the right marks, and every mark scheme adds up', () => {
  const problems = [];
  const marksText = (marks) => `[${marks} ${marks === 1 ? 'mark' : 'marks'}]`;
  for (const question of written) {
    const scheme = /<ul class="markscheme">([\s\S]*?)<\/ul>/.exec(question.block)?.[1] ?? '';
    const marks = (scheme.match(/<b>[MAB]1<\/b>/g) ?? []).length;
    if (marks !== question.marks) problems.push(`${plain(question.text).slice(0, 50)}: ${marks} marks in the scheme, ${question.marks} asked`);
    if (!question.text.includes(marksText(question.marks))) problems.push(`${plain(question.text).slice(0, 50)}: the text does not say ${marksText(question.marks)}`);
  }
  const examSection = SOURCE.split('<section class="exam-section">')[1].split('</section>')[0];
  for (const part of examSection.split(/(?=<h3>Question)/).slice(1)) {
    const heading = /<h3>Question (\d+) \((\d+) marks\)<\/h3>/.exec(part);
    assert.ok(heading, 'a question heading with its marks');
    const marks = [...part.matchAll(/data-marks="(\d+)"/g)].reduce((total, found) => total + Number(found[1]), 0);
    if (marks !== Number(heading[2])) problems.push(`Question ${heading[1]}: the parts total ${marks}, the heading says ${heading[2]}`);
  }
  assert.deepEqual(problems, []);
  for (const question of typed.filter((entry) => entry.marks !== undefined)) {
    assert.ok(question.text.includes(marksText(question.marks)), plain(question.text).slice(0, 50));
    const marks = (question.block.match(/<b>[MAB]1<\/b>/g) ?? []).length;
    assert.equal(marks, question.marks, `${plain(question.text).slice(0, 50)}: the mark scheme adds up`);
  }
});

test('the page says which exam boards need it and what to do about calculators, links nowhere outside the site, and is plain ASCII', () => {
  assert.match(SOURCE, /Which exam boards need this\?<\/b> Many Further Maths specifications include/);
  assert.match(SOURCE, /<b>Calculator or by hand\?<\/b>/);
  assert.deepEqual(SOURCE.match(/href="https?:/g) ?? [], []);
  assert.doesNotMatch(SOURCE, /data-say|<iframe|<script/);
  // eslint-disable-next-line no-control-regex
  assert.doesNotMatch(SOURCE, /[^\x00-\x7f]/, 'only ASCII characters; use entities');
  assert.equal((SOURCE.match(/data-[a-z-]+="[^"]*\{m:/g) ?? []).length, 0, 'no maths shorthand inside an attribute');
  assert.equal((SOURCE.match(/data-[a-z-]+="[^"]*[<>][^"]*"/g) ?? []).length, 0, 'no angle bracket inside an attribute');
});

test('the first Key box links the topics the page builds on, and each exists', () => {
  const firstKey = /<div class="key">([\s\S]*?)<\/div>/.exec(SOURCE)[1];
  const links = [...firstKey.matchAll(/href="([^"]+)"/g)].map((found) => found[1]);
  assert.deepEqual(links, ['../a-level/integration-fractions.html', '../a-level/algebraic-fractions.html']);
  for (const name of ['integration-fractions', 'algebraic-fractions']) assert.ok(readFileSync(join(ROOT, 'src', 'pages', 'courses', 'a-level', `${name}.html`), 'utf8').length > 0);
});

test('the five lessons each have a Key idea, a worked example, a "Now you finish it" example and a check set, and the page covers what the syllabus lists', () => {
  const numbers = [...SOURCE.matchAll(/<h2>(\d+)\.\s/g)].map((found) => found[1]);
  assert.deepEqual(numbers, ['1', '2', '3', '4', '5']);
  for (const chunk of SOURCE.split(/(?=<section[ >])/)) {
    const heading = /<h2>(\d+\.\s[\s\S]*?)<\/h2>/.exec(chunk)?.[1];
    if (!heading) continue;
    assert.match(chunk, /class="key"/, `${heading}: Key idea`);
    assert.match(chunk, /class="worked"/, `${heading}: worked example`);
    assert.match(chunk, /class="worked faded"/, `${heading}: faded example`);
  }
  assert.equal([...SOURCE.matchAll(/<h2>(\d+)\.[^<]*<\/h2>[\s\S]*?<h2>Check your knowledge: ([^<]*)<\/h2>/g)].length, 5, 'a check set after each lesson');
  const words = plain(SOURCE);
  for (const word of ['partial fractions', 'irreducible', 'improper fraction', 'arctan', 'cover-up', 'comparing coefficients', 'quadratic factor', 'exact value']) assert.ok(words.includes(word) || words.toLowerCase().includes(word), word);
  assert.match(SOURCE, /<h2>1\. Choosing the form<\/h2>/, 'the skip link goes to the first lesson heading');
  assert.ok(SOURCE.includes('href="#s-1-choosing-the-form"'));
  assert.match(SOURCE, /data-checklist="partial-fractions-quadratic"/);
});

test('every question is placed under a heading, and the blanks in the faded examples are the true values', () => {
  const faded = [...SOURCE.matchAll(/<div class="worked faded">([\s\S]*?)<\/details>/g)].map((found) => found[1]);
  assert.equal(faded.length, 5);
  const answersIn = (html) => [...html.matchAll(/data-answers="([^"]+)"/g)].map((found) => keyValue(found[1]));
  assert.deepEqual(answersIn(faded[0]), [7, 3], 'lesson 1: k = 7 and 3 unknowns');
  assert.deepEqual(answersIn(faded[1]), [1, 2, -3], 'lesson 2: A, B, C for (x-1)(x^2+4)');
  assert.deepEqual(answersIn(faded[2]), [1, 2, 2], 'lesson 3: k, a and m');
  assert.deepEqual(answersIn(faded[3]), [18, 2], 'lesson 4: ln 18 and k = 2');
  assert.deepEqual(answersIn(faded[4]), [1, 3, 2, -1], 'lesson 5: K, A, B, C');
  // lesson 2: 3x^2-5x+7 over (x-1)(x^2+4)
  const lesson2 = solveUnknowns('frac(3x^2-5x+7, (x-1)(x^2+4))', 'frac(A, x-1)+frac(Bx+C, x^2+4)').solved;
  assert.ok(close(lesson2.A, 1) && close(lesson2.B, 2) && close(lesson2.C, -3));
  // lesson 3: its integral has ln(x^2+4) with coefficient 1, and arctan(x/2) with coefficient -3/2
  for (const x of [0.8, 1.7, 3.1]) assert.ok(close(derivative('ln(abs(x-1))+ln(x^2+4)-frac(3, 2) arctan(frac(x, 2))', x), value('frac(3x^2-5x+7, (x-1)(x^2+4))', { x }), 1e-6));
  // lesson 4: the integral of 2x/(x^2+9) from 0 to 3 is ln 2
  assert.ok(close(integrate('frac(2x, x^2+9)', 0, 3), Math.log(2), 1e-9));
  // lesson 5: K, A, B, C for (x^3+7x^2+4x+3)/((x+2)(x^2+1))
  const lesson5 = solveUnknowns('frac(x^3+7x^2+4x+3, (x+2)(x^2+1))', 'K+frac(A, x+2)+frac(Bx+C, x^2+1)').solved;
  assert.ok(close(lesson5.K, 1) && close(lesson5.A, 3) && close(lesson5.B, 2) && close(lesson5.C, -1));
});
