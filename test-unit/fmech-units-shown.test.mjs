// Units on worked results (docs/further-mechanics-plan.md, section 7: units as A-level Mechanics section 7a). A worked
// force, impulse, energy, power or angular-speed result must carry its unit: {m:I=2*3=6} with no unit reads as a bare
// number. The rule is A-level Mechanics' (test-unit/mech-units-shown.test.mjs), extended to the new quantities, and
// kept as narrow, so it has no false hits:
//   a maths span whose left-hand side is one of the letters below (with or without a subscript) and whose last part,
//   after the final "=", is a plain number or a sum of plain numbers must be followed, within a few characters, by its
//   unit. Spans whose last part holds a letter are formulas, not results. A question's own wording and its answer
//   options are not checked: that wording is fixed.
// P is power in this course (plan section 7), not a force, so it needs watts.
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { liveFmechTopicIds, readFmechPageSource } from './support/fmech-page-source.mjs';

const PLAIN_NUMBER_SUM = '[\\d.\\s+\\-*/()]*\\d[\\d.\\s+\\-*/()]*';
const SUBSCRIPT = '(?:_\\{?\\w+\\}?|_\\(\\w+\\))?';
/** Each quantity: the left-hand sides it has, and the units that may follow its result. */
const QUANTITIES = [
  { name: 'force', left: `(?:mu )?[RTFD]${SUBSCRIPT}`, unit: /^\s*(?:N\b|newtons?\b)/ },
  { name: 'impulse', left: `I${SUBSCRIPT}`, unit: /^\s*(?:N s\b|newton seconds?\b)/ },
  { name: 'energy', left: `(?:"?(?:KE|GPE|EPE)"?)${SUBSCRIPT}`, unit: /^\s*(?:J\b|joules?\b|kJ\b)/ },
  { name: 'power', left: `P${SUBSCRIPT}`, unit: /^\s*(?:W\b|watts?\b|kW\b|kilowatts?\b)/ },
  { name: 'angular speed', left: `omega${SUBSCRIPT}`, unit: /^\s*(?:rad s|radians per second\b)/ },
];
const LOOK_AHEAD_CHARACTERS = 24;

function fixedWordingRanges(source) {
  return [...source.matchAll(/<p class="qtext">[\s\S]*?<\/p>|<ul class="options">[\s\S]*?<\/ul>/g)].map((match) => [match.index, match.index + match[0].length]);
}

/** Every result of one of the quantities written without its unit, as short quotations to read in the failure message. */
export function resultsWithoutUnit(source) {
  const fixed = fixedWordingRanges(source);
  const problems = [];
  for (const match of source.matchAll(/\{m:([^{}]*)\}/g)) {
    if (fixed.some(([start, end]) => match.index >= start && match.index < end)) continue;
    const maths = match[1].replace(/~=/g, '=');
    const quantity = QUANTITIES.find(({ left }) => new RegExp(`^${left}=(?:[^{}=]*=)*${PLAIN_NUMBER_SUM}$`).test(maths));
    if (!quantity) continue;
    const next = source.slice(match.index + match[0].length, match.index + match[0].length + LOOK_AHEAD_CHARACTERS);
    if (!quantity.unit.test(next)) problems.push(`${quantity.name}: ${match[0]} then "${next.replace(/\s+/g, ' ')}"`);
  }
  return problems;
}

test('the checker flags a result with no unit, for every quantity, and accepts one with its unit or a formula', () => {
  assert.equal(resultsWithoutUnit('<li>so {m:R=14*9.8=137.2}. Next</li>').length, 1);
  assert.equal(resultsWithoutUnit('<li>so {m:I=2*3=6}. Next</li>').length, 1);
  assert.equal(resultsWithoutUnit('<li>so {m:KE=frac(1,2)*4*9} is not a plain sum</li>').length, 0);
  assert.equal(resultsWithoutUnit('<li>so {m:"KE"=18}. Next</li>').length, 1);
  assert.equal(resultsWithoutUnit('<li>so {m:P=600*12=7200}. Next</li>').length, 1);
  assert.equal(resultsWithoutUnit('<li>so {m:omega=3}. Next</li>').length, 1);
  assert.equal(resultsWithoutUnit('<li>so {m:I=6} N s, then {m:KE=18} J, {m:P=7200} W, {m:omega=3} radians per second and {m:T=20} N.</li>').length, 0);
  assert.equal(resultsWithoutUnit('<li>{m:P=Fv} and {m:I=mv-mu} and {m:T=frac(lambda x, l)}</li>').length, 0);
  assert.equal(resultsWithoutUnit('<p class="qtext">An impulse {m:I=6} acts.</p>').length, 0);
});

test('every live Further Mechanics topic page carries the unit of every worked result', () => {
  const problems = liveFmechTopicIds().flatMap((id) => resultsWithoutUnit(readFmechPageSource(id)).map((problem) => `${id}: ${problem}`));
  assert.deepEqual(problems, [], problems.join('\n'));
});
