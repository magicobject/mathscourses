// The "Rates of change and the area under a graph" topic page (gradient as a rate, chords, tangents, velocity-time graphs, trapezia).
// Every numeric answer key is recomputed here from first principles, by a different route from the page's own method:
// a rate from a chord is (f(b) - f(a)) / (b - a) with f written out in this file, the rate at a point is the limit of shrinking chords
// (not the drawn tangent), and an area is a sum of trapezia over the vertices of a graph. Where a question has a figure, the numbers are
// read from the figure's own labels, so a label that disagrees with the key fails. A mistyped key, a wrong-answer message whose number
// is really the right answer, or a solution whose arithmetic does not agree with itself fails.
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { join, dirname } from 'node:path';
import { fileURLToPath } from 'node:url';
import { matches } from '../public/js/book-answer.mjs';
import { TOPICS } from '../src/book/topics.mjs';
import { SPEC_REFS } from '../src/book/spec-refs.mjs';
import { LESSONS } from '../src/book/lessons.mjs';
import { GLOSSARY } from '../src/book/glossary.mjs';
import { EXTENSIONS } from '../src/book/extensions.mjs';

const root = join(dirname(fileURLToPath(import.meta.url)), '..');
const html = readFileSync(join(root, 'src', 'pages', 'courses', 'gcse', 'rates-of-change.html'), 'utf8');

// ---------- the page, split into questions ----------
const openings = [...html.matchAll(/<div class="q"([^>]*)>/g)];
const questions = openings.map((opening, index) => ({
  attributes: opening[1],
  markup: html.slice(opening.index, index + 1 < openings.length ? openings[index + 1].index : html.length),
})).map((question) => {
  const solutionEnd = question.markup.indexOf('</div>', question.markup.indexOf('<div class="solution">'));
  return { ...question, markup: solutionEnd === -1 ? question.markup : question.markup.slice(0, solutionEnd + 6) };
});
const plain = (text) => text.replace(/<[^>]+>/g, '').replace(/&deg;/g, ' deg').replace(/&minus;/g, '-').replace(/&sup2;/g, '^2').replace(/&times;/g, '*').replace(/&divide;/g, '/')
  .replace(/&rsquo;/g, "'").replace(/&pound;/g, '#').replace(/\{frac:([^}]*)\}/g, '$1').replace(/\s+/g, ' ');
const stemOf = (question) => /<p class="qtext">([\s\S]*?)<\/p>/.exec(question.markup)?.[1] ?? '';
const findQuestion = (needle) => {
  const matchesFound = questions.filter((question) => plain(stemOf(question)).includes(needle));
  assert.equal(matchesFound.length, 1, `exactly one question contains "${needle}" (found ${matchesFound.length})`);
  return matchesFound[0];
};
const decodeEntities = (text) => text.replace(/&sup2;/g, '²').replace(/&minus;/g, '-');
const acceptedAnswers = (question) => decodeEntities(/data-answers="([^"]*)"/.exec(question.attributes)?.[1] ?? '').split(';').filter(Boolean);
const wrongEntries = (question) => [...question.markup.matchAll(/<li data-if="([^"]*)">([^<]*)/g)].map(([, values, message]) => ({ values: values.split(';'), message }));
const wrongValues = (question) => wrongEntries(question).flatMap((entry) => entry.values);
const numberOf = (text) => { const fraction = /^(-?\d+(?:\.\d+)?)\/(\d+(?:\.\d+)?)$/.exec(text.replace(/&minus;/g, '-')); return fraction ? Number(fraction[1]) / Number(fraction[2]) : Number(text.replace(/&minus;/g, '-')); };
const roundHalfUp = (value, places) => Math.floor(value * 10 ** places + 0.5 + 1e-9) / 10 ** places;

// ---------- the figures of a question: labels, points ----------
const figuresIn = (markup) => [...markup.matchAll(/<figure class="(?:figure qfig|flipfig)[^"]*"><svg[^>]*>[\s\S]*?<\/svg>/g)].map((match) => {
  const svg = match[0];
  return {
    id: /<title id="([^"]+)-t"/.exec(svg)?.[1] ?? '?',
    desc: /<desc id="[^"]+">([^<]*)<\/desc>/.exec(svg)?.[1] ?? '',
    labels: [...svg.matchAll(/<text[^>]*>([^<]*)<\/text>/g)].map((label) => label[1].trim()),
    svg,
  };
});
const labelledPoints = (question) => figuresIn(question.markup).flatMap((figure) => figure.labels)
  .map((label) => /^\((-?\d+(?:\.\d+)?), (-?\d+(?:\.\d+)?)\)$/.exec(label)).filter(Boolean).map((match) => [Number(match[1]), Number(match[2])]);

// ---------- the mathematics, done independently ----------
const distanceSquared = (t) => t * t;
const tankVolume = (t) => 64 - t * t;
const savings = (t) => 100 + 20 * t + 5 * t * t;
const ballHeight = (t) => 20 * t - 5 * t * t;
const speedCurve = (t) => 8 * t - t * t;
const pondFlow = (t) => 36 - t * t;
const gradient = ([x1, y1], [x2, y2]) => (y2 - y1) / (x2 - x1);
const averageRate = (fn, from, to) => (fn(to) - fn(from)) / (to - from);
// the rate at a point as the limit of chords: two chords either side, with the gap shrunk until the answer stops changing
const rateAtPoint = (fn, at) => { let gap = 1; let previous = Infinity; let current = averageRate(fn, at - gap, at + gap); while (Math.abs(current - previous) > 1e-12 && gap > 1e-7) { previous = current; gap /= 10; current = averageRate(fn, at - gap, at + gap); } return current; };
const trapeziaArea = (xs, ys) => xs.slice(1).reduce((total, x, index) => total + ((ys[index] + ys[index + 1]) / 2) * (x - xs[index]), 0);
const areaUnder = (vertices) => trapeziaArea(vertices.map(([x]) => x), vertices.map(([, y]) => y));
const equalStrips = (fn, from, to, count) => { const width = (to - from) / count; const xs = Array.from({ length: count + 1 }, (_, i) => from + i * width); return trapeziaArea(xs, xs.map(fn)); };
const exactArea = (fn, from, to) => equalStrips(fn, from, to, 200000); // so many strips that the estimate is exact to 9 decimals

// ---------- each numeric key, recomputed ----------
const KEYS = [
  ['A car travels 135 km in 2.5 hours', () => 135 / 2.5, 0],
  ['passes through the points (2, 3) and (6, 11)', () => gradient([2, 3], [6, 11]), 0],
  ['parallel sides of 7 cm and 13 cm', () => trapeziaArea([0, 5], [7, 13]), 0],
  ['Write 39 minutes as a number of hours', () => 39 / 60, 2],
  ['the fuel used by a generator', (q) => { const [a, b] = labelledPoints(q); return gradient(a, b); }, 1],
  ['Water drains from a tank', (q) => { const [a, b] = labelledPoints(q); return gradient(a, b); }, 0],
  ['The graph shows a cycle ride', (q) => { const [a, b] = labelledPoints(q); return gradient(a, b) * 60; }, 0],
  ['water runs into the bath between 2 and 6 minutes', (q) => { const [a, b] = labelledPoints(q); return gradient(a, b); }, 0],
  ['At 1 pm a phone battery is at 90%', () => (45 - 90) / (4 - 1), 0],
  ['after a pump that speeds up is switched on to empty it. Find the average rate of change of the volume between t = 1 and t = 5', (q) => { const [a, b] = labelledPoints(q); return gradient(a, b); }, 0],
  ['average rate of change of the savings between t = 0 and t = 4', (q) => { const [a, b] = labelledPoints(q); return gradient(a, b); }, 0],
  ['Find the average rate of change of its temperature between 0 and 10 minutes', () => (48 - 80) / (10 - 0), 1],
  ['Find the average speed between t = 3 and t = 5', (q) => { const [a, b] = labelledPoints(q); return gradient(a, b); }, 0],
  ['s = t^2 + 2t. Find its average speed between t = 1 and t = 4', () => averageRate((t) => t * t + 2 * t, 1, 4), 0],
  ['average rate of change of the savings between t = 4 and t = 8', (q) => { const [a, b] = labelledPoints(q); return gradient(a, b); }, 0],
  ['The tangent at t = 4 is drawn. Find the rate of change of the volume', (q) => { const [a, b] = labelledPoints(q); return gradient(a, b); }, 0],
  ['The tangent at t = 4 is drawn. Find the rate of change of the savings', (q) => { const [a, b] = labelledPoints(q); return gradient(a, b); }, 0],
  ['Find its average speed between t = 5 and t = 5.1', () => averageRate(distanceSquared, 5, 5.1), 1],
  ['What number are the average speeds getting close to', () => rateAtPoint(distanceSquared, 5), 0],
  ['Find the rate of change of the height at t = 2', () => rateAtPoint(ballHeight, 2), 0],
  ['The tangent at t = 5 is drawn. Find the rate of change of the savings', (q) => { const [a, b] = labelledPoints(q); return gradient(a, b); }, 0],
  ['Find its acceleration in m/s^2', (q) => { const [point] = labelledPoints(q); return gradient([0, 0], point); }, 0],
  ['Find the gradient of the graph between t = 10 and t = 15', (q) => { const [peak] = labelledPoints(q); return gradient(peak, [15, 0]); }, 0],
  ['Find the distance travelled in these 6 seconds', (q) => { const [top] = labelledPoints(q); return areaUnder([[0, 0], top]); }, 0],
  ['rises steadily from 4 m/s to 10 m/s in 5 seconds', (q) => { const [start, end] = labelledPoints(q); return areaUnder([start, end]); }, 0],
  ['Find the total distance it travels, in metres', (q) => { const [rise, hold] = labelledPoints(q); return areaUnder([[0, 0], rise, hold, [12, 0]]); }, 0],
  ['A train travels at a steady 20 m/s for 3 minutes', () => 20 * (3 * 60), 0],
  ['Find its average speed over the whole 12 seconds', (q) => { const [rise, hold] = labelledPoints(q); return areaUnder([[0, 0], rise, hold, [12, 0]]) / 12; }, 0],
  ['Use trapezia to estimate the total volume of water, in litres.', () => equalStrips(pondFlow, 0, 6, 3), 0],
  ['0, 6, 10, 12 and 12 m/s at 0, 5, 10, 15 and 20 seconds', () => trapeziaArea([0, 5, 10, 15, 20], [0, 6, 10, 12, 12]), 0],
  ['Find the energy used in 12 hours', () => areaUnder([[0, 2], [6, 2], [8, 6], [12, 6]]), 0],
  ['costs 26p for each kWh', () => (44 * 26) / 100, 2],
  ['speed is 2, 4, 6 and 6 m/s at 0, 1, 3 and 6 seconds', () => trapeziaArea([0, 1, 3, 6], [2, 4, 6, 6]), 0],
  ['only 2 strips of width 4', () => equalStrips(speedCurve, 0, 8, 2), 0],
  ['The total distance is 135 m. Find V', () => { const unknownSpeed = (distance, rise, hold) => distance / (rise / 2 + hold); return unknownSpeed(135, 2, 8); }, 0],
  ['How far from the start is she at 7 seconds', () => 12 + 5 * (7 - 3), 0],
  ['How much is in the account at t = 10', () => 250 + 30 * (10 - 4), 0],
  ['How many seconds does it take to stop', () => 100 / (20 / 2), 0],
  ['s = 2t^2 metres after t seconds, with the tangent at t = 3 drawn', (q) => { const [a, b] = labelledPoints(q); return gradient(a, b); }, 0],
  ['rises steadily from 3 m/s to 15 m/s in 4 seconds', (q) => { const [start, end] = labelledPoints(q); return areaUnder([start, end]); }, 0],
  ['Find the average rate of change of the height between t = 2 and t = 4', (q) => { const [a, b] = labelledPoints(q); return gradient(a, b); }, 0],
  ['from 0 to 60 km/h in half an hour', (q) => { const [top] = labelledPoints(q); return areaUnder([[0, 0], top]); }, 0],
  ['Find its average speed between t = 0 and t = 1, in m/s', () => averageRate(ballHeight, 0, 1), 0],
  ['Work out the total distance the train travels in the 80 seconds', () => areaUnder([[0, 0], [20, 15], [60, 15], [80, 0]]), 0],
  ['Use trapezia to estimate the total volume of water, in litres.', () => equalStrips(pondFlow, 0, 6, 6), 0],
  ['Work out the rate of change of the volume at t = 6', (q) => { const [a, b] = labelledPoints(q); return gradient(a, b); }, 0],
  ['Find the percentage error of the estimate', () => { const exact = 64 / 3; const estimate = equalStrips(distanceSquared, 0, 4, 4); return ((estimate - exact) / exact) * 100; }, 1],
];
// two stems share the opening words of the pond questions: tell them apart by their strip count
const KEY_NEEDLE_FIXES = new Map([
  ['Use trapezia to estimate the total volume of water, in litres.', ['3 strips of width 2', '6 strips of width 1']],
]);
let pondIndex = 0;
for (const [needle, expected, places] of KEYS) {
  const resolvedNeedle = KEY_NEEDLE_FIXES.has(needle) ? KEY_NEEDLE_FIXES.get(needle)[pondIndex++] : needle;
  test(`key recomputed: ${resolvedNeedle}`, () => {
    const question = findQuestion(resolvedNeedle);
    const [first] = acceptedAnswers(question);
    assert.ok(first, 'the question has a data-answers key');
    const exact = expected(question);
    const keyValue = numberOf(first);
    assert.equal(keyValue, roundHalfUp(exact, places), `${resolvedNeedle}: key ${first}, recomputed ${exact}`);
    assert.ok(acceptedAnswers(question).every((answer) => Math.abs(numberOf(answer.replace(/(?<=\d)[^\d./].*$/, '')) - keyValue) < 10 ** -Math.max(places, 2) * 1.01 || Math.abs(numberOf(answer.replace(/(?<=\d)[^\d./].*$/, '')) - keyValue) < 1e-9), 'every accepted spelling is the same number');
    assert.ok(!wrongValues(question).some((value) => Math.abs(numberOf(value) - keyValue) < 1e-9), 'no wrong-answer message is really the right answer');
  });
}

test('the "Find V" question: the total distance, the speeds and the time agree when the answer is put back', () => {
  const question = findQuestion('The total distance is 135 m. Find V');
  const speed = numberOf(acceptedAnswers(question)[0]);
  assert.equal(areaUnder([[0, 0], [2, speed], [10, speed]]), 135);
  assert.deepEqual(wrongValues(question), ['67.5', '13.5']); assert.equal(135 / 2, 67.5); assert.equal(135 / 10, 13.5);
});

test('the stretch question 6 + h is the average speed of s = t squared between 3 and 3 + h, for several h', () => {
  const question = findQuestion('Find its average speed between t = 3 and t = 3 + h');
  const answers = acceptedAnswers(question);
  assert.deepEqual(answers, ['6+h', 'h+6']);
  for (const gap of [1, 0.5, 0.1, 0.01, 2.5]) assert.ok(Math.abs(averageRate(distanceSquared, 3, 3 + gap) - (6 + gap)) < 1e-9, `h = ${gap}`);
  for (const typed of ['6+h', 'h+6', '6 + h']) assert.ok(matches(typed, answers, 'exact', plain(stemOf(question))), typed);
  for (const typed of ['6', '6h', '3+h', '6-h', 'h']) assert.ok(!matches(typed, answers, 'exact', plain(stemOf(question))), typed);
});

// ---------- named slips: each wrong-answer message says what the student did, and the number it is attached to is what that slip gives ----------
const asciiMessage = (message) => message.replace(/&minus;/g, '-').replace(/&times;/g, '*').replace(/&divide;/g, '/').replace(/&[a-z]+;/g, '');
const SLIPS = [
  { slip: 'multiplied the two numbers', pattern: /That is (-?\d+(?:\.\d+)?) \* (-?\d+(?:\.\d+)?)/, expected: (value, [, a, b]) => Math.abs(value - Number(a) * Number(b)) < 1e-6 },
  { slip: 'divided one number by the other', pattern: /That is (-?\d+(?:\.\d+)?) \/ (-?\d+(?:\.\d+)?)/, expected: (value, [, a, b]) => Math.abs(value - Number(a) / Number(b)) < 0.006 },
  { slip: 'gave the change in the quantity only', pattern: /That is (-?\d+(?:\.\d+)?) - (-?\d+(?:\.\d+)?)/, expected: (value, [, a, b]) => Math.abs(value - (Number(a) - Number(b))) < 1e-6 },
  { slip: 'added two numbers', pattern: /That adds (-?\d+) and (-?\d+)/, expected: (value, [, a, b]) => value === Number(a) + Number(b) },
  { slip: 'left out the minus sign', pattern: /should be negative/, expected: (value, match, key) => value === -key },
  { slip: 'left the half out of every trapezium', pattern: /That is (\d+), which is each trapezium without the half/, expected: (value, [, written], key) => value === Number(written) && value === 2 * key },
];
test('each named slip in a wrong-answer message matches the wrong value it is attached to', () => {
  const checked = new Map(SLIPS.map(({ slip }) => [slip, 0]));
  for (const question of questions) {
    const [firstKey] = acceptedAnswers(question);
    for (const { values, message } of wrongEntries(question)) {
      for (const { slip, pattern, expected } of SLIPS) {
        const match = pattern.exec(asciiMessage(message));
        if (!match) continue;
        checked.set(slip, checked.get(slip) + 1);
        assert.ok(values.some((value) => expected(numberOf(value), match, numberOf(firstKey))), `"${message}" says the student "${slip}", but the value is ${values.join(' or ')} (key ${firstKey})`);
      }
    }
  }
  for (const [slip, count] of checked) assert.ok(count >= 1, `no wrong-answer message names the slip "${slip}": the table entry is stale`);
});

test('the slips that need their own sum: the half left out of one trapezium, one width for every strip, and the strip count', () => {
  const heater = findQuestion('Find the energy used in 12 hours');
  assert.ok(wrongValues(heater).includes('52'));
  assert.equal(6 * 2 + (2 + 6) * 2 + 4 * 6, 52, 'the middle trapezium without its half');
  const unequal = findQuestion('speed is 2, 4, 6 and 6 m/s at 0, 1, 3 and 6 seconds');
  assert.ok(wrongValues(unequal).includes('14'));
  assert.equal(trapeziaArea([0, 1, 2, 3], [2, 4, 6, 6]), 14, 'a width of 1 for every strip');
  const twoStrips = findQuestion('only 2 strips of width 4');
  assert.ok(wrongValues(twoStrips).includes('80'));
  assert.equal(equalStrips(speedCurve, 0, 8, 4), 80, 'four strips of width 2');
  const runner = findQuestion('How far from the start is she at 7 seconds');
  assert.deepEqual(wrongValues(runner), ['20', '35']);
  assert.equal(5 * 4, 20); assert.equal(5 * 7, 35);
  const stopped = findQuestion('How many seconds does it take to stop');
  assert.ok(wrongValues(stopped).includes('5')); assert.equal(100 / 20, 5, 'the area treated as a rectangle');
  const bus = findQuestion('rises steadily from 4 m/s to 10 m/s in 5 seconds');
  assert.deepEqual(wrongValues(bus), ['70', '50']);
  assert.equal(10 * 5, 50);
  const tram = findQuestion('Find the total distance it travels, in metres');
  assert.deepEqual(wrongValues(tram), ['96']); assert.equal(12 * 8, 96);
  const train = findQuestion('Work out the total distance the train travels in the 80 seconds');
  assert.deepEqual(wrongValues(train), ['1200', '600']); assert.equal(80 * 15, 1200); assert.equal(40 * 15, 600);
  const braking = findQuestion('How many seconds does it take to stop');
  assert.equal(braking.markup.includes('treats the area as a rectangle'), true);
  const average = findQuestion('Find its average speed over the whole 12 seconds');
  assert.deepEqual(wrongValues(average), ['8', '72']);
});

// ---------- the claims about too big and too small ----------
test('the trapezia estimates are too small on curves that bend downwards and too big on curves that bend upwards', () => {
  const exactSpeed = exactArea(speedCurve, 0, 8);
  assert.ok(Math.abs(exactSpeed - 256 / 3) < 1e-6);
  for (const [strips, estimate] of [[2, 64], [4, 80], [8, 84]]) { assert.equal(equalStrips(speedCurve, 0, 8, strips), estimate); assert.ok(estimate < exactSpeed, `${strips} strips are below the exact area`); }
  assert.ok(Math.abs(exactSpeed - 85.33) < 0.005, 'closing in on 85.33');
  assert.equal(equalStrips(distanceSquared, 0, 4, 4), 22);
  assert.ok(22 > exactArea(distanceSquared, 0, 4), 'bends upwards: too big');
  assert.ok(Math.abs(exactArea(distanceSquared, 0, 4) - 64 / 3) < 1e-6);
  assert.equal(equalStrips(pondFlow, 0, 6, 3), 140); assert.equal(equalStrips(pondFlow, 0, 6, 6), 143);
  assert.ok(140 < exactArea(pondFlow, 0, 6) && 143 < exactArea(pondFlow, 0, 6) && Math.abs(exactArea(pondFlow, 0, 6) - 144) < 1e-6, 'bends downwards: too small');
  const strengthOfMoreStrips = [2, 4, 8, 16].map((strips) => Math.abs(exactSpeed - equalStrips(speedCurve, 0, 8, strips)));
  assert.deepEqual([...strengthOfMoreStrips].sort((a, b) => b - a), strengthOfMoreStrips, 'more strips, a smaller error');
});

// ---------- the redrawn chord and tangents (batch 11b): each labelled point is on its curve or its tangent ----------
test('the chord on the tank curve, and the tangents to the savings and rolling-ball curves, pass through their labelled points', () => {
  const chord = labelledPoints(findQuestion('between t = 1 and t = 5, in litres per minute'));
  assert.deepEqual(chord, [[1, 63], [5, 39]]);
  for (const [t, volume] of chord) assert.equal(tankVolume(t), volume);
  const ballDistance = (t) => 2 * t * t;
  for (const [needle, fn, at] of [['The tangent at t = 5 is drawn. Find the rate of change of the savings', savings, 5], ['s = 2t^2 metres after t seconds', ballDistance, 3]]) {
    const points = labelledPoints(findQuestion(needle));
    const rate = rateAtPoint(fn, at);
    assert.equal(points.length, 2, needle);
    for (const [t, value] of points) assert.ok(Math.abs(fn(at) + rate * (t - at) - value) < 1e-6, `${needle}: (${t}, ${value}) is on the tangent`);
  }
  const ball = findQuestion('s = 2t^2 metres after t seconds');
  assert.ok(wrongValues(ball).includes('18')); assert.equal(ballDistance(3), 18, 'the distance at t = 3, not the speed');
  const nearFive = findQuestion('What number are the average speeds getting close to');
  for (const [gap, written] of [[1, 11], [0.5, 10.5], [0.01, 10.01], [0.001, 10.001]]) assert.equal(roundHalfUp(averageRate(distanceSquared, 5, 5 + gap), 3), written, `h = ${gap}`);
  assert.deepEqual(wrongValues(nearFive), ['10.001']);
});

// ---------- the mistake-spotting questions and the multiple choice ----------
test('the spot-the-mistake questions: the corrections are right', () => {
  assert.equal(averageRate(distanceSquared, 2, 4), 6, 'Mia: (16 - 4) / (4 - 2)');
  assert.equal(16 / 4, 4, "Mia's wrong working");
  assert.equal(areaUnder([[0, 0], [7, 12]]), 42, 'Ben: half of 7 x 12');
  assert.equal(7 * 12, 84, "Ben's wrong working");
});
test('the cooling-tea question: the biggest fall in a 5-minute period is the first', () => {
  const temperatures = [80, 60, 48, 40];
  const rates = [0, 1, 2].map((index) => (temperatures[index + 1] - temperatures[index]) / 5);
  assert.deepEqual(rates.map((rate) => roundHalfUp(rate, 1)), [-4, -2.4, -1.6]);
  assert.equal(rates.indexOf(Math.min(...rates)), 0);
});
test('two tanks: the filling rates are 6 and 4 litres per minute, and A is faster', () => {
  assert.equal(gradient([0, 0], [5, 30]), 6); assert.equal(gradient([0, 10], [5, 30]), 4);
});
test('two tangents: the tangent at B (t = 4) is steeper than at A (t = 2), by the limit of chords', () => {
  assert.ok(rateAtPoint(distanceSquared, 4) > rateAtPoint(distanceSquared, 2));
  assert.ok(Math.abs(rateAtPoint(distanceSquared, 2) - 4) < 1e-6 && Math.abs(rateAtPoint(distanceSquared, 4) - 8) < 1e-6);
});
test('average speed of 8 m/s over 4 seconds is 32 m, and the chords either side of t = 3 on s = t squared are 4 and 8 (the worked example check)', () => {
  assert.equal(8 * 4, 32);
  assert.equal(averageRate(distanceSquared, 1, 3), 4); assert.equal(averageRate(distanceSquared, 3, 5), 8);
});

// ---------- the worked, faded and flip examples, and the table in the text ----------
test('the worked, faded and flip examples recompute', () => {
  // section 1: tank 20 -> 60 in 4 minutes is 10 litres per minute and reaches 100 at 8; taxi fare (2, 9) to (10, 21)
  assert.equal(gradient([0, 20], [4, 60]), 10); assert.equal(20 + 8 * 10, 100);
  assert.equal(gradient([2, 9], [10, 21]), 1.5);
  // section 2: chords on s = t squared
  assert.equal(averageRate(distanceSquared, 1, 3), 4); assert.equal(averageRate(distanceSquared, 2, 5), 7);
  assert.deepEqual([distanceSquared(5) - distanceSquared(2), 5 - 2], [21, 3]);
  // section 3: tangents, by the limit of chords, pass through the two labelled points
  for (const [at, first, second, rate] of [[3, [2, 3], [4, 15], 6], [4, [3, 8], [5, 24], 8]]) {
    assert.ok(Math.abs(rateAtPoint(distanceSquared, at) - rate) < 1e-6);
    assert.equal(gradient(first, second), rate);
    assert.equal(first[1], distanceSquared(at) + rate * (first[0] - at)); assert.equal(second[1], distanceSquared(at) + rate * (second[0] - at));
  }
  // the table of average speeds from t = 3 to t = 3 + h
  const tableRows = [[1, 7], [0.5, 6.5], [0.1, 6.1], [0.01, 6.01]];
  for (const [gap, written] of tableRows) assert.equal(roundHalfUp(averageRate(distanceSquared, 3, 3 + gap), 2), written, `h = ${gap}`);
  assert.ok(html.includes('<td style="border:2px solid #0f2440;padding:4px 10px;text-align:center">6.01</td>'));
  // section 4: worked and faded speed-time graphs
  assert.equal(gradient([0, 0], [6, 12]), 2);
  assert.deepEqual([6 * 12 / 2, 10 * 12, 4 * 12 / 2], [36, 120, 24]); assert.equal(areaUnder([[0, 0], [6, 12], [16, 12], [20, 0]]), 180);
  assert.equal(((20 + 10) / 2) * 12, 180, 'the whole shape is a trapezium');
  assert.equal(gradient([0, 0], [5, 10]), 2); assert.deepEqual([5 * 10 / 2, 8 * 10, 2 * 10 / 2], [25, 80, 10]); assert.equal(areaUnder([[0, 0], [5, 10], [13, 10], [15, 0]]), 115);
  // section 5: the worked strips on v = 8t - t squared, and the faded strips on v = t squared
  assert.deepEqual([0, 2, 4, 6, 8].map(speedCurve), [0, 12, 16, 12, 0]);
  assert.deepEqual([0, 2, 4, 6].map((t) => ((speedCurve(t) + speedCurve(t + 2)) / 2) * 2), [12, 28, 28, 12]); assert.equal(equalStrips(speedCurve, 0, 8, 4), 80);
  assert.deepEqual([0, 1, 2, 3, 4].map(distanceSquared), [0, 1, 4, 9, 16]);
  assert.deepEqual([0, 1, 2, 3].map((t) => (distanceSquared(t) + distanceSquared(t + 1)) / 2), [0.5, 2.5, 6.5, 12.5]); assert.equal(equalStrips(distanceSquared, 0, 4, 4), 22);
  // the flip examples: V from the area
  assert.equal(areaUnder([[0, 0], [5, 12], [15, 12]]), 150); assert.equal(150 / (5 / 2 + 10), 12);
  assert.equal(areaUnder([[0, 0], [6, 10], [10, 10]]), 70); assert.equal(70 / (6 / 2 + 4), 10);
  assert.equal(areaUnder([[0, 0], [4, 10], [10, 10]]), 80, 'the forwards flip figure is the same shape as the backwards one');
});

test('every typed gap in a faded example holds the number recomputed from the example\'s own figures', () => {
  const firstAnswers = [...html.matchAll(/<span class="blank" data-answers="([^"]*)">/g)].map((match) => match[1].split(';')[0]);
  const expected = [
    // faded 1: taxi fare (2, 9) and (10, 21)
    21 - 9, 10 - 2, gradient([2, 9], [10, 21]),
    // faded 2: s = t squared from t = 2 to t = 5
    distanceSquared(5) - distanceSquared(2), 5 - 2, averageRate(distanceSquared, 2, 5),
    // faded 3: tangent at t = 4 through (3, 8) and (5, 24)
    24 - 8, 5 - 3, gradient([3, 8], [5, 24]),
    // faded 4: speed-time graph (0, 0), (5, 10), (13, 10), (15, 0)
    gradient([0, 0], [5, 10]), areaUnder([[0, 0], [5, 10]]), areaUnder([[5, 10], [13, 10]]), areaUnder([[0, 0], [5, 10], [13, 10], [15, 0]]),
    // faded 5: v = t squared, strips of width 1: the third and fourth strips and the total
    (distanceSquared(2) + distanceSquared(3)) / 2, (distanceSquared(3) + distanceSquared(4)) / 2, equalStrips(distanceSquared, 0, 4, 4),
    // faded flip: 3V + 4V = 70
    6 / 2, 6 / 2 + 4, 70 / (6 / 2 + 4),
  ];
  assert.equal(firstAnswers.length, expected.length, `${firstAnswers.length} gaps`);
  firstAnswers.forEach((answer, index) => assert.ok(Math.abs(numberOf(answer) - expected[index]) < 1e-9, `gap ${index + 1}: page says ${answer}, recomputed ${expected[index]}`));
});

// ---------- the lesson hooks ----------
test('the lesson hooks quote results that recompute', () => {
  const lessons = LESSONS['rates-of-change'];
  assert.equal(lessons.length, 6);
  const hooks = lessons.map((lesson) => lesson.hook);
  // lesson 1: A is 30 + 6t and B is 50 + 4t; they are equal at t = 10 with 90 litres, and at 15 minutes A has 120 and B has 110
  const tankA = (t) => 30 + 6 * t; const tankB = (t) => 50 + 4 * t;
  assert.equal(tankA(10), tankB(10)); assert.equal(tankA(10), 90); assert.equal(tankA(15), 120); assert.equal(tankB(15), 110);
  assert.match(hooks[0], /t = 10, with 90 litres/); assert.match(hooks[0], /120 litres against 110/);
  // lesson 6: 0 to 18 m/s in 6 seconds, then level for 4: acceleration 3, distances 54 and 72, 126 altogether
  assert.equal(18 / 6, 3); assert.equal((6 * 18) / 2, 54); assert.equal(4 * 18, 72); assert.equal(54 + 72, 126);
  assert.match(hooks[5], /126 m altogether/);
  // lesson 2: d = 3 t squared
  const cyclist = (t) => 3 * t * t;
  assert.equal(averageRate(cyclist, 2, 5), 21); assert.equal(averageRate(cyclist, 5, 8), 39);
  assert.equal(roundHalfUp(averageRate(cyclist, 5, 5.1), 1), 30.3); assert.equal(roundHalfUp(averageRate(cyclist, 5, 5.01), 2), 30.03);
  assert.ok(Math.abs(rateAtPoint(cyclist, 5) - 30) < 1e-6);
  for (const written of ['21 m/s', '39 m/s', '30.3 m/s', '30.03 m/s', '30 m/s']) assert.ok(hooks[1].includes(written), written);
  // lesson 3: h = 10 t - t squared
  const drone = (t) => 10 * t - t * t;
  assert.deepEqual([drone(1), drone(3)], [9, 21]); assert.equal(averageRate(drone, 1, 3), 6); assert.ok(Math.abs(rateAtPoint(drone, 2) - 6) < 1e-6);
  assert.equal(drone(5), 25); assert.ok([4, 6].every((t) => drone(t) < 25), 'the highest whole-second height is at 5'); assert.ok(Math.abs(rateAtPoint(drone, 5)) < 1e-6);
  assert.equal(averageRate(drone, 6, 8), -4);
  for (const written of ['6 m/s', '25 metres', '-4 m/s', '9 and then 21']) assert.ok(hooks[2].includes(written), written);
  // the quadratic check in the notes: the chord from one second before to one second after has the gradient of the tangent in the middle
  for (const t of [2, 3.5, 5]) assert.ok(Math.abs(averageRate(drone, t - 1, t + 1) - rateAtPoint(drone, t)) < 1e-6);
  // lesson 4: slowing from 24 m/s to rest in 8 s, and from 48 m/s at the same rate
  assert.equal(-24 / 8, -3); assert.equal(areaUnder([[0, 24], [8, 0]]), 96);
  assert.equal(48 / 3, 16); assert.equal(areaUnder([[0, 48], [16, 0]]), 384); assert.equal(384 / 96, 4);
  for (const written of ['-3 m/s squared', '96 m', '16 seconds', '384 m']) assert.ok(hooks[3].includes(written), written);
  // lesson 5: f = 25 - t squared with 5 strips, and T from 10T + 200 = 260
  const hose = (t) => 25 - t * t;
  assert.deepEqual([0, 1, 2, 3, 4, 5].map(hose), [25, 24, 21, 16, 9, 0]); assert.equal(equalStrips(hose, 0, 5, 5), 82.5);
  assert.equal(roundHalfUp(exactArea(hose, 0, 5), 1), 83.3); assert.ok(82.5 < exactArea(hose, 0, 5));
  assert.equal(260, areaUnder([[0, 0], [6, 20], [16, 20]])); assert.equal(0.5 * 6 * 20 + 10 * 20, 260);
  for (const written of ['82.5 litres', '83.3 litres', '10T + 200 = 260', 'T = 6']) assert.ok(hooks[4].includes(written), written);
});

// ---------- the shape of the page and its registrations ----------
test('the topic is registered: every real prerequisite is listed, it is live, Higher, with spec references and words that exist', () => {
  const topic = TOPICS.find((entry) => entry.id === 'rates-of-change');
  assert.ok(topic, 'listed in topics.mjs');
  assert.equal(topic.status, 'live'); assert.equal(topic.tier, 'H');
  // what the page uses: algebra-basics (substituting into a formula), coordinates-graphs (gradient), functions-graphs (curves),
  // compound-measures (speed, average speed, units per) and area-perimeter (triangles, rectangles, trapezia).
  for (const prerequisite of ['algebra-basics', 'coordinates-graphs', 'functions-graphs', 'compound-measures', 'area-perimeter']) assert.ok(topic.needs.includes(prerequisite), `needs ${prerequisite}`);
  for (const code of ['A14', 'A15', 'R14', 'R15']) assert.ok(SPEC_REFS['rates-of-change'].includes(code), code);
  const glossaryIds = new Set(GLOSSARY.map((entry) => entry.id));
  for (const word of topic.words) assert.ok(glossaryIds.has(word), `glossary term ${word}`);
  for (const prerequisite of topic.needs) assert.ok(EXTENSIONS[prerequisite].next['rates-of-change'], `${prerequisite} says why it leads to rates-of-change`);
});

test('the page has the structure every topic needs', () => {
  assert.ok(questions.length >= 45, `${questions.length} questions`);
  assert.ok((html.match(/<section class="ckw"/g) ?? []).length >= 8, 'a Check-your-knowledge set after every chunk');
  assert.ok(html.includes('<section class="flip-section">'), 'a Flip it section');
  assert.ok(html.includes('<h2>Spot the mistake</h2>') && html.includes('<h2>Exam style</h2>'));
  assert.ok((html.match(/class="worked faded"/g) ?? []).length >= 6, 'a faded example after every worked example');
  for (const question of questions) {
    assert.match(question.markup, /<ol class="ladder">(<li>[\s\S]*?<\/li>){2,}<\/ol>/, 'a "Help, I am stuck" ladder of at least two hints');
    assert.match(question.markup, /<div class="solution">/, 'a worked solution');
  }
  const numericQuestions = questions.filter((question) => /data-answers="/.test(question.attributes) && !/data-type="mc"/.test(question.attributes));
  assert.ok(numericQuestions.filter((question) => wrongValues(question).length > 0).length >= numericQuestions.length - 8, 'wrong-answer messages on the numeric questions');
  const multipleChoice = questions.filter((question) => /data-type="mc"/.test(question.attributes));
  assert.ok(multipleChoice.length >= 10);
  for (const question of multipleChoice) {
    const options = [...question.markup.matchAll(/<li( data-correct| data-why="[^"]*")?>/g)];
    assert.equal(options.filter((option) => option[1] === ' data-correct').length, 1, 'exactly one correct option');
    assert.ok(options.filter((option) => option[1]?.startsWith(' data-why')).length >= 2, 'a reason for each wrong option');
  }
  assert.ok(html.includes('{know-more}') && html.includes('{unlocks}') && html.includes('{prereqs}'));
});

// ---------- the figures agree with the words ----------
const allFigures = [...html.matchAll(/<svg[^>]*aria-labelledby="([^"]+)"[^>]*><title id="([^"]+)">([^<]*)<\/title><desc id="([^"]+)">([^<]*)<\/desc>/g)];
test('every figure has a title and a description, a unique id, and its aria-labelledby names both', () => {
  assert.ok(allFigures.length >= 50, `${allFigures.length} figures`);
  const ids = allFigures.map((match) => match[2]);
  assert.equal(new Set(ids).size, ids.length, 'figure ids are unique');
  for (const match of allFigures) assert.equal(match[1], `${match[2]} ${match[4]}`, 'aria-labelledby names the title and the description');
});

test('every "labelled" or "marked" item, question mark and coordinate pair that a figure description mentions is drawn in the figure', () => {
  const figures = figuresIn(html);
  assert.ok(figures.length >= 50, `${figures.length} figures found`);
  for (const figure of figures) {
    const where = `${figure.id}: ${figure.desc}`;
    if (/question mark/.test(figure.desc)) assert.ok(figure.labels.some((label) => /\?/.test(label)), `no ? label (${where})`);
    for (const [, labelled] of figure.desc.matchAll(/(?:labelled|marked) "([^"]+)"/g)) assert.ok(figure.labels.includes(labelled), `no "${labelled}" label (${where})`);
    for (const [pair] of figure.desc.matchAll(/\(-?\d+(?:\.\d+)?, -?\d+(?:\.\d+)?\)/g)) assert.ok(figure.labels.some((label) => label.includes(pair)), `no ${pair} label (${where})`);
    for (const label of figure.labels) assert.notEqual(label, '', `an empty text label (${where})`);
  }
});

// Quantities in a stem that are not facts about the figure, with the reason. Keyed by figure id. Empty: every number is drawn.
const STEM_NUMBERS_NOT_DRAWN = new Map([]);
const numbersIn = (text) => [...text.matchAll(/-?\d+(?:\.\d+)?/g)].map((match) => match[0]);
const quantitiesInStem = (stem) => {
  const text = plain(stem);
  return [
    ...[...text.matchAll(/\((-?\d+(?:\.\d+)?), (-?\d+(?:\.\d+)?)\)/g)].flatMap((match) => [match[1], match[2]]),
    ...[...text.matchAll(/\bt = (\d+(?:\.\d+)?)(?! \+)/g)].map((match) => match[1]),
    ...[...text.matchAll(/(\d+(?:\.\d+)?) (?:seconds|minutes|hours|km\/h|m\/s|litres|kWh|m)\b/g)].map((match) => match[1]),
  ];
};
test('every time, point and speed given in a stem is drawn in its figure (a label or a tick)', () => {
  const problems = [];
  for (const question of questions) {
    if (/data-type="show"/.test(question.attributes)) continue; // the stem states the answer to show; the figure must not
    const figures = figuresIn(question.markup);
    if (figures.length === 0) continue;
    const drawn = new Set(figures.flatMap((figure) => figure.labels.flatMap(numbersIn)));
    for (const quantity of quantitiesInStem(stemOf(question))) {
      if (!drawn.has(quantity) && !(STEM_NUMBERS_NOT_DRAWN.get(figures[0].id) ?? []).includes(quantity)) problems.push(`${figures[0].id}: "${quantity}" is in the stem but not in the figure (${plain(stemOf(question)).slice(0, 70)})`);
    }
  }
  assert.deepEqual(problems, []);
});

test('every question that refers to a graph, curve, tangent, chord or strips has a figure, apart from the multiple choice that are about ideas', () => {
  const missing = questions.filter((question) => figuresIn(question.markup).length === 0 && !/data-type="mc"/.test(question.attributes)
    && /\bthe graph\b|curve|tangent|chord|strips?\b/i.test(plain(stemOf(question))) && !/^Stretch\. A car is s = t\^2 metres from a junction/.test(plain(stemOf(question))));
  assert.deepEqual(missing.map((question) => plain(stemOf(question)).slice(0, 70)), []);
  for (const question of questions.filter((candidate) => /^The graph shows/.test(plain(stemOf(candidate))))) assert.ok(figuresIn(question.markup).length > 0, plain(stemOf(question)).slice(0, 60));
});

// ---------- the arithmetic in the solutions ----------
const toCharacters = (markup) => markup
  .replace(/<[^>]+>/g, ' ')
  .replace(/&sup2;/g, '²').replace(/&minus;/g, '−').replace(/&times;/g, '×').replace(/&divide;/g, '÷')
  .replace(/&hellip;/g, '…').replace(/&deg;/g, '°').replace(/&pound;/g, '£').replace(/&rsquo;/g, "'")
  .replace(/\s+/g, ' ');
const toExpression = (piece) => piece
  .replace(/\{frac:([^{}/]+)\/([^{}/]+)\}/g, '(($1)/($2))')
  .replace(/(\d+(?:\.\d+)?)²/g, '($1**2)').replace(/\)²/g, ')**2')
  .replace(/×/g, '*').replace(/÷/g, '/').replace(/−/g, '-');
const UNIT_WORDS = 'cm|m|km|units|litres|pounds|pence|kWh|seconds|minutes|hours|or|and';
const evaluablePrefix = (piece) => {
  const prepared = toExpression(piece);
  const match = new RegExp(`^\\s*([\\d(-][\\d.\\s+\\-*/()]*?)\\s*\\u2026?(?=\\s*(?:$|\\.(?:\\s|$)|\\s(?:${UNIT_WORDS})\\b|\\s\\((?=[a-zA-Z])))`).exec(prepared);
  if (!match) return null;
  const expression = match[1].trim();
  if (!/[\d)]$/.test(expression)) return null;
  const decimals = /^-?\d+\.(\d+)$/.exec(expression)?.[1].length ?? (/^-?\d+$/.test(expression) ? 0 : null);
  try {
    const value = Function(`"use strict"; return (${expression});`)();
    if (!Number.isFinite(value)) return null;
    const tolerance = decimals === null ? Math.max(Math.abs(value) * 5e-4, 1e-9) : (decimals === 0 ? 0.5 : 10 ** -decimals);
    return { expression, value, tolerance };
  } catch { return null; }
};
const rawSolution = (question) => /<div class="solution">([\s\S]*?)<\/div>/.exec(question.markup)?.[1] ?? '';
const solutionChains = (markup) => {
  const text = toCharacters(markup);
  const problems = []; let checked = 0;
  for (const sentence of text.split(/\.\s+|[,;]\s+(?:so|and|which|then|but)\s|\s+(?:and|in|at|for|from)\s|;\s+|\)\s+(?=[a-z])/)) {
    const pieces = sentence.split(' = ');
    if (pieces.length < 3) continue;
    const evaluated = pieces.map((piece) => evaluablePrefix(piece)).filter(Boolean);
    if (/^\s*[\d.]+ (?:minutes|hours|seconds|km|m|cm|litres)(?![a-z])/.test(pieces[0])) continue; // a unit conversion such as 3 minutes = 3 x 60 = 180 seconds
    if (evaluated.length < 2) continue;
    checked += 1;
    const [first, ...rest] = evaluated;
    for (const other of rest) {
      if (Math.abs(first.value - other.value) > Math.max(first.tolerance, other.tolerance)) problems.push(`${sentence.slice(0, 120)}  ->  ${first.expression} is ${first.value}, but ${other.expression} is ${other.value}`);
    }
  }
  return { checked, problems };
};
test('the chain checker catches a wrong line of arithmetic and passes a right one', () => {
  assert.equal(solutionChains('<p>{frac:1/2} &times; (4 + 10) &times; 5 = {frac:1/2} &times; 14 &times; 5 = 35 m.</p>').problems.length, 0);
  assert.equal(solutionChains('<p>{frac:1/2} &times; (4 + 10) &times; 5 = {frac:1/2} &times; 14 &times; 5 = 36 m.</p>').problems.length, 1);
  assert.equal(solutionChains('<p>(24 &minus; 3) &divide; (4 &minus; 1) = 21 &divide; 3 = 7 m/s.</p>').checked, 1);
  assert.equal(solutionChains('<p>(24 &minus; 3) &divide; (4 &minus; 1) = 21 &divide; 3 = 8 m/s.</p>').problems.length, 1);
});
test('in every solution, the sides of each "a = b = c" chain of arithmetic agree', () => {
  let chainsChecked = 0; const problems = [];
  for (const question of questions) { const result = solutionChains(rawSolution(question)); chainsChecked += result.checked; problems.push(...result.problems); }
  assert.ok(chainsChecked >= 8, `only ${chainsChecked} chains were evaluated`);
  assert.deepEqual(problems, []);
});
test('in every worked and faded example and check line (gaps filled in), the sides of each chain of arithmetic agree', () => {
  const blocks = [...html.matchAll(/<div class="worked[^"]*"[\s\S]*?(?=<div class="worked|<\/section>)/g)]
    .map((match) => match[0].replace(/<span class="blank" data-answers="([^";]*)[^"]*">___<\/span>/g, '$1'));
  const result = solutionChains(blocks.join(' '));
  assert.ok(blocks.length >= 12, `${blocks.length} worked and faded examples`);
  assert.ok(result.checked >= 3, `only ${result.checked} chains in the examples were evaluated`);
  assert.deepEqual(result.problems, []);
});
// ---------- the colours in the figures ----------
// WCAG 2.x relative luminance and contrast ratio. Pairings used by the graph figures (computed, not eyeballed), recorded here and in docs/book-authoring.md:
//   navy line #0f2440 on white and on the shaded area #cfe0f6;  magenta tangent or chord #ad1f5c on white and on #cfe0f6 (lines need 3:1);
//   ink label text #1b2430 on white and on #cfe0f6 (text needs 4.5:1);  the table header text #0f2440 on #fbe3ee (already on other pages).
const luminance = (hex) => {
  const channel = (index) => { const value = parseInt(hex.slice(1 + 2 * index, 3 + 2 * index), 16) / 255; return value <= 0.03928 ? value / 12.92 : ((value + 0.055) / 1.055) ** 2.4; };
  return 0.2126 * channel(0) + 0.7152 * channel(1) + 0.0722 * channel(2);
};
const contrast = (a, b) => { const [light, dark] = [luminance(a), luminance(b)].sort((x, y) => y - x); return (light + 0.05) / (dark + 0.05); };
test('the figure colours clear WCAG AA, and only checked colours are used', () => {
  const shade = '#cfe0f6'; const white = '#ffffff';
  for (const background of [shade, white]) {
    assert.ok(contrast('#0f2440', background) >= 3, `navy line on ${background}: ${contrast('#0f2440', background).toFixed(2)}`);
    assert.ok(contrast('#ad1f5c', background) >= 3, `magenta line on ${background}: ${contrast('#ad1f5c', background).toFixed(2)}`);
    assert.ok(contrast('#1b2430', background) >= 4.5, `ink text on ${background}: ${contrast('#1b2430', background).toFixed(2)}`);
  }
  assert.ok(contrast('#0f2440', '#fbe3ee') >= 4.5, 'table header text');
  const coloursUsed = new Set([...html.matchAll(/(?:fill|stroke)="(#[0-9a-fA-F]{6})"/g)].map((match) => match[1].toLowerCase()));
  assert.deepEqual([...coloursUsed].filter((colour) => !['#0f2440', '#ad1f5c', '#cfe0f6', '#ffffff'].includes(colour)), [], 'only colours that have been checked');
});

// ---------- review fixes: typed units, percentages, the change-only slip, wording and the draining tank ----------
const modeOf = (question) => /data-mode="(\w+)"/.exec(question.attributes)?.[1] ?? 'value';
const valueQuestions = questions.filter((question) => /data-answers="/.test(question.attributes) && !/data-type="(?:mc|show)"/.test(question.attributes));
const typedIsAccepted = (question, typed) => matches(typed, acceptedAnswers(question), modeOf(question), plain(stemOf(question)));

test('the page tells students to type only the number, before the first question, because the answer matcher does not take every spelling of a unit', () => {
  const boxStart = html.indexOf('Type only the number');
  assert.ok(boxStart > 0, 'the box says "Type only the number"');
  assert.ok(boxStart < html.indexOf('<div class="q"'), 'the box comes before the first question');
  assert.doesNotMatch(html, /Always write the units with a rate/, 'the old advice to type units is gone');
});
test('every value question whose stem names a unit is covered: the page says to type only the number, or data-answers accepts the unit form', () => {
  const unitInStem = /\bin (?:litres|metres|pounds|kWh|km|m\/s|km\/h|percentage points|&deg;C|seconds|minutes|hours|[a-z]+ per [a-z]+)|\d (?:m\/s|km\/h|kWh|litres|km)\b/;
  const boxSaysNumberOnly = html.includes('Type only the number');
  const uncovered = valueQuestions.filter((question) => unitInStem.test(stemOf(question)) && !boxSaysNumberOnly && !acceptedAnswers(question).some((answer) => /[a-z]/i.test(answer)));
  assert.deepEqual(uncovered.map((question) => plain(stemOf(question)).slice(0, 60)), []);
  assert.ok(valueQuestions.filter((question) => unitInStem.test(stemOf(question))).length >= 15, 'the rule has questions to apply to');
});

test('the battery question accepts the unit written out in full', () => {
  const battery = findQuestion('At 1 pm a phone battery is at 90%');
  for (const typed of ['-15', '-15 percentage points per hour']) assert.ok(typedIsAccepted(battery, typed), typed);
  assert.ok(!typedIsAccepted(battery, '15 percentage points per hour'));
});

const PERCENT_NOT_EXPECTED = new Map([['At 1 pm a phone battery is at 90%', 'the answer is a rate in percentage points per hour, so a typed % would be the wrong unit']]);
test('where a stem asks for a percentage, typing the number with % is accepted (the battery question is the only exception, with its reason)', () => {
  const asking = valueQuestions.filter((question) => /percentage/.test(plain(stemOf(question))));
  assert.ok(asking.length >= 2, 'the page has percentage questions');
  for (const question of asking) {
    const stemText = plain(stemOf(question));
    const exception = [...PERCENT_NOT_EXPECTED.keys()].find((needle) => stemText.includes(needle));
    const [key] = acceptedAnswers(question);
    if (exception) { assert.ok(PERCENT_NOT_EXPECTED.get(exception).length >= 20); continue; }
    assert.ok(typedIsAccepted(question, `${key}%`), `${stemText.slice(0, 60)}: ${key}% is accepted`);
  }
  const stretch = findQuestion('Find the percentage error of the estimate');
  assert.deepEqual(acceptedAnswers(stretch), ['3.1', '3.1%']);
});

test('every question that asks for an average rate between two times has a "change only" wrong-answer message that names the slip', () => {
  // a change of 1 unit of time makes the change-only answer equal the rate, so that slip cannot be told apart there
  const NO_DISTINCT_CHANGE_ONLY_SLIP = new Map([['average speed between t = 0 and t = 1', 'the interval is 1 second long, so the change in height and the rate are the same number']]);
  const asking = valueQuestions.filter((question) => /Find (?:the |its )?average (?:rate of change|speed between)/.test(plain(stemOf(question))) && !/t = 3 \+ h/.test(plain(stemOf(question))) && ![...NO_DISTINCT_CHANGE_ONLY_SLIP.keys()].some((needle) => plain(stemOf(question)).includes(needle)));
  assert.ok(asking.length >= 8, `${asking.length} questions`);
  const missing = asking.filter((question) => !wrongEntries(question).some(({ message }) => /the change in [a-z ]+ only/.test(message)));
  assert.deepEqual(missing.map((question) => plain(stemOf(question)).slice(0, 70)), []);
  const tea = findQuestion('A cup of tea cools');
  assert.ok(wrongValues(tea).includes('-32'));
  assert.equal(48 - 80, -32);
});

test('the "end value" slip says what was divided: the end distance (or savings) by the end time', () => {
  assert.ok(!/the end value/.test(html), 'no message calls an end quantity divided by the end time "the end value"');
  const speed = findQuestion('Find the average speed between t = 3 and t = 5');
  const endSlip = wrongEntries(speed).find(({ message }) => /end/.test(message));
  assert.deepEqual(endSlip.values, ['5']);
  assert.match(endSlip.message, /That is 25 &divide; 5, the end distance divided by the end time/);
  assert.equal(25 / 5, 5);
});

test('a tank whose volume curve falls faster and faster is emptied by a pump that speeds up, not by a plug (a plug slows as the tank empties)', () => {
  assert.doesNotMatch(html, /plug/i);
  const tankQuestions = questions.filter((question) => /\bV litres of water in a tank\b/.test(plain(stemOf(question))));
  assert.equal(tankQuestions.length, 3);
  for (const stem of tankQuestions.map((question) => plain(stemOf(question)))) { assert.match(stem, /pump that speeds up/); assert.match(stem, /empty/); }
});
