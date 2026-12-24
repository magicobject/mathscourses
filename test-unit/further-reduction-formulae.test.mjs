// Checks for the Further Pure "Reduction formulae" page (src/pages/courses/further-pure/reduction-formulae.html)
// that a general test cannot make.
//
// Every typed answer is worked out again here, and never read from the page's own working:
//   - each integral on the page is written in this file as its integrand and limits, and its value is found by numerical
//     integration (Simpson's rule with thousands of steps), never from the page's reduction formula;
//   - each reduction formula the page states or asks for is tested against those numerical values for several n, so a formula with a
//     wrong sign, a wrong multiplier or a wrong boundary term fails here;
//   - each typed answer is compared with the number found that way (exact forms by value, decimals by rounding to the places asked
//     for, and no decimal answer sits next to a rounding edge);
//   - each named slip (a sign lost, a multiplier left out, a boundary term forgotten, the wrong base case, a step of 1 for a step of 2)
//     is written out here as the number the slip really gives, computed from the numerical values of the earlier terms. Every wrong
//     answer in the page must be that number, must not also be a right answer, and its message must state its value.
// Every multiple-choice question has exactly one true option and no option is the same as another; the facts the proof questions
// ask for are tested with numbers; the figures are checked against their functions and the shaded area against the integral.
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { join } from 'node:path';
import { matches } from '../public/js/book-answer.mjs';
import { FIGURES, SINE_POWERS, sinePower, tanSixth } from '../src/book/further/figures/reduction-formulae.mjs';
import { withoutPushIt } from './support/further-push-it.mjs';

const ROOT = join(import.meta.dirname, '..');
const SOURCE = withoutPushIt(readFileSync(join(ROOT, 'src', 'pages', 'courses', 'further-pure', 'reduction-formulae.html'), 'utf8')); // the optional "Push it!" questions are checked in further-push-it.test.mjs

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

// ---- numerical tools: nothing here uses a reduction formula from the page ----
const e = Math.E;
const PI = Math.PI;
const exp = Math.exp;
const ln = Math.log;
const sqrt3 = Math.sqrt(3);
const close = (a, b, tolerance = 1e-8) => Math.abs(a - b) <= tolerance * (1 + Math.abs(a) + Math.abs(b));
/** Simpson's rule with an even number of steps. */
function integrate(integrand, lower, upper, steps = 4000) {
  const width = (upper - lower) / steps;
  let total = integrand(lower) + integrand(upper);
  for (let step = 1; step < steps; step += 1) total += integrand(lower + step * width) * (step % 2 === 1 ? 4 : 2);
  return (total * width) / 3;
}
const derivative = (fn, x) => (fn(x - 2e-3) - 8 * fn(x - 1e-3) + 8 * fn(x + 1e-3) - fn(x + 2e-3)) / (12e-3);
// the integrals of the page, each by its own integrand and limits
const I = (n) => integrate((x) => x ** n * exp(x), 0, 1); // x^n e^x, 0 to 1
const G = (n) => integrate((x) => x ** n * exp(-x), 0, 1); // x^n e^(-x), 0 to 1
const H = (n) => integrate((x) => x ** n * exp(2 * x), 0, 1); // x^n e^(2x), 0 to 1
const F = (n) => integrate((x) => x ** n * exp(x), 0, 2); // x^n e^x, 0 to 2
const S = (n) => integrate((x) => Math.sin(x) ** n, 0, PI / 2); // sin^n, 0 to pi/2
const C = (n) => integrate((x) => Math.cos(x) ** n, 0, PI / 2); // cos^n, 0 to pi/2
const J = (n) => integrate((x) => Math.sin(x) ** n, 0, PI / 3); // sin^n, 0 to pi/3
const L = (n) => integrate((x) => ln(x) ** n, 1, e); // (ln x)^n, 1 to e
const M = (n) => integrate((x) => ln(x) ** n, 1, e * e); // (ln x)^n, 1 to e^2
const Q = (n) => integrate((x) => x ** 2 * ln(x) ** n, 1, e); // x^2 (ln x)^n, 1 to e
const R = (n) => integrate((x) => x ** 3 * ln(x) ** n, 1, e); // x^3 (ln x)^n, 1 to e
const D = (n) => integrate((x) => x * ln(x) ** n, 1, e); // x (ln x)^n, 1 to e
const T = (n) => integrate((x) => Math.tan(x) ** n, 0, PI / 4); // tan^n, 0 to pi/4
const U = (n) => integrate((x) => Math.tan(x) ** n, 0, PI / 3); // tan^n, 0 to pi/3
const K = (n) => integrate((x) => Math.tan(x) ** n, 0, PI / 6); // tan^n, 0 to pi/6
const V = (n) => integrate((x) => x ** n * exp(-2 * x), 0, 1); // x^n e^(-2x), 0 to 1
const B = (n) => integrate((x) => ln(x) ** n / x ** 4, 1, e); // (ln x)^n / x^4, 1 to e
const W = (n, k) => integrate((x) => x ** n * exp(k * x), 0, 1); // x^n e^(kx), 0 to 1
const X = (n) => integrate((x) => x ** n * exp(-x), 0, 2); // x^n e^(-x), 0 to 2
const factorial = (n) => (n <= 1 ? 1 : n * factorial(n - 1));
const invE = exp(-1);
const invECubed = exp(-3);

// ---- a small calculator for typed answers: numbers, e, pi, ln, sqrt, n, x, + - * / ^ and implied multiplication ----
const FUNCTIONS = { ln: Math.log, sqrt: Math.sqrt };
const NAMES = ['sqrt', 'ln', 'pi', 'e', 'n', 'x'];
function tokenize(source) {
  const tokens = [];
  let at = 0;
  while (at < source.length) {
    const rest = source.slice(at);
    const space = /^\s+/.exec(rest);
    if (space) { at += space[0].length; continue; }
    const number = /^\d+(?:\.\d+)?/.exec(rest);
    if (number) { tokens.push({ kind: 'number', value: Number(number[0]) }); at += number[0].length; continue; }
    const name = NAMES.find((candidate) => rest.startsWith(candidate));
    if (name) { tokens.push({ kind: 'name', value: name }); at += name.length; continue; }
    if ('+-*/^()'.includes(rest[0])) { tokens.push({ kind: 'symbol', value: rest[0] }); at += 1; continue; }
    throw new Error(`unreadable "${rest.slice(0, 6)}" in ${source}`);
  }
  return tokens;
}
/** Turns a typed answer into a function of the environment { n, x }. */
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
    return (env) => rest.reduce((total, [sign, part]) => (sign === '+' ? total + part(env) : total - part(env)), first(env));
  }
  function term() {
    const first = unary();
    const rest = [];
    for (;;) {
      if (isSymbol('*')) { position += 1; rest.push(['*', unary()]); } else if (isSymbol('/')) { position += 1; rest.push(['/', unary()]); } else if (startsAtom()) rest.push(['*', unary()]);
      else break;
    }
    return (env) => rest.reduce((total, [sign, part]) => (sign === '*' ? total * part(env) : total / part(env)), first(env));
  }
  function unary() {
    if (isSymbol('-')) { position += 1; const inner = unary(); return (env) => -inner(env); }
    const base = atom();
    if (!isSymbol('^')) return base;
    position += 1;
    const exponent = atom();
    return (env) => base(env) ** exponent(env);
  }
  function atom() {
    const token = tokens[position];
    position += 1;
    assert.ok(token, `the expression ends too soon: ${source}`);
    if (token.kind === 'number') return () => token.value;
    if (token.kind === 'symbol' && token.value === '(') { const inner = expression(); expectSymbol(')'); return inner; }
    assert.equal(token.kind, 'name', `unexpected "${token.value}" in ${source}`);
    if (token.value === 'pi') return () => PI;
    if (token.value === 'e') return () => e;
    if (token.value === 'n') return (env) => env.n;
    if (token.value === 'x') return (env) => env.x;
    const apply = FUNCTIONS[token.value];
    assert.ok(apply, `unknown function ${token.value} in ${source}`);
    const argument = atom();
    return (env) => apply(argument(env));
  }
  const whole = expression();
  assert.equal(position, tokens.length, `unread tokens in ${source}`);
  return whole;
}
const valueOfKey = (key) => compile(key)({});
const decimalPlaces = (key) => (key.includes('.') ? key.split('.')[1].length : 0);
const roundTo = (value, places) => Math.round(value * 10 ** places) / 10 ** places;
const farFromRoundingEdge = (value, places) => Math.abs(((Math.abs(value) * 10 ** places) % 1) - 0.5) > 0.05;
const numbersIn = (key) => key.match(/\d+\/\d+|\d+(?:\.\d+)?/g) ?? [];
/** Whether a wrong-answer message states every number in the wrong answer (a fraction may be written frac(a, b)). */
const mentionsValue = (message, wrongKey) => numbersIn(wrongKey.replace(/\^\d+/g, '')).every((found) => {
  const fraction = /^(\d+)\/(\d+)$/.exec(found);
  return message.includes(found) || (fraction !== null && message.includes(`frac(${fraction[1]}, ${fraction[2]})`));
});
/** Whether a typed key is the stated number: a decimal by rounding to its own places, anything else by value. */
function keyIs(key, expected) {
  if (key.includes('.') && /^-?\d+\.\d+$/.test(key)) {
    const places = decimalPlaces(key);
    assert.ok(farFromRoundingEdge(expected, places), `${key}: ${expected} is too near a rounding edge for ${places} places`);
    return Math.abs(Number(key) - roundTo(expected, places)) < 1e-12;
  }
  return close(valueOfKey(key), expected, 1e-9);
}
const wrongFor = (question, wrongKey) => question.wrongs.find((wrong) => wrong.values.includes(wrongKey));

// ---- the table: every typed question, its true answer, and every named slip ----
// number(within, fragments, truth, mode, { wrongKey: slipValue }): a numerical answer (exact forms by value, decimals by rounding).
// formulaInN(within, fragments, truth(n), { wrongKey: slip(n) }): an answer that is a formula in n, typed in exact mode.
const CHECKS = [];
const number = (within, fragments, truth, mode, slips = {}) => CHECKS.push({ within, fragments: [].concat(fragments), truth, mode, slips, kind: 'number' });
const formulaInN = (within, fragments, truth, slips = {}) => CHECKS.push({ within, fragments: [].concat(fragments), truth, mode: 'exact', slips, kind: 'formula' });

const WARM = 'Warm-up';
const LESSON_ONE = 'Check your knowledge: powers of x times';
const LESSON_TWO = 'Check your knowledge: powers of sin x';
const LESSON_THREE = 'Check your knowledge: powers of ln x';
const LESSON_FOUR = 'Check your knowledge: powers of tan x';
const FLIP = 'Check your knowledge: flip it';
const MIXED = 'Check your knowledge: mixed review';
const EXAM = 'Exam style';

// warm-up and recap
number(WARM, 'Find {m:int(0, pi) x sin x dx}', integrate((x) => x * Math.sin(x), 0, PI), 'exact', { '-pi': -integrate((x) => x * Math.sin(x), 0, PI), 'pi^2': (PI * PI / 2) * 2 });
number(WARM, 'Find the gradient at {m:x=e}', derivative((x) => ln(x) ** 3, e), 'value', { 3: 3 });
// lesson 1: x^n e^x
number(LESSON_ONE, 'with {m:I_3=6-2e} to find {m:I_4}', I(4), 'exact', { '3e-6': e - I(3), '24-7e': e + 4 * I(3) });
number(LESSON_ONE, 'Given {m:I_4=9e-24}, use', I(5), 'value', { '2.254': e - I(4), '5.041': e + 5 * I(4) });
formulaInN(LESSON_ONE, 'Integrating by parts gives', (n) => (e * e / 2 - H(n)) / H(n - 1), { n: (n) => n, '2n': (n) => 2 * n });
number(LESSON_ONE, 'Find {m:H_1} to 3 decimal places', H(1), 'value', { '0.5': e * e / 2 - H(0) });
number(LESSON_ONE, 'Find {m:G_3} to 3 decimal places', G(3), 'value', { '0.850': 3 * G(2) + invE, '-0.207': G(2) - invE });
number(LESSON_ONE, 'Find {m:F_1} to 3 decimal places', F(1), 'value', { 1: e * e - F(0), '7.389': 2 * e * e - e * e });
// lesson 2: sin^n and cos^n
number(LESSON_TWO, 'Find {m:S_6=', S(6), 'exact', { '5/16': (5 / 6) * (3 / 4) * (1 / 2) * 1, 0: (4 / 6) * (2 / 4) * (0 / 2) * (PI / 2) });
number(LESSON_TWO, 'Find {m:S_7=', S(7), 'value', { '4/7': (6 / 7) * S(3), '15pi/112': (6 / 7) * S(6) });
number(LESSON_TWO, 'Find {m:m} when {m:n=9}', S(9) / S(7), 'value', { '9/8': S(7) / S(9), '7/9': 7 / 9 });
number(LESSON_TWO, 'Find {m:J_2} to 3 decimal places', J(2), 'value', { '0.524': J(0) / 2, '0.740': (sqrt3 / 4 + J(0)) / 2 });
number(LESSON_TWO, 'to find {m:J_4} to 3 decimal places', J(4), 'value', { '0.230': 0.75 * J(2), '-0.004': -(Math.sin(PI / 3) ** 3) * Math.cos(PI / 3) / 4 + J(2) / 4 });
number(LESSON_TWO, 'Find {m:int(0, pi/2) cos^8 x dx} exactly', C(8), 'exact', { '35/128': (7 / 8) * (5 / 6) * (3 / 4) * (1 / 2) * 1, '2/5': (7 / 8) * S(7) });
// lesson 3: (ln x)^n
formulaInN(LESSON_THREE, 'Parts gives {m:R_n=frac(e^4, 4)-m R_(n-1)}', (n) => (e ** 4 / 4 - R(n)) / R(n - 1), { 'n/3': (n) => n / 3, n: (n) => n });
number(LESSON_THREE, 'Find {m:R_1} to 3 decimal places', R(1), 'value', { '0.25': e ** 4 / 4 - R(0), '10.237': e ** 4 / 4 - (e ** 4 / 4) / 4 });
number(LESSON_THREE, 'Find {m:M_2} to 3 decimal places', M(2), 'value', { '-9.389': e * e - 2 * M(1), '46.334': 4 * e * e + 2 * M(1) });
number(LESSON_THREE, 'to find {m:R_2} to 2 decimal places', R(2), 'value', { '-6.95': e ** 4 / 4 - 2 * R(1) });
// lesson 4: tan^n
number(LESSON_FOUR, 'find {m:T_9} to 3 decimal places', T(9), 'value', { '0.195': 1 / 8 + T(7), '0.041': 1 / 9 - T(7) });
number(LESSON_FOUR, 'find {m:T_5} exactly', T(5), 'exact', { '3/4-(1/2)ln2': 1 / 4 + T(3), '(1/2)ln2-3/10': 1 / 5 - T(3) });
CHECKS.at(-1).notation = { '1/2ln2-1/4': '0.4713' }; // a typing note: the checker will not take this unbracketed form, so there is no slip value to compare
number(LESSON_FOUR, 'Find {m:m} when {m:n=12}', T(12) + T(10), 'value', { '1/12': 1 / 12, '1/13': 1 / 13 });
number(LESSON_FOUR, 'find the area to 3 decimal places', T(6), 'value', { '0.319': 1 / 5 + T(4), '0.048': 1 / 6 - T(4) });
number(LESSON_FOUR, 'find {m:U_3} to 3 decimal places', U(3), 'value', { '-0.193': 1 / 2 - U(1), '2.193': 3 / 2 + U(1) });
// flip it
number(FLIP, 'Given {m:H_3=frac(e^2+3, 8)}', H(2), 'value', { '0.799': (e * e / 2 - H(3)) / 3, '3.329': (e * e + 2 * H(3)) / 3 });
number(FLIP, 'it satisfies {m:P_n=3^n e^3-n P_(n-1)}', (() => {
  const P = (n, limit) => integrate((x) => ln(x) ** n, 1, limit);
  const limits = [e, e ** 2, 3, e ** 3, e ** 4].filter((limit) => [1, 2, 3, 4].every((n) => close(P(n, limit), 3 ** n * e ** 3 - n * P(n - 1, limit), 1e-7)));
  assert.deepEqual(limits, [e ** 3], 'only the limit e^3 gives the stated formula');
  return limits[0];
})(), 'exact', { 3: 3, e });
number(FLIP, 'has the value {m:frac(231 pi, 2048)}', (() => {
  const found = [1, 2, 3, 4, 5, 6, 7, 8, 9, 10, 11, 12, 13, 14].filter((n) => close(S(n), 231 * PI / 2048, 1e-9));
  assert.deepEqual(found, [12]);
  return found[0];
})(), 'value', { 10: 10, 11: 11 });
// mixed review
number(MIXED, 'Find {m:S_15}', S(15), 'value', { '2560/7007': (15 / 14) * S(13) });
number(MIXED, 'Find {m:T_8} to 3 decimal places', T(8), 'value', { '0.224': 1 / 7 + T(6), '0.044': 1 / 8 - T(6) });
number(MIXED, 'Find {m:Q_3} to 2 decimal places', Q(3), 'value', { '5.48': e ** 3 / 3 - Q(2) / 3 });
number(MIXED, 'Find {m:int(0, pi/2) sin^2 x cos^2 x dx} exactly', integrate((x) => Math.sin(x) ** 2 * Math.cos(x) ** 2, 0, PI / 2), 'exact', { '7pi/16': S(2) + S(4), 'pi^2/16': S(2) * C(2) });
number(MIXED, 'find {m:S_4 S_5} exactly', S(4) * S(5), 'exact', { 'pi/8': PI / 8, 'pi/12': PI / 12 });
number(MIXED, 'Find the smallest {m:n}', [0, 1, 2, 3, 4, 5, 6, 7, 8, 9, 10].find((n) => I(n) < 0.3), 'value', { 7: 7, 9: 9 });
number(MIXED, 'Find {m:G_4} to 3 decimal places', G(4), 'value', { '0.456': 4 * G(3), '0.824': 4 * G(3) + invE });
// exam style
number(EXAM, 'Find {m:V_0} to 3 decimal places', V(0), 'value', { '0.865': 1 - exp(-2) });
number(EXAM, 'find {m:V_2} to 3 decimal places', V(2), 'value', { '0.007': V(1) / 2 - exp(-2) / 2 });
number(EXAM, 'Find {m:V_3} to 3 decimal places', V(3), 'value', { '0.189': 1.5 * V(2) + exp(-2) / 2, '-0.027': 0.5 * V(2) - exp(-2) / 2 });
number(EXAM, 'find {m:C_10} exactly', C(10), 'exact', { '35pi/288': (8 / 9) * C(8), '175pi/1152': (10 / 9) * C(8) });
number(EXAM, 'find the volume of the solid to 3 decimal places', PI * C(10), 'value', { '0.387': C(10) });
number(EXAM, 'to find {m:C_9}', C(9), 'value', { '256/567': (PI / 18) / C(10) });
number(EXAM, 'find {m:K_2} to 3 decimal places', K(2), 'value', { '0.577': Math.tan(PI / 6) });
number(EXAM, 'Find {m:K_4} to 4 decimal places', K(4), 'value', { '0.1387': Math.tan(PI / 6) ** 3 - K(2) });
number(EXAM, 'find {m:K_3} to 3 decimal places', K(3), 'value', { '0.356': 1 / 2 - K(1) });
number(EXAM, 'Find {m:B_0} to 3 decimal places', B(0), 'value', { '0.950': 1 - invECubed });
number(EXAM, 'find {m:B_2} to 3 decimal places', B(2), 'value', { '0.161': 2 * B(1) - invECubed / 3 });

// ---- multiple choice: the claims each option makes, in the order the page lists them (the correct option first). null = a claim in words only ----
const MC_CHECKS = [];
const mc = (fragments, claims) => MC_CHECKS.push({ fragments: [].concat(fragments), claims });
const probe = [0.4, 0.7, 1.1];
const everywhere = (test_) => probe.every((x) => test_(x));
mc('Which expression is equal to {m:tan^2 x}?', [everywhere((x) => close(Math.tan(x) ** 2, 1 / Math.cos(x) ** 2 - 1)), everywhere((x) => close(Math.tan(x) ** 2, 1 / Math.cos(x) ** 2 + 1)), everywhere((x) => close(Math.tan(x) ** 2, 1 - 1 / Math.cos(x) ** 2))]);
mc('what does the inductive step do?', [null, null, null]);
mc('Which expression is equal to {m:cos^2 x}?', [everywhere((x) => close(Math.cos(x) ** 2, 1 - Math.sin(x) ** 2)), everywhere((x) => close(Math.cos(x) ** 2, Math.sin(x) ** 2 - 1)), everywhere((x) => close(Math.cos(x) ** 2, 1 + Math.sin(x) ** 2))]);
mc('Which reduction formula is correct for {m:X_n=', [[1, 2, 3, 4].every((n) => close(X(n), n * X(n - 1) - 2 ** n * exp(-2))), [1, 2, 3, 4].every((n) => close(X(n), 2 ** n * exp(-2) - n * X(n - 1))), [1, 2, 3, 4].every((n) => close(X(n), n * X(n - 1) - exp(-2)))]);
mc('always end at {m:I_0}', [null, null, null]);
mc('which fact turns', [everywhere((x) => close(Math.cos(x) ** 2, 1 - Math.sin(x) ** 2)), null, null]);
mc('Why does the boundary term {m:[sin^(n-1) x cos x]_0^(pi/2)} equal 0', [[2, 3, 5].every((n) => close(Math.sin(PI / 2) ** (n - 1) * Math.cos(PI / 2), 0, 1e-12) && close(Math.sin(0) ** (n - 1) * Math.cos(0), 0, 1e-12)), close(Math.sin(PI / 2), 0, 1e-9), null]);
mc('Why is {m:u=(ln x)^n} the right choice', [null, null, null]);
mc('What is the value of {m:[x^2(ln x)^n]_1^(e^3)}', (() => {
  const bracket = (n) => (e ** 3) ** 2 * ln(e ** 3) ** n - 1 * ln(1) ** n;
  return [[1, 2, 5].every((n) => close(bracket(n), 3 ** n * e ** 6, 1e-6)), [1, 2, 5].every((n) => close(bracket(n), e ** 6, 1e-6)), [1, 2, 5].every((n) => close(bracket(n), 3 ** n * e ** 3, 1e-6))];
})());
mc('Which reduction formula is correct for {m:D_n=', [[1, 2, 3, 4].every((n) => close(D(n), e * e / 2 - (n / 2) * D(n - 1))), [1, 2, 3, 4].every((n) => close(D(n), e * e / 2 - n * D(n - 1))), [1, 2, 3, 4].every((n) => close(D(n), e * e - (n / 2) * D(n - 1)))]);
mc('Why does the tan formula need no integration by parts?', [null, null, null]);
mc('Why is {m:T_n} smaller than {m:T_(n-1)}', [[1, 2, 3, 4, 5, 6, 7, 8].every((n) => T(n) < T(n - 1)), Math.tan(PI / 4) > 1 + 1e-9, [1, 2, 3].every((n) => close(T(n), T(n - 1) - 1))]);
mc('Which integral {m:Z_n} satisfies {m:Z_n=frac(n-1, n)Z_(n-2)}', [
  [2, 3, 4, 5, 6, 7].every((n) => close(S(n), ((n - 1) / n) * S(n - 2))),
  [2, 3, 4, 5, 6].every((n) => close(T(n), ((n - 1) / n) * T(n - 2))),
  [2, 3, 4, 5, 6].every((n) => close(I(n), ((n - 1) / n) * I(n - 2))),
]);
mc('Which integral {m:Z_n} satisfies {m:Z_n+Z_(n-2)=frac(1, n-1)}', [
  [2, 3, 4, 5, 6, 7].every((n) => close(T(n) + T(n - 2), 1 / (n - 1))),
  [2, 3, 4].every((n) => close(S(n) + S(n - 2), 1 / (n - 1))),
  [2, 3, 4].every((n) => close(L(n) + L(n - 2), 1 / (n - 1))),
]);
mc('Which expression gives {m:G_(n-1)} from {m:G_n}', [[1, 2, 3, 4].every((n) => close((G(n) + invE) / n, G(n - 1))), [1, 2, 3, 4].every((n) => close((G(n) - invE) / n, G(n - 1))), [1, 2, 3, 4].every((n) => close(G(n) / n + invE, G(n - 1)))]);
mc('{m:S_4=frac(3, 4)S_3', [close(S(4), (3 / 4) * S(2)) && close(S(4), 3 * PI / 16), close(S(3), 1 / 2), close(S(4), (4 / 3) * S(3))]);
mc('{m:I_n=[x^n e^x]_0^1+n int', [close(I(1), e - I(0)), close(I(1), 0 - I(0)), close(I(1), e - 1 * I(2))]);
mc('{m:T_n=frac(1, n-1)+T_(n-2)}', [close(T(2), 1 - PI / 4), close(T(2), 1 / 2 - T(0)), close(T(2), 1 - 1)]);
mc('{m:[x(ln x)^n]_1^e=0}', [[1, 2, 3].every((n) => close(L(n), e - n * L(n - 1))), ln(1) !== 0, null]);
mc('Put {m:n=1} in {m:S_n=frac(n-1, n)S_(n-2)}', [close(S(1), 1), null, close(S(1), PI / 2)]);
mc('How can you tell that this is wrong?', [I(6) > 0, I(6) > I(5), Number.isInteger(I(6))]);

// ---- the exact values the worked examples and lessons print ----
test('the exact values in the worked examples agree with numerical integration', () => {
  const printed = [
    ['I_0 = e - 1', I(0), e - 1], ['I_1 = 1', I(1), 1], ['I_2 = e - 2', I(2), e - 2], ['I_3 = 6 - 2e', I(3), 6 - 2 * e], ['I_4 = 9e - 24', I(4), 9 * e - 24], ['I_5 = 120 - 44e', I(5), 120 - 44 * e],
    ['G_0 = 1 - 1/e', G(0), 1 - invE], ['G_1 = 1 - 2/e', G(1), 1 - 2 * invE], ['G_2 = 2 - 5/e', G(2), 2 - 5 * invE], ['G_3 = 6 - 16/e', G(3), 6 - 16 * invE], ['G_4 = 24 - 65/e', G(4), 24 - 65 * invE],
    ['F_0 = e^2 - 1', F(0), e * e - 1], ['F_1 = e^2 + 1', F(1), e * e + 1],
    ['H_0 = (e^2 - 1)/2', H(0), (e * e - 1) / 2], ['H_1 = (e^2 + 1)/4', H(1), (e * e + 1) / 4], ['H_2 = (e^2 - 1)/4', H(2), (e * e - 1) / 4], ['H_3 = (e^2 + 3)/8', H(3), (e * e + 3) / 8],
    ['S_0 = pi/2', S(0), PI / 2], ['S_1 = 1', S(1), 1], ['S_2 = pi/4', S(2), PI / 4], ['S_3 = 2/3', S(3), 2 / 3], ['S_4 = 3pi/16', S(4), 3 * PI / 16], ['S_5 = 8/15', S(5), 8 / 15], ['S_6 = 5pi/32', S(6), 5 * PI / 32],
    ['S_7 = 16/35', S(7), 16 / 35], ['S_8 = 35pi/256', S(8), 35 * PI / 256], ['S_12 = 231pi/2048', S(12), 231 * PI / 2048], ['S_13 = 1024/3003', S(13), 1024 / 3003], ['S_15 = 2048/6435', S(15), 2048 / 6435],
    ['I_6 = 265e - 720', I(6), 265 * e - 720], ['I_7 = 5040 - 1854e', I(7), 5040 - 1854 * e], ['I_8 = 14833e - 40320', I(8), 14833 * e - 40320],
    ['J_0 = pi/3', J(0), PI / 3], ['J_2 = pi/6 - sqrt3/8', J(2), PI / 6 - sqrt3 / 8],
    ['L_0 = e - 1', L(0), e - 1], ['L_1 = 1', L(1), 1], ['L_2 = e - 2', L(2), e - 2],
    ['Q_0 = (e^3 - 1)/3', Q(0), (e ** 3 - 1) / 3], ['Q_1 = (2e^3 + 1)/9', Q(1), (2 * e ** 3 + 1) / 9], ['Q_2 = (5e^3 - 2)/27', Q(2), (5 * e ** 3 - 2) / 27], ['Q_3 = (4e^3 + 2)/27', Q(3), (4 * e ** 3 + 2) / 27],
    ['R_0 = (e^4 - 1)/4', R(0), (e ** 4 - 1) / 4], ['R_1 = (3e^4 + 1)/16', R(1), (3 * e ** 4 + 1) / 16], ['R_2 = (5e^4 - 1)/32', R(2), (5 * e ** 4 - 1) / 32],
    ['M_1 = e^2 + 1', M(1), e * e + 1], ['M_2 = 2e^2 - 2', M(2), 2 * e * e - 2],
    ['T_0 = pi/4', T(0), PI / 4], ['T_1 = ln2/2', T(1), ln(2) / 2], ['T_2 = 1 - pi/4', T(2), 1 - PI / 4], ['T_3 = 1/2 - ln2/2', T(3), 1 / 2 - ln(2) / 2], ['T_4 = pi/4 - 2/3', T(4), PI / 4 - 2 / 3],
    ['T_5 = ln2/2 - 1/4', T(5), ln(2) / 2 - 1 / 4], ['T_6 = 13/15 - pi/4', T(6), 13 / 15 - PI / 4], ['T_7 = 5/12 - ln2/2', T(7), 5 / 12 - ln(2) / 2], ['T_8 = pi/4 - 76/105', T(8), PI / 4 - 76 / 105], ['T_9 = ln2/2 - 7/24', T(9), ln(2) / 2 - 7 / 24],
    ['U_1 = ln 2', U(1), ln(2)], ['U_3 = 3/2 - ln 2', U(3), 3 / 2 - ln(2)],
    ['K_0 = pi/6', K(0), PI / 6], ['K_1 = ln(2/sqrt3)', K(1), ln(2 / sqrt3)], ['K_2 = 1/sqrt3 - pi/6', K(2), 1 / sqrt3 - PI / 6],
    ['V_0 = (1 - e^-2)/2', V(0), (1 - exp(-2)) / 2], ['V_1 = (1 - 3e^-2)/4', V(1), (1 - 3 * exp(-2)) / 4], ['V_2 = (1 - 5e^-2)/4', V(2), (1 - 5 * exp(-2)) / 4], ['V_3 = (3 - 19e^-2)/8', V(3), (3 - 19 * exp(-2)) / 8],
    ['B_0 = 1/3 - e^-3/3', B(0), 1 / 3 - invECubed / 3], ['B_1 = 1/9 - 4e^-3/9', B(1), 1 / 9 - (4 / 9) * invECubed], ['B_2 = 2/27 - 17e^-3/27', B(2), 2 / 27 - (17 / 27) * invECubed],
    ['C_8 = 35pi/256', C(8), 35 * PI / 256], ['C_10 = 63pi/512', C(10), 63 * PI / 512], ['C_9 = 128/315', C(9), 128 / 315],
  ];
  for (const [name, found, stated] of printed) assert.ok(close(found, stated, 1e-9), `${name}: numerical ${found}, stated ${stated}`);
  // the decimals the working prints
  const decimals = [[I(3), 0.563], [I(4), 0.4645], [I(5), 0.3956], [I(6), 0.3447], [S(4), 0.589], [T(0), 0.785], [T(1), 0.347], [T(2), 0.215], [T(4), 0.119], [T(7), 0.0701], [T(6), 0.0813], [S(5), 0.533], [S(3), 0.667], [S(10), 0.387], [S(12), 0.354], [I(7), 0.3055], [I(8), 0.2744], [G(1), 0.2642],
    [G(2), 0.1606], [J(2), 0.3071], [R(1), 10.2997], [V(0), 0.4323], [V(2), 0.08083], [K(2), 0.05375], [K(1), 0.14384], [integrate((x) => Math.sin(x) ** 2, 0, PI / 4), 0.143], [L(2), 0.718]];
  for (const [found, stated] of decimals) assert.ok(Math.abs(found - stated) < 6e-4 * (1 + stated), `the printed decimal ${stated} is ${found}`);
  assert.equal(roundTo(G(1), 2), 0.26);
  assert.equal(roundTo(T(3), 2), 0.15);
  assert.equal(roundTo(Q(1), 2), 4.57);
});

test('every reduction formula the page states is true for several values of n', () => {
  const eachN = (from, to, check) => { for (let n = from; n <= to; n += 1) check(n); };
  eachN(1, 8, (n) => assert.ok(close(I(n), e - n * I(n - 1)), `I_n = e - n I_(n-1) at ${n}`));
  eachN(1, 6, (n) => assert.ok(close(G(n), n * G(n - 1) - invE), `G_n at ${n}`));
  eachN(1, 6, (n) => assert.ok(close(H(n), e * e / 2 - (n / 2) * H(n - 1)), `H_n at ${n}`));
  eachN(1, 6, (n) => assert.ok(close(F(n), 2 ** n * e * e - n * F(n - 1)), `F_n at ${n}`));
  eachN(2, 12, (n) => assert.ok(close(S(n), ((n - 1) / n) * S(n - 2)), `S_n at ${n}`));
  eachN(2, 12, (n) => assert.ok(close(C(n), S(n)), `the cos integral equals the sin integral at ${n}`));
  eachN(2, 8, (n) => assert.ok(close(n * J(n), -(Math.sin(PI / 3) ** (n - 1)) * Math.cos(PI / 3) + (n - 1) * J(n - 2)), `J_n at ${n}`));
  eachN(1, 8, (n) => assert.ok(close(L(n), e - n * L(n - 1)), `L_n at ${n}`));
  eachN(0, 8, (n) => assert.ok(close(L(n), I(n)), `L_n is the same integral as I_n at ${n}`));
  eachN(1, 6, (n) => assert.ok(close(Q(n), e ** 3 / 3 - (n / 3) * Q(n - 1)), `Q_n at ${n}`));
  eachN(1, 6, (n) => assert.ok(close(R(n), e ** 4 / 4 - (n / 4) * R(n - 1)), `R_n at ${n}`));
  eachN(1, 6, (n) => assert.ok(close(D(n), e * e / 2 - (n / 2) * D(n - 1)), `D_n at ${n}`));
  eachN(1, 6, (n) => assert.ok(close(M(n), 2 ** n * e * e - n * M(n - 1)), `M_n at ${n}`));
  eachN(2, 12, (n) => assert.ok(close(T(n) + T(n - 2), 1 / (n - 1)), `T_n at ${n}`));
  eachN(2, 10, (n) => assert.ok(close(U(n), (sqrt3 ** (n - 1)) / (n - 1) - U(n - 2)), `U_n at ${n}`));
  eachN(2, 10, (n) => assert.ok(close(K(n), (1 / sqrt3) ** (n - 1) / (n - 1) - K(n - 2)), `K_n at ${n}`));
  eachN(1, 6, (n) => assert.ok(close(V(n), (n / 2) * V(n - 1) - exp(-2) / 2), `V_n at ${n}`));
  eachN(1, 6, (n) => assert.ok(close(B(n), (n / 3) * B(n - 1) - invECubed / 3), `B_n at ${n}`));
  // the indefinite cos formula, tested between 0 and 0.8
  const upTo = 0.8;
  const cosUpTo = (n) => integrate((x) => Math.cos(x) ** n, 0, upTo);
  eachN(2, 7, (n) => assert.ok(close(cosUpTo(n), (1 / n) * Math.cos(upTo) ** (n - 1) * Math.sin(upTo) + ((n - 1) / n) * cosUpTo(n - 2)), `indefinite cos formula at ${n}`));
  const sinUpTo = (n) => integrate((x) => Math.sin(x) ** n, 0, upTo);
  eachN(2, 7, (n) => assert.ok(close(sinUpTo(n), -(1 / n) * Math.sin(upTo) ** (n - 1) * Math.cos(upTo) + ((n - 1) / n) * sinUpTo(n - 2)), `indefinite sin formula at ${n}`));
  const tanUpTo = (n) => integrate((x) => Math.tan(x) ** n, 0, upTo);
  eachN(2, 7, (n) => assert.ok(close(tanUpTo(n), Math.tan(upTo) ** (n - 1) / (n - 1) - tanUpTo(n - 2)), `indefinite tan formula at ${n}`));
  // the indefinite integrals of the worked examples, by differentiating
  for (const x of [0.3, 0.9, 1.4]) {
    assert.ok(close(derivative((t) => exp(t) * (t ** 3 - 3 * t ** 2 + 6 * t - 6), x), x ** 3 * exp(x), 1e-6));
    assert.ok(close(derivative((t) => Math.tan(t) ** 2 / 2 + ln(Math.abs(Math.cos(t))), x), Math.tan(x) ** 3, 1e-6));
  }
  assert.ok(close(integrate((x) => Math.sin(x) ** 2, 0, PI / 4), PI / 8 - 1 / 4));
  // the integrals shrink with n, which is the sanity check the page recommends
  // ... and the three families whose base goes above 1 rise, which is why the page limits the check
  for (const family of [F, M]) assert.ok(family(2) > family(1), 'a family on a wide interval rises');
  assert.ok(F(1) > F(0) && U(3) > U(1));
  for (const family of [I, G, H, S, T, L]) for (let n = 1; n <= 8; n += 1) assert.ok(family(n) < family(n - 1), `the integrals fall with n at ${n}`);
});

test('the proof questions and exam show-that parts are true: tested with numbers', () => {
  // prove it 1: I_n = a e + b with integers a and b, built by the recurrence from the base case
  let a = 1;
  let b = -1;
  for (let n = 1; n <= 9; n += 1) { a = 1 - n * a; b = -n * b; assert.ok(Number.isInteger(a) && Number.isInteger(b)); assert.ok(close(a * e + b, I(n), 1e-6), `I_${n} = ${a}e + ${b}`); }
  // prove it 2: S_n S_(n+1) = pi / (2(n+1))
  for (let n = 0; n <= 10; n += 1) assert.ok(close(S(n) * S(n + 1), PI / (2 * (n + 1))), `S_n S_(n+1) at ${n}`);
  // prove it 3: from 0 to pi the integral is twice the one from 0 to pi/2
  for (let n = 1; n <= 7; n += 1) assert.ok(close(integrate((x) => Math.sin(x) ** n, 0, PI), 2 * S(n)));
  // prove it 4: the bounds on T_n
  for (let n = 2; n <= 14; n += 1) assert.ok(1 / (2 * (n + 1)) < T(n) && T(n) < 1 / (2 * (n - 1)), `bounds at ${n}`);
  // exam Q4(d): B_n < n!
  for (let n = 0; n <= 12; n += 1) assert.ok(B(n) < factorial(n) / 3 ** (n + 1), `B_${n} < ${n}! / 3^${n + 1}`);
  // exam Q2(d): C_n C_(n+1) = pi / (2(n+1)) with n = 9
  assert.ok(close(C(9) * C(10), PI / 20));
  // exam Q2(c): the volume is pi times C_10
  assert.ok(close(integrate((x) => PI * (Math.cos(x) ** 5) ** 2, 0, PI / 2), PI * C(10)));
  // flip it: the integrals decrease with n, so a value of -0.2 is wrong
  assert.ok(I(6) > 0);
});

test('every typed question has a truth in the table, and the keys are that truth', () => {
  const covered = new Set();
  for (const check of CHECKS) {
    const question = findIn(check.within, ...check.fragments);
    assert.ok(!covered.has(question), `a question is checked twice: ${check.fragments[0]}`);
    covered.add(question);
    assert.ok(question.keys.length > 0, `${check.fragments[0]}: has keys`);
    assert.equal(question.mode, check.mode, `${check.fragments[0]}: the answer mode`);
    for (const key of question.keys) {
      if (check.kind === 'number') assert.ok(keyIs(key, check.truth), `${check.fragments[0]}: key ${key} is ${check.truth}`);
      else for (const n of [1, 2, 3, 4, 5]) assert.ok(close(compile(key)({ n }), check.truth(n), 1e-7), `${check.fragments[0]}: key ${key} at n = ${n} is ${check.truth(n)}`);
    }
  }
  for (const question of typed) assert.ok(covered.has(question), `a typed question is missing from the table: ${readableText(question).slice(0, 70)}`);
  assert.equal(covered.size, typed.length, 'every typed question is in the table');
});

test('every wrong answer is a named slip with its own value, never also a right answer', () => {
  for (const check of CHECKS) {
    const question = findIn(check.within, ...check.fragments);
    const notation = check.notation ?? {};
    assert.equal(question.wrongs.length, Object.keys(check.slips).length + Object.keys(notation).length, `${check.fragments[0]}: every wrong-answer message is in the table, and every slip has a message`);
    for (const [typedForm, statedValue] of Object.entries(notation)) {
      const wrong = wrongFor(question, typedForm);
      assert.ok(wrong, `${check.fragments[0]}: a typing note for ${typedForm}`);
      assert.ok(!matches(typedForm, question.keys, question.mode), `${check.fragments[0]}: ${typedForm} is not accepted`);
      assert.ok(wrong.message.includes(statedValue), `${check.fragments[0]}: the typing note for ${typedForm} states ${statedValue}`);
    }
    for (const [wrongKey, slip] of Object.entries(check.slips)) {
      const wrong = wrongFor(question, wrongKey);
      assert.ok(wrong, `${check.fragments[0]}: a message for ${wrongKey}`);
      assert.ok(mentionsValue(wrong.message, wrongKey), `${check.fragments[0]}: the message for ${wrongKey} states its value`);
      assert.ok(wrong.message.length > 40, `${check.fragments[0]}: the message for ${wrongKey} says what went wrong`);
      for (const value of wrong.values) {
        assert.ok(!matches(value, question.keys, question.mode), `${check.fragments[0]}: ${value} is not also a right answer`);
        if (check.kind === 'number') {
          assert.ok(keyIs(value, slip), `${check.fragments[0]}: the slip ${value} is ${slip}`);
          assert.ok(!close(slip, check.truth, 1e-6), `${check.fragments[0]}: the slip ${value} differs from the truth`);
        } else {
          for (const n of [1, 2, 3, 4]) assert.ok(close(compile(value)({ n }), slip(n), 1e-9), `${check.fragments[0]}: the slip ${value} is the stated formula at n = ${n}`);
          assert.ok([1, 2, 3, 4].some((n) => !close(slip(n), check.truth(n), 1e-6)), `${check.fragments[0]}: the slip ${value} differs from the truth`);
        }
      }
    }
    // every written form of one slip is the same slip
    for (const wrong of question.wrongs) {
      const values = wrong.values.map((value) => (check.kind === 'number' ? valueOfKey(value) : compile(value)({ n: 3 })));
      for (const value of values) assert.ok(close(value, values[0], 1e-9), `${check.fragments[0]}: the forms ${wrong.values.join(' / ')} are one value`);
    }
  }
});

test('typed answers are accepted in their other written forms, and wrong ones are not', () => {
  assert.ok(matches('9e-24', find('with {m:I_3=6-2e} to find {m:I_4}').keys, 'exact'));
  assert.ok(matches('-24+9e', find('with {m:I_3=6-2e} to find {m:I_4}').keys, 'exact'));
  assert.ok(!matches('3e-6', find('with {m:I_3=6-2e} to find {m:I_4}').keys, 'exact'));
  assert.ok(matches('5pi/32', find('Find {m:S_6=').keys, 'exact'));
  assert.ok(matches('(5/32)pi', find('Find {m:S_6=').keys, 'exact'));
  assert.ok(!matches('5/32', find('Find {m:S_6=').keys, 'exact'));
  assert.ok(matches('0.5ln2-0.25', find('find {m:T_5} exactly').keys, 'exact'));
  assert.ok(matches('ln2/2-1/4', find('find {m:T_5} exactly').keys, 'exact'));
  assert.ok(!matches('ln2/2-1/5', find('find {m:T_5} exactly').keys, 'exact'));
  for (const typed of ['(ln2)/2-1/4', '(ln 2)/2-1/4', '(2ln2-1)/4', '1/2 ln 2 - 1/4', '(1/2)ln2-0.25', 'ln2/2-0.25']) assert.ok(matches(typed, find('find {m:T_5} exactly').keys, 'exact'), `${typed} is accepted for T_5`);
  // the checker reads 1/2ln2 as 1/(2 ln 2), as it does everywhere, so that unbracketed form is not a key: it must not be accepted as the value 0.097
  assert.ok(!matches('1/(2ln2)-1/4', find('find {m:T_5} exactly').keys, 'exact'), '1/(2 ln 2) - 1/4 is a different number');
  // the unbracketed way of typing it is caught by its own message, which states 0.4713
  const bareHalfLn = find('find {m:T_5} exactly').wrongs.find((wrong) => wrong.values.some((value) => matches('1/2ln2-1/4', [value], 'exact')));
  assert.ok(bareHalfLn, '1/2ln2-1/4 gets its own message');
  assert.ok(bareHalfLn.message.includes('0.4713'), 'the message states the value 0.4713');
  assert.ok(close(1 / (2 * ln(2)) - 1 / 4, 0.4713, 5e-5), '1/(2 ln 2) - 1/4 is 0.4713 to 4 places');
  assert.ok(matches('e^3', find('{m:P_n=3^n e^3-n P_(n-1)}').keys, 'exact'));
  assert.ok(matches('n/2', find('Integrating by parts gives {m:H_n=frac(e^2, 2)-m H_(n-1)}').keys, 'exact'));
  assert.ok(matches('n/4', find('Parts gives {m:R_n=frac(e^4, 4)-m R_(n-1)}').keys, 'exact'));
  assert.ok(matches('0.3', ['0.3'], 'value'));
  assert.ok(matches('0.114', find('Find {m:G_3} to 3 decimal places').keys, 'value'));
  assert.ok(matches('10.3', find('Find {m:R_1} to 3 decimal places').keys, 'value'));
  assert.ok(matches('16/35', find('Find {m:S_7=').keys, 'value'));
  assert.ok(matches('32/70', find('Find {m:S_7=').keys, 'value'));
  assert.ok(matches('pi/16', find('Find {m:int(0, pi/2) sin^2 x cos^2 x dx} exactly').keys, 'exact'));
});

test('every multiple-choice question has one true option, and every other option is false', () => {
  const seen = new Set();
  for (const check of MC_CHECKS) {
    const question = find(...check.fragments);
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
    // the correct option must not stand out as the longest
    const lengths = texts.map((text) => text.length);
    assert.ok(lengths.slice(1).some((length) => length >= lengths[0]), `${check.fragments[0]}: the correct option is not visibly the longest (${lengths.join(', ')})`);
  }
  assert.equal(seen.size, choices.length, 'every multiple-choice question is checked');
});

test('every wrong option explains why it is wrong without giving away the right one', () => {
  for (const question of choices) {
    for (const option of question.options.filter((candidate) => !candidate.isCorrect)) {
      assert.ok(option.why && option.why.length >= 40, `${readableText(question).slice(0, 50)}: a reason of at least 40 characters`);
      assert.ok(!/[{}<>^_=]/.test(option.why) && !/x\^/.test(option.why), `${readableText(question).slice(0, 50)}: the reason is plain text`);
    }
  }
});

test('the blanks in the "Now you finish it" examples are the right numbers', () => {
  const blanks = [...SOURCE.matchAll(/<div class="worked faded">([\s\S]*?)<\/div>/g)].map((found) => [...found[1].matchAll(/<span class="blank" data-answers="([^"]*)">/g)].map((blank) => blank[1]));
  assert.equal(blanks.length, 4, 'four faded examples');
  // lesson 1: G_1 = 1 - k/e, then its value to 2 places
  assert.deepEqual(blanks[0], ['2', '0.26']);
  assert.ok(close((1 - G(1)) * e, 2) && roundTo(G(1), 2) === 0.26);
  // lesson 2: S_5 = (k/5) S_3 and S_5 = p/15
  assert.deepEqual(blanks[1], ['4', '8']);
  assert.ok(close(S(5) / S(3) * 5, 4) && close(S(5) * 15, 8));
  // lesson 3: Q_1 = e^3/3 - (e^3 - 1)/k, then its value to 2 places
  assert.deepEqual(blanks[2], ['9', '4.57']);
  assert.ok(close((e ** 3 - 1) / (e ** 3 / 3 - Q(1)), 9) && roundTo(Q(1), 2) === 4.57);
  // lesson 4: T_3 = 1/k - T_1, then its value to 2 places
  assert.deepEqual(blanks[3], ['2', '0.15']);
  assert.ok(close(1 / (T(3) + T(1)), 2) && roundTo(T(3), 2) === 0.15);
});

test('the page has the planned shape: questions, check sets, help and mark schemes', () => {
  assert.equal(CHECKS.length, typed.length, 'every typed question is in the table');
  assert.ok(typed.length >= 40, `typed questions (found ${typed.length})`);
  assert.ok(choices.length >= 20, `multiple-choice questions (found ${choices.length})`);
  assert.ok(QUESTIONS.length >= 65, `all questions (found ${QUESTIONS.length})`);
  for (const question of QUESTIONS) {
    assert.ok(question.ladderSteps >= 2, `${readableText(question).slice(0, 60)}: a help ladder of at least two steps`);
    assert.ok(question.block.includes('class="solution"'), `${readableText(question).slice(0, 60)}: a solution`);
  }
  for (const question of typed) assert.ok(question.wrongs.length >= 1, `${readableText(question).slice(0, 60)}: at least one wrong-answer message`);
  const lessonSets = [LESSON_ONE, LESSON_TWO, LESSON_THREE, LESSON_FOUR];
  for (const heading of lessonSets) assert.ok(QUESTIONS.filter((question) => question.heading.startsWith(heading)).length >= 7, `${heading}: at least 7 questions`);
  assert.equal(QUESTIONS.filter((question) => question.heading === 'Check your knowledge: prove it').length, 4);
  assert.equal(QUESTIONS.filter((question) => question.heading === FLIP).length, 6);
  assert.equal(QUESTIONS.filter((question) => question.heading === 'Spot the mistake').length, 5);
  assert.equal(QUESTIONS.filter((question) => question.heading === MIXED).length, 8);
  assert.equal(QUESTIONS.filter((question) => question.heading === EXAM).length, 16);
  assert.ok(QUESTIONS.filter((question) => question.heading.startsWith(WARM)).length >= 5, 'warm-up and recap');
  for (const heading of ['Warm-up: what do you remember?', 'Flip it: from the values and the formula back to the integral', 'Spot the mistake', 'Exam style', 'Why it works', 'Common traps']) assert.ok(SOURCE.includes(`<h2>${heading}</h2>`), `the section "${heading}"`);
  // four lessons, each with a worked example and a faded example before its check set
  assert.equal((SOURCE.match(/<h2>\d\. /g) ?? []).length, 4, 'four lessons');
  assert.ok((SOURCE.match(/class="worked/g) ?? []).length >= 25, 'worked examples');
  // the proof questions are written ones with mark schemes
  assert.equal(written.filter((question) => question.heading === 'Check your knowledge: prove it').length, 4);
});

test('the exam-style questions have four ten-mark questions, each part with a matching mark scheme', () => {
  const examParts = QUESTIONS.filter((question) => question.heading === EXAM);
  for (let at = 0; at < examParts.length; at += 4) {
    const total = examParts.slice(at, at + 4).reduce((sum, part) => sum + part.marks, 0);
    assert.equal(total, 10, `exam question ${at / 4 + 1} is worth 10 marks`);
    assert.ok(examParts.slice(at, at + 4).some((part) => part.type === 'show'), `exam question ${at / 4 + 1} has a written part`);
  }
  assert.equal(SOURCE.split('<h3>Question ').length - 1, 4, 'four exam questions');
  for (const part of QUESTIONS.filter((question) => question.block.includes('class="markscheme"'))) {
    const scheme = /<ul class="markscheme">([\s\S]*?)<\/ul>/.exec(part.block)[1];
    assert.equal((scheme.match(/<li><b>(?:M|A|B)1<\/b>/g) ?? []).length, part.marks, `${readableText(part).slice(0, 60)}: one mark-scheme line per mark`);
  }
  for (const part of examParts) assert.ok(part.block.includes('class="markscheme"'), `${readableText(part).slice(0, 60)}: an exam part has a mark scheme`);
  for (const part of QUESTIONS.filter((question) => question.heading === 'Check your knowledge: prove it')) assert.ok(part.block.includes('class="markscheme"'), 'a proof has a mark scheme');
});

test('no two families of integrals on the page are the same, and the exam questions use four different ones', () => {
  const families = [...SOURCE.matchAll(/\{m:([A-Z])_n=(int\([^)]*\) [^}]*?) dx\}/g)].map((found) => ({
    letter: found[1],
    integrand: found[2].replace(/\s+/g, ''),
    at: found.index,
  }));
  assert.ok(families.length >= 14, `found the integral families (${families.length})`);
  const examStart = SOURCE.indexOf('<section class="exam-section">');
  const exam = families.filter((family) => family.at > examStart);
  assert.equal(exam.length, 4, 'four exam families');
  assert.equal(new Set(exam.map((family) => family.letter)).size, 4, 'four different letters in the exam');
  const everythingElse = new Set(families.filter((family) => family.at < examStart).map((family) => family.integrand));
  for (const family of exam) assert.ok(!everythingElse.has(family.integrand), `exam family ${family.letter}_n is not a family used earlier: ${family.integrand}`);
  assert.equal(new Set(exam.map((family) => family.integrand)).size, 4, 'four different integrands in the exam');
});

test('each letter keeps one meaning where two meanings would clash', () => {
  // the parts function is u, so the substitution in the cos-to-sin proof uses w, and the induction step uses the index j
  assert.match(SOURCE, /dx=-dw/, 'the substitution letter is w');
  assert.ok(!/\{m:dx=-du\}/.test(SOURCE), 'the substitution does not reuse u');
  assert.match(SOURCE, /\{m:I_j=a e\+b\}/, 'the induction index is j');
  assert.ok(!/\{m:I_k=a e\+b\}/.test(SOURCE), 'the induction proof does not use k');
  // the upper limit of the tan integral is h, so b stays the integer in a e + b
  assert.match(SOURCE, /tan\^\(n-1\) h, n-1\)\}, where \{m:h\} is the upper limit/);
  // the exponent constant in W_n is r, so k stays the unknown number in the blanks
  assert.ok(!/e\^\(k x\)/.test(SOURCE), 'W_n uses r for the exponent constant');
  // the reduction family in the flip-it stems is Z, because I_n is the x^n e^x family
  assert.equal((SOURCE.match(/Which integral \{m:Z_n\} satisfies/g) ?? []).length, 2);
  assert.ok(!/Which integral \{m:I_n\}/.test(SOURCE), 'no flip-it stem reuses I_n');
  // integers, not "whole numbers", in the I_n = a e + b proof
  const proofStart = SOURCE.indexOf('for some integers {m:a} and {m:b}');
  assert.ok(proofStart > 0, 'the proof says integers');
  assert.ok(!/whole number/.test(SOURCE.slice(proofStart - 300, proofStart + 2200)), 'no "whole number" in that proof');
});

test('the page wording follows the house style', () => {
  const words = plain(SOURCE.replace(/\{m:[^}]*\}/g, ' ').replace('<h2>I can&hellip;</h2>', ''));
  assert.match(words, /numerator/);
  assert.match(words, /denominator/);
  for (const banned of ['top', 'bottom', 'simply', 'obviously', 'easy', 'clearly']) assert.ok(!new RegExp(`\\b${banned}\\b`, 'i').test(words), `the page does not say "${banned}"`);
  assert.ok(/^[\x00-\x7f]*$/.test(SOURCE), 'the page source is plain ASCII'); // eslint-disable-line no-control-regex
  assert.ok(!/href="https?:/.test(SOURCE) && !/src="https?:/.test(SOURCE), 'no outside links or files');
  assert.ok(!/data-say/.test(SOURCE), 'no data-say attributes');
  assert.ok(!new RegExp(['Wri', 'ght', 'Maths'].join(''), 'i').test(SOURCE), 'the page never names the sister site');
  assert.ok(!/\b(?:arcsin|arccos|arctan|arsinh|arcosh|artanh)\b/.test(SOURCE), 'inverse functions are not used here');
  assert.ok(!/(?:sin|cos|tan)\^\(?-1\)?/.test(SOURCE), 'no inverse-function powers on this page');
  assert.ok(!/\b(?:I|my|me)\b(?= (?:will|can|would|think|find))/.test(words), 'no first-person voice');
});

test('the maths shorthand follows the rules', () => {
  const shorthand = [...SOURCE.matchAll(/\{m:((?:[^{}]|\{[^{}]*\})*)\}/g)].map((found) => found[1]);
  assert.ok(shorthand.length > 600, `the page uses the maths shorthand (found ${shorthand.length})`);
  for (const text of shorthand) {
    assert.ok(text.length <= 110, `at most 110 characters: ${text}`);
    assert.ok(!/!=/.test(text), `no "!=" (a factorial is written "n! ="): ${text}`);
    assert.ok(!/&[a-z]+;/.test(text), `no HTML entity inside the shorthand: ${text}`);
    for (const equation of text.split(/[,;]/)) {
      const sides = equation.split('=');
      if (sides.length === 2) assert.notEqual(sides[0].trim(), sides[1].trim(), `no tautology: ${text}`);
    }
  }
  assert.ok(!/(data-why|data-if)="[^"]*\{m:/.test(SOURCE), 'no shorthand inside an attribute');
  assert.ok(!/(data-why|data-if)="[^"]*>/.test(SOURCE), 'no ">" inside an attribute');
});

test('the figures are drawn from the functions they name, and the question figure does not give the answer', () => {
  assert.deepEqual(Object.keys(FIGURES).sort(), ['reduction-formulae-sine-powers', 'reduction-formulae-tan-area']);
  assert.deepEqual(SINE_POWERS, [2, 4, 8]);
  // the picture is 720 by 440 with the margins 64, 48, 44 and 52
  const pixels = (xmin, xmax, ymin, ymax) => ({
    x: (value) => 64 + ((value - xmin) / (xmax - xmin)) * (720 - 64 - 48),
    y: (value) => 44 + (440 - 44 - 52) - ((value - ymin) / (ymax - ymin)) * (440 - 44 - 52),
    graphX: (pixel) => xmin + ((pixel - 64) / (720 - 64 - 48)) * (xmax - xmin),
    unitX: (720 - 64 - 48) / (xmax - xmin),
    unitY: (440 - 44 - 52) / (ymax - ymin),
  });
  const curvePaths = (svg) => [...svg.matchAll(/<path class="(curve[a-z-]*)" d="([^"]+)"/g)].map((found) => ({ className: found[1], points: [...found[2].matchAll(/[ML]([\d.]+) ([\d.]+)/g)].map((point) => [Number(point[1]), Number(point[2])]) }));
  const dots = (svg) => [...svg.matchAll(/<circle class="pt" cx="([\d.]+)" cy="([\d.]+)"/g)].map((found) => [Number(found[1]), Number(found[2])]);
  const descOf = (svg) => /<desc[^>]*>([^<]*)<\/desc>/.exec(svg)[1];
  const titleOf = (svg) => /<title[^>]*>([^<]*)<\/title>/.exec(svg)[1];
  const drawnFrom = (svg, scale, functions) => {
    const paths = curvePaths(svg);
    assert.equal(paths.length, functions.length, 'the number of curves drawn');
    for (const [index, path] of paths.entries()) {
      assert.ok(path.points.length > 50, 'a smooth curve');
      assert.ok(path.points.filter((_, at) => at % 10 === 0).every(([pixelX, pixelY]) => Math.abs(pixelY - scale.y(functions[index](scale.graphX(pixelX)))) < 0.2), `curve ${index} is drawn from its function`);
    }
    return paths;
  };
  const first = FIGURES['reduction-formulae-sine-powers']();
  assert.match(first, /role="img" aria-labelledby="reduction-formulae-sine-powers-t reduction-formulae-sine-powers-d"/);
  const firstScale = pixels(-0.3, 1.9, -0.2, 1.2);
  const firstPaths = drawnFrom(first, firstScale, SINE_POWERS.map(sinePower));
  assert.deepEqual(firstPaths.map((path) => path.className), ['curve', 'curve-b', 'curve-c']);
  const firstDots = dots(first);
  assert.equal(firstDots.length, 1);
  assert.ok(Math.abs(firstDots[0][0] - firstScale.x(PI / 2)) < 0.01 && Math.abs(firstDots[0][1] - firstScale.y(1)) < 0.01, 'the dot is at (pi/2, 1)');
  for (const power of SINE_POWERS) assert.ok(close(sinePower(power)(PI / 2), 1), `sin^${power} reaches 1 at pi/2`);
  assert.ok(S(2) > S(4) && S(4) > S(8), 'the areas fall as the power rises, as the description says');
  for (const stated of ['solid curve, sin squared x', 'dashed curve, sin to the fourth x', 'dotted curve, sin to the eighth x']) assert.ok(descOf(first).includes(stated), stated);

  const second = FIGURES['reduction-formulae-tan-area']();
  const secondScale = pixels(-0.2, 1.2, -0.2, 1.2);
  drawnFrom(second, secondScale, [tanSixth]);
  const secondDots = dots(second);
  assert.equal(secondDots.length, 1);
  assert.ok(Math.abs(secondDots[0][0] - secondScale.x(PI / 4)) < 0.01 && Math.abs(secondDots[0][1] - secondScale.y(1)) < 0.01, 'the dot is at (pi/4, 1)');
  // the shaded region has the area of the integral: shoelace formula in pixels, then back to graph units
  const polygon = /<polygon class="shade" points="([^"]+)"/.exec(second)[1].split(' ').map((pair) => pair.split(',').map(Number));
  let twiceArea = 0;
  polygon.forEach(([pixelX, pixelY], at) => { const [nextX, nextY] = polygon[(at + 1) % polygon.length]; twiceArea += pixelX * nextY - nextX * pixelY; });
  const shadedArea = Math.abs(twiceArea) / 2 / (secondScale.unitX * secondScale.unitY);
  assert.ok(Math.abs(shadedArea - T(6)) < 0.002, `the shaded area ${shadedArea} is the integral ${T(6)}`);
  const questionWords = `${titleOf(second)} ${descOf(second)}`;
  assert.doesNotMatch(questionWords, /0\.08|13|area is|\bT_6\b|integral of/i, 'the question figure does not give the answer');
  for (const id of Object.keys(FIGURES)) assert.equal((SOURCE.match(new RegExp(`\\{fig:${id}\\}`, 'g')) ?? []).length, 1, `the page places ${id} once`);
  const areaQuestion = find('find the area to 3 decimal places');
  assert.ok(areaQuestion.block.includes('{fig:reduction-formulae-tan-area}') && areaQuestion.block.includes('figure class="figure qfig"'), 'the question figure sits inside its question');
  const figures = readFileSync(join(ROOT, 'src', 'book', 'further', 'figures', 'reduction-formulae.mjs'), 'utf8');
  assert.ok(/^[\x00-\x7f]*$/.test(figures), 'the figures file is plain ASCII'); // eslint-disable-line no-control-regex
});

test('the page builds on parts, substitution and induction, and the topic row is in place', () => {
  const firstKeyBox = /<div class="key">([\s\S]*?)<\/div>/.exec(SOURCE)[1];
  assert.deepEqual([...firstKeyBox.matchAll(/href="([^"]*)"/g)].map((found) => found[1]), ['../a-level/integration-parts.html', '../a-level/integration-substitution.html', 'induction.html', 'induction-further.html']);
  const topics = readFileSync(join(ROOT, 'src', 'book', 'further', 'topics.mjs'), 'utf8');
  assert.match(topics, /t\('reduction-formulae', 'Reduction formulae', 'calculus', 3, \['al:integration-parts', 'al:integration-substitution', 'induction', 'induction-further'\]/);
  const extras = readFileSync(join(ROOT, 'src', 'book', 'further', 'topics', 'reduction-formulae.mjs'), 'utf8');
  assert.ok(/^[\x00-\x7f]*$/.test(extras), 'the extras file is plain ASCII'); // eslint-disable-line no-control-regex
  assert.match(extras, /reduction formula/);
  assert.ok(SOURCE.includes('data-checklist="reduction-formulae"') && SOURCE.includes('data-topic="reduction-formulae"'));
});
