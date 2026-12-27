// The Toppling and sliding topic page (src/pages/courses/further-mechanics/toppling-sliding.html): every answer key,
// every wrong-answer value, every faded blank and the numbers printed in the teaching text are recomputed here by formula
// (toppling: tan(theta) = distance along the base over the height of G; sliding: tan(theta) = mu; pushes and pulls by
// moments about the pivot edge and by resolving), not read back from the page. The figures are read back from their data.
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { join } from 'node:path';
import { FIGURES, bodyOnSlope, RUNNING_BLOCK, SLOPE_STAGES, SLIDING_ANGLE, TOPPLING_ANGLE, centreOfConeOnCylinder } from '../src/book/fmech/figures/toppling-sliding.mjs';
import { TOPIC_EXTRAS } from '../src/book/fmech/topics/toppling-sliding.mjs';
import { GLOSSARY_ENTRIES } from '../src/book/fmech/glossary/toppling-sliding.mjs';
import { withoutPushIt } from './support/further-push-it.mjs';

const fullPage = readFileSync(join(import.meta.dirname, '..', 'src', 'pages', 'courses', 'further-mechanics', 'toppling-sliding.html'), 'utf8');
const page = withoutPushIt(fullPage); // the optional "Push it!" questions are checked in fmech-push-it.test.mjs

// ---- independent formulae -------------------------------------------------------------------------------------
const toDegrees = (radians) => (radians * 180) / Math.PI;
const toRadians = (degrees) => (degrees * Math.PI) / 180;
const angleOf = (opposite, adjacent) => toDegrees(Math.atan(opposite / adjacent));
/** The angle of slope at which a body is on the point of toppling: G is `along` from the lower edge and `height` above the base. */
const toppleAngle = (along, height) => angleOf(along, height);
const slideAngle = (mu) => toDegrees(Math.atan(mu));
/** The horizontal push at `pushHeight` that puts a uniform body of `weight` and base `width` on the point of toppling. */
const pushToTopple = (weight, width, pushHeight) => (weight * width / 2) / pushHeight;
/** Distance from the pivot edge at which the reaction acts, for a push below the toppling push. */
const reactionDistance = (weight, width, push, pushHeight) => (weight * width / 2 - push * pushHeight) / weight;
/** A rope at the top front corner: the tension that topples (only the horizontal part has a moment), and the tension that slides. */
const pullToTopple = (weight, width, height, cosine) => (weight * width / 2) / (cosine * height);
const pullToSlide = (weight, mu, cosine, sine) => (mu * weight) / (cosine + mu * sine);
const exactText = (value) => String(Number(value.toFixed(9)));
const threeSignificantFigures = (value) => Number(value.toPrecision(3)).toPrecision(3);
const cylinderAndCone = (radius, cylinderHeight, coneHeight) => {
  const [cylinder, cone] = [Math.PI * radius ** 2 * cylinderHeight, (Math.PI * radius ** 2 * coneHeight) / 3];
  return (cylinder * cylinderHeight / 2 + cone * (cylinderHeight + coneHeight / 4)) / (cylinder + cone);
};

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

const twoCylinders = (largeRadius, largeHeight, smallRadius, smallHeight) => {
  const [large, small] = [largeRadius ** 2 * largeHeight, smallRadius ** 2 * smallHeight];
  return (large * largeHeight / 2 + small * (largeHeight + smallHeight / 2)) / (large + small);
};
const examOneHeight = twoCylinders(4, 10, 2, 8);
const examThreeTension = pullToTopple(700, 0.6, 1.4, 12 / 13);
const examThreeReaction = 700 - (5 / 13) * examThreeTension;

/** sig: the key is written to 3 significant figures (and so are the wrong values); otherwise all are exact. */
const CASES = [
  // warm-up
  { q: 'weight 80 newtons rests on a rough slope at 35 degrees', keys: [80 * Math.cos(toRadians(35))], sig: true, wrongs: [80 * Math.sin(toRadians(35))] },
  { q: 'the side opposite an angle theta is 9 cm', keys: [angleOf(9, 14)], sig: true, wrongs: [angleOf(14, 9)] },
  { q: 'A force of 48 newtons', keys: [48 * 0.25], wrongs: [48 / 0.25] },
  // lesson 1
  { q: 'weight 500 newtons stands on a rough level floor, with a base 0.4 m', keys: [reactionDistance(500, 0.4, 50, 1.6)], wrongs: [0.4 / 2 - reactionDistance(500, 0.4, 50, 1.6)] },
  { q: 'weight 360 newtons', keys: [pushToTopple(360, 0.9, 1.2)], wrongs: [pushToTopple(360, 2 * 0.9, 1.2)] },
  // lesson 2
  { q: '36 cm wide and 1 m high', keys: [toppleAngle(18, 50)], sig: true, wrongs: [toppleAngle(36, 50), toppleAngle(18, 100), toppleAngle(50, 18)] },
  { q: 'radius 9 cm and height 70 cm', keys: [toppleAngle(9, 35)], sig: true, wrongs: [toppleAngle(18, 35)] },
  { q: 'loaded crate has a base 0.9 m', keys: [toppleAngle(0.32, 0.5)], sig: true, wrongs: [toppleAngle(0.9 - 0.32, 0.5)] },
  // lesson 3
  { q: 'mu=0.38', keys: [slideAngle(0.38)], sig: true, wrongs: [slideAngle(1 / 0.38)] },
  { q: 'starts to slide when the ramp is at 31 degrees', keys: [Math.tan(toRadians(31))], sig: true, wrongs: [Math.sin(toRadians(31))] },
  { q: 'weight 90 newtons', keys: [90 * Math.sin(toRadians(18))], sig: true, wrongs: [0.4 * 90 * Math.cos(toRadians(18))] },
  // lesson 4
  { q: 'base 0.6 m wide, with its centre of mass 0.55 m', keys: [Math.min(toppleAngle(0.3, 0.55), slideAngle(0.48))], sig: true, wrongs: [toppleAngle(0.3, 0.55)] },
  { q: '26 cm wide and 80 cm high', keys: [13 / 40], wrongs: [26 / 40, 13 / 80] },
  // lesson 5
  { q: 'weight 320 newtons and height 1.8 m', keys: [pushToTopple(320, 0.45, 1.5)], wrongs: [pushToTopple(320, 0.9, 1.5), pushToTopple(320, 0.45, 1.8 / 2)] },
  { q: 'weight 450 newtons', keys: [Math.min(0.32 * 450, pushToTopple(450, 0.7, 1.5))], wrongs: [0.32 * 450] },
  { q: 'weight 280 newtons', keys: [pushToTopple(280, 0.66, 1.5) / 280], wrongs: [pushToTopple(280, 1.32, 1.5) / 280] },
  // lesson 6
  { q: 'weight 380 newtons', keys: [380 - 120 * Math.sin(toRadians(30))], wrongs: [380] },
  { q: 'weight 440 newtons rests on a rough level floor with mu=0.5', keys: [pullToSlide(440, 0.5, Math.cos(toRadians(30)), Math.sin(toRadians(30)))], sig: true, wrongs: [(0.5 * 440) / Math.cos(toRadians(30))] },
  { q: 'weight 600 newtons, 0.5 m wide', keys: [pullToTopple(600, 0.5, 1.5, 0.6)], sig: true, wrongs: [(600 * 0.25) / 1.5] },
  // lesson 7
  { q: 'base radius 10 cm and height 48 cm', keys: [toppleAngle(10, 48 / 4)], sig: true, wrongs: [toppleAngle(10, 48 / 3)] },
  { q: 'cylinder with a hemisphere fixed', keys: [Math.min(toppleAngle(6, 7.4), slideAngle(0.76))], sig: true, wrongs: [toppleAngle(6, 7.4)] },
  // flip it
  { q: '0.36 m wide and 1.5 m high', keys: [0.18 / 0.75], wrongs: [0.36 / 0.75, 0.18 / 1.5] },
  { q: 'base 24 cm wide', keys: [12 / Math.tan(toRadians(37))], sig: true, wrongs: [12 * Math.tan(toRadians(37))] },
  { q: 'base radius 7 cm', keys: [4 * (7 / 0.35)], wrongs: [7 / 0.35, 3 * (7 / 0.35)] },
  // mixed review
  { q: 'diameter 46 cm', keys: [Math.min(toppleAngle(23, 25), slideAngle(0.95))], sig: true, wrongs: [slideAngle(0.95)] },
  { q: 'weight 520 newtons', keys: [Math.min(0.28 * 520, pushToTopple(520, 0.45, 1.3))], wrongs: [0.28 * 520] },
  { q: 'weight 200 newtons rests on a rough slope at 22 degrees', keys: [200 * Math.sin(toRadians(22))], sig: true, wrongs: [200 * Math.cos(toRadians(22))] },
  // exam
  { q: 'Find the height of the centre of mass of the solid', keys: [examOneHeight], wrongs: [(5 + 14) / 2, Number(((4 * 10 * 5 + 2 * 8 * 14) / (4 * 10 + 2 * 8)).toFixed(2))] },
  { q: 'Decide whether the solid slides or topples first', keys: [Math.min(toppleAngle(4, examOneHeight), slideAngle(0.75))], sig: true, wrongs: [slideAngle(0.75)] },
  { q: 'Assuming the crate does not slide, find the push', keys: [pushToTopple(640, 0.8, 1.6)], wrongs: [pushToTopple(640, 1.6, 1.6)] },
  { q: 'topples before it slides, so mu must be greater than a certain value. Find that value. Type', keys: [pushToTopple(640, 0.8, 1.6) / 640], wrongs: [pushToTopple(640, 1.6, 1.6) / 640] },
  { q: 'find T when it is on the point of toppling', keys: [examThreeTension], wrongs: [(700 * 0.3) / 1.4] },
  { q: 'topples before it slides, so mu must be greater than a certain value. Find that value, to 3', keys: [(12 / 13) * examThreeTension / examThreeReaction], sig: true, wrongs: [(12 / 13) * examThreeTension / 700] },
  { q: 'Assuming the block does not slide, find the angle', keys: [toppleAngle(0.35, 0.8)], sig: true, wrongs: [toppleAngle(0.7, 0.8)] },
  { q: 'The block slides before it topples', keys: [0.35 / 0.8], wrongs: [0.7 / 0.8] },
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
        const fraction = Math.abs(value) / magnitude - Math.floor(Math.abs(value) / magnitude);
        assert.ok(Math.abs(fraction - 0.5) > 0.05, `${value} is too close to a rounding edge to be clearly rounded`);
      }
      assert.match(question.text, /3 significant figures/);
    }
    const expectedWrongs = testCase.wrongs.map(written);
    assert.deepEqual(question.wrongs, expectedWrongs, 'the wrong-answer values');
    for (const wrong of expectedWrongs) assert.ok(!question.keys.includes(wrong), `wrong ${wrong} is also a key`);
    if (question.markscheme.length > 0) assert.ok(question.keys.some((key) => question.markscheme.at(-1).includes(key)), 'the last mark names the answer');
  });
}

test('no two keys in a check set are alike', () => {
  const sections = page.split(/(?=<section)/).filter((section) => /<section class="ckw"/.test(section));
  for (const section of sections) {
    const keys = [...section.matchAll(/<div class="q"[^>]*data-answers="([^"]*)"/g)].map((m) => m[1]);
    assert.equal(new Set(keys).size, keys.length, `${/<h2>([^<]*)/.exec(section)?.[1]}: ${keys.join(', ')}`);
  }
});

test('every check set has 4 to 6 questions, and the warm-up at most 3 outside the recap', () => {
  const sections = page.split(/(?=<section)/).filter((section) => /<section class="ckw"/.test(section));
  for (const section of sections) {
    const title = /<h2>([^<]*)/.exec(section)[1];
    const count = (section.match(/<div class="q"/g) ?? []).length;
    if (/Warm-up/.test(title)) assert.ok(section.split('<details class="recap">')[0].match(/<div class="q"/g).length <= 3, title);
    else assert.ok(count >= 4 && count <= 6, `${title}: ${count}`);
  }
});

test('every multiple-choice question has one right option, a reason on each wrong one, and a ladder', () => {
  const multipleChoice = questions.filter((q) => /data-type="mc"/.test(q.opening));
  assert.ok(multipleChoice.length >= 15);
  for (const q of multipleChoice) {
    assert.equal([...q.block.matchAll(/<li data-correct>/g)].length, 1, q.text.slice(0, 50));
    assert.ok([...q.block.matchAll(/<li data-why="/g)].length >= 2, q.text.slice(0, 50));
    assert.match(q.block, /<ol class="ladder">/);
  }
});

test('every question has a ladder, and no ladder prints an evaluated number with a decimal point', () => {
  for (const q of questions) {
    const ladder = /<ol class="ladder">([\s\S]*?)<\/ol>/.exec(q.block);
    assert.ok(ladder, q.text.slice(0, 50));
    assert.doesNotMatch(ladder[1], /\d\.\d/, q.text.slice(0, 50));
  }
});

// ---- the faded examples ---------------------------------------------------------------------------------------
const fadedBlanks = [...page.matchAll(/<div class="worked faded">([\s\S]*?)<\/details>/g)].map((m) => [...m[1].matchAll(/<span class="blank" data-answers="([^"]*)"/g)].map((b) => b[1]));
test('every faded blank is recomputed', () => {
  const sig = threeSignificantFigures;
  const reaction = 260 * Math.cos(toRadians(20));
  assert.deepEqual(fadedBlanks, [
    [exactText(25 * 1), exactText(200 * 0.4), exactText(reactionDistance(200, 0.8, 25, 1))],
    [exactText(50 / 2), exactText(80 / 2), exactText(25 / 40), sig(toppleAngle(25, 40))],
    [sig(reaction), sig(260 * Math.sin(toRadians(20))), sig(0.45 * reaction), sig(slideAngle(0.45))],
    [exactText(17 / 40), sig(toppleAngle(17, 40)), sig(slideAngle(0.55))],
    [exactText(0.45 * 250), exactText(250 * 0.25), exactText(pushToTopple(250, 0.5, 1.25))],
    [exactText(Number((0.8 * 0.9).toFixed(9))), exactText(pullToTopple(300, 0.6, 0.9, 0.8)), sig(pullToSlide(300, 0.4, 0.8, 0.6))],
    [exactText(40 / 4), exactText(9 / 10), sig(toppleAngle(9, 10))],
    [exactText(0.8 / 2), sig(0.4 / Math.tan(toRadians(28)))],
  ]);
  for (const value of [reaction, 260 * Math.sin(toRadians(20)), 0.45 * reaction, 0.45 * Number(reaction.toPrecision(3)), toppleAngle(17, 40), toppleAngle(25, 40), pullToSlide(300, 0.4, 0.8, 0.6), toppleAngle(9, 10)]) {
    const magnitude = 10 ** (Math.floor(Math.log10(value)) - 2);
    assert.ok(Math.abs(value / magnitude - Math.floor(value / magnitude) - 0.5) > 0.05, `${value} is on a rounding edge`);
  }
});

// ---- the numbers in the teaching text ----------------------------------------------------------------------------
test('the numbers printed in the examples, solutions and check-lines are the recomputed ones', () => {
  const printed = {
    // lesson 1
    '0.1': reactionDistance(300, 0.6, 50, 1.2), '0.1375': reactionDistance(400, 0.5, 30, 1.5), '75': pushToTopple(300, 0.6, 1.2),
    // lesson 2
    '23.96': toppleAngle(20, 45), '23.20': toppleAngle(15, 35), '21.80': toppleAngle(16, 40), '47.73': toppleAngle(44, 40), '32.005': toppleAngle(25, 40),
    // lesson 3
    '26.57': slideAngle(0.5), '33.02': slideAngle(0.65), '0.5317': Math.tan(toRadians(28)), '244.32': 260 * Math.cos(toRadians(20)), '88.93': 260 * Math.sin(toRadians(20)), '109.94': 0.45 * 260 * Math.cos(toRadians(20)), '24.23': slideAngle(0.45),
    // lesson 4
    '16.70': slideAngle(0.3), '19.29': slideAngle(0.35), '0.4286': 15 / 35, '0.425': 17 / 40, '23.03': toppleAngle(17, 40), '0.42': 21 / 50, '28.81': slideAngle(0.55),
    // lesson 5
    '80': pushToTopple(400, 0.6, 1.5), '240': pushToTopple(600, 0.8, 1), '210': 0.35 * 600,
    // lesson 6
    '200': pullToTopple(480, 0.8, 1.2, 0.8), '218.18': pullToSlide(480, 0.5, 0.8, 0.6), '115.38': pullToSlide(300, 0.4, 0.8, 0.6), '197.13': pullToSlide(440, 0.5, Math.cos(toRadians(30)), 0.5), '166.67': pullToTopple(600, 0.5, 1.5, 0.6),
    // lesson 7
    '5.4': cylinderAndCone(5, 6, 12), '42.80': toppleAngle(5, 5.4), '38.66': slideAngle(0.8), '33.69': toppleAngle(5, 30 / 4), '41.99': toppleAngle(9, 10), '39.81': toppleAngle(10, 12), '39.04': toppleAngle(6, 7.4), '37.23': slideAngle(0.76),
    // flip it
    '0.4167': 0.25 / 0.6, '17.88': 15 / Math.tan(toRadians(40)), '0.7523': 0.4 / Math.tan(toRadians(28)), '15.92': 12 / Math.tan(toRadians(37)),
    // mixed and exam
    '42.61': toppleAngle(23, 25), '43.53': slideAngle(0.95), '74.92': 200 * Math.sin(toRadians(22)), '31.61': toppleAngle(4, examOneHeight), '36.87': slideAngle(0.75), '637.5': examThreeReaction, '0.2353': 150 / examThreeReaction, '23.63': toppleAngle(0.35, 0.8),
    '28.61': toppleAngle(0.3, 0.55), '25.64': slideAngle(0.48), '19.80': toppleAngle(18, 50), '14.42': toppleAngle(9, 35), '32.62': toppleAngle(0.32, 0.5), '20.81': slideAngle(0.38), '27.81': 90 * Math.sin(toRadians(18)), '34.24': 0.4 * 90 * Math.cos(toRadians(18)),
  };
  for (const [text, value] of Object.entries(printed)) {
    const decimals = (text.split('.')[1] ?? '').length;
    assert.equal(value.toFixed(decimals), Number(text).toFixed(decimals), `${text} recomputes as ${value}`);
    assert.ok(page.includes(text), `${text} is printed on the page`);
  }
  assert.equal(toppleAngle(20, 45) < slideAngle(0.5), true, 'the running block topples first with mu = 0.5');
  assert.equal(slideAngle(0.3) < toppleAngle(20, 45), true, 'and slides first with mu = 0.3');
  assert.ok(pullToTopple(480, 0.8, 1.2, 0.8) < pullToSlide(480, 0.5, 0.8, 0.6) && 480 - 0.6 * 200 > 0, 'the pulled crate topples first, still pressing on the floor');
  assert.ok(Math.abs(examOneHeight - 6.5) < 1e-12);
  assert.ok(toppleAngle(4, 6.5) < slideAngle(0.75), 'the exam solid topples first');
});

// ---- mark schemes, facts, glossary, figures ----------------------------------------------------------------------
test('every exam part has one mark-scheme line per mark', () => {
  const marked = questions.filter((q) => /data-marks="\d+"/.test(q.opening));
  assert.equal(marked.length, 8);
  for (const q of marked) assert.equal(q.markscheme.length, Number(/data-marks="(\d+)"/.exec(q.opening)[1]), q.text.slice(0, 50));
  assert.equal(marked.reduce((sum, q) => sum + Number(/data-marks="(\d+)"/.exec(q.opening)[1]), 0), 7 + 6 + 7 + 7);
});

test('the search words are this topic\'s glossary terms, and every term is used on the page', () => {
  assert.deepEqual(TOPIC_EXTRAS.words, GLOSSARY_ENTRIES.map((entry) => entry.id));
  for (const entry of GLOSSARY_ENTRIES) assert.ok(page.includes(`{term:${entry.id}|`), entry.id);
  assert.equal(TOPIC_EXTRAS.facts.usesGravity, false);
});

test('the slope figures put the vertical through G inside the base, at the lower edge, and outside it', () => {
  const along = (stage) => bodyOnSlope({ ...RUNNING_BLOCK, slopeDegrees: SLOPE_STAGES[stage] }).alongSlopeBelowCentre;
  assert.ok(along('stable') > 0.1 && along('stable') < 4, 'stable: inside the base');
  assert.ok(Math.abs(along('toppling')) < 1e-9, 'toppling: at A');
  assert.ok(along('past') < -0.1, 'past: below A');
  for (const stage of Object.keys(SLOPE_STAGES)) {
    const svg = FIGURES[`toppling-sliding-slope-${stage}`]();
    assert.match(svg, /data-figure="lamina"/);
    assert.match(svg, /data-mark="G"/);
  }
});

test('the floor figures draw the reaction at the edge only when the block is on the point of toppling', () => {
  for (const name of ['toppling-sliding-floor-gentle', 'toppling-sliding-floor-edge', 'toppling-sliding-pull', 'toppling-sliding-slide-forces']) assert.match(FIGURES[name](), /<svg/);
  assert.match(FIGURES['toppling-sliding-floor-edge'](), /75 N/);
  assert.match(FIGURES['toppling-sliding-floor-gentle'](), /50 N/);
});

test('the bodies drawn on the point of toppling are at the angles the page works out, which the pictures do not print', () => {
  const anglesOf = (name) => [...FIGURES[name]().matchAll(/data-topples-at="([\d.]+)"/g)].map((match) => Number(match[1]));
  const near = (found, wanted) => assert.ok(found.length === wanted.length && found.every((angle, index) => Math.abs(angle - wanted[index]) < 0.01), found.join(', '));
  near(anglesOf('toppling-sliding-uneven'), [21.8, 47.73]);
  near(anglesOf('toppling-sliding-composite-slope'), [42.8]);
  near(anglesOf('toppling-sliding-cone'), [33.69]);
  assert.doesNotMatch(['uneven', 'cone'].map((name) => FIGURES[`toppling-sliding-${name}`]().replace(/<[^>]*>/g, ' ')).join(' '), /21\.8|47\.7|33\.7|7\.5/);
});

test('the number line has 24.0 before 26.6, and the composite has its centres at 3, 9 and 5.4', () => {
  assert.equal(TOPPLING_ANGLE.toFixed(1), '24.0');
  assert.equal(SLIDING_ANGLE.toFixed(1), '26.6');
  assert.match(FIGURES['toppling-sliding-composite'](), /data-centres="3,9,5\.4"/);
  assert.ok(Math.abs(centreOfConeOnCylinder().total - 5.4) < 1e-9);
});
