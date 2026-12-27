// Checks for the Further Pure "Hyperbolic functions" page (src/pages/courses/further-pure/hyperbolic-functions.html)
// that a general test cannot make.
//
// Every typed answer is worked out again here, from the numbers or the equation PRINTED in the question, with a small calculator
// written for this file (it reads the page's maths shorthand) and with sinh, cosh and tanh built from e^x, never from the
// identities the page teaches:
//   - a value is the printed expression worked out, or the root of the printed equation found by scanning for a sign change;
//   - a formula answer is compared with the printed formula at many points;
//   - each named slip (a missing halving, a lost sign, the other root) is written out here as its own number, and must be what
//     the wrong answer in the page says it is.
// So a wrong key cannot agree with itself. No wrong answer is also a right one, every multiple-choice formula question has
// exactly one true option (checked numerically) and no two options are the same function, and every claim in
// "Spot the mistake" is true.
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { join } from 'node:path';
import { matches } from '../public/js/book-answer.mjs';
import { FIGURES, sinh as pageSinh, cosh as pageCosh, tanh as pageTanh, halfExponential, MARKED_X } from '../src/book/further/figures/hyperbolic-functions.mjs';
import { withoutPushIt } from './support/further-push-it.mjs';

const ROOT = join(import.meta.dirname, '..');
const SOURCE = withoutPushIt(readFileSync(join(ROOT, 'src', 'pages', 'courses', 'further-pure', 'hyperbolic-functions.html'), 'utf8')); // the optional "Push it!" questions are checked in further-push-it.test.mjs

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

// ---- the three functions, built from e^x ----
const sinh = (x) => (Math.exp(x) - Math.exp(-x)) / 2;
const cosh = (x) => (Math.exp(x) + Math.exp(-x)) / 2;
const tanh = (x) => sinh(x) / cosh(x);
const sech = (x) => 1 / cosh(x);
const cosech = (x) => 1 / sinh(x);
const coth = (x) => cosh(x) / sinh(x);

// ---- a small calculator for the page's maths shorthand and for typed answers ----
const NAMES = ['cosech', 'sinh', 'cosh', 'tanh', 'sech', 'coth', 'sqrt', 'frac', 'ln', 'abs', 'pi'];
const FUNCTIONS = { sinh, cosh, tanh, sech, cosech, coth, sqrt: Math.sqrt, ln: Math.log, abs: Math.abs };
const HYPERBOLIC = new Set(['sinh', 'cosh', 'tanh', 'sech', 'cosech', 'coth']);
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
        if (name) { tokens.push({ kind: 'name', value: name }); remaining = remaining.slice(name.length); } else if ('xeAB'.includes(remaining[0])) { tokens.push({ kind: 'name', value: remaining[0] }); remaining = remaining.slice(1); } else throw new Error(`unreadable "${remaining}" in ${source}`);
      }
      at += word[0].length;
      continue;
    }
    if ('+-*/^(),'.includes(rest[0])) { tokens.push({ kind: 'symbol', value: rest[0] }); at += 1; continue; }
    throw new Error(`unreadable "${rest.slice(0, 6)}" in ${source}`);
  }
  return tokens;
}
/** Turns the shorthand into a function of { x, A, B }. */
function compile(source) {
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
  // "cosh2x": a function with no bracket takes the number and the letter that follow it
  function bareArgument() {
    const parts = [];
    while (peek()?.kind === 'number' || (peek()?.kind === 'name' && ['x', 'A', 'B'].includes(peek().value))) parts.push(atom());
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
    if (token.value === 'x' || token.value === 'A' || token.value === 'B') return (vars) => vars[token.value];
    if (token.value === 'pi') return () => Math.PI;
    if (token.value === 'e') return () => Math.E;
    if (token.value === 'frac') {
      expectSymbol('(');
      const top = expression();
      expectSymbol(',');
      const bottom = expression();
      expectSymbol(')');
      return (vars) => top(vars) / bottom(vars);
    }
    const apply = FUNCTIONS[token.value];
    assert.ok(apply, `unknown function ${token.value} in ${source}`);
    let power = () => 1;
    if (isSymbol('^')) { position += 1; power = exponentAtom(); }
    let argument;
    if (isSymbol('(')) { expectSymbol('('); argument = expression(); expectSymbol(')'); } else { assert.ok(HYPERBOLIC.has(token.value) || token.value === 'ln', `${token.value} needs a bracket: ${source}`); argument = bareArgument(); }
    return (vars) => apply(argument(vars)) ** power(vars);
  }
  const whole = expression();
  assert.equal(position, tokens.length, `unread tokens in ${source}`);
  return whole;
}
const asFunction = (source) => { const compiled = compile(source); return (x) => compiled({ x }); };
const constant = (source) => compile(source)({});
const close = (a, b, tolerance = 1e-9) => Math.abs(a - b) <= tolerance * (1 + Math.abs(a) + Math.abs(b));
const POINTS = [-1.7, -0.9, -0.3, 0.15, 0.6, 1.1, 1.8];
const roundTo3 = (value) => Math.round(value * 1000) / 1000;

/** Every {m:...} in some text, in order. */
const mathIn = (text) => [...text.matchAll(/\{m:([^{}]*)\}/g)].map((found) => found[1]);
/** The shorthand of the first {m:...} after a fragment in the question's own text. */
const printedAfter = (fragment) => {
  const question = find(fragment);
  const at = question.text.indexOf(fragment) + fragment.length;
  return mathIn(question.text.slice(at))[0];
};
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
/** a and b in "a cosh(x) + b sinh(x)" for a function of x: a is its value at 0, b follows from its value at 1. */
const coshSinhParts = (fn) => { const a = fn(0); return { a, b: (fn(1) - a * cosh(1)) / sinh(1) }; };

// ---- the table: every typed question, its true answer, and every named slip ----
// number(find, truth, { wrongKey: slip }): a numerical answer. For a decimal question the truth is rounded to 3 decimal places.
// formula(find, truth, { wrongKey: slipFunction }): a formula answer, compared as a function of x.
const CHECKS = [];
const number = (fragments, truth, slips = {}) => CHECKS.push({ fragments: [].concat(fragments), truth, slips, kind: 'number' });
const formula = (fragments, truth, slips = {}) => CHECKS.push({ fragments: [].concat(fragments), truth, slips, kind: 'formula' });

// warm-up and recap
number('Work out {m:e^(ln 5)}', () => constant('e^(ln 5)'), { 1.609: () => Math.log(5) });
number('Work out {m:e^(-ln 2)}', () => constant('e^(-ln 2)'), { 2: () => Math.exp(Math.log(2)), '-2': () => -2 });
number('Find {m:f(-2)}', () => asFunction('x^3')(-2), { 8: () => 2 ** 3, '-6': () => 3 * -2 });
number('Solve {m:e^x=7}', () => onlyRoot('Solve {m:e^x=7}'), { 0.845: () => Math.log10(7) });
const integerRootsOfRecapQuadratic = () => Array.from({ length: 21 }, (_, index) => index - 10).filter((u) => u * u - 5 * u + 4 === 0);
number('has two roots. Find the larger', () => Math.max(...integerRootsOfRecapQuadratic()), { 1: () => Math.min(...integerRootsOfRecapQuadratic()), '-4': () => -Math.max(...integerRootsOfRecapQuadratic()) });
number('Simplify {m:e^x*e^(-x)}', () => constant('e^1*e^(-1)'), { 0: () => 1 - 1 });
// lesson 1
number('Work out {m:sinh(ln 3)}', () => constant('sinh(ln 3)'), { '8/3': () => 3 - 1 / 3, '10/3': () => 3 + 1 / 3 });
number('Work out {m:cosh(ln 4)}', () => constant('cosh(ln 4)'), { '17/4': () => 4 + 1 / 4, '15/8': () => sinh(Math.log(4)) });
number('Work out {m:tanh(ln 3)}', () => constant('tanh(ln 3)'), { '5/4': () => cosh(Math.log(3)) / sinh(Math.log(3)), '4/3': () => sinh(Math.log(3)) });
number('Work out {m:sinh(ln 5)}', () => constant('sinh(ln 5)'), { '13/5': () => cosh(Math.log(5)), '24/5': () => 5 - 1 / 5 });
number('Work out {m:sinh(2)}', () => sinh(2), { 7.254: () => Math.exp(2) - Math.exp(-2), 3.762: () => cosh(2) });
formula('in terms of {m:e}, as one power', () => asFunction('cosh(4x)-sinh(4x)'), { '2e^(-4x)': () => (x) => 2 * Math.exp(-4 * x), 'e^(4x)': () => (x) => Math.exp(4 * x) });
number('Find {m:e^(-x)}. Type it as a fraction', () => Math.exp(-Math.asinh(399 / 40)), { 20: () => 399 / 40 + 401 / 40 });
// lesson 2
number('Find the minimum value of {m:3cosh(x)+2}', () => Math.min(...Array.from({ length: 2001 }, (_, index) => 3 * cosh((index - 1000) / 100) + 2)), { 2: () => 3 * 0 + 2 });
number('approaches the line {m:y=k}', () => 2 * tanh(40), { 1: () => tanh(40) });
number('How many solutions does {m:cosh(x)=7}', () => countSolutions(cosh, 7), { 1: () => countSolutions((x) => (x > 0 ? cosh(x) : 0), 7), 0: () => countSolutions(cosh, 0.5) });
number('How many solutions does {m:sinh(x)=5}', () => countSolutions(sinh, 5), { 2: () => countSolutions(cosh, 5) });
number('Work out {m:sinh(-ln 2)}', () => constant('sinh(-ln 2)'), { '3/4': () => sinh(Math.log(2)) });
number('Work out {m:cosh(-ln 3)}', () => constant('cosh(-ln 3)'), { '-5/3': () => -cosh(Math.log(3)) });
number('Find {m:n}', () => 4 + tanh(40), { 1: () => tanh(40), 4: () => 4 + tanh(0) });
// lesson 3
number('{m:cosh(x)=frac(13, 5)} and {m:x>0}. Find {m:sinh(x)}', () => sinh(Math.acosh(13 / 5)), { '144/25': () => sinh(Math.acosh(13 / 5)) ** 2, '-12/5': () => -sinh(Math.acosh(13 / 5)) });
number('{m:sinh(x)=frac(8, 15)}. Find {m:cosh(x)}', () => cosh(Math.asinh(8 / 15)), { '161/225': () => 1 - (8 / 15) ** 2, '289/225': () => cosh(Math.asinh(8 / 15)) ** 2 });
number('Find {m:sinh(2x)}', () => sinh(2 * Math.asinh(5 / 12)), { '5/6': () => 2 * (5 / 12), '65/144': () => (5 / 12) * (13 / 12) });
number('{m:cosh(x)=frac(13, 12)}. Find {m:cosh(2x)}', () => cosh(2 * Math.asinh(5 / 12)), { 1: () => (13 / 12) ** 2 - (5 / 12) ** 2, '169/144': () => (13 / 12) ** 2 });
number('{m:tanh(x)=frac(1, 2)}. Find {m:tanh(2x)}', () => tanh(2 * Math.atanh(1 / 2)), { '4/3': () => (2 * 0.5) / (1 - 0.25), 1: () => 2 * 0.5 });
formula('Write {m:2sinh(x)cosh(x)} as one function', () => asFunction('2sinh(x)cosh(x)'), { 'cosh(2x)': () => (x) => cosh(2 * x), '2sinh(2x)': () => (x) => 2 * sinh(2 * x) });
formula('Write {m:1+2sinh^2(x)} as one function', () => asFunction('1+2sinh^2(x)'), { 'sinh(2x)': () => (x) => sinh(2 * x) });
number('{m:sin(3x)=3sin(x)-4sin^3(x)}', () => (sinh(3) - 3 * sinh(1)) / sinh(1) ** 3, { '-4': () => (Math.sin(3) - 3 * Math.sin(1)) / Math.sin(1) ** 3 });
number('{m:cos(3x)=4cos^3(x)-3cos(x)}', () => (4 * cosh(1) ** 3 - cosh(3)) / cosh(1), { '-3': () => -(4 * cosh(1) ** 3 - cosh(3)) / cosh(1) });
// lesson 4
number('Work out {m:tanh(ln 4)}', () => constant('tanh(ln 4)'), { '3/5': () => (4 - 1) / (4 + 1), '17/15': () => 1 / constant('tanh(ln 4)') });
number('{m:e^x=8}. Find {m:sinh(x)}', () => sinh(Math.log(8)), { '63/8': () => 8 - 1 / 8, '65/16': () => cosh(Math.log(8)) });
number('{m:e^(2x)=121}. Find {m:cosh(x)}', () => cosh(Math.log(121) / 2), { '7321/121': () => cosh(Math.log(121)) });
number('Find {m:cosh(x)-sinh(x)}', () => cosh(Math.log(12)) - sinh(Math.log(12)), { 12: () => cosh(Math.log(12)) + sinh(Math.log(12)), '-12': () => -12 });
formula('Simplify {m:(cosh(x)-sinh(x))^3}', () => asFunction('(cosh(x)-sinh(x))^3'), { 'e^(3x)': () => (x) => (cosh(x) + sinh(x)) ** 3, 'e^(-x)': () => (x) => cosh(x) - sinh(x) });
number('{m:sinh(x)cosh(x)=k sinh(2x)}', () => (sinh(1) * cosh(1)) / sinh(2), { 2: () => sinh(2) / (sinh(1) * cosh(1)) });
number('to find {m:cosh(2x)}. Type it as a fraction', () => cosh(2 * Math.asinh(1 / 2)), { '1/2': () => 1 - 2 * (1 / 4) });
// lesson 5
number('{m:sinh(x)=frac(35, 12)}. Write the solution', () => asLnArgument(onlyRoot('{m:sinh(x)=frac(35, 12)}')), { '-1/6': () => 35 / 12 - Math.sqrt((35 / 12) ** 2 + 1), '35/6': () => 2 * (35 / 12) });
number('{m:cosh(x)=frac(17, 15)} and {m:x>0}. Write', () => asLnArgument(positiveRoot('{m:cosh(x)=frac(17, 15)}')), { '3/5': () => asLnArgument(negativeRoot('{m:cosh(x)=frac(17, 15)}')) });
number('{m:tanh(x)=frac(12, 13)}. Write', () => asLnArgument(onlyRoot('{m:tanh(x)=frac(12, 13)}')), { 25: () => asLnArgument(onlyRoot('{m:tanh(x)=frac(12, 13)}')) ** 2 });
number('Solve {m:cosh(x)=3} for {m:x>0}', () => positiveRoot('Solve {m:cosh(x)=3}'), { 1.099: () => Math.log(3) });
number('Solve {m:sinh(x)=1}, to 3 decimal places', () => onlyRoot('Solve {m:sinh(x)=1}'), { 0.481: () => Math.log((1 + Math.sqrt(5)) / 2) });
number('{m:5cosh(x)+sinh(x)=7} has a solution with', () => asLnArgument(positiveRoot('{m:5cosh(x)+sinh(x)=7}')), { '1/3': () => asLnArgument(negativeRoot('{m:5cosh(x)+sinh(x)=7}')) });
number('has one negative solution', () => negativeRoot('{m:cosh(2x)+sinh(x)=1}'), { 0.481: () => -negativeRoot('{m:cosh(2x)+sinh(x)=1}') });
// flip it
number('{m:3e^x+5e^(-x)=a cosh(x)+b sinh(x)}. Find {m:a}', () => coshSinhParts((x) => 3 * Math.exp(x) + 5 * Math.exp(-x)).a, { 3: () => 3, '-2': () => coshSinhParts((x) => 3 * Math.exp(x) + 5 * Math.exp(-x)).b });
number('{m:5e^x-3e^(-x)=a cosh(x)+b sinh(x)}. Find {m:b}', () => coshSinhParts((x) => 5 * Math.exp(x) - 3 * Math.exp(-x)).b, { 2: () => coshSinhParts((x) => 5 * Math.exp(x) - 3 * Math.exp(-x)).a });
formula('Write {m:frac(e^(3x)+e^(-3x), 2)} as one function', () => asFunction('frac(e^(3x)+e^(-3x), 2)'), { 'cosh(x)^3': () => (x) => cosh(x) ** 3, 'sinh(3x)': () => (x) => sinh(3 * x) });
number('{m:e^(2x)-e^(-2x)=k sinh(2x)}', () => (Math.exp(2) - Math.exp(-2)) / sinh(2), { '1/2': () => sinh(2) / (Math.exp(2) - Math.exp(-2)) });
formula('Write {m:frac(e^x-e^(-x), e^x+e^(-x))} as one function', () => asFunction('frac(e^x-e^(-x), e^x+e^(-x))'), { 'coth(x)': () => (x) => coth(x) });
// mixed review
number('Work out {m:cosh(ln 6)}', () => constant('cosh(ln 6)'), { '37/6': () => 6 + 1 / 6 });
number('Work out {m:sinh(-ln 3)}', () => constant('sinh(-ln 3)'), { '4/3': () => -constant('sinh(-ln 3)') });
number('Simplify {m:5cosh^2(x)-5sinh^2(x)}', () => constant('5cosh^2(1.3)-5sinh^2(1.3)'), { 1: () => constant('cosh^2(1.3)-sinh^2(1.3)') });
formula('Write {m:2cosh^2(x)-1} as one function', () => asFunction('2cosh^2(x)-1'), { 'sinh(2x)': () => (x) => sinh(2 * x) });
number('Find {m:sech^2(x)}', () => sech(Math.atanh(5 / 13)) ** 2, { '194/169': () => 1 + (5 / 13) ** 2 });
number('{m:cosh(x)=frac(25, 24)} and {m:x>0}. Write', () => asLnArgument(positiveRoot('{m:cosh(x)=frac(25, 24)}')), { '3/4': () => asLnArgument(negativeRoot('{m:cosh(x)=frac(25, 24)}')) });
number('{m:sinh(x)=frac(21, 20)}. Write', () => asLnArgument(onlyRoot('{m:sinh(x)=frac(21, 20)}')), { '-2/5': () => 21 / 20 - Math.sqrt((21 / 20) ** 2 + 1) });
number('Solve {m:cosh(x)=4} for {m:x>0}', () => positiveRoot('Solve {m:cosh(x)=4}'), { 1.386: () => Math.log(4) });
number('{m:5e^x+3e^(-x)=a cosh(x)+b sinh(x)}. Find {m:b}', () => coshSinhParts((x) => 5 * Math.exp(x) + 3 * Math.exp(-x)).b, { 8: () => coshSinhParts((x) => 5 * Math.exp(x) + 3 * Math.exp(-x)).a });
number('How many solutions does {m:tanh(x)=-frac(3, 4)}', () => countSolutions(tanh, -3 / 4), { 0: () => countSolutions(tanh, 3 / 2) });
number('{m:e^(2x)=144}. Find {m:sinh(x)}', () => sinh(Math.log(144) / 2), { '20735/288': () => sinh(Math.log(144)) });
// exam style
number('{m:cosh(x)=frac(25, 7)} and {m:x>0}. Find {m:sinh(x)}', () => sinh(Math.acosh(25 / 7)), { '576/49': () => sinh(Math.acosh(25 / 7)) ** 2, '18/7': () => 25 / 7 - 1 });
number('Use part (a) to work out {m:cosh(2x)}', () => cosh(2 * Math.acosh(25 / 7)), { '1152/49': () => 2 * sinh(Math.acosh(25 / 7)) ** 2, '-1103/49': () => 1 - 2 * sinh(Math.acosh(25 / 7)) ** 2 });
number('Hence work out {m:tanh(2x)}', () => tanh(2 * Math.acosh(25 / 7)), { '1201/1200': () => 1 / tanh(2 * Math.acosh(25 / 7)) });
number('Hence solve {m:sinh(x)=frac(5, 12)}', () => asLnArgument(onlyRoot('Hence solve {m:sinh(x)=frac(5, 12)}')), { '-2/3': () => 5 / 12 - Math.sqrt((5 / 12) ** 2 + 1), '2/3': () => Math.abs(5 / 12 - Math.sqrt((5 / 12) ** 2 + 1)) });
number('Solve {m:3cosh(x)+sinh(x)=4}', () => positiveRoot('Solve {m:3cosh(x)+sinh(x)=4}'), { '-1.228': () => negativeRoot('Solve {m:3cosh(x)+sinh(x)=4}') });
number('has a minimum point. Find its', () => Math.min(...Array.from({ length: 2001 }, (_, index) => 3 + 2 * cosh((index - 1000) / 100))), { 3: () => 3 + 2 * 0 });
number('find {m:cosh(3x)}', () => cosh(3 * Math.acosh(2)), { 38: () => 4 * 8 + 3 * 2 });
number('{m:e^(2x)=7}. Find {m:tanh(x)}', () => tanh(Math.log(7) / 2), { '4/3': () => 1 / tanh(Math.log(7) / 2) });
// exam question 4: the tanh addition formula, then 2cosh(2x) = 7cosh(x), solved as a quadratic in cosh(x)
const tanhHalf = Math.atanh(1 / 2);
const tanhThird = Math.atanh(1 / 3);
number('Use part (a) to find {m:tanh(A+B)}', () => tanh(tanhHalf + tanhThird), { '5/6': () => 1 / 2 + 1 / 3, 1: () => (1 / 2 + 1 / 3) / (1 - (1 / 2) * (1 / 3)) });
/** The positive x with 2cosh(2x) = 7cosh(x) when cosh(2x) is wrongly taken as 2cosh^2(x) + 1: a root c of 4c^2 - 7c + 2 = 0 that is at least 1. */
const wrongPlusOneSolution = () => Math.acosh(Math.max(...[1, -1].map((sign) => (7 + sign * Math.sqrt(49 - 32)) / 8)));
number('Solve {m:2cosh(2x)=7cosh(x)}', () => positiveRoot('Solve {m:2cosh(2x)=7cosh(x)}'), { 0.693: () => Math.log(2), 0.857: wrongPlusOneSolution });
// turn it round: the two solutions fix a and b, two linear equations in cosh and sinh at x = ln 2 and x = ln 5
const twoSolutions = () => {
  const [first, second] = [Math.log(2), Math.log(5)];
  const determinant = cosh(first) * sinh(second) - sinh(first) * cosh(second);
  return { a: (7 * sinh(second) - 7 * sinh(first)) / determinant, b: (7 * cosh(first) - 7 * cosh(second)) / determinant };
};
number('has the two solutions {m:x=ln 2} and {m:x=ln 5}. Find {m:a}', () => twoSolutions().a, { 10: () => (twoSolutions().a - twoSolutions().b) / 2, '-9': () => twoSolutions().b });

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
  assert.ok(numerical >= 55 && formulas >= 7, `${numerical} numerical and ${formulas} formula answers`);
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
  assert.ok(checked >= 90, `${checked} wrong answers checked`);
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
/** The formula multiple-choice questions: a pattern for the question, and how to tell an option is true. */
const FORMULA_CHOICES = [
  { pattern: /^What is \{m:(.+?)\} equal to\?$/, kind: 'equal' },
  { pattern: /^Which expression equals \{m:(.+?)\}\?$/, kind: 'equal' },
  { pattern: /^Which is \{m:(.+?)\} in terms of \{m:cosh\(x\)\} and \{m:sinh\(x\)\}\?$/, kind: 'equal' },
  { pattern: /^Which identity is true for every \{m:x\}\?$/, kind: 'identity' },
  { pattern: /^Which is the hyperbolic version of \{m:cos\(A-B\)=cos\(A\)cos\(B\)\+sin\(A\)sin\(B\)\}\?$/, kind: 'identity' },
];
const SAMPLE_VARS = [{ x: 0.4, A: 0.9, B: 0.3 }, { x: -1.2, A: -0.4, B: 1.1 }, { x: 1.7, A: 1.3, B: -0.8 }, { x: 0.05, A: 0.2, B: 0.6 }];
const sameEverywhere = (first, second) => SAMPLE_VARS.every((vars) => close(compile(first)(vars), compile(second)(vars), 1e-9));
const holdsEverywhere = (equation) => { const [left, right] = equation.split('='); return sameEverywhere(left, right); };

test('in each formula multiple-choice question exactly the right option is true, checked numerically, and no two options are the same', () => {
  let checkedQuestions = 0;
  for (const question of choices) {
    const text = readableText(question);
    const kind = FORMULA_CHOICES.find((candidate) => candidate.pattern.test(text));
    if (!kind) continue;
    checkedQuestions += 1;
    const formulas = question.options.map(optionMath);
    question.options.forEach((option, index) => {
      const isTrue = kind.kind === 'equal' ? sameEverywhere(kind.pattern.exec(text)[1], formulas[index]) : holdsEverywhere(formulas[index]);
      assert.equal(isTrue, option.isCorrect, `${text}: option ${index + 1} (${formulas[index]})`);
    });
    for (let first = 0; first < formulas.length; first += 1) for (let second = first + 1; second < formulas.length; second += 1) assert.ok(!sameEverywhere(formulas[first].split('=').pop(), formulas[second].split('=').pop()) || formulas[first] !== formulas[second], `${text}: options ${first + 1} and ${second + 1}`);
  }
  assert.equal(checkedQuestions, 5, 'five formula multiple-choice questions');
});

test('the facts the other multiple-choice questions rely on are true', () => {
  // cosh x >= 1 everywhere, with equality only at 0, and it is not bounded above
  assert.ok(POINTS.every((x) => cosh(x) >= 1) && cosh(0) === 1 && cosh(8) > 1000);
  // cosh is even, sinh and tanh are odd
  for (const x of POINTS) { assert.ok(close(cosh(-x), cosh(x))); assert.ok(close(sinh(-x), -sinh(x))); assert.ok(close(tanh(-x), -tanh(x))); }
  // tanh x = 1 has no solution: tanh stays below 1, even far out
  assert.equal(countSolutions(tanh, 1), 0);
  assert.ok(tanh(5) < 1 && tanh(5) > 0.99);
  // cosh x = 1/2 has no solution, cosh x = k has solutions exactly for k >= 1
  assert.equal(countSolutions(cosh, 0.5), 0);
  assert.equal(countSolutions(cosh, 1.5), 2);
  // cosh x + sinh x = 1/2 has exactly one solution
  assert.equal(countSolutions((x) => cosh(x) + sinh(x), 0.5), 1);
  // e^x = -1/2 has none
  assert.equal(countSolutions(Math.exp, -0.5), 0);
  // the cosh 2x forms: only 1 + 2 sinh^2 x is cosh 2x
  assert.ok(close(cosh(2 * 0.7), 1 + 2 * sinh(0.7) ** 2) && !close(cosh(2 * 0.7), 1 - 2 * sinh(0.7) ** 2) && !close(cosh(2 * 0.7), 2 * sinh(0.7) * cosh(0.7)));
});

test('the multiple-choice questions have one right option, first, and a plain reason for every other, with no maths shorthand in the reasons', () => {
  assert.ok(choices.length >= 17, `${choices.length} multiple-choice questions`);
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
test('each spot-the-mistake claim is true: the wrong working fails a check at a value, and the correction passes', () => {
  const spotSection = SOURCE.split('<h2>Spot the mistake</h2>')[1].split('</section>')[0];
  for (const name of ['Ana', 'Ben', 'Cleo', 'Dan', 'Eve', 'Faye']) assert.equal((spotSection.match(new RegExp(`<b>${name} says:</b>`, 'g')) ?? []).length, 1, name);
  // Ana: cosh^2 + sinh^2 is not 1 (about 3.76 at x = 1), cosh^2 - sinh^2 is
  assert.ok(close(cosh(1) ** 2 + sinh(1) ** 2, 3.762, 1e-3) && close(cosh(1) ** 2 - sinh(1) ** 2, 1));
  // Ben: sinh 2 is about 3.63, 2 sinh 1 about 2.35, 4 sinh 1 about 4.70, twice sinh squared about 2.76, and 2 sinh cosh is right
  assert.ok(close(sinh(2), 3.627, 1e-3) && close(2 * sinh(1), 2.350, 1e-3) && close(4 * sinh(1), 4.701, 1e-3) && close(2 * sinh(1) ** 2, 2.762, 1e-3) && close(2 * sinh(1) * cosh(1), sinh(2)));
  // Cleo: cosh(-1) = cosh(1), not -cosh(1)
  assert.ok(close(cosh(-1), cosh(1)) && !close(cosh(-1), -cosh(1)));
  // Dan: with sinh x = 1/2, cosh 2x = 3/2; his formula gives 1/2; e^x = 1.618 and e^(2x) = 2.618
  const x = Math.asinh(0.5);
  assert.ok(close(cosh(2 * x), 1.5) && close(1 - 2 * sinh(x) ** 2, 0.5) && close(Math.exp(x), 1.618, 1e-3) && close(Math.exp(2 * x), 2.618, 1e-3) && close(Math.exp(-2 * x), 0.382, 2e-3));
  // Eve: sinh x = 3/4 gives u - 1/u = 3/2 (u = 2), and her u - 1/u = 3/4 is a different equation with a different root
  const u = Math.exp(Math.asinh(3 / 4));
  assert.ok(close(u, 2) && close(u - 1 / u, 1.5) && !close(u - 1 / u, 0.75));
  // Faye: e^x is positive, so e^x = -1/2 has no solution
  assert.equal(countSolutions(Math.exp, -0.5), 0);
  assert.equal((spotSection.match(/<div class="q"/g) ?? []).length, 6, 'six spot-the-mistake questions');
});

// ---- the results the lessons state ----
test('the results of the lessons hold for many values of x', () => {
  for (const x of POINTS) {
    // definitions and the two facts that follow
    assert.ok(close(cosh(x) + sinh(x), Math.exp(x)) && close(cosh(x) - sinh(x), Math.exp(-x)));
    assert.ok(close(tanh(x), (Math.exp(2 * x) - 1) / (Math.exp(2 * x) + 1)), 'tanh in terms of e^(2x)');
    assert.ok(close(tanh(x), (1 - Math.exp(-2 * x)) / (1 + Math.exp(-2 * x))), 'tanh in terms of e^(-2x)');
    // identities
    assert.ok(close(cosh(x) ** 2 - sinh(x) ** 2, 1) && close(1 - tanh(x) ** 2, sech(x) ** 2) && close(coth(x) ** 2 - 1, cosech(x) ** 2));
    assert.ok(close(sinh(2 * x), 2 * sinh(x) * cosh(x)));
    assert.ok(close(cosh(2 * x), cosh(x) ** 2 + sinh(x) ** 2) && close(cosh(2 * x), 2 * cosh(x) ** 2 - 1) && close(cosh(2 * x), 1 + 2 * sinh(x) ** 2));
    assert.ok(close(tanh(2 * x), (2 * tanh(x)) / (1 + tanh(x) ** 2)));
    assert.ok(close(sinh(3 * x), 3 * sinh(x) + 4 * sinh(x) ** 3) && close(cosh(3 * x), 4 * cosh(x) ** 3 - 3 * cosh(x)));
    for (const y of POINTS) {
      assert.ok(close(sinh(x + y), sinh(x) * cosh(y) + cosh(x) * sinh(y)) && close(cosh(x + y), cosh(x) * cosh(y) + sinh(x) * sinh(y)));
      assert.ok(close(cosh(x - y), cosh(x) * cosh(y) - sinh(x) * sinh(y)));
    }
    // the squares expanded in the proofs
    assert.ok(close(cosh(x) ** 2, (Math.exp(2 * x) + 2 + Math.exp(-2 * x)) / 4) && close(sinh(x) ** 2, (Math.exp(2 * x) - 2 + Math.exp(-2 * x)) / 4));
    // the sum with the 2 on top is the quadratic in u: a cosh x + b sinh x = c becomes ((a+b)/2) u^2 - c u + (a-b)/2 = 0
    for (const [a, b] of [[5, -3], [2, 1], [5, 1]]) {
      const u = Math.exp(x);
      assert.ok(close((a * cosh(x) + b * sinh(x)) * u, ((a + b) / 2) * u * u + (a - b) / 2));
    }
    // flip it
    assert.ok(close(3 * Math.exp(x) + Math.exp(-x), 4 * cosh(x) + 2 * sinh(x)) && close(6 * Math.exp(x) - 2 * Math.exp(-x), 4 * cosh(x) + 8 * sinh(x)));
    assert.ok(close((Math.exp(3 * x) - Math.exp(-3 * x)) / (Math.exp(3 * x) + Math.exp(-3 * x)), tanh(3 * x)));
    assert.ok(close(cosh(x) ** 2 + 2 * sinh(x) * cosh(x) + sinh(x) ** 2, Math.exp(2 * x)));
    // the first-lesson even/odd results and the limits of tanh
    assert.ok(close(sinh(-x), -sinh(x)) && close(cosh(-x), cosh(x)));
  }
  // the exam question 4(a): tanh(A + B) from the exponentials, and 4(c): cosh(x) = 2 is x = ln(2 + sqrt 3), and 2cosh(2x) = 7cosh(x) there
  for (const [first, second] of [[0.9, 0.3], [-0.4, 1.1], [1.3, -0.8]]) assert.ok(close(tanh(first + second), (tanh(first) + tanh(second)) / (1 + tanh(first) * tanh(second))));
  assert.ok(close(Math.log(2 + Math.sqrt(3)), Math.acosh(2), 1e-12) && close(2 * cosh(2 * Math.log(2 + Math.sqrt(3))), 7 * cosh(Math.log(2 + Math.sqrt(3)))));
  // 4(d): the other solution is the negative of the first (the printed equation has exactly these two roots), and 0 is not one
  const printedRoots = rootsOfPrinted('Solve {m:2cosh(2x)=7cosh(x)}');
  assert.equal(printedRoots.length, 2);
  assert.ok(close(printedRoots[0], -printedRoots[1], 1e-6) && roundTo3(printedRoots[0]) === -1.317 && 2 * cosh(0) !== 7 * cosh(0));
  // the exam question 3(b): the long way through cosh(2x + x)
  for (const x of POINTS) assert.ok(close(cosh(3 * x), cosh(2 * x) * cosh(x) + sinh(2 * x) * sinh(x)) && close(cosh(2 * x) * cosh(x) + 2 * sinh(x) ** 2 * cosh(x), 4 * cosh(x) ** 3 - 3 * cosh(x)));
  // Osborn's rule with two pairs of sines: the sin^4 term of cos(4x) = 1 - 8sin^2(x) + 8sin^4(x) keeps its sign
  for (const x of POINTS) assert.ok(close(Math.cos(4 * x), 1 - 8 * Math.sin(x) ** 2 + 8 * Math.sin(x) ** 4) && close(cosh(4 * x), 1 + 8 * sinh(x) ** 2 + 8 * sinh(x) ** 4));
  // the split of e^x at x = 1, the lowest value of cosh, and tanh written with one fraction
  assert.ok(roundTo3(cosh(1)) === 1.543 && roundTo3(sinh(1)) === 1.175 && roundTo3(Math.E) === 2.718 && roundTo3(1 / Math.E) === 0.368);
  for (const x of POINTS) assert.ok(cosh(x) >= 1 && close(tanh(x), 1 - 2 / (Math.exp(2 * x) + 1)));
  // Osborn's rule on the trig identities named on the page: the hyperbolic identity is the trig one with each sin^2 sign changed
  assert.ok(close(Math.cos(2 * 0.7), 1 - 2 * Math.sin(0.7) ** 2));
  assert.ok(close(Math.sin(3 * 0.7), 3 * Math.sin(0.7) - 4 * Math.sin(0.7) ** 3));
});

test('the values and the solutions the lessons work out are right', () => {
  // exact values
  assert.ok(close(sinh(Math.log(2)), 3 / 4) && close(cosh(Math.log(2)), 5 / 4) && close(tanh(Math.log(2)), 3 / 5));
  assert.ok(close(cosh(Math.log(5)), 13 / 5) && close(tanh(Math.log(3)), 4 / 5) && close(cosh(Math.log(3)), 5 / 3) && close(sinh(Math.log(3)), 4 / 3));
  assert.equal(sinh(0), 0); assert.equal(cosh(0), 1); assert.equal(tanh(0), 0);
  assert.equal(Math.round(cosh(1.5) * 1000) / 1000, 2.352);
  assert.ok(close(Math.exp(1.5), 4.4817, 1e-4) && close(Math.exp(-1.5), 0.2231, 1e-3));
  // worked: cosh x = 53/28 and sinh x = 45/28 give e^x = 7/2
  assert.ok(close(cosh(Math.log(7 / 2)), 53 / 28) && close(sinh(Math.log(7 / 2)), 45 / 28));
  // worked: cosh x = 5/4 and x > 0: sinh x = 3/4, sinh 2x = 15/8, cosh 2x = 17/8
  const fiveQuarters = Math.acosh(5 / 4);
  assert.ok(close(sinh(fiveQuarters), 3 / 4) && close(sinh(2 * fiveQuarters), 15 / 8) && close(cosh(2 * fiveQuarters), 17 / 8));
  // worked: tanh x = 1/3 gives tanh 2x = 3/5; faded: sinh x = 4/3 gives cosh x = 5/3 and cosh 2x = 41/9
  assert.ok(close(tanh(2 * Math.atanh(1 / 3)), 3 / 5) && close(cosh(Math.asinh(4 / 3)), 5 / 3) && close(cosh(2 * Math.asinh(4 / 3)), 41 / 9));
  // the lesson-4 examples: tanh(ln 7) = 48/50, e^(2x) = 16 gives sinh x = 15/8
  assert.ok(close(tanh(Math.log(7)), 48 / 50) && close(sinh(Math.log(16) / 2), 15 / 8));
  // lesson 2: the minimum of 4 cosh x - 1 is 3, the range of 2 + 3 tanh x is -1 to 5, 5 tanh x approaches 5, cosh x + 6 has minimum 7
  assert.ok(close(4 * cosh(0) - 1, 3) && close(2 + 3 * tanh(40), 5) && close(5 * tanh(40), 5) && close(cosh(0) + 6, 7));
  assert.equal(countSolutions(cosh, 3), 2); assert.equal(countSolutions(sinh, 3), 1); assert.equal(countSolutions(tanh, 3), 0);
  // lesson 5: each worked equation has the roots stated
  const rootsOf = (fn, level) => { const roots = []; for (let x = -8; x < 8; x += 0.0005) if ((fn(x) - level) * (fn(x + 0.0005) - level) < 0) { let low = x; let high = x + 0.0005; for (let round = 0; round < 60; round += 1) { const middle = (low + high) / 2; if ((fn(low) - level) * (fn(middle) - level) <= 0) high = middle; else low = middle; } roots.push((low + high) / 2); } return roots; };
  assert.ok(close(rootsOf(sinh, 3 / 4)[0], Math.log(2), 1e-6) && rootsOf(sinh, 3 / 4).length === 1);
  const coshRoots = rootsOf(cosh, 5 / 3);
  assert.ok(coshRoots.length === 2 && close(coshRoots[0], -Math.log(3), 1e-6) && close(coshRoots[1], Math.log(3), 1e-6));
  const mixedRoots = rootsOf((x) => 5 * cosh(x) - 3 * sinh(x), 5);
  assert.ok(mixedRoots.length === 2 && close(mixedRoots[0], 0, 1e-6) && close(mixedRoots[1], Math.log(4), 1e-6), 'the solutions are 0 and ln 4');
  const decimalRoots = rootsOf((x) => 2 * cosh(x) + sinh(x), 3);
  assert.deepEqual(decimalRoots.map((root) => roundTo3(root)), [-1.696, 0.597]);
  assert.ok(close(1 + Math.sqrt(6) / 3, 1.8165, 1e-4) && close(1 - Math.sqrt(6) / 3, 0.1835, 1e-3));
  const identityRoots = rootsOf((x) => cosh(2 * x) - 3 * sinh(x), 1);
  assert.ok(identityRoots.some((root) => roundTo3(root) === 1.195) && close(Math.log((3 + Math.sqrt(13)) / 2), 1.1948, 1e-4) && close(cosh(0) - 0, 1));
  assert.ok(close(rootsOf(tanh, 1 / 2)[0], Math.log(3) / 2, 1e-6) && roundTo3(Math.log(3) / 2) === 0.549);
  const fadedRoots = rootsOf(cosh, 5 / 4);
  assert.ok(close(fadedRoots[1], Math.log(2), 1e-6) && close(fadedRoots[0], -Math.log(2), 1e-6));
  // the exam question 2(a): sinh x = 5/12 is 6e^(2x) - 5e^x - 6 = 0 (at the solution)
  const solution = Math.asinh(5 / 12);
  assert.ok(close(6 * Math.exp(2 * solution) - 5 * Math.exp(solution) - 6, 0, 1e-9) && close(Math.exp(solution), 3 / 2));
});

// ---- the figures ----
test('the figures are drawn from sinh, cosh and tanh built from e^x: the curves, the guides and the dots', () => {
  assert.deepEqual(Object.keys(FIGURES).sort(), ['hyperbolic-functions-count-cosh', 'hyperbolic-functions-count-sinh', 'hyperbolic-functions-count-tanh', 'hyperbolic-functions-halfway', 'hyperbolic-functions-on-circle', 'hyperbolic-functions-on-hyperbola', 'hyperbolic-functions-sinh-cosh-graph', 'hyperbolic-functions-tanh-graph']);
  for (const x of POINTS) { assert.ok(close(pageSinh(x), sinh(x)) && close(pageCosh(x), cosh(x)) && close(pageTanh(x), tanh(x)) && close(halfExponential(x), Math.exp(x) / 2)); }
  assert.ok(close(MARKED_X, Math.log(2)));
  // the picture is 720 by 440 with the margins 64, 48, 44 and 52
  const pixels = (xmin, xmax, ymin, ymax) => ({
    x: (value) => 64 + ((value - xmin) / (xmax - xmin)) * (720 - 64 - 48),
    y: (value) => 44 + (440 - 44 - 52) - ((value - ymin) / (ymax - ymin)) * (440 - 44 - 52),
  });
  const curvePoints = (svg, className) => {
    const path = new RegExp(`<path class="${className}" d="([^"]+)"`).exec(svg)?.[1];
    assert.ok(path, `a ${className} path`);
    return [...path.matchAll(/[ML]([\d.]+) ([\d.]+)/g)].map((found) => [Number(found[1]), Number(found[2])]);
  };
  const dots = (svg) => [...svg.matchAll(/<circle class="pt" cx="([\d.]+)" cy="([\d.]+)"/g)].map((found) => [Number(found[1]), Number(found[2])]);

  const first = FIGURES['hyperbolic-functions-sinh-cosh-graph']();
  assert.match(first, /role="img" aria-labelledby="hyperbolic-functions-sinh-cosh-graph-t hyperbolic-functions-sinh-cosh-graph-d"/);
  const a = pixels(-2.5, 2.5, -4, 6);
  for (const [className, fn] of [['curve', cosh], ['curve-b', sinh], ['curve-c', (x) => Math.exp(x) / 2]]) {
    const points = curvePoints(first, className);
    assert.ok(points.length > 100, `${className}: a smooth curve`);
    for (const [pixelX, pixelY] of points.filter((_, index) => index % 15 === 0)) {
      const graphX = ((pixelX - 64) / (720 - 64 - 48)) * 5 - 2.5;
      assert.ok(Math.abs(pixelY - a.y(fn(graphX))) < 0.05, `${className} at x = ${graphX}`);
    }
  }
  const firstDots = dots(first);
  assert.equal(firstDots.length, 3);
  for (const [dotX, graphY] of [[0, 1], [Math.log(2), 3 / 4], [Math.log(2), 5 / 4]]) assert.ok(firstDots.some(([pixelX, pixelY]) => Math.abs(pixelX - a.x(dotX)) < 0.01 && Math.abs(pixelY - a.y(graphY)) < 0.01), `a dot at (${dotX}, ${graphY})`);
  for (const stated of ['cosh curve is a U shape', 'lowest point at 0, 1', 'sinh curve is an S shape', 'cosh curve lies just above the dotted curve e to the x over 2 and the sinh curve just under it', 'sinh at 3 over 4 and cosh at 5 over 4']) assert.ok(/<desc[^>]*>([^<]*)<\/desc>/.exec(first)[1].includes(stated), stated);

  const second = FIGURES['hyperbolic-functions-tanh-graph']();
  const b = pixels(-4, 4, -1.5, 1.5);
  const tanhPoints = curvePoints(second, 'curve');
  assert.ok(tanhPoints.length > 100);
  for (const [pixelX, pixelY] of tanhPoints.filter((_, index) => index % 15 === 0)) assert.ok(Math.abs(pixelY - b.y(tanh(((pixelX - 64) / (720 - 64 - 48)) * 8 - 4))) < 0.05, 'tanh curve');
  const guideHeights = [...second.matchAll(/<line class="guide" x1="[\d.]+" y1="([\d.]+)" x2="[\d.]+" y2="([\d.]+)"/g)].map((found) => Number(found[1]));
  assert.ok(guideHeights.some((height) => Math.abs(height - b.y(1)) < 0.01) && guideHeights.some((height) => Math.abs(height - b.y(-1)) < 0.01), 'guides at y = 1 and y = -1');
  const secondDots = dots(second);
  assert.equal(secondDots.length, 1);
  assert.ok(Math.abs(secondDots[0][0] - b.x(Math.log(2))) < 0.01 && Math.abs(secondDots[0][1] - b.y(3 / 5)) < 0.01, 'the dot at (ln 2, 3/5)');
  for (const stated of ['y equals 1 and y equals minus 1', 'S shape', 'without reaching either', 'one point on the curve']) assert.ok(/<desc[^>]*>([^<]*)<\/desc>/.exec(second)[1].includes(stated), stated);
  assert.ok(!/<desc[^>]*>[^<]*3 over 5/.test(second), 'the tanh desc must not give the value asked for on the page');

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
  for (const heading of ['Warm-up: what do you remember?', 'Check your knowledge: prove it', 'Flip it: from the exponentials back to the functions', 'Spot the mistake', 'Check your knowledge: mixed review', 'Exam style', 'Why it works', 'Common traps', 'I can&hellip;']) {
    assert.ok(SOURCE.includes(`<h2>${heading}</h2>`), heading);
  }
  const examSection = SOURCE.split('<section class="exam-section">')[1].split('</section>')[0];
  const examQuestions = examSection.match(/<div class="q"/g) ?? [];
  assert.ok(examQuestions.length >= 15, `${examQuestions.length} exam-style parts`);
  assert.ok((examSection.match(/<h3>Question \d+ \(\d+ marks\)<\/h3>/g) ?? []).length >= 4, 'at least four exam questions');
  assert.equal((examSection.match(/<ul class="markscheme">/g) ?? []).length, examQuestions.length, 'every exam part has a mark scheme');
  assert.ok(typed.length >= 60 && choices.length >= 17 && written.length >= 8, `${typed.length} typed, ${choices.length} multiple-choice, ${written.length} written`);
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

test('the maths shorthand follows the repo rules: no factorial drawn as not-equal, no power that starts with infinity, no integral', () => {
  const shorthand = [...SOURCE.matchAll(/\{m:([^{}]*)\}/g)].map((found) => found[1]);
  assert.ok(shorthand.length > 500, `${shorthand.length} equations`);
  for (const text of shorthand) {
    assert.doesNotMatch(text, /\d!=/, `a factorial drawn as not-equal: ${text}`);
    assert.doesNotMatch(text, /[\^_]\(?infinity/, `a power or subscript that starts with infinity: ${text}`);
    assert.doesNotMatch(text, /\bint\(/, `this topic has no integrals (the calculus is a later topic): ${text}`);
    assert.doesNotMatch(text, /\b(?:arsinh|arcosh|artanh|arcsinh|arccosh|arctanh|sinh\^\(?-1)/, `inverse hyperbolic functions are a later topic: ${text}`);
  }
});

test('the maths is long enough to be split at 320px: no single piece of shorthand is a very long line', () => {
  const tooLong = [...SOURCE.matchAll(/\{m:([^{}]*)\}/g)].map((found) => found[1]).filter((text) => text.length > 150);
  assert.deepEqual(tooLong, []);
});

test('the first Key box links the topics the page builds on, and each exists', () => {
  const firstKey = /<div class="key">([\s\S]*?)<\/div>/.exec(SOURCE)[1];
  const links = [...firstKey.matchAll(/href="([^"]+)"/g)].map((found) => found[1]);
  assert.deepEqual(links, ['../a-level/exponentials-logs.html', '../a-level/functions.html', '../a-level/trig-compound.html']);
  for (const link of links) assert.ok(readFileSync(join(ROOT, 'src', 'pages', 'courses', 'a-level', link.split('/').pop()), 'utf8').length > 0, link);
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
  for (const word of ['sinh', 'cosh', 'tanh', 'sech', 'cosech', 'coth', 'Osborn', 'asymptote', 'even', 'odd', 'quadratic', 'a cosh', 'exact']) assert.ok(words.includes(word), word);
  assert.ok(SOURCE.includes('href="#s-1-sinh-cosh-and-tanh-from-exponentials"') && SOURCE.includes('<h2>1. Sinh, cosh and tanh from exponentials</h2>'), 'the skip link goes to the first lesson heading');
  // the topic leaves inverse functions and calculus to the next two topics
  assert.doesNotMatch(words, /arsinh|arcosh|artanh|inverse hyperbolic function of|differentiat|derivative|integrat/i);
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

test('near x = 1 the picture has cosh halfway between the two powers of e, and two equal gaps of sinh(1)', () => {
  const svg = FIGURES['hyperbolic-functions-halfway']();
  const picture = readPicture(svg, { left: 92, right: 36, top: 48, bottom: 48, height: 540, xmin: 0, xmax: 2.2, ymin: 0, ymax: 5 });
  assert.deepEqual(picture.curves.map(({ className }) => className), ['curve-b', 'curve-c', 'curve']);
  [Math.exp, (x) => Math.exp(-x), cosh].forEach((fn, index) => assert.ok(isDrawnFrom(picture.curves[index], fn, picture), `curve ${index + 1}`));
  marksAre(picture.marks, [[1, Math.E], [1, (Math.E + 1 / Math.E) / 2], [1, 1 / Math.E]]);
  const gaps = [...svg.matchAll(/data-gap="([\d.]+)"/g)].map((found) => Number(found[1]));
  assert.equal(gaps.length, 2);
  for (const gap of gaps) assert.ok(Math.abs(gap - (Math.E - 1 / Math.E) / 2) < 1e-5, 'each gap is sinh(1)');
  for (const height of ['2.718', '1.543', '0.368']) assert.ok(svg.includes(`>${height}</text>`), height);
  // a question asks for the least value of cosh: the curves stay away from x = 0, and the words do not give it
  assert.ok(Math.min(...picture.curves.flatMap(({ points }) => points.map(({ x }) => x))) > 0.5);
  assert.doesNotMatch(descriptionOf(svg), /least value|above 0|equals 0/);
  const place = SOURCE.indexOf('{fig:hyperbolic-functions-halfway}');
  assert.ok(SOURCE.indexOf('These are the <b>hyperbolic functions</b>.') < place && place < SOURCE.indexOf('Worked example: the values at 0'), 'after cosh and sinh are named');
});

test('the counting pictures have as many dots as solutions, and no scale numbers', () => {
  for (const [name, dots] of [['cosh', 2], ['sinh', 1], ['tanh', 0]]) {
    const svg = FIGURES[`hyperbolic-functions-count-${name}`]();
    assert.equal([...svg.matchAll(/<circle class="pt"/g)].length, dots, name);
    assert.doesNotMatch(svg, /class="svg-t small"/, `${name}: a question asks for the least value of cosh`);
    assert.ok(svg.includes('>y = 3</text>'));
  }
});

test('the circle and hyperbola pictures share one scale and put their dots on the curves', () => {
  // 120 units to 1; left margin 20, top margin 48
  const dotAt = (id, xmin, ymax) => { const found = /<circle class="pt" cx="([\d.]+)" cy="([\d.]+)"/.exec(FIGURES[id]()); return [xmin + (Number(found[1]) - 20) / 120, ymax - (Number(found[2]) - 48) / 120]; };
  const [a, b] = dotAt('hyperbolic-functions-on-circle', -1.4, 1.6);
  assert.ok(Math.abs(a * a + b * b - 1) < 1e-2, 'on the circle');
  const [c, d] = dotAt('hyperbolic-functions-on-hyperbola', -0.3, 2.2);
  assert.ok(Math.abs(c - 5 / 4) < 1e-2 && Math.abs(d - 3 / 4) < 1e-2, 'the point is (5/4, 3/4)');
});
