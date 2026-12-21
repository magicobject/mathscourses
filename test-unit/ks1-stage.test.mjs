// The KS1 stage: the step logic, the preview page's figures, and the readability lint applied to the preview's words.
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { clampStep, starStates, isStepFinished, stepWords, readStep, saveStep, STAGE_KEY } from '../public/js/ks1-stage.mjs';
import { tenFrameSvg } from '../src/book/ks1/preview/figures.mjs';
import { lintLine, allowedWordsFrom } from '../src/book/ks1/lint-lib.mjs';

test('a step number stays inside the page, and nonsense becomes the first step', () => {
  assert.equal(clampStep(2, 5), 2);
  assert.equal(clampStep(-1, 5), 0);
  assert.equal(clampStep(9, 5), 4);
  assert.equal(clampStep(Number.NaN, 5), 0);
  assert.equal(clampStep(1.5, 5), 0);
  assert.equal(clampStep(0, 0), 0);
});

test('the star path has done, now and to-do stars in order', () => {
  assert.deepEqual(starStates(0, [false, false, false]), ['now', 'todo', 'todo']);
  assert.deepEqual(starStates(2, [true, true, false, false]), ['done', 'done', 'now', 'todo']);
  assert.deepEqual(starStates(1, [false, true, false]), ['todo', 'done', 'todo'], 'a step passed with its question unanswered is not lit');
  assert.deepEqual(starStates(1, [true, true, false]), ['done', 'done', 'todo'], 'a finished current step is lit at once');
  assert.equal(stepWords(1, 5, 'Look'), 'Step 2 of 5: Look');
});

test('a step is finished by its last right answer, or by going on past a step with no question', () => {
  assert.equal(isStepFinished(2, 1, true), false, 'moving on does not finish a step that has an unanswered question');
  assert.equal(isStepFinished(2, 2, false), true, 'the last right answer finishes it, even before moving on');
  assert.equal(isStepFinished(0, 0, false), false);
  assert.equal(isStepFinished(0, 0, true), true);
});

test('where the child got to is kept per page, and a broken store is survived', () => {
  const store = new Map();
  const storage = { getItem: (key) => store.get(key) ?? null, setItem: (key, value) => store.set(key, value) };
  saveStep(storage, 'a', 3);
  saveStep(storage, 'b', 1);
  assert.equal(readStep(storage, 'a'), 3);
  assert.equal(readStep(storage, 'b'), 1);
  assert.ok(store.has(STAGE_KEY));
  assert.ok(Number.isNaN(readStep(storage, 'missing')));
  assert.equal(clampStep(readStep(storage, 'missing'), 5), 0);
  const broken = { getItem() { throw new Error('no'); }, setItem() { throw new Error('no'); } };
  assert.doesNotThrow(() => saveStep(broken, 'a', 1));
  assert.ok(Number.isNaN(readStep(broken, 'a')) || readStep(broken, 'a') === 0);
});

test('a ten frame draws exactly the counters it is asked for and says the count in words', () => {
  for (const filled of [0, 6, 10]) {
    const svg = tenFrameSvg(filled);
    assert.equal((svg.match(/ks1-tf-counter/g) ?? []).length, filled);
    assert.equal((svg.match(/ks1-tf-cell/g) ?? []).length, 10);
    assert.match(svg, new RegExp(`with ${filled} counters`));
  }
  assert.throws(() => tenFrameSvg(11));
  assert.match(tenFrameSvg(3, 'x'), /id="x-title"/);
});

const page = readFileSync(new URL('../src/book/ks1/preview/stage-preview.html', import.meta.url), 'utf8');
const allowedWords = allowedWordsFrom(readFileSync(new URL('../docs/ks1-word-list.md', import.meta.url), 'utf8'));
const textsOf = (pattern) => [...page.matchAll(pattern)].map((match) => match[1].replace(/<[^>]+>/g, ' ').replace(/&rsquo;/g, "'").replace(/\s+/g, ' ').trim());

test('every spoken line and question on the preview passes the readability lint', () => {
  const spoken = textsOf(/<p class="say">([\s\S]*?)<\/p>/g);
  const questions = textsOf(/<p class="qtext">([\s\S]*?)<\/p>/g);
  assert.ok(spoken.length >= 5 && questions.length === 1);
  for (const line of spoken) assert.deepEqual(lintLine(line, { year: 1, allowedWords }), [], line);
  for (const line of questions) assert.deepEqual(lintLine(line, { kind: 'qtext', year: 1, allowedWords }), [], line);
});

test('the question does not reuse the number of a picture shown before it (the no-repeat rule)', () => {
  const beforeQuestion = page.slice(0, page.indexOf('class="q"'));
  const shown = [...beforeQuestion.matchAll(/\{ten-frame:(\d+)\}/g)].map((match) => match[1]);
  const asked = [...page.slice(page.indexOf('class="q"')).matchAll(/\{ten-frame:(\d+)\}/g)].map((match) => match[1]);
  for (const count of asked) assert.ok(!shown.includes(count) || count === '10', `question reuses ${count}`);
});

test('the preview page is steps with labels, and every heading is in order', () => {
  const steps = [...page.matchAll(/<section class="ks1-step" data-step-label="([^"]+)"[^>]*>/g)];
  assert.ok(steps.length >= 4);
  assert.equal((page.match(/<h1/g) ?? []).length, 1);
  assert.equal((page.match(/<h2/g) ?? []).length, steps.length);
  assert.doesNotMatch(page, /<h3/);
});
