// Notation lint for the Further Statistics topic pages (docs/further-statistics-plan.md, section 7): distribution
// names are quoted text in the maths shorthand ({m:X sim "Po"(lambda)}, so they are drawn upright as names, not as the
// letters P times o); a test never "accepts" H0 or "proves" anything; s^2 is never given with divisor n.
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { liveFstatsTopicIds, readFstatsPageSource } from './support/fstats-page-source.mjs';

/** Every {m:...} and {md:...} shorthand on a page (they never contain a closing brace). */
const mathOn = (html) => [...html.matchAll(/\{md?:([^}]*)\}/g)].map((m) => m[1]);

/** The notation problems on one page, as readable lines (empty when it is clean). */
export function notationProblems(id, html) {
  const problems = [];
  for (const maths of mathOn(html)) {
    const bare = /(?<!["A-Za-z])(Po|Geo|NB|Exp)\(/.exec(maths);
    if (bare) problems.push(`${id}: {m:${maths}} writes ${bare[1]}( unquoted; write "${bare[1]}"(...)`);
    if (/\bs\^2\s*=\s*frac\([^,]+,\s*n\s*\)/.test(maths)) problems.push(`${id}: {m:${maths}} gives s^2 with divisor n; this course uses n - 1`);
  }
  const text = html.replace(/<[^>]+>/g, ' ');
  if (/\baccept(?:s|ed|ing)?\s+H\s*(?:0|<sub>0)/i.test(html) || /\baccept(?:s|ed|ing)? the null hypothesis/i.test(text)) {
    problems.push(`${id}: never "accept H0" (write "there is not enough evidence to reject H0")`);
  }
  if (/\bprove[sd]?\b/i.test(text.replace(/\bproof\b/gi, ''))) {
    const sentence = /[^.]*\bprove[sd]?\b[^.]*\./i.exec(text)?.[0] ?? '';
    if (/hypothes|test|evidence|significan/i.test(sentence)) problems.push(`${id}: a test never "proves" anything: ${sentence.trim().slice(0, 80)}`);
  }
  return problems;
}

test('the lint catches each slip it is for, and passes the house notation', () => {
  assert.equal(notationProblems('t', '{m:X sim Po(3)}').length, 1);
  assert.equal(notationProblems('t', '{m:Y sim Geo(0.2)}').length, 1);
  assert.equal(notationProblems('t', '{m:s^2=frac(S_(xx), n)}').length, 1);
  assert.equal(notationProblems('t', '<p>So we accept H<sub>0</sub>.</p>').length, 1);
  assert.equal(notationProblems('t', '<p>The test proves that the rate has fallen.</p>').length, 1);
  assert.deepEqual(notationProblems('t', '{m:X sim "Po"(3)} {m:Y sim "Geo"(0.2)} {m:s^2=frac(S_(xx), n-1)} {m:Var(X)=lambda} <p>There is not enough evidence to reject H<sub>0</sub>.</p> <p>The proof of the mean.</p>'), []);
});

test('every live Further Statistics topic page keeps the notation of plan section 7', () => {
  const problems = liveFstatsTopicIds().flatMap((id) => notationProblems(id, readFstatsPageSource(id)));
  assert.deepEqual(problems, [], problems.join('\n'));
});
