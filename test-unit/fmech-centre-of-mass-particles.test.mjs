// The Centre of mass of particles topic page (src/pages/courses/further-mechanics/centre-of-mass-particles.html):
// every answer key, every wrong-answer value, every faded blank and the numbers printed in the teaching text are
// recomputed here, from the numbers in each question, by formula (not read back from the page's own generator), and the
// page's figures are read back from their data.
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { join } from 'node:path';
import { FIGURES, TWO_WEIGHTS } from '../src/book/fmech/figures/centre-of-mass-particles.mjs';
import { arrowLength, drawnArrow, drawnCross } from '../test/support/fmech-drawn-marks.mjs';
import { TOPIC_EXTRAS } from '../src/book/fmech/topics/centre-of-mass-particles.mjs';
import { GLOSSARY_ENTRIES } from '../src/book/fmech/glossary/centre-of-mass-particles.mjs';
import { withoutPushIt } from './support/further-push-it.mjs';

const fullPage = readFileSync(join(import.meta.dirname, '..', 'src', 'pages', 'courses', 'further-mechanics', 'centre-of-mass-particles.html'), 'utf8');
const page = withoutPushIt(fullPage); // the optional "Push it!" questions are checked in fmech-push-it.test.mjs

// ---- independent formulae -------------------------------------------------------------------------------------
/** Each particle is [mass, x, y]. The coordinate of the centre of mass is the sum of mass times coordinate, over the total mass. */
const totalMass = (particles) => particles.reduce((sum, [mass]) => sum + mass, 0);
const centreX = (particles) => particles.reduce((sum, [mass, x]) => sum + mass * x, 0) / totalMass(particles);
const centreY = (particles) => particles.reduce((sum, [mass, , y]) => sum + mass * y, 0) / totalMass(particles);
/** On a light rod the moments about the centre of mass are equal: the distance from the first particle of two with these masses and this gap. */
const distanceFromFirst = (firstMass, secondMass, gap) => (secondMass * gap) / (firstMass + secondMass);
const exactText = (value) => String(Number(value.toFixed(9)));
const threeSignificantFigures = (value) => String(Number(value.toPrecision(3)));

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
    solution: /<div class="solution">([\s\S]*?)<\/div>\s*<\/div>/.exec(block)?.[1] ?? '',
  };
});
const typed = questions.filter((q) => q.keys !== null);

// the exam questions' own particles
const examOneC = (3 * 5 - 0) / (6 - 3); // 3 (5 + m) = 6 m
const examOneParticles = [[2, 0, 0], [3, 8, 0], [examOneC, 4, 6]];
const examTwoParticles = [[1, 0, 0], [2, 7, 0], [4, 7, 4], [3, 0, 4]];
const examThreeB = (2.4 * 8 - 6 * 2) / (4 - 2.4); // 2.4 (8 + m) = 12 + 4 m
const examThreeNew = centreX([[6, 2], [examThreeB, 4]]);
const examFourH = -(3 * -2 + 2 * 4) / 5; // -2 * 3 + 8 + 5 h = 0

/** sig: the key is rounded to 3 significant figures; otherwise it is exact. wrongs are written as the page writes them. */
const CASES = [
  // warm-up
  { q: 'Find its moment about that point', keys: [18 * 0.5], wrongs: [18 / 0.5] },
  { q: 'Find the size of the second force', keys: [(20 * 0.3) / 0.5], wrongs: [20 * 0.3] },
  { q: 'Work out 3 &times; (&minus;2)', keys: [3 * -2 + 4 * 5], wrongs: [3 * 2 + 4 * 5] },
  { q: 'Work out the fraction', keys: [(-8 + 20) / 6], wrongs: [-8 + 20] },
  // lesson 1
  { q: 'from the 10 kilogram particle', keys: [distanceFromFirst(10, 15, 2)], wrongs: [2 / 2, distanceFromFirst(15, 10, 2)] },
  { q: 'from the 18 kilogram particle', keys: [distanceFromFirst(18, 6, 2.8)], wrongs: [distanceFromFirst(6, 18, 2.8)] },
  { q: 'from the 2 kilogram particle', keys: [distanceFromFirst(2, 5, 3.5)], wrongs: [distanceFromFirst(5, 2, 3.5), 3.5 / 2] },
  // lesson 2
  { q: '4 kilograms is at x = 2 metres', keys: [centreX([[4, 2], [6, 7]])], wrongs: [(2 + 7) / 2] },
  { q: 'A, of mass 1 kilogram, is at x = 1 metre', keys: [centreX([[1, 1], [2, 4], [3, 8]])], wrongs: [(1 * 1 + 2 * 4 + 3 * 8) / 3, 1 * 1 + 2 * 4 + 3 * 8] },
  { q: 'A, of mass 2 kilograms, is at x = &minus;4 metres. B, of mass 5', keys: [centreX([[2, -4], [5, 1], [3, 5]])], wrongs: [centreX([[2, 4], [5, 1], [3, 5]])] },
  { q: 'mass 7 kilograms is at x = &minus;5', keys: [centreX([[7, -5], [3, 1]])], wrongs: [-centreX([[7, -5], [3, 1]]), centreX([[7, 5], [3, 1]])] },
  // lesson 3
  { q: 'uniform rod of mass 3 kilograms', keys: [centreX([[3, (2 + 8) / 2], [2, 8]])], wrongs: [centreX([[3, 2], [2, 8]]), 3 * 5 + 2 * 8] },
  { q: 'Their masses are 1, 2, 3 and 4 kilograms', keys: [centreX([[1, -2], [2, 1], [3, 3], [4, 5]])], wrongs: [1 * -2 + 2 * 1 + 3 * 3 + 4 * 5] },
  { q: 'x = &minus;6 metres. B, of mass 3', keys: [centreX([[2, -6], [3, -2], [5, 1]])], wrongs: [-centreX([[2, -6], [3, -2], [5, 1]])] },
  { q: 'A, of mass 6 kilograms, is at the origin', keys: [centreX([[6, 0], [2, 8], [2, -4]])], wrongs: [centreX([[2, 8], [2, -4]])] },
  // lesson 4
  { q: '3 kilograms is at (3, 1)', keys: [centreX([[3, 3, 1], [1, 7, 5]])], wrongs: [(3 + 7) / 2] },
  { q: '2 kilograms at (1, 4)', keys: [centreY([[2, 1, 4], [3, 3, -2], [5, -2, 0]])], wrongs: [centreX([[2, 1, 4], [3, 3, -2], [5, -2, 0]])] },
  { q: 'rectangular frame, as in the figure', keys: [centreY([[1, 0, 0], [5, 5, 0], [2, 5, 3], [2, 0, 3]])], wrongs: [centreX([[1, 0, 0], [5, 5, 0], [2, 5, 3], [2, 0, 3]])] },
  { q: 'A of mass 2 kilograms at (&minus;3, &minus;2)', keys: [centreX([[2, -3, -2], [3, 2, 5], [5, -1, 1]])], wrongs: [-centreX([[2, -3, -2], [3, 2, 5], [5, -1, 1]]), centreY([[2, -3, -2], [3, 2, 5], [5, -1, 1]])] },
  // lesson 5
  { q: 'a particle of mass m kilograms is at x = 10 metres', keys: [(7 * 3 - 3 * 2) / (10 - 7)], wrongs: [(7 * 3 - 3 * 2) / 10] },
  { q: 'x = h metres and 3 kilograms at x = 8', keys: [(5.6 * 10 - 2 * 1 - 3 * 8) / 5], wrongs: [5.6] },
  { q: 'B, of mass 1 kilogram, is at (3, k)', keys: [2.7 * 10 - 4 * 1 - 5 * 3], wrongs: [4 * 1 + 5 * 3] },
  { q: 'on the x-axis at x = 1, 4 and 9 metres', keys: [centreX([[2, 1], [3, 4], [5, 9]])], wrongs: [centreX([[2, 1], [3, 4]])] },
  { q: 'C, of mass m kilograms, is at (7, 8)', keys: [(4 * 6 - 2 * 3 - 4 * 0) / (8 - 4)], wrongs: [(4 * 6 - 2 * 3) / 8] },
  // flip it
  { q: 'B, of mass m kilograms, is at (5, 7)', keys: [(5 * 6 - 6 * 2) / (7 - 5)], wrongs: [7] },
  { q: 'Together they have a mass of 9 kilograms', keys: [9 - (3 * 9 - 1 * 9) / (7 - 1)], wrongs: [(3 * 9 - 1 * 9) / (7 - 1)] },
  { q: '2 kilograms at (6, k)', keys: [(4 * 10 - 3 * 4 - 5 * 3) / 2], wrongs: [4] },
  { q: 'at x = 12 metres, both on the x-axis. The centre of mass is at x = 6', keys: [(6 * 5 - 5 * 3) / (12 - 6)], wrongs: [(6 * 5 - 5 * 3) / 12] },
  // mixed review
  { q: 'x = &minus;1 metre. B, of mass 2', keys: [centreX([[4, -1], [2, 2], [4, 6]])], wrongs: [centreX([[4, 1], [2, 2], [4, 6]])] },
  { q: 'A of mass 2 kilograms at (1, 2)', keys: [centreY([[2, 1, 2], [3, 5, -1], [5, 3, 4]])], wrongs: [centreX([[2, 1, 2], [3, 5, -1], [5, 3, 4]])] },
  { q: 'C, of mass m kilograms, is at x = 7 metres', keys: [(3 * 5 - (2 * -4 + 3 * 1)) / (7 - 3)], wrongs: [(3 * 5 - (2 * 4 + 3 * 1)) / (7 - 3)] },
  { q: 'uniform rod of mass 5 kilograms lies along the x-axis', keys: [centreX([[5, (-1 + 5) / 2], [5, 5]])], wrongs: [centreX([[5, -1], [5, 5]])] },
  { q: 'distance of the centre of mass from the origin', keys: [Math.hypot(centreX([[5, 0, 2], [3, 3, 1], [2, 3, 3.5]]), centreY([[5, 0, 2], [3, 3, 1], [2, 3, 3.5]]))], wrongs: [centreX([[5, 0, 2], [3, 3, 1], [2, 3, 3.5]]) + centreY([[5, 0, 2], [3, 3, 1], [2, 3, 3.5]])] },
  // exam question 1
  { q: 'Find the mass of C, in kilograms', keys: [examOneC], wrongs: [(3 * 5) / 6] },
  { q: 'x-coordinate of the centre of mass of the three particles', keys: [centreX(examOneParticles)], wrongs: [centreY(examOneParticles)] },
  { q: 'distance of the centre of mass from B', keys: [Math.hypot(8 - centreX(examOneParticles), 0 - centreY(examOneParticles))], sig: true, wrongs: [8 - centreX(examOneParticles) + centreY(examOneParticles)] },
  // exam question 2
  { q: 'Find bar(x), in metres', keys: [centreX(examTwoParticles)], wrongs: [7 / 2] },
  { q: 'Find bar(y), in metres', keys: [centreY(examTwoParticles)], wrongs: [centreX(examTwoParticles)] },
  { q: 'Find the distance A G', keys: [Math.hypot(centreX(examTwoParticles), centreY(examTwoParticles))], sig: true, wrongs: [centreX(examTwoParticles) + centreY(examTwoParticles)] },
  // exam question 3
  { q: 'Find the mass of the particle at B', keys: [examThreeB], wrongs: [(2.4 * 2) / (4 - 2.4)] },
  { q: 'The particle at A is removed', keys: [examThreeNew], sig: true, wrongs: [2.4] },
  // exam question 4
  { q: 'of A and B alone', keys: [centreX([[3, -2], [2, 4]])], wrongs: [(-2 + 4) / 2] },
  { q: 'lies on the y-axis', keys: [examFourH], wrongs: [-examFourH] },
  { q: 'y-coordinate of the centre of mass of all three particles', keys: [centreY([[3, 0, 1], [2, 0, 3], [5, 0, 2]])], wrongs: [centreY([[3, 0, 1], [2, 0, 3]])] },
];

test('every typed-answer question on the page has a recomputed case, and every case is on the page', () => {
  assert.equal(CASES.length, typed.length, `${typed.length} typed questions on the page`);
  for (const testCase of CASES) {
    const matches = typed.filter((q) => q.text.includes(testCase.q));
    assert.equal(matches.length, 1, `"${testCase.q}" should match exactly one typed question, matched ${matches.length}`);
  }
});

for (const testCase of CASES) {
  test(`key, wrong answers and solution of: ${testCase.q}`, () => {
    const question = typed.find((q) => q.text.includes(testCase.q));
    const written = (value) => (testCase.sig ? threeSignificantFigures(value) : exactText(value));
    assert.deepEqual(question.keys, [...new Set(testCase.keys.map(written))], 'the keys');
    if (testCase.sig) {
      for (const value of testCase.keys) {
        const magnitude = 10 ** (Math.floor(Math.log10(Math.abs(value))) - 2);
        const scaled = Math.abs(value) / magnitude;
        assert.ok(Math.abs(scaled - Math.floor(scaled) - 0.5) * magnitude > 1e-6, `${value} is within 1e-6 of a rounding boundary`);
      }
      assert.match(question.text, /3 significant figures/);
    }
    const expectedWrongs = testCase.wrongs.map((value) => exactText(value));
    assert.deepEqual(question.wrongs, expectedWrongs, 'the wrong-answer values');
    for (const wrong of expectedWrongs) assert.ok(!question.keys.includes(wrong), `wrong ${wrong} is also a key`);
    if (question.markscheme.length > 0) assert.ok(question.keys.some((key) => question.markscheme.at(-1).includes(key)), 'the last mark names the answer');
  });
}

test('the centre-of-mass formulae agree with a direct balance on two worked situations', () => {
  // a light rod: moments about the centre of mass are equal
  assert.equal(distanceFromFirst(4, 1, 5) * 4, (5 - distanceFromFirst(4, 1, 5)) * 1);
  // the centre of mass is unchanged by the choice of origin
  const onLine = [[3, 2], [5, 6], [2, 9]];
  assert.ok(Math.abs(centreX(onLine) - 2 - centreX(onLine.map(([mass, x]) => [mass, x - 2]))) < 1e-9);
});

// ---- the multiple-choice questions ---------------------------------------------------------------------------------
test('every multiple-choice question has one right option, a reason on each wrong one, and a ladder', () => {
  const multipleChoice = questions.filter((q) => /data-type="mc"/.test(q.opening));
  assert.equal(multipleChoice.length, 11);
  for (const q of multipleChoice) {
    assert.equal([...q.block.matchAll(/<li data-correct>/g)].length, 1, q.text.slice(0, 50));
    assert.ok([...q.block.matchAll(/<li data-why="/g)].length >= 2, q.text.slice(0, 50));
    assert.match(q.block, /<ol class="ladder">/);
  }
});

test('the spot-the-mistake corrections are the recomputed values', () => {
  assert.equal(centreX([[2, 1], [3, 4], [5, 6]]), 4.4);
  assert.equal(centreX([[1, 2], [4, 3], [5, 7]]), 4.9);
  assert.equal(centreX([[2, 2], [3, 4]]), 3.2);
  assert.equal(centreY([[2, 2, 5], [3, 4, 1]]), 2.6);
  assert.equal(centreX([[2, 3], [3, 10 - 2]]), 6);
  for (const text of ['4.4', '4.9', '3.2', '2.6', '16.3']) assert.ok(page.includes(text), text);
});

// ---- the faded examples ---------------------------------------------------------------------------------------
const fadedBlanks = [...page.matchAll(/<div class="worked faded">([\s\S]*?)<\/details>/g)].map((m) => [...m[1].matchAll(/<span class="blank" data-answers="([^"]*)"/g)].map((b) => b[1]));
test('every faded blank is recomputed', () => {
  const lessonTwo = [[5, -2], [3, 4], [2, 7]];
  const lessonThree = [[2, -1], [4, 3], [4, 5]];
  const lessonFour = [[2, -1, 4], [5, 3, 2], [3, 6, -2]];
  const momentsFour = (index) => lessonFour.reduce((sum, row) => sum + row[0] * row[index], 0);
  const lessonFiveMass = (2.5 * 8 - (2 * -3 + 6 * 1)) / (5 - 2.5); // 2.5 (8 + m) = 0 + 5 m
  const flipMassB = (84 - 3 * 12) / (9 - 3);
  assert.deepEqual(fadedBlanks, [
    [exactText(distanceFromFirst(8, 2, 3) * 10), exactText(distanceFromFirst(8, 2, 3))],
    [exactText(lessonTwo.reduce((sum, [mass, x]) => sum + mass * x, 0)), exactText(centreX(lessonTwo))],
    [exactText(2 * -1), exactText(4 * 3), exactText(4 * 5), exactText(totalMass(lessonThree)), exactText(lessonThree.reduce((sum, [mass, x]) => sum + mass * x, 0)), exactText(centreX(lessonThree))],
    [exactText(totalMass(lessonFour)), exactText(momentsFour(1)), exactText(centreX(lessonFour)), exactText(momentsFour(2)), exactText(centreY(lessonFour))],
    [exactText(5), exactText(2.5), exactText(lessonFiveMass)],
    [exactText(6 * flipMassB), exactText(flipMassB), exactText(12 - flipMassB)],
  ]);
});

// ---- the numbers in the teaching text ----------------------------------------------------------------------------
test('the numbers printed in the examples, solutions and check-lines are the recomputed ones', () => {
  const printed = [
    // lesson 1
    distanceFromFirst(4, 1, 5), distanceFromFirst(5, 3, 2.4), 5 * distanceFromFirst(5, 3, 2.4), distanceFromFirst(3, 7, 1.5), 1.5 - distanceFromFirst(3, 7, 1.5), distanceFromFirst(8, 2, 3),
    // lesson 2
    centreX([[2, 1], [3, 5]]), centreX([[3, 2], [5, 6], [2, 9]]), centreX([[6, -4], [2, 3], [2, 5]]), 6 * -4, centreX([[3, 0], [5, 4], [2, 7]]), centreX([[5, -2], [3, 4], [2, 7]]),
    // lesson 3
    centreX([[2, 2], [3, 4], [5, 6]]), centreX([[4, 3], [1, 0], [5, 6]]), centreX([[2, -3], [3, 0], [1, 4], [4, 6]]), centreX([[2, -1], [4, 3], [4, 5]]),
    // lesson 4
    centreX([[1, 2], [3, 6]]), centreY([[1, 3], [3, 1]].map(([mass, y]) => [mass, 0, y])), centreX([[1, 0], [2, 6], [3, 6], [4, 0]]), centreY([[1, 0, 0], [2, 6, 0], [3, 6, 4], [4, 0, 4]]),
    centreX([[4, -2, 3], [2, 1, -1], [4, 3, 2]]), centreY([[4, -2, 3], [2, 1, -1], [4, 3, 2]]), centreX([[4, 0, 0], [2, 10, 0], [4, 5, 8]]), centreY([[4, 0, 0], [2, 10, 0], [4, 5, 8]]),
    centreX([[2, -1, 4], [5, 3, 2], [3, 6, -2]]), centreY([[2, -1, 4], [5, 3, 2], [3, 6, -2]]),
    // lesson 5
    (2 * 5 - 2) / (7 - 5), centreX([[4, 2], [2, 8], [1, 11]]), (3.1 * 10 - 3 * 1 - 5 * 4) / 2, (10 * 3 - 2 * 1 - 3 * 4) / 5, (10 * 2.6 - 2 * 1 - 3 * 2) / 5,
    // flip it
    (3 * 3 - 3) / (5 - 3), centreX([[3, 2], [3, 6]]), (12 * 4 - 12 * 2) / (8 - 2),
  ];
  for (const value of printed) assert.ok(page.includes(exactText(value)), `${exactText(value)} is printed on the page`);
});

// ---- mark schemes, the page's claims, the figures ----------------------------------------------------------------
test('every exam part has one mark-scheme line per mark', () => {
  const marked = questions.filter((q) => /data-marks="\d+"/.test(q.opening));
  assert.equal(marked.length, 12);
  for (const q of marked) assert.equal(q.markscheme.length, Number(/data-marks="(\d+)"/.exec(q.opening)[1]), q.text.slice(0, 50));
  assert.equal(marked.reduce((sum, q) => sum + Number(/data-marks="(\d+)"/.exec(q.opening)[1]), 0), 7 + 7 + 7 + 7);
});

test('the page names its board lines and its one "Just enough" box', () => {
  assert.match(TOPIC_EXTRAS.facts.examBoards, /AS content for Edexcel&rsquo;s AS Further Mechanics 2 and for MEI, and A-level only for AQA and OCR A/);
  assert.equal([...page.matchAll(/<div class="key just-enough">/g)].length, 1);
  assert.match(page, /<b>Just enough of the moment of a force\.<\/b>/);
  assert.equal(TOPIC_EXTRAS.facts.usesGravity, false);
});

test('the university paragraph is 40 to 80 words, names no institution and has no link', () => {
  const section = /<h2>Where this is used at university<\/h2>\s*<p>([\s\S]*?)<\/p>/.exec(page)[1];
  const words = section.replace(/<[^>]+>/g, ' ').split(/\s+/).filter(Boolean).length;
  assert.ok(words >= 40 && words <= 80, `${words} words`);
  assert.doesNotMatch(section, /<a |University of|College/);
});

test('the page words are the glossary ids, in order, and every term is used', () => {
  assert.deepEqual(TOPIC_EXTRAS.words, GLOSSARY_ENTRIES.map((entry) => entry.id));
  for (const id of TOPIC_EXTRAS.words) assert.ok(page.includes(`{term:${id}|`), `${id} is used on the page`);
});

test('no question or option uses a {term:...} (terms are for teaching text only)', () => {
  for (const q of questions) assert.doesNotMatch(q.block.split(/\r?\n    <\/div>\r?\n/)[0], /\{term:/);
});

test('the figures are drawn from the numbers the page states', () => {
  const names = Object.keys(FIGURES);
  assert.equal(names.length, 7);
  for (const name of names) assert.ok(page.includes(`{fig:${name}}`), `${name} is on the page`);
  const attribute = (svg, name) => [...svg.matchAll(new RegExp(`${name}="([^"]*)"`, 'g'))].map((m) => m[1]);
  const seesaw = FIGURES['centre-of-mass-particles-seesaw']();
  assert.deepEqual(attribute(seesaw, 'data-label'), ['G', '4 kg', '1 kg', '1 m']);
  assert.match(seesaw, /data-at="1" data-kind="pin"/);
  const line = FIGURES['centre-of-mass-particles-line']();
  assert.deepEqual(attribute(line, 'data-at').filter((at) => at.includes(',')), ['-4,0', '3,0', '5,0', '-0.8,0']);
  const rectangle = FIGURES['centre-of-mass-particles-rectangle']();
  assert.deepEqual(attribute(rectangle, 'data-mass'), ['1 kg', '2 kg', '3 kg', '4 kg']);
  assert.match(rectangle, /data-mark="G" data-at="3,2.8"/);
  const added = FIGURES['centre-of-mass-particles-added']();
  assert.match(added, /data-particle="C" data-at="3.2,3.6" data-mass="5 kg"/);
  assert.match(added, /data-mark="G" data-at="3,2.6"/);
  // a figure on a question carries no centre of mass and no answer
  for (const name of names.filter((n) => n.includes('-q-'))) {
    const svg = FIGURES[name]();
    assert.doesNotMatch(svg, /data-mark=|lamina-mark/, `${name} marks no centre of mass`);
    assert.doesNotMatch(svg, />G</, `${name} has no G`);
  }
  const questionRod = FIGURES['centre-of-mass-particles-q-rod']();
  assert.doesNotMatch(questionRod, /data-kind="pin"/, 'the question rod has no support');
  const questionFrame = FIGURES['centre-of-mass-particles-q-frame']();
  assert.deepEqual(attribute(questionFrame, 'data-at'), ['0,0', '5,0', '5,3', '0,3']);
  assert.deepEqual(attribute(questionFrame, 'data-mass'), ['1 kg', '5 kg', '2 kg', '2 kg']);
});

test('every ladder says what to do and prints no evaluated number', () => {
  const ladders = [...page.matchAll(/<ol class="ladder">([\s\S]*?)<\/ol>/g)].map((match) => match[1]);
  assert.equal(ladders.length, questions.length);
  for (const ladder of ladders) {
    assert.doesNotMatch(ladder, /\d\s*[*/^+-]\s*\d[^}]*=\s*-?\d/, `a ladder prints a sum worked out: ${ladder.slice(0, 90)}`);
  }
});

test('no ladder rung prints a number that only the solution works out', () => {
  const problems = [];
  for (const q of questions) {
    const ladder = (/<ol class="ladder">([\s\S]*?)<\/ol>/.exec(q.block)?.[1] ?? '').replace(/<[^>]+>/g, ' ');
    const given = new Set((`${q.text} ${q.block.slice(0, q.block.indexOf('<ol class="ladder">'))}`.match(/\d+(?:\.\d+)?/g) ?? []).map(Number));
    for (const span of q.solution.matchAll(/\{m:([^{}]*)\}/g)) {
      const parts = span[1].split('=');
      for (const part of parts.slice(1)) {
        for (const text of part.match(/\d+(?:\.\d+)?/g) ?? []) {
          const value = Number(text);
          if (given.has(value) || (Number.isInteger(value) && value < 10)) continue;
          if (new RegExp(`(?<![\\d.])${text.replace('.', '\\.')}(?![\\d])`).test(ladder)) problems.push(`${q.text.slice(0, 50)}: the ladder prints ${text}`);
        }
      }
    }
  }
  assert.deepEqual(problems, [], problems.join('\n'));
});

test('the one weight is as large as the two together, with the same turning effect about O', () => {
  const { particles, total } = TWO_WEIGHTS;
  assert.equal(total.mass, particles.reduce((sum, { mass }) => sum + mass, 0));
  assert.ok(Math.abs(total.mass * total.at - particles.reduce((sum, { mass, at }) => sum + mass * at, 0)) < 1e-9);
  assert.match(FIGURES['centre-of-mass-particles-one-weight'](), /data-weights="2@1 3@5" data-total="5@3.4"/);
  const svg = FIGURES['centre-of-mass-particles-one-weight']();
  const [two, three, five] = ['2g', '3g', '5g'].map((name) => drawnArrow(svg, 'force', name));
  assert.equal(arrowLength(five), arrowLength(two) + arrowLength(three), 'one arrow as long as the other two together');
  const metre = (three.from[0] - two.from[0]) / (5 - 1);
  assert.ok(Math.abs(two.from[0] + (total.at - 1) * metre - five.from[0]) < 0.1, 'the 5g arrow is at 3.4 on the scale of the other two');
  assert.deepEqual(drawnCross(svg, 'G'), five.from);
  const [, originX] = svg.match(/<line class="tick" x1="([^"]+)"/).map(Number);
  assert.ok(Math.abs(two.from[0] - originX - metre) < 0.1, 'the 2 kg particle is 1 m from O');
});
