// Clarity review, GCSE batch 11 (histograms-cumulative-frequency.html), tester's findings on the fixes:
// a wrong-answer message that names "the Nth value of the list as it was given" must be true of the list,
// a mixed-practice question restates its data, and the 4-mark comparison has its own pair of box plots.
import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';

const page = readFileSync(new URL('../src/pages/courses/gcse/histograms-cumulative-frequency.html', import.meta.url), 'utf8').replace(/\r\n/g, '\n');
const questions = page.split('<div class="q"').slice(1).map((chunk) => `<div class="q"${chunk}`);
const questionText = (q) => (/<p class="qtext">([\s\S]*?)<\/p>/.exec(q) ?? ['', ''])[1];

/** The one question whose text contains the phrase. */
function question(phrase) {
  const found = questions.filter((q) => questionText(q).includes(phrase));
  assert.equal(found.length, 1, `exactly one question contains "${phrase}"`);
  return found[0];
}
const answers = (q) => /data-answers="([^"]*)"/.exec(q)[1].split(';');
const ORDINALS = { '1st': 1, '2nd': 2, '3rd': 3, '4th': 4, '5th': 5, '6th': 6, '7th': 7 };

/** The comma-separated list a question gives, e.g. "of 21, 15, 9." gives ['21', '15', '9']. */
function listInQuestion(q) {
  const list = /(\d+(?:, \d+)+)/.exec(questionText(q));
  assert.ok(list, 'the question gives a list');
  return list[1].split(', ');
}

test('every "Nth value of the list as it was given" message names the value that really is Nth', () => {
  let checked = 0;
  for (const q of questions) {
    for (const [, value, ordinal] of q.matchAll(/data-if="([^"]*)">[^<]*?the (\d(?:st|nd|rd|th)) value of the list as it was given/g)) {
      assert.equal(listInQuestion(q)[ORDINALS[ordinal] - 1], value, `${questionText(q)}: ${value} is not the ${ordinal} value`);
      checked += 1;
    }
  }
  assert.ok(checked >= 1, 'at least one such message is checked');
});

test('the lower quartile question: 12 from the list in order, whatever order it is given in', () => {
  const q = question('Find the lower quartile of');
  const sorted = listInQuestion(q).map(Number).sort((a, b) => a - b);
  assert.equal(sorted.length, 7);
  assert.deepEqual(answers(q), [String(sorted[1])]);
});

test('the pipe outlier question restates the lengths, so it works in mixed practice, and does not print its answer', () => {
  const q = question('For the plumber&rsquo;s pipe lengths');
  const lengths = listInQuestion(q).map(Number);
  assert.equal(lengths.length, 11);
  const [lower, upper] = [lengths[2], lengths[8]];
  const limit = upper + 1.5 * (upper - lower);
  assert.deepEqual(answers(q), [String(limit)]);
  assert.doesNotMatch(questionText(q), /last question\. /, 'no "use what you found" without the data');
  assert.ok(!questionText(q).includes(String(limit)));
});

test('the warm-up division does not repeat a histogram class sum', () => {
  const q = question('Work out 54 &divide; 12.');
  assert.deepEqual(answers(q), [String(54 / 12)]);
  assert.equal(page.split('36 &divide; 8').length - 1, 0);
});

test('box plots drawn on a 5-minute grid use grid values only, with the median and quartiles at least 5 apart', () => {
  const figures = [...page.matchAll(/<figure class="figure qfig">(<svg[\s\S]*?<\/svg>)<\/figure><div class="sr-only">([\s\S]*?)<\/div>/g)];
  let checked = 0;
  for (const [, svg, textVersion] of figures) {
    const gridLines = (/<path d="([^"]*)" fill="none" stroke="#e3e8ef"/.exec(svg) ?? ['', ''])[1].match(/M[\d.]+ 14V146/g) ?? [];
    if (gridLines.length !== 13) continue; // 0 to 60 in steps of 5
    for (const five of textVersion.matchAll(/minimum (\d+(?:\.\d+)?), lower quartile (\d+(?:\.\d+)?), median (\d+(?:\.\d+)?), upper quartile (\d+(?:\.\d+)?), maximum (\d+(?:\.\d+)?)/g)) {
      const [min, lower, median, upper, max] = five.slice(1).map(Number);
      for (const value of [min, lower, median, upper, max]) assert.equal(value % 5, 0, `${value} is off the 5-minute grid in "${five[0]}"`);
      assert.ok(median - lower >= 5 && upper - median >= 5, `the median is too close to a quartile in "${five[0]}"`);
      checked += 1;
    }
  }
  assert.ok(checked >= 2, 'the box plots on the grid are checked');
});

test('the 4-mark comparison has its own electricians, with a mixed conclusion', () => {
  const q = question('Compare the arrival times of Electrician E and Electrician F');
  const five = (label) => /(?:minimum (\d+), lower quartile (\d+), median (\d+), upper quartile (\d+), maximum (\d+))/.exec(q.split(`${label}:`)[1]).slice(1).map(Number);
  const [, eLower, eMedian, eUpper] = five('Electrician E');
  const [, fLower, fMedian, fUpper] = five('Electrician F');
  assert.ok(fMedian < eMedian, 'F is quicker on average');
  assert.ok(eUpper - eLower < fUpper - fLower, 'E is more consistent');
  assert.match(q, new RegExp(`interquartile ranges: ${eUpper - eLower} for E and ${fUpper - fLower} for F`));
  assert.match(q, new RegExp(`medians: ${eMedian} for E and ${fMedian} for F`));
  assert.equal(page.split('Electrician E').length, q.split('Electrician E').length, 'only this question uses the electricians');
});
