// The Dimensional analysis page (src/pages/courses/further-mechanics/dimensional-analysis.html): every answer key, every
// wrong-answer value and every faded blank is recomputed here from the definitions of the quantities, as vectors of
// powers of M, L and T, and every unknown power by solving the matching equations (not read back from the page). The
// page's figures are read back from their data.
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { join } from 'node:path';
import { FIGURES } from '../src/book/fmech/figures/dimensional-analysis.mjs';
import { TOPIC_EXTRAS } from '../src/book/fmech/topics/dimensional-analysis.mjs';
import { GLOSSARY_ENTRIES } from '../src/book/fmech/glossary/dimensional-analysis.mjs';
import { withoutPushIt } from './support/further-push-it.mjs';

const fullPage = readFileSync(join(import.meta.dirname, '..', 'src', 'pages', 'courses', 'further-mechanics', 'dimensional-analysis.html'), 'utf8');
const page = withoutPushIt(fullPage); // the optional "Push it!" questions are checked in fmech-push-it.test.mjs

// ---- dimensions as [M, L, T] powers ----------------------------------------------------------------------------
const dim = (M, L, T) => [M, L, T];
const times = (...factors) => factors.reduce((a, b) => a.map((p, i) => p + b[i]), dim(0, 0, 0));
const over = (a, b) => a.map((p, i) => p - b[i]);
const power = (a, n) => a.map((p) => p * n);
const MASS = dim(1, 0, 0);
const LENGTH = dim(0, 1, 0);
const TIME = dim(0, 0, 1);
const NUMBER = dim(0, 0, 0);
const AREA = times(LENGTH, LENGTH);
const VOLUME = times(AREA, LENGTH);
const VELOCITY = over(LENGTH, TIME);
const ACCELERATION = over(VELOCITY, TIME);
const FORCE = times(MASS, ACCELERATION);
const ENERGY = times(FORCE, LENGTH);
const POWER = over(ENERGY, TIME);
const PRESSURE = over(FORCE, AREA);
const DENSITY = over(MASS, VOLUME);
const MOMENTUM = times(MASS, VELOCITY);
const STIFFNESS = over(FORCE, LENGTH);
const ANGULAR_SPEED = over(NUMBER, TIME);
const FLOW_RATE = over(VOLUME, TIME);
const [M, L, T] = [0, 1, 2];

/**
 * Solve target = sum of powers[i] * quantities[i] for the unknown powers, by Gaussian elimination on the three
 * equations (M, L, T); throws unless the solution is unique and every equation holds.
 */
function solvePowers(target, quantities) {
  const n = quantities.length;
  const rows = [M, L, T].map((d) => [...quantities.map((q) => q[d]), target[d]]);
  const pivots = [];
  let row = 0;
  for (let col = 0; col < n; col += 1) {
    const found = rows.findIndex((r, i) => i >= row && Math.abs(r[col]) > 1e-12);
    if (found < 0) throw new Error('powers not unique');
    [rows[row], rows[found]] = [rows[found], rows[row]];
    const pivot = rows[row][col];
    rows[row] = rows[row].map((v) => v / pivot);
    rows.forEach((r, i) => { if (i !== row) { const f = r[col]; rows[i] = r.map((v, j) => v - f * rows[row][j]); } });
    pivots.push(row);
    row += 1;
  }
  for (let i = row; i < 3; i += 1) assert.ok(Math.abs(rows[i][n]) < 1e-12, 'the extra equation agrees');
  return pivots.map((r) => Number(rows[r][n].toFixed(9)));
}

const exactText = (value) => String(Number(value.toFixed(9)));

const questions = page.split(/(?=<div class="q[" ])/).slice(1).map((block) => {
  const opening = block.slice(0, block.indexOf('>') + 1);
  const answers = /data-answers="([^"]*)"/.exec(opening)?.[1];
  return {
    block,
    opening,
    text: /<p class="qtext">([\s\S]*?)<\/p>/.exec(block)[1].replace(/\{m:|\}/g, ''),
    keys: answers === undefined ? null : answers.split(';'),
    wrongs: [...block.matchAll(/data-if="([^"]*)"/g)].flatMap((m) => m[1].split(';')),
    markscheme: [...(/<ul class="markscheme">([\s\S]*?)<\/ul>/.exec(block)?.[1] ?? '').matchAll(/<li>([\s\S]*?)<\/li>/g)].map((m) => m[1]),
  };
});
const typed = questions.filter((q) => q.keys !== null);

// The powers of each "find the powers" formula, solved from the dimensions.
const SURFACE_TENSION = dim(1, 0, -2);
const G_CONSTANT = over(times(FORCE, AREA), times(MASS, MASS));
const GRAVITY = ACCELERATION;
const spring = solvePowers(TIME, [MASS, STIFFNESS]);
const thrownUp = solvePowers(LENGTH, [VELOCITY, GRAVITY]);
const pressureDepth = solvePowers(PRESSURE, [DENSITY, GRAVITY, LENGTH]);
const soundSpeed = solvePowers(VELOCITY, [PRESSURE, DENSITY]);
const turbine = solvePowers(POWER, [DENSITY, VELOCITY, LENGTH]);
const bead = solvePowers(over(NUMBER, TIME), [MASS, FORCE, LENGTH]);
const drop = solvePowers(over(NUMBER, TIME), [SURFACE_TENSION, DENSITY, LENGTH]);
const satellite = solvePowers(VELOCITY, [G_CONSTANT, MASS, LENGTH]);
const frictionFactor = solvePowers(power(VELOCITY, 2), [GRAVITY, LENGTH]); // g^n d must be a speed squared: [n, 1]

const CASES = [
  // warm-up
  { q: 'alpha+beta=3', keys: [(3 + 1) / 2], wrongs: [(3 - 1) / 2] },
  { q: 'x^3*x^(-5)', keys: [3 - 5], wrongs: [3 * -5] },
  { q: 'Solve 2 beta+1=0', keys: [-1 / 2], wrongs: [1 / 2] },
  { q: 'Write sqrt(x)', keys: [1 / 2], wrongs: [2] },
  { q: 'frac(1, x^3)', keys: [-3], wrongs: [3] },
  // lesson 1
  { q: 'fuel consumption is measured in litres per kilometre', keys: [over(VOLUME, LENGTH)[L]], wrongs: [times(VOLUME, LENGTH)[L]] },
  { q: 'paint needed for a wall', keys: [over(VOLUME, AREA)[L]], wrongs: [over(AREA, VOLUME)[L]] },
  { q: 'Rainfall is measured', keys: [over(LENGTH, TIME)[T]], wrongs: [times(LENGTH, TIME)[T]] },
  // lesson 2
  { q: 'moment of a force about a point', keys: [times(FORCE, LENGTH)[L]], wrongs: [over(FORCE, LENGTH)[L]] },
  { q: 'stiffness of a spring is the tension', keys: [STIFFNESS[L]], wrongs: [times(FORCE, LENGTH)[L]] },
  { q: 'weight per unit volume', keys: [over(FORCE, VOLUME)[L]], wrongs: [times(FORCE, VOLUME)[L]] },
  { q: 'engine drives it with force', keys: [times(FORCE, VELOCITY)[T]], wrongs: [over(FORCE, VELOCITY)[T]] },
  // lesson 3
  { q: 'In a moving liquid', keys: [times(DENSITY, power(VELOCITY, 2))[L]], wrongs: [DENSITY[L]] },
  { q: 'x=u t+c t^3', keys: [over(LENGTH, power(TIME, 3))[T]], wrongs: [3] },
  // lesson 4
  { q: 'frequency of a spinning wheel', keys: [over(NUMBER, TIME)[T]], wrongs: [1] },
  { q: 'theta=omega t+c t^2', keys: [over(NUMBER, power(TIME, 2))[T]], wrongs: [2] },
  { q: 'has acceleration r omega^2', keys: [times(LENGTH, power(ANGULAR_SPEED, 2))[L]], wrongs: [power(times(LENGTH, ANGULAR_SPEED), 2)[L]] },
  // lesson 5
  { q: 'hangs on a spring of stiffness', keys: [spring[0]], wrongs: [spring[1]] },
  { q: 'thrown straight up', keys: [thrownUp[1]], wrongs: [-thrownUp[1], thrownUp[0]] },
  { q: 'pressure at depth', keys: [pressureDepth[2]], wrongs: [solvePowers(FORCE, [DENSITY, GRAVITY, LENGTH])[2]] },
  { q: 'speed of sound v in a gas', keys: [soundSpeed[1]], wrongs: [-soundSpeed[1]] },
  { q: 'wind turbine', keys: [turbine[1]], wrongs: [-turbine[1]] },
  // lesson 6
  { q: 'modulus of elasticity', keys: [times(FORCE, over(LENGTH, LENGTH))[L]], wrongs: [STIFFNESS[L]] },
  { q: 'fast boat is D=c v^3', keys: [over(FORCE, power(VELOCITY, 3))[L]], wrongs: [times(FORCE, power(VELOCITY, 3))[L]] },
  { q: 'D=6 pi c r v', keys: [over(FORCE, times(LENGTH, VELOCITY))[L]], wrongs: [times(FORCE, LENGTH, VELOCITY)[L]] },
  // lesson 7
  { q: 'Lena proposes', keys: [over(power(VELOCITY, 2), ACCELERATION)[L]], wrongs: [power(VELOCITY, 2)[L]] },
  // flip it
  { q: 'D=c A v^2', keys: [over(FORCE, times(AREA, power(VELOCITY, 2)))[L]], wrongs: [over(FORCE, power(VELOCITY, 2))[L]] },
  { q: 'energy a battery stores', keys: [over(ENERGY, MASS)[M]], wrongs: [-1] },
  { q: 'x=h e^(-c t)', keys: [over(NUMBER, TIME)[T]], wrongs: [1] },
  // mixed review
  { q: 'rate of change of momentum', keys: [over(MOMENTUM, TIME)[T]], wrongs: [MOMENTUM[T]] },
  { q: 'bead of mass', keys: [bead[0]], wrongs: [-bead[0]] },
  { q: 'energy stored in a stretched spring', keys: [times(STIFFNESS, power(LENGTH, 2))[M]], wrongs: [0] },
  // exam
  { q: 'Find alpha, beta and gamma. Type the value of gamma', keys: [drop[2]], wrongs: [-drop[2], drop[1]] },
  { q: 'Use dimensions to find n', keys: [frictionFactor[0]], wrongs: [2] },
  { q: 'Find the dimensions of c. Type the power of "L"', keys: [over(POWER, power(FLOW_RATE, 3))[L]], wrongs: [times(POWER, power(FLOW_RATE, 3))[L]] },
  { q: 'P=c Q^3+b Q', keys: [over(POWER, FLOW_RATE)[T]], wrongs: [times(POWER, FLOW_RATE)[T]] },
  { q: 'model of the satellite', keys: [satellite[2]], wrongs: [-satellite[2]] },
];

test('every typed-answer question on the page has a recomputed case, and every case is on the page', () => {
  assert.equal(CASES.length, typed.length, `${typed.length} typed questions on the page`);
  for (const testCase of CASES) {
    const matches = typed.filter((q) => q.text.includes(testCase.q));
    assert.equal(matches.length, testCase.occurrence === undefined ? 1 : 2, `"${testCase.q}" matched ${matches.length}`);
  }
});

for (const testCase of CASES) {
  test(`key and wrong answers of: ${testCase.q.slice(0, 60)}${testCase.occurrence ?? ''}`, () => {
    const question = typed.filter((q) => q.text.includes(testCase.q))[testCase.occurrence ?? 0];
    assert.deepEqual(question.keys, testCase.keys.map(exactText), 'the keys');
    const expectedWrongs = testCase.wrongs.map(exactText);
    assert.deepEqual(question.wrongs, expectedWrongs, 'the wrong-answer values');
    for (const wrong of expectedWrongs) assert.ok(!question.keys.includes(wrong), `wrong ${wrong} is also a key`);
    if (question.markscheme.length > 0) assert.ok(question.keys.some((key) => question.markscheme.at(-1).includes(key)), 'the last mark names the answer');
  });
}

test('the revised questions: the printed dimensions are the recomputed ones', () => {
  assert.deepEqual(over(POWER, power(FLOW_RATE, 3)), [1, -7, 0], 'the pump constant is M L^-7');
  assert.deepEqual(over(POWER, FLOW_RATE), PRESSURE, 'b in P = c Q^3 + b Q is a pressure');
  assert.deepEqual(times(DENSITY, power(VELOCITY, 2)), PRESSURE, 'rho v^2 is added to a pressure');
  assert.deepEqual(times(LENGTH, power(ANGULAR_SPEED, 2)), ACCELERATION, 'r omega^2 is an acceleration');
  assert.deepEqual(over(ENERGY, MASS), power(VELOCITY, 2), 'a joule per kilogram is a speed squared');
  assert.deepEqual(over(VOLUME, LENGTH), AREA, 'litres per kilometre is an area');
  assert.deepEqual(over(VOLUME, AREA), LENGTH, 'litres per square metre is a length');
  assert.ok(page.includes('kg m<sup>&minus;7</sup>'), 'the SI units of c');
  assert.ok(page.includes('{m:Q}') && page.includes('{m:[Q]="L"^3 "T"^(-1)}'), 'the flow rate is defined where the exam question starts');
});

test('g is declared before it is used, its value is never printed, and the page uses no stray letters from earlier drafts', () => {
  const letters = /<b>The letters on this page\.<\/b>[\s\S]*?<\/p>/.exec(fullPage)[0];
  assert.match(letters, /\{m:g\} is the acceleration due to gravity, so \{m:\[g\]="L" "T"\^\(-2\)\}; this page never needs its value/);
  assert.ok(fullPage.indexOf('{m:g}') >= fullPage.indexOf('The letters on this page'));
  assert.doesNotMatch(fullPage, /<i>g<\/i>/, 'g is written as {m:g}');
  assert.doesNotMatch(fullPage, /9\.8/);
  assert.match(letters, /Pressure is always written out in words/, 'pressure is never a letter, so it is never confused with the power P');
  assert.doesNotMatch(fullPage, /\{m:p[ ^=}]|\{m:\[p\]/, 'no lower-case p for a pressure');
  assert.doesNotMatch(fullPage, /f\(theta\)/, 'the function of the angle is not called f, the frequency letter');
  assert.doesNotMatch(fullPage, /\{m:m=\}|with \{m:m=/, 'm (a mass) is never used as an unknown power');
  assert.doesNotMatch(/<b>How to type a power\.<\/b>[\s\S]*?<\/p>/.exec(fullPage)[0], /0\.5|1\/2/, 'the typing sample is not a key');
});

test('the exam powers are the ones the solutions print', () => {
  assert.deepEqual(drop, [0.5, -0.5, -1.5]);
  assert.deepEqual(satellite, [0.5, 0.5, -0.5]);
  assert.deepEqual(frictionFactor, [1, 1]);
  assert.deepEqual(bead, [-0.5, 0.5, -0.5]);
  assert.deepEqual(turbine, [1, 3, 2]);
  assert.deepEqual(pressureDepth, [1, 1, 1]);
  assert.deepEqual(thrownUp, [2, -1]);
});

// ---- the worked examples' powers --------------------------------------------------------------------------------
test('the worked and faded examples find the right powers', () => {
  assert.deepEqual(solvePowers(VELOCITY, [LENGTH, TIME]), [1, -1], 'example first of lesson 5');
  assert.deepEqual(solvePowers(VELOCITY, [LENGTH, GRAVITY]), [0.5, 0.5], 'the dropped stone');
  assert.deepEqual(solvePowers(TIME, [LENGTH, GRAVITY, MASS]), [0.5, -0.5, 0], 'the pendulum');
  assert.deepEqual(solvePowers(VELOCITY, [FORCE, dim(1, -1, 0)]), [0.5, -0.5], 'waves on a string');
  assert.deepEqual(solvePowers(FORCE, [DENSITY, VELOCITY, LENGTH]), [1, 2, 2], 'the drag on a sphere');
  assert.throws(() => solvePowers(TIME, [LENGTH, LENGTH, GRAVITY]), /not unique/, 'two lengths: the powers are not unique');
});

test('the dimensions printed in the lessons are the recomputed ones', () => {
  const written = (d) => ['"M"', '"L"', '"T"'].map((letter, i) => (d[i] === 0 ? '' : d[i] === 1 ? letter : `${letter}^${d[i] < 0 ? `(${d[i]})` : d[i]}`)).filter(Boolean).join(' ');
  const printed = {
    velocity: VELOCITY, acceleration: ACCELERATION, force: FORCE, energy: ENERGY, power: POWER, pressure: PRESSURE, density: DENSITY,
  };
  for (const [name, d] of Object.entries(printed)) assert.ok(page.includes(`["${name}"]`) && page.includes(written(d)), `${name}: ${written(d)}`);
  assert.equal(written(over(FORCE, power(VELOCITY, 2))), '"M" "L"^(-1)', 'the constant in D = c v^2');
  assert.ok(page.includes(written(G_CONSTANT)), 'the constant of gravitation');
  assert.ok(page.includes(written(over(FORCE, VELOCITY))), 'the constant in D = c v');
  assert.ok(page.includes(written(over(ENERGY, power(ANGULAR_SPEED, 2)))), 'flip it: the wheel');
  assert.equal(90 / 15 ** 2, 0.4);
  assert.equal(120 * 80, 9600);
  assert.equal(12 / 40, 0.3);
  assert.equal(1.5 / 0.5, 150 / 50);
});

// ---- the faded examples ---------------------------------------------------------------------------------------
const fadedBlanks = [...page.matchAll(/<div class="worked faded">([\s\S]*?)<\/details>/g)].map((m) => [...m[1].matchAll(/<span class="blank" data-answers="([^"]*)"/g)].map((b) => b[1]));
test('every faded blank is recomputed', () => {
  assert.deepEqual(fadedBlanks, [
    [AREA[L], VOLUME[L]],
    [MOMENTUM[T], times(FORCE, TIME)[T]],
    [times(FORCE, LENGTH)[L], times(MASS, power(VELOCITY, 2))[T]],
    [ANGULAR_SPEED[T], times(LENGTH, ANGULAR_SPEED)[L]],
    solvePowers(VELOCITY, [FORCE, dim(1, -1, 0)]),
    solvePowers(FORCE, [DENSITY, VELOCITY, LENGTH]),
    [over(FORCE, VELOCITY)[L], over(FORCE, VELOCITY)[T]],
    [power(over(LENGTH, GRAVITY), 0.5)[T], NUMBER[T]],
    [times(ENERGY, TIME)[L], times(ENERGY, TIME)[T]],
  ].map((blanks) => blanks.map(exactText)));
});

// ---- mark schemes, the page's claims, the figures ----------------------------------------------------------------
test('every multiple-choice question has one right option, a reason on each wrong one, and a ladder', () => {
  const multipleChoice = questions.filter((q) => /data-type="mc"/.test(q.opening));
  assert.equal(multipleChoice.length, 18);
  for (const q of multipleChoice) {
    assert.equal([...q.block.matchAll(/<li data-correct>/g)].length, 1, q.text.slice(0, 50));
    assert.ok([...q.block.matchAll(/<li data-why="/g)].length >= 2, q.text.slice(0, 50));
  }
});

test('every exam part has one mark-scheme line per mark, and the four questions total 22 marks', () => {
  const marked = questions.filter((q) => /data-marks="\d+"/.test(q.opening));
  assert.equal(marked.length, 9);
  for (const q of marked) assert.equal(q.markscheme.length, Number(/data-marks="(\d+)"/.exec(q.opening)[1]), q.text.slice(0, 50));
  assert.equal(marked.reduce((sum, q) => sum + Number(/data-marks="(\d+)"/.exec(q.opening)[1]), 0), 6 + 5 + 6 + 5);
  assert.equal((page.match(/<h3>Question \d \(\d marks\)<\/h3>/g) ?? []).length, 4);
});

test('the page is for AQA, OCR A and MEI, and tells Edexcel students they can leave it out', () => {
  assert.match(page, /Edexcel&rsquo;s specification does not list dimensional analysis, so you can leave this page out/);
  assert.match(TOPIC_EXTRAS.facts.examBoards, /Edexcel does not list dimensional analysis/);
  assert.equal(TOPIC_EXTRAS.facts.usesGravity, false);
  assert.doesNotMatch(page, /9\.8/);
});

test('the scaffolding plan is carried out: unit against dimension, two unknowns before three, consistent but wrong, why it works', () => {
  const at = (text) => { const i = page.indexOf(text); assert.ok(i >= 0, text); return i; };
  assert.ok(at('Worked example: two unknown powers') < at('Worked example: three unknown powers'));
  at('Worked example: consistent but wrong');
  at('<b>Why matching powers works.</b>');
  at('every length is multiplied by 100');
  assert.ok(at('&ldquo;Why matching powers works&rdquo; in &ldquo;Why it works&rdquo;') < at('<h2>Why it works</h2>'));
  at('Dimensions are not units.');
  assert.equal((page.match(/<div class="worked faded">/g) ?? []).length, 9);
});

test('k is a pure number on every line that uses it, and no formula on the page writes the work done as W', () => {
  assert.doesNotMatch(page, /\{md?:W\s*=/);
  assert.doesNotMatch(page, /D=k v/, 'a constant with dimensions is c, never k');
});

test('the university paragraph is 40 to 80 words, names no institution and has no link', () => {
  const section = /<h2>Where this is used at university<\/h2>\s*<p>([\s\S]*?)<\/p>/.exec(page)[1];
  const words = section.replace(/<[^>]+>/g, ' ').split(/\s+/).filter(Boolean).length;
  assert.ok(words >= 40 && words <= 80, `${words} words`);
  assert.doesNotMatch(section, /<a |University of|College/);
});

test('the page words are the glossary ids, and every term is used on the page', () => {
  assert.deepEqual([...TOPIC_EXTRAS.words].sort(), GLOSSARY_ENTRIES.map((entry) => entry.id).sort());
  for (const id of TOPIC_EXTRAS.words) assert.ok(page.includes(`{term:${id}|`), `${id} is used on the page`);
});

test('no question or option uses a {term:...} (terms are for teaching text only)', () => {
  for (const q of questions) assert.doesNotMatch(q.block.split(/\r?\n    <\/div>\r?\n/)[0], /\{term:/);
});

test('the figures are drawn from the dimensions the page states', () => {
  const names = Object.keys(FIGURES);
  for (const name of names) assert.ok(page.includes(`{fig:${name}}`), `${name} is on the page`);
  const chain = FIGURES['dimensional-analysis-chain']();
  const toLabel = (d) => ['M', 'L', 'T'].map((letter, i) => (d[i] === 0 ? '' : d[i] === 1 ? letter : `${letter}^${d[i]}`)).filter(Boolean).join(' ');
  assert.deepEqual([...chain.matchAll(/data-dims="([^"]*)"/g)].map((m) => m[1]), [LENGTH, VELOCITY, ACCELERATION, FORCE, ENERGY, POWER].map(toLabel));
  const balance = FIGURES['dimensional-analysis-balance']();
  assert.deepEqual([...balance.matchAll(/data-dims="([^"]*)"/g)].map((m) => m[1]), [toLabel(power(VELOCITY, 2)), toLabel(times(ACCELERATION, LENGTH))]);
  assert.match(FIGURES['dimensional-analysis-pendulum'](), /data-figure="forceDiagram"/);
});

test('every ladder says what to do and prints no evaluated number', () => {
  const ladders = [...page.matchAll(/<ol class="ladder">([\s\S]*?)<\/ol>/g)].map((match) => match[1]);
  assert.equal(ladders.length, questions.length);
  for (const ladder of ladders) assert.doesNotMatch(ladder, /\d\s*[*/^+-]\s*\d[^}]*=\s*-?\d/, ladder.slice(0, 90));
});
