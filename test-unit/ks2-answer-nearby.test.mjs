// Two ways a KS2 page prints an answer next to the question that asks for it (docs/course-lessons.md section 1,
// found by the clarity reviews of Dec 2026):
//   1. In a check set, a typed question's key is printed as a whole number in the next question's text.
//   2. A question's text holds both the faded example's last given term and that example's answer, and the question's
//      own key is printed in that faded example too, so the child can copy it (faded "40, 48, ... ?" answer 56, then
//      "Count back in 8s: 64, 56, 48, ..." with key 40). A question that only shares the faded step but has a key the
//      example never prints (faded "32, 36, ... ?" answer 40, then "36, 40, 44, 46: which is wrong?" key 48) is fine.
// Runs on the mission source (src/book/ks2/missions/<id>/page.html), so no build is needed.
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { existsSync, readdirSync, readFileSync } from 'node:fs';

const MISSIONS = new URL('../src/book/ks2/missions/', import.meta.url);
const live = readdirSync(MISSIONS).filter((id) => existsSync(new URL(`${id}/page.html`, MISSIONS))).sort();
const pageOf = (id) => readFileSync(new URL(`${id}/page.html`, MISSIONS), 'utf8').replace(/\r\n/g, '\n');

// The backlog: pages that broke a rule when this test was added (17 Dec 2026). Each entry is "mission qN" (N is the
// question's number on the page, as in its id) and is a fault still to fix. Fix the page, then delete the entry.
// Never add to this list to get a new page through: change the page instead.
// The ceilings below hold the lists to their size: lower a ceiling whenever an entry is deleted.
const BACKLOG_NEXT_QUESTION_CEILING = 30;
const BACKLOG_FADED_STEP_CEILING = 0;
const BACKLOG_NEXT_QUESTION = new Set([
  'y3-fractions-amounts q19', 'y3-fractions-amounts q31', 'y3-fractions-shapes q1',
  'y3-npv-problems q12', 'y4-angles q24', 'y4-counting q9', 'y4-data q6', 'y4-data q32', 'y4-hundredths q1',
  'y4-hundredths q6', 'y4-hundredths q12', 'y5-angle-facts q19', 'y5-angle-facts q31', 'y5-angles-measure q31',
  'y5-convert-units q1', 'y5-factors-primes q26', 'y5-fractions-add-sub q14', 'y5-fractions-compare q10',
  'y5-long-mult q26', 'y5-md-problems q30', 'y5-mixed-improper q24', 'y5-mult-div-10 q2', 'y5-mult-div-10 q24',
  'y5-squares-cubes q17', 'y6-equations q19', 'y6-mean q20', 'y6-negative q9', 'y6-ratio q13', 'y6-ratio q32',
  'y6-scale q26',
]);
const BACKLOG_FADED_STEP = new Set([]);

const plain = (html) => html.replace(/<[^>]+>/g, ' ').replace(/&nbsp;/g, ' ').replace(/&[a-z]+;/g, ' ');
const wholeNumbers = (text) => (plain(text).replace(/(\d),(\d{3})/g, '$1$2').match(/\d+(?:\.\d+)?/g) ?? []);
// Numbers under 10 are left out: a one-digit key turns up in the next question by chance too often to mean anything.
const MIN_NUMBER = 10;
const hasNumber = (text, n) => Number(n) >= MIN_NUMBER && wholeNumbers(text).includes(n);
const qtextOf = (q) => q.match(/<p class="qtext">([\s\S]*?)<\/p>/)?.[1] ?? '';
/** A question's typed keys that are plain numbers. */
const numericKeysOf = (q) => (q.match(/data-answers="([^"]+)"/)?.[1] ?? '').split(';').map((k) => k.trim()).filter((k) => /^\d+(?:\.\d+)?$/.test(k));

/** Every question on the page in order, with its number and the check set (section) it sits in. */
function questionsOf(html) {
  const out = [];
  let number = 0;
  html.split(/<section\b/).forEach((section, sectionIndex) => {
    for (const chunk of section.split('<div class="q"').slice(1)) {
      number += 1;
      out.push({ number, sectionIndex, chunk: chunk.split(/<div class="q"|<\/section>/)[0] });
    }
  });
  return out;
}

/** Each faded example's last number before the gap, the last number of its check-line answer, and every number it prints. */
function fadedSteps(html) {
  return [...html.matchAll(/<div class="worked faded">([\s\S]*?)<details class="check-line">[\s\S]*?<p>([\s\S]*?)<\/p>/g)]
    .map(([, body, answer]) => {
      const given = wholeNumbers(body.match(/<\/h3>\s*<p>([\s\S]*?)<\/p>/)?.[1] ?? '').at(-1);
      const result = wholeNumbers(answer).at(-1);
      return { given, result, printed: wholeNumbers(body).concat(wholeNumbers(answer)) };
    })
    .filter((step) => step.given && step.result && step.given !== step.result);
}

export function nextQuestionFaults(id, html) {
  const faults = [];
  const qs = questionsOf(html);
  qs.forEach((q, i) => {
    const next = qs[i + 1];
    if (!next || next.sectionIndex !== q.sectionIndex || q.chunk.includes('data-type="mc"')) return;
    if (numericKeysOf(q.chunk).some((k) => hasNumber(qtextOf(next.chunk), k))) faults.push(`${id} q${q.number}`);
  });
  return faults;
}

export function fadedStepFaults(id, html) {
  const steps = fadedSteps(html);
  return questionsOf(html)
    .filter((q) => steps.some(({ given, result, printed }) => hasNumber(qtextOf(q.chunk), given) && hasNumber(qtextOf(q.chunk), result)
      && numericKeysOf(q.chunk).some((k) => Number(k) >= MIN_NUMBER && printed.includes(k))))
    .map((q) => `${id} q${q.number}`);
}

const allNext = live.flatMap((id) => nextQuestionFaults(id, pageOf(id)));
const allFaded = live.flatMap((id) => fadedStepFaults(id, pageOf(id)));

test('no typed key is printed in the next question of its check set (backlog pinned)', () => {
  assert.deepEqual(allNext.filter((f) => !BACKLOG_NEXT_QUESTION.has(f)), []);
});

test('no question prints the faded example\'s last given term and its answer with a key that example prints (backlog pinned)', () => {
  assert.deepEqual(allFaded.filter((f) => !BACKLOG_FADED_STEP.has(f)), []);
});

test('the backlogs only shrink: every pinned entry is still a fault (delete it once the page is fixed)', () => {
  assert.ok(BACKLOG_NEXT_QUESTION.size <= BACKLOG_NEXT_QUESTION_CEILING, 'next-question backlog is over its ceiling');
  assert.ok(BACKLOG_FADED_STEP.size <= BACKLOG_FADED_STEP_CEILING, 'faded-step backlog is over its ceiling');
  assert.deepEqual([...BACKLOG_NEXT_QUESTION].filter((f) => !allNext.includes(f)), []);
  assert.deepEqual([...BACKLOG_FADED_STEP].filter((f) => !allFaded.includes(f)), []);
});

test('the checks catch the faults they are for', () => {
  const page = `<section class="ckw"><div class="worked faded"><h3>Now you finish it</h3><p>Count in 8s: 40, 48, &hellip; What comes next?</p>
    <details class="check-line"><summary>Check your answer</summary><p>48 and 8 more is 56.</p></details></div></section>
    <section class="ckw"><div class="q" data-answers="80" data-mode="value"><p class="qtext">Count in 8s: 56, 64, 72, &hellip;</p></div>
    <div class="q" data-answers="88" data-mode="value"><p class="qtext">Count back in 8s: 96, 88, 80, &hellip;</p></div>
    <div class="q" data-answers="40" data-mode="value"><p class="qtext">Count back in 8s: 64, 56, 48, &hellip;</p></div></section>`;
  assert.deepEqual(nextQuestionFaults('demo', page), ['demo q1']);
  assert.deepEqual(fadedStepFaults('demo', page), ['demo q3']);
  // The y3-counting q39 pattern: the question shares the faded step 36 -> 40, but its key 48 is not in the example.
  const sharesStepOnly = `<section class="ckw"><div class="worked faded"><h3>Now you finish it</h3><p>Count in 4s: 32, 36, &hellip; What comes next?</p>
    <details class="check-line"><summary>Check your answer</summary><p>36 and 4 more is 40.</p></details></div></section>
    <section class="ckw"><div class="q" data-answers="48" data-mode="value"><p class="qtext">Counting in 4s goes 36, 40, 44, 46. Which number is wrong? What should it be?</p></div></section>`;
  assert.deepEqual(fadedStepFaults('demo', sharesStepOnly), []);
});
