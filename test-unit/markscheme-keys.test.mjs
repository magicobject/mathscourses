// Decision (12 Dec 2026, maths check of clarity review batch 3): a mark scheme once said "A1 for k=5" when the
// question's key was 13, because the question's data had changed and the scheme had not. The last A1 or B1 in each
// question's mark scheme names the final answer, so when it gives a plain number (or a letter equal to a number,
// such as {m:k=13}) that number must be one of the question's keys.
//
// Decision (12 Dec 2026, shared changes after clarity batches 4 to 6b): the check covers every course with mark
// schemes: GCSE, A-level, Further Pure, Further Statistics (added 15 Dec 2026) and Further Mechanics (added 16 Dec 2026), every page. A key may hold several values ("4, -2", "x=4,y=3", "6 or 18");
// the named number must then be one of them. Alternative keys are separated by ";", as the answer checker reads them.
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { readdirSync, readFileSync } from 'node:fs';
import { join, dirname } from 'node:path';
import { fileURLToPath } from 'node:url';

const coursesFolder = join(dirname(fileURLToPath(import.meta.url)), '..', 'src', 'pages', 'courses');
const COURSES_WITH_MARK_SCHEMES = ['gcse', 'a-level', 'further-pure', 'further-statistics', 'further-mechanics'];

/** Each question on the page: its alternative keys, its line and its text up to the next question or section end. */
function questionsOf(source) {
  const starts = [...source.matchAll(/<div class="q"[^>]*>/g)];
  return starts.map((start, index) => {
    const nextStart = index + 1 < starts.length ? starts[index + 1].index : source.length;
    const sectionEnd = source.indexOf('</section>', start.index);
    const end = sectionEnd !== -1 && sectionEnd < nextStart ? sectionEnd : nextStart;
    const keysAttribute = /data-answers="([^"]*)"/.exec(start[0]);
    return {
      keys: keysAttribute ? keysAttribute[1].split(';') : [],
      line: source.slice(0, start.index).split('\n').length,
      body: source.slice(start.index, end),
    };
  });
}

/** Minus signs as "-" and no spaces, so "&minus;4", "{m:-4}" and "- 4" read the same. */
const plainMaths = (text) => text.replace(/&minus;|\u2212/g, '-').replace(/\s/g, '');

/** The number the last A1 or B1 of a mark scheme names, or undefined when it names something else. */
export function numberNamedByLastAccuracyMark(questionBody) {
  const scheme = /<ul class="markscheme">([\s\S]*?)<\/ul>/.exec(questionBody);
  if (!scheme) return undefined;
  const accuracyMarks = [...scheme[1].matchAll(/<li><b>[AB]1<\/b> for ([^<]*)<\/li>/g)];
  if (accuracyMarks.length === 0) return undefined;
  const named = plainMaths(accuracyMarks[accuracyMarks.length - 1][1].trim().replace(/^\{m:([^{}]*)\}$/, '$1'));
  const numberOrLetterEqualsNumber = /^(?:[a-z]=)?(-?\d+(?:\.\d+)?)$/.exec(named);
  return numberOrLetterEqualsNumber ? numberOrLetterEqualsNumber[1] : undefined;
}

const PLAIN_NUMBER = /^-?\d+(?:\.\d+)?$/;

/** Whether one of the keys is the named number, or holds it as one of several values. */
export function keysInclude(keys, namedNumber) {
  const values = keys
    .flatMap((key) => plainMaths(key).replace(/[()]/g, '').split(/,|or/))
    .map((value) => value.replace(/^[a-z]=/, ''));
  return values.some((value) => value === namedNumber || (PLAIN_NUMBER.test(value) && Number(value) === Number(namedNumber)));
}

test('the reader finds the number in "A1 for 962", "A1 for {m:k=13}" and "A1 for &minus;4", and nothing in a formula', () => {
  const scheme = (last) => `<ul class="markscheme"><li><b>M1</b> for {m:n=2}</li>${last}</ul>`;
  assert.equal(numberNamedByLastAccuracyMark(scheme('<li><b>A1</b> for 962</li>')), '962');
  assert.equal(numberNamedByLastAccuracyMark(scheme('<li><b>A1</b> for {m:k=13}</li>')), '13');
  assert.equal(numberNamedByLastAccuracyMark(scheme('<li><b>B1</b> for {m:-4}</li>')), '-4');
  assert.equal(numberNamedByLastAccuracyMark(scheme('<li><b>A1</b> for &minus;4</li>')), '-4');
  assert.equal(numberNamedByLastAccuracyMark(scheme('<li><b>A1</b> for x = 2.5</li>')), '2.5');
  assert.equal(numberNamedByLastAccuracyMark(scheme('<li><b>A1</b> for {m:frac(9, 40)}</li>')), undefined);
  assert.equal(numberNamedByLastAccuracyMark(scheme('<li><b>A1</b> for the modulus 4</li>')), undefined);
  assert.equal(numberNamedByLastAccuracyMark('<p>no scheme</p>'), undefined);
});

test('a key matches the named number as a whole, as one of several values, or as the same decimal', () => {
  assert.ok(keysInclude(['13'], '13'));
  assert.ok(keysInclude(['4, -2', '-2, 4'], '-2'));
  assert.ok(keysInclude(['(4,3)', 'x=4,y=3'], '3'));
  assert.ok(keysInclude(['6 or 18'], '18'));
  assert.ok(keysInclude(['210.6'], '210.60'));
  assert.ok(!keysInclude(['13'], '5'));
  assert.ok(!keysInclude(['2tan(2x)-8x'], '0'), 'a 0 is not hidden in an expression');
});

test('on every GCSE, A-level and Further Pure page, a mark scheme that names a number names the key', () => {
  const mismatches = [];
  const numbersChecked = Object.fromEntries(COURSES_WITH_MARK_SCHEMES.map((course) => [course, 0]));
  for (const course of COURSES_WITH_MARK_SCHEMES) {
    const pages = readdirSync(join(coursesFolder, course)).filter((name) => name.endsWith('.html'));
    for (const page of pages) {
      const source = readFileSync(join(coursesFolder, course, page), 'utf8');
      for (const question of questionsOf(source)) {
        const named = numberNamedByLastAccuracyMark(question.body);
        if (named === undefined || question.keys.length === 0) continue;
        numbersChecked[course] += 1;
        if (!keysInclude(question.keys, named)) mismatches.push(`${course}/${page}:${question.line}: scheme names ${named}, key ${question.keys.join(' ; ')}`);
      }
    }
  }
  for (const course of COURSES_WITH_MARK_SCHEMES) {
    assert.ok(numbersChecked[course] >= 50, `expected to check at least 50 mark schemes in ${course}, checked ${numbersChecked[course]}`);
  }
  assert.deepEqual(mismatches, []);
});
