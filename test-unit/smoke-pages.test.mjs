// The smoke set's list of pages (test/support/smoke-pages.mjs) against the list of applications
// (scripts/site-apps.mjs) and the built site. Run with: node --test test-unit/smoke-pages.test.mjs (after a build).
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { existsSync, readFileSync } from 'node:fs';
import { ALL_APP_IDS, appOfBuiltPath, appsOfSpec, appsOfTest } from '../scripts/site-apps.mjs';
import { SMOKE_SETS } from '../test/support/smoke-pages.mjs';

/** `/courses/ks2/` is public/courses/ks2/index.html; `/` is public/index.html. */
const builtPathOf = (path) => (path.endsWith('/') ? `${path.slice(1)}index.html` : path.slice(1));
const pagesOf = (smokeSet) => [smokeSet.home, ...(smokeSet.topic ? [smokeSet.topic] : []), ...smokeSet.otherPages];

test('every application has a smoke set, and only applications do: a new course cannot be left out', () => {
  assert.deepEqual(SMOKE_SETS.map((smokeSet) => smokeSet.app).sort(), [...ALL_APP_IDS].sort());
});

test('every smoke page exists in the built site and belongs to the application it is listed under', () => {
  for (const smokeSet of SMOKE_SETS) for (const path of pagesOf(smokeSet)) {
    assert.ok(existsSync(`public/${builtPathOf(path)}`), `${path} (smoke page of ${smokeSet.app}) is not in the built site: run npm run build, or pick another page`);
    assert.equal(appOfBuiltPath(builtPathOf(path)), smokeSet.app, `${path} is listed under ${smokeSet.app}`);
  }
});

test('every course has a page with a typed-answer question and a word to search for', () => {
  for (const smokeSet of SMOKE_SETS.filter((candidate) => candidate.home.startsWith('/courses/') && !candidate.topicPending)) {
    assert.ok(smokeSet.topic, `${smokeSet.app} has no topic page`);
    assert.ok(smokeSet.searchFor, `${smokeSet.app} has no word to search for`);
    assert.match(readFileSync(`public/${builtPathOf(smokeSet.topic)}`, 'utf8'), /class="q"[^>]*data-answers="[^"]+"[^>]*data-mode="value"/, `${smokeSet.topic} has no typed-answer question`);
  }
});

test("the CI gate ties each course's smoke tests to that course by the page in the title", () => {
  const spec = appsOfSpec('smoke.spec.ts', readFileSync('test/smoke.spec.ts', 'utf8'));
  for (const smokeSet of SMOKE_SETS.filter((candidate) => candidate.app !== 'site')) {
    const apps = appsOfTest({ titlePath: `${smokeSet.home} loads with one heading, no errors and nothing fetched from another site`, tags: ['@smoke'] }, spec);
    assert.deepEqual([...apps], [smokeSet.app]);
  }
});

test('every smoke test is tagged @smoke, so the set can be run on its own', () => {
  const specText = readFileSync('test/smoke.spec.ts', 'utf8');
  const tests = [...specText.matchAll(/\btest\((?:`[^`]*`|'[^']*'), ([A-Za-z{][^,]*),/g)].map((found) => found[1]);
  assert.ok(tests.length >= 8, 'the spec has its kinds of test');
  for (const secondArgument of tests) assert.equal(secondArgument, 'SMOKE');
});
