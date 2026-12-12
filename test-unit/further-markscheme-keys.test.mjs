// Decision (12 Dec 2026, maths check of clarity review batch 3): a mark scheme once said "A1 for k=5" when the
// question's key was 13, because the question's data had changed and the scheme had not. On the five series,
// induction and complex pages, the last A1 or B1 in each question's mark scheme names the final answer, so when
// it gives a plain number (or a letter equal to a number, such as {m:k=13}) that number must be the question's key.
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { join, dirname } from 'node:path';
import { fileURLToPath } from 'node:url';

const pagesFolder = join(dirname(fileURLToPath(import.meta.url)), '..', 'src', 'pages', 'courses', 'further-pure');

const PAGES_CHECKED = ['sums-of-series', 'induction', 'method-of-differences', 'complex-exponential-form', 'de-moivre'];

/** Each question on the page: its keys and the text up to the next question or section end. */
function questionsOf(source) {
  const starts = [...source.matchAll(/<div class="q"[^>]*>/g)];
  return starts.map((start, index) => {
    const nextStart = index + 1 < starts.length ? starts[index + 1].index : source.length;
    const sectionEnd = source.indexOf('</section>', start.index);
    const end = sectionEnd !== -1 && sectionEnd < nextStart ? sectionEnd : nextStart;
    const keysAttribute = /data-answers="([^"]*)"/.exec(start[0]);
    return { keys: keysAttribute ? keysAttribute[1].split('|') : [], body: source.slice(start.index, end) };
  });
}

/** The number the last A1 or B1 of a mark scheme names, or undefined when it names something else. */
function numberNamedByLastAccuracyMark(questionBody) {
  const scheme = /<ul class="markscheme">([\s\S]*?)<\/ul>/.exec(questionBody);
  if (!scheme) return undefined;
  const accuracyMarks = [...scheme[1].matchAll(/<li><b>[AB]1<\/b> for ([^<]*)<\/li>/g)];
  if (accuracyMarks.length === 0) return undefined;
  const named = accuracyMarks[accuracyMarks.length - 1][1].trim().replace(/^\{m:([^{}]*)\}$/, '$1').replace(/\s/g, '');
  const numberOrLetterEqualsNumber = /^(?:[a-z]=)?(-?\d+(?:\.\d+)?)$/.exec(named);
  return numberOrLetterEqualsNumber ? numberOrLetterEqualsNumber[1] : undefined;
}

test('the reader finds the number in "A1 for 962" and "A1 for {m:k=13}", and nothing in a formula', () => {
  const scheme = (last) => `<ul class="markscheme"><li><b>M1</b> for {m:n=2}</li>${last}</ul>`;
  assert.equal(numberNamedByLastAccuracyMark(scheme('<li><b>A1</b> for 962</li>')), '962');
  assert.equal(numberNamedByLastAccuracyMark(scheme('<li><b>A1</b> for {m:k=13}</li>')), '13');
  assert.equal(numberNamedByLastAccuracyMark(scheme('<li><b>B1</b> for {m:-4}</li>')), '-4');
  assert.equal(numberNamedByLastAccuracyMark(scheme('<li><b>A1</b> for {m:frac(9, 40)}</li>')), undefined);
  assert.equal(numberNamedByLastAccuracyMark(scheme('<li><b>A1</b> for the modulus 4</li>')), undefined);
  assert.equal(numberNamedByLastAccuracyMark('<p>no scheme</p>'), undefined);
});

test('on the series, induction and complex pages, a mark scheme that names a number names the key', () => {
  const mismatches = [];
  let numbersChecked = 0;
  for (const page of PAGES_CHECKED) {
    const source = readFileSync(join(pagesFolder, `${page}.html`), 'utf8');
    for (const question of questionsOf(source)) {
      const named = numberNamedByLastAccuracyMark(question.body);
      if (named === undefined || question.keys.length === 0) continue;
      numbersChecked += 1;
      if (!question.keys.some((key) => key.trim() === named)) {
        const qtext = /<p class="qtext">([^\n]*?)<\/p>/.exec(question.body);
        mismatches.push(`${page}: scheme names ${named}, key ${question.keys.join(' | ')}: ${qtext ? qtext[1].slice(0, 90) : ''}`);
      }
    }
  }
  assert.ok(numbersChecked >= 10, `expected to check at least 10 mark schemes, checked ${numbersChecked}`);
  assert.deepEqual(mismatches, []);
});
