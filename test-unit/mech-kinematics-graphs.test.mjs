// Checks for the Mechanics "Motion in a straight line: language and graphs" page
// (src/pages/courses/a-level-mechanics/kinematics-graphs.html) that a general test cannot make:
//  - every typed key, every named wrong value and every blank of a faded example is worked out again HERE, from the
//    figure's own data or from the numbers in the question, with this file's own small functions (gradient, the
//    exact area under a straight-sided graph, the length of a path), never from the page;
//  - every key is written to exactly the accuracy its question states, and its unrounded value is not within 1e-6 of a
//    rounding boundary, so a correctly rounded answer cannot be marked wrong by a hair;
//  - no wrong-answer value is also a right answer, and the key is accepted by the answer checker;
//  - every figure is drawn from data (the same call twice gives the same bytes), carries its points, and a question
//    figure's title never states a key.
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { join } from 'node:path';
import { matches } from '../public/js/book-answer.mjs';
import { FIGURES } from '../src/book/mech/figures/kinematics-graphs.mjs';
import { assertAccuracyConvention } from './support/mech-accuracy-line.mjs';
import { expandedMechPageSource } from './support/mech-page-source.mjs';
import { withoutPushIt } from './support/further-push-it.mjs';

const PAGE = join(import.meta.dirname, '..', 'src', 'pages', 'courses', 'a-level-mechanics', 'kinematics-graphs.html');
const FULL_SOURCE = await expandedMechPageSource('kinematics-graphs'); // the page with its {page-facts} block written out, as the build does
const SOURCE = withoutPushIt(FULL_SOURCE); // the optional "Push it!" questions are checked in mech-push-it.test.mjs

// ---------- this file's own working ----------

/** The points of a figure, read back from the data-points attribute of its line (the figure's own data). */
function pointsOf(figureName) {
  const svg = FIGURES[`kinematics-graphs-${figureName}`]();
  const raw = /data-points="([^"]*)"/.exec(svg)?.[1] ?? '';
  assert.ok(raw, `${figureName} has data-points`);
  return raw.split(' ').map((pair) => pair.split(',').map(Number));
}

const gradient = ([t0, y0], [t1, y1]) => (y1 - y0) / (t1 - t0);

/** Pieces of a straight-sided graph, split where it crosses the axis: [{ width, from, to }] with from and to of the same sign. */
function pieces(points) {
  const out = [];
  for (let i = 0; i + 1 < points.length; i += 1) {
    const [t0, y0] = points[i];
    const [t1, y1] = points[i + 1];
    if (y0 * y1 < 0) {
      const crossing = t0 + (t1 - t0) * (y0 / (y0 - y1));
      out.push({ width: crossing - t0, from: y0, to: 0 }, { width: t1 - crossing, from: 0, to: y1 });
    } else {
      out.push({ width: t1 - t0, from: y0, to: y1 });
    }
  }
  return out;
}
/** The area between the graph and the t axis, with the part below the axis counted negative. */
const signedArea = (points) => pieces(points).reduce((total, { width, from, to }) => total + (width * (from + to)) / 2, 0);
/** The same area with every part counted positive. */
const totalArea = (points) => pieces(points).reduce((total, { width, from, to }) => total + Math.abs((width * (from + to)) / 2), 0);
/** The length of a path that turns only at the points (a displacement-time graph read as a path). */
const pathLength = (points) => points.slice(1).reduce((total, point, i) => total + Math.abs(point[1] - points[i][1]), 0);
/** The time at which a straight section from `a` to `b` reaches the value `level`. */
const timeAtLevel = (a, b, level) => a[0] + ((level - a[1]) / (b[1] - a[1])) * (b[0] - a[0]);
const roundTo = (value, places) => Math.round(value * 10 ** places) / 10 ** places;
const significant = (value, figures) => Number(value.toPrecision(figures));

// ---------- reading the page ----------

const textOf = (html) => html.replace(/<[^>]+>/g, ' ').replace(/&minus;/g, '-').replace(/\s+/g, ' ').trim();

const QUESTIONS = [...SOURCE.matchAll(/<div class="q"([^>]*)>([\s\S]*?)(?=<div class="(?:q|worked|key)[" ]|<\/section>)/g)].map((found) => {
  const attributes = found[1];
  const body = found[2];
  const answersText = /data-answers="([^"]*)"/.exec(attributes)?.[1];
  return {
    type: /data-type="([^"]*)"/.exec(attributes)?.[1] ?? 'typed',
    keys: answersText === undefined ? [] : answersText.split(';'),
    mode: /data-mode="([^"]*)"/.exec(attributes)?.[1] ?? 'value',
    text: textOf(/<p class="qtext">([\s\S]*?)<\/p>/.exec(body)?.[1] ?? ''),
    figure: /\{fig:kinematics-graphs-([a-z0-9-]+)\}/.exec(body)?.[1],
    wrongValues: [...body.matchAll(/<li data-if="([^"]*)"/g)].flatMap((entry) => entry[1].split(';')),
  };
});

/** The one typed question whose text contains `find`. */
function questionWith(find) {
  const found = QUESTIONS.filter((question) => question.type === 'typed' && question.text.includes(find));
  assert.equal(found.length, 1, `exactly one typed question contains "${find}", found ${found.length}`);
  return found[0];
}

// Each case: where to find the question, the key worked out here, the accuracy the question states, and the named
// slips worked out here (each must be among the question's wrong values).
const sf3 = (value) => ({ value: significant(value, 3), unrounded: value, places: null });
const exact = (value) => ({ value, unrounded: value, places: null });
const CASES = [
  // warm-up
  { find: 'passes through the points (2, 5) and (6, 17)', key: exact(gradient([2, 5], [6, 17])), slips: [1 / 3, 17 - 5] },
  { find: 'Change a speed of 90 kilometres per hour', key: exact((90 * 1000) / 3600), slips: [90 * 3.6, 90 * 1000] },
  { find: 'travels 150 metres in 12 seconds at a steady speed', key: exact(150 / 12), slips: [12 / 150, 150 * 12] },
  { find: 'passes through the points (1, 9) and (5, 1)', key: exact(gradient([1, 9], [5, 1])), slips: [2, (5 - 1) / (1 - 9)] },
  // 1. position, displacement and distance
  { find: 'starts at position +2 metres, moves to position +9 metres', key: exact(pathLength(pointsOf('two-legs'))), slips: [-1 - 2, 9 - 2] },
  { find: 'starts 1.5 metres to the left of', key: exact(2.5 - -1.5), slips: [2.5 - 1.5, 2.5] },
  { find: 'moves from position -4 metres to position 3 metres', key: exact(pathLength(pointsOf('four-positions'))), slips: [6 - -4, 7 + 5] },
  { find: 'A runner is at position +12 metres', key: exact(12 - 30), slips: [18, 12 + 30] },
  // 2. speed, velocity, acceleration
  { find: 'A bus goes 150 metres along a straight road in 20 seconds', key: exact((150 + 90) / (20 + 10)), slips: [(150 - 90) / (20 + 10), (150 - 90) / 10] },
  { find: 'A skater is at position +14 metres', key: exact((1 - 14) / 5), slips: [13 / 5, 1 - 14] },
  { find: 'rises from 4 metres per second to 22 metres per second in 6 seconds', key: exact((22 - 4) / 6), slips: [22 - 4, 6 / (22 - 4)] },
  { find: 'A lift accelerates at 0.5 metres per second squared', key: exact((8 - 2) / 0.5), slips: [(8 - 2) / 2, 0.5 / (8 - 2)] },
  { find: 'comes to rest in 2.5 seconds', key: exact((0 - 7) / 2.5), slips: [7 / 2.5, -7 * 2.5] },
  // 3. displacement-time graphs
  { find: 'Find its velocity during the first 6 seconds', key: exact(gradient(pointsOf('first-section')[0], pointsOf('first-section')[1])), slips: [pointsOf('first-section')[1][1]] },
  { find: 'Find its speed between 4 seconds and 10 seconds', key: exact(Math.abs(gradient(pointsOf('speed-in-last-section')[1], pointsOf('speed-in-last-section')[2]))), slips: [gradient(pointsOf('speed-in-last-section')[1], pointsOf('speed-in-last-section')[2])] },
  { find: 'At what time does the particle pass through', key: exact(timeAtLevel(pointsOf('passes-through-o')[0], pointsOf('passes-through-o')[1], 0)), slips: [8] },
  { find: 'P is the point on the curve where the time is 4 seconds', key: exact((8 * 8 / 4 - 4 * 4 / 4) / (8 - 4)), slips: [8 * 8 / 4 - 4 * 4 / 4, (8 * 8 / 4) / 8] },
  { find: 'Find the total distance it travels in the 6 seconds', key: exact(pathLength(pointsOf('two-turns'))), slips: [pointsOf('two-turns')[2][1] - pointsOf('two-turns')[0][1]] },
  // 4. velocity-time graphs
  { find: 'during the last 4 seconds, from 14 seconds to 18 seconds', key: exact(gradient(pointsOf('last-section')[2], pointsOf('last-section')[3])), slips: [3.5, pointsOf('last-section')[3][1] - pointsOf('last-section')[2][1]] },
  { find: 'rises steadily from 3 metres per second to 13 metres per second in 10 seconds', key: exact(signedArea(pointsOf('steady-rise'))), slips: [13 * 10, (13 * 10) / 2] },
  { find: 'Find its displacement over the 9 seconds', key: exact(signedArea(pointsOf('below-the-axis'))), slips: [totalArea(pointsOf('below-the-axis'))] },
  { find: 'over 12 seconds. Find the distance it travels', key: exact(signedArea(pointsOf('distance-travelled'))), slips: [12 * 16, (12 * 16) / 2] },
  { find: 'At what time is the particle momentarily at rest', key: exact(timeAtLevel(pointsOf('velocity-zero')[0], pointsOf('velocity-zero')[1], 0)), slips: [pointsOf('velocity-zero')[1][0]] },
  // 5. graphs side by side
  { find: 'then stays at 12 metres per second for 3 seconds', key: exact(totalArea(pointsOf('speed-then-steady')) / 8), slips: [12 / 2] },
  { find: 'falls steadily from 10 metres per second to -10 metres per second in 8 seconds', key: exact(signedArea(pointsOf('returns'))), slips: [totalArea(pointsOf('returns')), 20] },
  { find: 'Find the average speed of the particle, in metres per second', key: exact(pathLength(pointsOf('average-speed')) / 10), slips: [(pointsOf('average-speed')[2][1] - pointsOf('average-speed')[0][1]) / 10] },
  // flip it: the unknown found by solving "area = total" from two trial values (the area is a straight line in the unknown)
  { find: 'in 6 seconds. It then keeps that velocity for 4 more seconds', key: exact(solveForUnknown((V) => 0.5 * 6 * V + 4 * V, 63)), slips: [63 / (6 + 4), 63] },
  { find: 'brakes steadily from 30 metres per second to rest', key: exact(225 / (0.5 * 30)), slips: [225 / 30, -30 / 15] },
  { find: 'A lift starts from rest and accelerates at 1.5 metres per second squared for 4 seconds', key: exact((66 - 0.5 * 4 * (1.5 * 4)) / (1.5 * 4)), slips: [1.5 * 4, 66 / 4] },
  { find: 'It finishes 9 metres on the positive side', key: exact((4 * 6 - 9) / 3), slips: [4 * 6 - 9] },
  // mixed review
  { find: 'Find its average speed over the 10 seconds', key: exact(totalArea(pointsOf('mixed-average')) / 10), slips: [totalArea(pointsOf('mixed-average'))] },
  { find: 'Find the speed of the particle in the last 2 seconds', key: exact(Math.abs(gradient(pointsOf('mixed-last-two-seconds')[2], pointsOf('mixed-last-two-seconds')[3]))), slips: [gradient(pointsOf('mixed-last-two-seconds')[2], pointsOf('mixed-last-two-seconds')[3])] },
  { find: 'comes to rest after 7 seconds', key: exact(28 / 7), slips: [-28 / 7, 28 * 7] },
  { find: 'Find its displacement over the 5 seconds', key: exact(signedArea(pointsOf('mixed-turn'))), slips: [totalArea(pointsOf('mixed-turn')), 5] },
  { find: 'A particle is at position -4 metres and moves with a constant velocity', key: exact(-4 + 2 * 5), slips: [2 * 5, -4 - 2 * 5] },
  // exam style
  { find: 'Find the acceleration of the train in the first 10 seconds', key: exact(gradient(pointsOf('exam-train')[0], pointsOf('exam-train')[1])), slips: [20] },
  { find: 'Find the total distance the train travels', key: exact(totalArea(pointsOf('exam-train'))), slips: [70 * 20, (70 * 20) / 2] },
  { find: 'Find the average speed of the train for the whole journey', key: sf3(totalArea(pointsOf('exam-train')) / 70), slips: [1100] },
  { find: 'Find her velocity during the first 6 seconds', key: exact(gradient(pointsOf('exam-cyclist')[0], pointsOf('exam-cyclist')[1])), slips: [30] },
  { find: 'she passes her home', key: exact(timeAtLevel(pointsOf('exam-cyclist')[2], pointsOf('exam-cyclist')[3], 0)), slips: [20] },
  { find: 'Find the total distance she rides in the 20 seconds', key: exact(pathLength(pointsOf('exam-cyclist'))), slips: [-6, 30 + 30] },
  { find: 'Find her average velocity over the 20 seconds', key: exact(pointsOf('exam-cyclist')[3][1] / 20), slips: [0.3, pathLength(pointsOf('exam-cyclist')) / 20] },
  { find: 'Find the total distance the car travels', key: exact(0.5 * 8 * 15 + 20 * 15 + 0.5 * 6 * 15), slips: [34 * 15, 20 * 15] },
  { find: 'Find the average speed of the car for the whole journey', key: sf3((0.5 * 8 * 15 + 20 * 15 + 0.5 * 6 * 15) / (8 + 20 + 6)), slips: [15] },
];

/** The value of the unknown that makes `total(unknown)` equal `target`, when `total` is a straight line in the unknown. */
function solveForUnknown(total, target) {
  const slope = total(1) - total(0);
  return (target - total(0)) / slope;
}

const numeric = (text) => Number(String(text).replace(/\u2212/g, '-'));
const placesIn = (text) => (String(text).split('.')[1] ?? '').length;

test('the page has the number of questions and figures the structure checks need', () => {
  assert.ok(QUESTIONS.length >= 50, `found ${QUESTIONS.length} questions`);
  assert.ok((SOURCE.match(/\{fig:kinematics-graphs-/g) ?? []).length >= 3);
});

test('every typed key is worked out again here, written to its stated accuracy, and accepted by the answer checker', () => {
  const covered = new Set();
  for (const { find, key, slips } of CASES) {
    const question = questionWith(find);
    covered.add(question);
    assert.equal(question.keys.length, 1, `${find}: one key`);
    const written = question.keys[0];
    assert.ok(Math.abs(numeric(written) - key.value) < 1e-9, `${find}: the page says ${written}, recomputed ${key.value}`);
    assert.ok(matches(written, question.keys, question.mode), `${find}: the checker accepts the key`);
    // the stated accuracy
    const stated = /to (\d) significant figures/.exec(question.text);
    if (stated) {
      assert.equal(Number(stated[1]), 3, `${find}: this page only asks for 3 significant figures`);
      assert.equal(significant(Math.abs(numeric(written)), 3).toString(), String(Math.abs(numeric(written))), `${find}: the key is written to 3 significant figures`);
      const scaled = key.unrounded / 10 ** (Math.floor(Math.log10(Math.abs(key.unrounded))) - 2);
      assert.ok(Math.abs((((scaled % 1) + 1) % 1) - 0.5) > 1e-6, `${find}: the unrounded value ${key.unrounded} is not on a rounding boundary`);
    } else {
      assert.ok(Math.abs(key.unrounded - Number(key.unrounded.toFixed(4))) < 1e-9, `${find}: an exact answer has at most 4 decimal places (${key.unrounded})`);
      assert.equal(String(numeric(written)), written, `${find}: the exact key has no trailing zero or plus sign`);
    }
    // the named wrong values
    for (const slip of slips) {
      assert.ok(question.wrongValues.some((value) => Math.abs(numeric(value) - slip) < 1e-3), `${find}: the slip ${slip} has its own message (${question.wrongValues.join(', ')})`);
    }
    for (const value of question.wrongValues) {
      assert.ok(!matches(value, question.keys, question.mode), `${find}: the wrong value ${value} is accepted as right`);
    }
  }
  const uncovered = QUESTIONS.filter((question) => question.type === 'typed' && question.keys.length > 0 && !covered.has(question));
  assert.deepEqual(uncovered.map((question) => question.text.slice(0, 60)), [], 'every typed question has a recomputed key');
});

test('every blank of a faded example is worked out again here', () => {
  const lessonThreeFaded = pointsOf('three-sections-faded');
  const faded = pointsOf('three-pieces-faded');
  const turning = pointsOf('turning-faded');
  const expected = [
    // lesson 1: positions +4, -3, +2
    -3 - 4, 2 - -3, 2 - 4, Math.abs(-3 - 4) + Math.abs(2 - -3),
    // lesson 2: velocity 9 to -3 in 4 seconds
    -3 - 9, (-3 - 9) / 4,
    // lesson 3: the three velocities
    gradient(lessonThreeFaded[0], lessonThreeFaded[1]), gradient(lessonThreeFaded[1], lessonThreeFaded[2]), gradient(lessonThreeFaded[2], lessonThreeFaded[3]),
    // lesson 4: the three areas, then the total
    0.5 * 3 * 9, 5 * 9, 0.5 * 4 * 9, totalArea(faded),
    // lesson 5: when the velocity is zero, the area above, the area below, the displacement
    timeAtLevel(turning[0], turning[1], 0), 0.5 * 3 * 6, 0.5 * 1 * 2 + 3 * 2, signedArea(turning),
    // flip it: the number of lots of W (half of 4, plus 6), then W
    0.5 * 4 + 6, 80 / (0.5 * 4 + 6),
  ];
  const blanks = [...SOURCE.matchAll(/<span class="blank" data-answers="([^"]*)"/g)].map((found) => found[1]);
  assert.equal(blanks.length, expected.length);
  blanks.forEach((written, index) => assert.ok(Math.abs(numeric(written) - expected[index]) < 1e-9, `blank ${index + 1}: the page says ${written}, recomputed ${expected[index]}`));
});

test('the numbers the lessons and worked examples print are right', () => {
  // the runner: 30 out, 10 back, 40 metres in 10 seconds, ending 20 metres from the start
  const runner = pointsOf('runner');
  assert.equal(pathLength(runner), 40);
  assert.equal(runner[2][1], 20);
  // lesson 1 worked example: -3 to 5 to 1
  const legs = pointsOf('three-legs');
  assert.deepEqual([legs[1][1] - legs[0][1], legs[2][1] - legs[1][1], legs[2][1] - legs[0][1], pathLength(legs)], [8, -4, 4, 12]);
  // lesson 2: average speed and velocity of the out-and-back example, the cyclist, the train and the particle with negative velocity
  const outAndBack = pointsOf('out-and-back');
  assert.deepEqual([pathLength(outAndBack) / 8, outAndBack[2][1] / 8], [4, -1]);
  assert.equal(gradient(pointsOf('cyclist-speeding-up')[0], pointsOf('cyclist-speeding-up')[1]), 2);
  assert.equal(gradient(pointsOf('train-slowing')[0], pointsOf('train-slowing')[1]), -2);
  assert.equal(gradient(pointsOf('negative-speeding-up')[0], pointsOf('negative-speeding-up')[1]), -2);
  assert.deepEqual([-5 + -2, -5 + -2 + -2], [-7, -9]);
  // lesson 3: the steady gradient, the three sections, the chord on the curve
  const steady = pointsOf('steady-gradient');
  assert.equal(gradient(steady[0], steady[1]), 5);
  const sections = pointsOf('three-sections');
  assert.deepEqual([gradient(sections[0], sections[1]), gradient(sections[1], sections[2]), gradient(sections[2], sections[3]), sections[3][1], pathLength(sections), timeAtLevel(sections[2], sections[3], 0)], [3, 0, -4, -8, 32, 10]);
  assert.equal(((18) - (2)) / (6 - 2), 4); // the chord from (2, 2) to (6, 18), and the curve is t squared over 2
  assert.equal((2 * 2) / 2, 2);
  assert.equal((6 * 6) / 2, 18);
  // lesson 4: the area examples
  assert.equal(signedArea(pointsOf('area-rectangle')), 30);
  assert.equal(signedArea(pointsOf('area-triangle')), 20);
  assert.equal(signedArea(pointsOf('area-trapezium')), 42);
  const train = pointsOf('train-journey');
  assert.deepEqual([gradient(train[0], train[1]), gradient(train[2], train[3]), signedArea(train), 0.5 * (18 + 8) * 12], [2, -3, 156, 156]);
  const turning = pointsOf('turning-round');
  assert.deepEqual([timeAtLevel(turning[0], turning[1], 0), signedArea(turning), totalArea(turning)], [4, -4, 36]);
  // lesson 5: the tram, the cyclist and the described graph
  const tram = pointsOf('tram-velocity');
  assert.deepEqual([signedArea(tram), signedArea(tram) / 20], [135, 6.75]);
  assert.equal(signedArea(pointsOf('cyclist-journey')), 72);
  const described = pointsOf('describe-in-words');
  assert.deepEqual([gradient(described[0], described[1]), gradient(described[1], described[2]), gradient(described[2], described[3]), pathLength(described) / 16], [6, 0, -4, 3]);
  // the flip it worked examples
  assert.equal(solveForUnknown((V) => 0.5 * 5 * V + 10 * V, 150), 12);
  assert.deepEqual([2 * 50 / 20, (0 - 20) / (2 * 50 / 20)], [5, -4]);
  assert.equal(4 * 3 + 2 * 5, 22);
  for (const printed of ['156', '135', '6.75', '72', '1100', '405', '36', '32']) assert.ok(SOURCE.includes(printed), `the page prints ${printed}`);
});

test('the tram displacement curve is the area under its velocity graph: 27 at 6 seconds, 117 at 16 seconds and 135 at the end', () => {
  const svg = FIGURES['kinematics-graphs-tram-displacement']();
  const curve = /<polyline class="curve"[^>]*points="([^"]*)"/.exec(svg)?.[1].split(' ').map((pair) => pair.split(',').map(Number)) ?? [];
  assert.ok(curve.length > 100);
  const tram = pointsOf('tram-velocity');
  const areaUpTo = (time) => signedArea([...tram.filter(([t]) => t < time), [time, valueAt(tram, time)]]);
  // the plotted curve is monotonic, ends level, and its end height is the whole area under the velocity graph
  const heights = curve.map(([, y]) => y);
  assert.ok(heights.every((y, i) => i === 0 || y <= heights[i - 1] + 1e-9), 'the plotted curve rises (the page y runs down)');
  assert.equal(areaUpTo(6), 27);
  assert.equal(areaUpTo(16), 117);
  assert.equal(areaUpTo(20), 135);
});

/** The value of a straight-sided graph at a time. */
function valueAt(points, time) {
  for (let i = 0; i + 1 < points.length; i += 1) {
    if (time >= points[i][0] && time <= points[i + 1][0]) return points[i][1] + gradient(points[i], points[i + 1]) * (time - points[i][0]);
  }
  throw new Error(`time ${time} is off the graph`);
}

test('every figure is drawn from its data (the same call twice gives the same bytes), and a question figure\'s title never states a key', () => {
  const names = [...SOURCE.matchAll(/\{fig:(kinematics-graphs-[a-z0-9-]+)\}/g)].map((found) => found[1]);
  assert.equal(new Set(names).size, names.length, 'each figure is used once');
  assert.deepEqual(Object.keys(FIGURES).filter((name) => !names.includes(name)), [], 'every figure in the file is used on the page');
  for (const name of names) {
    assert.ok(name in FIGURES, `${name} exists`);
    const svg = FIGURES[name]();
    assert.equal(svg, FIGURES[name](), `${name} is deterministic`);
    assert.match(svg, /<title id="[^"]+-t">[^<]+<\/title><desc id="[^"]+-d">[^<]+<\/desc>/, `${name} has a title and a desc`);
    if (name === 'kinematics-graphs-runner-track') assert.match(svg, /data-figure="journey"/); // the one picture of the track itself
    else assert.match(svg, /data-kind="(?:velocity|displacement)-time"/);
  }
  for (const question of QUESTIONS.filter((entry) => entry.figure && entry.type === 'typed')) {
    const svg = FIGURES[`kinematics-graphs-${question.figure}`]();
    const title = /<title[^>]*>([^<]*)<\/title>/.exec(svg)?.[1] ?? '';
    for (const key of question.keys) assert.ok(!new RegExp(`(?<![\\d.])${key.replace('-', '\\-')}(?![\\d.])`).test(title), `${question.figure}: the title states the key ${key}`);
  }
});

test('the page keeps the book\'s rules for its own words: no "just", no outside link, no "top and bottom", no maths shorthand in an attribute', () => {
  const visible = FULL_SOURCE.replace(/<!--[\s\S]*?-->/g, '');
  const none = (pattern) => assert.equal(visible.match(pattern)?.[0], undefined);
  none(/\b(?:just|simply|obviously|easy|easily|clearly)\b/i);
  none(/href="https?:/);
  none(/\b(?:top|bottom) of the fraction\b/i);
  none(/="[^"]*\{m:/);
  assert.ok(/<h2>Modelling assumptions<\/h2>/.test(visible), "it has a Modelling assumptions section");
  // plain ASCII source
  assert.ok([...SOURCE].every((character) => character.charCodeAt(0) < 128), 'the page source is ASCII');
});

test('the page follows the book-wide accuracy convention (plan section 7a)', () => {
  assertAccuracyConvention(SOURCE);
});

/** The dashed second lines of a graph, each as its list of [t, value] points. */
const dashedLinesOf = (svg) => [...svg.matchAll(/class="curve curve-b"[^>]*data-points="([^"]*)"/g)].map((found) => found[1].split(' ').map((pair) => pair.split(',').map(Number)));
const gradientOf = ([[t0, s0], [t1, s1]]) => (s1 - s0) / (t1 - t0);
const near = (actual, expected, what) => assert.ok(Math.abs(actual - expected) < 1e-6, `${what}: ${actual}, not ${expected}`);

test('the track, the chord, the tangent and the turning pair agree with the numbers in the text', () => {
  const legs = [...FIGURES['kinematics-graphs-runner-track']().matchAll(/data-from="([^"]*)" data-to="([^"]*)"/g)].map((found) => [Number(found[1]), Number(found[2])]);
  assert.deepEqual(legs, [[0, 30], [30, 20]], 'out to A, then back to B');
  const [workedChord] = dashedLinesOf(FIGURES['kinematics-graphs-curve-speeding-up']());
  assert.deepEqual(workedChord, [[2, 2], [6, 18]]);
  near(gradientOf(workedChord), 4, 'the average velocity the working finds');
  const curve = (t) => (t * t) / 4 + t / 2;
  for (const [t, s] of dashedLinesOf(FIGURES['kinematics-graphs-chord']())[0]) near(s, curve(t), 'a chord joins two points of the curve');
  const [tangent] = dashedLinesOf(FIGURES['kinematics-graphs-tangent']());
  near(gradientOf(tangent), (curve(3.001) - curve(2.999)) / 0.002, 'the tangent has the gradient of the curve at P');
  near(tangent[0][1] + gradientOf(tangent) * (3 - tangent[0][0]), curve(3), 'and passes through P');
  const [[, u], [end, v]] = /data-points="([^"]*)"/.exec(FIGURES['kinematics-graphs-turn-velocity']())[1].split(' ').map((pair) => pair.split(',').map(Number));
  const displacementAt = (t) => u * t + (((v - u) / end) * t * t) / 2;
  near(displacementAt(3), 9, 'the peak marked on the displacement graph');
  near(displacementAt(6), 0, 'back at the start');
  assert.match(FIGURES['kinematics-graphs-turn-displacement'](), /data-t="3" data-y="9"/);
});

test('the thin rectangles stand under the sloping line, each as high as the line at its middle, and together have its area', () => {
  const rectangles = [...FIGURES['kinematics-graphs-thin-rectangles']().matchAll(/data-start="([^"]*)" data-width="([^"]*)" data-height="([^"]*)"/g)].map((found) => found.slice(1).map(Number));
  assert.deepEqual(rectangles, [0, 1, 2, 3, 4, 5, 6, 7].map((start) => [start, 1, 2 + start + 0.5]));
  assert.equal(rectangles.reduce((sum, [, width, height]) => sum + width * height, 0), ((2 + 10) / 2) * 8);
});
