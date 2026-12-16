// Notation lint for the Further Mechanics topic pages (docs/further-mechanics-plan.md, sections 7 and 8):
//  - never "centrifugal" (the resultant towards the centre is the only force story);
//  - W is never work (it is a weight in A-level Mechanics) and p is never momentum (P is power): no {m:W=...} with a
//    "work" nearby, no {m:p=mv};
//  - on the two simple harmonic motion pages the letter a is the amplitude only: acceleration is never {m:a=...};
//  - no question mixes the modulus lambda and the stiffness k;
//  - the banned words "just", "simply", "easy", "obviously", "clearly", and "top and bottom" for a fraction.
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { liveFmechTopicIds, readFmechPageSource } from './support/fmech-page-source.mjs';

const SHM_PAGES = new Set(['simple-harmonic-motion', 'oscillating-springs']);
const mathOn = (html) => [...html.matchAll(/\{md?:([^}]*)\}/g)].map((m) => m[1]);
const textOf = (html) => html.replace(/\{md?:[^}]*\}/g, ' ').replace(/<[^>]+>/g, ' ').replace(/\s+/g, ' ');

/** The notation problems on one page, as readable lines (empty when it is clean). */
export function notationProblems(id, html) {
  const problems = [];
  const text = textOf(html);
  if (/centrifugal/i.test(text)) problems.push(`${id}: never "centrifugal"`);
  for (const maths of mathOn(html)) {
    if (/^\s*p\s*=\s*m\s*v\b/.test(maths)) problems.push(`${id}: {m:${maths}}: momentum is written m v, never p`);
    if (SHM_PAGES.has(id) && /(?:^|[^A-Za-z_])a\s*=/.test(maths)) problems.push(`${id}: {m:${maths}}: a is the amplitude on this page; write acceleration as the second derivative`);
  }
  for (const match of html.matchAll(/\{m:W\s*=[^}]*\}/g)) {
    const around = html.slice(Math.max(0, match.index - 60), match.index).toLowerCase();
    if (/work/.test(around)) problems.push(`${id}: ${match[0]}: W is a weight, never the work done`);
  }
  for (const question of html.match(/<div class="q"[\s\S]*?<\/ol>/g) ?? []) {
    const maths = mathOn(question).join(' ').replace(/"[^"]*"/g, ' '); // quoted text (units such as "kg") is not a letter
    if (/\blambda\b/.test(maths) && /(?<![A-Za-z_])k/.test(maths)) problems.push(`${id}: a question mixes lambda and k`);
  }
  // The only allowed uses of "just" are the exact titles of the "Just enough of" boxes (owner decision 15 Dec 2026): resolving forces, weight down a slope and friction, and radians (and a quotation of either title), nowhere else.
  const textWithoutBoxTitle = text.replace(/Just enough of (?:resolving forces|weight down a slope and friction|limiting friction|radians|the moment of a force|the sum to infinity)/g, ' ');
  const banned = /\b(just|simply|easy|easily|obviously|clearly)\b/i.exec(textWithoutBoxTitle);
  if (banned) problems.push(`${id}: the word "${banned[1]}"`);
  if (/\btop and bottom\b/i.test(text)) problems.push(`${id}: "top and bottom": write numerator and denominator`);
  return problems;
}

test('the lint catches each slip it is for, and passes the house notation', () => {
  assert.equal(notationProblems('t', '<p>The centrifugal force pushes it out.</p>').length, 1);
  assert.equal(notationProblems('t', '{m:p=mv}').length, 1);
  assert.equal(notationProblems('t', '<p>The work done is {m:W=Fd}.</p>').length, 1);
  assert.equal(notationProblems('simple-harmonic-motion', '{m:a=-omega^2 x}').length, 1);
  assert.equal(notationProblems('t', '<div class="q"><p class="qtext">{m:T=frac(lambda x, l)} and {m:T=kx}</p><ol class="ladder"><li>h</li></ol></div>').length, 1);
  assert.equal(notationProblems('t', '<p>This is simply the area.</p>').length, 1);
  assert.equal(notationProblems('t', '<p>This is just the area.</p>').length, 1);
  assert.equal(notationProblems('t', '<p>Just enough of the forces.</p>').length, 1);
  assert.equal(notationProblems('t', '<p><b>Just enough of resolving forces.</b> A force has two parts.</p>').length, 0);
  assert.equal(notationProblems('t', '<p><b>Just enough of weight down a slope and friction.</b> A weight has two parts.</p>').length, 0);
  assert.equal(notationProblems('t', '<p><b>Just enough of radians.</b> An angle has a size.</p>').length, 0);
  assert.equal(notationProblems('t', '<p><b>Just enough of the moment of a force.</b> A force has a moment.</p>').length, 0);
  assert.equal(notationProblems('t', '<p>Just enough of the slope.</p>').length, 1);
  assert.equal(notationProblems('t', '<p>Multiply top and bottom by 2.</p>').length, 1);
  assert.deepEqual(notationProblems('simple-harmonic-motion', '<p>The resultant force towards the centre.</p> {m:mv} {m:W=mg} {m:frac(d^2x, dt^2)=-omega^2 x} {m:v^2=omega^2(a^2-x^2)} <div class="q"><p class="qtext">{m:T=kx}</p><ol class="ladder"><li>h</li></ol></div>'), []);
});

test('every live Further Mechanics topic page keeps the notation of plan section 7', () => {
  const problems = liveFmechTopicIds().flatMap((id) => notationProblems(id, readFmechPageSource(id)));
  assert.deepEqual(problems, [], problems.join('\n'));
});
