// Decision (9 Dec 2026): a faded example ("Now you finish it") must not repeat a worked example above it with the
// same numbers, on any course, so a student cannot finish it by copying the worked example.
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { coursePageFiles, fadedPairsOn, repeatedFadedExamples, repeatsWorkedExample } from './support/faded-examples.mjs';

const workedAndFaded = (workedProblem, fadedProblem, workedFigure = '', fadedFigure = workedFigure) => `
<section><div class="worked"><h3>Worked example</h3><p>${workedProblem}</p>${workedFigure}<ol class="steps"><li>a</li></ol></div>
<div class="worked faded"><h3>Now you finish it</h3><p>${fadedProblem}</p>${fadedFigure}<ol class="steps"><li>b</li></ol></div></section>`;

const repeatsIn = (html) => fadedPairsOn(html).some(repeatsWorkedExample);

test('the detector flags the same problem, the same numbers and the same expression', () => {
  assert.ok(repeatsIn(workedAndFaded('Add 7 and 5.', 'Add 7 and 5.')));
  assert.ok(repeatsIn(workedAndFaded('Digits 4, 7, 0 and 2. Make the greatest number.', 'Digits 4, 7, 0 and 2. Make the smallest number.')));
  assert.ok(repeatsIn(workedAndFaded('Find {m:int(0, 1) x^2 dx}.', 'Work out {m:int(0, 1) x^2 dx} exactly.')));
  assert.ok(repeatsIn(workedAndFaded('Expand (x &minus; 4)(x &minus; 3).', 'Expand (x &minus; 4)(x &minus; 3) again.')));
});

test('the detector leaves different numbers, different expressions and different figures alone', () => {
  assert.ok(!repeatsIn(workedAndFaded('Add 7 and 5.', 'Add 8 and 6.')));
  assert.ok(!repeatsIn(workedAndFaded('Find {m:int(0, 1) x^2 dx}.', 'Find {m:int(0, 1) x^3 dx}.')));
  assert.ok(!repeatsIn(workedAndFaded('Expand (x + 4)(x + 3).', 'Expand (x &minus; 4)(x &minus; 3).')));
  const figureA = '<figure><svg>angle 40</svg></figure>';
  const figureB = '<figure><svg>angle 65</svg></figure>';
  assert.ok(repeatsIn(workedAndFaded('Find the angle marked ?.', 'Find the angle marked ?.', figureA, figureA)));
  assert.ok(!repeatsIn(workedAndFaded('Find the angle marked ?.', 'Find the angle marked ?.', figureA, figureB)));
});

test('the faded examples on every course are found (a guard against the scan silently finding none)', () => {
  const coursesWithPages = new Set(coursePageFiles().map((page) => page.file.split('/')[0]));
  assert.deepEqual([...coursesWithPages].sort(), ['a-level', 'a-level-mechanics', 'a-level-statistics', 'further-mechanics', 'further-pure', 'further-statistics', 'gcse', 'ks2', 'ks3']);
  const fadedPerCourse = new Map();
  for (const { file, path } of coursePageFiles()) {
    const course = file.split('/')[0];
    const fadedCount = (readFileSync(path, 'utf8').match(/class="worked faded"/g) ?? []).length;
    fadedPerCourse.set(course, (fadedPerCourse.get(course) ?? 0) + fadedCount);
  }
  // The Statistics, Mechanics, Further Statistics and Further Mechanics books are being written: until a book has 50 topic pages it needs at least two faded examples on each one.
  const topicPagesIn = (course) => coursePageFiles().filter(({ file }) => file.startsWith(`${course}/`) && !/\/(index|data-set|glossary|tables)\.html$/.test(file)).length;
  const minimumFor = (course) => (course === 'a-level-statistics' || course === 'a-level-mechanics' || course === 'further-statistics' || course === 'further-mechanics' ? Math.min(100, 2 * topicPagesIn(course)) : 100);
  for (const [course, fadedCount] of fadedPerCourse) assert.ok(fadedCount >= minimumFor(course), `${course} has ${fadedCount} faded examples`);
});

test('no faded example on any course repeats the numbers of a worked example above it', () => {
  const repeats = repeatedFadedExamples().map(
    ({ file, line, worked, faded }) => `${file}:${line} "${faded.problem.slice(0, 70)}" repeats "${worked.problem.slice(0, 70)}"`,
  );
  assert.deepEqual(repeats, []);
});
