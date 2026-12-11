// Integrating with partial fractions, exam question 3(a): the question says "Type A and B in that order, like 4,9",
// so the bare pair "1,-1" typed in exactly that format must be marked right, even though the key lists it only as
// "A=1,B=-1" and "(1,-1)". The swapped pair and a lost sign must still be refused.
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { join } from 'node:path';
import { matches, splitList } from '../public/js/book-answer.mjs';

const PAGE = join(import.meta.dirname, '..', 'src', 'pages', 'courses', 'a-level', 'integration-fractions.html');

function examPartA() {
  const html = readFileSync(PAGE, 'utf8');
  const question = html
    .split(/(?=<div class="q")/)
    .find((part) => part.includes('Find the numbers A and B such that') && part.includes('like 4,9'));
  assert.ok(question, 'exam question 3(a) is on the page');
  const attrs = /^<div class="q"([^>]*)>/.exec(question)?.[1] ?? '';
  const answers = splitList(/data-answers="([^"]*)"/.exec(attrs)?.[1]);
  const mode = /data-mode="([^"]*)"/.exec(attrs)?.[1] ?? 'value';
  return { answers, mode };
}

test('integration-fractions exam 3(a) accepts A and B typed in the format the question asks for', () => {
  const { answers, mode } = examPartA();
  for (const typed of ['1,-1', '1, -1']) assert.ok(matches(typed, answers, mode), `${typed} should be accepted`);
});

test('integration-fractions exam 3(a) still refuses the pair swapped or with a sign lost', () => {
  const { answers, mode } = examPartA();
  for (const typed of ['-1,1', '1,1', '-1,-1']) assert.ok(!matches(typed, answers, mode), `${typed} should be refused`);
});
