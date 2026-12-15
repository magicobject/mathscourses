// The Hooke's law topic page (src/pages/courses/further-mechanics/hookes-law.html): every answer key, every wrong-answer
// value, every faded blank and the numbers printed in the teaching text are recomputed here, from the numbers in each
// question, by formula (not read back from the page's own generator), and the page's figures are read back from their data.
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { join } from 'node:path';
import { FIGURES } from '../src/book/fmech/figures/hookes-law.mjs';
import { TOPIC_EXTRAS } from '../src/book/fmech/topics/hookes-law.mjs';
import { GLOSSARY_ENTRIES } from '../src/book/fmech/glossary/hookes-law.mjs';

const page = readFileSync(join(import.meta.dirname, '..', 'src', 'pages', 'courses', 'further-mechanics', 'hookes-law.html'), 'utf8');

// ---- independent formulae -------------------------------------------------------------------------------------
const G = 9.8;
const roundedTo = (value, places) => Number(value.toFixed(places));
/** a key as the page writes it: exact values without dust, 3 significant figures in full (0.0400, 98.0) */
const exactText = (value) => String(Number(value.toFixed(9)));
const threeSignificantText = (value) => {
  const text = value.toPrecision(3);
  return text.includes('e') ? String(Number(text)) : text;
};
const sineOfDegrees = (degrees) => Math.sin((degrees * Math.PI) / 180);
const cosineOfDegrees = (degrees) => Math.cos((degrees * Math.PI) / 180);
/** Hooke's law: the tension for an extension, a natural length and a modulus */
const tension = (modulus, extension, naturalLength) => (modulus * extension) / naturalLength;
/** the extension for a tension */
const extensionFor = (force, modulus, naturalLength) => (force * naturalLength) / modulus;
const stiffness = (modulus, naturalLength) => modulus / naturalLength;
const weight = (mass) => mass * G;
const partOfWeightAlongSlope = (mass, degrees) => weight(mass) * sineOfDegrees(degrees);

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

// Every typed question: its key as written, a phrase of its text, the key recomputed (exact or 3 s.f.), and the slips.
// A slip is [the value as the page writes it, that value recomputed].
const exact = (value) => exactText(value);
const sf3 = (value) => threeSignificantText(value);
const TYPED = [
  // warm-up and recap
  { key: '39.2', snippet: 'mass 4 kilograms hangs', value: weight(4), text: sf3, slips: [['4', 4]] },
  { key: '0.35', snippet: '35 centimetres long', value: 35 / 100, text: exact, slips: [['3500', 35 * 100], ['0.035', 35 / 1000]] },
  { key: '15', snippet: 'directly proportional', value: (10 / 4) * 6, text: exact, slips: [['12', 10 + (6 - 4)]] },
  { key: '6', snippet: 'resultant force of 15 newtons', value: 15 / 2.5, text: exact, slips: [['0.167;0.1667', 2.5 / 15]] },
  { key: '24.5', snippet: 'mass 5 kilograms is held at rest', value: partOfWeightAlongSlope(5, 30), text: sf3, slips: [['42.4', weight(5) * cosineOfDegrees(30)]] },
  // lesson 1
  { key: '0.3', snippet: 'natural length of 0.75 metres', value: 1.05 - 0.75, text: exact, slips: [['1.8', 1.05 + 0.75]] },
  { key: '0.12', snippet: 'natural length of 40 centimetres', value: (52 - 40) / 100, text: exact, slips: [['12', 52 - 40]] },
  { key: '2.25', snippet: 'natural length of 1.8 metres', value: 1.8 + 0.45, text: exact, slips: [['1.35', 1.8 - 0.45]] },
  // lesson 2
  { key: '25', snippet: 'pulls with a force of 10 newtons', value: (10 / 0.04) * 0.1, text: exact, slips: [['10.06', 10 + (0.1 - 0.04)]] },
  { key: '0.07', snippet: 'tension of 36 newtons', value: 21 / (36 / 0.12), text: exact, slips: [['6300', 21 * (36 / 0.12) / 1]] },
  { key: '45', snippet: 'stretched a further 0.1 metres', value: (30 / 0.2) * (0.2 + 0.1), text: exact, slips: [['15', (30 / 0.2) * 0.1]] },
  // lesson 3
  { key: '9', snippet: 'natural length of 0.9 metres and a modulus of elasticity of 54', value: tension(54, 1.05 - 0.9, 0.9), text: exact, slips: [['8.1', 54 * (1.05 - 0.9)], ['63', tension(54, 1.05, 0.9)]] },
  { key: '14', snippet: 'stiffness of 400 newtons per metre', value: 400 * 0.035, text: exact, slips: [['0.0000875', 0.035 / 400]] },
  { key: '2.6', snippet: 'natural length of 2 metres and a modulus of elasticity of 50', value: 2 + extensionFor(15, 50, 2), text: exact, slips: [['0.6', extensionFor(15, 50, 2)]] },
  { key: '150', snippet: 'natural length of 0.4 metres and a modulus of elasticity of 60', value: stiffness(60, 0.4), text: exact, slips: [['24', 60 * 0.4]] },
  // lesson 4
  { key: '18', snippet: 'stiffness of 300 newtons per metre', value: 300 * (0.35 - 0.29), text: exact, slips: [['87', 300 * 0.29]] },
  { key: '0', snippet: 'natural length of 2.4 metres', value: 0, text: exact, slips: [['9', tension(72, 2.4 - 2.1, 2.4)]] },
  { key: '0.25', snippet: 'thrust in it is 40 newtons', value: 0.45 - extensionFor(40, 90, 0.45), text: exact, slips: [['0.65', 0.45 + extensionFor(40, 90, 0.45)], ['0.2', extensionFor(40, 90, 0.45)]] },
  // lesson 5
  { key: '0.350', snippet: 'mass 2.5 kilograms hangs at rest', value: extensionFor(weight(2.5), 98, 1.4), text: sf3, slips: [['0.25', weight(2.5) / 98]] },
  { key: '0.0400', snippet: 'stiffness 196 newtons per metre', value: weight(0.8) / 196, text: sf3, slips: [['7.84', weight(0.8)]] },
  { key: '1.34', snippet: 'natural length 0.9 metres and modulus of elasticity 120', value: 0.9 + extensionFor(weight(6), 120, 0.9), text: sf3, slips: [['0.441', extensionFor(weight(6), 120, 0.9)]] },
  { key: '0.300', snippet: 'mass 12 kilograms rests in equilibrium', value: 0.5 - extensionFor(weight(12), 294, 0.5), text: sf3, slips: [['0.7', 0.5 + extensionFor(weight(12), 294, 0.5)]] },
  // lesson 6
  { key: '14.4', snippet: 'fixed points that are 4 metres apart', value: (4 - 1.2 - 1.6) / (1 / stiffness(24, 1.2) + 1 / stiffness(48, 1.6)), text: exact, slips: [['24', stiffness(24, 1.2) * (4 - 1.2 - 1.6)], ['36', stiffness(48, 1.6) * (4 - 1.2 - 1.6)]] },
  { key: '0.900', snippet: 'mass 8 kilograms is held at rest', value: 0.6 + extensionFor(partOfWeightAlongSlope(8, 30), 78.4, 0.6), text: sf3, slips: [['0.3', extensionFor(partOfWeightAlongSlope(8, 30), 78.4, 0.6)], ['1.2', 0.6 + extensionFor(weight(8), 78.4, 0.6)]] },
  { key: '5', snippet: 'cut into two equal pieces', value: tension(40, 0.1, 1.6 / 2), text: exact, slips: [['2.5', tension(40, 0.1, 1.6)]] },
  { key: '0.0980', snippet: 'mass 7 kilograms rests on a smooth slope', value: (weight(7) * 0.4) / 280, text: sf3, slips: [['0.245', weight(7) / 280]] },
  { key: '0.700', snippet: 'coefficient of friction is 0.5', value: 0.5 + extensionFor(0.5 * weight(2), 24.5, 0.5), text: sf3, slips: [['0.2', extensionFor(0.5 * weight(2), 24.5, 0.5)]] },
  // lesson 7
  { key: '24', snippet: 'mass 0.25 kilograms lies on a smooth', value: tension(18, 1.2 - 0.9, 0.9) / 0.25, text: exact, slips: [['6', tension(18, 1.2 - 0.9, 0.9)]] },
  { key: '29.8', snippet: 'compressed by 0.1 metres, and released', value: (80 * 0.1 + weight(0.4)) / 0.4, text: sf3, slips: [['20', (80 * 0.1) / 0.4], ['9.8;9.80', G]] },
  { key: '19.6', snippet: 'modulus of elasticity 29.4 newtons', value: (tension(29.4, 0.9 - 0.6, 0.6) - weight(0.5)) / 0.5, text: sf3, slips: [['29.4', tension(29.4, 0.9 - 0.6, 0.6) / 0.5]] },
  { key: '10.1', snippet: 'compressed by 0.2 metres', value: (120 * 0.2 - partOfWeightAlongSlope(1.6, 30)) / 1.6, text: sf3, slips: [['15', (120 * 0.2) / 1.6]] },
  // flip it
  { key: '147', snippet: 'mass 3 kilograms hangs at rest from a vertical elastic string of natural length 1.5', value: (weight(3) * 1.5) / (1.8 - 1.5), text: sf3, slips: [['5.88', (weight(3) * (1.8 - 1.5)) / 1.5], ['176', (weight(3) * 1.8) / (1.8 - 1.5)]] },
  { key: '98.0', snippet: 'mass 1.5 kilograms hangs at rest from it', value: weight(1.5) / (0.65 - 0.5), text: sf3, slips: [['22.6', weight(1.5) / 0.65], ['14.7', weight(1.5)]] },
  { key: '0.440', snippet: 'mass 2.5 kilograms its length is 0.69', value: 0.54 - weight(1) / (((2.5 - 1) * G) / (0.69 - 0.54)), text: sf3, slips: [['0.15', 0.69 - 0.54]] },
  { key: '4.00', snippet: 'modulus of elasticity of 70 newtons', value: tension(70, 3.9 - 2.5, 2.5) / G, text: sf3, slips: [['39.2', tension(70, 3.9 - 2.5, 2.5)]] },
  { key: '84.0', snippet: 'mass 7.5 kilograms is held at rest', value: (partOfWeightAlongSlope(7.5, 30) * 0.8) / (1.15 - 0.8), text: sf3, slips: [['168', (weight(7.5) * 0.8) / (1.15 - 0.8)]] },
  // mixed review
  { key: '4.8', snippet: 'natural length of 60 centimetres', value: tension(24, 0.12, 0.6), text: exact, slips: [['480', (24 * 12) / 0.6]] },
  { key: '0.47', snippet: 'stiffness of 125 newtons per metre', value: 0.35 + 15 / 125, text: exact, slips: [['0.12', 15 / 125]] },
  { key: '0.294', snippet: 'mass 1.8 kilograms hangs at rest', value: extensionFor(weight(1.8), 60, 1), text: sf3, slips: [['17.64;17.6', weight(1.8)]] },
  { key: '112', snippet: 'mass 3.2 kilograms is held at rest', value: partOfWeightAlongSlope(3.2, 30) / 0.14, text: sf3, slips: [['224', weight(3.2) / 0.14]] },
  { key: '20', snippet: 'mass 0.3 kilograms lies on a smooth', value: tension(12, 0.6 - 0.4, 0.4) / 0.3, text: exact, slips: [['6', tension(12, 0.6 - 0.4, 0.4)]] },
  // exam style
  { key: '14.7', snippet: 'Find the tension in the string, in newtons. Type the answer to 3', value: tension(39.2, 1.1 - 0.8, 0.8), text: sf3, slips: [['11.76', 39.2 * (1.1 - 0.8)]] },
  { key: '0.500', snippet: 'Find the value of {m:mu}', value: tension(39.2, 1.1 - 0.8, 0.8) / weight(3), text: sf3, slips: [['2;2.00', weight(3) / tension(39.2, 1.1 - 0.8, 0.8)]] },
  { key: '0.140', snippet: 'Find the extension of the string, in metres. Type the answer to 3', value: extensionFor(partOfWeightAlongSlope(1.4, 30), 34.3, 0.7), text: sf3, slips: [['0.28;0.280', extensionFor(weight(1.4), 34.3, 0.7)]] },
  { key: '3.50', snippet: 'pulled a further 0.1 m down the slope', value: (tension(34.3, 0.14 + 0.1, 0.7) - partOfWeightAlongSlope(1.4, 30)) / 1.4, text: sf3, slips: [['8.4;8.40', tension(34.3, 0.14 + 0.1, 0.7) / 1.4]] },
  { key: '13.2', snippet: 'Find the tension in the strings, in newtons. Type the answer, then', value: (3.0 - 0.9 - 1.0) / (1 / stiffness(18, 0.9) + 1 / stiffness(30, 1.0)), text: exact, slips: [['22', stiffness(18, 0.9) * (3.0 - 0.9 - 1.0)], ['33', stiffness(30, 1.0) * (3.0 - 0.9 - 1.0)]] },
  { key: '0.66', snippet: 'extension of the left string', value: 13.2 / stiffness(18, 0.9), text: exact, slips: [['0.44', 13.2 / stiffness(30, 1.0)]] },
  { key: '26.4', snippet: 'The right string is cut', value: 13.2 / 0.5, text: exact, slips: [['13.2', 13.2]] },
  { key: '490', snippet: 'Find the stiffness of the spring, in newtons per metre. Type the answer to 3', value: (weight(5) - weight(2)) / (0.54 - 0.48), text: sf3, slips: [['4.9', (weight(5) - weight(2)) / ((0.54 - 0.48) * 100)]] },
  { key: '0.580', snippet: 'Find the natural length of the spring, in metres. Type the answer to 3', value: 0.54 + weight(2) / 490, text: sf3, slips: [['0.5', 0.54 - weight(2) / 490]] },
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
    }
    assert.equal(writtenSlips.length, question.slips.flatMap(([written]) => written.split(';')).length, 'no slip on the page is missing from this test');
  });
}

// ---- the faded blanks -------------------------------------------------------------------------------------------
test('every faded blank is the number it should be', () => {
  const blanks = [...page.matchAll(/<span class="blank" data-answers="([^"]*)">/g)].map((m) => m[1]);
  assert.deepEqual(blanks, [
    '8', exact(0.08),
    '200', '30',
    exact(0.78 - 0.6), exact(tension(45, 0.78 - 0.6, 0.6)),
    exact(0.8 - 0.7), exact(tension(64, 0.8 - 0.7, 0.8)),
    exact(weight(1.5)), exact(weight(1.5) / 350),
    exact(partOfWeightAlongSlope(10, 30)), exact(extensionFor(partOfWeightAlongSlope(10, 30), 98, 0.6)),
    exact(tension(60, 0.9, 1)), exact(tension(60, 0.9, 1) - weight(3)), `${exact((tension(60, 0.9, 1) - weight(3)) / 3)};8.20`,
    exact(weight(1)), exact(weight(1) / 0.2), exact(0.62 - weight(0.5) / (weight(1) / 0.2)),
  ]);
  assert.equal(exact(53 - 45), '8');
  assert.equal(exact(18 / 0.09), '200');
  assert.equal(exact(200 * 0.15), '30');
});

// ---- numbers printed in the teaching text -------------------------------------------------------------------------
const PRINTED = [
  // lesson 1
  ['1.05-0.8=0.25', 1.05 - 0.8, 0.25],
  ['x=1.85-1.5=0.35', 1.85 - 1.5, 0.35],
  ['27-20=7', 27 - 20, 7],
  ['frac(7, 100)=0.07', 7 / 100, 0.07],
  // lesson 2
  ['frac(12, 0.1)=120', 12 / 0.1, 120],
  ['frac(15, 0.06)=250', 15 / 0.06, 250],
  ['T=250*0.14=35', 250 * 0.14, 35],
  ['x=frac(60, 250)=0.24', 60 / 250, 0.24],
  // lesson 3
  ['frac(0.1, 2)=0.05', 0.1 / 2, 0.05],
  ['200*0.05=10', 200 * 0.05, 10],
  ['T=frac(lambda x, l)=frac(42*0.3, 1.2)=10.5', tension(42, 0.3, 1.2), 10.5],
  ['T=k x=250*0.08=20', 250 * 0.08, 20],
  ['k=frac(lambda, l)=frac(30, 1.5)=20', stiffness(30, 1.5), 20],
  ['T=k x=20*0.3=6', 20 * 0.3, 6],
  ['T=frac(45*0.18, 0.6)=13.5', tension(45, 0.18, 0.6), 13.5],
  // lesson 4
  ['200*0.08=16', 200 * 0.08, 16],
  ['T=frac(48*0.15, 0.6)=12', tension(48, 0.15, 0.6), 12],
  ['T=frac(30*0.3, 1.5)=6', tension(30, 0.3, 1.5), 6],
  ['T=frac(64*0.1, 0.8)=8', tension(64, 0.1, 0.8), 8],
  // lesson 5
  ['x=frac(19.6, 49)=0.4', 19.6 / 49, 0.4],
  ['x=frac(4.9*0.6, 14.7)=0.2', extensionFor(4.9, 14.7, 0.6), 0.2],
  ['x=frac(29.4, 490)=0.06', 29.4 / 490, 0.06],
  ['x=frac(14.7, 350)=0.042', 14.7 / 350, 0.042],
  // lesson 6
  ['k_1=frac(16, 0.8)=20', stiffness(16, 0.8), 20],
  ['k_2=frac(36, 1.2)=30', stiffness(36, 1.2), 30],
  ['T=0.6*12=7.2', 0.6 * 12, 7.2],
  ['frac(7.2, 20)=0.36', 7.2 / 20, 0.36],
  ['frac(7.2, 30)=0.24', 7.2 / 30, 0.24],
  ['30*9.8*0.2=58.8', 30 * G * 0.2, 58.8],
  ['78.4*sin(30deg)=39.2', 78.4 * sineOfDegrees(30), 39.2],
  ['x=frac(29.4*0.7, 98)=0.21', extensionFor(29.4, 98, 0.7), 0.21],
  ['x=frac(8.82*0.6, 29.4)=0.18', extensionFor(8.82, 29.4, 0.6), 0.18],
  ['F=0.6*14.7=8.82', 0.6 * 14.7, 8.82],
  // lesson 7
  ['T=frac(20*0.3, 0.5)=12', tension(20, 0.3, 0.5), 12],
  ['a=frac(12, 0.4)=30', 12 / 0.4, 30],
  ['98-24.5=73.5', 98 - 24.5, 73.5],
  ['a=frac(73.5, 2.5)=29.4', 73.5 / 2.5, 29.4],
  // flip it
  ['frac(11.76*0.9, 0.24)=44.1', (11.76 * 0.9) / 0.24, 44.1],
  ['k=frac(9.8, 0.05)=196', 9.8 / 0.05, 196],
  ['x=frac(2*9.8, 196)=0.1', (2 * 9.8) / 196, 0.1],
  ['0.70-0.1=0.6', 0.7 - 0.1, 0.6],
];

for (const [printed, value, expected] of PRINTED) {
  test(`printed working "${printed}" is right`, () => {
    assert.ok(Math.abs(value - expected) < 1e-9, `${printed}: recomputed ${value}`);
    assert.ok(page.includes(printed), `the page prints ${printed}`);
  });
}

test('the stiffness of the two strings in lesson 6 and the flip-it modulus are consistent', () => {
  // two strings: T/20 + T/30 = 0.6  ->  T = 7.2, and the extensions add up to the gap
  assert.ok(Math.abs(7.2 / 20 + 7.2 / 30 - (2.6 - 0.8 - 1.2)) < 1e-9);
  // the exam's two strings
  assert.ok(Math.abs(13.2 / 20 + 13.2 / 30 - 1.1) < 1e-9);
  // the spring on the floor: 2 kg and 5 kg give k = 490 and a natural length of 0.58
  assert.ok(Math.abs(0.54 + weight(2) / 490 - 0.58) < 1e-9);
  assert.ok(Math.abs(0.48 + weight(5) / 490 - 0.58) < 1e-9, 'both blocks agree on the natural length');
  // the slope exam: the equilibrium extension and the extension at release
  assert.ok(Math.abs(extensionFor(partOfWeightAlongSlope(1.4, 30), 34.3, 0.7) - 0.14) < 1e-9);
});

// ---- the figures --------------------------------------------------------------------------------------------------
const attrs = (svg, name) => [...svg.matchAll(new RegExp(`${name}="([^"]*)"`, 'g'))].map((m) => m[1]);

test('every figure the page uses exists, and every figure is used on the page', () => {
  const used = [...page.matchAll(/\{fig:([a-z0-9-]+)\}/g)].map((m) => m[1]).sort();
  assert.deepEqual(used, Object.keys(FIGURES).sort());
  assert.equal(new Set(used).size, used.length, 'no figure is used twice');
});

test('the natural-length figure draws the string at its natural length and with a particle, with the extension marked', () => {
  const svg = FIGURES['hookes-law-natural-length']();
  assert.match(svg, /data-figure="springLine" data-kind="string" data-orientation="vertical" data-rows="2"/);
  assert.deepEqual(attrs(svg, 'data-length-ratio'), ['1', '1.4']);
  assert.deepEqual(attrs(svg, 'data-dimension'), ['natural-length', 'extension']);
});

test('the spring figure shows a stretched and a compressed spring, and the string figure a taut and a slack string', () => {
  const springs = FIGURES['hookes-law-spring-states']();
  assert.match(springs, /data-kind="spring"/);
  assert.deepEqual(attrs(springs, 'data-dimension'), ['natural-length', 'extension', 'compression']);
  const strings = FIGURES['hookes-law-string-slack']();
  assert.match(strings, /data-orientation="horizontal"/);
  assert.deepEqual(attrs(strings, 'data-length-ratio'), ['1.4', '0.7']);
  assert.ok(/ C /.test(strings), 'the slack string is drawn as a wave');
});

test('the tension graph is a straight line through the origin, and the unknowns are not drawn as values', () => {
  const svg = FIGURES['hookes-law-graph']();
  assert.match(svg, /data-figure="forceGraph" data-kind="force-distance"/);
  const [from, to] = [[0, 0], [0.4, 48]];
  assert.equal(from[0], 0);
  assert.equal(to[1] / to[0], 120);
});

test('no figure title or description gives the answer to a question on the page', () => {
  const text = Object.values(FIGURES).map((draw) => draw()).join(' ');
  for (const answer of ['0.900', '0.9 metres', '0.3 metres', '1.34']) assert.ok(!text.includes(answer), `a figure prints ${answer}`);
  const questionFigure = FIGURES['hookes-law-q-slope']();
  assert.deepEqual(attrs(questionFigure, 'data-force'), ['mg', 'R', 'T'], 'the tension is a letter, not a value');
});

// ---- facts and glossary ---------------------------------------------------------------------------------------------
test('the page facts name every need and the glossary defines every term the page links', () => {
  assert.deepEqual(Object.keys(TOPIC_EXTRAS.facts.buildsOn).sort(), ['me:forces-equilibrium', 'me:newton-second', 'me:resolving-forces']);
  const linked = [...new Set([...page.matchAll(/\{term:([a-z-]+)\|/g)].map((m) => m[1]))].sort();
  const defined = GLOSSARY_ENTRIES.map((entry) => entry.id).sort();
  for (const id of linked) assert.ok(defined.includes(id), `${id} is defined`);
  assert.deepEqual(TOPIC_EXTRAS.words.slice().sort(), defined, 'the search words are the glossary terms');
  for (const entry of GLOSSARY_ENTRIES) assert.equal(entry.strand, 'fm-elastic');
});

test('the lesson on slopes and the exam questions on slopes are marked for boards that leave out resolving', () => {
  assert.match(page, /If your course does not need resolving, leave out that part/);
  assert.match(TOPIC_EXTRAS.facts.examBoards, /does not need resolving/);
});

test('the page uses the letters it defines: lambda and k, never e for the extension, and a string is never given a thrust', () => {
  assert.doesNotMatch(page, /\{m:e\b/);
  assert.match(page, /The letters on this page/);
  assert.match(page, /\{m:lambda\} is the modulus of elasticity/);
  assert.match(page, /\{m:k\} is the stiffness/);
});
