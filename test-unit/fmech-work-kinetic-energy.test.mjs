// The Work and kinetic energy topic page (src/pages/courses/further-mechanics/work-kinetic-energy.html): every answer
// key, every wrong-answer value, every faded blank and the numbers printed in the teaching text are recomputed here,
// from the numbers in each question, by formula (not read back from the page's own generator), and the page's figures
// are read back from their data.
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { join } from 'node:path';
import { FIGURES } from '../src/book/fmech/figures/work-kinetic-energy.mjs';
import { TOPIC_EXTRAS } from '../src/book/fmech/topics/work-kinetic-energy.mjs';
import { GLOSSARY_ENTRIES } from '../src/book/fmech/glossary/work-kinetic-energy.mjs';
import { withoutPushIt } from './support/further-push-it.mjs';

const fullPage = readFileSync(join(import.meta.dirname, '..', 'src', 'pages', 'courses', 'further-mechanics', 'work-kinetic-energy.html'), 'utf8');
const page = withoutPushIt(fullPage); // the optional "Push it!" questions are checked in fmech-push-it.test.mjs

// ---- independent formulae -------------------------------------------------------------------------------------
const G = 9.8;
const radians = (degrees) => (degrees * Math.PI) / 180;
const cosine = (degrees) => Math.cos(radians(degrees));
const sine = (degrees) => Math.sin(radians(degrees));
const degreesOf = (radiansValue) => (radiansValue * 180) / Math.PI;
const workAtAngle = (force, distance, angleDegrees) => force * distance * cosine(angleDegrees);
const kineticEnergy = (mass, speed) => 0.5 * mass * speed ** 2;
const speedFromKineticEnergy = (mass, energy) => Math.sqrt((2 * energy) / mass);
/** An exact value written as the page writes it (no floating point dust). */
const exactText = (value) => String(Number(value.toFixed(9)));
const threeSignificantFigures = (value) => String(Number(value.toPrecision(3)));
const fixedText = (value, places) => value.toFixed(places);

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

const lorrySpeedSquared = 8 ** 2 + (2 * (5400 - 1800) * 200) / 3000;
const ropeWork = workAtAngle(30, 12, 20);
const blockSpeedFrom = (workDone) => speedFromKineticEnergy(5, workDone);

/** sig: the key is rounded to 3 significant figures; otherwise it is exact. wrongs are written as the page writes them. */
const CASES = [
  // warm-up
  { q: 'accelerates uniformly at 2 metres per second squared over a distance of 9', keys: [Math.sqrt(2 * 2 * 9)], wrongs: [2 * 2 * 9] },
  { q: 'force of 20 newtons acts at 60 degrees', keys: [20 * cosine(60)], wrongs: ['17.3', '17.32'] },
  { q: 'Change 54 kilometres per hour', keys: [54 / 3.6], wrongs: [54 * 3.6] },
  { q: 'Work out frac(1, 2)*12*5^2', keys: [kineticEnergy(12, 5)], wrongs: [12 * 5 ** 2] },
  { q: 'Solve x^2=45', keys: [Math.sqrt(45)], sig: true, wrongs: [45 / 2] },
  // lesson 1
  { q: 'force of 36 newtons pushes a sledge', keys: [36 * 9], wrongs: [36 / 9] },
  { q: 'stacker lifts a crate of mass 14 kilograms', keys: [14 * G * 2.5], sig: true, wrongs: [14 * 2.5] },
  { q: 'winch pulls a glider', keys: [250 * 800], wrongs: [250 * 0.8] },
  // lesson 2
  { q: 'force of 28 newtons acts at 55 degrees', keys: [workAtAngle(28, 12, 55)], sig: true, wrongs: [threeSignificantFigures(28 * 12 * sine(55))] },
  { q: 'wheelbarrow is pushed along horizontal ground', keys: [workAtAngle(35, 14, 90 - 65)], sig: true, wrongs: [threeSignificantFigures(workAtAngle(35, 14, 65))] },
  { q: 'acts at 50 degrees to the direction of movement and does 600 joules', keys: [600 / (30 * cosine(50))], sig: true, wrongs: [600 / 30] },
  // lesson 3
  { q: 'lift of mass 500 kilograms rises 12 metres', keys: [-500 * G * 12], sig: true, wrongs: [500 * G * 12] },
  { q: 'puck slides 4.5 metres across a rough surface', keys: [-0.6 * 4.5], wrongs: [0.6 * 4.5] },
  { q: 'force of 60 newtons acts at 120 degrees', keys: [workAtAngle(60, 5, 120)], wrongs: [-workAtAngle(60, 5, 120)] },
  { q: 'bucket of mass 25 kilograms is lowered 3 metres', keys: [-25 * G * 3], sig: true, wrongs: [25 * G * 3] },
  // lesson 4
  { q: 'runner of mass 62 kilograms', keys: [kineticEnergy(62, 8)], wrongs: [62 * 8 ** 2, 0.5 * 62 * 8] },
  { q: 'bullet of mass 12 grams', keys: [kineticEnergy(0.012, 400)], wrongs: [kineticEnergy(12, 400)] },
  { q: 'coach of mass 9000 kilograms', keys: [kineticEnergy(9000, 90 / 3.6)], wrongs: [kineticEnergy(9000, 90)] },
  { q: 'kinetic energy 40 joules. Its speed is then tripled', keys: [40 * 3 ** 2], wrongs: [40 * 3] },
  // lesson 5
  { q: 'body of mass 5 kilograms moves at 3 metres per second on a smooth', keys: [speedFromKineticEnergy(5, kineticEnergy(5, 3) + 12 * 10)], sig: true, wrongs: [threeSignificantFigures(speedFromKineticEnergy(5, 12 * 10))] },
  { q: 'cricket ball of mass 0.16 kilograms', keys: [kineticEnergy(0.16, 30) / 0.4], wrongs: [0.16 * 30 ** 2 / 0.4] },
  { q: 'body of mass 2 kilograms speeds up from 3 to 7', keys: [(kineticEnergy(2, 7) - kineticEnergy(2, 3)) / 5], wrongs: [kineticEnergy(2, 7 - 3) / 5] },
  { q: 'crate of mass 20 kilograms is pushed from rest', keys: [speedFromKineticEnergy(20, (100 - 40) * 5)], sig: true, wrongs: [threeSignificantFigures(speedFromKineticEnergy(20, 100 * 5))] },
  // flip it
  { q: 'minibus of mass 1400 kilograms', keys: [(kineticEnergy(1400, 18) - kineticEnergy(1400, 12)) / 2800], wrongs: [kineticEnergy(1400, 18 - 12) / 2800] },
  { q: 'constant force of 45 newtons does 1000 joules', keys: [degreesOf(Math.acos(1000 / (45 * 30)))], sig: true, wrongs: [threeSignificantFigures(degreesOf(Math.asin(1000 / (45 * 30))))] },
  { q: 'does 400 joules of work. The force is 25 newtons', keys: [400 / 25], wrongs: [400 * 25] },
  { q: 'rower of mass 85 kilograms', keys: [(kineticEnergy(85, 9) - kineticEnergy(85, 4)) / 34], wrongs: [kineticEnergy(85, 9 - 4) / 34] },
  // mixed review
  { q: 'crane raises a load of mass 250 kilograms', keys: [250 * G * 8], sig: true, wrongs: [250 * 8] },
  { q: 'force of 42 newtons acts at 35 degrees', keys: [workAtAngle(42, 25, 35)], sig: true, wrongs: [threeSignificantFigures(42 * 25 * sine(35))] },
  { q: 'sprinter of mass 70 kilograms', keys: [kineticEnergy(70, 10) - kineticEnergy(70, 4)], wrongs: [kineticEnergy(70, 10 - 4)] },
  { q: 'tractor of mass 1800 kilograms', keys: [speedFromKineticEnergy(1800, kineticEnergy(1800, 6) + (3000 - 800) * 90)], wrongs: [threeSignificantFigures(speedFromKineticEnergy(1800, kineticEnergy(1800, 6) + 3000 * 90))] },
  // exam question 1
  { q: 'distance the car travels while it is braking', keys: [kineticEnergy(900, 28) / 4500], wrongs: [kineticEnergy(900, 28)] },
  { q: 'Find the deceleration of the car', keys: [4500 / 900], wrongs: [4500 * 900] },
  // exam question 2
  { q: 'work done by the force in the rope', keys: [ropeWork], sig: true, wrongs: [threeSignificantFigures(30 * 12 * sine(20))] },
  { q: '(b)</b> [2 marks] Find the work done by the friction force', keys: [-14 * 12], wrongs: [14 * 12] },
  { q: 'speed of the block after it has moved 12 m', keys: [blockSpeedFrom(ropeWork - 14 * 12), blockSpeedFrom(Math.round(ropeWork) - 168)], sig: true, wrongs: [threeSignificantFigures(blockSpeedFrom(ropeWork))] },
  // exam question 3
  { q: 'work done by the resultant force on the lorry', keys: [(5400 - 1800) * 200], wrongs: [5400 * 200] },
  { q: 'speed of the lorry at the end', keys: [Math.sqrt(lorrySpeedSquared)], sig: true, wrongs: [threeSignificantFigures(Math.sqrt((2 * 720000) / 3000))] },
  // exam question 4
  { q: 'kinetic energy of the body at the end of the 6 m', keys: [kineticEnergy(4, 8)], wrongs: [4 * 8 ** 2] },
  { q: 'value of theta', keys: [degreesOf(Math.acos(kineticEnergy(4, 8) / (35 * 6)))], sig: true, wrongs: [threeSignificantFigures(90 - degreesOf(Math.acos(kineticEnergy(4, 8) / (35 * 6))))] },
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
    const expectedKeys = [...new Set(testCase.keys.map(written))];
    assert.deepEqual(question.keys, expectedKeys, 'the keys');
    if (testCase.sig) {
      for (const value of testCase.keys) {
        const magnitude = 10 ** (Math.floor(Math.log10(Math.abs(value))) - 2);
        const scaled = Math.abs(value) / magnitude;
        // relative to the step, so a key below 1 can pass too (an absolute 0.001 is more than half a step there)
        assert.ok(Math.abs(scaled - Math.floor(scaled) - 0.5) > 0.05, `${value} is too close to a rounding boundary`);
      }
      assert.match(question.text, /3 significant figures/);
    }
    const expectedWrongs = testCase.wrongs.map((value) => (typeof value === 'string' ? value : exactText(value)));
    assert.deepEqual(question.wrongs, expectedWrongs, 'the wrong-answer values');
    for (const wrong of expectedWrongs) assert.ok(!question.keys.includes(wrong), `wrong ${wrong} is also a key`);
    if (question.markscheme.length > 0) assert.ok(question.keys.some((key) => question.markscheme.at(-1).includes(key)), 'the last mark names the answer');
  });
}

// ---- the multiple-choice questions ---------------------------------------------------------------------------------
test('every multiple-choice question has one right option, a reason on each wrong one, and a ladder', () => {
  const multipleChoice = questions.filter((q) => /data-type="mc"/.test(q.opening));
  assert.equal(multipleChoice.length, 9);
  for (const q of multipleChoice) {
    assert.equal([...q.block.matchAll(/<li data-correct>/g)].length, 1, q.text.slice(0, 50));
    assert.ok([...q.block.matchAll(/<li data-why="/g)].length >= 2, q.text.slice(0, 50));
    assert.match(q.block, /<ol class="ladder">/);
  }
});

// ---- the faded examples ---------------------------------------------------------------------------------------
const fadedBlanks = [...page.matchAll(/<div class="worked faded">([\s\S]*?)<\/details>/g)].map((m) => [...m[1].matchAll(/<span class="blank" data-answers="([^"]*)"/g)].map((b) => b[1]));
test('every faded blank is recomputed', () => {
  const startEnergy = kineticEnergy(3, 2);
  const workDone = 14 * 6;
  assert.deepEqual(fadedBlanks, [
    [exactText(480 * 15), exactText(480 * 0.04 * 1000)],
    [threeSignificantFigures(90 * cosine(32)), threeSignificantFigures(76.3 * 25)],
    [exactText(-18 * 14), '0'],
    [exactText(60 ** 2), exactText(kineticEnergy(0.045, 60))],
    [exactText(startEnergy), exactText(workDone), exactText((startEnergy + workDone) * 2 / 3), threeSignificantFigures(speedFromKineticEnergy(3, startEnergy + workDone))],
    [exactText(kineticEnergy(2, 6)), exactText(kineticEnergy(2, 6) / 24)],
  ]);
});

test('the faded trailer example gives 1910 whether the cosine part is rounded first or not', () => {
  assert.equal(threeSignificantFigures(90 * 25 * cosine(32)), '1910');
  assert.equal(threeSignificantFigures(76.3 * 25), '1910');
});

// ---- the numbers in the teaching text ----------------------------------------------------------------------------
test('the numbers printed in the examples, solutions and check-lines are the recomputed ones', () => {
  const printed = [
    // lesson 1
    [40 * 6, 0], [45 * 7, 0], [12 * G, 1], [12 * G * 3, 1], [480 * 15, 0],
    // lesson 2
    [8 * cosine(30), 2], [8 * sine(30), 0], [40 * cosine(30), 2], [40 * cosine(30) * 12, 1], [workAtAngle(60, 15, 40), 1], [workAtAngle(50, 4, 20), 1], [workAtAngle(50, 4, 70), 1], [90 * cosine(32), 2], [90 * 25 * cosine(32), 0],
    // lesson 3
    [2 * G, 1], [20 * G, 0], [-150 * 20, 0], [-18 * 14, 0],
    // lesson 4
    [18 * 4, 0], [kineticEnergy(6, Math.sqrt(24)), 0], [kineticEnergy(1500, 20), 0], [kineticEnergy(80, 6), 0], [kineticEnergy(80, 12), 0], [54 / 3.6, 0], [kineticEnergy(2400, 15), 0], [kineticEnergy(0.045, 60), 0],
    // lesson 5
    [kineticEnergy(1000, 10), 0], [kineticEnergy(1000, 15), 0], [kineticEnergy(1000, 15) - kineticEnergy(1000, 10), 0], [(15 ** 2 - 10 ** 2) / (2 * 100), 3], [30 * 9, 0], [270 / 2, 0], [Math.sqrt(135), 2],
    [kineticEnergy(1200, 25), 0], [workAtAngle(50, 10, 30), 1], [workAtAngle(50, 10, 30) - 200, 1], [(workAtAngle(50, 10, 30) - 200) / 7.5, 2], [speedFromKineticEnergy(15, workAtAngle(50, 10, 30) - 200), 3], [Math.sqrt(60), 3],
    // flip it, spot the mistake, mixed review
    [kineticEnergy(40, 14) - kineticEnergy(40, 6), 0], [degreesOf(Math.acos(0.8)), 2], [30 * 10 * sine(40), 1], [workAtAngle(30, 10, 40), 1], [kineticEnergy(800, 72 / 3.6), 0], [kineticEnergy(2, 5) - kineticEnergy(2, 3), 0],
  ];
  for (const [value, places] of printed) assert.ok(page.includes(fixedText(value, places).replace(/^-/, '')), `${fixedText(value, places)} is printed on the page`);
});

test('the work-energy examples are consistent: the work done equals the change in kinetic energy', () => {
  assert.ok(Math.abs(kineticEnergy(6, Math.sqrt(2 * (18 / 6) * 4)) - 18 * 4) < 1e-9);
  assert.equal(kineticEnergy(1000, 15) - kineticEnergy(1000, 10), 625 * 100);
  assert.ok(Math.abs(1000 * ((15 ** 2 - 10 ** 2) / (2 * 100)) - 625) < 1e-9);
  assert.equal(kineticEnergy(1200, 25), 7500 * 50);
  assert.equal(kineticEnergy(40, 14) - kineticEnergy(40, 6), 250 * 12.8);
  assert.equal(kineticEnergy(900, 28), 4500 * 78.4);
  assert.ok(Math.abs(78.4 - 28 ** 2 / (2 * 5)) < 1e-12, 'the deceleration check in exam question 1');
});

// ---- mark schemes, the page's claims, the figures ----------------------------------------------------------------
test('every exam part has one mark-scheme line per mark', () => {
  const marked = questions.filter((q) => /data-marks="\d+"/.test(q.opening));
  assert.equal(marked.length, 11);
  for (const q of marked) assert.equal(q.markscheme.length, Number(/data-marks="(\d+)"/.exec(q.opening)[1]), q.text.slice(0, 50));
  assert.equal(marked.reduce((sum, q) => sum + Number(/data-marks="(\d+)"/.exec(q.opening)[1]), 0), 7 + 8 + 7 + 5);
});

test('lesson 2 says it is for A-level AQA and the other boards, and the board line says so', () => {
  assert.match(page, /<h2>2\. A force at an angle<\/h2>/);
  assert.match(page, /This lesson is for Edexcel, OCR A and OCR MEI at AS and A-level, and for AQA at A-level only\. AQA&rsquo;s AS course uses a force along or against the motion only: AQA AS students can read the Key idea, then leave out the questions marked &ldquo;force at an angle&rdquo;/);
  assert.match(TOPIC_EXTRAS.facts.examBoards, /Lesson 2 \(a force at an angle\) is for Edexcel, OCR A and OCR MEI at AS and A-level, and for AQA at A-level only/);
  assert.match(TOPIC_EXTRAS.facts.examBoards, /leave out the questions marked &ldquo;force at an angle&rdquo;/);
  assert.equal((page.match(/force at an angle/gi) ?? []).length >= 8, true, 'the dependent questions are tagged');
});

test('the resolving-forces box is present, links to the A-level Mechanics page, and works one number example', () => {
  assert.match(page, /<a href="\.\.\/a-level-mechanics\/resolving-forces\.html">Resolving forces<\/a>/);
  assert.ok(Math.abs(8 * cosine(30) - 6.93) < 0.005);
  assert.equal(Math.round(8 * sine(30)), 4);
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

test('the work done is never written as W', () => {
  assert.doesNotMatch(fullPage, /\{md?:W\s*=/);
});

test('the figures are drawn from the numbers the page states', () => {
  const names = Object.keys(FIGURES);
  assert.ok(names.length >= 3);
  for (const name of names) assert.ok(page.includes(`{fig:${name}}`), `${name} is on the page`);
  const cyclist = FIGURES['work-kinetic-energy-bars-cyclist']();
  assert.deepEqual([...cyclist.matchAll(/data-value="([\d.]+)"/g)].map((m) => Number(m[1])), [kineticEnergy(80, 6), kineticEnergy(80, 12)]);
  const block = FIGURES['work-kinetic-energy-bars-block']();
  assert.deepEqual([...block.matchAll(/data-value="([\d.]+)"/g)].map((m) => Number(m[1])), [30 * 9]);
  for (const [name, text] of [['work-kinetic-energy-crate-push', '45 N'], ['work-kinetic-energy-mower', '60 N'], ['work-kinetic-energy-cyclist-brake', '150 N'], ['work-kinetic-energy-handcart', '50 N'], ['work-kinetic-energy-q-cart', '28 N']]) {
    assert.ok(FIGURES[name]().includes(text), `${name} shows ${text}`);
  }
  // a figure on a question never states the answer
  for (const name of names.filter((n) => n.includes('-q-'))) {
    const svg = FIGURES[name]();
    const words = svg.match(/<desc[^>]*>[\s\S]*?<\/desc>|<title>[\s\S]*?<\/title>/g)?.join(' ') ?? '';
    for (const answer of ['257', '5.48', '338', '8.25']) assert.doesNotMatch(words, new RegExp(`\\b${answer}\\b`), `${name}: ${answer}`);
  }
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
    const beforeLadder = q.block.slice(0, Math.max(0, q.block.indexOf('<ol class="ladder">')));
    const given = new Set((`${q.text} ${beforeLadder}`.match(/\d+(?:\.\d+)?/g) ?? []).map(Number));
    const solution = /<div class="solution">([\s\S]*?)<\/div>/.exec(q.block)?.[1] ?? '';
    for (const span of solution.matchAll(/\{m:([^{}]*)\}/g)) {
      for (const part of span[1].split('=').slice(1)) {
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

test('the two angles of the force given with the vertical make a right angle, and each arc measures what it says', () => {
  const svg = FIGURES['work-kinetic-energy-angle-with-vertical']();
  const arcs = [...svg.matchAll(/data-from="(\d+)" data-to="(\d+)" data-label="(\d+)°"/g)].map(([, from, to, says]) => [Number(to) - Number(from), Number(says)]);
  assert.deepEqual(arcs, [[70, 70], [20, 20]]);
  assert.match(svg, /data-force="50 N" data-angle="20"/);
  assert.match(svg, /data-kind="displacement"/);
});
