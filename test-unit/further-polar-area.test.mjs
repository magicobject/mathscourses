// Checks for the Further Pure "Area in polar coordinates" page (src/pages/courses/further-pure/polar-area.html) that a general test cannot make.
//
// Every typed answer is worked out again here from the equation PRINTED in the question, by a small calculator written for this file (it
// reads the page's maths shorthand), and never by the rule the page teaches (the page integrates by hand; this file integrates by Simpson's rule):
//   - the area bounded by a curve and two half-lines is half the integral of r squared, summed numerically;
//   - the petals, loops and whole curves are found by looking for the sign changes of r (a petal is a stretch of the turn where r is positive,
//     an inner loop a stretch where r is negative), and the meeting angles of two curves by looking for a sign change of their difference;
//   - a region "inside one curve and outside another" or "inside both" is found ray by ray: along each ray from the pole the region is the
//     stretch between the two radii, so its area is half the integral of the difference of the squares (or of the smaller square);
//   - the exact values the page quotes (pi, 3 pi over 2, 5 pi over 4, 2 pi over 3 plus root 3 over 4 ...) are checked against the numbers.
// So a wrong key cannot agree with itself. Every wrong answer that has its own message is shown to be the value its named slip gives (the
// half left out, r not squared, the wrong limits, one petal for the whole rose ...), every number a message quotes is one of the question's
// own values, no wrong answer is also a right one, and every multiple-choice question has exactly one right option with no two options
// secretly the same. The shaded regions in the figures are measured (shoelace formula) and must have the area the page says they have.
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { join } from 'node:path';
import { matches } from '../public/js/book-answer.mjs';
import { FIGURES, CURVES, BOXES, SLICE, CHORD } from '../src/book/further/figures/polar-area.mjs';
import { withoutPushIt } from './support/further-push-it.mjs';

const ROOT = join(import.meta.dirname, '..');
const SOURCE = withoutPushIt(readFileSync(join(ROOT, 'src', 'pages', 'courses', 'further-pure', 'polar-area.html'), 'utf8')); // the optional "Push it!" questions are checked in further-push-it.test.mjs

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
    solution: plain(/<div class="solution">([\s\S]*?)<\/div>/.exec(block)?.[1] ?? ''),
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

// ---- a small calculator for the page's maths shorthand: numbers, theta, pi, e, + - * / ^, brackets, frac, sqrt, sin, cos, with sin^2(x) ----
const NAMES = ['theta', 'sqrt', 'frac', 'sin', 'cos', 'pi'];
const LETTERS = ['a', 'e', 'n'];
const FUNCTIONS = { sqrt: Math.sqrt, sin: Math.sin, cos: Math.cos };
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
        if (name) { tokens.push({ kind: 'name', value: name }); remaining = remaining.slice(name.length); } else if (LETTERS.includes(remaining[0])) { tokens.push({ kind: 'name', value: remaining[0] }); remaining = remaining.slice(1); } else throw new Error(`unreadable "${remaining}" in ${source}`);
      }
      at += word[0].length;
      continue;
    }
    if ('+-*/^(),'.includes(rest[0])) { tokens.push({ kind: 'symbol', value: rest[0] }); at += 1; continue; }
    throw new Error(`unreadable "${rest.slice(0, 6)}" in ${source}`);
  }
  return tokens;
}
/** Turns the shorthand into a function of an environment { theta }. */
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
    const exponent = exponentAtom();
    return (env) => base(env) ** exponent(env);
  }
  function exponentAtom() {
    if (isSymbol('-')) { position += 1; const inner = exponentAtom(); return (env) => -inner(env); }
    return atom();
  }
  function atom() {
    const token = tokens[position];
    position += 1;
    assert.ok(token, `the expression ends too soon: ${source}`);
    if (token.kind === 'number') return () => token.value;
    if (token.kind === 'symbol' && token.value === '(') { const inner = expression(); expectSymbol(')'); return inner; }
    assert.equal(token.kind, 'name', `unexpected "${token.value}" in ${source}`);
    if (token.value === 'theta') return (env) => { assert.ok(env.theta !== undefined, `theta has no value in ${source}`); return env.theta; };
    if (token.value === 'pi') return () => Math.PI;
    if (token.value === 'e') return () => Math.E;
    if (token.value === 'frac') {
      expectSymbol('(');
      const numerator = expression();
      expectSymbol(',');
      const denominator = expression();
      expectSymbol(')');
      return (env) => numerator(env) / denominator(env);
    }
    const apply = FUNCTIONS[token.value];
    assert.ok(apply, `unknown name ${token.value} in ${source}`);
    let power = 1;
    if (isSymbol('^')) { position += 1; power = peek().value; position += 1; }
    expectSymbol('(');
    const argument = expression();
    expectSymbol(')');
    return (env) => apply(argument(env)) ** power;
  }
  const whole = expression();
  assert.equal(position, tokens.length, `unread tokens in ${source}`);
  return whole;
}
/** A number written in the shorthand (such as frac(5pi, 6) or sqrt(3)). */
const constant = (source) => compile(source)({});
/** The curve r = f(theta), given as the right-hand side only. */
const curveOf = (source) => { const compiled = compile(source); return (theta) => compiled({ theta }); };

const TURN = 2 * Math.PI;
const close = (a, b, tolerance = 1e-9) => Math.abs(a - b) <= tolerance * (1 + Math.abs(a) + Math.abs(b));
const roundTo3 = (value) => Math.round(value * 1000) / 1000;
/** The value written to 3 decimal places is never one of those that a hair of rounding could change. */
const isAwayFromRoundingEdge = (value) => Math.abs(((Math.abs(value) * 1000) % 1) - 0.5) > 0.05;
const keyNumber = (key) => { const found = /^(-?[\d.]+)(?:\/(\d+))?$/.exec(key); assert.ok(found, `not a plain number or fraction: ${key}`); return Number(found[1]) / Number(found[2] ?? 1); };
const onlyKey = (question) => { const values = question.keys.map(keyNumber); assert.ok(values.every((value) => close(value, values[0], 1e-9)), `${readableText(question)}: the keys are not all the same number`); return values[0]; };

// ---- numerics ----
/** Simpson's rule. */
function simpson(fn, from, to, steps = 200000) {
  const width = (to - from) / steps;
  let sum = fn(from) + fn(to);
  for (let step = 1; step < steps; step += 1) sum += fn(from + step * width) * (step % 2 ? 4 : 2);
  return (sum * width) / 3;
}
const halfSquare = (curve, from, to) => 0.5 * simpson((theta) => curve(theta) ** 2, from, to, 20000);
const notNegative = (curve) => (theta) => Math.max(curve(theta), 0);
/** Where fn changes sign between lo and hi (each change found to 1e-12 by halving). */
function rootsOf(fn, lo, hi) {
  const roots = [];
  const steps = 20000;
  let previous = fn(lo);
  for (let step = 1; step <= steps; step += 1) {
    const theta = lo + ((hi - lo) * step) / steps;
    const value = fn(theta);
    if (previous === 0) roots.push(theta - (hi - lo) / steps);
    else if (previous * value < 0) {
      let low = theta - (hi - lo) / steps;
      let high = theta;
      for (let halving = 0; halving < 60; halving += 1) { const middle = (low + high) / 2; if (fn(low) * fn(middle) <= 0) high = middle; else low = middle; }
      roots.push((low + high) / 2);
    }
    previous = value;
  }
  return roots;
}
/** The stretches [from, to] of one turn where sign * r is positive. A stretch that runs through theta = 0 is joined up. */
function stretchesOf(curve, sign) {
  const edges = [0, ...rootsOf(curve, 0, TURN), TURN];
  const found = [];
  for (let index = 0; index + 1 < edges.length; index += 1) if (sign * curve((edges[index] + edges[index + 1]) / 2) > 1e-9) found.push([edges[index], edges[index + 1]]);
  if (found.length > 1 && found[0][0] === 0 && found.at(-1)[1] === TURN) { const first = found.shift(); found[found.length - 1] = [found.at(-1)[0], first[1] + TURN]; }
  return found;
}
const sumOver = (curve, stretches) => stretches.reduce((total, [from, to]) => total + halfSquare(curve, from, to), 0);
/** The area enclosed by r = f(theta) drawn for r >= 0. */
const wholeArea = (curve) => sumOver(curve, stretchesOf(curve, 1));
/** The area of one petal (or of the one stretch where r > 0). */
const onePetal = (curve) => { const [first] = stretchesOf(curve, 1); return halfSquare(curve, first[0], first[1]); };
const petalCount = (curve) => stretchesOf(curve, 1).length;
/** The area of the loop traced where r < 0. */
const negativeLoop = (curve) => { const loops = stretchesOf(curve, -1); assert.equal(loops.length, 1, 'one stretch of negative r'); return sumOver(curve, loops); };
/** Half the integral of r squared over a whole turn, with the negative stretches counted too. */
const wholeTurn = (curve) => halfSquare(curve, 0, TURN);
/** Ray by ray: inside F and outside G, and inside both. */
const outsideArea = (outer, inner) => 0.5 * simpson((theta) => Math.max(0, notNegative(outer)(theta) ** 2 - notNegative(inner)(theta) ** 2), 0, TURN);
const bothArea = (first, second) => 0.5 * simpson((theta) => Math.min(notNegative(first)(theta), notNegative(second)(theta)) ** 2, 0, TURN);
/** The squared-difference slip: half the integral of (F - G) squared over the angles where F is the outer curve. */
const squaredDifference = (outer, inner) => 0.5 * simpson((theta) => (notNegative(outer)(theta) > notNegative(inner)(theta) ? (outer(theta) - inner(theta)) ** 2 : 0), 0, TURN);
const amplitude = (curve, from, to) => Math.max(...Array.from({ length: 2001 }, (_, step) => Math.abs(curve(from + ((to - from) * step) / 2000))));

// ---- the kinds of typed question ----
const END = '(?: It equals \\{m:k pi\\}\\. Find \\{m:k\\}\\. Type a fraction such as TYPED or a decimal\\.| Give your answer to 3 decimal places\\.| Type only the number\\.)$';
const PATTERNS = {
  sector: /^A sector of a circle has radius \{m:(\d+)\} and angle \{m:frac\(pi, (\d+)\)\} radians\. Its area is \{m:k pi\}\. Find \{m:k\}\. Type only the number\.$/,
  integral: /^Work out \{m:int\((.+?), (.+?)\) (.+?) ?d theta\}\./,
  identity: /^\{m:(\d*)(cos|sin)\^2\(theta\)=a\+b cos\(2theta\)\}\. Find \{m:b\}\./,
  rAtAngle: /^The curve is \{m:r=(.+?)\}\. Find \{m:r\} when \{m:theta=(.+?)\}\. Type only the number\.$/,
  firstPole: /^The curve \{m:r=(.+?)\} first reaches the pole at \{m:theta=frac\(pi, k\)\}, for \{m:theta>0\}\. Find \{m:k\}\. Type only the number\.$/,
  poleTwoPi: /^The curve \{m:r=(.+?)\} passes through the pole at \{m:theta=frac\(2pi, k\)\}, for \{m:0<theta<pi\}\. Find \{m:k\}\. Type only the number\.$/,
  meet: /^The curves \{m:r=(.+?)\} and \{m:r=(.+?)\} meet at a point with \{m:0<theta<(frac\(pi, 2\)|pi)\}\. Then \{m:theta=frac\((\d*)pi, k\)\}\. Find \{m:k\}\. Type only the number\.$/,
  negativeStretch: /^For the curve \{m:r=(.+?)\}, \{m:r\} is negative when \{m:frac\((\d+)pi, (\d+)\)<theta<frac\(k pi, \3\)\}\. Find \{m:k\}\. Type only the number\.$/,
  petalCount: /^How many petals does the curve \{m:r=(.+?)\} have, for \{m:r>=0\}\? Type only the number\.$/,
  bounded: new RegExp(`^Find the area of the region bounded by the curve \\{m:r=(.+?)\\} and the half-lines \\{m:theta=(.+?)\\} and \\{m:theta=(.+?)\\}\\.${END}`),
  whole: new RegExp(`^Find the area enclosed by the curve \\{m:r=(.+?)\\}, drawn for \\{m:r>=0\\}\\.${END}`),
  petal: new RegExp(`^Find the area of one petal of the curve \\{m:r=(.+?)\\}, drawn for \\{m:r>=0\\}\\.${END}`),
  outside: new RegExp(`^Find the area of the region inside the curve \\{m:r=(.+?)\\} and outside the curve \\{m:r=(.+?)\\}\\.${END}`),
  both: new RegExp(`^Find the area of the region inside both the curve \\{m:r=(.+?)\\} and the curve \\{m:r=(.+?)\\}\\.${END}`),
  innerLoop: new RegExp(`^Find the area of the inner loop of the curve \\{m:r=(.+?)\\}\\.${END}`),
  betweenLoops: new RegExp(`^Find the area of the region between the outer loop and the inner loop of the curve \\{m:r=(.+?)\\}\\.${END}`),
  lune: /^The picture shows the cardioid \{m:r=(.+?)\} and the circle \{m:r=(.+?)\}\. Find the area of the shaded region\. It equals \{m:k pi\}\./,
  lineCut: new RegExp(`^Find the area of the region inside the circle \\{m:r=(\\d+)cos\\(theta\\)\\} and to the right of the line \\{m:x=(\\d+)\\}\\.${END}`),
  exactInnerLoop: /^The area of the inner loop of the curve \{m:r=(.+?)\} is \{m:(.+?)-frac\(k sqrt\(3\), 2\)\}\. Find \{m:k\}\. Type only the number\.$/,
  spiralScale: /^The area of the region bounded by the curve \{m:r=a theta\} and the half-lines \{m:theta=0\} and \{m:theta=(.+?)\} is \{m:(.+?)\}\. Find \{m:a\}, where \{m:a>0\}\. Type only the number\.$/,
  spiralLimit: /^The area of the region bounded by the curve \{m:r=theta\} and the half-lines \{m:theta=0\} and \{m:theta=beta\} is \{m:(.+?)\}\. Find \{m:beta\}\. Type only the number\.$/,
  sectorAngle: /^The area of the region bounded by the curve \{m:r=(\d+)\} and the half-lines \{m:theta=0\} and \{m:theta=frac\(pi, k\)\} is \{m:(.+?)\}\. Find \{m:k\}\. Type only the number\.$/,
  cardioidScale: /^The cardioid \{m:r=a\(1\+cos\(theta\)\)\} encloses an area of \{m:(.+?)\}, where \{m:a>0\}\. Find \{m:a\}\. Type only the number\.$/,
  roseScale: /^The curve \{m:r=a cos\(3theta\)\}, drawn for \{m:r>=0\}, encloses an area of \{m:(.+?)\}, where \{m:a>0\}\. Find \{m:a\}\. Type only the number\.$/,
  roseFromPetal: /^One petal of the curve \{m:r=(\d+)cos\(n theta\)\}, drawn for \{m:r>=0\}, has area \{m:(.+?)\}\. Find \{m:n\}\. Type only the number\.$/,
  lemniscatePole: /^The curve \{m:r\^2=(.+?)\}, with \{m:r>=0\}, reaches the pole at \{m:theta=frac\(pi, k\)\}, for \{m:0<theta<frac\(pi, 2\)\}\. Find \{m:k\}\. Type only the number\.$/,
  lemniscateSlice: /^The curve \{m:r\^2=(.+?)\}, with \{m:r>=0\}, is a single loop for \{m:-frac\(pi, 4\)<=theta<=frac\(pi, 4\)\}\. Find the area of the part of the loop between \{m:theta=0\} and \{m:theta=(.+?)\}\. Give your answer to 3 decimal places\.$/,
  lemniscateHalve: /^The curve \{m:r\^2=(.+?)\}, with \{m:r>=0\}, is a single loop for \{m:-frac\(pi, 4\)<=theta<=frac\(pi, 4\)\}\. The half-line \{m:theta=frac\(pi, k\)\} divides the part of the loop above the initial line into two regions of equal area\. Find \{m:k\}\. Type only the number\.$/,
  readRose: /^The curve in the picture is \{m:r=a cos\(n theta\)\}, drawn for \{m:r>=0\}\. The region it encloses has area \{m:k pi\}\. Find \{m:k\}\. Type only the number\.$/,
};
const matchPattern = (question) => {
  const text = readableText(question);
  for (const [name, pattern] of Object.entries(PATTERNS)) { const found = pattern.exec(text); if (found) return { name, found }; }
  return null;
};
const kindOf = new Map(typed.map((question) => [question, matchPattern(question)]));
const ofKind = (name) => typed.filter((question) => kindOf.get(question)?.name === name);
const unmatched = typed.filter((question) => !kindOf.get(question));

/** What the answer is asked in: a multiple of pi ("It equals k pi"), 3 decimal places, or a plain number. */
const unitOf = (question) => { const text = readableText(question); return text.includes('It equals {m:k pi}') ? Math.PI : text.includes('3 decimal places') ? 'places' : 1; };

// every answer, by kind. The slips are the values the wrong answers on the page are made of, in the unit the question asks in.
const SLIPS = new Map();
const note = (question, values) => SLIPS.set(question, [...(SLIPS.get(question) ?? []), ...values]);
/** Checks a question about an area and notes its slips (areas, in the same units as `area`). */
function areaQuestion(question, area, slipAreas) {
  const unit = unitOf(question);
  if (unit === 'places') {
    assert.ok(Math.abs(onlyKey(question) - roundTo3(area)) < 1e-9, `${readableText(question)}: key ${question.keys[0]}, value ${area}`);
    assert.ok(isAwayFromRoundingEdge(area), `${readableText(question)}: ${area} is too close to a rounding edge`);
    assert.ok(question.solution.includes(roundTo3(area).toFixed(3)), `${readableText(question)}: the solution states ${roundTo3(area).toFixed(3)}`);
    note(question, slipAreas);
  } else {
    assert.ok(close(onlyKey(question), area / unit, 1e-6), `${readableText(question)}: key ${question.keys[0]}, value ${area / unit}`);
    note(question, slipAreas.map((slip) => slip / unit));
  }
}

test('every area bounded by a curve and two half-lines is half the integral of r squared between the printed angles', () => {
  const questions = ofKind('bounded');
  assert.ok(questions.length >= 15, `${questions.length} questions`);
  for (const question of questions) {
    const [, equation, fromText, toText] = kindOf.get(question).found;
    const curve = curveOf(equation);
    const [from, to] = [constant(fromText), constant(toText)];
    const area = halfSquare(curve, from, to);
    const halfOfR = 0.5 * simpson(curve, from, to, 20000);
    const slips = [2 * area, halfOfR, amplitude(curve, from, to) ** 2 * (to - from), halfSquare(curve, from, (from + to) / 2), area / 2];
    areaQuestion(question, area, slips);
  }
  // some areas the page quotes exactly
  assert.ok(close(halfSquare((theta) => theta, 0, Math.PI), Math.PI ** 3 / 6, 1e-9));
  assert.ok(close(halfSquare((theta) => theta / 2, 0, Math.PI), Math.PI ** 3 / 24, 1e-9), 'the spiral drawn in the first figure');
});

test('every area enclosed by a curve drawn for r >= 0 is the area of its stretches where r is positive', () => {
  const questions = ofKind('whole');
  assert.ok(questions.length >= 9, `${questions.length} questions`);
  for (const question of questions) {
    const curve = curveOf(kindOf.get(question).found[1]);
    const area = wholeArea(curve);
    areaQuestion(question, area, [2 * area, wholeTurn(curve), area / petalCount(curve), area / 2]);
  }
});

test('every area of one petal is the area of one stretch where r is positive', () => {
  const questions = ofKind('petal');
  assert.equal(questions.length, 3);
  for (const question of questions) {
    const curve = curveOf(kindOf.get(question).found[1]);
    const area = onePetal(curve);
    assert.ok(close(area * petalCount(curve), wholeArea(curve), 1e-6), 'the petals are all the same size');
    areaQuestion(question, area, [2 * area, area / 2, wholeArea(curve)]);
  }
});

test('every region inside one curve and outside another is found ray by ray', () => {
  const questions = ofKind('outside');
  assert.equal(questions.length, 4);
  for (const question of questions) {
    const [, outerText, innerText] = kindOf.get(question).found;
    const [outer, inner] = [curveOf(outerText), curveOf(innerText)];
    const area = outsideArea(outer, inner);
    areaQuestion(question, area, [2 * area, squaredDifference(outer, inner), 0.5 * simpson((theta) => notNegative(outer)(theta) ** 2 - notNegative(inner)(theta) ** 2, 0, TURN)]);
  }
});

test('every region inside two curves at once is found ray by ray', () => {
  const questions = ofKind('both');
  assert.equal(questions.length, 3);
  for (const question of questions) {
    const [, firstText, secondText] = kindOf.get(question).found;
    const [first, second] = [curveOf(firstText), curveOf(secondText)];
    const area = bothArea(first, second);
    areaQuestion(question, area, [2 * area, wholeArea(first) / 2, wholeArea(second), wholeArea(second) / 2]);
  }
});

test('every inner loop is the area traced where r is negative, and every region between the loops is the outer loop less the inner loop', () => {
  const inner = ofKind('innerLoop');
  const between = ofKind('betweenLoops');
  assert.equal(inner.length, 2);
  assert.equal(between.length, 2);
  for (const question of inner) {
    const curve = curveOf(kindOf.get(question).found[1]);
    const loop = negativeLoop(curve);
    areaQuestion(question, loop, [2 * loop, wholeArea(curve)]);
  }
  for (const question of between) {
    const curve = curveOf(kindOf.get(question).found[1]);
    const outerLoop = wholeArea(curve);
    areaQuestion(question, outerLoop - negativeLoop(curve), [outerLoop + negativeLoop(curve), outerLoop]);
    assert.ok(close(outerLoop + negativeLoop(curve), wholeTurn(curve), 1e-6), 'a whole turn counts both loops');
  }
});

test('the picture question and the line question have the exact areas the page gives', () => {
  const [lune] = ofKind('lune');
  const [cardioidText, circleText] = kindOf.get(lune).found.slice(1);
  const [cardioid, circle] = [curveOf(cardioidText), curveOf(circleText)];
  areaQuestion(lune, outsideArea(circle, cardioid), [bothArea(circle, cardioid), wholeArea(circle)]);
  assert.ok(close(outsideArea(circle, cardioid), Math.PI, 1e-6), 'the shaded region is pi');
  assert.ok(close(bothArea(circle, cardioid), (5 * Math.PI) / 4, 1e-6), 'the region inside both is 5 pi over 4');
  // the circle r = D cos(theta) (centre (D/2, 0), radius D/2) to the right of x = c: a Cartesian integral,
  // with x = D/2 + (D/2) sin(u) so that the root disappears
  const [line] = ofKind('lineCut');
  const [diameter, lineX] = kindOf.get(line).found.slice(1, 3).map(Number);
  const half = diameter / 2;
  const cartesian = simpson((u) => 2 * half ** 2 * Math.cos(u) ** 2, Math.asin((lineX - half) / half), Math.PI / 2);
  const triangle = lineX * Math.sqrt(lineX * (diameter - lineX));
  areaQuestion(line, cartesian, [2 * cartesian, cartesian + triangle]);
  assert.ok(close(cartesian, (4 * Math.PI) / 3 - Math.sqrt(3), 1e-8));
  // the worked example's circle r = 2cos(theta) to the right of x = 1/2
  assert.ok(close(simpson((u) => 2 * Math.cos(u) ** 2, Math.asin(-0.5), Math.PI / 2), (2 * Math.PI) / 3 + Math.sqrt(3) / 4, 1e-8));
  note(line, [triangle]);
});

test('the exact results the lessons quote are true', () => {
  const near = (value, expected, label) => assert.ok(close(value, expected, 1e-6), `${label}: ${value} against ${expected}`);
  near(wholeArea(curveOf('1+cos(theta)')), (3 * Math.PI) / 2, 'cardioid');
  near(wholeArea(curveOf('1+2cos(theta)')), 2 * Math.PI + (3 * Math.sqrt(3)) / 2, 'outer loop');
  near(negativeLoop(curveOf('1+2cos(theta)')), Math.PI - (3 * Math.sqrt(3)) / 2, 'inner loop');
  near(wholeArea(curveOf('1+2cos(theta)')) - negativeLoop(curveOf('1+2cos(theta)')), Math.PI + 3 * Math.sqrt(3), 'between the loops');
  near(onePetal(curveOf('2cos(3theta)')), Math.PI / 3, 'petal');
  near(wholeArea(curveOf('2cos(3theta)')), Math.PI, 'rose');
  near(outsideArea(curveOf('2+2cos(theta)'), curveOf('2')), 8 + Math.PI, 'cardioid outside the circle');
  near(bothArea(curveOf('2cos(theta)'), curveOf('2sin(theta)')), Math.PI / 2 - 1, 'the lens');
  near(bothArea(curveOf('1+cos(theta)'), curveOf('3cos(theta)')), (5 * Math.PI) / 4, 'cardioid and circle');
  // the exam part: the 3 petals of r = 6 sin(3 theta) outside the circle r = 3
  near(outsideArea(curveOf('6sin(3theta)'), curveOf('3')), 3 * Math.PI + (9 * Math.sqrt(3)) / 2, 'rose outside the circle');
  // the worked example on a curve given as r squared: the loop of r squared = 4 cos(2 theta) has area 2
  near(0.5 * simpson((theta) => 4 * Math.cos(2 * theta), -Math.PI / 4, Math.PI / 4), 2, 'the loop of r squared = 4cos(2 theta)');
  // the exam question on the scaled limacon
  near(wholeArea(curveOf('4+8cos(theta)')), 32 * Math.PI + 24 * Math.sqrt(3), 'scaled outer loop');
  near(negativeLoop(curveOf('4+8cos(theta)')), 16 * Math.PI - 24 * Math.sqrt(3), 'scaled inner loop');
  near(wholeArea(curveOf('4+8cos(theta)')) - negativeLoop(curveOf('4+8cos(theta)')), 16 * Math.PI + 48 * Math.sqrt(3), 'scaled region between');
  near(wholeArea(curveOf('frac(1, 2)+cos(theta)')), Math.PI / 2 + (3 * Math.sqrt(3)) / 8, 'half-size outer loop');
  // the exam question on the loop of r squared = 8 cos(2 theta): the area of the loop and of the slice from 0 to pi over 6
  near(halfSquare((theta) => Math.sqrt(Math.max(0, 8 * Math.cos(2 * theta))), -Math.PI / 4, Math.PI / 4), 4, 'lemniscate loop');
  near(halfSquare((theta) => Math.sqrt(Math.max(0, 8 * Math.cos(2 * theta))), 0, Math.PI / 6), Math.sqrt(3), 'lemniscate slice');
});

test('every area a lesson quotes after "about" is the number its printed exact value gives', () => {
  const unreadable = [];
  let checked = 0;
  // a long equation is cut into several {m:} pieces, so the run of pieces just before "about" is joined up again
  for (const found of SOURCE.matchAll(/((?:\{m:[^{}]+\}\s*)+)[^{}]{0,60}?about (\d+\.\d+)/g)) {
    const joined = [...found[1].matchAll(/\{m:([^{}]+)\}/g)].map((piece) => piece[1]).join('');
    const exact = joined.split('=').at(-1);
    let value;
    try { value = constant(exact); } catch { unreadable.push(joined); continue; }
    assert.equal(roundTo3(value).toFixed(3), found[2], `${joined} is about ${found[2]}`);
    checked += 1;
  }
  assert.deepEqual(unreadable, []);
  assert.ok(checked >= 10, `${checked} quoted values checked`);
});

test('every angle where a curve reaches the pole or two curves meet is found by looking for a sign change', () => {
  for (const question of ofKind('firstPole')) {
    const roots = rootsOf(curveOf(kindOf.get(question).found[1]), 1e-6, 2);
    const k = onlyKey(question);
    assert.ok(close(roots[0], Math.PI / k, 1e-6), readableText(question));
    note(question, [k / 2, 2 * k]);
  }
  assert.equal(ofKind('firstPole').length, 2);
  for (const question of ofKind('poleTwoPi')) {
    const roots = rootsOf(curveOf(kindOf.get(question).found[1]), 1e-6, Math.PI - 1e-6);
    assert.equal(roots.length, 1);
    assert.ok(close((2 * Math.PI) / roots[0], onlyKey(question), 1e-6), readableText(question));
    note(question, [(2 * Math.PI) / Math.PI, (2 * Math.PI) / (Math.PI / 3)]);
  }
  assert.equal(ofKind('poleTwoPi').length, 1);
  const slipAngles = new Map([
    ['4cos(theta)|2', [Math.acos(Math.sqrt(3) / 2), Math.acos(Math.SQRT1_2)]],
    ['2sin(theta)|1', [Math.asin(Math.sqrt(3) / 2), Math.asin(1)]],
    ['3(1+cos(theta))|3', [Math.acos(0.5), Math.PI]],
    ['2(1+cos(theta))|1', [Math.acos(0), Math.acos(0.5)]],
    ['5(1+cos(theta))|frac(5, 2)', [Math.acos(0.5), Math.PI]],
  ]);
  const meets = ofKind('meet');
  assert.equal(meets.length, 5);
  for (const question of meets) {
    const [, firstText, secondText, boundText, multipleText] = kindOf.get(question).found;
    const multiple = Number(multipleText || 1) * Math.PI;
    const [first, second] = [curveOf(firstText), curveOf(secondText)];
    const bound = boundText === 'pi' ? Math.PI : Math.PI / 2;
    const roots = rootsOf((theta) => first(theta) - second(theta), 1e-6, bound - 1e-6);
    assert.equal(roots.length, 1, `${firstText} meets ${secondText} once in the range`);
    assert.ok(close(multiple / roots[0], onlyKey(question), 1e-6), readableText(question));
    const angles = slipAngles.get(`${firstText}|${secondText}`);
    assert.ok(angles, `slips known for ${firstText} and ${secondText}`);
    note(question, angles.map((angle) => multiple / angle));
  }
  const [negative] = ofKind('negativeStretch');
  const [, negativeText, startMultiple, divisorText] = kindOf.get(negative).found;
  const curve = curveOf(negativeText);
  const divisor = Number(divisorText);
  const [[from, to]] = stretchesOf(curve, -1);
  assert.ok(close(from, (Number(startMultiple) * Math.PI) / divisor, 1e-6) && close(to / (Math.PI / divisor), onlyKey(negative), 1e-6), 'r is negative between the printed angle and k pi over the printed divisor');
  // the slip: stopping at pi, where the cosine is -1
  note(negative, [divisor]);
});

test('every number of petals is the number of stretches of a turn where r is positive', () => {
  const [question] = ofKind('petalCount');
  const curve = curveOf(kindOf.get(question).found[1]);
  assert.equal(onlyKey(question), petalCount(curve));
  note(question, [2 * petalCount(curve), amplitude(curve, 0, TURN)]);
});

test('the sector, the integrals and the identity questions are worked out numerically', () => {
  const [sector] = ofKind('sector');
  const [, radius, divisor] = kindOf.get(sector).found.map(Number);
  assert.ok(close(halfSquare(() => radius, 0, Math.PI / divisor) / Math.PI, onlyKey(sector), 1e-9));
  note(sector, [2 * onlyKey(sector), (0.5 * radius * (Math.PI / divisor)) / Math.PI]);
  const integrals = ofKind('integral');
  assert.equal(integrals.length, 3);
  for (const question of integrals) {
    const [, fromText, toText, body] = kindOf.get(question).found;
    const value = simpson(curveOf(body), constant(fromText), constant(toText), 20000);
    assert.ok(close(value / (unitOf(question) === Math.PI ? Math.PI : 1), onlyKey(question), 1e-6), readableText(question));
  }
  note(find('{m:int(0, 2) 3theta^2 d theta}'), [3 * 2 * 2, 3 * 2 ** 3]);
  note(find('{m:int(0, frac(pi, 2)) sin(2theta) d theta}'), [2, -1]);
  note(find('{m:int(0, pi) sin^2(theta)d theta}'), [1, 0]);
  const identities = ofKind('identity');
  assert.equal(identities.length, 2);
  for (const question of identities) {
    const [, coefficientText, trig] = kindOf.get(question).found;
    const coefficient = Number(coefficientText || 1);
    // sample the identity: c trig^2 = a + b cos(2 theta); a and b from two angles, then every other angle must agree
    const square = (theta) => coefficient * (trig === 'cos' ? Math.cos(theta) ** 2 : Math.sin(theta) ** 2);
    const a = (square(0) + square(Math.PI / 2)) / 2;
    const b = (square(0) - square(Math.PI / 2)) / 2;
    for (const theta of [0.3, 1.1, 2.4, 4.0]) assert.ok(close(square(theta), a + b * Math.cos(2 * theta), 1e-12));
    assert.equal(onlyKey(question), b);
    note(question, [-b, 2 * b]);
  }
  // r at a given angle
  for (const question of ofKind('rAtAngle')) {
    const [, equation, angleText] = kindOf.get(question).found;
    const curve = curveOf(equation);
    assert.ok(close(curve(constant(angleText)), onlyKey(question), 1e-9), readableText(question));
    note(question, [curve(0)]);
  }
  note(find('{m:r=5(1+cos(theta))}. Find {m:r} when'), [5 * Math.cos(Math.PI / 3)]);
});

test('the exact inner-loop k and the extra slips of the area questions are the values the named mistakes give', () => {
  const [question] = ofKind('exactInnerLoop');
  const [, loopCurveText, leadingText] = kindOf.get(question).found;
  const curve = curveOf(loopCurveText);
  const leading = constant(leadingText);
  const kOf = (area) => (2 * (leading - area)) / Math.sqrt(3);
  assert.ok(close(kOf(negativeLoop(curve)), onlyKey(question), 1e-6));
  const [from, to] = stretchesOf(curve, -1)[0];
  // the slip: dropping the 2cos(2 theta) term of r squared
  note(question, [kOf(0.5 * simpson((theta) => curve(theta) ** 2 - 2 * Math.cos(2 * theta), from, to, 20000)), 2 * onlyKey(question)]);
  const pi = Math.PI;
  const decimal = (fragments, slips) => { const target = find(...fragments); const unit = unitOf(target); note(target, slips.map((slip) => (unit === Math.PI ? slip / Math.PI : slip))); };
  decimal(['{m:r=3+sin(theta)}'], [0.5 * simpson((theta) => 9 + Math.sin(theta) ** 2, 0, pi / 2)]);
  decimal(['{m:r=2cos(theta)} and the half-lines {m:theta=0} and {m:theta=frac(pi, 4)}'], [0.5 * simpson(() => 2, 0, pi / 4)]);
  decimal(['{m:r=1+cos(theta)} and the half-lines {m:theta=frac(pi, 2)}'], [halfSquare(curveOf('1+cos(theta)'), pi / 2, pi) + Math.sin(pi / 2)]);
  decimal(['{m:r=1+sin(theta)}'], [0.5 * simpson((theta) => 2 + 2 * Math.sin(theta), 0, TURN)]);
  decimal(['{m:r=2(1+cos(theta))}, drawn for'], [0.5 * simpson((theta) => 4 * (2 + 2 * Math.cos(theta)), 0, TURN)]);
  decimal(['{m:r=4+cos(theta)}, drawn for'], [0.5 * simpson((theta) => 16 + 8 * Math.cos(theta), 0, TURN)]);
  // exam show-that: inside r = 9sin(theta) and outside r = 3(1+sin(theta)); they meet at pi/6 and 5pi/6, where r = 4.5, and the area is 9pi
  const bigCircle = curveOf('9sin(theta)');
  const sineCardioid = curveOf('3(1+sin(theta))');
  for (const meet of [pi / 6, (5 * pi) / 6]) assert.ok(close(bigCircle(meet), 4.5, 1e-12) && close(sineCardioid(meet), 4.5, 1e-12), 'the curves meet at r = 4.5');
  assert.ok(Math.abs(outsideArea(bigCircle, sineCardioid) - 9 * pi) < 1e-6, 'the area inside the circle and outside the cardioid is 9pi');
  assert.ok(Math.abs(simpson((theta) => 81 * Math.sin(theta) ** 2 - 9 * (1 + Math.sin(theta)) ** 2, pi / 6, pi / 2) - 9 * pi) < 1e-6, 'twice pi/6 to pi/2, as the solution works it');
  decimal(['{m:r=8(1+cos(theta))} and the half-lines'], [wholeArea(curveOf('8(1+cos(theta))')), halfSquare(curveOf('8(1+cos(theta))'), 0, pi) / 2]);
});

test('every unknown in a "find the number" question is the one that gives the stated area', () => {
  for (const question of ofKind('spiralScale')) {
    const [, limitText, targetText] = kindOf.get(question).found;
    const unitArea = halfSquare((theta) => theta, 0, constant(limitText));
    const target = constant(targetText);
    assert.ok(close(Math.sqrt(target / unitArea), onlyKey(question), 1e-6), readableText(question));
    note(question, [target / unitArea, Math.sqrt(target / (2 * unitArea))]);
  }
  assert.equal(ofKind('spiralScale').length, 2);
  const [beta] = ofKind('spiralLimit');
  const betaTarget = constant(kindOf.get(beta).found[1]);
  let [low, high] = [0, 10];
  for (let halving = 0; halving < 80; halving += 1) { const middle = (low + high) / 2; if (halfSquare((theta) => theta, 0, middle) < betaTarget) low = middle; else high = middle; }
  assert.ok(close(low, onlyKey(beta), 1e-6));
  note(beta, [low ** 3, low ** 3 / 3]);
  const [sectorAngle] = ofKind('sectorAngle');
  const radius = Number(kindOf.get(sectorAngle).found[1]);
  const sectorTarget = constant(kindOf.get(sectorAngle).found[2]);
  const angleK = (0.5 * radius ** 2 * Math.PI) / sectorTarget;
  assert.ok(close(halfSquare(() => radius, 0, Math.PI / angleK), sectorTarget, 1e-9));
  assert.equal(onlyKey(sectorAngle), angleK);
  // the slips: leaving out the half, and using r instead of r squared
  note(sectorAngle, [2 * angleK, (0.5 * radius * Math.PI) / sectorTarget]);
  const [cardioid] = ofKind('cardioidScale');
  const cardioidUnit = wholeArea(curveOf('1+cos(theta)'));
  const cardioidTarget = constant(kindOf.get(cardioid).found[1]);
  assert.ok(close(Math.sqrt(cardioidTarget / cardioidUnit), onlyKey(cardioid), 1e-6));
  note(cardioid, [cardioidTarget / cardioidUnit, Math.sqrt(cardioidTarget / (2 * cardioidUnit))]);
  const [rose] = ofKind('roseScale');
  const roseUnit = wholeArea(curveOf('cos(3theta)'));
  const roseTarget = constant(kindOf.get(rose).found[1]);
  assert.ok(close(Math.sqrt(roseTarget / roseUnit), onlyKey(rose), 1e-6));
  note(rose, [roseTarget / roseUnit, Math.sqrt(roseTarget / (2 * roseUnit))]);
  const [petalN] = ofKind('roseFromPetal');
  const petalTarget = constant(kindOf.get(petalN).found[2]);
  const fits = [1, 2, 3, 4, 5, 6, 7, 8].filter((n) => close(onePetal(curveOf(`${kindOf.get(petalN).found[1]}cos(${n}theta)`)), petalTarget, 1e-6));
  assert.deepEqual(fits, [onlyKey(petalN)], 'only one n gives that petal');
  note(petalN, [2 * onlyKey(petalN), 4 * onlyKey(petalN)]);
  const [picture] = ofKind('readRose');
  assert.match(picture.block, /polar-area-read-rose/);
  const pictureArea = wholeArea(CURVES.readRose);
  assert.ok(close(pictureArea / Math.PI, onlyKey(picture), 1e-6), 'the drawn rose encloses that area');
  assert.equal(petalCount(CURVES.readRose), 3, 'the drawn rose has three petals');
  note(picture, [amplitude(CURVES.readRose, 0, TURN) ** 2, 2 * onlyKey(picture), onlyKey(picture) / 3]);
});

test('exam question 4: the loop of r squared = 8 cos(2 theta) is worked out from the printed r squared, by numerical integration', () => {
  // r squared is printed, so the area of a slice is half the integral of that expression itself
  const sliceArea = (rSquared, from, to) => 0.5 * simpson(rSquared, from, to, 20000);
  const [pole] = ofKind('lemniscatePole');
  const rSquared = curveOf(kindOf.get(pole).found[1]);
  const atPole = rootsOf(rSquared, 1e-6, Math.PI / 2 - 1e-6);
  assert.equal(atPole.length, 1, 'r squared changes sign once between 0 and pi over 2');
  assert.ok(close(Math.PI / atPole[0], onlyKey(pole), 1e-6), 'the pole is at pi over the key');
  // the slips: pi over 2 (cos theta = 0, the 2 in the angle forgotten) and pi over 8 (the angle halved twice)
  note(pole, [Math.PI / (Math.PI / 2), Math.PI / (atPole[0] / 2)]);
  assert.ok(rSquared(Math.PI / 8) > 1, 'at pi over 8 the curve is not at the pole');
  assert.ok(rSquared(Math.PI / 2) < 0, 'at pi over 2 there is no curve at all, because r squared is negative');
  // the whole loop, from -pi/4 to pi/4, is the written part (b): its area is 4
  const loopArea = sliceArea(rSquared, -atPole[0], atPole[0]);
  assert.ok(close(loopArea, 4, 1e-9), `the loop has area ${loopArea}`);
  // (c) the slice from 0 to pi over 6
  const [slice] = ofKind('lemniscateSlice');
  const sliceEnd = constant(kindOf.get(slice).found[2]);
  const slicedArea = sliceArea(rSquared, 0, sliceEnd);
  areaQuestion(slice, slicedArea, [2 * slicedArea, 0.5 * 8 * Math.sin(sliceEnd) / 2]);
  assert.ok(close(slicedArea, Math.sqrt(3), 1e-9), 'the slice is root 3');
  // (d) the half-line that cuts the upper half of the loop into two equal areas, found by halving the interval
  const [halve] = ofKind('lemniscateHalve');
  const upperHalf = sliceArea(rSquared, 0, atPole[0]);
  assert.ok(close(upperHalf, loopArea / 2, 1e-9), 'the upper half is half the loop');
  let [low, high] = [0, atPole[0]];
  for (let step = 0; step < 80; step += 1) { const middle = (low + high) / 2; if (sliceArea(rSquared, 0, middle) < upperHalf / 2) low = middle; else high = middle; }
  assert.ok(close(Math.PI / low, onlyKey(halve), 1e-6), 'the half-line is at pi over the key');
  note(halve, [Math.PI / (2 * low), Math.PI / (atPole[0] / 2)]);
  assert.ok(sliceArea(rSquared, 0, atPole[0] / 2) > upperHalf / 2 * 1.4, 'the angle bisector cuts off more than half of the area');
});

test('every typed question is covered by a check above', () => {
  assert.deepEqual(unmatched.map((question) => readableText(question)), []);
  assert.equal(typed.length, 74);
});

// ---- the format example is never the answer, every key is accepted, no wrong answer is also right, and every wrong answer is its slip ----
test('every accepted answer is accepted by the checker, in the mode the question names', () => {
  for (const question of typed) for (const key of question.keys) assert.ok(matches(key, question.keys, question.mode), `${readableText(question)}: ${key}`);
});

test('a typed format example ("like 3/8") is never the answer to its own question', () => {
  for (const question of typed) {
    for (const found of question.text.matchAll(/<span class="typed">([^<]*)<\/span>/g)) {
      assert.ok(!matches(found[1], question.keys, question.mode), `${readableText(question)}: the example ${found[1]} is the answer`);
    }
  }
});

test('no wrong answer is also a right one, and every wrong answer has a message of its own that says what went wrong', () => {
  for (const question of typed) {
    const seen = new Set();
    assert.ok(question.wrongs.length >= 1, `${readableText(question)}: has a wrong-answer message`);
    for (const wrong of question.wrongs) {
      assert.ok(!matches(wrong.value, question.keys, question.mode), `${readableText(question)}: ${wrong.value} is also a right answer`);
      assert.ok(!seen.has(wrong.value), `${wrong.value} is listed twice`);
      seen.add(wrong.value);
      assert.ok(wrong.message.length >= 40, `${wrong.value}: the message is too short`);
      assert.doesNotMatch(wrong.message, /^(Wrong|Incorrect|No)\b/, `${wrong.value}: say what went wrong`);
    }
  }
});

test('every wrong answer on a typed question is the value one of its named slips gives', () => {
  const problems = [];
  let checked = 0;
  for (const question of typed) {
    const slips = SLIPS.get(question);
    if (!slips) { problems.push(`${readableText(question).slice(0, 60)}: wrong answers but no slips listed`); continue; }
    for (const wrong of question.wrongs) {
      checked += 1;
      const value = keyNumber(wrong.value);
      if (!slips.some((slip) => Math.abs(slip - value) <= Math.max(0.006, 1e-9 * Math.abs(value)))) problems.push(`${readableText(question).slice(0, 70)}: ${wrong.value} is none of ${slips.map((slip) => roundTo3(slip)).join(', ')}`);
    }
  }
  assert.deepEqual(problems, []);
  assert.ok(checked >= 130, `${checked} wrong answers checked`);
});

test('every three-place number a wrong-answer message quotes is one of the question\'s own values', () => {
  const problems = [];
  for (const question of typed) {
    const own = [Math.sqrt(3) / 2, ...(SLIPS.get(question) ?? []), ...question.keys.map(keyNumber), ...question.wrongs.map((wrong) => keyNumber(wrong.value))];
    const unit = unitOf(question) === Math.PI ? Math.PI : 1;
    for (const wrong of question.wrongs) {
      for (const found of wrong.message.matchAll(/(?<![\d.])(\d+\.\d{3})(?!\d)/g)) {
        const quoted = Number(found[1]);
        if (!own.some((value) => Math.abs(value - quoted) < 0.0006 || Math.abs(value * unit - quoted) < 0.0006)) problems.push(`${readableText(question).slice(0, 60)}: the message quotes ${found[1]}`);
      }
    }
  }
  assert.deepEqual(problems, []);
});

// ---- multiple choice: one right option, no two the same, and each wrong option says what it gets wrong ----
test('every multiple-choice question has one right option and distinct, explained wrong options', () => {
  assert.equal(choices.length, 17);
  for (const question of choices) {
    const label = readableText(question).slice(0, 70);
    assert.ok(question.options.length >= 3, `${label}: options`);
    assert.equal(question.options.filter((option) => option.isCorrect).length, 1, `${label}: one right option`);
    const shown = question.options.map((option) => plain(option.html));
    assert.equal(new Set(shown).size, shown.length, `${label}: two options read the same`);
    for (const option of question.options.filter((entry) => !entry.isCorrect)) {
      assert.ok(option.why && option.why.length >= 25, `${label}: a wrong option has no explanation`);
      assert.doesNotMatch(decode(option.why), /[{}<>^_=]/, `${label}: the explanation has a character that cannot sit in an attribute`);
    }
  }
});

test('the facts the multiple-choice questions rest on are true', () => {
  const near = (value, expected, label) => assert.ok(close(value, expected, 1e-6), `${label}: ${value} against ${expected}`);
  // one petal of r = sin(2 theta) runs from 0 to pi over 2
  const [petalFrom, petalTo] = stretchesOf(curveOf('sin(2theta)'), 1)[0];
  near(petalFrom, 0, 'petal start');
  near(petalTo, Math.PI / 2, 'petal end');
  // the whole-turn integral for the three-petalled rose is twice the area of the petals, because r squared is counted for the negative stretches too
  const rose = curveOf('2cos(3theta)');
  near(wholeTurn(rose), 2 * wholeArea(rose), 'whole turn against the petals');
  // r = 1 + cos and r = 1 - cos meet twice away from the pole, at pi over 2 and 3 pi over 2 with r = 1, and both reach the pole at different angles
  const crossings = rootsOf((theta) => 2 * Math.cos(theta), 0.01, TURN - 0.01);
  assert.equal(crossings.length, 2, 'two meeting points away from the pole');
  near(crossings[0], Math.PI / 2, 'first meeting point');
  near(crossings[1], (3 * Math.PI) / 2, 'second meeting point');
  for (const crossing of crossings) near(1 + Math.cos(crossing), 1, 'r is 1 at a meeting point');
  near(1 + Math.cos(Math.PI), 0, 'r = 1 + cos reaches the pole at pi');
  near(1 - Math.cos(0), 0, 'r = 1 - cos reaches the pole at 0');
  // the inner loop of r = 1 + 2cos runs from 2 pi over 3 to 4 pi over 3
  const [[loopFrom, loopTo]] = stretchesOf(curveOf('1+2cos(theta)'), -1);
  near(loopFrom, (2 * Math.PI) / 3, 'inner loop start');
  near(loopTo, (4 * Math.PI) / 3, 'inner loop end');
  // Ana: without the half the spiral area doubles; Cleo: the whole turn doubles the rose; Faye: that antiderivative gives zero but the area is pi
  near(2 * halfSquare((theta) => theta, 0, Math.PI), Math.PI ** 3 / 3, 'Ana without the half');
  near(halfSquare(curveOf('4cos(5theta)'), 0, TURN), 8 * Math.PI, 'Cleo\'s whole turn');
  near(wholeArea(curveOf('4cos(5theta)')), 4 * Math.PI, 'Cleo\'s rose drawn for r >= 0');
  near(halfSquare(curveOf('2cos(theta)'), -Math.PI / 2, Math.PI / 2), Math.PI, 'the circle');
  assert.ok(close((4 * Math.cos(Math.PI / 2) ** 3) / 3 - (4 * Math.cos(-Math.PI / 2) ** 3) / 3, 0, 1e-12), 'Faye\'s antiderivative is zero at both limits');
  // Eve: half of the lune from 0 to pi over 3 is half the area, and the region from -pi/3 to pi/3 is the lune
  const lune = (theta) => 0.5 * (9 * Math.cos(theta) ** 2 - (1 + Math.cos(theta)) ** 2);
  near(simpson(lune, 0, Math.PI / 3), Math.PI / 2, 'Eve\'s half');
  near(simpson(lune, -Math.PI / 3, Math.PI / 3), Math.PI, 'the full limits');
  // Dan: the limits +-2 pi over 3 give the outer loop
  near(halfSquare(curveOf('1+2cos(theta)'), -(2 * Math.PI) / 3, (2 * Math.PI) / 3), 2 * Math.PI + (3 * Math.sqrt(3)) / 2, 'Dan\'s limits');
  // Ben: squaring (1 + cos) has a middle term, and its integral is not zero
  assert.ok(simpson((theta) => 2 * Math.cos(theta), 0, Math.PI / 2) > 1.9);
  // r = 2 + 3cos squared has the middle term 12 cos
  for (const theta of [0.2, 1, 2.5]) near((2 + 3 * Math.cos(theta)) ** 2, 4 + 12 * Math.cos(theta) + 9 * Math.cos(theta) ** 2, 'r squared');
  for (const theta of [0.2, 1, 2.5]) near(Math.cos(theta) ** 2, 0.5 + 0.5 * Math.cos(2 * theta), 'the double-angle form');
});

test('the six spot-the-mistake questions are multiple choice, each starting "Name says:"', () => {
  const afterHeading = SOURCE.slice(SOURCE.indexOf('<h2>Spot the mistake</h2>'));
  const section = afterHeading.slice(0, afterHeading.indexOf('</section>'));
  const spotted = section.split(/(?=<div class="q")/).filter((block) => block.startsWith('<div class="q"'));
  assert.equal(spotted.length, 6);
  for (const block of spotted) {
    assert.match(block, /data-type="mc"/);
    assert.match(plain(/<p class="qtext">([\s\S]*?)<\/p>/.exec(block)[1]), /^[A-Z][a-z]+ says:/);
  }
});

// ---- the shape of the page ----
test('the page has the parts every Further Pure topic has, at the sizes the course expects', () => {
  assert.equal(QUESTIONS.length, 100);
  assert.equal(typed.length, 74);
  assert.equal(written.length, 9);
  assert.ok((SOURCE.match(/Check your knowledge:/g) ?? []).length >= 6);
  assert.equal((SOURCE.match(/class="flip-section"/g) ?? []).length, 1);
  assert.equal((SOURCE.match(/class="flip-grid"/g) ?? []).length, 1);
  assert.ok((SOURCE.match(/<section class="ckw"/g) ?? []).length >= 6);
  assert.equal(QUESTIONS.filter((question) => question.ladderSteps >= 2).length, QUESTIONS.length, 'every question has a help ladder of two steps or more');
  assert.equal(QUESTIONS.filter((question) => /<div class="solution">/.test(question.block)).length, QUESTIONS.length, 'every question has a solution');
  assert.ok(SOURCE.includes('data-checklist="polar-area"'));
  assert.ok(SOURCE.includes('{unlocks}') && SOURCE.includes('{prereqs}'));
  assert.match(SOURCE, /Which exam boards need this\?/);
  assert.match(SOURCE, /check your own formula booklet and specification/i);
  assert.doesNotMatch(SOURCE, /(?<!on )\b(?:top|bottom)\b/i, 'a fraction has a numerator and a denominator, never a top and a bottom');
});

test('the exam-style section is four 10-mark questions of marked parts, each with a mark scheme', () => {
  const section = /<section[^>]*exam-section[^>]*>([\s\S]*?)<\/section>/.exec(SOURCE)?.[1] ?? '';
  const questions = section.split(/(?=<h3>Question \d+ \(10 marks\)<\/h3>)/).filter((part) => part.startsWith('<h3>Question'));
  assert.equal(questions.length, 4);
  let parts = 0;
  for (const examQuestion of questions) {
    const marks = [...examQuestion.matchAll(/<div class="q"[^>]*data-marks="(\d+)"/g)].map((found) => Number(found[1]));
    assert.equal(marks.reduce((total, mark) => total + mark, 0), 10, 'the parts add up to 10 marks');
    parts += marks.length;
  }
  assert.equal(parts, 16);
  for (const question of written) {
    const items = (/<ul class="markscheme">([\s\S]*?)<\/ul>/.exec(question.block)?.[1].match(/<li>/g) ?? []).length;
    assert.equal(items, question.marks, `${readableText(question).slice(0, 60)}: one mark-scheme line per mark`);
  }
});

test('no check question repeats a worked example or another question', () => {
  const clean = (text) => plain(text).replace(/^(\([a-d]\) )?(\[\d+ marks?\] )?/, '').replace(/ ?(It equals|Give your|Type only|Type a fraction|Type it).*$/, '').replace(/^(Use the formula to )?[Ff]ind /, '');
  const questionTexts = QUESTIONS.map((question) => clean(question.text));
  assert.equal(new Set(questionTexts).size, questionTexts.length, 'two questions are the same');
  const workedIntros = [...SOURCE.matchAll(/<div class="worked[^"]*">\s*<h3>[^<]*<\/h3>\s*<p>([\s\S]*?)<\/p>/g)].map((found) => clean(found[1]));
  assert.ok(workedIntros.length >= 30, `${workedIntros.length} worked examples`);
  assert.deepEqual(workedIntros.filter((intro) => questionTexts.includes(intro)), []);
});

test('the page is ASCII, keeps maths out of attributes, and loads nothing from elsewhere', () => {
  assert.doesNotMatch(SOURCE, /[^\x00-\x7f]/);
  assert.doesNotMatch(SOURCE, /href="http|<iframe|<script/);
  for (const attribute of SOURCE.matchAll(/data-[a-z-]+="([^"]*)"/g)) assert.doesNotMatch(attribute[1], /\{m:|</, 'maths shorthand in an attribute');
  for (const file of ['src/book/further/figures/polar-area.mjs', 'src/book/further/topics/polar-area.mjs']) assert.doesNotMatch(readFileSync(join(ROOT, file), 'utf8'), /[^\x00-\x7f]/, file);
});

// ---- the figures are drawn from their equations ----
const UNIT_OF = (box) => ((box.width ?? 720) - 64 - 48) / (box.x[1] - box.x[0]);
const toGraph = (box, [px, py]) => { const unit = UNIT_OF(box); return [box.x[0] + (px - 64) / unit, box.y[1] - (py - 44) / unit]; };
const pathPoints = (path) => [...path.matchAll(/(-?\d+(?:\.\d+)?) (-?\d+(?:\.\d+)?)/g)].map((found) => [Number(found[1]), Number(found[2])]);
const shadedArea = (svg, box) => [...svg.matchAll(/<polygon (?:class="shade"|class="shade-hatch" fill="url\(#[^)]*\)") points="([^"]+)"/g)].reduce((total, found) => {
  const points = found[1].split(' ').map((pair) => toGraph(box, pair.split(',').map(Number)));
  let twice = 0;
  for (let index = 0; index < points.length; index += 1) { const [x1, y1] = points[index]; const [x2, y2] = points[(index + 1) % points.length]; twice += x1 * y2 - x2 * y1; }
  return total + Math.abs(twice) / 2;
}, 0);

test('each figure is placed on the page once, and the shaded region of each has the area the page says', () => {
  const sqrt3 = Math.sqrt(3);
  const expected = {
    'polar-area-sweep': [BOXES.sweep, Math.PI ** 3 / 24],
    'polar-area-cardioid': [BOXES.cardioid, (3 * Math.PI) / 2],
    'polar-area-petal': [BOXES.petal, Math.PI / 3],
    'polar-area-ring': [BOXES.ring, 8 + Math.PI],
    'polar-area-common': [BOXES.common, (5 * Math.PI) / 4],
    // the integral of theta squared over 2 from pi/3 to 2pi/3, less the triangle OPQ
    'polar-area-chord': [BOXES.chord, (7 * Math.PI ** 3) / 162 - (sqrt3 * Math.PI ** 2) / 18],
    'polar-area-lune': [BOXES.twoCurves, Math.PI],
    'polar-area-inner-loop': [BOXES.loop, Math.PI - (3 * sqrt3) / 2],
    'polar-area-line-cut': [BOXES.lineCut, (2 * Math.PI) / 3 + sqrt3 / 4],
  };
  for (const id of Object.keys(FIGURES)) assert.equal((SOURCE.match(new RegExp(`\\{fig:${id}\\}`, 'g')) ?? []).length, 1, `${id} is placed once`);
  // the thin sector: half the integral of R squared minus r squared over its own small angle
  const steps = 2000;
  const width = (SLICE.to - SLICE.from) / steps;
  let sliceArea = 0;
  for (let step = 0; step < steps; step += 1) sliceArea += 0.5 * ((2 + 2 * Math.cos(SLICE.from + (step + 0.5) * width)) ** 2 - 2 ** 2) * width;
  expected['polar-area-slice'] = [BOXES.slice, sliceArea];
  assert.equal(Object.keys(FIGURES).length, 11);
  for (const [id, [box, area]] of Object.entries(expected)) assert.ok(close(shadedArea(FIGURES[id](), box), area, 3e-3), `${id}: shaded ${shadedArea(FIGURES[id](), box)} against ${area}`);
  assert.equal(shadedArea(FIGURES['polar-area-read-rose'](), BOXES.readRose), 0, 'the question picture shades nothing');
});

test('every drawn curve point satisfies its own equation, allowing for a negative r', () => {
  const drawn = [['polar-area-cardioid', 'cardioid', CURVES.cardioid], ['polar-area-petal', 'petal', CURVES.rose], ['polar-area-inner-loop', 'loop', CURVES.loop], ['polar-area-read-rose', 'readRose', CURVES.readRose], ['polar-area-sweep', 'sweep', CURVES.spiral], ['polar-area-line-cut', 'lineCut', CURVES.cutCircle], ['polar-area-chord', 'chord', CHORD.spiral]];
  for (const [id, boxName, curve] of drawn) {
    let checked = 0;
    for (const found of FIGURES[id]().matchAll(/<path class="curve" d="([^"]+)"/g)) {
      for (const point of pathPoints(found[1])) {
        const [x, y] = toGraph(BOXES[boxName], point);
        const radius = Math.hypot(x, y);
        if (radius < 0.03) continue;
        const angle = Math.atan2(y, x);
        const fits = [0, TURN, -TURN].some((turn) => Math.abs(curve(angle + turn) - radius) < 0.03 || Math.abs(curve(angle + turn + Math.PI) + radius) < 0.03);
        assert.ok(fits, `${id}: the point (${x.toFixed(3)}, ${y.toFixed(3)}) is not on the curve`);
        checked += 1;
      }
    }
    assert.ok(checked > 50, `${id}: ${checked} points checked`);
  }
});

test('every figure carries a title and a description, and the two that sit beside questions do not give the answer', () => {
  for (const id of Object.keys(FIGURES)) {
    const svg = FIGURES[id]();
    assert.match(svg, ['polar-area-common', 'polar-area-chord'].includes(id) ? /viewBox="0 0 520 [\d.]+"/ : /viewBox="0 0 720 [\d.]+"/);
    assert.match(svg, /<title[^>]*>[^<]{10,}<\/title>/);
    assert.match(svg, /<desc[^>]*>[^<]{80,}<\/desc>/);
  }
  const questionFigures = FIGURES['polar-area-lune']() + FIGURES['polar-area-read-rose']();
  assert.doesNotMatch(questionFigures, /area of the shaded region is|\b(?:two|three|four|five|six|eight|\d+) petals|\bcos\b|5 pi over 4|9 pi over 4/i);
  assert.doesNotMatch(questionFigures, />[^<]*\bpi\b[^<]*over[^<]*</, 'no area is spelled out');
});

test('the thin sector picture measures r to the circle and R to the cardioid along its two sides', () => {
  const svg = FIGURES['polar-area-slice']();
  const unit = UNIT_OF(BOXES.slice);
  const pole = [64 - BOXES.slice.x[0] * unit, 44 + BOXES.slice.y[1] * unit];
  const sides = [...svg.matchAll(/<line class="line" x1="([0-9.]+)" y1="([0-9.]+)" x2="([0-9.]+)" y2="([0-9.]+)"/g)].map((found) => found.slice(1).map(Number));
  assert.equal(sides.length, 2, 'two sides');
  for (const [index, angle] of [SLICE.from, SLICE.to].entries()) {
    const [x1, y1, x2, y2] = sides[index];
    assert.ok(close(x1, pole[0], 1e-4) && close(y1, pole[1], 1e-4), 'a side starts at the pole');
    assert.ok(close(Math.hypot(x2 - x1, y2 - y1) / unit, 2 + 2 * Math.cos(angle), 1e-3), 'a side ends on the cardioid');
    assert.ok(Math.abs(Math.atan2(y1 - y2, x2 - x1) - angle) < 1e-3, 'a side is at its angle');
  }
  const measures = [...svg.matchAll(/<line class="tangent" x1="([0-9.]+)" y1="([0-9.]+)" x2="([0-9.]+)" y2="([0-9.]+)"/g)].map((found) => { const [x1, y1, x2, y2] = found.slice(1).map(Number); return Math.hypot(x2 - x1, y2 - y1) / unit; }).filter((length) => length > 1); // the short ones are the end marks
  assert.equal(measures.filter((length) => length > 1).length, 2, 'two measuring lines');
  assert.ok(close(measures[0], 2, 1e-3), 'r is measured from the pole to the circle');
  assert.ok(close(measures[1], 2 + 2 * Math.cos(SLICE.to), 1e-3), 'R is measured from the pole to the cardioid');
  for (const name of ['r', 'R', '\u03b4\u03b8']) assert.ok(svg.includes(`>${name}</text>`), `${name} is labelled`);
});

test('the common-region figure shades its two kinds of boundary differently and names each in a key', () => {
  const svg = FIGURES['polar-area-common']();
  assert.equal((svg.match(/<polygon class="shade" /g) ?? []).length, 1, 'one plain piece, bounded by the cardioid');
  assert.equal((svg.match(/<polygon class="shade-hatch" /g) ?? []).length, 2, 'two striped pieces, bounded by the circle');
  assert.equal((svg.match(/<g class="shade-key">/g) ?? []).length, 2);
  assert.match(svg, /patternTransform="rotate\(90\)"/, 'level stripes, which cross both slivers');
  for (const words of ['bounded by the cardioid', 'bounded by the circle', '\u03b8 = \u03c0/3', '\u03b8 = \u2212\u03c0/3']) assert.ok(svg.includes(`>${words}</text>`), words);
});
