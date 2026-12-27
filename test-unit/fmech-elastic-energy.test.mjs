// The Elastic potential energy topic page (src/pages/courses/further-mechanics/elastic-energy.html): every answer key,
// every wrong-answer value and every faded blank is recomputed here, from the numbers in each question, by formula (not
// read back from the page's own generator), and the page's figures are read back from their data.
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { join } from 'node:path';
import { FIGURES, DROPPED_ONTO_SPRING, RELEASED_STRING, STRETCHED_FURTHER, releasedSpeedAt } from '../src/book/fmech/figures/elastic-energy.mjs';
import { TOPIC_EXTRAS } from '../src/book/fmech/topics/elastic-energy.mjs';
import { GLOSSARY_ENTRIES } from '../src/book/fmech/glossary/elastic-energy.mjs';
import { withoutPushIt } from './support/further-push-it.mjs';

const fullPage = readFileSync(join(import.meta.dirname, '..', 'src', 'pages', 'courses', 'further-mechanics', 'elastic-energy.html'), 'utf8');
const page = withoutPushIt(fullPage); // the optional "Push it!" questions are checked in fmech-push-it.test.mjs

// ---- independent formulae -------------------------------------------------------------------------------------
const G = 9.8;
const exactText = (value) => String(Number(value.toFixed(9)));
const threeSignificantText = (value) => {
  const text = value.toPrecision(3);
  return text.includes('e') ? String(Number(text)) : text;
};
/** elastic potential energy from the modulus, the extension and the natural length */
const epe = (modulus, extension, naturalLength) => (modulus * extension ** 2) / (2 * naturalLength);
/** elastic potential energy from the stiffness and the extension */
const epeK = (stiffness, extension) => 0.5 * stiffness * extension ** 2;
const weight = (mass) => mass * G;
/** a speed from a kinetic energy */
const speedFrom = (kineticEnergy, mass) => Math.sqrt((2 * kineticEnergy) / mass);
/** the larger root of a x^2 + b x + c = 0 */
const largerRoot = (a, b, c) => (-b + Math.sqrt(b * b - 4 * a * c)) / (2 * a);
const smallerRoot = (a, b, c) => (-b - Math.sqrt(b * b - 4 * a * c)) / (2 * a);
/** the greatest extension of a string of natural length l, from rest at its fixed end: m g (l + x) = lambda x^2 / (2 l) */
const lowestFromFixedEnd = (mass, modulus, naturalLength, startSpeed = 0) => largerRoot(modulus / (2 * naturalLength), -weight(mass), -(weight(mass) * naturalLength + 0.5 * mass * startSpeed ** 2));

const questionOpening = (key) => `<div class="q" data-answers="${key}"`;
const questionBlock = (key, snippet) => {
  const starts = [];
  for (let at = page.indexOf(questionOpening(key)); at !== -1; at = page.indexOf(questionOpening(key), at + 1)) starts.push(at);
  const matching = starts.filter((start) => page.slice(start, start + 2500).includes(snippet));
  assert.equal(matching.length, 1, `exactly one question with key ${key} and "${snippet}"`);
  const rest = page.slice(matching[0] + 1);
  const next = rest.search(/<div class="q"|<\/section>/);
  return page.slice(matching[0], matching[0] + 1 + (next === -1 ? rest.length : next));
};
const wrongValuesOf = (block) => [...block.matchAll(/data-if="([^"]*)"/g)].flatMap((m) => m[1].split(';'));

const exact = (value) => exactText(value);
const sf3 = (value) => threeSignificantText(value);
const TYPED = [
  // warm-up and recap
  { key: '20', snippet: 'base of 5 centimetres', value: 0.5 * 5 * 8, text: exact, slips: [['40', 5 * 8]] },
  { key: '5', snippet: 'give the positive root', value: largerRoot(1, -3, -10), text: exact, slips: [['-2', smallerRoot(1, -3, -10)]] },
  { key: '12', snippet: 'modulus of elasticity of 40 newtons. It is stretched by 0.15', value: (40 * 0.15) / 0.5, text: exact, slips: [['6', 40 * 0.15]] },
  { key: '22.5', snippet: 'sledge of mass 1.8', value: 0.5 * 1.8 * 25, text: exact, slips: [['45', 1.8 * 25], ['4.5', 0.5 * 1.8 * 5]] },
  { key: '44.1', snippet: 'bag of mass 1.5', value: weight(1.5) * 3, text: sf3, slips: [['4.5', 1.5 * 3]] },
  // lesson 1
  { key: '5.25', snippet: 'tension of 42 newtons', value: 0.5 * 0.25 * 42, text: exact, slips: [['10.5', 0.25 * 42]] },
  { key: '5', snippet: 'a stiffness of 160 newtons per metre', value: 0.5 * 0.25 * (160 * 0.25), text: exact, slips: [['10', 0.25 * 160 * 0.25]] },
  { key: '4.5', snippet: 'Using the tension halfway', value: ((300 * 0.1 + 300 * 0.2) / 2) * 0.1, text: exact, slips: [['6', 300 * 0.2 * 0.1], ['3', 300 * 0.1 * 0.1]] },
  { key: '32', snippet: 'is 8 joules', value: (2 * 8) / 0.5, text: exact, slips: [['16', 8 / 0.5]] },
  // lesson 2
  { key: '1.25', snippet: 'natural length of 1.5 metres and a modulus of elasticity of 60', value: epe(60, 0.25, 1.5), text: exact, slips: [['2.5', (60 * 0.25 ** 2) / 1.5], ['5', (60 * 0.25) / 3]] },
  { key: '0.5', snippet: 'a stiffness of 400 newtons per metre', value: epeK(400, 0.05), text: exact, slips: [['1', 400 * 0.05 ** 2], ['10', 0.5 * 400 * 0.05]] },
  { key: '3.6', snippet: 'stretched to a length of 2.6 metres', value: epe(40, 2.6 - 2, 2), text: exact, slips: [['67.6', epe(40, 2.6, 2)]] },
  { key: '25.2', snippet: 'a stiffness of 240', value: epeK(240, 0.5) - epeK(240, 0.2), text: exact, slips: [['10.8', epeK(240, 0.3)]] },
  { key: '50', snippet: 'stores 2.5 joules', value: (2.5 * 2 * 0.9) / 0.3 ** 2, text: exact, slips: [['25', (2.5 * 0.9) / 0.3 ** 2]] },
  // lesson 3
  { key: '2.53', snippet: 'natural length 0.4 metres and modulus of elasticity 16', value: speedFrom(epe(16, 0.2, 0.4), 0.25), text: sf3, slips: [['3.58', speedFrom(2 * epe(16, 0.2, 0.4), 0.25)]] },
  { key: '0.1', snippet: 'of stiffness 600', value: Math.sqrt((0.5 * 1.5 * 2 ** 2) / (0.5 * 600)), text: exact, slips: [['0.141;0.1414', Math.sqrt((1.5 * 2 ** 2) / (0.5 * 600))]] },
  { key: '1.26', snippet: 'of stiffness 50 newtons', value: speedFrom(epeK(50, 0.08), 0.2), text: sf3, slips: [['1.79', speedFrom(50 * 0.08 ** 2, 0.2)]] },
  { key: '2.24', snippet: 'modulus of elasticity 10 newtons. It is released', value: speedFrom(epe(10, 0.3, 1) - epe(10, 0.2, 1), 0.1), text: sf3, slips: [['1', speedFrom(epe(10, 0.1, 1), 0.1)]] },
  // lesson 4
  { key: '0.160', snippet: 'modulus of elasticity 147 newtons', value: (2 * weight(1.5) * 0.8) / 147, text: sf3, slips: [['0.08;0.0800', (weight(1.5) * 0.8) / 147], ['0', 0]] },
  { key: '0.383', snippet: 'of stiffness 245', value: speedFrom(weight(0.5) * 0.01 - epeK(245, 0.01), 0.5), text: sf3, slips: [['0.313', speedFrom(weight(0.5) * 0.01 - 245 * 0.01 ** 2, 0.5)]] },
  { key: '1.43', snippet: 'of stiffness 120', value: speedFrom(epeK(120, 0.1) - weight(0.3) * 0.1, 0.3), text: sf3, slips: [['2;2.00', speedFrom(epeK(120, 0.1), 0.3)]] },
  // lesson 5
  { key: '0.750', snippet: 'modulus of elasticity 235.2', value: lowestFromFixedEnd(2, 235.2, 1.5), text: sf3, slips: [['0.25;0.250', (weight(2) * 2 * 1.5) / 235.2]] },
  { key: '7.00', snippet: 'string of natural length 2.5', value: Math.sqrt(2 * G * 2.5), text: sf3, slips: [['49', 2 * G * 2.5]] },
  { key: '2.24', snippet: 'modulus of elasticity 14.7 newtons', value: 1.2 + lowestFromFixedEnd(0.3, 14.7, 1.2), text: sf3, slips: [['1.04', lowestFromFixedEnd(0.3, 14.7, 1.2)]] },
  { key: '4.69', snippet: 'modulus of elasticity 19.6 newtons', value: speedFrom(weight(0.5) * 1.2 - epe(19.6, 0.2, 1), 0.5), text: sf3, slips: [['1.53', speedFrom(weight(0.5) * 0.2 - epe(19.6, 0.2, 1), 0.5)]] },
  // lesson 6
  { key: '0.135', snippet: 'of stiffness 40 newtons', value: largerRoot(20, -weight(0.2), -0.5 * 0.2 * 1), text: sf3, slips: [['0.0707', Math.sqrt((0.5 * 0.2 * 1) / 20)]] },
  { key: '0.112', snippet: 'of stiffness 490', value: largerRoot(245, -weight(1), -weight(1) * 0.2), text: sf3, slips: [['0.0894', Math.sqrt((weight(1) * 0.2) / 245)], ['-0.0717', smallerRoot(245, -weight(1), -weight(1) * 0.2)]] },
  { key: '0.649', snippet: 'projected vertically downwards from O at 3', value: lowestFromFixedEnd(0.5, 49, 1, 3), text: sf3, slips: [['0.558', lowestFromFixedEnd(0.5, 49, 1)]] },
  // lesson 7
  { key: '0.626', snippet: 'of stiffness 196', value: speedFrom(weight(0.8) * (weight(0.8) / 196) - epeK(196, weight(0.8) / 196), 0.8), text: sf3, slips: [['0.885', speedFrom(weight(0.8) * (weight(0.8) / 196), 0.8)]] },
  { key: '0.150', snippet: 'moving fastest', value: (weight(0.5) * 1.2) / 39.2, text: sf3, slips: [['0', 0]] },
  { key: '6.57', snippet: 'natural length 2 metres and modulus of elasticity 49', value: speedFrom(weight(1) * (2 + 0.4) - epe(49, 0.4, 2), 1), text: sf3, slips: [['6.26', Math.sqrt(2 * G * 2)]] },
  // lesson 8
  { key: '2.24', snippet: 'coefficient of friction is 0.25', value: speedFrom(epe(30, 0.2, 0.5) - 0.25 * weight(0.4) * 0.2, 0.4), text: sf3, slips: [['2.45', speedFrom(epe(30, 0.2, 0.5), 0.4)]] },
  { key: '0.510', snippet: 'coefficient of friction 0.4', value: epeK(200, 0.1) / (0.4 * weight(0.5)), text: sf3, slips: [['5', epeK(200, 0.1) / (0.4 * 0.5)]] },
  { key: '0.143', snippet: 'Find the coefficient of friction', value: (epe(10, 0.2, 0.4) - 0.5 * 0.5 * 1.2 ** 2) / (weight(0.5) * 0.2), text: sf3, slips: [['0.0286', (epe(10, 0.2, 0.4) - 0.5 * 0.5 * 1.2 ** 2) / weight(0.5)]] },
  // flip it
  { key: '18.4', snippet: 'Its lowest point is 1 metre below O', value: (2 * weight(0.25) * 0.6 * 1) / 0.4 ** 2, text: sf3, slips: [['7.35', (2 * weight(0.25) * 0.6 * 0.4) / 0.4 ** 2]] },
  { key: '0.375', snippet: 'natural length 1.25 metres', value: Math.sqrt((0.5 * 0.5 * 3 ** 2 * 2 * 1.25) / 40), text: exact, slips: [['0.265', Math.sqrt((0.5 * 0.5 * 3 ** 2 * 1.25) / 40)]] },
  { key: '320', snippet: 'leaves it at 2 metres per second', value: (0.8 * 2 ** 2) / 0.1 ** 2, text: exact, slips: [['160', (0.5 * 0.8 * 2 ** 2) / 0.1 ** 2]] },
  { key: '94.1', snippet: 'greatest extension is 0.15', value: (2 * weight(1.2) * 0.6) / 0.15, text: sf3, slips: [['47;47.0;47.04', (weight(1.2) * 0.6) / 0.15]] },
  // mixed review
  { key: '4.05', snippet: 'a stiffness of 360', value: epeK(360, 0.15), text: exact, slips: [['8.1', 360 * 0.15 ** 2]] },
  { key: '2.12', snippet: 'of stiffness 270', value: speedFrom(epeK(270, 0.1), 0.6), text: sf3, slips: [['3;3.00', speedFrom(270 * 0.1 ** 2, 0.6)]] },
  { key: '1.59', snippet: 'modulus of elasticity 17.64', value: 0.9 + lowestFromFixedEnd(0.3, 17.64, 0.9), text: sf3, slips: [['0.691', lowestFromFixedEnd(0.3, 17.64, 0.9)]] },
  { key: '0.495', snippet: 'of stiffness 392', value: speedFrom(weight(1) * (weight(1) / 392) - epeK(392, weight(1) / 392), 1), text: sf3, slips: [['0.7;0.700', speedFrom(weight(1) * (weight(1) / 392), 1)]] },
  { key: '0.780', snippet: 'modulus of elasticity 6 newtons', value: speedFrom(epe(6, 0.1, 0.3) - 0.2 * weight(0.2) * 0.1, 0.2), text: sf3, slips: [['1;1.00', speedFrom(epe(6, 0.1, 0.3), 0.2)]] },
  // exam style
  { key: '17.1', snippet: 'instant the rope becomes taut', value: Math.sqrt(2 * G * 15), text: sf3, slips: [['294', 2 * G * 15]] },
  { key: '35.7', snippet: 'greatest distance below O', value: 15 + lowestFromFixedEnd(60, 1470, 15), text: sf3, slips: [['20.7', lowestFromFixedEnd(60, 1470, 15)]] },
  { key: '1.27', snippet: 'as the spring passes its natural length', value: speedFrom(epe(40, 0.1, 0.4) - weight(0.5) * 0.1 * 0.2, 0.5), text: sf3, slips: [['1.41', speedFrom(epe(40, 0.1, 0.4), 0.5)]] },
  { key: '0.0804', snippet: 'Solve the equation to find the greatest extension', value: largerRoot(50, 0.98, -0.402), text: sf3, slips: [['-0.1;-0.100', smallerRoot(50, 0.98, -0.402)]] },
  { key: '1.21', snippet: 'Given that {m:m=0.6}', value: speedFrom(weight(0.6) * 0.15 - epe(19.6, 0.15, 0.5), 0.6), text: sf3, slips: [['1.71', speedFrom(weight(0.6) * 0.15, 0.6)]] },
  { key: '6.34', snippet: 'when the string becomes slack, in metres per second. Type', value: speedFrom(epe(96, 0.5, 1.2) - weight(0.4) * 0.5, 0.4), text: sf3, slips: [['7.07', speedFrom(epe(96, 0.5, 1.2), 0.4)]] },
  { key: '4.08', snippet: 'as it reaches O', value: speedFrom(epe(96, 0.5, 1.2) - weight(0.4) * 1.7, 0.4), text: sf3, slips: [['5.15', speedFrom(epe(96, 0.5, 1.2) - weight(0.4) * 1.2, 0.4)]] },
];

for (const question of TYPED) {
  test(`the question with key ${question.key} ("${question.snippet.slice(0, 40)}") has the right key and the right slip values`, () => {
    const block = questionBlock(question.key, question.snippet);
    assert.equal(question.key, question.text(question.value), 'the key recomputed');
    const writtenSlips = wrongValuesOf(block);
    assert.ok(question.slips.length > 0 && writtenSlips.length > 0, 'has wrong-answer messages');
    for (const [written, value] of question.slips) {
      const entries = written.split(';');
      for (const entry of entries) assert.ok(writtenSlips.includes(entry), `the page has the slip ${entry}`);
      assert.ok(Math.abs(Number(entries[0]) - value) <= Math.max(1e-9, Math.abs(value) * 0.005), `the slip ${entries[0]} recomputed as ${value}`);
      assert.notEqual(entries[0], question.key, 'a slip is not the key');
    }
    assert.equal(writtenSlips.length, question.slips.flatMap(([written]) => written.split(';')).length, 'no slip on the page is missing from this test');
  });
}

test('every typed question on the page is in this test', () => {
  const typedOnPage = [...page.matchAll(/<div class="q" data-answers="([^"]*)"/g)].length;
  assert.equal(typedOnPage, TYPED.length);
});

// ---- the faded blanks -------------------------------------------------------------------------------------------
test('every faded blank is the number it should be', () => {
  const blanks = [...page.matchAll(/<span class="blank" data-answers="([^"]*)">/g)].map((m) => m[1]);
  assert.deepEqual(blanks, [
    exact(50 * 0.24), exact(0.5 * 50 * 0.24),
    exact(1.1 - 0.8), exact(epe(20, 0.3, 0.8)),
    exact(epe(15, 0.2, 0.6)), exact((2 * epe(15, 0.2, 0.6)) / 0.5), sf3(speedFrom(epe(15, 0.2, 0.6), 0.5)),
    exact(weight(0.6) / 73.5),
    exact(epe(25, 0.3, 0.5)), exact(weight(0.4) * 0.3), sf3(speedFrom(epe(25, 0.3, 0.5) - weight(0.4) * 0.3, 0.4)),
    exact(lowestFromFixedEnd(0.5, 58.8, 0.8)), exact(0.8 + lowestFromFixedEnd(0.5, 58.8, 0.8)),
    exact(largerRoot(19.6, -weight(0.1), -weight(0.1) * 0.3)),
    exact((weight(0.4) * 0.6) / 23.52), exact(weight(0.4) * 0.7 - epe(23.52, 0.1, 0.6)), sf3(speedFrom(weight(0.4) * 0.7 - epe(23.52, 0.1, 0.6), 0.4)),
    exact(epeK(500, 0.12)), exact(0.3 * weight(1) * 0.12), sf3(speedFrom(epeK(500, 0.12) - 0.3 * weight(1) * 0.12, 1)),
    exact(0.5 * 0.6 * 1.5 ** 2), exact(Math.sqrt((0.5 * 0.6 * 1.5 ** 2) / 120)),
  ]);
});

// ---- the worked examples: the numbers the teaching relies on ---------------------------------------------------------
test('the worked examples are consistent', () => {
  // lesson 1: four steps add up to the triangle, half of the end tension times the extension
  assert.equal([10, 30, 50, 70].reduce((sum, tension) => sum + tension * 0.1, 0).toFixed(9), (0.5 * 0.4 * 80).toFixed(9));
  // lesson 2: the triangle and the formula agree
  assert.ok(Math.abs(0.5 * 0.2 * ((24 * 0.2) / 0.8) - epe(24, 0.2, 0.8)) < 1e-12);
  assert.ok(Math.abs(epe(30, 0.4, 1.2) - 2) < 1e-12);
  assert.ok(Math.abs(epe(20, 0.3, 0.5) - epe(20, 0.1, 0.5) - 1.6) < 1e-12);
  // lesson 3
  assert.ok(Math.abs(speedFrom(epeK(500, 0.1), 0.2) - 5) < 1e-12);
  assert.ok(Math.abs(speedFrom(epe(27, 0.2, 0.6), 0.2) - 3) < 1e-12);
  assert.equal(sf3(speedFrom(epe(27, 0.2, 0.6) - epe(27, 0.1, 0.6), 0.2)), '2.60');
  assert.ok(Math.abs(Math.sqrt((0.5 * 2 * 9) / 400) - 0.15) < 1e-12);
  // lesson 4: released at the natural length, the lowest point; projected up from equilibrium
  assert.ok(Math.abs((2 * weight(2) * 1) / 98 - 0.4) < 1e-12);
  assert.equal(sf3(speedFrom(0.5 * 0.5 * 1 + epeK(98, 0.05) - weight(0.5) * 0.05, 0.5)), '0.714');
  // lesson 5: the bungee jump, x^2 - 10x - 200 = 0
  assert.ok(Math.abs(lowestFromFixedEnd(70, 2744, 20) - 20) < 1e-9);
  // lesson 6: a ball onto a spring, and a projection downwards
  assert.ok(Math.abs(largerRoot(49, -weight(0.5), -weight(0.5) * 0.6) - 0.3) < 1e-12);
  assert.ok(Math.abs(smallerRoot(49, -weight(0.5), -weight(0.5) * 0.6) + 0.2) < 1e-12);
  assert.equal(sf3(largerRoot(39.2, -weight(0.4), -0.5 * 0.4 * 4)), '0.201');
  // lesson 7: the 2 kg particle at equilibrium, and the jumper's greatest speed
  assert.ok(Math.abs(speedFrom(weight(2) * 0.4 - weight(2) * 0.2 - epe(98, 0.2, 1), 2) - 1.4) < 1e-12);
  assert.ok(Math.abs(speedFrom(weight(70) * 25 - epe(2744, 5, 20), 70) - 21) < 1e-9);
  assert.ok(Math.sqrt(2 * G * 20) < 21, 'slower when the rope becomes taut than at equilibrium');
  // lesson 8: the rough table, the speed and where it stops
  // mu = 0.25: the string goes slack first (0.735 m is more than 0.3 m), and the particle stops before O (0.735 m is less than 0.9 m)
  const roughSpeed = speedFrom(epe(12, 0.3, 0.6) - 0.25 * weight(0.5) * 0.3, 0.5);
  assert.equal(sf3(roughSpeed), '1.46');
  assert.ok(Math.abs(roughSpeed - 1.4595) < 5e-5);
  const roughDistance = epe(12, 0.3, 0.6) / (0.25 * weight(0.5));
  assert.equal(sf3(roughDistance), '0.735');
  assert.ok(roughDistance > 0.3 && roughDistance < 0.9, 'slides past the slack point but stops before reaching O');
  assert.ok((12 * 0.3) / 0.6 > 0.25 * weight(0.5), 'the tension at the start beats the greatest friction');
  // flip it
  assert.ok(Math.abs((2 * weight(0.4) * 0.75 * 1.25) / 0.5 ** 2 - 29.4) < 1e-9);
  assert.ok(Math.abs(Math.sqrt((0.5 * 0.3 * 4 * 2 * 0.8) / 24) - 0.2) < 1e-12);
  // the exam: the quadratics given to show
  assert.ok(Math.abs(largerRoot(1, -12, -180) - lowestFromFixedEnd(60, 1470, 15)) < 1e-9);
  assert.ok(Math.abs(largerRoot(50, 0.98, -0.402) - 0.0804) < 1e-12);
  assert.ok(Math.abs(smallerRoot(50, 0.98, -0.402) + 0.1) < 1e-12, 'the other root is the starting compression');
  // the exam's rounded part (a) gives the same part (b)
  assert.equal(sf3(Math.sqrt((0.2 * 6.34 ** 2 - weight(0.4) * 1.2) / 0.2)), '4.08');
});

// ---- the figures --------------------------------------------------------------------------------------------------
test('every figure the page uses exists, and every figure is used on the page', () => {
  const used = [...page.matchAll(/\{fig:([a-z0-9-]+)\}/g)].map((m) => m[1]).sort();
  assert.deepEqual(used, Object.keys(FIGURES).sort());
});

test('the step graph is the spring of stiffness 200 split into four equal strips', () => {
  const svg = FIGURES['elastic-energy-steps']();
  assert.match(svg, /data-figure="forceGraph" data-kind="force-distance"/);
  assert.deepEqual([...svg.matchAll(/data-t="([^"]*)"/g)].map((m) => m[1]), ['0.1', '0.2', '0.3']);
});

test('the spring and string figures draw the zero level where the text puts it, and x from the natural length', () => {
  assert.match(FIGURES['elastic-energy-vertical'](), /data-at="1"/);
  const bungee = FIGURES['elastic-energy-bungee']();
  assert.match(bungee, /data-at="2"/);
  assert.ok(/ C /.test(bungee), 'the falling string is drawn slack');
  const three = FIGURES['elastic-energy-three-positions']();
  assert.deepEqual([...three.matchAll(/data-length-ratio="([^"]*)"/g)].map((m) => m[1]), ['1', '1.2', '1.4']);
  assert.match(three, /data-at="1.4"/);
});

test('the zero level never hides the dashed natural-length line, and is drawn behind the particles', () => {
  const vertical = FIGURES['elastic-energy-vertical']();
  assert.match(vertical, /class="zero-band"/, 'a zero level at the natural length is a band');
  assert.ok(vertical.indexOf('class="zero-band"') < vertical.indexOf('data-line="natural-length"'), 'the dashed line is drawn on top of the band');
  for (const name of ['elastic-energy-three-positions', 'elastic-energy-bungee']) {
    const svg = FIGURES[name]();
    assert.ok(svg.indexOf('class="zero-level"') < svg.indexOf('class="spring-row"'), `${name}: the zero level is drawn before (behind) the particles`);
    assert.doesNotMatch(svg, /zero-band/);
  }
});

test('the energy bars add up to the same total at each position', () => {
  const svg = FIGURES['elastic-energy-bars']();
  const values = [...svg.matchAll(/data-value="([^"]*)"/g)].map((m) => Number(m[1]));
  assert.deepEqual(values.length, 5);
  const total = weight(2) * 0.4;
  assert.ok(Math.abs(values[0] - total) < 1e-9);
  assert.ok(Math.abs(values[1] + values[2] + values[3] - total) < 1e-9);
  assert.ok(Math.abs(values[4] - total) < 1e-9);
});

// ---- facts, glossary and letters --------------------------------------------------------------------------------
test('the page facts name every need and the glossary defines the term the page links', () => {
  assert.deepEqual(Object.keys(TOPIC_EXTRAS.facts.buildsOn).sort(), ['al:definite-integrals', 'al:quadratics', 'conservation-of-energy', 'hookes-law']);
  assert.deepEqual(GLOSSARY_ENTRIES.map((entry) => entry.id), ['elastic-potential-energy']);
  assert.deepEqual(TOPIC_EXTRAS.words, ['elastic-potential-energy']);
  assert.match(fullPage, /\{term:elastic-potential-energy\|/);
});

test('the page defines its letters, measures x from the natural length, and says where every zero level is', () => {
  const letters = /<b>The letters on this page\.<\/b>([\s\S]*?)<\/p>/.exec(fullPage)[1];
  for (const letter of ['T', 'l', 'x', 'lambda', 'k', 'm', 'g', 'u', 'v', 'h', 'R', 'F', 'mu', 'd', 'theta']) assert.ok(letters.includes(`{m:${letter}}`), `${letter} is defined`);
  assert.match(letters, /always measured from the natural length/);
  assert.doesNotMatch(fullPage, /\{m:e\b/);
  // every vertical worked example names its zero level
  for (const block of fullPage.match(/<div class="worked(?: faded)?">[\s\S]*?<\/div>/g)) {
    if (/vertical|bungee|dropped|O, and|from O/.test(block)) assert.match(block, /[Zz]ero level/, block.slice(0, 120));
  }
});

test('the two strips of the stretching-further picture hold 0.8 J and 1.6 J', () => {
  assert.equal(STRETCHED_FURTHER.stiffness, 20 / 0.5);
  const works = [...FIGURES['elastic-energy-further']().matchAll(/data-work="([\d.]+)"/g)].map((match) => Number(match[1]));
  assert.deepEqual(works, [0.8, 1.6]);
});

test('the released particle speeds up as the string shortens, to the speeds the examples find', () => {
  assert.deepEqual(RELEASED_STRING.extensions.map((extension) => Number(releasedSpeedAt(extension).toFixed(3))), [0, 2.598, 3]);
  const text = FIGURES['elastic-energy-released']().replace(/<[^>]*>/g, ' ');
  assert.doesNotMatch(text, /2\.6|3 m s/, 'the speeds are not given away');
});

test('the ball falls 0.6 + x and the compression drawn is the one the working finds, without printing it', () => {
  const { drop, compression } = DROPPED_ONTO_SPRING;
  assert.ok(Math.abs(0.5 * 9.8 * (drop + compression) - 0.5 * 98 * compression ** 2) < 1e-9);
  const svg = FIGURES['elastic-energy-dropped']();
  assert.match(svg, /data-falls="0\.6,0\.3"/);
  assert.doesNotMatch(svg.replace(/<[^>]*>/g, ' '), /0\.3|0\.9/);
});
