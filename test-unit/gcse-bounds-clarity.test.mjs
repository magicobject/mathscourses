// Clarity review, GCSE batch 10 (bounds.html, findings BD-1 to BD-17): no question re-asks a worked or
// faded example or prints its own answer, every changed key is recomputed here, and the lesson shows the
// steps (numbers before letters) that the questions rely on.
import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';

const page = readFileSync(new URL('../src/pages/courses/gcse/bounds.html', import.meta.url), 'utf8').replace(/\r\n/g, '\n');
const questions = page.split('<div class="q"').slice(1).map((chunk) => `<div class="q"${chunk}`);

/** The one question whose text contains the phrase. */
function question(phrase) {
  const found = questions.filter((q) => (/<p class="qtext">([\s\S]*?)<\/p>/.exec(q) ?? ['', ''])[1].includes(phrase));
  assert.equal(found.length, 1, `exactly one question contains "${phrase}"`);
  return found[0];
}
// Answers are separated by ';', but an entity such as &lt; ends in ';' too.
const splitAnswers = (list) => list.split(/(?<!&[a-z0-9#]+);/);
const answers = (q) => splitAnswers(/data-answers="([^"]*)"/.exec(q)[1]);
const wrongs = (q) => [...q.matchAll(/data-if="([^"]*)"/g)].flatMap((m) => splitAnswers(m[1]));
const round = (value, places) => Number(value.toFixed(places));
const count = (text) => page.split(text).length - 1;

test('BD-1: the greatest-time question has its own journey, not the faded example', () => {
  const q = question('A journey is 240 km');
  assert.deepEqual(answers(q), [String(round(245 / 65, 2))]);
  assert.deepEqual(wrongs(q), [String(round(240 / 70, 2)), String(round(235 / 75, 2))]);
  assert.equal(count('A journey is 150 km'), 1, 'only the faded example uses 150 km');
});

test('BD-2: the area and perimeter questions use rectangles of their own', () => {
  const area = question('7.6 cm long and 4.3 cm wide');
  assert.deepEqual(answers(area), [(7.55 * 4.25).toFixed(2)]);
  assert.deepEqual(wrongs(area), [(7.6 * 4.3).toFixed(2), (7.65 * 4.35).toFixed(2)]);
  const perimeter = question('5.8 cm by 2.6 cm');
  assert.deepEqual(answers(perimeter), [String(round(2 * (5.75 + 2.55), 2))]);
  assert.deepEqual(wrongs(perimeter), [String(round(2 * (5.8 + 2.6), 2)), String(round(2 * (5.85 + 2.65), 2))]);
  assert.match(perimeter, />5\.8 cm<\/text>/);
  assert.match(perimeter, />2\.6 cm<\/text>/);
  assert.equal(count('6.4 cm by 3.2 cm'), 1, 'only the faded example uses the 6.4 by 3.2 rectangle');
});

test('BD-3, BD-4, BD-5, BD-12: error intervals and bounds that are not printed in the lesson', () => {
  const nine = question('x = 9, to the nearest whole number');
  assert.ok(answers(nine).includes('8.5&lt;=x&lt;9.5'));
  assert.match(nine, /The number 9 on a number line/);
  assert.match(nine, /text-anchor="middle">9<\/text><\/svg>/);
  const plank = question('l = 8.7 m');
  assert.ok(answers(plank).includes('8.65&lt;=l&lt;8.75'));
  assert.ok(wrongs(plank).includes('8.6&lt;=l&lt;8.8') && wrongs(plank).includes('8.65&lt;=l&lt;=8.75'));
  const distance = question('A distance is 7600 m');
  assert.deepEqual(answers(distance), ['7550']);
  const pipe = question('d = 22 mm');
  assert.ok(answers(pipe).includes('21.5&lt;=d&lt;22.5'));
  assert.doesNotMatch(page, /x = 7, to the nearest whole number|l = 2\.4 m|4300 m, to 2|d = 15 mm/);
});

test('BD-6: the justify question does not print its own answer', () => {
  const q = question('A delivery robot moves 24 m');
  assert.doesNotMatch(q, /Its speed is/);
});

test('BD-7, BD-9, BD-10, BD-11: the lesson explains "greatest", division, exact numbers and working back', () => {
  assert.match(page, /14 is the upper bound of a \+ b/);
  assert.match(page, /Dividing by a smaller number gives a bigger answer: 12 &divide; 3 = 4 but 12 &divide; 2 = 6\./);
  assert.match(page, /These rules are for positive numbers, which is all a measurement can be\./);
  assert.match(page, /is exact\. It has no bounds\. Only measured or rounded numbers do\./);
  assert.match(page, /if the upper bound of 2x is 6\.5, the upper bound of x is 6\.5 &divide; 2 = 3\.25/);
  const back = question('The upper bound of 2x is 13.5');
  assert.deepEqual(answers(back), [String(round(13.5 / 2 - 0.05, 2))]);
  assert.deepEqual(wrongs(back), ['6.75', '13.5']);
});

test('BD-8: significant figures name the significant figure, not the last digit', () => {
  assert.doesNotMatch(page, /the place of the last digit|The last digit is in the tens place/);
  assert.match(page, /The 2nd significant figure, the 4, is in the tens place/);
});

test('BD-13: the Going further solution tries numbers instead of an untaught rewrite', () => {
  const q = question('a &divide; (a &minus; b)');
  assert.doesNotMatch(q, /1 &divide; \(1 &minus; b &divide; a\)/);
  assert.match(q, /7\.25 &divide; 4\.1 = 1\.768&hellip;/);
  assert.match(q, /7\.15 &divide; 4\.1 = 1\.743&hellip;/);
  assert.equal(round(7.25 / 4.1, 3), 1.768);
  assert.equal(Math.floor((7.15 / 4.1) * 1000) / 1000, 1.743);
});

test('BD-14: the Flip faded example does not echo the first question', () => {
  assert.match(page, /The upper bound of a mass is 47\.5 kg/);
  assert.match(page, /47\.5 &minus; 0\.5 = 47 kg/);
});

test('BD-15: the circuit question has its own bounds and answer', () => {
  const q = question('R is 58 ohms');
  const upper = 235 / 57.5;
  const lower = 225 / 58.5;
  assert.equal(upper.toPrecision(2), '4.1');
  assert.equal(lower.toPrecision(2), '3.8');
  assert.equal(upper.toPrecision(1), lower.toPrecision(1));
  assert.deepEqual(answers(q), [upper.toPrecision(1)]);
  assert.deepEqual(wrongs(q), ['4.1', '3.8']);
});

test('BD-16: division is written with the divide sign, never "over"', () => {
  assert.doesNotMatch(page, /\bover (the )?(lower|upper|smallest|biggest|least|greatest)\b/);
  assert.doesNotMatch(page, /upper a over lower b/);
});

test('BD-17: the justify worked example, hints and solutions go up from 1 s.f., as the rule says', () => {
  const worked = /A car goes 36 m[\s\S]*?<\/ol>/.exec(page)[0];
  assert.ok(worked.indexOf('To 1 s.f.') < worked.indexOf('To 2 s.f.'));
  const drone = question('A drone flies 300 m');
  assert.ok(drone.indexOf('To 1 s.f.') < drone.indexOf('To 2 s.f.') && drone.indexOf('To 2 s.f.') < drone.indexOf('To 3 s.f.'));
  assert.doesNotMatch(page, /round both to 2 s\.f\. and to 1 s\.f\.|Round both bounds to 2 s\.f\. Do they match|round both to 2 s\.f\., then to 1 s\.f\./);
});
