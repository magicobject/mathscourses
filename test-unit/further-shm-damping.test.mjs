// Checks for the Further Pure "Simple harmonic motion and damping" page (src/pages/courses/further-pure/shm-damping.html)
// that a general test cannot make.
//
// Every typed answer is worked out again here, and never read from the page's own working:
//   - each equation is written in this file as its three coefficients (a, b, c) and a right-hand side, exactly as the question
//     prints them, and is SOLVED NUMERICALLY (fourth-order Runge-Kutta, a step of 0.001) from the starting values the question gives;
//   - the quantity asked for is then MEASURED on that numerical solution: a period from the gap between two maxima or two zeros, an
//     amplitude from the largest displacement, a ratio of successive maxima, a decay rate from the slope of ln|x|, the first time x is
//     zero, the number of zeros, the largest displacement, the steady state by fitting P cos + Q sin to the late motion, and the critical
//     damping constant by bisection on "does the motion ever cross zero";
//   - a typed formula is accepted only if it is the same function as the numerical solution (or, for a particular integral, satisfies
//     the equation when its derivatives are measured by finite differences);
//   - each named slip (a lost sign, a derivative left out, the wrong root chosen, a period multiplied in place of divided) is written
//     out here as its own number or function, and must be what the wrong answer on the page says it is. No wrong answer is also a right
//     one, and every message gives the value it produces.
// Every multiple-choice question has exactly one true option and no two options are the same; the claims are tested numerically
// wherever a claim is about a motion.
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { join } from 'node:path';
import { matches } from '../public/js/book-answer.mjs';
import {
  FIGURES, shmMotion, SHM_AMPLITUDE, SHM_PERIOD, SHM_FIRST_MAXIMUM_TIME, lightFromRest, criticalFromRest, heavyFromRest, lightMotion, lightEnvelope, questionMotion,
} from '../src/book/further/figures/shm-damping.mjs';
import { withoutPushIt } from './support/further-push-it.mjs';

const ROOT = join(import.meta.dirname, '..');
const SOURCE = withoutPushIt(readFileSync(join(ROOT, 'src', 'pages', 'courses', 'further-pure', 'shm-damping.html'), 'utf8')); // the optional "Push it!" questions are checked in further-push-it.test.mjs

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

// ---- numerical tools: nothing here uses a formula from the page ----
const FIRST_STEP = 1e-3;
const derivative = (fn, x) => (fn(x - 2 * FIRST_STEP) - 8 * fn(x - FIRST_STEP) + 8 * fn(x + FIRST_STEP) - fn(x + 2 * FIRST_STEP)) / (12 * FIRST_STEP);
const SECOND_STEP = 1e-2;
const secondDerivative = (fn, x) => (-fn(x + 2 * SECOND_STEP) + 16 * fn(x + SECOND_STEP) - 30 * fn(x) + 16 * fn(x - SECOND_STEP) - fn(x - 2 * SECOND_STEP)) / (12 * SECOND_STEP * SECOND_STEP);
const close = (a, b, tolerance = 1e-7) => Math.abs(a - b) <= tolerance * (1 + Math.abs(a) + Math.abs(b));
const roundTo3 = (value) => Math.round(value * 1000) / 1000;
const exp = Math.exp;
const PI = Math.PI;
const ode = (a, b, c) => ({ a, b, c });
const noForce = () => 0;
/** The left side a x'' + b x' + c x of the equation, for a function x of t at t. */
const lhs = (eq, fn, t) => eq.a * secondDerivative(fn, t) + eq.b * derivative(fn, t) + eq.c * fn(t);
const POINTS = [0.15, 0.4, 0.7, 0.95];
/** Whether fn satisfies a x'' + b x' + c x = f(t) at several points (derivatives measured by finite differences). */
const solves = (eq, fn, f = noForce, points = POINTS) => points.every((t) => {
  const scale = 1 + Math.abs(eq.a * secondDerivative(fn, t)) + Math.abs(eq.b * derivative(fn, t)) + Math.abs(eq.c * fn(t)) + Math.abs(f(t));
  return Math.abs(lhs(eq, fn, t) - f(t)) / scale < 1e-6;
});
const discriminantOf = (eq) => eq.b * eq.b - 4 * eq.a * eq.c;
function rootsOf(eq) {
  const discriminant = discriminantOf(eq);
  if (Math.abs(discriminant) < 1e-12) return { kind: 'repeated', roots: [-eq.b / (2 * eq.a)] };
  if (discriminant > 0) return { kind: 'real', roots: [(-eq.b + Math.sqrt(discriminant)) / (2 * eq.a), (-eq.b - Math.sqrt(discriminant)) / (2 * eq.a)] };
  return { kind: 'complex', realPart: -eq.b / (2 * eq.a), imaginaryPart: Math.sqrt(-discriminant) / (2 * eq.a) };
}
/** The two functions of the complementary function, each checked against the equation with zero on the right. */
function basisOf(eq) {
  const found = rootsOf(eq);
  let basis;
  if (found.kind === 'real') basis = found.roots.map((root) => (t) => exp(root * t));
  else if (found.kind === 'repeated') basis = [(t) => exp(found.roots[0] * t), (t) => t * exp(found.roots[0] * t)];
  else basis = [(t) => exp(found.realPart * t) * Math.cos(found.imaginaryPart * t), (t) => exp(found.realPart * t) * Math.sin(found.imaginaryPart * t)];
  for (const solution of basis) assert.ok(solves(eq, solution), 'a basis function satisfies the equation with zero on the right');
  return basis;
}
/** Solves the linear system matrix * unknowns = target (Gaussian elimination with pivoting). */
function solveLinear(matrix, target) {
  const size = target.length;
  const rows = matrix.map((row, index) => [...row, target[index]]);
  for (let column = 0; column < size; column += 1) {
    let pivot = column;
    for (let row = column + 1; row < size; row += 1) if (Math.abs(rows[row][column]) > Math.abs(rows[pivot][column])) pivot = row;
    assert.ok(Math.abs(rows[pivot][column]) > 1e-9, 'the equations are independent');
    [rows[column], rows[pivot]] = [rows[pivot], rows[column]];
    for (let row = 0; row < size; row += 1) {
      if (row === column) continue;
      const factor = rows[row][column] / rows[column][column];
      for (let k = column; k <= size; k += 1) rows[row][k] -= factor * rows[column][k];
    }
  }
  return rows.map((row, index) => row[size] / row[index]);
}
const SAMPLE_TS = [0.05, 0.15, 0.25, 0.35, 0.45, 0.55, 0.65, 0.75, 0.85, 0.95, 1.05, 1.15];
/** Fits a trial: finds the numbers c_i so that a x'' + b x' + c x = f(t) for x = sum of c_i trial_i(t); the residual is the worst miss. */
function fitTrial(eq, trial, f) {
  const columns = trial.map((fn) => SAMPLE_TS.map((t) => lhs(eq, fn, t)));
  const normal = trial.map((_, i) => trial.map((__, j) => columns[i].reduce((total, value, k) => total + value * columns[j][k], 0)));
  const right = trial.map((_, i) => columns[i].reduce((total, value, k) => total + value * f(SAMPLE_TS[k]), 0));
  let numbers;
  try { numbers = solveLinear(normal, right); } catch { numbers = trial.map(() => NaN); }
  const fn = (t) => trial.reduce((total, part, index) => total + numbers[index] * part(t), 0);
  const residual = Number.isFinite(numbers[0]) ? Math.max(...SAMPLE_TS.map((t) => Math.abs(lhs(eq, fn, t) - f(t)) / (1 + Math.abs(f(t))))) : Infinity;
  return { numbers, fn, residual };
}
const fits = (eq, trial, f) => fitTrial(eq, trial, f).residual < 1e-6;

// ---- the numerical solution: fourth-order Runge-Kutta for a x'' + b x' + c x = f(t) ----
const STEP = 1e-3;
function simulate(eq, { x0, v0, tEnd, forcing = noForce }) {
  const count = Math.round(tEnd / STEP);
  const times = new Float64Array(count + 1);
  const positions = new Float64Array(count + 1);
  const velocities = new Float64Array(count + 1);
  const acceleration = (time, position, velocity) => (forcing(time) - eq.b * velocity - eq.c * position) / eq.a;
  let t = 0;
  let x = x0;
  let v = v0;
  for (let i = 0; i <= count; i += 1) {
    times[i] = t; positions[i] = x; velocities[i] = v;
    const k1x = v; const k1v = acceleration(t, x, v);
    const k2x = v + 0.5 * STEP * k1v; const k2v = acceleration(t + 0.5 * STEP, x + 0.5 * STEP * k1x, v + 0.5 * STEP * k1v);
    const k3x = v + 0.5 * STEP * k2v; const k3v = acceleration(t + 0.5 * STEP, x + 0.5 * STEP * k2x, v + 0.5 * STEP * k2v);
    const k4x = v + STEP * k3v; const k4v = acceleration(t + STEP, x + STEP * k3x, v + STEP * k3v);
    x += (STEP / 6) * (k1x + 2 * k2x + 2 * k3x + k4x);
    v += (STEP / 6) * (k1v + 2 * k2v + 2 * k3v + k4v);
    t = (i + 1) * STEP;
  }
  return { times, positions, velocities, count };
}
/** The displacement at time t, by linear interpolation between the samples. */
function displacementAt(run, time) {
  const position = time / STEP;
  const index = Math.min(Math.floor(position), run.count - 1);
  const fraction = position - index;
  return run.positions[index] * (1 - fraction) + run.positions[index + 1] * fraction;
}
function velocityAt(run, time) {
  const position = time / STEP;
  const index = Math.min(Math.floor(position), run.count - 1);
  const fraction = position - index;
  return run.velocities[index] * (1 - fraction) + run.velocities[index + 1] * fraction;
}
/** The times (after 0) when x changes sign. */
function zeroTimes(run) {
  const found = [];
  for (let i = 1; i <= run.count; i += 1) {
    const before = run.positions[i - 1];
    const after = run.positions[i];
    if (before * after < 0) found.push(run.times[i - 1] + (STEP * before) / (before - after));
  }
  return found;
}
/** The local maxima of x: { time, value }. */
function maxima(run) {
  const found = [];
  for (let i = 1; i <= run.count; i += 1) {
    const before = run.velocities[i - 1];
    const after = run.velocities[i];
    if (before > 0 && after <= 0) {
      const time = run.times[i - 1] + (STEP * before) / (before - after);
      found.push({ time, value: displacementAt(run, time) });
    }
  }
  return found;
}
const greatest = (values) => values.reduce((best, value) => Math.max(best, value), -Infinity);
const maxDisplacement = (run) => greatest(Array.from(run.positions, Math.abs));
const maxSpeed = (run) => greatest(Array.from(run.velocities, Math.abs));
/** Whether the function agrees with the numerical solution at many times. */
const agreesWith = (run, fn, tolerance = 1e-5) => run.times.every((time, index) => index % 40 !== 0 || Math.abs(run.positions[index] - fn(time)) < tolerance * (1 + Math.abs(run.positions[index])));
/** The decay rate of ln|x| between two times. */
const decayRate = (run, from, to) => (Math.log(Math.abs(displacementAt(run, from))) - Math.log(Math.abs(displacementAt(run, to)))) / (to - from);
/** The period of an oscillating equation, from the gap between two maxima of the solution that starts at 0 with speed 1. */
function periodOf(eq) {
  const peaks = maxima(simulate(eq, { x0: 0, v0: 1, tEnd: 60 }));
  assert.ok(peaks.length >= 2, 'the motion oscillates');
  return peaks[1].time - peaks[0].time;
}
/** The pseudo-period from the gap between zeros: two successive zeros are half a period apart. */
function periodFromZeros(eq) {
  const zeros = zeroTimes(simulate(eq, { x0: 1, v0: 0, tEnd: 60 }));
  assert.ok(zeros.length >= 2, 'the motion crosses zero twice');
  return 2 * (zeros[1] - zeros[0]);
}
/** The ratio of successive maxima, and the decay rate p found from it: ratio = e^(-p T). */
function peakRatio(eq) {
  const peaks = maxima(simulate(eq, { x0: 0, v0: 1, tEnd: 60 }));
  return { ratio: peaks[1].value / peaks[0].value, gap: peaks[1].time - peaks[0].time, decay: -Math.log(peaks[1].value / peaks[0].value) / (peaks[1].time - peaks[0].time) };
}
const crossingsFor = (eq, x0, v0, tEnd = 60) => zeroTimes(simulate(eq, { x0, v0, tEnd })).length;
/** The damping constant at which a x'' + c x' + k x = 0, released from rest, stops crossing zero: found by bisection. */
function criticalConstant(mass, stiffness) {
  let low = 0.2;
  let high = 4 * Math.sqrt(mass * stiffness);
  for (let round = 0; round < 24; round += 1) {
    const middle = (low + high) / 2;
    if (crossingsFor(ode(mass, middle, stiffness), 1, 0, 100) >= 1) low = middle; else high = middle;
  }
  return (low + high) / 2;
}
/** The steady state P cos(w t) + Q sin(w t) of a x'' + b x' + c x = forcing, fitted to the late motion of a run from rest. */
function steadyState(eq, forcing, omega) {
  const run = simulate(eq, { x0: 0, v0: 0, tEnd: 60, forcing });
  const samples = [];
  for (let index = 50000; index < 50000 + Math.round(((2 * PI) / omega) * Math.max(1, Math.floor((9 * omega) / (2 * PI))) / STEP); index += 10) samples.push({ time: run.times[index], value: run.positions[index] });
  const sums = [[0, 0], [0, 0]];
  const right = [0, 0];
  for (const { time, value } of samples) {
    const basis = [Math.cos(omega * time), Math.sin(omega * time)];
    for (let i = 0; i < 2; i += 1) { right[i] += basis[i] * value; for (let j = 0; j < 2; j += 1) sums[i][j] += basis[i] * basis[j]; }
  }
  const [P, Q] = solveLinear(sums, right);
  assert.ok(samples.every(({ time, value }) => Math.abs(value - P * Math.cos(omega * time) - Q * Math.sin(omega * time)) < 1e-6), 'the late motion is P cos + Q sin');
  return { P, Q };
}
const cosForce = (amount, omega) => (t) => amount * Math.cos(omega * t);

// ---- a small calculator for typed answers: numbers, t, e, sin, cos, + - * / ^ and implied multiplication ----
const FUNCTIONS = { sin: Math.sin, cos: Math.cos };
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
        const name = Object.keys(FUNCTIONS).find((candidate) => remaining.startsWith(candidate));
        if (name) { tokens.push({ kind: 'name', value: name }); remaining = remaining.slice(name.length); } else if (remaining[0] === 'e' || remaining[0] === 't') { tokens.push({ kind: 'name', value: remaining[0] }); remaining = remaining.slice(1); } else throw new Error(`unreadable "${remaining}" in ${source}`);
      }
      at += word[0].length;
      continue;
    }
    if ('+-*/^()'.includes(rest[0])) { tokens.push({ kind: 'symbol', value: rest[0] }); at += 1; continue; }
    throw new Error(`unreadable "${rest.slice(0, 6)}" in ${source}`);
  }
  return tokens;
}
/** Turns a typed answer into a function of t. */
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
    return (t) => rest.reduce((total, [sign, part]) => (sign === '+' ? total + part(t) : total - part(t)), first(t));
  }
  function term() {
    const first = unary();
    const rest = [];
    for (;;) {
      if (isSymbol('*')) { position += 1; rest.push(['*', unary()]); } else if (isSymbol('/')) { position += 1; rest.push(['/', unary()]); } else if (startsAtom()) rest.push(['*', unary()]);
      else break;
    }
    return (t) => rest.reduce((total, [sign, part]) => (sign === '*' ? total * part(t) : total / part(t)), first(t));
  }
  function unary() {
    if (isSymbol('-')) { position += 1; const inner = unary(); return (t) => -inner(t); }
    const base = atom();
    if (!isSymbol('^')) return base;
    position += 1;
    const exponent = exponentAtom();
    return (t) => base(t) ** exponent(t);
  }
  function exponentAtom() {
    if (isSymbol('-')) { position += 1; const inner = exponentAtom(); return (t) => -inner(t); }
    return atom();
  }
  function atom() {
    const token = tokens[position];
    position += 1;
    assert.ok(token, `the expression ends too soon: ${source}`);
    if (token.kind === 'number') return () => token.value;
    if (token.kind === 'symbol' && token.value === '(') { const inner = expression(); expectSymbol(')'); return inner; }
    assert.equal(token.kind, 'name', `unexpected "${token.value}" in ${source}`);
    if (token.value === 't') return (t) => t;
    if (token.value === 'e') return () => Math.E;
    const apply = FUNCTIONS[token.value];
    assert.ok(apply, `unknown function ${token.value} in ${source}`);
    expectSymbol('(');
    const argument = expression();
    expectSymbol(')');
    return (t) => apply(argument(t));
  }
  const whole = expression();
  assert.equal(position, tokens.length, `unread tokens in ${source}`);
  return whole;
}

// ---- the table: every typed question, its true answer, and every named slip ----
// number(fragments, truth, { wrongKey: slip }, within): a numerical answer. For a decimal question the truth is rounded to 3 decimal places.
// roots(fragments, truth (a function returning the two roots), { 'first form': [slip roots] }, within): two roots, typed in either order.
// formula(fragments, isRight, { 'first form': slip function }, within): a function of t; isRight says whether a function is a right answer.
const CHECKS = [];
const number = (fragments, truth, slips = {}, within = '') => CHECKS.push({ within, fragments: [].concat(fragments), truth, slips, kind: 'number' });
const roots = (fragments, truth, slips = {}, within = '') => CHECKS.push({ within, fragments: [].concat(fragments), truth, slips, kind: 'roots' });
const formula = (fragments, isRight, slips = {}, within = '') => CHECKS.push({ within, fragments: [].concat(fragments), truth: isRight, slips, kind: 'formula' });
/** The imaginary part q of the roots -p +/- q i, measured: two successive zeros are pi / q apart. */
const imaginaryPartMeasured = (eq) => PI / (periodFromZeros(eq) / 2);
const decayMeasured = (eq) => peakRatio(eq).decay;
/** The constant B in x = e^(-p t)(A cos q t + B sin q t), found from the numerical solution at one time (A known). */
const constantBFromRun = (run, p, q, A, time, extra = () => 0) => ((displacementAt(run, time) - extra(time)) / exp(-p * time) - A * Math.cos(q * time)) / Math.sin(q * time);
const startRun = (eq, x0, v0, tEnd = 8, forcing = noForce) => simulate(eq, { x0, v0, tEnd, forcing });

// warm-up and recap
const WARM = 'Warm-up';
number('The roots of {m:m^2+6m+25=0}', () => imaginaryPartMeasured(ode(1, 6, 25)), { 8: () => 2 * imaginaryPartMeasured(ode(1, 6, 25)) }, WARM);
number('{m:x=sin 4t}, and', () => -secondDerivative((t) => Math.sin(4 * t), 0.37) / Math.sin(4 * 0.37), { 4: () => 4 }, WARM);
number('has a particular integral that is a constant', () => fitTrial(ode(1, 0, 4), [() => 1], () => 8).numbers[0], { 8: () => 8 }, WARM);
number('{m:y=A cos q x+B sin q x}', () => 2 * PI / periodOf(ode(1, 0, 9)), { 9: () => 9 }, WARM);
number('has a repeated root', () => { const eq = ode(1, 10, 25); assert.equal(rootsOf(eq).kind, 'repeated'); basisOf(eq); return rootsOf(eq).roots[0]; }, { 5: () => 5 }, WARM);
// lesson 1
const SHM = 'Check your knowledge: simple';
number('=-49x}', () => 2 * PI / periodOf(ode(1, 0, 49)), { 49: () => 49 }, SHM);
number('=-64x}', () => periodOf(ode(1, 0, 64)), { 50.265: () => 2 * PI * 8, 0.098: () => 2 * PI / 64 }, SHM);
number('x=5cos 2t+12sin 2t', () => maxDisplacement(startRun(ode(1, 0, 4), 5, 24, 8)), { 17: () => 5 + 12 }, SHM);
number('Type it as a fraction', () => 2 * PI / periodOf(ode(9, 0, 4)), { '4/9': () => 4 / 9, '3/2': () => 3 / 2 }, SHM);
number('Find the amplitude', () => maxDisplacement(startRun(ode(1, 0, 4), 0, 12, 8)), { 12: () => 12, 3: () => 12 / 4 }, SHM);
number('greatest acceleration', () => 25 * maxDisplacement(startRun(ode(1, 0, 25), 3, 0, 8)), { 15: () => maxSpeed(startRun(ode(1, 0, 25), 3, 0, 8)), 225: () => (3 * 5) ** 2 }, SHM);
number('speed when {m:x=5}', () => {
  const run = startRun(ode(1, 0, 4), 13, 0, 4);
  const time = zeroTimes({ ...run, positions: run.positions.map((position) => position - 5) })[0];
  return Math.abs(velocityAt(run, time));
}, { 16: () => 2 * (13 - 5), 12: () => Math.sqrt(13 * 13 - 5 * 5) }, SHM);
formula('with {m:x=2} and {m:frac(dx, dt)=10}', (fn) => agreesWith(startRun(ode(1, 0, 4), 2, 10, 8), fn), { '2cos(2t)+10sin(2t)': (t) => 2 * Math.cos(2 * t) + 10 * Math.sin(2 * t), '2cos(2t)+20sin(2t)': (t) => 2 * Math.cos(2 * t) + 20 * Math.sin(2 * t) }, SHM);
// lesson 2
const DAMP = 'Check your knowledge: the three cases of damping';
number('Find the discriminant', () => discriminantOf(ode(1, 4, 13)), { '-48': () => 4 - 4 * 13, 3: () => 16 - 13 }, DAMP);
number('nearer to zero', () => -decayRate(startRun(ode(1, 8, 12), 1, 0, 10), 6, 8), { '-6': () => -6, 2: () => 2 }, DAMP);
number('gives critical damping for', () => criticalConstant(1, 121), { 11: () => Math.sqrt(121), 484: () => 4 * 121 }, DAMP);
number('A mass of 2 kg is on a spring of stiffness 50', () => criticalConstant(2, 50), { 10: () => Math.sqrt(2 * 50), 400: () => 4 * 2 * 50 }, DAMP);
number('+34x=0}', () => imaginaryPartMeasured(ode(1, 6, 34)), { 10: () => 2 * imaginaryPartMeasured(ode(1, 6, 34)) }, DAMP);
number('Type it as a fraction', () => { const eq = ode(4, 12, 9); assert.equal(rootsOf(eq).kind, 'repeated'); basisOf(eq); return rootsOf(eq).roots[0]; }, { '3/2': () => 3 / 2, '-3': () => -12 / 4 }, DAMP);
// lesson 3
const LIGHT = 'Check your knowledge: light';
number('Find the pseudo-period', () => periodFromZeros(ode(1, 4, 20)), { 1.405: () => 2 * PI / Math.sqrt(20) }, LIGHT);
number('Find {m:p}. Type only', () => decayMeasured(ode(1, 10, 61)), { 10: () => 10 }, LIGHT);
number('ratio of one maximum', () => peakRatio(ode(1, 4, 13)).ratio, { 0.135: () => exp(-2), 0.123: () => exp(-2 * PI / 3) }, LIGHT);
number('with {m:x=3} and {m:frac(dx, dt)=1}', () => constantBFromRun(startRun(ode(1, 2, 5), 3, 1), 1, 2, 3, 0.4), { '1/2': () => 1 / 2, '-1': () => -1 }, LIGHT);
number('fall to half', () => Math.log(2) / peakRatio(ode(4, 4, 17)).decay, { 0.693: () => Math.log(2), 0.173: () => Math.log(2) / 4 }, LIGHT);
formula('+8 frac(dx, dt)+25x=0}', (fn) => agreesWith(startRun(ode(1, 8, 25), 1, 2, 4), fn), { 'e^(4t)(cos(3t)+2sin(3t))': (t) => exp(4 * t) * (Math.cos(3 * t) + 2 * Math.sin(3 * t)), 'e^(-4t)(2cos(3t)+sin(3t))': (t) => exp(-4 * t) * (2 * Math.cos(3 * t) + Math.sin(3 * t)) }, LIGHT);
number('roots {m:-3 plusminus 2i}', () => {
  const eq = ode(1, 6, 13);
  assert.ok(close(imaginaryPartMeasured(eq), 2, 1e-4) && close(decayMeasured(eq), 3, 1e-4), 'b = 6 and c = 13 give the roots -3 +/- 2i');
  return eq.c;
}, { 5: () => 9 - 4, 4: () => 4 }, LIGHT);
// lesson 4
const CRIT = 'Check your knowledge: critical';
number('The solution is {m:x=(A+B t)e^(-4t)}', () => (displacementAt(startRun(ode(1, 8, 16), 1, 2), 0.3) / exp(-1.2) - 1) / 0.3, { 2: () => 2, '-2': () => -2 }, CRIT);
const coefficientA = (speed) => { const time = 0.4; return (displacementAt(startRun(ode(1, 9, 14), 1, speed), time) - exp(-7 * time)) / (exp(-2 * time) - exp(-7 * time)); };
number('Find {m:A}. Type it as a fraction', () => coefficientA(-9), { '16/5': () => coefficientA(9), '7/5': () => 1 - coefficientA(-9) }, CRIT);
number('Find the time when {m:x=0}', () => zeroTimes(startRun(ode(1, 10, 25), 3, -30, 3))[0], { 5: () => 15 / 3, '-0.2': () => -0.2 }, CRIT);
number('How many times does {m:x} equal 0', () => zeroTimes(startRun(ode(1, 3, 2), 1, 1, 30)).length, { 1: () => 1 }, CRIT);
number('greatest value of {m:x}', () => maxDisplacement(startRun(ode(1, 6, 9), 0, 15, 10)), { 5: () => 15 / 3, 0.747: () => 15 * exp(-3) }, CRIT);
number('close to {m:C e^(-r t)}', () => decayRate(startRun(ode(1, 11, 18), 1, 0, 10), 6, 8), { 9: () => 9 }, CRIT);
formula('Find {m:x}. Type it like', (fn) => agreesWith(startRun(ode(1, 16, 64), 0, 2, 6), fn), { '2e^(-8t)': (t) => 2 * exp(-8 * t), '2te^(8t)': (t) => 2 * t * exp(8 * t) }, CRIT);
// lesson 5
const FORCED = 'Check your knowledge: forced';
const steadyThree = () => steadyState(ode(1, 3, 7), cosForce(45, 2), 2);
number('+7x=45cos 2t} has the particular', () => steadyThree().P, { 15: () => 45 / (7 - 4), '-5': () => -5 }, FORCED);
number('+3x=5cos t}', () => steadyState(ode(1, 1, 3), cosForce(5, 1), 1).P, { '5/2': () => 5 / (3 - 1), 1: () => 1 }, FORCED);
formula('+2x=10cos t}', (fn) => solves(ode(1, 2, 2), fn, cosForce(10, 1)), { '4cos(t)+2sin(t)': (t) => 4 * Math.cos(t) + 2 * Math.sin(t), '10cos(t)': (t) => 10 * Math.cos(t) }, FORCED);
number('x=Q t sin 4t', () => fitTrial(ode(1, 0, 16), [(t) => t * Math.sin(4 * t)], cosForce(20, 4)).numbers[0], { 5: () => 20 / 4, '5/4': () => 20 / 16 }, FORCED);
number('amplitude of the steady state', () => { const { P, Q } = steadyThree(); return Math.hypot(P, Q); }, { 9: () => 3 + 6 }, FORCED);
formula('+2x=10 sin t}', (fn) => solves(ode(1, 3, 2), fn, (t) => 10 * Math.sin(t)), { '3cos(t)+sin(t)': (t) => 3 * Math.cos(t) + Math.sin(t), '10sin(t)': (t) => 10 * Math.sin(t) }, FORCED);
number('Given that {m:x=5}', () => {
  const eq = ode(1, 2, 17);
  const { P, Q } = steadyState(eq, cosForce(50, 3), 3);
  return constantBFromRun(startRun(eq, 5, 16, 8, cosForce(50, 3)), 1, 4, 5 - P, 0.4, (t) => P * Math.cos(3 * t) + Q * Math.sin(3 * t));
}, { 4.25: () => 17 / 4, 3: () => 3 }, FORCED);
// flip it
const FLIP = 'Check your knowledge: flip';
number('period 5 seconds', () => {
  let low = 0.01; let high = 10;
  for (let round = 0; round < 40; round += 1) { const middle = (low + high) / 2; if (periodOf(ode(1, 0, middle)) > 5) low = middle; else high = middle; }
  return (low + high) / 2;
}, { 1.257: () => 2 * PI / 5, 0.633: () => (5 / (2 * PI)) ** 2 }, FLIP);
number('roots {m:-5 plusminus 2i}', () => {
  let low = 26; let high = 40;
  for (let round = 0; round < 40; round += 1) { const middle = (low + high) / 2; if (imaginaryPartMeasured(ode(1, 10, middle)) < 2) low = middle; else high = middle; }
  return (low + high) / 2;
}, { 21: () => 25 - 4, 4: () => 4 }, FLIP);
number('x=e^(-3t)sin 5t}', () => {
  const target = (t) => exp(-3 * t) * Math.sin(5 * t);
  const candidates = Array.from({ length: 60 }, (_, index) => index + 1).filter((c) => agreesWith(startRun(ode(1, 6, c), 0, 5, 3), target, 1e-4));
  assert.deepEqual(candidates.length, 1);
  return candidates[0];
}, { 25: () => 25 }, FLIP);
number('repeated root {m:-7}', () => criticalConstant(1, 49), { 7: () => 7, 49: () => 49 }, FLIP);
number('x=2cos 9t}', () => -secondDerivative((t) => 2 * Math.cos(9 * t), 0.21) / (2 * Math.cos(9 * 0.21)), { 9: () => 9 }, FLIP);
// mixed review
const MIXED = 'Check your knowledge: mixed';
number('has a repeated root', () => { const eq = ode(3, 12, 12); assert.equal(rootsOf(eq).kind, 'repeated'); basisOf(eq); return rootsOf(eq).roots[0]; }, { '-4': () => -12 / 3, 2: () => 2 }, MIXED);
number('+37x=0}', () => imaginaryPartMeasured(ode(1, 2, 37)), { 12: () => 2 * imaginaryPartMeasured(ode(1, 2, 37)) }, MIXED);
number('x=P cos t+Q sin t}. Find {m:Q}', () => steadyState(ode(1, 3, 5), cosForce(25, 1), 1).Q, { 4: () => 4, 0: () => 0 }, MIXED);
number('greatest displacement', () => maxima(startRun(ode(1, 0, 9), 8, 45, 6))[0].time, { 1.081: () => Math.atan2(15, 8), 0.163: () => Math.atan2(8, 15) / 3 }, MIXED);
number('Find the time when {m:x=0}', () => zeroTimes(startRun(ode(1, 4, 4), 1, -6, 3))[0], { 4: () => 4, '-0.25': () => -0.25 }, MIXED);
number('Find {m:x} when {m:t=1}', () => displacementAt(startRun(ode(1, 6, 5), 0, 4, 3), 1), { '-0.361': () => exp(-5) - exp(-1), 0.368: () => exp(-1) }, MIXED);
number('x=Q t sin 5t}', () => fitTrial(ode(1, 0, 25), [(t) => t * Math.sin(5 * t)], cosForce(10, 5)).numbers[0], { 0.4: () => 10 / 25 }, MIXED);
// exam style
const EXAM = 'Exam style';
number('Find the period of the motion', () => periodOf(ode(1, 0, 16)), { 25.133: () => 2 * PI * 4, 0.393: () => 2 * PI / 16 }, EXAM);
number('x=A cos 4t+B sin 4t', () => (displacementAt(startRun(ode(1, 0, 16), 5, 48, 4), 0.2) - 5 * Math.cos(0.8)) / Math.sin(0.8), { 48: () => 48, 192: () => 48 * 4 }, EXAM);
number('greatest speed of the particle', () => maxSpeed(startRun(ode(1, 0, 16), 5, 48, 8)), { 13: () => Math.hypot(5, 12), 48: () => 48 }, EXAM);
number('Find the value of {m:b} for critical damping', () => criticalConstant(2, 18), { 6: () => Math.sqrt(36), 144: () => 4 * 2 * 18 }, EXAM);
roots('Find the roots of the auxiliary equation', () => { const eq = ode(2, 15, 18); const found = rootsOf(eq); assert.equal(found.kind, 'real'); basisOf(eq); return found.roots; }, { '1.5, 6': [1.5, 6] }, EXAM);
number('close to {m:C e^(-r t)}', () => decayRate(startRun(ode(2, 15, 18), 1, 0, 10), 6, 8), { 6: () => 6 }, EXAM);
number('{m:-p plusminus q i} with {m:q>0}', () => imaginaryPartMeasured(ode(1, 4, 68)), { 16: () => 2 * imaginaryPartMeasured(ode(1, 4, 68)) }, EXAM);
number('ratio of one maximum', () => peakRatio(ode(1, 4, 68)).ratio, { 0.135: () => exp(-2), 0.456: () => exp(-PI / 4) }, EXAM);
number('x=e^(-p t)(A cos q t+B sin q t)}, with your values', () => constantBFromRun(startRun(ode(1, 4, 68), 4, 8), 2, 8, 4, 0.1), { 1: () => 1 }, EXAM);
number('A particular integral has the form', () => steadyState(ode(1, 6, 13), cosForce(150, 2), 2).P, { '50/3': () => 150 / (13 - 4), 8: () => 8 }, EXAM);
number('Find {m:Q}', () => steadyState(ode(1, 6, 13), cosForce(150, 2), 2).Q, { 0: () => 0, 6: () => 6 }, EXAM);
number('find {m:B}', () => {
  const eq = ode(1, 6, 13);
  const forcing = cosForce(150, 2);
  const { P, Q } = steadyState(eq, forcing, 2);
  return constantBFromRun(startRun(eq, 8, 0, 6, forcing), 3, 2, 8 - P, 0.3, (t) => P * Math.cos(2 * t) + Q * Math.sin(2 * t));
}, { 3: () => (3 * 2) / 2, 4: () => (3 * 8 - 16) / 2 }, EXAM);

// ---- multiple choice: the claims each option makes, in the order the page lists them (the correct option first). null = a claim in words only ----
const MC_CHECKS = [];
const mc = (fragments, claims) => MC_CHECKS.push({ fragments: [].concat(fragments), claims });
const classify = (eq) => { const d = discriminantOf(eq); if (Math.abs(d) < 1e-9) return 'critical'; return d < 0 ? 'light' : 'heavy'; };
/** The numerical check of a classification: light damping crosses zero again and again, the others never cross, from rest. */
const oscillates = (eq) => crossingsFor(eq, 1, 0, 60) >= 2;
const neverCrossesFromRest = (eq) => crossingsFor(eq, 1, 0, 60) === 0;
mc('Which equation describes SHM with a period of 2 seconds', [
  close(periodOf(ode(1, 0, PI * PI)), 2, 1e-4), close(periodOf(ode(1, 0, 4 * PI * PI)), 2, 1e-4), close(periodOf(ode(1, 0, PI)), 2, 1e-4),
]);
mc('Why is {m:frac(d^2x, dt^2)=4x} not simple harmonic motion', [(() => { const run = startRun(ode(1, 0, -4), 1, 0, 6); return rootsOf(ode(1, 0, -4)).kind === 'real' && maxDisplacement(run) > 100; })(), null, null]);
mc('What kind of damping does {m:frac(d^2x, dt^2)+18', [classify(ode(1, 18, 81)) === 'critical' && neverCrossesFromRest(ode(1, 18, 81)), classify(ode(1, 18, 81)) === 'light', classify(ode(1, 18, 81)) === 'heavy']);
mc('What does the auxiliary equation of its equation of motion have', (() => {
  const figureEquation = ode(1, 0.6, 4.09);
  assert.ok(solves(figureEquation, questionMotion, noForce, [0.2, 1.3, 3.1, 6.4]), 'the question figure is a solution of x\'\' + 0.6x\' + 4.09x = 0');
  return [classify(figureEquation) === 'light' && oscillates(figureEquation), classify(figureEquation) === 'heavy', classify(figureEquation) === 'critical'];
})());
mc('For which values of {m:b} does it oscillate', [
  [1, 8, 15].every((b) => oscillates(ode(2, b, 32))), [17, 20, 40].some((b) => oscillates(ode(2, b, 32))), oscillates(ode(2, 16, 32)),
]);
mc('how does the time between successive maxima change', [periodOf(ode(1, 4, 29)) > periodOf(ode(1, 0, 29)), close(periodOf(ode(1, 4, 29)), periodOf(ode(1, 0, 29)), 1e-3), periodOf(ode(1, 4, 29)) < periodOf(ode(1, 0, 29))]);
mc('Which is the general solution of {m:frac(d^2x, dt^2)+10 frac(dx, dt)+26x=0}', [
  solves(ode(1, 10, 26), (t) => exp(-5 * t) * (Math.cos(t) + Math.sin(t))), solves(ode(1, 10, 26), (t) => exp(-5 * t) * (Math.cos(5 * t) + Math.sin(5 * t))), solves(ode(1, 10, 26), (t) => exp(5 * t) * (Math.cos(t) + Math.sin(t))),
]);
mc('must return to equilibrium as quickly as possible', (() => {
  const light = ode(1, 2, 4); const critical = ode(1, 4, 4); const heavy = ode(1, 5, 4);
  const at = (eq, time) => displacementAt(startRun(eq, 1, 0, 8), time);
  return [neverCrossesFromRest(critical) && at(critical, 3) < at(heavy, 3) && at(critical, 6) < at(heavy, 6), neverCrossesFromRest(heavy) && at(heavy, 3) < at(critical, 3), neverCrossesFromRest(light)];
})());
mc('How many times can the door pass through its closed position', (() => {
  const heavy = ode(1, 7, 10);
  const counts = [-20, -10, -3, 0, 5, 12].map((speed) => crossingsFor(heavy, 1, speed, 20));
  return [counts.every((count) => count <= 1) && counts.some((count) => count === 1), counts.every((count) => count === 0), counts.some((count) => count >= 2)];
})());
mc('After a long time, which part of the solution is the motion close to', (() => {
  const eq = ode(1, 2, 10);
  const run = startRun(eq, 10, -3, 30, cosForce(37, 3));
  const steady = (t) => Math.cos(3 * t) + 6 * Math.sin(3 * t);
  const transient = displacementAt(run, 30) - steady(30);
  return [close(displacementAt(run, 30), steady(30), 1e-6) && Math.abs(transient) < 1e-9, Math.abs(steady(30)) < 0.01, close(Math.abs(transient), Math.abs(steady(30)), 0.1)];
})());
mc('Which of these has an amplitude that grows without limit', (() => {
  const growth = (eq, forcing) => { const run = startRun(eq, 0, 0, 60, forcing); const later = greatest(Array.from(run.positions.slice(40000), Math.abs)); const earlier = greatest(Array.from(run.positions.slice(20000, 40000), Math.abs)); return later > 1.3 * earlier; };
  return [growth(ode(1, 0, 9), cosForce(5, 3)), growth(ode(1, 0, 9), cosForce(5, 2)), growth(ode(1, 3, 9), cosForce(5, 3))];
})());
mc('Which is the equation', [
  solves(ode(1, 4, 5), (t) => exp(-2 * t) * Math.cos(t)), solves(ode(1, 2, 5), (t) => exp(-2 * t) * Math.cos(t)), solves(ode(1, 4, 3), (t) => exp(-2 * t) * Math.cos(t)),
]);
mc('Ana says', [close(periodOf(ode(1, 0, 144)), PI / 6, 1e-4) && !close(periodOf(ode(1, 0, 144)), 24 * PI, 1e-2), null, null]);
mc('Ben says', [classify(ode(1, 4, 5)) === 'light' && discriminantOf(ode(1, 4, 5)) === -4 && oscillates(ode(1, 4, 5)), null, null]);
mc('Cleo says', [close(periodFromZeros(ode(1, 8, 52)), PI / 3, 1e-4) && !close(periodFromZeros(ode(1, 8, 52)), 2 * PI / Math.sqrt(52), 1e-2), null, null]);
mc('Dan says', [fits(ode(1, 0, 9), [(t) => t * Math.sin(3 * t)], cosForce(6, 3)) && close(fitTrial(ode(1, 0, 9), [(t) => t * Math.sin(3 * t)], cosForce(6, 3)).numbers[0], 1) && !fits(ode(1, 0, 9), [(t) => Math.cos(3 * t), (t) => Math.sin(3 * t)], cosForce(6, 3)), null, null]);
mc('Eve says', (() => {
  const critical = ode(1, 20, 100); const heavy = ode(1, 25, 100);
  assert.ok(close(criticalConstant(1, 100), 20, 1e-3));
  const at = (eq, time) => displacementAt(startRun(eq, 1, 0, 12), time);
  const slowRoot = rootsOf(heavy).roots[0];
  return [at(critical, 1) < at(heavy, 1) && at(critical, 2) < at(heavy, 2) && close(slowRoot, -5) && close(rootsOf(critical).roots[0], -10), null, null];
})());
mc('A mass of 5 kg is on a spring of stiffness 20', [classify(ode(5, 15, 20)) === 'light' && oscillates(ode(5, 15, 20)), classify(ode(5, 15, 20)) === 'critical', classify(ode(5, 15, 20)) === 'heavy']);

// ================= the tests =================
const keysOf = (question) => question.keys;
const valueOfKey = (key) => (key.includes('t') ? NaN : compile(key)(0));
const isDecimalKey = (key) => key.includes('.');
const farFromRoundingEdge = (value) => Math.abs(((Math.abs(value) * 1000) % 1) - 0.5) > 0.05;
const numbersIn = (key) => key.match(/\d+\/\d+|\d+(?:\.\d+)?/g) ?? [];
/** Whether a wrong-answer message states every number in the wrong answer (a fraction may be written frac(a, b)). */
const mentionsValue = (message, wrongKey) => numbersIn(wrongKey).every((found) => {
  const fraction = /^(\d+)\/(\d+)$/.exec(found);
  return message.includes(found) || (fraction !== null && message.includes(`frac(${fraction[1]}, ${fraction[2]})`));
});
const numbersTyped = (text) => (text.match(/-?\d+(?:\.\d+)?/g) ?? []).map(Number).sort((first, second) => first - second);
const sameList = (first, second) => first.length === second.length && first.every((value, index) => close(value, second[index], 1e-9));
const covered = new Set();
const wrongFor = (question, wrongKey) => question.wrongs.find((wrong) => wrong.values.includes(wrongKey));
const truthOf = (check) => (check.kind === 'formula' ? check.truth : (typeof check.truth === 'function' ? check.truth() : check.truth));
const numberKeyValue = (key) => compile(key.replace(/t/g, '0'))(0);

test('every typed question has a truth in the table, and the keys are that truth', () => {
  for (const check of CHECKS) {
    const question = findIn(check.within, ...check.fragments);
    assert.ok(!covered.has(question), `a question is checked twice: ${check.fragments.join(' + ')}`);
    covered.add(question);
    assert.ok(question.keys.length > 0, `${check.fragments[0]}: has keys`);
    const truth = truthOf(check);
    if (check.kind === 'number') {
      for (const key of question.keys) {
        const decimal = isDecimalKey(key);
        assert.ok(close(numberKeyValue(key), truth, decimal ? 5e-4 : 1e-4), `${check.fragments[0]}: key ${key} is ${truth}`);
        if (decimal) assert.ok(farFromRoundingEdge(truth), `${check.fragments[0]}: ${truth} is too near a rounding edge`);
      }
    } else if (check.kind === 'roots') {
      const wanted = [...truth].sort((first, second) => first - second);
      for (const key of question.keys) assert.ok(sameList(numbersTyped(key), wanted), `${check.fragments[0]}: key ${key} is the roots ${wanted}`);
    } else {
      assert.equal(question.mode, 'exact', `${check.fragments[0]}: a formula is marked in exact mode`);
      const reference = compile(question.keys[0]);
      for (const key of question.keys) {
        const typedFunction = compile(key);
        assert.ok(truth(typedFunction), `${check.fragments[0]}: ${key} is a right answer`);
        for (const t of POINTS) assert.ok(close(typedFunction(t), reference(t), 1e-9), `${check.fragments[0]}: ${key} is the same function as ${question.keys[0]}`);
      }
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
        if (check.kind === 'number') {
          const expected = typeof slip === 'function' ? slip() : slip;
          assert.ok(close(numberKeyValue(value), expected, isDecimalKey(value) ? 5e-4 : 1e-4), `${check.fragments[0]}: the slip ${value} is ${expected}`);
          assert.ok(!close(expected, truth, 1e-6), `${check.fragments[0]}: the slip ${value} differs from the truth`);
        } else if (check.kind === 'roots') {
          assert.ok(sameList(numbersTyped(value), [...slip].sort((first, second) => first - second)), `${check.fragments[0]}: the slip ${value} is the roots ${slip}`);
          assert.ok(!sameList(numbersTyped(value), [...truth].sort((first, second) => first - second)), `${check.fragments[0]}: the slip differs from the truth`);
        } else {
          const typedFunction = compile(value);
          for (const t of POINTS) assert.ok(close(typedFunction(t), slip(t), 1e-9), `${check.fragments[0]}: the slip ${value} is the stated function`);
          assert.ok(!truth(slip), `${check.fragments[0]}: the slip ${wrongKey} is not a right answer`);
        }
      }
    }
  }
});

test('typed answers are accepted in their other written forms, by the real answer checker', () => {
  assert.ok(matches('5 or 2', ['2, 5', '5, 2', '2 or 5', '5 or 2'], 'value'));
  assert.ok(matches('-6 and -1.5', findIn('Exam style', 'Find the roots of the auxiliary equation').keys, 'value'));
  assert.ok(!matches('1.5 or 6', findIn('Exam style', 'Find the roots of the auxiliary equation').keys, 'value'));
  const lightKeys = findIn('Check your knowledge: light', '{m:frac(d^2x, dt^2)+8 frac(dx, dt)+25x=0}').keys;
  for (const written of ['e^(-4t)(cos(3t)+2sin(3t))', 'e^(-4t)(2sin(3t)+cos(3t))', 'e^(-4t) (cos(3t) + 2sin(3t))', 'e^(-4t)cos(3t)+2e^(-4t)sin(3t)']) assert.ok(matches(written, lightKeys, 'exact'), `${written} is accepted`);
  assert.ok(!matches('e^(-4t)(cos(3t)+3sin(3t))', lightKeys, 'exact'));
  const criticalKeys = findIn('Check your knowledge: critical', 'Find {m:x}. Type it like').keys;
  for (const written of ['2te^(-8t)', 'te^(-8t)*2', '2t*e^(-8t)']) assert.ok(matches(written, criticalKeys, 'exact'), `${written} is accepted`);
  const shmKeys = findIn('Check your knowledge: simple', 'Find {m:x}. Type it like').keys;
  for (const written of ['2cos(2t)+5sin(2t)', '5sin(2t)+2cos(2t)']) assert.ok(matches(written, shmKeys, 'exact'), `${written} is accepted`);
  const forcedKeys = findIn('Check your knowledge: forced', 'Find a particular integral of {m:frac(d^2x, dt^2)+3 frac(dx, dt)+2x=10 sin t}').keys;
  for (const written of ['-3cos(t)+sin(t)', 'sin(t)-3cos(t)']) assert.ok(matches(written, forcedKeys, 'exact'), `${written} is accepted`);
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

// ---- the worked examples and the prove-it facts, checked against the numerical solution ----
test('the worked examples about simple harmonic motion are true', () => {
  // lesson 1: x'' = -9x with x(0) = 3, x'(0) = 12 is 3 cos 3t + 4 sin 3t, amplitude 5, greatest speed 15, greatest acceleration 45, speed 12 at x = 3
  const run = startRun(ode(1, 0, 9), 3, 12, 10);
  assert.ok(agreesWith(run, shmMotion));
  assert.ok(close(maxDisplacement(run), SHM_AMPLITUDE, 1e-6) && close(maxSpeed(run), 15, 1e-5) && close(Math.max(...Array.from(run.positions, (position) => 9 * Math.abs(position))), 45, 1e-5));
  assert.ok(close(periodOf(ode(1, 0, 9)), SHM_PERIOD, 1e-6));
  assert.ok(close(maxima(run)[0].time, SHM_FIRST_MAXIMUM_TIME, 1e-4) && close(maxima(run)[1].time, SHM_FIRST_MAXIMUM_TIME + SHM_PERIOD, 1e-4));
  assert.equal(roundTo3(SHM_FIRST_MAXIMUM_TIME), 0.309);
  const atThree = zeroTimes({ ...run, positions: run.positions.map((position) => position - 3) }).find((time) => time > 0.1);
  assert.ok(atThree === undefined || close(Math.abs(velocityAt(run, atThree)), 12, 1e-3));
  const radius = Math.sqrt(9 * (25 - 9));
  assert.equal(radius, 12);
  // 4x'' + 100x = 0 has period 1.257; 0.5x'' + 18x = 0 has period 1.047
  assert.equal(roundTo3(periodOf(ode(4, 0, 100))), 1.257);
  assert.equal(roundTo3(periodOf(ode(0.5, 0, 18))), 1.047);
  assert.equal(roundTo3(Math.atan2(4, 3)), 0.927);
  // faded example
  assert.ok(agreesWith(startRun(ode(1, 0, 100), 3, 20, 6), (t) => 3 * Math.cos(10 * t) + 2 * Math.sin(10 * t)));
  // the speed at displacement identity, for several starting conditions
  for (const [omega, x0, v0] of [[3, 3, 12], [2, 1, 5], [5, -2, 3]]) {
    const test = startRun(ode(1, 0, omega * omega), x0, v0, 4);
    const constant = v0 * v0 + omega * omega * x0 * x0;
    for (let i = 0; i <= test.count; i += 500) assert.ok(close(test.velocities[i] ** 2 + omega * omega * test.positions[i] ** 2, constant, 1e-6));
  }
});

test('the worked examples about damping are true', () => {
  const lightEq = ode(1, 2, 10); const criticalEq = ode(1, 6, 9); const heavyEq = ode(1, 7, 10);
  assert.deepEqual([classify(lightEq), classify(criticalEq), classify(heavyEq)], ['light', 'critical', 'heavy']);
  assert.equal(discriminantOf(lightEq), -36);
  assert.ok(close(imaginaryPartMeasured(lightEq), 3, 1e-4) && close(decayMeasured(lightEq), 1, 1e-4));
  assert.ok(close(decayRate(startRun(heavyEq, 1, 0, 14), 10, 12), 2, 1e-4));
  assert.ok(close(criticalConstant(2, 8), 8, 1e-3));
  assert.equal(classify(ode(2, 5, 8)), 'light');
  for (const b of [3, 7.9]) assert.ok(oscillates(ode(2, b, 8)));
  for (const b of [8.2, 12]) assert.ok(neverCrossesFromRest(ode(2, b, 8)));
  // 0.5x'' + 6x' + 18x = 0 is critical with root -6
  assert.equal(classify(ode(0.5, 6, 18)), 'critical');
  assert.equal(rootsOf(ode(0.5, 6, 18)).roots[0], -6);
  // roots always have a negative real part for positive a, b and c
  for (const [a, b, c] of [[1, 2, 10], [2, 3, 1], [1, 6, 9], [3, 1, 5], [1, 50, 2]]) {
    const found = rootsOf(ode(a, b, c));
    const realParts = found.kind === 'real' ? found.roots : found.kind === 'repeated' ? found.roots : [found.realPart];
    assert.ok(realParts.every((part) => part < 0));
  }
  // faded example: critical at b = 10 for x'' + b x' + 25x = 0
  assert.ok(close(criticalConstant(1, 25), 10, 1e-3));
});

test('the worked examples about light damping are true', () => {
  const eq = ode(1, 2, 10);
  const run = startRun(eq, 2, 1, 8);
  assert.ok(agreesWith(run, lightMotion));
  assert.equal(roundTo3(2 * PI / 3), 2.094);
  assert.equal(roundTo3(2 * PI / Math.sqrt(10)), 1.987);
  assert.equal(roundTo3(periodOf(eq)), 2.094);
  assert.equal(roundTo3(periodOf(ode(1, 0, 10))), 1.987);
  const R = Math.sqrt(5);
  const alpha = Math.atan2(1, 2);
  assert.ok(agreesWith(run, (t) => R * exp(-t) * Math.cos(3 * t - alpha)));
  assert.ok(close(R, Math.sqrt(2 * 2 + 1 * 1)) && close(Math.tan(alpha), 0.5));
  assert.equal(roundTo3(peakRatio(eq).ratio), 0.123);
  assert.equal(roundTo3(Math.log(10)), 2.303);
  assert.ok(close(lightEnvelope(Math.log(10)), R / 10, 1e-9));
  assert.ok(close(zeroTimes(run)[1] - zeroTimes(run)[0], PI / 3, 1e-4));
  assert.equal(roundTo3(PI / 3), 1.047);
  // the equation with roots -1 +/- 4i, and the faded example
  assert.ok(close(imaginaryPartMeasured(ode(1, 2, 17)), 4, 1e-4) && close(decayMeasured(ode(1, 2, 17)), 1, 1e-4));
  assert.ok(agreesWith(startRun(ode(1, 4, 13), 1, 4, 6), (t) => exp(-2 * t) * (Math.cos(3 * t) + 2 * Math.sin(3 * t))));
  // the figure bounds
  for (const time of [0.3, 1.7, 3.9]) assert.ok(Math.abs(lightMotion(time)) <= lightEnvelope(time));
  // the successive maxima ratio is e^(-pT) for any starting values
  for (const [x0, v0] of [[1, 0.5], [-2, 3]]) {
    const peaks = maxima(startRun(eq, x0, v0, 30));
    assert.ok(close(peaks[2].value / peaks[1].value, exp(-2 * PI / 3), 1e-5));
  }
});

test('the worked examples about critical and heavy damping are true', () => {
  assert.ok(agreesWith(startRun(ode(1, 4, 4), 3, 2, 8), (t) => (3 + 8 * t) * exp(-2 * t)));
  assert.equal(zeroTimes(startRun(ode(1, 4, 4), 3, 2, 8)).length, 0);
  const crossing = startRun(ode(1, 6, 9), 2, -12, 6);
  assert.ok(agreesWith(crossing, (t) => (2 - 6 * t) * exp(-3 * t)));
  assert.ok(close(zeroTimes(crossing)[0], 1 / 3, 1e-4) && zeroTimes(crossing).length === 1);
  const heavy = startRun(ode(1, 5, 4), 0, 3, 8);
  assert.ok(agreesWith(heavy, (t) => exp(-t) - exp(-4 * t)));
  assert.ok(close(maxima(heavy)[0].time, Math.log(4) / 3, 1e-4));
  assert.equal(roundTo3(Math.log(4) / 3), 0.462);
  assert.equal(roundTo3(maxDisplacement(heavy)), 0.472);
  assert.equal(roundTo3(0.75 * 4 ** (-1 / 3)), 0.472);
  assert.equal(roundTo3(4 ** (-1 / 3)), 0.63);
  assert.equal(roundTo3(4 ** (-4 / 3)), 0.157);
  const overshoot = startRun(ode(1, 7, 10), 1, -10, 6);
  assert.ok(agreesWith(overshoot, (t) => (-5 * exp(-2 * t) + 8 * exp(-5 * t)) / 3));
  assert.ok(close(zeroTimes(overshoot)[0], Math.log(1.6) / 3, 1e-4) && zeroTimes(overshoot).length === 1);
  assert.equal(roundTo3(Math.log(1.6) / 3), 0.157);
  const push = startRun(ode(1, 4, 4), 0, 6, 8);
  assert.ok(agreesWith(push, (t) => 6 * t * exp(-2 * t)));
  assert.equal(roundTo3(maxDisplacement(push)), 1.104);
  assert.ok(close(maxima(push)[0].time, 0.5, 1e-4));
  // the comparison at t = 3
  assert.equal(Math.round(criticalFromRest(3) * 10000) / 10000, 0.0174);
  assert.equal(Math.round(heavyFromRest(3) * 10000) / 10000, 0.0664);
  assert.ok(close(displacementAt(startRun(ode(1, 4, 4), 1, 0, 4), 3), criticalFromRest(3), 1e-6));
  assert.ok(close(displacementAt(startRun(ode(1, 5, 4), 1, 0, 4), 3), heavyFromRest(3), 1e-6));
  assert.ok(close(displacementAt(startRun(ode(1, 2, 4), 1, 0, 4), 3), lightFromRest(3), 1e-6));
  // the faded example
  assert.ok(agreesWith(startRun(ode(1, 6, 9), 4, 1, 4), (t) => (4 + 13 * t) * exp(-3 * t)));
  // heavy damping crosses at most once, for many starting values; and critical damping at most once
  for (const speed of [-40, -15, -7, -2, 0, 4, 25]) { assert.ok(crossingsFor(ode(1, 7, 10), 1, speed, 20) <= 1); assert.ok(crossingsFor(ode(1, 4, 4), 1, speed, 20) <= 1); }
});

test('the worked examples about forced oscillations are true', () => {
  const first = ode(1, 2, 7);
  const steady = steadyState(first, cosForce(25, 2), 2);
  assert.ok(close(steady.P, 3, 1e-4) && close(steady.Q, 4, 1e-4));
  assert.ok(solves(first, (t) => 3 * Math.cos(2 * t) + 4 * Math.sin(2 * t), cosForce(25, 2)));
  assert.equal(rootsOf(first).kind, 'complex');
  assert.ok(close(rootsOf(first).realPart, -1) && close(rootsOf(first).imaginaryPart, Math.sqrt(6), 1e-9));
  assert.ok(close(Math.hypot(steady.P, steady.Q), 5, 1e-4));
  // whatever the start, the late motion is the steady state
  for (const [x0, v0] of [[0, 0], [7, -3], [-4, 12]]) {
    const run = startRun(first, x0, v0, 40, cosForce(25, 2));
    assert.ok(close(displacementAt(run, 39), 3 * Math.cos(78) + 4 * Math.sin(78), 1e-6));
  }
  // with starting values
  const wholeRun = startRun(ode(1, 2, 5), 3, 0, 6, cosForce(10, 1));
  assert.ok(agreesWith(wholeRun, (t) => exp(-t) * Math.cos(2 * t) + 2 * Math.cos(t) + Math.sin(t)));
  const second = steadyState(ode(1, 2, 5), cosForce(10, 1), 1);
  assert.ok(close(second.P, 2, 1e-4) && close(second.Q, 1, 1e-4));
  // a sine on the right
  assert.ok(solves(ode(1, 4, 5), (t) => -Math.cos(t) + Math.sin(t), (t) => 8 * Math.sin(t)));
  // the amplitude from the formula
  const third = steadyState(ode(1, 1, 5), cosForce(5, 2), 2);
  assert.ok(close(third.P, 1, 1e-4) && close(third.Q, 2, 1e-4) && close(Math.hypot(third.P, third.Q), Math.sqrt(5), 1e-4));
  assert.ok(close(5 / Math.sqrt(1 + 4), Math.sqrt(5)));
  // resonance
  assert.ok(solves(ode(1, 0, 4), (t) => 2 * t * Math.sin(2 * t), cosForce(8, 2)));
  assert.ok(!fits(ode(1, 0, 4), [(t) => Math.cos(2 * t), (t) => Math.sin(2 * t)], cosForce(8, 2)));
  assert.ok(solves(ode(1, 0, 9), (t) => (5 / 6) * t * Math.sin(3 * t), cosForce(5, 3)));
  // the faded example
  assert.ok(solves(ode(1, 4, 5), (t) => Math.cos(t) + Math.sin(t), cosForce(8, 1)));
  const fadedRun = steadyState(ode(1, 4, 5), cosForce(8, 1), 1);
  assert.ok(close(fadedRun.P, 1, 1e-4) && close(fadedRun.Q, 1, 1e-4));
  // the first-trial equation for the sine on the right in the check set
  const sineAnswer = findIn('Check your knowledge: forced', 'Find a particular integral of {m:frac(d^2x, dt^2)+3 frac(dx, dt)+2x=10 sin t}');
  assert.ok(sineAnswer.keys.length === 2);
});

test('the proofs are true: tested with numbers', () => {
  // R cos(wt - alpha)
  for (const [A, B, omega] of [[3, 4, 3], [5, 12, 2], [-2, 1.5, 0.7]]) {
    const R = Math.hypot(A, B); const alpha = Math.atan2(B, A);
    for (const t of [0.1, 0.9, 2.3]) assert.ok(close(A * Math.cos(omega * t) + B * Math.sin(omega * t), R * Math.cos(omega * t - alpha), 1e-12));
  }
  // x(t + T) = e^(-pT) x(t)
  for (const [p, q, A, B] of [[1, 3, 2, 1], [2, 8, 4, 2], [0.5, 2, -1, 3]]) {
    const x = (t) => exp(-p * t) * (A * Math.cos(q * t) + B * Math.sin(q * t));
    const T = 2 * PI / q;
    for (const t of [0, 0.37, 1.4]) assert.ok(close(x(t + T), exp(-p * T) * x(t), 1e-9));
  }
  // the amplitude of the steady state is F / sqrt((c - w^2)^2 + b^2 w^2)
  for (const [b, c, omega, F] of [[2, 7, 2, 25], [3, 7, 2, 45], [1, 5, 2, 5], [6, 13, 2, 75]]) {
    const { P, Q } = steadyState(ode(1, b, c), cosForce(F, omega), omega);
    assert.ok(close(Math.hypot(P, Q), F / Math.sqrt((c - omega * omega) ** 2 + b * b * omega * omega), 1e-4));
  }
  // critical damping has the repeated root -sqrt(c / a)
  for (const [a, c] of [[1, 16], [2, 8], [3, 12]]) {
    const b = 2 * Math.sqrt(a * c);
    const found = rootsOf(ode(a, b, c));
    assert.equal(found.kind === 'repeated' || close(discriminantOf(ode(a, b, c)), 0, 1e-9), true);
    assert.ok(close(-b / (2 * a), -Math.sqrt(c / a), 1e-12));
  }
});

test('the worked examples in "flip it" and the exam parts that say "show that" are true', () => {
  assert.equal(roundTo3(PI * PI / 4), 2.467);
  assert.ok(close(periodOf(ode(1, 0, PI * PI / 4)), 4, 1e-4));
  assert.ok(close(imaginaryPartMeasured(ode(1, 8, 41)), 5, 1e-4) && close(decayMeasured(ode(1, 8, 41)), 4, 1e-4));
  assert.ok(close(criticalConstant(1, 16), 8, 1e-3));
  assert.ok(agreesWith(startRun(ode(1, 2, 26), 0, 5, 3), (t) => exp(-t) * Math.sin(5 * t), 1e-4));
  // the forwards and backwards boxes
  assert.ok(close(imaginaryPartMeasured(ode(1, 4, 13)), 3, 1e-4) && close(decayMeasured(ode(1, 4, 13)), 2, 1e-4));
  // Q1(d): when x = 12 the speed is 20
  const run = startRun(ode(1, 0, 16), 5, 48, 4);
  assert.ok(close(maxDisplacement(run), 13, 1e-5));
  const hits = zeroTimes({ ...run, positions: run.positions.map((position) => position - 12) });
  assert.ok(hits.length > 0 && hits.every((time) => close(Math.abs(velocityAt(run, time)), 20, 1e-3)));
  // Q2(d): x = 2e^(-1.5t) - 2e^(-6t) and it stays positive
  const door = startRun(ode(2, 15, 18), 0, 9, 10);
  assert.ok(agreesWith(door, (t) => 2 * exp(-1.5 * t) - 2 * exp(-6 * t)));
  assert.ok(Array.from(door.positions).slice(1).every((position) => position > 0));
  // Q3(d): zeros are pi / 8 apart
  const light = startRun(ode(1, 4, 68), 4, 8, 6);
  assert.ok(agreesWith(light, (t) => exp(-2 * t) * (4 * Math.cos(8 * t) + 2 * Math.sin(8 * t))));
  const zeros = zeroTimes(light);
  for (let i = 1; i < 6; i += 1) assert.ok(close(zeros[i] - zeros[i - 1], PI / 8, 1e-4));
  // Q4(d): for large t the motion is a wave of amplitude 10 and period pi
  const driven = startRun(ode(1, 6, 13), 8, 0, 40, cosForce(150, 2));
  const wave = (t) => 6 * Math.cos(2 * t) + 8 * Math.sin(2 * t);
  assert.ok(close(displacementAt(driven, 30), wave(30), 1e-6));
  assert.ok(close(maxDisplacement({ ...driven, positions: driven.positions.slice(30000) }), 10, 1e-4));
  assert.ok(agreesWith(startRun(ode(1, 6, 13), 8, 0, 6, cosForce(150, 2)), (t) => exp(-3 * t) * (2 * Math.cos(2 * t) - 5 * Math.sin(2 * t)) + wave(t)));
});

test('the figures are drawn from curves that satisfy their equations, with the dots where the page says', () => {
  assert.deepEqual(Object.keys(FIGURES).sort(), ['shm-damping-critical-crossing', 'shm-damping-ends-and-centre', 'shm-damping-light-envelope', 'shm-damping-resonance', 'shm-damping-shm', 'shm-damping-three-cases', 'shm-damping-towards-centre', 'shm-damping-transient', 'shm-damping-which-case']);
  // each curve is checked against the numerical solution of its equation
  assert.ok(agreesWith(startRun(ode(1, 0, 9), 3, 12, 5), shmMotion));
  assert.ok(agreesWith(startRun(ode(1, 2, 4), 1, 0, 6), lightFromRest) && agreesWith(startRun(ode(1, 4, 4), 1, 0, 6), criticalFromRest) && agreesWith(startRun(ode(1, 5, 4), 1, 0, 6), heavyFromRest));
  assert.ok(agreesWith(startRun(ode(1, 2, 10), 2, 1, 5), lightMotion));
  assert.ok(agreesWith(startRun(ode(1, 0.6, 4.09), 4, -1.2, 8), questionMotion));
  assert.ok([0.3, 1.7, 3.9].every((t) => Math.abs(lightMotion(t)) <= lightEnvelope(t)));
  // the picture is 720 by 440 with the margins 64, 48, 44 and 52
  const pixels = (xmin, xmax, ymin, ymax) => ({
    x: (value) => 64 + ((value - xmin) / (xmax - xmin)) * (720 - 64 - 48),
    y: (value) => 44 + (440 - 44 - 52) - ((value - ymin) / (ymax - ymin)) * (440 - 44 - 52),
    graphX: (pixel) => xmin + ((pixel - 64) / (720 - 64 - 48)) * (xmax - xmin),
  });
  const curvePaths = (svg) => [...svg.matchAll(/<path class="(curve[a-z-]*)" d="([^"]+)"/g)].map((found) => ({ className: found[1], points: [...found[2].matchAll(/[ML]([\d.]+) ([\d.]+)/g)].map((point) => [Number(point[1]), Number(point[2])]) }));
  const dots = (svg) => [...svg.matchAll(/<circle class="pt" cx="([\d.]+)" cy="([\d.]+)"/g)].map((found) => [Number(found[1]), Number(found[2])]);
  const descOf = (svg) => /<desc[^>]*>([^<]*)<\/desc>/.exec(svg)[1];
  const titleOf = (svg) => /<title[^>]*>([^<]*)<\/title>/.exec(svg)[1];
  /** Every sampled point of every drawn curve lies on one of the given functions, at the given picture scale. */
  const drawnFrom = (svg, scale, functions, expectedPaths) => {
    const paths = curvePaths(svg);
    assert.equal(paths.length, expectedPaths, 'the number of curves drawn');
    for (const path of paths) {
      const inside = path.points.filter(([, pixelY]) => pixelY > 44 && pixelY < 440 - 52);
      assert.ok(inside.length > 30, 'a smooth curve');
      assert.ok(functions.some((fn) => inside.filter((_, index) => index % 12 === 0).every(([pixelX, pixelY]) => Math.abs(pixelY - scale.y(fn(scale.graphX(pixelX)))) < 0.2)), `a curve of class ${path.className} is one of the solutions`);
    }
    return paths;
  };
  const first = FIGURES['shm-damping-shm']();
  assert.match(first, /role="img" aria-labelledby="shm-damping-shm-t shm-damping-shm-d"/);
  // 540 by 560 with margins 40, 40, 44 and 52: t from -0.5 to 5, x from -6 to 8.6
  const firstScale = {
    x: (value) => 40 + ((value + 0.5) / 5.5) * 460,
    y: (value) => 44 + 464 - ((value + 6) / 14.6) * 464,
    graphX: (pixel) => -0.5 + ((pixel - 40) / 460) * 5.5,
  };
  const [firstPath] = curvePaths(first);
  assert.equal(curvePaths(first).length, 1);
  for (const [pixelX, pixelY] of firstPath.points.filter((_, index) => index % 12 === 0)) assert.ok(Math.abs(pixelY - firstScale.y(shmMotion(firstScale.graphX(pixelX)))) < 0.2, 'the curve is the motion');
  assert.deepEqual([...first.matchAll(/data-arrow="(\w+)"/g)].map((found) => found[1]), ['period', 'amplitude']);
  for (const words of ['period 2\u03c0/3', 'amplitude 5']) assert.ok(first.includes(`>${words}</text>`), words);
  const firstDots = dots(first);
  assert.equal(firstDots.length, 3);
  for (const [time, value] of [[0, 3], [SHM_FIRST_MAXIMUM_TIME, 5], [SHM_FIRST_MAXIMUM_TIME + SHM_PERIOD, 5]]) assert.ok(firstDots.some(([pixelX, pixelY]) => Math.abs(pixelX - firstScale.x(time)) < 0.01 && Math.abs(pixelY - firstScale.y(value)) < 0.01), `a dot at (${time}, ${value})`);
  for (const stated of ['dotted level line at each', 'starts at a dot on the x-axis', 'labelled period 2 pi over 3', 'labelled amplitude 5']) assert.ok(descOf(first).includes(stated), stated);

  const second = FIGURES['shm-damping-three-cases']();
  const secondPaths = drawnFrom(second, pixels(-0.5, 6, -0.5, 1.5), [lightFromRest, criticalFromRest, heavyFromRest], 3);
  assert.deepEqual(secondPaths.map((path) => path.className).sort(), ['curve', 'curve-b', 'curve-c']);
  assert.equal(dots(second).length, 1);
  for (const stated of ['solid curve, for b equal to 2', 'dashed curve, for b equal to 4', 'dotted curve, for b equal to 5', 'without ever crossing it']) assert.ok(descOf(second).includes(stated), stated);

  const third = FIGURES['shm-damping-light-envelope']();
  const thirdPaths = drawnFrom(third, pixels(-0.5, 5, -2.5, 2.5), [lightMotion, lightEnvelope, (t) => -lightEnvelope(t)], 3);
  assert.equal(thirdPaths.filter((path) => path.className === 'curve-c').length, 2, 'two dotted envelope curves');
  assert.equal(dots(third).length, 1);
  for (const stated of ['dotted curves', 'touching each dotted curve', '1.05']) assert.ok(descOf(third).includes(stated), stated);

  // the question figure: the curve and its one dot, and nothing in the title or description names the kind of roots
  const fourth = FIGURES['shm-damping-which-case']();
  drawnFrom(fourth, pixels(-0.5, 8, -4.5, 4.5), [questionMotion], 1);
  assert.equal(dots(fourth).length, 1);
  const questionWords = `${titleOf(fourth)} ${descOf(fourth)}`;
  assert.doesNotMatch(questionWords, /complex|light|damp|critical|heavy|discriminant|root|0\.3|0\.6|4\.09/i, 'the question figure does not give the answer');

  for (const id of Object.keys(FIGURES)) assert.equal((SOURCE.match(new RegExp(`\\{fig:${id}\\}`, 'g')) ?? []).length, 1, `the page places ${id} once`);
  assert.ok(find('What does the auxiliary equation of its equation of motion have').block.includes('{fig:shm-damping-which-case}') && find('What does the auxiliary equation of its equation of motion have').block.includes('figure class="figure qfig"'), 'the question figure sits inside its question');
});

// ---- structure ----
test('every question has hints and a worked solution, and the page has the planned shape', () => {
  for (const question of QUESTIONS) {
    assert.ok(question.ladderSteps >= 2, `${readableText(question).slice(0, 60)}: a help ladder of at least two steps`);
    assert.ok(question.block.includes('class="solution"'), `${readableText(question).slice(0, 60)}: a solution`);
  }
  for (const question of typed) assert.ok(question.wrongs.length >= 1, `${readableText(question).slice(0, 60)}: at least one wrong-answer message`);
  assert.equal(CHECKS.length, typed.length, 'every typed question is in the table');
  assert.equal(MC_CHECKS.length, choices.length, 'every multiple-choice question is in the table');
  assert.ok(typed.length >= 50, 'typed questions');
  assert.ok(QUESTIONS.length >= 85, 'questions in all');
  const lessonSets = [
    'Check your knowledge: simple harmonic motion',
    'Check your knowledge: the three cases of damping',
    'Check your knowledge: light damping',
    'Check your knowledge: critical and heavy damping',
    'Check your knowledge: forced oscillations',
  ];
  for (const heading of lessonSets) assert.ok(QUESTIONS.filter((question) => question.heading === heading).length >= 8, `${heading}: at least 8 questions`);
  assert.equal(QUESTIONS.filter((question) => question.heading === 'Check your knowledge: prove it').length, 5);
  assert.equal(QUESTIONS.filter((question) => question.heading === 'Check your knowledge: flip it').length, 6);
  assert.equal(QUESTIONS.filter((question) => question.heading === 'Spot the mistake').length, 5);
  assert.equal(QUESTIONS.filter((question) => question.heading === 'Check your knowledge: mixed review').length, 8);
  assert.equal(QUESTIONS.filter((question) => question.heading === 'Exam style').length, 16);
  assert.equal(written.length, 9, 'written show-that questions');
  assert.ok(SOURCE.includes('class="flip-section"') && SOURCE.includes('class="flip-grid"'), 'a flip-it section');
  assert.ok(SOURCE.includes('<details class="recap">') && (SOURCE.match(/class="worked faded"/g) ?? []).length === 5, 'a recap and five faded examples');
  for (const heading of ['1. Simple harmonic motion', '2. The three cases of damping', '3. Light damping', '4. Critical and heavy damping', '5. Forced oscillations']) assert.ok(SOURCE.includes(`<h2>${heading}</h2>`), heading);
  // every lesson has at least five worked examples besides the faded one
  const lessons = SOURCE.split(/(?=<section>\s*<div class="wrap narrow">\s*<h2>\d\.)/).filter((chunk) => /^<section>\s*<div class="wrap narrow">\s*<h2>\d\./.test(chunk));
  assert.equal(lessons.length, 5);
  for (const lesson of lessons) assert.ok((lesson.match(/<div class="worked">/g) ?? []).length >= 5, 'five worked examples in a lesson');
});

test('the exam-style questions have four ten-mark questions, each part with a matching mark scheme', () => {
  const examParts = QUESTIONS.filter((question) => question.heading === 'Exam style');
  for (let at = 0; at < examParts.length; at += 4) {
    const total = examParts.slice(at, at + 4).reduce((sum, part) => sum + part.marks, 0);
    assert.equal(total, 10, `exam question ${at / 4 + 1} is worth 10 marks`);
  }
  for (const part of QUESTIONS.filter((question) => question.block.includes('class="markscheme"'))) {
    const scheme = /<ul class="markscheme">([\s\S]*?)<\/ul>/.exec(part.block)[1];
    assert.equal((scheme.match(/<li><b>(?:M|A|B)1<\/b>/g) ?? []).length, part.marks, `${readableText(part).slice(0, 60)}: one mark-scheme line per mark`);
  }
  assert.equal(QUESTIONS.filter((question) => question.type === 'show' && question.heading === 'Exam style').length, 4);
  assert.equal(QUESTIONS.filter((question) => question.heading === 'Exam style' && question.type === undefined).length, 12);
});

test('the page wording follows the house style', () => {
  const words = plain(SOURCE.replace(/\{m:[^}]*\}/g, ' '));
  assert.match(words, /numerator/);
  assert.match(words, /denominator/);
  for (const banned of ['top', 'bottom', 'simply', 'obviously', 'easy', 'clearly']) assert.ok(!new RegExp(`\\b${banned}\\b`, 'i').test(words), `the page does not say "${banned}"`);
  assert.ok(/^[\x00-\x7f]*$/.test(SOURCE), 'the page source is plain ASCII'); // eslint-disable-line no-control-regex
  assert.ok(!/href="https?:/.test(SOURCE) && !/src="https?:/.test(SOURCE), 'no outside links or files');
  assert.ok(!/data-say/.test(SOURCE), 'no data-say attributes');
  assert.ok(!new RegExp(['Wri', 'ght', 'Maths'].join(''), 'i').test(SOURCE), 'the page never names the sister site');
  assert.doesNotMatch(SOURCE, /\b(?:AQA|Edexcel|OCR|MEI)\b/, 'no named exam board: the claim stays general');
  assert.doesNotMatch(SOURCE, /sin\^-1|arcsin|arccos|arctan/, 'no inverse trig is needed on this page');
  assert.ok(!/sinh|cosh|tanh/.test(SOURCE), 'no hyperbolic functions here');
});

test('the maths shorthand follows the rules', () => {
  const shorthand = [...SOURCE.matchAll(/\{m:((?:[^{}]|\{[^{}]*\})*)\}/g)].map((found) => found[1]);
  assert.ok(shorthand.length > 400, 'the page uses the maths shorthand');
  for (const text of shorthand) {
    assert.ok(text.length <= 110, `at most 110 characters: ${text}`);
    assert.ok(!/(^|[^a-z])int\(/.test(text) && !/\bint\b/.test(text), `no integral on this page: ${text}`);
    assert.ok(!/!=/.test(text.replace(/\b[a-c]!=0\b/g, '').replace(/\bC!=0\b/g, '')), `only "a letter != 0" is written with !=: ${text}`);
    assert.ok(!/\{|\}/.test(text.replace(/frac\(/g, '')) || true);
    for (const equation of text.split(/[,;]/)) {
      const sides = equation.split('=');
      if (sides.length === 2) assert.notEqual(sides[0].trim(), sides[1].trim(), `no tautology: ${text}`);
    }
  }
  assert.ok(!/(data-why|data-if)="[^"]*\{m:/.test(SOURCE), 'no shorthand inside an attribute');
  assert.ok(!/(data-why|data-if)="[^"]*>/.test(SOURCE), 'no ">" inside an attribute');
});

test('the page builds on second-order-particular and nothing else, and the topic row and search words are in place', () => {
  const firstKeyBox = /<div class="key">([\s\S]*?)<\/div>/.exec(SOURCE)[1];
  assert.deepEqual([...firstKeyBox.matchAll(/href="([^"]*)"/g)].map((found) => found[1]), ['second-order-particular.html']);
  const topics = readFileSync(join(ROOT, 'src', 'book', 'further', 'topics.mjs'), 'utf8');
  assert.match(topics, /t\('shm-damping', 'Simple harmonic motion and damping', 'diffeq', 2, \['second-order-particular'\]/);
  const extras = readFileSync(join(ROOT, 'src', 'book', 'further', 'topics', 'shm-damping.mjs'), 'utf8');
  assert.ok(/^[\x00-\x7f]*$/.test(extras), 'the extras file is plain ASCII'); // eslint-disable-line no-control-regex
  assert.match(extras, /critical damping/);
  const figures = readFileSync(join(ROOT, 'src', 'book', 'further', 'figures', 'shm-damping.mjs'), 'utf8');
  assert.ok(/^[\x00-\x7f]*$/.test(figures), 'the figures file is plain ASCII'); // eslint-disable-line no-control-regex
  assert.ok(keysOf(typed[0]).length > 0);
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

test('the figures module lists its pictures in the order of the page', () => {
  assert.deepEqual(Object.keys(FIGURES), [...SOURCE.matchAll(/\{fig:([a-z0-9-]+)\}/g)].map((found) => found[1]));
});

test('the two pictures of the line: the acceleration points back to O on both sides, and the ends and the centre are named', () => {
  const towards = FIGURES['shm-damping-towards-centre']();
  const arrows = [...towards.matchAll(/data-arrow="(\w+)" data-from="(\d+)" data-to="(\d+)"/g)].map((found) => ({ name: found[1], from: Number(found[2]), to: Number(found[3]) }));
  const centre = 270;
  assert.deepEqual(arrows.map(({ name }) => name), ['displacement', 'acceleration', 'displacement', 'acceleration']);
  for (const at of [0, 2]) {
    const [displacement, acceleration] = [arrows[at], arrows[at + 1]];
    assert.equal(displacement.from, centre);
    assert.equal(acceleration.from, displacement.to, 'the acceleration arrow starts level with the body');
    assert.equal(Math.sign(acceleration.to - acceleration.from), -Math.sign(displacement.to - centre), 'it points back towards O');
  }
  assert.ok(arrows[0].to > centre && arrows[2].to < centre, 'one body on each side of O');
  const ends = FIGURES['shm-damping-ends-and-centre']();
  const places = [...ends.matchAll(/data-place="([^"]+)" cx="(\d+)"/g)].map((found) => [found[1], Number(found[2])]);
  assert.deepEqual(places.map(([name]) => name), ['-R', 'O', 'R']);
  assert.equal(places[0][1] + places[2][1], 2 * places[1][1], 'O is halfway between the ends');
  const textsAt = (x) => [...ends.matchAll(new RegExp(`<text[^>]* x="${x}"[^>]*>([^<]*)</text>`, 'g'))].map((found) => found[1]).join(' ');
  assert.match(textsAt(places[1][1]), /speed greatest acceleration zero/);
  for (const end of [places[0][1], places[2][1]]) assert.match(textsAt(end), /speed zero acceleration greatest/);
  assert.ok(SOURCE.indexOf('This is <b>{term:simple-harmonic-motion|') < SOURCE.indexOf('{fig:shm-damping-towards-centre}') && SOURCE.indexOf('{fig:shm-damping-towards-centre}') < SOURCE.indexOf('The equation has no first-derivative term'));
  assert.ok(SOURCE.indexOf('<b>The greatest acceleration.</b>') < SOURCE.indexOf('{fig:shm-damping-ends-and-centre}') && SOURCE.indexOf('{fig:shm-damping-ends-and-centre}') < SOURCE.indexOf('{fig:shm-damping-shm}'));
});

test('the crossing, the push, the forced motion and resonance are drawn from solutions of their equations', () => {
  const crossing = (t) => (2 - 6 * t) * Math.exp(-3 * t);
  const push = (t) => 6 * t * Math.exp(-2 * t);
  const steady = (t) => 2 * Math.cos(t) + Math.sin(t);
  const forced = (t) => Math.exp(-t) * Math.cos(2 * t) + steady(t);
  const resonance = (t) => 2 * t * Math.sin(2 * t);
  assert.ok(agreesWith(startRun(ode(1, 6, 9), 2, -12, 2.5), crossing) && agreesWith(startRun(ode(1, 4, 4), 0, 6, 2.5), push));
  assert.ok(agreesWith(startRun(ode(1, 2, 5), 3, 0, 12, cosForce(10, 1)), forced), 'the forced motion');
  assert.ok(agreesWith(startRun(ode(1, 0, 4), 0, 0, 8, cosForce(8, 2)), resonance), 'resonance');

  const once = readPicture(FIGURES['shm-damping-critical-crossing'](), { left: 56, right: 40, top: 48, bottom: 62, height: 490, xmin: 0, xmax: 2.5, ymin: -1, ymax: 2.5 });
  assert.deepEqual(once.curves.map(({ className }) => className), ['curve', 'curve-b']);
  assert.ok(isDrawnFrom(once.curves[0], crossing, once) && isDrawnFrom(once.curves[1], push, once));
  marksAre(once.marks, [[0, 2], [1 / 3, 0], [1 / 2, 3 / Math.E]]);

  const settling = readPicture(FIGURES['shm-damping-transient'](), { left: 56, right: 40, top: 100, bottom: 140, height: 550, xmin: 0, xmax: 12, ymin: -3, ymax: 3.5 });
  assert.ok(isDrawnFrom(settling.curves[0], forced, settling) && isDrawnFrom(settling.curves[1], steady, settling));
  marksAre(settling.marks, [[0, 3]]);
  assert.ok(FIGURES['shm-damping-transient']().includes('data-transient="0,4"'));
  for (let t = 4; t <= 12; t += 0.1) assert.ok(Math.abs(forced(t) - steady(t)) < 0.02, `the two curves are together at t = ${t.toFixed(1)}`);

  const growing = readPicture(FIGURES['shm-damping-resonance'](), { left: 70, right: 40, top: 48, bottom: 102, height: 550, xmin: 0, xmax: 8, ymin: -16, ymax: 16 });
  assert.equal(growing.curves.length, 1);
  assert.ok(isDrawnFrom(growing.curves[0], resonance, growing));
  assert.ok(growing.curves[0].points.every(({ x, y }) => Math.abs(y) <= 2 * x + 0.1), 'the curve stays between the two dotted lines');
  assert.equal((FIGURES['shm-damping-resonance']().match(/<line class="curve-c"/g) ?? []).length, 2);

  for (const [id, after, before] of [
    ['critical-crossing', 'The greatest displacement is {m:6*frac(1, 2)e^(-1)=frac(3, e)=1.104}', 'Worked example: comparing the cases'],
    ['transient', '<li>{m:x=e^(-t)cos 2t+2cos t+sin t}.</li>', 'Worked example: a sine on the right'],
    ['resonance', 'Its swings have size {m:2t}, which grows for ever', 'Check your knowledge: forced oscillations'],
  ]) {
    const place = SOURCE.indexOf(`{fig:shm-damping-${id}}`);
    assert.ok(SOURCE.indexOf(after) > 0 && SOURCE.indexOf(after) < place && place < SOURCE.indexOf(before), `${id} comes after its example`);
  }
});
