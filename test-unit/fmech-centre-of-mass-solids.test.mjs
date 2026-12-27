// The Centre of mass of solids topic page (src/pages/courses/further-mechanics/centre-of-mass-solids.html): every
// answer key, every wrong-answer value, every faded blank and the numbers printed in the teaching text are recomputed
// here. Solids of revolution are worked out by numerical integration (Simpson's rule) of each solid's own curve, not by
// the closed forms the page uses, so a slip in the page's algebra cannot hide in the test. Built-up solids are worked
// out from the volumes of their pieces with the standard results for where each piece's centre is.
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { join } from 'node:path';
import { FIGURES, CYLINDER_CONE_G, ROOT_SOLID_G, SCOOPED_G, DENSER_ROD } from '../src/book/fmech/figures/centre-of-mass-solids.mjs';
import { drawnCross, drawnPolygon } from '../test/support/fmech-drawn-marks.mjs';
import { TOPIC_EXTRAS } from '../src/book/fmech/topics/centre-of-mass-solids.mjs';
import { GLOSSARY_ENTRIES } from '../src/book/fmech/glossary/centre-of-mass-solids.mjs';
import { withoutPushIt } from './support/further-push-it.mjs';

const fullPage = readFileSync(join(import.meta.dirname, '..', 'src', 'pages', 'courses', 'further-mechanics', 'centre-of-mass-solids.html'), 'utf8');
const page = withoutPushIt(fullPage); // the optional "Push it!" questions are checked in fmech-push-it.test.mjs

// ---- independent numerical integration ---------------------------------------------------------------------------
const SIMPSON_STEPS = 20000;
function integrate(f, a, b) {
  const h = (b - a) / SIMPSON_STEPS;
  let sum = f(a) + f(b);
  for (let i = 1; i < SIMPSON_STEPS; i += 1) sum += f(a + i * h) * (i % 2 === 1 ? 4 : 2);
  return (sum * h) / 3;
}
/** The solid made by turning the region under curve(x) from a to b about the x-axis (volumes without the pi). */
function solid(curve, a, b) {
  const volume = integrate((x) => curve(x) ** 2, a, b);
  const moment = integrate((x) => x * curve(x) ** 2, a, b);
  return { volume, moment, xBar: moment / volume };
}
/** The slip "y in place of y squared": the centre of mass of the flat region under the curve. */
const laminaXBar = (curve, a, b) => integrate((x) => x * curve(x), a, b) / integrate(curve, a, b);
/** A rod from 0 to length with mass per metre density(x). */
const rod = (density, length) => ({ mass: integrate(density, 0, length), xBar: integrate((x) => x * density(x), 0, length) / integrate(density, 0, length) });
/** Pieces [mass, position] on one axis (a negative mass is a piece taken out). */
const balance = (pieces) => pieces.reduce((sum, [mass, x]) => sum + mass * x, 0) / pieces.reduce((sum, [mass]) => sum + mass, 0);
function solve(f, target, low, high) {
  const rising = f(high) > f(low);
  for (let i = 0; i < 200; i += 1) {
    const middle = (low + high) / 2;
    if ((f(middle) < target) === rising) low = middle; else high = middle;
  }
  return (low + high) / 2;
}
// the volumes of the standard pieces, without the pi
const cylinder = (r, h) => r * r * h;
const cone = (r, h) => (r * r * h) / 3;
const hemisphere = (r) => (2 * r ** 3) / 3;
// where each piece's centre is, from its base or plane face: the cone is checked by integration below
const CONE_FRACTION = solid((x) => x, 0, 1).xBar; // 3/4 from the vertex
const HEMISPHERE_FRACTION = solid((x) => Math.sqrt(Math.max(0, 1 - x * x)), 0, 1).xBar; // 3/8 from the plane face
const coneCentreAboveBase = (h) => (1 - CONE_FRACTION) * h;
const hemisphereCentre = (r) => HEMISPHERE_FRACTION * r;

const exactText = (value) => String(Number(value.toFixed(6)));
const threeSignificantFigures = (value) => value.toPrecision(3);
const wrongNextToRounded = (value) => (Number(exactText(value)) === Number(value.toPrecision(3)) ? exactText(value) : value.toPrecision(3));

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

// the toy of exam question 2: measured from the common face, positive towards the vertex
const toy = (coneHeight) => balance([[cone(5, coneHeight), coneHeight * (1 - CONE_FRACTION)], [hemisphere(5), -hemisphereCentre(5)]]);
const toyThirds = (coneHeight) => balance([[cone(5, coneHeight), coneHeight / 3], [hemisphere(5), -hemisphereCentre(5)]]);
const examFour = solid((x) => Math.sqrt(Math.max(0, 9 - x)), 0, 9);

/** sig: the key is rounded to 3 significant figures (wrong values next to it too); sigWrongs: only the wrongs are. */
const CASES = [
  // warm-up
  { q: 'under y = 3x from x = 0 to x = 2', keys: [solid((x) => 3 * x, 0, 2).volume], wrongs: [integrate((x) => 3 * x, 0, 2)] },
  { q: 'A particle of mass 3 kilograms', keys: [balance([[3, 1], [5, 9]])], wrongs: [5] },
  { q: 'int(1, 2) frac(1, x^2) dx', keys: [integrate((x) => 1 / (x * x), 1, 2)], wrongs: [-integrate((x) => 1 / (x * x), 1, 2)] },
  { q: 'from x = 0 to x = 16', keys: [laminaXBar(Math.sqrt, 0, 16)], wrongs: [8] },
  // lesson 1
  { q: 'under y = &radic;(2x) from x = 0 to x = 5', keys: [solid((x) => Math.sqrt(2 * x), 0, 5).volume], wrongs: [integrate((x) => Math.sqrt(2 * x), 0, 5)], sigWrongs: true },
  { q: 'under y = x&sup2; from x = 0 to x = 2 is turned', keys: [Math.PI * solid((x) => x * x, 0, 2).volume], sig: true, wrongs: [Math.PI * integrate((x) => x * x, 0, 2)] },
  // lesson 2
  { q: 'density 800 kilograms', keys: [800 * Math.PI * (1 + 1) ** 2 * 0.02], sig: true, wrongs: [800 * Math.PI * 2 * 0.02] },
  { q: 'disc at x = 4 of thickness 0.05', keys: [Math.sqrt(4) ** 2 * 0.05], wrongs: [Math.sqrt(4) * 0.05] },
  // lesson 3
  { q: 'under y = &radic;(5x)', keys: [solid((x) => Math.sqrt(5 * x), 0, 6).xBar], wrongs: [laminaXBar((x) => Math.sqrt(5 * x), 0, 6)] },
  { q: 'under y = x&sup2; from x = 0 to x = 3', keys: [solid((x) => x * x, 0, 3).xBar], wrongs: [laminaXBar((x) => x * x, 0, 3), 1.5] },
  { q: 'under y = x&sup2; + 1 from x = 0 to x = 1', keys: [solid((x) => x * x + 1, 0, 1).xBar], wrongs: [laminaXBar((x) => x * x + 1, 0, 1)] },
  // lesson 4
  { q: 'cone of height 20 centimetres', keys: [coneCentreAboveBase(20)], wrongs: [20 / 3, CONE_FRACTION * 20], sigWrongs: true },
  { q: 'the line y = 0.75x', keys: [solid((x) => 0.75 * x, 0, 8).xBar], wrongs: [laminaXBar((x) => 0.75 * x, 0, 8)], sigWrongs: true },
  { q: 'is 3 centimetres above its base', keys: [solve(coneCentreAboveBase, 3, 1, 100)], wrongs: [9] },
  // lesson 5
  { q: 'hemisphere has radius 12 centimetres', keys: [hemisphereCentre(12)], wrongs: [(4 * 12) / (3 * Math.PI), 12 - hemisphereCentre(12)], sigWrongs: true },
  { q: 'radius 8 centimetres rests', keys: [8 - hemisphereCentre(8)], wrongs: [hemisphereCentre(8)] },
  { q: 'a slice of a sphere of radius 4', keys: [solid((x) => Math.sqrt(Math.max(0, 16 - x * x)), 0, 3).xBar], sig: true, wrongs: [1.5] },
  // lesson 6
  { q: 'standing on the middle of its top face', keys: [balance([[cylinder(5, 2), 1], [cylinder(2, 10), 7]])], sig: true, wrongs: [balance([[10 * 2, 1], [4 * 10, 7]])] },
  { q: 'two solid hemispheres', keys: [Math.abs(balance([[hemisphere(6), -hemisphereCentre(6)], [hemisphere(4), hemisphereCentre(4)]]))], sig: true, wrongs: [Math.abs(balance([[hemisphere(6), -(4 * 6) / (3 * Math.PI)], [hemisphere(4), (4 * 4) / (3 * Math.PI)]])), balance([[hemisphere(6), -hemisphereCentre(6)], [hemisphere(4), hemisphereCentre(4)]])] },
  { q: 'spinning top', keys: [balance([[cone(3, 6), coneCentreAboveBase(6)], [cone(3, 2), -coneCentreAboveBase(2)]])], wrongs: [balance([[cone(3, 6), 2], [cone(3, 2), -2 / 3]])], sigWrongs: true },
  // lesson 7
  { q: 'cylindrical hole', keys: [balance([[cylinder(4, 10), 5], [-cylinder(2, 5), 7.5]])], sig: true, wrongs: [(cylinder(4, 10) * 5 + cylinder(2, 5) * 7.5) / (cylinder(4, 10) - cylinder(2, 5))] },
  { q: 'four times as dense', keys: [balance([[cylinder(3, 4), 2], [4 * hemisphere(3), 4 + hemisphereCentre(3)]])], sig: true, wrongs: [balance([[cylinder(3, 4), 2], [hemisphere(3), 4 + hemisphereCentre(3)]])] },
  { q: 'thick bowl', keys: [balance([[hemisphere(12), hemisphereCentre(12)], [-hemisphere(6), hemisphereCentre(6)]])], sig: true, wrongs: [(hemisphere(12) * hemisphereCentre(12) + hemisphere(6) * hemisphereCentre(6)) / (hemisphere(12) - hemisphere(6)), hemisphereCentre(12), (hemisphere(12) * hemisphereCentre(12) - hemisphere(6) * hemisphereCentre(6)) / hemisphere(12)] },
  // lesson 8 (Edexcel)
  { q: 'mass of 3 + x kilograms per metre', keys: [rod((x) => 3 + x, 4).xBar], sig: true, wrongs: [2] },
  { q: 'in proportion to x&sup2;', keys: [rod((x) => x * x, 6).xBar], wrongs: [3] },
  { q: 'mass of 5x kilograms per metre', keys: [rod((x) => 5 * x, 2).mass], wrongs: [5 * 2 * 2] },
  // flip it
  { q: 'centre of mass 7.5 metres from the origin', keys: [solve((a) => solid((x) => x * x, 0, a).xBar, 7.5, 1, 20)], wrongs: [solve((a) => laminaXBar((x) => x * x, 0, a), 7.5, 1, 20)], sigWrongs: true, exactQ: 'y = x&sup2; from x = 0 to x = a' },
  { q: 'height h centimetres on its plane face', keys: [solve((h) => balance([[cylinder(4, h), h / 2], [hemisphere(4), -hemisphereCentre(4)]]), 0, 0.5, 10)], sig: true, wrongs: [solve((h) => balance([[cylinder(4, h), h / 2], [hemisphere(4), -2]]), 0, 0.5, 10)] },
  { q: 'the cube root of x', keys: [solve((a) => solid((x) => Math.cbrt(x), 0, a).xBar, 5, 1, 30)], wrongs: [solve((a) => laminaXBar((x) => Math.cbrt(x), 0, a), 5, 1, 30)], sigWrongs: true },
  // mixed review
  { q: 'under y = &radic;(x + 1)', keys: [solid((x) => Math.sqrt(x + 1), 0, 3).xBar], wrongs: [1.5] },
  { q: 'mushroom-shaped', keys: [balance([[cylinder(2, 6), 3], [hemisphere(4), 6 + hemisphereCentre(4)]])], sig: true, wrongs: [balance([[cylinder(2, 6), 3], [hemisphere(4), 6 + (4 * 4) / (3 * Math.PI)]])] },
  { q: 'drilled out of its base', keys: [balance([[cone(3, 16), coneCentreAboveBase(16)], [-cone(3, 4), coneCentreAboveBase(4)]])], wrongs: [(cone(3, 16) * coneCentreAboveBase(16) + cone(3, 4) * coneCentreAboveBase(4)) / (cone(3, 16) - cone(3, 4)), balance([[cone(3, 16), 16 / 3], [-cone(3, 4), 4 / 3]])], sigWrongs: true },
  // exam question 1
  { q: 'radius 0.4 metres', keys: [0.4 - hemisphereCentre(0.4)], wrongs: [hemisphereCentre(0.4)] },
  // exam question 2
  { q: 'Find the distance of the centre of mass of the toy', keys: [Math.abs(toy(6))], sig: true, wrongs: [Math.abs(toyThirds(6))] },
  { q: 'greatest value of', keys: [solve((h) => toy(h), 0, 1, 20)], sig: true, wrongs: [solve((h) => toyThirds(h), 0, 1, 20)] },
  // exam question 3
  { q: 'Find the volume of the frustum', keys: [cone(6, 12) - cone(3, 6)], wrongs: [cone(6, 12) / 2] },
  { q: 'above its larger face', keys: [balance([[cone(6, 12), coneCentreAboveBase(12)], [-cone(3, 6), 6 + coneCentreAboveBase(6)]])], sig: true, wrongs: [(cone(6, 12) * coneCentreAboveBase(12) + cone(3, 6) * (6 + coneCentreAboveBase(6))) / (cone(6, 12) - cone(3, 6))] },
  // exam question 4
  { q: '[2 marks] Find the volume of the solid in cubic metres', keys: [examFour.volume], wrongs: [(2 / 3) * 9 ** 1.5] },
  { q: 'from its plane face, which is on the y-axis', keys: [examFour.xBar], wrongs: [laminaXBar((x) => Math.sqrt(Math.max(0, 9 - x)), 0, 9)], sigWrongs: true },
  { q: 'combined solid', keys: [balance([[examFour.volume, examFour.xBar], [cylinder(3, 2), -1]])], sig: true, wrongs: [balance([[examFour.volume, examFour.xBar], [cylinder(3, 2), 1]])] },
];

const questionOf = (testCase) => typed.filter((q) => q.text.includes(testCase.exactQ ?? testCase.q));

test('every typed-answer question on the page has a recomputed case, and every case is on the page', () => {
  assert.equal(CASES.length, typed.length, `${typed.length} typed questions on the page`);
  for (const testCase of CASES) assert.equal(questionOf(testCase).length, 1, `"${testCase.exactQ ?? testCase.q}" should match exactly one typed question`);
});

for (const testCase of CASES) {
  test(`key, wrong answers and solution of: ${testCase.q.slice(0, 70)}`, () => {
    const [question] = questionOf(testCase);
    const written = (value) => (testCase.sig ? threeSignificantFigures(value) : exactText(value));
    assert.deepEqual(question.keys, testCase.keys.map(written), 'the keys');
    if (testCase.sig) {
      for (const value of testCase.keys) {
        // a relative rounding-edge check: the digits after the third significant figure are clearly not a half
        const scaled = Math.abs(value) / 10 ** (Math.floor(Math.log10(Math.abs(value))) - 2);
        const fraction = scaled - Math.floor(scaled);
        assert.ok(Math.abs(fraction - 0.5) > 0.05, `${value} is too close to a rounding boundary to be clearly rounded`);
      }
      assert.match(question.text, /3 significant figures/);
    }
    const expectedWrongs = testCase.wrongs.map(testCase.sigWrongs || testCase.sig ? wrongNextToRounded : written);
    assert.deepEqual(question.wrongs, expectedWrongs, 'the wrong-answer values');
    for (const wrong of expectedWrongs) assert.ok(!question.keys.includes(wrong), `wrong ${wrong} is also a key`);
    if (question.markscheme.length > 0) assert.ok(question.keys.some((key) => question.markscheme.at(-1).includes(key)), 'the last mark names the answer');
  });
}

test('the cone and hemisphere fractions the cases use are the standard results', () => {
  assert.equal(exactText(CONE_FRACTION), '0.75');
  assert.equal(exactText(HEMISPHERE_FRACTION), '0.375');
  // the paraboloid of the lesson 4 faded example, two thirds of the way from its vertex
  assert.equal(exactText(solid((x) => 2 * Math.sqrt(x), 0, 12).xBar), '8');
  // exam question 1(a): with the origin at the pole, y squared is 2rx - x squared; integrals 2/3 and 5/12 (r = 1), centre 5/8
  const fromPole = solid((x) => Math.sqrt(Math.max(0, 2 * x - x * x)), 0, 1);
  assert.equal(exactText(fromPole.volume), exactText(2 / 3));
  assert.equal(exactText(fromPole.moment), exactText(5 / 12));
  assert.equal(exactText(fromPole.xBar), '0.625');
  assert.equal(exactText(1 - fromPole.xBar), exactText(HEMISPHERE_FRACTION));
});

test('no two keys in a check set are alike, and each set has 4 to 6 questions', () => {
  const sections = page.split(/(?=<section)/).filter((section) => /<section class="ckw"/.test(section));
  assert.equal(sections.length, 11);
  for (const section of sections) {
    const keys = [...section.matchAll(/<div class="q"[^>]*data-answers="([^"]*)"/g)].map((m) => m[1]);
    assert.equal(new Set(keys).size, keys.length, `${/<h2>([^<]*)/.exec(section)?.[1]}: ${keys.join(', ')}`);
    if (!/Warm-up/.test(section)) assert.ok(keys.length + [...section.matchAll(/data-type="mc"/g)].length >= 4, 'a check set has 4 to 6 questions');
  }
});

test('every multiple-choice question has one right option, a reason on each wrong one, and a ladder', () => {
  const multipleChoice = questions.filter((q) => /data-type="mc"/.test(q.opening));
  assert.equal(multipleChoice.length, 16);
  for (const q of multipleChoice) {
    assert.equal([...q.block.matchAll(/<li data-correct>/g)].length, 1, q.text.slice(0, 50));
    assert.ok([...q.block.matchAll(/<li data-why="/g)].length >= 2, q.text.slice(0, 50));
    assert.match(q.block, /<ol class="ladder">/);
  }
});

test('the spot-the-mistake corrections are the recomputed values', () => {
  assert.equal(threeSignificantFigures(laminaXBar((x) => 2 * x * x, 0, 1)), '0.750');
  assert.equal(threeSignificantFigures(solid((x) => 2 * x * x, 0, 1).xBar), '0.833');
  assert.equal(exactText(coneCentreAboveBase(9)), '2.25');
  const chenRight = balance([[hemisphere(4), hemisphereCentre(4)], [-cone(4, 2), coneCentreAboveBase(2)]]);
  const chenWrong = (hemisphere(4) * hemisphereCentre(4) + cone(4, 2) * coneCentreAboveBase(2)) / (hemisphere(4) - cone(4, 2));
  assert.equal(threeSignificantFigures(chenRight), '1.83');
  assert.equal(threeSignificantFigures(chenWrong), '2.17');
  assert.equal(exactText(hemisphere(4)), exactText(128 / 3));
  assert.equal(exactText(cone(4, 2)), exactText(32 / 3));
  const dev = solid((x) => x, 0, 2);
  assert.equal(exactText(dev.xBar), '1.5');
  assert.equal(threeSignificantFigures(Math.PI * dev.xBar), '4.71');
  for (const text of ['0.75', '0.833', '2.25', '1.83', '2.17', '4.71', '1.5']) assert.ok(page.includes(text), text);
});

const fadedBlanks = [...page.matchAll(/<div class="worked faded">([\s\S]*?)<\/details>/g)].map((m) => [...m[1].matchAll(/<span class="blank" data-answers="([^"]*)"/g)].map((b) => b[1]));
test('every faded blank is recomputed', () => {
  const linePlusThree = solid((x) => x + 3, 0, 3);
  const paraboloid = solid((x) => 2 * Math.sqrt(x), 0, 12);
  const halfEgg = solid((x) => Math.sqrt(Math.max(0, 9 - (x * x) / 4)), 0, 6);
  const fadedRod = rod((x) => 2 + x * x, 3);
  assert.deepEqual(fadedBlanks, [
    [exactText(solid((x) => 3 * x, 0, 1).volume), threeSignificantFigures(Math.PI * solid((x) => 3 * x, 0, 1).volume)],
    [exactText(2 * Math.sqrt(4)), exactText((2 * Math.sqrt(4)) ** 2 * 0.05), '0'],
    [exactText(linePlusThree.volume), exactText(linePlusThree.moment), threeSignificantFigures(linePlusThree.xBar)],
    [exactText(paraboloid.volume), exactText(paraboloid.moment), exactText(paraboloid.xBar)],
    [exactText(halfEgg.volume), exactText(halfEgg.moment), exactText(halfEgg.xBar)],
    [threeSignificantFigures(hemisphere(2)), exactText(5 + hemisphereCentre(2)), threeSignificantFigures(balance([[cylinder(2, 5), 2.5], [hemisphere(2), 5 + hemisphereCentre(2)]]))],
    [exactText(cylinder(4, 9) - cone(4, 6)), exactText(cylinder(4, 9) * 4.5 - cone(4, 6) * coneCentreAboveBase(6)), threeSignificantFigures(balance([[cylinder(4, 9), 4.5], [-cone(4, 6), coneCentreAboveBase(6)]]))],
    [exactText(fadedRod.mass), exactText(integrate((x) => x * (2 + x * x), 0, 3)), exactText(fadedRod.xBar)],
    [exactText(5 * 4), exactText(solve((a) => solid((x) => x ** 1.5, 0, a).xBar, 4, 1, 20))],
  ]);
});

test('the numbers printed in the examples and check-lines are the recomputed ones', () => {
  const root = solid(Math.sqrt, 0, 4);
  const reciprocal = solid((x) => 1 / x, 1, 3);
  const coneFour = solid((x) => x / 2, 0, 4);
  const cylinderCone = balance([[cylinder(3, 10), 5], [cone(3, 6), 10 + coneCentreAboveBase(6)]]);
  const fromVertex = balance([[cylinder(3, 10), 11], [cone(3, 6), CONE_FRACTION * 6]]);
  const scooped = balance([[cylinder(5, 12), 6], [-hemisphere(5), 12 - hemisphereCentre(5)]]);
  const twoDensities = balance([[cone(4, 10), coneCentreAboveBase(10)], [2 * hemisphere(4), -hemisphereCentre(4)]]);
  const flipHeight = solve((h) => balance([[cone(1, h), coneCentreAboveBase(h)], [cylinder(1, 1), -0.5]]), 0, 0.5, 10);
  const flipEnd = solve((a) => solid(Math.sqrt, 0, a).xBar, 5, 1, 20);
  const exampleRod = rod((x) => 2 * x, 3);
  const printed = [
    root.volume, Math.PI * root.volume, root.xBar, laminaXBar(Math.sqrt, 0, 4),
    reciprocal.volume, reciprocal.moment, reciprocal.xBar,
    Math.PI * 9 * 0.01, 700 * Math.PI * 9 * 0.01, 400 * Math.PI * 0.02, 400 * Math.PI * 0.02 * 0.5,
    coneFour.volume, coneFour.moment, coneFour.xBar,
    hemisphereCentre(3),
    cylinderCone, fromVertex, 16 - fromVertex,
    scooped, cylinder(5, 12) - hemisphere(5), cylinder(5, 12) * 6 - hemisphere(5) * (12 - hemisphereCentre(5)),
    twoDensities, flipHeight, flipEnd, exampleRod.mass, exampleRod.xBar,
  ];
  for (const value of printed) {
    assert.ok(!Number.isNaN(value));
    const texts = [exactText(value), String(Number(value.toFixed(4))), String(Number(value.toPrecision(5))), String(Number(value.toFixed(3))), String(Number(value.toFixed(2)))];
    assert.ok(texts.some((text) => page.includes(text)), `${exactText(value)} is printed on the page`);
  }
  assert.equal(exactText(flipHeight), exactText(Math.sqrt(6)));
  assert.ok(twoDensities > 0, 'the toy of lesson 7 has G in the cone');
  // the figures' G marks are the computed centres
  assert.ok(Math.abs(CYLINDER_CONE_G - cylinderCone) < 1e-9);
  assert.ok(Math.abs(SCOOPED_G - scooped) < 1e-9);
});

test('every exam part has one mark-scheme line per mark, and the totals match the headings', () => {
  const marked = questions.filter((q) => /data-marks="\d+"/.test(q.opening));
  assert.equal(marked.length, 9);
  for (const q of marked) assert.equal(q.markscheme.length, Number(/data-marks="(\d+)"/.exec(q.opening)[1]), q.text.slice(0, 50));
  for (const [heading, marks] of [['Question 1 (7 marks)', 7], ['Question 2 (7 marks)', 7], ['Question 3 (6 marks)', 6], ['Question 4 (8 marks)', 8]]) {
    assert.ok(page.includes(heading), heading);
    const block = page.split(heading)[1].split(/<h3>|<\/section>/)[0];
    assert.equal([...block.matchAll(/data-marks="(\d+)"/g)].reduce((sum, m) => sum + Number(m[1]), 0), marks, heading);
  }
});

test('the board lines: lesson 8 is Edexcel only, marked for the others to skip, and feeds no core question', () => {
  assert.match(TOPIC_EXTRAS.facts.examBoards, /AQA \(ME4, A-level only\), Edexcel Further Mechanics 2 \(3\.1, A-level only\), OCR A \(6\.04, A-level only\) and OCR MEI \(in the major only, MG6 to G10\)/);
  assert.match(TOPIC_EXTRAS.facts.examBoards, /Lesson 8 \(a rod whose density changes along it\) is named by Edexcel only, and MEI excludes it/);
  assert.match(page, /<h2>8\. A rod that is denser at one end \[Edexcel\]<\/h2>\s*<p class="muted"><b>Boards\.<\/b>[^<]*skip this lesson/);
  assert.match(page, /rod that is denser at one end<\/h2>\s*<p class="muted">For Edexcel\. AQA, OCR A and OCR MEI students can skip these questions\.<\/p>/);
  const afterLesson8 = page.split('<h2>Flip it')[1];
  assert.doesNotMatch(afterLesson8.split('<h2>Modelling assumptions')[0], /mass per metre|kilograms per metre/, 'no flip, mixed or exam question uses the rod');
  assert.equal(TOPIC_EXTRAS.facts.usesGravity, false);
  assert.deepEqual(Object.keys(TOPIC_EXTRAS.facts.buildsOn), ['centre-of-mass-integration', 'fp:volumes-of-revolution']);
  assert.doesNotMatch(page, /just-enough/);
});

test('the page has eight numbered lessons, a Why it works with the scaffolding plan\'s reasons, and a Flip it', () => {
  assert.deepEqual([...page.matchAll(/<h2>(\d)\. /g)].map((m) => m[1]), ['1', '2', '3', '4', '5', '6', '7', '8']);
  const why = page.split('<h2>Why it works</h2>')[1].split('<h2>Common traps')[0];
  assert.match(why, /by symmetry|same in every direction/);
  assert.match(why, /all its mass is at the same \{m:x\}/);
  assert.match(why, /square of its radius, while a strip&rsquo;s grows only with its height/);
  assert.match(page, /<h2>Flip it: /);
  assert.ok(page.includes('{standard-results}'), 'the formulae box shows the shell results');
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

test('the figures are drawn from the solids the page states, and question figures carry no G', () => {
  const names = Object.keys(FIGURES);
  assert.equal(names.length, 13);
  for (const name of names) assert.ok(page.includes(`{fig:${name}}`), `${name} is on the page`);
  const pointsOf = (svg) => [...svg.matchAll(/data-points="([^"]*)"/g)].map((m) => m[1].split(' ').map((pair) => pair.split(',').map(Number)));
  const onProfile = (points, curve) => points.every(([x, y]) => Math.abs(Math.abs(y) - curve(x)) < 1e-5);
  assert.ok(onProfile(pointsOf(FIGURES['centre-of-mass-solids-disc']())[0], Math.sqrt));
  assert.ok(onProfile(pointsOf(FIGURES['centre-of-mass-solids-hemisphere']())[0], (x) => Math.sqrt(Math.max(0, 9 - x * x))));
  assert.match(FIGURES['centre-of-mass-solids-cone-vertex'](), new RegExp(`data-mark="G" data-at="${exactText(CONE_FRACTION * 4)},0"`));
  assert.match(FIGURES['centre-of-mass-solids-cone-base'](), new RegExp(`data-mark="G" data-at="0,${exactText(coneCentreAboveBase(4))}"`));
  assert.match(FIGURES['centre-of-mass-solids-hemisphere'](), new RegExp(`data-mark="G" data-at="${exactText(hemisphereCentre(3))},0"`));
  // lesson 3's row of particles balances where the integrals put G, and the lifted disc is the one the section shows
  assert.ok(Math.abs(ROOT_SOLID_G - 8 / 3) < 1e-12);
  const particles = FIGURES['centre-of-mass-solids-particles']();
  const discs = [...particles.matchAll(/data-disc-centre="([^"]+)"[^>]* r="([^"]+)"/g)].map((m) => [Number(m[1]), Number(m[2]) ** 2]);
  assert.equal(discs.length, 8);
  const balance = discs.reduce((sum, [x, mass]) => sum + x * mass, 0) / discs.reduce((sum, [, mass]) => sum + mass, 0);
  assert.ok(Math.abs(balance - ROOT_SOLID_G) < 0.02, `the drawn dots balance at ${balance}`);
  assert.match(FIGURES['centre-of-mass-solids-lifted-disc'](), /data-disc-at="2.5" data-disc-radius="1.58"/);
  for (const name of ['centre-of-mass-solids-q-toy', 'centre-of-mass-solids-q-frustum']) assert.doesNotMatch(FIGURES[name](), /data-mark=|lamina-mark/, name);
});

test('every ladder says what to do and prints no evaluated number', () => {
  const ladders = [...page.matchAll(/<ol class="ladder">([\s\S]*?)<\/ol>/g)].map((match) => match[1]);
  assert.equal(ladders.length, questions.length);
  for (const ladder of ladders) {
    assert.doesNotMatch(ladder, /\d\s*[*/^+-]\s*\d[^}]*=\s*-?\d/, `a ladder prints a sum worked out: ${ladder.slice(0, 90)}`);
    for (const q of typed) for (const key of q.keys) if (Number(key) >= 10 || !Number.isInteger(Number(key))) assert.doesNotMatch(ladder.replace(/<[^>]+>/g, ' '), new RegExp(`(?<![\\d.])${key.replace('.', '\\.')}(?![\\d])`), `a ladder prints the key ${key}`);
  }
});

test('the "type it like" sample in the accuracy notes is not a key', () => {
  const sample = /as in (-?\d+(?:\.\d+)?)/.exec(TOPIC_EXTRAS.facts.accuracyNotes)?.[1];
  assert.ok(sample, 'the notes give a sample');
  for (const q of typed) assert.ok(!q.keys.includes(sample), `${sample} is a key`);
});

test('the page keeps the course letters: no P or Q particles, no "book", no "centrifugal"', () => {
  const text = fullPage.replace(/<[^>]+>/g, ' ');
  assert.doesNotMatch(text, /\bbook\b/i);
  assert.doesNotMatch(text, /centrifugal/i);
  assert.doesNotMatch(fullPage, /\{m:[PQ]\}/);
  const letters = /<p><b>The letters on this page\.<\/b>([\s\S]*?)<\/p>/.exec(fullPage)[1];
  for (const letter of ['{m:O}', '{m:G}', '{m:bar(x)}', '{m:y}', '{m:delta x}', '{m:C}', '{m:V}', '{m:M}', '{m:rho}', '{m:h}', '{m:r}', '{m:H}', '{m:a}', '{m:A}', '{m:B}', '{m:k}']) assert.ok(letters.includes(letter), `${letter} is defined`);
});

test('the denser rod has its centre of mass where the worked example finds it', () => {
  const { length, massPerMetre, centre } = DENSER_ROD;
  const pieces = Array.from({ length: 3000 }, (_, piece) => ((piece + 0.5) * length) / 3000);
  const mass = pieces.reduce((sum, x) => sum + massPerMetre(x), 0);
  const moment = pieces.reduce((sum, x) => sum + x * massPerMetre(x), 0);
  assert.ok(Math.abs(moment / mass - centre) < 1e-4);
  assert.match(FIGURES['centre-of-mass-solids-denser-rod'](), /data-length="3" data-centre="2"/);
  const svg = FIGURES['centre-of-mass-solids-denser-rod']();
  const [endA, topB, bottomB] = drawnPolygon(svg, 'class="beam-bar"');
  assert.ok(Math.abs((drawnCross(svg, 'G')[0] - endA[0]) / (topB[0] - endA[0]) - centre / length) < 0.001, 'G is two thirds of the way along the drawn rod');
  const [pieceTopLeft, pieceTopRight, , pieceBottomLeft] = drawnPolygon(svg, 'data-piece=');
  const thicknessPerMetre = (bottomB[1] - topB[1]) / (topB[0] - endA[0]);
  assert.ok(Math.abs((pieceBottomLeft[1] - pieceTopLeft[1]) / (pieceTopLeft[0] - endA[0]) - thicknessPerMetre) < 0.001, 'the thickness is in proportion to the distance from A');
  assert.ok(pieceTopRight[0] > pieceTopLeft[0]);
});
