// Checks for the Further Pure "Inverse hyperbolic functions" page (src/pages/courses/further-pure/inverse-hyperbolic.html)
// that a general test cannot make.
//
// Every typed answer is worked out again here, from the numbers or the equation PRINTED in the question, with a small calculator
// written for this file (it reads the page's maths shorthand). sinh, cosh and tanh are built from e^x, and arsinh, arcosh and
// artanh are found by SEARCHING for the input that gives a value (they are never taken from the logarithm forms the page teaches),
// so a wrong key or a wrong logarithm form cannot agree with itself:
//   - a value is the printed expression worked out, or the root of the printed equation found by scanning for a sign change;
//   - a formula answer is compared with the printed formula at many points;
//   - each named slip (a missing halving, the other root, a lost sign) is written out here as its own number, and must be what
//     the wrong answer in the page says it is.
// No wrong answer is also a right one, every multiple-choice formula question has exactly one true option (checked numerically) and
// no two options are the same value, and every claim in "Spot the mistake" is true.
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { join } from 'node:path';
import { matches } from '../public/js/book-answer.mjs';
import { FIGURES, sinh as pageSinh, arsinh as pageArsinh, arcosh as pageArcosh, artanh as pageArtanh, MARKED_INPUT, MARKED_OUTPUT } from '../src/book/further/figures/inverse-hyperbolic.mjs';
import { withoutPushIt } from './support/further-push-it.mjs';

const ROOT = join(import.meta.dirname, '..');
// A glossary link {term:id|shown words} reads as its shown words.
const SOURCE = withoutPushIt(readFileSync(join(ROOT, 'src', 'pages', 'courses', 'further-pure', 'inverse-hyperbolic.html'), 'utf8')).replace(/\{term:[a-z0-9-]+\|([^}]*)\}/g, '$1'); // the optional "Push it!" questions are checked in further-push-it.test.mjs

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
    wrongs: [...(/<ul class="wrong">([\s\S]*?)<\/ul>/.exec(block)?.[1] ?? '').matchAll(/<li data-if="([^"]*)">([\s\S]*?)<\/li>/g)].flatMap((found) => decode(found[1]).split(';').map((value) => ({ value: value.trim(), message: plain(found[2]) })).filter((wrong) => wrong.value)),
    text: /<p class="qtext">([\s\S]*?)<\/p>/.exec(block)?.[1] ?? '',
    options: [...(/<ul class="options">([\s\S]*?)<\/ul>/.exec(block)?.[1] ?? '').matchAll(/<li( data-correct| data-why="([^"]*)")?>([\s\S]*?)<\/li>/g)].map((found) => ({ isCorrect: found[1] === ' data-correct', why: found[2], html: found[3] })),
    ladderSteps: (/<ol class="ladder">([\s\S]*?)<\/ol>/.exec(block)?.[1].match(/<li>/g) ?? []).length,
  };
});
const typed = QUESTIONS.filter((question) => question.type === undefined);
const choices = QUESTIONS.filter((question) => question.type === 'mc');
const written = QUESTIONS.filter((question) => question.type === 'show');

/** The question text as the tests read it: no tags, the typed example hidden, and the exam-part prefix "(a) [2 marks]" dropped. */
const readableText = (question) => plain(question.text.replace(/<span class="typed">[^<]*<\/span>/g, 'TYPED')).replace(/^(?:\([a-d]\) )?(?:\[\d+ marks?\] )?/, '');
const find = (...fragments) => {
  const hits = QUESTIONS.filter((question) => fragments.every((fragment) => readableText(question).includes(fragment)));
  assert.equal(hits.length, 1, `exactly one question contains ${fragments.join(' + ')} (found ${hits.length})`);
  return hits[0];
};

// ---- sinh, cosh and tanh built from e^x; their inverses found by searching, never from a logarithm form ----
const sinh = (x) => (Math.exp(x) - Math.exp(-x)) / 2;
const cosh = (x) => (Math.exp(x) + Math.exp(-x)) / 2;
const tanh = (x) => sinh(x) / cosh(x);
/** The input in [low, high] that a rising function turns into `value`, by halving the interval; NaN when the value is out of reach. */
const searchInverse = (rising, low, high) => (value) => {
  if (!(value >= rising(low) && value <= rising(high))) return Number.NaN;
  let from = low;
  let to = high;
  for (let round = 0; round < 200; round += 1) { const middle = (from + to) / 2; if (rising(middle) < value) from = middle; else to = middle; }
  return (from + to) / 2;
};
const arsinh = searchInverse(sinh, -30, 30);
const arcosh = searchInverse(cosh, 0, 30); // cosh cut down to x >= 0
const artanh = searchInverse(tanh, -18, 18);

// ---- a small calculator for the page's maths shorthand and for typed answers ----
const NAMES = ['arsinh', 'arcosh', 'artanh', 'cosech', 'sinh', 'cosh', 'tanh', 'sech', 'coth', 'sqrt', 'frac', 'ln', 'abs', 'pi'];
const FUNCTIONS = { arsinh, arcosh, artanh, sinh, cosh, tanh, sqrt: Math.sqrt, ln: Math.log, abs: Math.abs };
const WITHOUT_BRACKET = new Set(['arsinh', 'arcosh', 'artanh', 'sinh', 'cosh', 'tanh', 'ln']);
const LETTERS = ['x', 'u', 't', 'y', 'A', 'B'];
/** Every single letter in an expression stands for the value being scanned, so equations in u or t are read like equations in x. */
const asVariables = (x) => ({ x, u: x, t: x, y: x, A: x, B: x });
/** A typed key may write an inverse as sinh^-1 or arcsinh: read them as arsinh (the checker does the same). */
const normaliseKey = (key) => key.replace(/arc(sinh|cosh|tanh)/g, 'ar$1').replace(/(sinh|cosh|tanh)\^\(?-1\)?/g, 'ar$1');
function tokenize(source) {
  const tokens = [];
  let at = 0;
  while (at < source.length) {
    const rest = source.slice(at);
    const space = /^\s+/.exec(rest);
    if (space) { at += space[0].length; continue; }
    const number = /^\d+(?:\.\d+)?/.exec(rest);
    if (number) { tokens.push({ kind: 'number', value: Number(number[0]) }); at += number[0].length; continue; }
    const word = /^[A-Za-z]+/.exec(rest);
    if (word) {
      let remaining = word[0];
      while (remaining.length > 0) {
        const name = NAMES.find((candidate) => remaining.startsWith(candidate));
        if (name) { tokens.push({ kind: 'name', value: name }); remaining = remaining.slice(name.length); } else if ('e'.includes(remaining[0]) || LETTERS.includes(remaining[0])) { tokens.push({ kind: 'name', value: remaining[0] }); remaining = remaining.slice(1); } else throw new Error(`unreadable "${remaining}" in ${source}`);
      }
      at += word[0].length;
      continue;
    }
    if ('+-*/^(),'.includes(rest[0])) { tokens.push({ kind: 'symbol', value: rest[0] }); at += 1; continue; }
    throw new Error(`unreadable "${rest.slice(0, 6)}" in ${source}`);
  }
  return tokens;
}
/** Turns the shorthand into a function of the variables. */
function compile(rawSource) {
  const source = normaliseKey(rawSource);
  const tokens = tokenize(source);
  let position = 0;
  const peek = () => tokens[position];
  const isSymbol = (value) => peek()?.kind === 'symbol' && peek().value === value;
  const startsAtom = () => peek() !== undefined && (peek().kind === 'number' || peek().kind === 'name' || isSymbol('('));
  const expectSymbol = (value) => { assert.ok(isSymbol(value), `expected "${value}" in ${source}`); position += 1; };
  function expression() {
    const first = term();
    const rest = [];
    while (isSymbol('+') || isSymbol('-')) { const sign = tokens[position].value; position += 1; rest.push([sign, term()]); }
    return (vars) => rest.reduce((total, [sign, part]) => (sign === '+' ? total + part(vars) : total - part(vars)), first(vars));
  }
  function term() {
    const first = unary();
    const rest = [];
    for (;;) {
      if (isSymbol('*')) { position += 1; rest.push(['*', unary()]); } else if (isSymbol('/')) { position += 1; rest.push(['/', unary()]); } else if (startsAtom()) rest.push(['*', unary()]);
      else break;
    }
    return (vars) => rest.reduce((total, [sign, part]) => (sign === '*' ? total * part(vars) : total / part(vars)), first(vars));
  }
  function unary() {
    if (isSymbol('-')) { position += 1; const inner = unary(); return (vars) => -inner(vars); }
    const base = atom();
    if (!isSymbol('^')) return base;
    position += 1;
    const exponent = exponentAtom();
    return (vars) => base(vars) ** exponent(vars);
  }
  function exponentAtom() {
    if (isSymbol('-')) { position += 1; const inner = exponentAtom(); return (vars) => -inner(vars); }
    return atom();
  }
  // "arsinh x" or "cosh2x": a function with no bracket takes the number and the letter that follow it
  function bareArgument() {
    const parts = [];
    while (peek()?.kind === 'number' || (peek()?.kind === 'name' && LETTERS.includes(peek().value))) parts.push(atom());
    assert.ok(parts.length > 0, `a function with no argument in ${source}`);
    return (vars) => parts.reduce((total, part) => total * part(vars), 1);
  }
  function atom() {
    const token = tokens[position];
    position += 1;
    assert.ok(token, `the expression ends too soon: ${source}`);
    if (token.kind === 'number') return () => token.value;
    if (token.kind === 'symbol' && token.value === '(') { const inner = expression(); expectSymbol(')'); return inner; }
    assert.equal(token.kind, 'name', `unexpected "${token.value}" in ${source}`);
    if (LETTERS.includes(token.value)) return (vars) => vars[token.value];
    if (token.value === 'pi') return () => Math.PI;
    if (token.value === 'e') return () => Math.E;
    if (token.value === 'frac') {
      expectSymbol('(');
      const numerator = expression();
      expectSymbol(',');
      const denominator = expression();
      expectSymbol(')');
      return (vars) => numerator(vars) / denominator(vars);
    }
    const apply = FUNCTIONS[token.value];
    assert.ok(apply, `unknown function ${token.value} in ${source}`);
    let power = () => 1;
    if (isSymbol('^')) { position += 1; power = exponentAtom(); }
    let argument;
    if (isSymbol('(')) { expectSymbol('('); argument = expression(); expectSymbol(')'); } else { assert.ok(WITHOUT_BRACKET.has(token.value), `${token.value} needs a bracket: ${source}`); argument = bareArgument(); }
    return (vars) => apply(argument(vars)) ** power(vars);
  }
  const whole = expression();
  assert.equal(position, tokens.length, `unread tokens in ${source}`);
  return whole;
}
const asFunction = (source) => { const compiled = compile(source); return (x) => compiled(asVariables(x)); };
const constant = (source) => compile(source)(asVariables(Number.NaN));
/** Equal to within a relative tolerance. Two values that are both undefined (NaN) count as the same, so "no value here" can be compared. */
const close = (a, b, tolerance = 1e-9) => (Number.isNaN(a) && Number.isNaN(b)) || Math.abs(a - b) <= tolerance * (1 + Math.abs(a) + Math.abs(b));
const POINTS = [-1.7, -0.9, -0.3, 0.15, 0.6, 1.1, 1.8, 3.6, 7.5]; // the last two are inside the domain of arcosh(x/3)
const roundTo3 = (value) => Math.round(value * 1000) / 1000;

/** Every {m:...} in some text, in order. */
const mathIn = (text) => [...text.matchAll(/\{m:([^{}]*)\}/g)].map((found) => found[1]);
/** The roots of the printed equation "left=right" (the first {m:} that has one), found by scanning for a change of sign and bisecting. */
function rootsOfPrinted(fragment) {
  const equation = mathIn(find(fragment).text).find((found) => /^[^=]+=[^=]+$/.test(found));
  assert.ok(equation, `an equation in ${fragment}`);
  const [left, right] = equation.split('=');
  const difference = (x) => asFunction(left)(x) - asFunction(right)(x);
  const roots = [];
  const step = 0.0005;
  for (let x = -8; x < 8; x += step) {
    const here = difference(x);
    const next = difference(x + step);
    if (here === 0) roots.push(x);
    else if (here * next < 0) {
      let low = x;
      let high = x + step;
      for (let round = 0; round < 80; round += 1) { const middle = (low + high) / 2; if (difference(low) * difference(middle) <= 0) high = middle; else low = middle; }
      roots.push((low + high) / 2);
    }
  }
  return roots;
}
const onlyRoot = (fragment) => { const roots = rootsOfPrinted(fragment); assert.equal(roots.length, 1, `one root of ${fragment}: ${roots}`); return roots[0]; };
const positiveRoot = (fragment) => { const roots = rootsOfPrinted(fragment).filter((root) => root > 1e-6); assert.equal(roots.length, 1, `one positive root of ${fragment}: ${roots}`); return roots[0]; };
const negativeRoot = (fragment) => { const roots = rootsOfPrinted(fragment).filter((root) => root < -1e-6); assert.equal(roots.length, 1, `one negative root of ${fragment}: ${roots}`); return roots[0]; };
/** How many times y = fn(x) takes the value `level`, found by scanning for a sign change. */
const countSolutions = (fn, level) => {
  let count = 0;
  for (let x = -10; x < 10; x += 0.001) if ((fn(x) - level) * (fn(x + 0.001) - level) < 0) count += 1;
  return count;
};
/** The number k in "x = ln(k)" for a value x. */
const asLnArgument = (x) => Math.exp(x);
/** The fraction or decimal that a typed key stands for. */
const keyNumber = (key) => { const found = /^(-?[\d.]+)(?:\/(\d+))?$/.exec(key); assert.ok(found, `not a plain number or fraction: ${key}`); return Number(found[1]) / Number(found[2] ?? 1); };

// ---- the table: every typed question, its true answer, and every named slip ----
// number(fragments, truth, { wrongKey: slip }): a numerical answer. For a decimal question the truth is rounded to 3 decimal places.
// formula(fragments, truth, { wrongKey: slipFunction }): a formula answer, compared as a function of x.
const CHECKS = [];
const number = (fragments, truth, slips = {}) => CHECKS.push({ fragments: [].concat(fragments), truth, slips, kind: 'number' });
const formula = (fragments, truth, slips = {}) => CHECKS.push({ fragments: [].concat(fragments), truth, slips, kind: 'formula' });

// warm-up and recap
number('Work out {m:cosh(ln 3)}', () => constant('cosh(ln 3)'), { '10/3': () => 3 + 1 / 3, '4/3': () => sinh(Math.log(3)) });
number('has two roots. Find the larger one', () => Math.max(...rootsOfPrinted('has two roots. Find the larger one')), { 0.268: () => Math.min(...rootsOfPrinted('has two roots. Find the larger one')), 1.732: () => Math.sqrt(3) });
number('Find {m:f^(-1)(5)}', () => searchInverse((x) => 2 * x + 1, -50, 50)(5), { 11: () => 2 * 5 + 1, 3: () => (5 + 1) / 2 });
number('Solve {m:e^x=5}', () => onlyRoot('Solve {m:e^x=5}'), { 0.699: () => Math.log10(5) });
number('as a single logarithm, {m:ln(k)}', () => asLnArgument(Math.log(6) - Math.log(3)), { 18: () => 6 * 3, 3: () => 6 - 3 });
number('Find {m:g^(-1)(7)}', () => 2, { 7: () => 7 });
// lesson 1
number('Work out {m:sinh^(-1)(0)}', () => arsinh(0), { 1: () => cosh(0) });
number('Work out {m:cosh^(-1)(1)}', () => arcosh(1), { 1: () => 1 });
number('{m:sinh^(-1)(frac(63, 16))=ln(k)}', () => asLnArgument(arsinh(63 / 16)), { '63/16': () => 63 / 16, '1/8': () => asLnArgument(arsinh(-63 / 16)) });
number('{m:cosh^(-1)(frac(41, 9))=ln(k)}', () => asLnArgument(arcosh(41 / 9)), { '1/9': () => asLnArgument(-arcosh(41 / 9)), '41/9': () => 41 / 9 });
number('{m:tanh^(-1)(frac(4, 5))=ln(k)}', () => asLnArgument(artanh(4 / 5)), { 9: () => asLnArgument(2 * artanh(4 / 5)), '4/5': () => 4 / 5 });
number('The domain of {m:cosh^(-1)(x)}', () => Math.min(...Array.from({ length: 4001 }, (_, index) => cosh((index - 2000) / 200))), { 0: () => arcosh(1), '-1': () => tanh(-18) });
// lesson 2
number('Work out {m:sinh^(-1)(0.5)}', () => arsinh(0.5), { 1.618: () => 0.5 + Math.sqrt(0.25 + 1), '-0.481': () => -arsinh(0.5) });
number('{m:sinh^(-1)(frac(8, 15))=ln(k)}', () => asLnArgument(arsinh(8 / 15)), { '17/15': () => Math.sqrt((8 / 15) ** 2 + 1), '3/5': () => Math.sqrt((8 / 15) ** 2 + 1) - 8 / 15 });
number('you solve {m:u^2-10u-1=0}', () => Math.exp(arsinh(5)), { '-0.099': () => -Math.exp(-arsinh(5)) });
number('{m:sinh^(-1)(-frac(4, 3))=ln(k)}', () => asLnArgument(arsinh(-4 / 3)), { 3: () => asLnArgument(arsinh(4 / 3)), '-3': () => -3 });
number('{m:sinh^(-1)(x)=ln(frac(7, 2))}', () => constant('sinh(ln(frac(7, 2)))'), { '53/28': () => cosh(Math.log(7 / 2)), '45/14': () => 7 / 2 - 2 / 7 });
// lesson 3
number('{m:cosh^(-1)(frac(29, 20))=ln(k)}', () => asLnArgument(arcosh(29 / 20)), { '2/5': () => asLnArgument(-arcosh(29 / 20)), '21/20': () => sinh(arcosh(29 / 20)) });
number('{m:cosh^(-1)(frac(37, 12))=ln(k)}', () => asLnArgument(arcosh(37 / 12)), { '35/12': () => Math.sqrt((37 / 12) ** 2 - 1), '1/6': () => asLnArgument(-arcosh(37 / 12)) });
number('Work out {m:cosh^(-1)(3)}', () => arcosh(3), { 1.099: () => Math.log(3), '-1.763': () => -arcosh(3) });
number('{m:tanh^(-1)(frac(2, 7))=frac(1, 2)ln(k)}', () => asLnArgument(2 * artanh(2 / 7)), { '9/7': () => 1 + 2 / 7, '5/9': () => asLnArgument(-2 * artanh(2 / 7)) });
number('{m:tanh^(-1)(frac(5, 13))=frac(1, 2)ln(k)}', () => asLnArgument(2 * artanh(5 / 13)), { '4/9': () => asLnArgument(-2 * artanh(5 / 13)), '18/13': () => 1 + 5 / 13 });
number('{m:tanh^(-1)(x)=frac(1, 2)ln 5}', () => tanh(Math.log(5) / 2), { '12/13': () => tanh(Math.log(5)), '4/5': () => (5 - 1) / 5 });
// lesson 4
number('Work out {m:sinh^(-1)(sqrt(35))}', () => arsinh(Math.sqrt(35)), { 1.778: () => Math.log(Math.sqrt(35)) });
number('Work out {m:cosh^(-1)(1.5)}', () => arcosh(1.5), { 0.405: () => Math.log(1.5) });
number('Work out {m:tanh^(-1)(0.9)}', () => artanh(0.9), { 2.944: () => Math.log(19) });
number('{m:cosh^(-1)(frac(61, 60))=sinh^(-1)(k)}', () => sinh(arcosh(61 / 60)), { '121/3600': () => (61 / 60) ** 2 - 1, '-11/60': () => -sinh(arcosh(61 / 60)) });
number('{m:sinh^(-1)(x)=cosh^(-1)(7)}', () => sinh(arcosh(7)), { 48: () => cosh(arcosh(7)) ** 2 - 1 });
number('{m:sinh^(-1)(6)=ln(6+sqrt(b))}', () => (asLnArgument(arsinh(6)) - 6) ** 2, { 35: () => 6 ** 2 - 1, 36: () => 6 ** 2 });
// lesson 5
number('{m:sinh^(-1)(x)=ln 4}', () => constant('sinh(ln 4)'), { '17/8': () => cosh(Math.log(4)), '15/4': () => 4 - 1 / 4 });
number('{m:cosh^(-1)(x)=ln 8}', () => constant('cosh(ln 8)'), { '65/8': () => 8 + 1 / 8, '63/16': () => sinh(Math.log(8)) });
number('{m:tanh^(-1)(x)=ln 4}', () => constant('tanh(ln 4)'), { '17/15': () => 1 / tanh(Math.log(4)), '3/5': () => (4 - 1) / (4 + 1), '15/8': () => sinh(Math.log(4)) });
number('{m:sinh^(-1)(2x)=ln 3}', () => sinh(Math.log(3)) / 2, { '4/3': () => sinh(Math.log(3)), '8/3': () => 2 * sinh(Math.log(3)) });
number('Solve {m:sinh(x)=4}', () => onlyRoot('Solve {m:sinh(x)=4}'), { 1.386: () => Math.log(4) });
number('Solve {m:cosh(x)=frac(5, 2)} for', () => positiveRoot('Solve {m:cosh(x)=frac(5, 2)} for'), { 0.916: () => Math.log(2.5) });
number('{m:3cosh^2(x)-28cosh(x)+9=0}', () => positiveRoot('{m:3cosh^2(x)-28cosh(x)+9=0}'), { 2.197: () => Math.log(9) });
// flip it
number('Work out {m:sinh(ln(8+sqrt(65)))}', () => constant('sinh(ln(8+sqrt(65)))'), { 16: () => (8 + Math.sqrt(65)) - 1 / (8 + Math.sqrt(65)), 8.062: () => cosh(Math.log(8 + Math.sqrt(65))) });
number('Work out {m:cosh(ln(10+3sqrt(11)))}', () => constant('cosh(ln(10+3sqrt(11)))'), { 20: () => (10 + 3 * Math.sqrt(11)) + 1 / (10 + 3 * Math.sqrt(11)), '9.950': () => sinh(Math.log(10 + 3 * Math.sqrt(11))) });
number('Work out {m:tanh(frac(1, 2)ln 11)}', () => constant('tanh(frac(1, 2)ln 11)'), { '6/5': () => 1 / constant('tanh(frac(1, 2)ln 11)'), '60/61': () => tanh(Math.log(11)) });
number('has {m:y=ln 12}. Find its', () => cosh(Math.log(12)), { '143/24': () => sinh(Math.log(12)), '145/12': () => 12 + 1 / 12 });
formula('{m:x=3cosh(t)} and {m:t>=0}. Write {m:t} in terms of {m:x}', () => (x) => arcosh(x / 3), { 'cosh^-1(x)': () => arcosh, 'cosh^-1(x)/3': () => (x) => arcosh(x) / 3, 'sinh^-1(x/3)': () => (x) => arsinh(x / 3), '1/cosh(x/3)': () => (x) => 1 / cosh(x / 3) });
// mixed review
number('{m:sinh^(-1)(frac(5, 12))=ln(k)}', () => asLnArgument(arsinh(5 / 12)), { '2/3': () => Math.sqrt((5 / 12) ** 2 + 1) - 5 / 12, '13/12': () => Math.sqrt((5 / 12) ** 2 + 1) });
number('{m:cosh^(-1)(frac(41, 40))=ln(k)}', () => asLnArgument(arcosh(41 / 40)), { '4/5': () => 41 / 40 - Math.sqrt((41 / 40) ** 2 - 1), '9/40': () => Math.sqrt((41 / 40) ** 2 - 1) });
number('{m:tanh^(-1)(frac(3, 8))=frac(1, 2)ln(k)}', () => asLnArgument(2 * artanh(3 / 8)), { '11/8': () => 1 + 3 / 8, '5/11': () => asLnArgument(-2 * artanh(3 / 8)) });
number('How many real solutions does {m:tanh(x)=frac(3, 2)}', () => countSolutions(tanh, 3 / 2), { 1: () => countSolutions(tanh, 1 / 2), 2: () => countSolutions(cosh, 3 / 2) });
number('{m:sinh^(-1)(x)=ln(frac(4, 3))}', () => constant('sinh(ln(frac(4, 3)))'), { '25/24': () => cosh(Math.log(4 / 3)), '7/12': () => 4 / 3 - 3 / 4 });
number('Solve {m:tanh(x)=frac(20, 29)}', () => onlyRoot('Solve {m:tanh(x)=frac(20, 29)}'), { 1.695: () => Math.log(49 / 9), '0.690': () => 20 / 29 });
number('{m:cosh(x)=frac(85, 36)} and {m:x>0}. Write', () => asLnArgument(positiveRoot('{m:cosh(x)=frac(85, 36)} and {m:x>0}. Write')), { '2/9': () => asLnArgument(negativeRoot('{m:cosh(x)=frac(85, 36)} and {m:x>0}. Write')), '77/36': () => Math.sqrt((85 / 36) ** 2 - 1) });
number('Solve {m:sinh^(-1)(x)=1.5}', () => constant('sinh(1.5)'), { 1.195: () => arsinh(1.5), 2.352: () => cosh(1.5) });
number('{m:sinh^(-1)(-frac(33, 56))=ln(k)}', () => asLnArgument(arsinh(-33 / 56)), { '7/4': () => asLnArgument(arsinh(33 / 56)), '-7/4': () => -asLnArgument(arsinh(33 / 56)) });
number('How many real solutions does {m:2cosh(x)=3} have', () => countSolutions((x) => 2 * cosh(x), 3), { 1: () => countSolutions(sinh, 3 / 2), 0: () => countSolutions(cosh, 1 / 2) });
// exam style
number('{m:cosh^(-1)(frac(25, 7))=ln(k)}', () => asLnArgument(arcosh(25 / 7)), { '1/7': () => asLnArgument(-arcosh(25 / 7)), '24/7': () => Math.sqrt((25 / 7) ** 2 - 1) });
number('{m:cosh(y)=frac(25, 7)} and {m:y>0}. Find {m:sinh(y)}', () => sinh(arcosh(25 / 7)), { '576/49': () => sinh(arcosh(25 / 7)) ** 2, '18/7': () => 25 / 7 - 1 });
number('Hence write {m:sinh^(-1)(s)=ln(k)}', () => asLnArgument(arsinh(sinh(arcosh(25 / 7)))), { '1/7': () => asLnArgument(arsinh(-24 / 7)), '24/7': () => 24 / 7 }); // s is part (c), sinh(y) for cosh(y) = 25/7
number('How many real solutions does {m:2cosh^2(x)-9cosh(x)+4=0}', () => rootsOfPrinted('How many real solutions does {m:2cosh^2(x)-9cosh(x)+4=0}').length, { 4: () => 2 * 2, 1: () => 1 });
number('Find the positive solution of {m:2cosh^2(x)-9cosh(x)+4=0}', () => positiveRoot('Find the positive solution of {m:2cosh^2(x)-9cosh(x)+4=0}'), { 1.386: () => Math.log(4) });
number('Find the sum of all the real solutions', () => rootsOfPrinted('Find the positive solution of {m:2cosh^2(x)-9cosh(x)+4=0}').reduce((total, root) => total + root, 0), { 2.063: () => positiveRoot('Find the positive solution of {m:2cosh^2(x)-9cosh(x)+4=0}') });
number('{m:tanh^(-1)(x)=frac(1, 2)ln 7}', () => tanh(Math.log(7) / 2), { '6/7': () => 6 / 7, '4/3': () => (7 + 1) / (7 - 1) });
number('{m:sinh^(-1)(x)=ln 9}. Find', () => constant('sinh(ln 9)'), { '41/9': () => cosh(Math.log(9)), '80/9': () => 9 - 1 / 9 });
// exam question 4: f(x) = 3sinh(2x) + 1, read from the printed question, and its inverse found by searching (never from the formula in part (a))
/** The function printed as {m:f(x)=...} in a question, as a function of x. */
const printedF = (fragment) => asFunction(mathIn(find(fragment).text).find((found) => found.startsWith('f(x)=')).slice('f(x)='.length));
const inverseOfPrintedF = (fragment) => searchInverse(printedF(fragment), -20, 20);
const FIND_F_INVERSE_10 = 'Use part (a) to find {m:f^(-1)(10)}';
const FIND_X_FOR_HALF_LN_3 = 'Find the value of {m:x} for which {m:f^(-1)(x)=frac(1, 2)ln 3}';
const FIND_X_AXIS_CROSSING = 'The graph of {m:y=f(x)} crosses the {m:x}-axis';
number(FIND_F_INVERSE_10, () => inverseOfPrintedF(FIND_F_INVERSE_10)(10), { 1.818: () => arsinh(3), 0.959: () => arsinh(10 / 3) / 2 });
number(FIND_X_FOR_HALF_LN_3, () => printedF(FIND_X_FOR_HALF_LN_3)(Math.log(3) / 2), { 4: () => 3 * sinh(Math.log(3)), '7/3': () => sinh(Math.log(3)) + 1 });
number(FIND_X_AXIS_CROSSING, () => inverseOfPrintedF(FIND_X_AXIS_CROSSING)(0), { 0.164: () => -inverseOfPrintedF(FIND_X_AXIS_CROSSING)(0), '-0.327': () => 2 * inverseOfPrintedF(FIND_X_AXIS_CROSSING)(0) });

// turn it round: arcosh(97/72) is a number y, and x is tanh(y)
number('{m:tanh^(-1)(x)=cosh^(-1)(frac(97, 72))}', () => tanh(arcosh(97 / 72)), { '65/72': () => sinh(arcosh(97 / 72)), '97/65': () => 1 / tanh(arcosh(97 / 72)) });

// The question for a table entry: a fragment that is matched against the readable text. "TYPED" stands for the hidden typed example.
const questionFor = (check) => find(...check.fragments);

test('every typed question has an entry in the table of true answers, and every entry names a question', () => {
  const covered = new Map();
  for (const check of CHECKS) {
    const question = questionFor(check);
    assert.ok(question.type === undefined, `${check.fragments}: a typed question`);
    assert.ok(!covered.has(question), `${check.fragments}: the question is already covered by ${covered.get(question)}`);
    covered.set(question, check.fragments.join(' + '));
  }
  const missing = typed.filter((question) => !covered.has(question)).map((question) => readableText(question).slice(0, 70));
  assert.deepEqual(missing, [], 'typed questions with no recomputed answer');
});

test('every typed answer is the true value, recomputed from the printed question, in each accepted form', () => {
  let numerical = 0;
  let formulas = 0;
  for (const check of CHECKS) {
    const question = questionFor(check);
    const name = readableText(question).slice(0, 70);
    if (check.kind === 'number') {
      const truth = check.truth();
      assert.ok(Number.isFinite(truth), `${name}: a finite true value`);
      const isDecimal = /decimal places/.test(readableText(question));
      for (const key of question.keys) {
        const keyed = keyNumber(key);
        if (isDecimal) {
          assert.equal(keyed, roundTo3(truth), `${name}: ${key} is the true value rounded to 3 decimal places`);
          assert.ok(Math.abs(Math.abs(truth * 1000 - Math.trunc(truth * 1000)) - 0.5) > 0.02, `${name}: ${truth} is near a rounding edge`);
        } else assert.ok(close(keyed, truth, 1e-7), `${name}: ${key} is ${keyed} but the value is ${truth}`);
      }
      numerical += 1;
    } else {
      const truthFunction = check.truth();
      for (const key of question.keys) {
        const keyFunction = asFunction(key);
        for (const x of POINTS) assert.ok(close(keyFunction(x), truthFunction(x), 1e-9), `${name}: ${key} at x = ${x}`);
      }
      formulas += 1;
    }
  }
  assert.ok(numerical >= 52 && formulas >= 1, `${numerical} numerical and ${formulas} formula answers`);
});

test('every wrong answer is the number or formula its named slip gives, and none is also a right answer', () => {
  let checked = 0;
  for (const check of CHECKS) {
    const question = questionFor(check);
    const name = readableText(question).slice(0, 70);
    const written = question.wrongs.map((wrong) => wrong.value);
    assert.deepEqual([...written].sort(), Object.keys(check.slips).sort(), `${name}: the wrong answers written on the page and the slips worked out here`);
    const isDecimal = /decimal places/.test(readableText(question));
    for (const wrong of question.wrongs) {
      assert.ok(!matches(wrong.value, question.keys, question.mode), `${name}: ${wrong.value} is also a right answer`);
      assert.ok(wrong.message.length >= 40, `${name}: ${wrong.value}: the message is too short`);
      if (check.kind === 'number') {
        const slip = check.slips[wrong.value]();
        const keyed = keyNumber(wrong.value);
        if (isDecimal || (wrong.value.split('.')[1] ?? '').length >= 3) assert.equal(keyed, roundTo3(slip), `${name}: ${wrong.value} is what the slip gives, ${slip}`);
        else assert.ok(close(keyed, slip, 1e-7), `${name}: ${wrong.value} is ${keyed} but the slip gives ${slip}`);
      } else {
        const slipFunction = check.slips[wrong.value]();
        const wrongFunction = asFunction(wrong.value);
        for (const x of POINTS) assert.ok(close(wrongFunction(x), slipFunction(x), 1e-9), `${name}: ${wrong.value} at x = ${x}`);
        assert.ok(POINTS.some((x) => !close(wrongFunction(x), check.truth()(x), 1e-6)), `${name}: ${wrong.value} is the same function as the key`);
      }
      checked += 1;
    }
  }
  assert.ok(checked >= 100, `${checked} wrong answers checked`);
});

test('every accepted answer is accepted by the checker, in the mode the question names, and a typed example is never an answer', () => {
  const allKeys = new Set(typed.flatMap((question) => question.keys));
  for (const question of typed) {
    for (const key of question.keys) assert.ok(matches(key, question.keys, question.mode), `${readableText(question)}: ${key}`);
    for (const found of question.text.matchAll(/<span class="typed">([^<]*)<\/span>/g)) {
      assert.ok(!matches(found[1], question.keys, question.mode), `${readableText(question)}: the example ${found[1]} is the answer`);
      if (question.mode === 'exact') assert.ok(!allKeys.has(found[1]), `the example ${found[1]} is a key elsewhere`);
    }
  }
});

test('the name question accepts each spelling of the inverse, and not the reciprocal or another inverse', () => {
  const question = find('{m:x=3cosh(t)} and {m:t>=0}. Write {m:t} in terms of {m:x}');
  for (const typedAnswer of ['arcosh(x/3)', 'arccosh(x/3)', 'cosh^-1(x/3)', 'cosh^(-1)(x/3)', 'cosh^-1 (x/3)']) assert.ok(matches(typedAnswer, question.keys, question.mode), typedAnswer);
  for (const typedAnswer of ['arsinh(x/3)', 'sinh^-1(x/3)', 'artanh(x/3)', 'cosh(x/3)', '1/cosh(x/3)', 'arcosh(x)', 'arcosh(3x)', 'arccos(x/3)', 'cosh^-1(x)/3']) assert.ok(!matches(typedAnswer, question.keys, question.mode), typedAnswer);
});

test('a message for a wrong number states the value that slip gives, not only the method', () => {
  const problems = [];
  for (const question of typed) {
    for (const wrong of question.wrongs) {
      // a message must contain a number, a fraction or an expression, so the student can see what went wrong
      if (!/\{m:|\d/.test(question.block.slice(question.block.indexOf(`data-if="${wrong.value}"`)).split('</li>')[0])) problems.push(`${readableText(question).slice(0, 50)}: ${wrong.value}`);
    }
  }
  assert.deepEqual(problems, []);
});

// ---- multiple choice ----
const FIRST_MATH = /\{m:([^{}]*)\}/;
const optionMath = (option) => FIRST_MATH.exec(option.html)?.[1];
/** The formula multiple-choice questions: the question, the true function, and where it is defined (the points to test at). */
const FORMULA_CHOICES = [
  { pattern: /^Which expression equals \{m:sinh\^\(-1\)\(x\)\} for every real \{m:x\}\?$/, truth: arsinh, points: [-3.2, -1.1, -0.4, 0.3, 1.7, 4.5] },
  { pattern: /^Which expression equals \{m:tanh\^\(-1\)\(x\)\} for \{m:-1<x<1\}\?$/, truth: artanh, points: [-0.9, -0.55, -0.2, 0.1, 0.45, 0.8] },
  { pattern: /^Which expression equals \{m:cosh\^\(-1\)\(x\)\} for \{m:x>=1\}\?$/, truth: arcosh, points: [1, 1.2, 1.9, 3.3, 7.5] },
];

test('in each formula multiple-choice question exactly the right option is true, checked numerically at many points, and no two options are the same', () => {
  let checkedQuestions = 0;
  for (const question of choices) {
    const text = readableText(question);
    const kind = FORMULA_CHOICES.find((candidate) => candidate.pattern.test(text));
    if (!kind) continue;
    checkedQuestions += 1;
    const formulas = question.options.map(optionMath);
    const functions = formulas.map((source) => asFunction(source));
    question.options.forEach((option, index) => {
      const isTrue = kind.points.every((x) => Math.abs(functions[index](x) - kind.truth(x)) < 1e-9);
      assert.equal(isTrue, option.isCorrect, `${text}: option ${index + 1} (${formulas[index]})`);
    });
    for (let first = 0; first < functions.length; first += 1) for (let second = first + 1; second < functions.length; second += 1) assert.ok(kind.points.some((x) => !close(functions[first](x), functions[second](x), 1e-9)), `${text}: options ${first + 1} and ${second + 1} are the same function`);
  }
  assert.equal(checkedQuestions, FORMULA_CHOICES.length, 'every formula multiple-choice question was found and checked');
});

test('the facts the other multiple-choice questions rely on are true', () => {
  // arcosh is never negative and starts at (1, 0); cosh is even so each value above 1 has two inputs; no value below 1 is reached
  assert.ok([1, 1.5, 3, 40].every((value) => arcosh(value) >= 0) && Math.abs(arcosh(1)) < 1e-9 && Number.isNaN(arcosh(0.5)));
  assert.equal(countSolutions(cosh, 3), 2);
  assert.equal(countSolutions(cosh, 0.5), 0);
  // the range of artanh is every real number: it is as large as you like as the input nears 1 or -1
  assert.ok(artanh(1 - 1e-12) > 13 && artanh(-1 + 1e-12) < -13 && Number.isNaN(artanh(1.01)));
  // artanh and arsinh are odd, and arcosh has no value at minus its inputs
  for (const x of [0.2, 0.55, 0.9]) assert.ok(close(artanh(-x), -artanh(x)));
  for (const x of [0.4, 1.3, 5]) assert.ok(close(arsinh(-x), -arsinh(x)));
  for (const x of [1.2, 3]) assert.ok(Number.isNaN(arcosh(-x)));
  // why the root u = x - sqrt(x^2 + 1) is rejected: the roots of u^2 - 2xu - 1 multiply to -1, so one is positive and one is negative
  for (const x of [-2, -0.5, 0, 1.5, 4]) { const root = Math.sqrt(x * x + 1); assert.ok(close((x + root) * (x - root), -1) && x + root > 0 && x - root < 0); }
  // arcosh: the roots of u^2 - 2xu + 1 multiply to 1, both are positive, the larger gives a logarithm that is not negative and the smaller one that is not positive
  for (const x of [1, 1.5, 3, 12]) { const root = Math.sqrt(x * x - 1); assert.ok(close((x + root) * (x - root), 1) && x - root > 0 && Math.log(x + root) >= 0 && Math.log(x - root) <= 0); }
  // arsinh(sqrt 80) is arcosh(9), and not arcosh(81); artanh(sqrt 80) does not exist
  assert.ok(close(arsinh(Math.sqrt(80)), arcosh(9), 1e-9) && !close(arsinh(Math.sqrt(80)), arcosh(81), 1e-3) && Number.isNaN(artanh(Math.sqrt(80))));
  // cosh(x) = 1/2 has no solution, sinh(x) = 5 has one and tanh(x) = 1/2 has one
  assert.equal(countSolutions(cosh, 0.5), 0); assert.equal(countSolutions(sinh, 5), 1); assert.equal(countSolutions(tanh, 0.5), 1);
  // arcosh(x) = -2 has no solution: cosh(-2) = cosh(2) = 3.76 but arcosh of it is +2, and -cosh(2) is below 1
  assert.ok(close(cosh(-2), cosh(2)) && roundTo3(cosh(2)) === 3.762 && close(arcosh(cosh(-2)), 2) && Number.isNaN(arcosh(-cosh(2))));
  // if b = arsinh(a) then (b, a) is on y = sinh(x); the reflection swaps the coordinates
  for (const a of [-2, 0.3, 4]) { const b = arsinh(a); assert.ok(close(sinh(b), a)); }
  // the inverse of sinh is not the reciprocal: arsinh(1) = 0.881 and 1/sinh(1) = 0.851
  assert.ok(roundTo3(arsinh(1)) === 0.881 && roundTo3(1 / sinh(1)) === 0.851);
  // arcosh(25/7) and arsinh(24/7) are the same number, ln 7
  assert.ok(close(arcosh(25 / 7), Math.log(7), 1e-9) && close(arsinh(24 / 7), Math.log(7), 1e-9));
  // which is not ln 2: arsinh(3/4), arcosh(5/4) and artanh(3/5) all are, arsinh(5/4) is 1.048
  assert.ok(close(arsinh(3 / 4), Math.LN2) && close(arcosh(5 / 4), Math.LN2) && close(artanh(3 / 5), Math.LN2) && !close(arsinh(5 / 4), Math.LN2, 1e-3) && roundTo3(arsinh(5 / 4)) === 1.048);
});

test('the multiple-choice questions have one right option, first, and a plain reason for every other, with no maths shorthand in the reasons', () => {
  assert.ok(choices.length >= 19, `${choices.length} multiple-choice questions`);
  for (const question of choices) {
    const name = readableText(question).slice(0, 60);
    assert.equal(question.options.length, 3, `${name}: three options`);
    assert.equal(question.options.filter((option) => option.isCorrect).length, 1, `${name}: one right option`);
    assert.ok(question.options[0].isCorrect, `${name}: the right option is written first (the page shuffles them)`);
    for (const option of question.options.filter((candidate) => !candidate.isCorrect)) {
      assert.ok(option.why && option.why.length >= 40, `${name}: a reason`);
      assert.doesNotMatch(option.why, /[{}<>^_=]|\bx\^|\\/, `${name}: no maths shorthand or symbols in a reason`);
    }
    const options = question.options.map((option) => plain(option.html));
    assert.equal(new Set(options).size, options.length, `${name}: two options read the same`);
  }
});

// ---- spot the mistake ----
test('each spot-the-mistake claim is true: the wrong working fails a check, and the correction passes', () => {
  const spotSection = SOURCE.split('<h2>Spot the mistake</h2>')[1].split('</section>')[0];
  for (const name of ['Ana', 'Ben', 'Cleo', 'Dan', 'Eve', 'Faye']) assert.equal((spotSection.match(new RegExp(`<b>${name} says:</b>`, 'g')) ?? []).length, 1, name);
  // Ana: arsinh(1) = 0.881 but 1/sinh(1) = 0.851
  assert.ok(roundTo3(arsinh(1)) === 0.881 && roundTo3(1 / sinh(1)) === 0.851 && roundTo3(sinh(1)) === 1.175);
  // Ben: cosh never equals -2, so arcosh(-2) does not exist; arcosh is not odd
  assert.equal(countSolutions(cosh, -2), 0);
  assert.ok(Number.isNaN(arcosh(-2)) && !Number.isNaN(arcosh(2)));
  // Cleo: tanh never equals 2, and the formula would take the logarithm of -3
  assert.equal(countSolutions(tanh, 2), 0);
  assert.ok(close((1 + 2) / (1 - 2), -3) && Number.isNaN(artanh(2)));
  // Dan: u^2 - 2u - 1 = 0 has roots 1 + sqrt 2 and 1 - sqrt 2 (negative, -0.414), and arsinh(1) = ln(1 + sqrt 2)
  assert.ok(close(1 + Math.sqrt(2), 2.4142135623730951) && 1 - Math.sqrt(2) < 0 && roundTo3(1 - Math.sqrt(2)) === -0.414 && close(arsinh(1), Math.log(1 + Math.sqrt(2))));
  // Eve: cosh(x) = 3 has the two solutions +-1.763
  assert.ok(roundTo3(arcosh(3)) === 1.763 && close(cosh(-arcosh(3)), 3) && countSolutions(cosh, 3) === 2);
  // Faye: arsinh(3/4) + arsinh(4/3) = ln 2 + ln 3 = ln 6 = 1.792, but arsinh(25/12) = 1.480
  assert.ok(close(arsinh(3 / 4) + arsinh(4 / 3), Math.log(6)) && roundTo3(Math.log(6)) === 1.792 && roundTo3(arsinh(25 / 12)) === 1.480 && close(3 / 4 + 4 / 3, 25 / 12));
  assert.equal((spotSection.match(/<div class="q"/g) ?? []).length, 6, 'six spot-the-mistake questions');
});

// ---- the results the lessons state ----
test('the values and the solutions the lessons work out are right', () => {
  // lesson 1
  assert.ok(close(sinh(Math.log(2)), 3 / 4) && close(cosh(Math.log(2)), 5 / 4) && close(tanh(Math.log(2)), 3 / 5));
  assert.ok(close(arsinh(3 / 4), Math.LN2) && close(arcosh(5 / 4), Math.LN2) && close(artanh(3 / 5), Math.LN2));
  assert.ok(close(cosh(Math.log(3)), 5 / 3) && close(arcosh(5 / 3), Math.log(3)) && close(cosh(-Math.log(3)), 5 / 3));
  assert.ok(close(sinh(Math.log(3)), 4 / 3) && close(arsinh(4 / 3), Math.log(3)) && close(artanh(4 / 5), Math.log(3)));
  assert.ok(close(cosh(Math.log(4)), 17 / 8) && close(arcosh(17 / 8), Math.log(4)));
  for (const u of [1 / 4, 4]) assert.ok(close(4 * u * u - 17 * u + 4, 0));
  for (const k of [1 / 9, 9]) assert.ok(close(9 * k * k - 82 * k + 9, 0));
  assert.equal(roundTo3(arsinh(2)), 1.444);
  assert.ok(close(arsinh(2), 1.4436, 1e-4) && close(Math.exp(1.4436), 4.2361, 1e-4) && close(Math.exp(-1.4436), 0.2361, 1e-3));
  assert.ok(close(arsinh(100), arsinh(100)) && Number.isNaN(arcosh(0.5)) && Number.isNaN(artanh(2)));
  // lesson 2: the number example, arsinh(7), whose e^y solves u^2 - 14u - 1 = 0
  assert.ok(roundTo3(arsinh(7)) === 2.644 && roundTo3(7 + Math.sqrt(50)) === 14.071 && 7 - Math.sqrt(50) < 0 && close(Math.exp(arsinh(7)), 7 + Math.sqrt(50)));
  assert.equal(roundTo3(arsinh(1)), 0.881);
  assert.ok(close(1 + Math.sqrt(2), 2.4142, 1e-4) && close(Math.log(2.4142), 0.8814, 1e-3));
  assert.ok(close(Math.sqrt(9 / 16 + 1), 5 / 4) && close(arsinh(3 / 4), Math.log(3 / 4 + 5 / 4)));
  assert.ok(close(arsinh(-2), -arsinh(2)) && close(-2 + Math.sqrt(5), 0.2361, 1e-3) && close((Math.sqrt(5) - 2) * (Math.sqrt(5) + 2), 1) && roundTo3(arsinh(-2)) === -1.444);
  assert.ok(close(Math.sqrt((12 / 5) ** 2 + 1), 13 / 5) && close(arsinh(12 / 5), Math.log(5)) && close(sinh(Math.log(5)), 12 / 5));
  assert.ok(close(arsinh(0.5), Math.log(0.5 + Math.sqrt(1.25))) && close(0.5 + Math.sqrt(1.25), 1.618, 1e-3) && roundTo3(0.5 - Math.sqrt(1.25)) === -0.618);
  // lesson 3
  assert.ok(close(Math.sqrt((5 / 3) ** 2 - 1), 4 / 3) && close(arcosh(5 / 3), Math.log(3)));
  assert.ok(close(arcosh(2), Math.log(2 + Math.sqrt(3))) && roundTo3(arcosh(2)) === 1.317 && roundTo3(2 - Math.sqrt(3)) === 0.268 && close(2 - Math.sqrt(3), 1 / (2 + Math.sqrt(3))) && roundTo3(Math.log(2 - Math.sqrt(3))) === -1.317);
  assert.ok(close(artanh(1 / 2), Math.log(3) / 2) && roundTo3(artanh(1 / 2)) === 0.549 && close(artanh(-1 / 2), -Math.log(3) / 2) && close((1 - 1 / 2) / (1 + 1 / 2), 1 / 3));
  assert.ok(close(artanh(3 / 5), Math.log(4) / 2) && close((1 + 3 / 5) / (1 - 3 / 5), 4));
  assert.ok(close((1 + 2) / (1 - 2), -3));
  assert.ok(close(arcosh(1), 0, 1e-9) && Math.abs(arcosh(1)) < 1e-9);
  // lesson 4
  assert.ok(close(arsinh(Math.sqrt(3)), Math.log(Math.sqrt(3) + 2)) && roundTo3(arsinh(Math.sqrt(3))) === 1.317 && close(cosh(arsinh(Math.sqrt(3))), 2));
  assert.ok(close(arcosh(3), Math.log(3 + 2 * Math.SQRT2)) && roundTo3(arcosh(3)) === 1.763 && close(Math.sqrt(8), 2 * Math.SQRT2));
  assert.ok(close(arcosh(5 / 3), arsinh(Math.sqrt((5 / 3) ** 2 - 1))) && close(arsinh(4 / 3), Math.log(3)));
  for (const x of [1, 1.5, 2.5, 6]) assert.ok(close(arcosh(x), arsinh(Math.sqrt(x * x - 1))) && close(arcosh(x), -Math.log(x - Math.sqrt(x * x - 1))) && close(sinh(arcosh(x)), Math.sqrt(x * x - 1)));
  assert.ok(roundTo3(artanh(0.6)) === 0.693 && close(artanh(0.6), Math.LN2) && close((1 + 0.6) / (1 - 0.6), 4));
  assert.ok(close(arcosh(5), Math.log(5 + 2 * Math.sqrt(6))) && close(Math.sqrt(24), 2 * Math.sqrt(6)) && roundTo3(arcosh(5)) === 2.292);
  // lesson 5
  assert.ok(close(sinh(Math.log(3)), 4 / 3) && close(2 * 5 / 8, 5 / 4) && close(cosh(Math.log(2)), 5 / 4) && close(arcosh(5 / 4), Math.log(2)));
  assert.ok(Number.isNaN(arcosh(-1)) && close(cosh(-1), 1.543, 1e-3) && close(arcosh(cosh(-1)), 1));
  assert.ok(roundTo3(arsinh(2)) === 1.444 && close(arsinh(2), Math.log(2 + Math.sqrt(5))));
  assert.ok(roundTo3(arcosh(3)) === 1.763 && close(arcosh(3), Math.log(3 + Math.sqrt(8))));
  assert.ok(countSolutions((x) => 2 * cosh(x) ** 2 - 5 * cosh(x) + 2, 0) === 2 && roundTo3(arcosh(2)) === 1.317);
  assert.ok(close(artanh(2 / 3), Math.log(5) / 2) && roundTo3(artanh(2 / 3)) === 0.805 && countSolutions(tanh, 4 / 3) === 0 && close(3 * tanh(artanh(2 / 3)), 2));
  assert.ok(roundTo3(tanh(2)) === 0.964 && close(Math.exp(2), 7.389, 1e-3) && close(Math.exp(-2), 0.135, 1e-2) && close((7.389 - 0.135) / (7.389 + 0.135), 0.964, 1e-3));
  assert.ok(roundTo3(arcosh(8)) === 2.769 && close(arcosh(8), Math.log(8 + Math.sqrt(63))));
  assert.ok(close(tanh(Math.log(6)), 35 / 37) && close(Math.exp(2 * Math.log(6)), 36) && close((36 - 1) / (36 + 1), 35 / 37));
  // the proofs, the three in the "prove it" set last: arsinh(x/3), artanh(x) + artanh(-x) and cosh(arsinh(x))
  for (const x of [-2, -0.5, 0.3, 1.5, 6]) assert.ok(close(arsinh(x), Math.log(x + Math.sqrt(x * x + 1))));
  for (const x of [1, 1.2, 2, 9]) assert.ok(close(arcosh(x), Math.log(x + Math.sqrt(x * x - 1))));
  for (const x of [-0.9, -0.3, 0.2, 0.7]) assert.ok(close(artanh(x), Math.log((1 + x) / (1 - x)) / 2) && close(tanh(2 * artanh(x)), (2 * x) / (1 + x * x)));
  for (const x of [-7, -0.5, 0, 1.5, 6]) assert.ok(close(arsinh(x / 3), Math.log((x + Math.sqrt(x * x + 9)) / 3)) && close(cosh(arsinh(x)), Math.sqrt(x * x + 1)));
  for (const x of [-0.9, -0.3, 0.2, 0.7]) assert.ok(Math.abs(artanh(x) + artanh(-x)) < 1e-9);
  for (const x of [-7, 0.5, 6]) { const u = Math.exp(arsinh(x / 3)); assert.ok(Math.abs(3 * u * u - 2 * x * u - 3) < 1e-7); }
  assert.ok(close(3 + 2 * Math.SQRT2 + 3 - 2 * Math.SQRT2, 6) && close((3 + 2 * Math.SQRT2) * (3 - 2 * Math.SQRT2), 1) && close(cosh(Math.log(3 + 2 * Math.SQRT2)), 3));
  assert.ok(close(sinh(Math.log(1 + Math.SQRT2)), 1) && close(cosh(Math.log(1 + Math.SQRT2)), Math.SQRT2) && close(cosh(Math.log(2 + Math.sqrt(3))), 2));
  assert.ok(close(tanh(Math.log(3) / 2), 1 / 2) && close(tanh(Math.log(7) / 2), 3 / 4) && close(tanh(Math.log(5) / 2), 2 / 3));
  // the exam questions: arcosh(25/7) = ln 7 with sinh = 24/7, 2c^2 - 9c + 4 = (2c - 1)(c - 4), and the logarithm forms of the parts
  assert.ok(close(Math.sqrt((25 / 7) ** 2 - 1), 24 / 7) && close(arcosh(25 / 7), Math.log(7)) && close(arsinh(24 / 7), Math.log(7)));
  for (const c of [-2, 0, 1.5, 3, 5]) assert.ok(close(2 * c * c - 9 * c + 4, (2 * c - 1) * (c - 4)));
  assert.equal(roundTo3(arcosh(4)), 2.063);
  assert.ok(close(artanh(1 / 3), Math.log(2) / 2) && close((1 + 1 / 3) / (1 - 1 / 3), 2));
  assert.ok(close(arsinh(28 / 45), arcosh(53 / 45)) && close(arcosh(53 / 45), Math.log(9 / 5)) && close(Math.sqrt((28 / 45) ** 2 + 1), 53 / 45) && 45 ** 2 === 2025 && 53 ** 2 === 2809 && 28 ** 2 === 784);
  // arcosh(41/40) = ln(5/4), arsinh(5/12) = ln(3/2)
  assert.ok(close(arcosh(41 / 40), Math.log(5 / 4)) && close(arsinh(5 / 12), Math.log(3 / 2)) && close(arcosh(13 / 5), Math.log(5)) && close(arcosh(37 / 12), Math.log(6)));
  // exam question 4: the inverse of f(x) = 3sinh(2x) + 1 is (1/2)arsinh((x - 1)/3), checked at several points against the search for the inverse,
  // f(1/2 ln 3) = 5 by hand (sinh(ln 3) = 4/3), and 4(b) is (1/2)ln(3 + sqrt(10))
  const printedFunction = (x) => 3 * sinh(2 * x) + 1;
  for (const y of [-6, -1, 0, 2.5, 10, 40]) assert.ok(close(searchInverse(printedFunction, -20, 20)(y), arsinh((y - 1) / 3) / 2, 1e-9) && close(printedFunction(arsinh((y - 1) / 3) / 2), y, 1e-9));
  assert.ok(close(printedFunction(Math.log(3) / 2), 5) && close(sinh(Math.log(3)), 4 / 3));
  assert.ok(close(arsinh(3) / 2, Math.log(3 + Math.sqrt(10)) / 2) && roundTo3(arsinh(3) / 2) === 0.909);
  assert.ok(close(arsinh(-1 / 3), -Math.log(1 / 3 + Math.sqrt(10 / 9))) && roundTo3(arsinh(-1 / 3) / 2) === -0.164 && roundTo3(arsinh(-1 / 3)) === -0.327);
});

// ---- the figures ----
test('the figures are drawn from the inverse functions: the curves, the guides and the dots, checked against inverses found by search', () => {
  assert.deepEqual(Object.keys(FIGURES).sort(), ['inverse-hyperbolic-arcosh-graph', 'inverse-hyperbolic-arsinh-graph', 'inverse-hyperbolic-artanh-graph', 'inverse-hyperbolic-cosh-twice', 'inverse-hyperbolic-kept-half']);
  for (const x of [-3, -1.2, 0.4, 2.5]) assert.ok(close(pageSinh(x), sinh(x)) && close(pageArsinh(x), arsinh(x)));
  for (const x of [1, 1.5, 4]) assert.ok(close(pageArcosh(x), arcosh(x), 1e-9));
  for (const x of [-0.9, -0.2, 0.6]) assert.ok(close(pageArtanh(x), artanh(x), 1e-9));
  assert.ok(close(MARKED_INPUT, Math.LN2) && close(MARKED_OUTPUT, sinh(MARKED_INPUT)) && close(arsinh(MARKED_OUTPUT), MARKED_INPUT));
  // the picture is 720 by 440 with the margins 64, 48, 44 and 52
  const pixels = (xmin, xmax, ymin, ymax) => ({
    x: (value) => 64 + ((value - xmin) / (xmax - xmin)) * (720 - 64 - 48),
    y: (value) => 44 + (440 - 44 - 52) - ((value - ymin) / (ymax - ymin)) * (440 - 44 - 52),
    graphX: (pixel) => xmin + ((pixel - 64) / (720 - 64 - 48)) * (xmax - xmin),
  });
  const curvePoints = (svg, className) => {
    const path = new RegExp(`<path class="${className}" d="([^"]+)"`).exec(svg)?.[1];
    assert.ok(path, `a ${className} path`);
    return [...path.matchAll(/[ML]([\d.]+) ([\d.]+)/g)].map((found) => [Number(found[1]), Number(found[2])]);
  };
  const dots = (svg) => [...svg.matchAll(/<circle class="pt" cx="([\d.]+)" cy="([\d.]+)"/g)].map((found) => [Number(found[1]), Number(found[2])]);
  const checkCurve = (svg, className, map, truth) => {
    const points = curvePoints(svg, className);
    assert.ok(points.length > 100, `${className}: a smooth curve`);
    for (const [pixelX, pixelY] of points.filter((_, index) => index % 15 === 0)) assert.ok(Math.abs(pixelY - map.y(truth(map.graphX(pixelX)))) < 0.05, `${className} at x = ${map.graphX(pixelX)}`);
  };
  const descOf = (svg) => /<desc[^>]*>([^<]*)<\/desc>/.exec(svg)[1];

  const first = FIGURES['inverse-hyperbolic-arsinh-graph']();
  assert.match(first, /role="img" aria-labelledby="inverse-hyperbolic-arsinh-graph-t inverse-hyperbolic-arsinh-graph-d"/);
  const a = pixels(-4, 4, -4, 4);
  checkCurve(first, 'curve-b', a, sinh);
  checkCurve(first, 'curve', a, arsinh);
  const guide = /<line class="guide" x1="([\d.]+)" y1="([\d.]+)" x2="([\d.]+)" y2="([\d.]+)"/.exec(first);
  assert.ok(guide, 'the line y = x');
  for (const [pixelX, pixelY] of [[guide[1], guide[2]], [guide[3], guide[4]]]) assert.ok(Math.abs(Number(pixelY) - a.y(a.graphX(Number(pixelX)))) < 0.05, 'the guide is the line y = x');
  const firstDots = dots(first);
  assert.equal(firstDots.length, 2);
  for (const [dotX, dotY] of [[Math.log(2), 3 / 4], [3 / 4, Math.log(2)]]) assert.ok(firstDots.some(([pixelX, pixelY]) => Math.abs(pixelX - a.x(dotX)) < 0.01 && Math.abs(pixelY - a.y(dotY)) < 0.01), `a dot at (${dotX}, ${dotY})`);
  for (const stated of ['sinh curve is a dashed S shape', 'inverse sinh curve is a solid S shape', 'mirror image', 'dotted line y equals x', 'y equals 3 over 4']) assert.ok(descOf(first).includes(stated), stated);

  // any plane: its scale is worked out from its own margins
  const scaled = (width, height, left, right, top, bottom, xmin, xmax, ymin, ymax) => ({
    y: (value) => top + (height - top - bottom) - ((value - ymin) / (ymax - ymin)) * (height - top - bottom),
    x: (value) => left + ((value - xmin) / (xmax - xmin)) * (width - left - right),
    graphX: (pixel) => xmin + ((pixel - left) / (width - left - right)) * (xmax - xmin),
  });

  const second = FIGURES['inverse-hyperbolic-arcosh-graph']();
  assert.match(second, /role="img" aria-labelledby="inverse-hyperbolic-arcosh-graph-t inverse-hyperbolic-arcosh-graph-d"/);
  const b = scaled(520, 460, 20, 40, 48, 24, -0.5, 4.1, -2.6, 2.6);
  // the curves start at x = 1; a pixel rounded to a tenth can sit a hair to the left of it, so that one point is read as x = 1
  checkCurve(second, 'curve', b, (x) => arcosh(Math.max(x, 1)));
  checkCurve(second, 'curve-c', b, (x) => -arcosh(Math.max(x, 1)));
  const secondDots = dots(second);
  assert.equal(secondDots.length, 1);
  assert.ok(Math.abs(secondDots[0][0] - b.x(1)) < 0.01 && Math.abs(secondDots[0][1] - b.y(0)) < 0.01, 'the dot where it starts');
  for (const stated of ['solid curve labelled y equals inverse cosh x', 'starts at the dot at 1, 0', 'not part of inverse cosh']) assert.ok(descOf(second).includes(stated), stated);
  assert.doesNotMatch(second, /class="svg-t small"/, 'no scale numbers');

  const third = FIGURES['inverse-hyperbolic-artanh-graph']();
  const t = scaled(520, 548, 20, 40, 48, 40, -2.5, 2.5, -2.5, 2.5);
  assert.ok(Math.abs((t.x(1) - t.x(0)) - (t.y(0) - t.y(1))) < 0.01, 'the same scale on both axes');
  // near the two lines artanh is so steep that a point is checked sideways: its x is the tanh of its height
  const artanhPoints = curvePoints(third, 'curve');
  assert.ok(artanhPoints.length > 100);
  for (const [pixelX, pixelY] of artanhPoints) {
    const height = 2.5 - ((pixelY - 48) / (548 - 88)) * 5;
    assert.ok(Math.abs(pixelX - t.x(Math.tanh(height))) < 0.2, `inverse tanh at height ${height}`);
  }
  checkCurve(third, 'curve-b', t, Math.tanh);
  const guideXs = [...third.matchAll(/<line class="guide" x1="([\d.]+)" y1="[\d.]+" x2="([\d.]+)"/g)].map((found) => Number(found[1]));
  assert.ok(guideXs.some((pixel) => Math.abs(pixel - t.x(1)) < 0.01) && guideXs.some((pixel) => Math.abs(pixel - t.x(-1)) < 0.01), 'guides at x = 1 and x = -1');
  for (const stated of ['solid curve labelled y equals inverse tanh x', 'without reaching either line', 'reflection in the dotted line y equals x']) assert.ok(descOf(third).includes(stated), stated);
  assert.ok(SOURCE.indexOf('the proof for inverse cosh') < SOURCE.indexOf('{fig:inverse-hyperbolic-arcosh-graph}') && SOURCE.indexOf('the proof for inverse tanh') < SOURCE.indexOf('{fig:inverse-hyperbolic-artanh-graph}'), 'each follows its proof');

  for (const id of Object.keys(FIGURES)) assert.equal((SOURCE.match(new RegExp(`\\{fig:${id}\\}`, 'g')) ?? []).length, 1, `the page places ${id} once`);
});

// ---- structure ----
// {m:e^1.5} is drawn as e^1 (the decimal part is lost), so a decimal power needs brackets: {m:e^(1.5)}
test('every decimal power is in brackets', () => {
  const unbracketed = [...SOURCE.matchAll(/\{md?:([^{}]*)\}/g)].map((found) => found[1]).filter((text) => /\^-?\d+\.\d/.test(text));
  assert.deepEqual(unbracketed, []);
});

test('every question has hints and a worked solution', () => {
  const problems = [];
  for (const question of QUESTIONS) {
    const name = readableText(question).slice(0, 50);
    if (question.ladderSteps < 2) problems.push(`${name}: fewer than two hints`);
    if (!/<div class="solution">/.test(question.block)) problems.push(`${name}: no solution`);
  }
  assert.deepEqual(problems, []);
});

test('the page has the sections and the minimum counts a Further Pure topic needs', () => {
  assert.ok(QUESTIONS.length >= 85, `${QUESTIONS.length} questions`);
  assert.ok((SOURCE.match(/<h2>Check your knowledge:/g) ?? []).length >= 8);
  for (const heading of ['Warm-up: what do you remember?', 'Check your knowledge: prove it', 'Flip it: from the logarithm back to the function', 'Spot the mistake', 'Check your knowledge: mixed review', 'Exam style', 'Why it works', 'Common traps', 'I can&hellip;']) {
    assert.ok(SOURCE.includes(`<h2>${heading}</h2>`), heading);
  }
  const examSection = SOURCE.split('<section class="exam-section">')[1].split('</section>')[0];
  const examQuestions = examSection.match(/<div class="q"/g) ?? [];
  assert.ok(examQuestions.length >= 16, `${examQuestions.length} exam-style parts`);
  assert.equal((examSection.match(/<ul class="markscheme">/g) ?? []).length, examQuestions.length, 'every exam part has a mark scheme');
  assert.ok(typed.length >= 55 && choices.length >= 19 && written.length >= 9, `${typed.length} typed, ${choices.length} multiple-choice, ${written.length} written`);
  assert.equal(CHECKS.length, typed.length, 'every typed question is in the table of recomputed answers');
  const mixedSection = SOURCE.split('<h2>Check your knowledge: mixed review</h2>')[1].split('</section>')[0];
  assert.ok((mixedSection.match(/<div class="q"/g) ?? []).length >= 12, 'twelve mixed-review questions');
  const flipSection = SOURCE.split('<section class="flip-section">')[1].split('</section>')[0];
  assert.match(flipSection, /class="flip-grid"/);
  assert.equal((SOURCE.match(/class="flip-section"/g) ?? []).length, 1);
});

test('the exam parts and the written proofs carry the right marks, and every mark scheme adds up', () => {
  const problems = [];
  for (const question of [...written, ...typed.filter((candidate) => candidate.marks !== undefined)]) {
    const scheme = /<ul class="markscheme">([\s\S]*?)<\/ul>/.exec(question.block)?.[1] ?? '';
    const marks = (scheme.match(/<b>[MAB]1<\/b>/g) ?? []).length;
    if (marks !== question.marks) problems.push(`${readableText(question).slice(0, 50)}: ${marks} marks in the scheme, ${question.marks} asked`);
    if (!question.text.includes(`[${question.marks} marks]`)) problems.push(`${readableText(question).slice(0, 50)}: the text does not say [${question.marks} marks]`);
  }
  const examSection = SOURCE.split('<section class="exam-section">')[1].split('</section>')[0];
  const headings = [...examSection.matchAll(/<h3>Question (\d+) \((\d+) marks\)<\/h3>/g)];
  assert.equal(headings.length, 4, 'four exam questions');
  for (const part of examSection.split(/(?=<h3>Question)/).slice(1)) {
    const heading = /<h3>Question (\d+) \((\d+) marks\)<\/h3>/.exec(part);
    assert.ok(heading, 'a question heading with its marks');
    const marks = [...part.matchAll(/data-marks="(\d+)"/g)].reduce((total, found) => total + Number(found[1]), 0);
    if (marks !== Number(heading[2])) problems.push(`Question ${heading[1]}: the parts total ${marks}, the heading says ${heading[2]}`);
  }
  assert.deepEqual(problems, []);
});

test('the page says which exam boards need it and what to do about calculators, links nowhere outside the site, and is plain ASCII', () => {
  assert.match(SOURCE, /Which exam boards need this\?<\/b> Further Maths specifications generally include/);
  assert.match(SOURCE, /check your own specification/);
  assert.match(SOURCE, /<b>Calculator or by hand\?<\/b>/);
  assert.deepEqual(SOURCE.match(/href="https?:/g) ?? [], []);
  assert.doesNotMatch(SOURCE, /data-say|<iframe|<script/);
  // eslint-disable-next-line no-control-regex
  assert.doesNotMatch(SOURCE, /[^\x00-\x7f]/, 'only ASCII characters; use entities');
  assert.equal((SOURCE.match(/data-[a-z-]+="[^"]*\{m:/g) ?? []).length, 0, 'no maths shorthand inside an attribute');
  assert.equal((SOURCE.match(/data-[a-z-]+="[^"]*[<>][^"]*"/g) ?? []).length, 0, 'no < or > inside an attribute');
});

test('the owner rules for wording: numerator and denominator, never the top or bottom of a fraction, and no calculus (a later topic)', () => {
  const words = plain(SOURCE.replace(/\{m:[^{}]*\}/g, ' '));
  assert.doesNotMatch(words, /\b(?:top|bottom|upstairs|downstairs)\b/i, 'say numerator and denominator');
  assert.match(words, /\bnumerator\b/);
  assert.match(words, /\bdenominator\b/);
  assert.doesNotMatch(words, /differentiat|derivative|integrat|gradient/i, 'calculus belongs to the next topic');
});

test('the maths shorthand follows the repo rules: no factorial drawn as not-equal, no power that starts with infinity, no integral', () => {
  const shorthand = [...SOURCE.matchAll(/\{m:([^{}]*)\}/g)].map((found) => found[1]);
  assert.ok(shorthand.length > 500, `${shorthand.length} equations`);
  for (const text of shorthand) {
    assert.doesNotMatch(text, /\d!=/, `a factorial drawn as not-equal: ${text}`);
    assert.doesNotMatch(text, /!=/, `not-equal is not used on this page: ${text}`);
    assert.doesNotMatch(text, /[\^_]\(?infinity/, `a power or subscript that starts with infinity: ${text}`);
    assert.doesNotMatch(text, /\bint\(/, `this topic has no integrals (the calculus is a later topic): ${text}`);
  }
});

test('the maths is split so it can wrap at 320px: no single piece of shorthand is a very long line', () => {
  const tooLong = [...SOURCE.matchAll(/\{m:([^{}]*)\}/g)].map((found) => found[1]).filter((text) => text.length > 110);
  assert.deepEqual(tooLong, []);
});

test('the first Key box links the topics the page builds on, and each exists', () => {
  const firstKey = /<div class="key">([\s\S]*?)<\/div>/.exec(SOURCE)[1];
  const links = [...firstKey.matchAll(/href="([^"]+)"/g)].map((found) => found[1]);
  assert.deepEqual(links, ['hyperbolic-functions.html', '../a-level/quadratics.html']);
  assert.ok(readFileSync(join(ROOT, 'src', 'pages', 'courses', 'further-pure', 'hyperbolic-functions.html'), 'utf8').length > 0);
  assert.ok(readFileSync(join(ROOT, 'src', 'pages', 'courses', 'a-level', 'quadratics.html'), 'utf8').length > 0);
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
  for (const word of ['sinh^(-1)', 'cosh^(-1)', 'tanh^(-1)', 'arsinh', 'arcsinh', 'domain', 'range', 'principal value', 'reflection', 'quadratic', 'logarithm', 'odd', 'exact', 'No solution'.toLowerCase()]) assert.ok(words.toLowerCase().includes(word.toLowerCase()), word);
  assert.ok(SOURCE.includes('href="#s-1-inverse-sinh-cosh-and-tanh"') && SOURCE.includes('<h2>1. Inverse sinh, cosh and tanh</h2>'), 'the skip link goes to the first lesson heading');
});

test('the notation switch left no self-equalities, and the other names appear only where they are introduced', () => {
  const again = SOURCE.match(/\{m:([^{}]+)\}\s*(is|=)\s*\{m:\1\}/);
  assert.equal(again, null, `a piece of maths equated to itself: ${again?.[0]}`);
  for (const [, piece] of SOURCE.matchAll(/\{m:([^{}]*)\}/g)) {
    const sides = piece.split(/(?<![<>!])=(?!=)/).map((side) => side.trim());
    assert.equal(new Set(sides).size, sides.length, `the same expression twice in one chain of equalities: ${piece}`);
  }
  const outsideIntroductions = SOURCE.replace(/ data-answers="[^"]*"/g, '').replace(/\{fig:[^{}]*\}/g, '').replace(/<p><b>Names\.<\/b>[\s\S]*?<\/p>/, '').replace(/<div class="solution"><p>[^<]*Some books write[\s\S]*?<\/div>/, '');
  assert.equal(outsideIntroductions.match(/\bar(sinh|cosh|tanh)\b|\barc(sinh|cosh|tanh)\b/), null, 'arsinh, arcosh or artanh outside the Names paragraph, the answer lists and the one deliberate solution');
});

// ---- the pictures with a 540-wide frame, read back from the drawing ----
/** Reads a 540-wide picture back: pixels to graph values for its window, the points of each curve, and the dots. */
function readPicture(svg, { left, right, top, bottom, height, xmin, xmax, ymin, ymax }) {
  const graphX = (pixel) => xmin + ((pixel - left) / (540 - left - right)) * (xmax - xmin);
  const graphY = (pixel) => ymin + ((height - bottom - pixel) / (height - top - bottom)) * (ymax - ymin);
  assert.ok(svg.includes(`viewBox="0 0 540 ${height}"`), 'the size of the picture');
  const curves = [...svg.matchAll(/<path class="(curve[a-z-]*)"([^>]*) d="([^"]+)"/g)].map((found) => ({
    className: found[1], extra: found[2], points: [...found[3].matchAll(/[ML]([\d.-]+) ([\d.-]+)/g)].map((point) => ({ x: graphX(Number(point[1])), y: graphY(Number(point[2])) })),
  }));
  const marks = [...svg.matchAll(/<circle class="(pt|pt-open)" cx="([\d.]+)" cy="([\d.]+)"/g)].map((found) => ({ isOpen: found[1] === 'pt-open', x: graphX(Number(found[2])), y: graphY(Number(found[3])) }));
  return { curves, marks, unitY: (ymax - ymin) / (height - top - bottom), unitX: (xmax - xmin) / (540 - left - right) };
}
/** Every point of a drawn curve is on the function, to within a small part of a pixel (sideways as well, where the curve is steep). */
const isDrawnFrom = ({ points }, fn, { unitX, unitY }) => points.length > 20 && points.every(({ x, y }) => [-0.02, -0.01, 0, 0.01, 0.02].some((shift) => Math.abs(fn(x + shift * unitX) - y) < 0.5 * unitY));
const marksAre = (marks, wanted) => {
  assert.equal(marks.length, wanted.length, 'the number of dots');
  wanted.forEach(([x, y, isOpen = false], index) => assert.ok(Math.abs(marks[index].x - x) < 0.01 && Math.abs(marks[index].y - y) < 0.01 && marks[index].isOpen === isOpen, `dot ${index + 1} is at (${x}, ${y})`));
};
const descriptionOf = (svg) => /<desc[^>]*>([^<]*)<\/desc>/.exec(svg)[1];

test('the figures module lists its pictures in the order of the page', () => {
  assert.deepEqual(Object.keys(FIGURES), [...SOURCE.matchAll(/\{fig:([a-z0-9-]+)\}/g)].map((found) => found[1]));
});

test('the line y = 5/3 meets cosh twice, and the kept half has its mirror image as its inverse', () => {
  const ln3 = Math.log(3);
  assert.ok(close((3 + 1 / 3) / 2, 5 / 3));
  const twice = FIGURES['inverse-hyperbolic-cosh-twice']();
  const first = readPicture(twice, { left: 24, right: 44, top: 48, bottom: 60, height: 500, xmin: -2.2, xmax: 2.2, ymin: 0, ymax: 4.4 });
  assert.deepEqual(first.curves.map(({ className }) => className), ['curve-b', 'curve'], 'the half that is not used is dashed');
  assert.ok(first.curves.every((curve) => isDrawnFrom(curve, cosh, first)));
  assert.ok(first.curves[0].points.every(({ x }) => x < 0.01) && first.curves[1].points.every(({ x }) => x > -0.01));
  marksAre(first.marks, [[-ln3, 5 / 3], [ln3, 5 / 3]]);
  const kept = FIGURES['inverse-hyperbolic-kept-half']();
  const second = readPicture(kept, { left: 36, right: 48, top: 48, bottom: 36, height: 540, xmin: -0.3, xmax: 3, ymin: -0.3, ymax: 3 });
  assert.ok(isDrawnFrom(second.curves[0], cosh, second));
  assert.ok(second.curves[1].points.length > 100 && second.curves[1].points.every(({ x, y }) => Math.abs(cosh(y) - x) < 0.01), 'the solid curve undoes cosh');
  marksAre(second.marks, [[ln3, 5 / 3], [5 / 3, ln3]]);
  assert.ok(Math.abs(second.unitX - second.unitY) < 1e-9, 'one scale on both axes, so the mirror image looks like one');
  // questions ask where the inverse starts: there are no scale numbers, and the words do not say
  for (const svg of [twice, kept]) assert.ok(![...svg.matchAll(/<text[^>]*>([^<]*)<\/text>/g)].some((found) => /^-?[\d.]+$/.test(found[1])), 'no scale number');
  assert.doesNotMatch(descriptionOf(kept), /starts|1, 0|0, 1/);
  const places = ['{fig:inverse-hyperbolic-cosh-twice}', '{fig:inverse-hyperbolic-kept-half}'].map((token) => SOURCE.indexOf(token));
  assert.ok(SOURCE.indexOf('The other solution is {m:-cosh^(-1)(frac(5, 3))=-ln 3}') < places[0] && places[0] < places[1] && places[1] < SOURCE.indexOf('Worked example: domain and range'));
});
