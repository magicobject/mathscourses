// Units on worked results (docs/alevel-mechanics-plan.md, section 7: "Units appear on every quantity ... until the
// notation m s^-1 has been taught"). A worked result that is a force must say so: `{m:R=14*9.8=137.2}` with no unit
// reads as a bare number.
//
// The rule, kept narrow so it has no false hits: in a Mechanics topic page, a maths span whose left-hand side is a
// force letter (R, T, W, F, P or D, with or without a subscript, or `mu R`) and whose last part, after the final "=",
// is a plain number or a sum of plain numbers (`{m:LETTER=...=NUMBER}`, `{m:LETTER=NUMBER}`, `{m:W=25*9.8}`) must be
// followed, within a few characters, by a unit: "N", "newton" or "newtons" (or "seconds", because T is also a time on the graphs page). Spans whose last part holds a letter
// (`{m:T=m_B g}`, `{m:F=ma}`, `{m:F=P-1500}`) are formulas, not results, and are not checked. A question's own wording
// (`<p class="qtext">`) and its answer options are not checked: that wording is fixed.
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { TOPICS } from '../src/book/mech/topics.mjs';
import { readMechPageSource } from './support/mech-page-source.mjs';

const FORCE_LETTER = '[RTWFPD](?:_\\{?\\w+\\}?)?';
const PLAIN_NUMBER_SUM = '[\\d.\\s+\\-*/()]*\\d[\\d.\\s+\\-*/()]*';
const FORCE_RESULT = new RegExp(`^(?:mu )?${FORCE_LETTER}=(?:[^{}=]*=)*${PLAIN_NUMBER_SUM}$`);
const FORCE_UNIT_NEXT = /^\s*(?:N\b|newtons?\b|seconds?\b)/; // "seconds": T is also a time (a period) on the graphs page
const LOOK_AHEAD_CHARACTERS = 12;

/** The character ranges of the question wording and options, which the rule does not check. */
function fixedWordingRanges(source) {
  return [...source.matchAll(/<p class="qtext">[\s\S]*?<\/p>|<ul class="options">[\s\S]*?<\/ul>/g)].map((match) => [match.index, match.index + match[0].length]);
}

/** Every force result written without a unit, as short quotations to read in the failure message. */
export function forceResultsWithoutUnit(source) {
  const fixed = fixedWordingRanges(source);
  const problems = [];
  for (const match of source.matchAll(/\{m:([^{}]*)\}/g)) {
    if (fixed.some(([start, end]) => match.index >= start && match.index < end)) continue;
    if (!FORCE_RESULT.test(match[1].replace(/~=/g, '='))) continue;
    const next = source.slice(match.index + match[0].length, match.index + match[0].length + LOOK_AHEAD_CHARACTERS);
    if (!FORCE_UNIT_NEXT.test(next)) problems.push(`${match[0]} then "${next.replace(/\s+/g, ' ')}"`);
  }
  return problems;
}

test('the checker flags a force result with no unit, and accepts one with a unit or a formula', () => {
  assert.equal(forceResultsWithoutUnit('<li>so {m:R=14*9.8=137.2}. Next</li>').length, 1);
  assert.equal(forceResultsWithoutUnit('<li>so {m:T=29.4} and more</li>').length, 1);
  assert.equal(forceResultsWithoutUnit('<li>so {m:W=25*9.8}.</li>').length, 1);
  assert.equal(forceResultsWithoutUnit('<li>so {m:F=mu R=0.2*137.2=27.44} N.</li>').length, 0);
  assert.equal(forceResultsWithoutUnit('<li>so {m:R_A=45} newtons.</li>').length, 0);
  assert.equal(forceResultsWithoutUnit('<li>{m:T=m_B g} and {m:F=ma} and {m:F=P-1500} and {m:a=2.5} and {m:Tension=4}</li>').length, 0);
  assert.equal(forceResultsWithoutUnit('<p class="qtext">A force {m:P=12} acts.</p>').length, 0);
});

for (const topic of TOPICS) {
  test(`${topic.id}: every worked force result carries its unit`, () => {
    assert.deepEqual(forceResultsWithoutUnit(readMechPageSource(topic.id)), []);
  });
}
