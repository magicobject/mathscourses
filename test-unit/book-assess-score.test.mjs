import { test } from 'node:test';
import assert from 'node:assert/strict';
import { skillState, flaggedSkillKeys, THRESHOLDS, isWrong } from '../public/js/book-assess-score.mjs';

const o = (code, r = 0) => ({ r, d: '2026-12-17', k: 'topic', o: code });
const states = (...codes) => skillState(codes.map((c) => o(c)));

test('AC9: the table of short outcome lists', () => {
  assert.equal(states(), 'notTried');
  assert.equal(states('skip'), 'notTried');
  assert.equal(states('skip', 'skip'), 'notTried');
  assert.equal(states('right'), 'secure');
  assert.equal(states('right', 'right'), 'secure');
  assert.equal(states('skip', 'right'), 'secure');
  assert.equal(states('right', 'skip'), 'secure');
  assert.equal(states('careless'), 'tryOnceMore');
  assert.equal(states('method'), 'tryOnceMore');
  assert.equal(states('careless', 'skip'), 'tryOnceMore');
  assert.equal(states('careless', 'careless'), 'tryOnceMore');
  assert.equal(states('careless', 'right'), 'secure');
  assert.equal(states('method', 'right'), 'secure');
  assert.equal(states('right', 'method'), 'tryOnceMore');
  assert.equal(states('method', 'method'), 'lookAgain');
  assert.equal(states('careless', 'method'), 'lookAgain');
  assert.equal(states('method', 'careless'), 'lookAgain');
  assert.equal(states('earlier', 'earlier', 'right'), 'lookAgain');
  assert.equal(states('unknown', 'unknown'), 'lookAgain');
  assert.equal(states('unknown', 'unknown', 'right'), 'lookAgain');
});

test('AC9: one careless answer never flags, and two careless answers alone do not either', () => {
  assert.notEqual(states('careless'), 'lookAgain');
  assert.notEqual(states('careless', 'careless'), 'lookAgain');
  assert.notEqual(states('right', 'careless', 'right', 'careless'), 'lookAgain');
});

test('AC9: a skip never flags and a skill with no right answer is never secure', () => {
  const codes = ['right', 'careless', 'method', 'earlier', 'unknown', 'skip'];
  const everyList = [[]];
  for (let length = 1; length <= 4; length += 1) {
    const next = [];
    for (const list of everyList.filter((l) => l.length === length - 1)) {
      for (const code of codes) next.push([...list, code]);
    }
    everyList.push(...next);
  }
  assert.ok(everyList.length > 1500);
  for (const list of everyList) {
    const state = skillState(list.map((c) => o(c)));
    assert.ok(['lookAgain', 'secure', 'tryOnceMore', 'notTried'].includes(state), `exactly one state for ${list}`);
    if (state === 'secure') assert.ok(list.includes('right'), `secure needs a right answer: ${list}`);
    if (state === 'lookAgain') {
      const wrong = list.filter(isWrong);
      assert.ok(wrong.length >= 2 && wrong.some((c) => c !== 'careless'), `flag needs evidence: ${list}`);
    }
    // removing every skip never changes the state
    const withoutSkips = list.filter((c) => c !== 'skip');
    assert.equal(skillState(withoutSkips.map((c) => o(c))), state, `skips are ignored: ${list}`);
  }
});

test('AC9: a retake does not inherit an earlier run\'s slips', () => {
  const list = [o('method', 0), o('method', 0), o('right', 1)];
  assert.equal(skillState(list), 'secure');
  const retakeSkipped = [o('method', 0), o('method', 0), o('skip', 1)];
  assert.equal(skillState(retakeSkipped), 'notTried');
});

test('AC10: changing a threshold changes the result for the same stored data, with no migration', () => {
  const list = [o('method'), o('method')];
  assert.equal(skillState(list), 'lookAgain');
  assert.equal(skillState(list, { ...THRESHOLDS, lookAgainWrongAnswers: 3 }), 'tryOnceMore');
  assert.equal(skillState([o('method'), o('method'), o('method')], { ...THRESHOLDS, lookAgainWrongAnswers: 3 }), 'lookAgain');
});

test('thresholds are frozen so no page can change them in passing', () => {
  assert.ok(Object.isFrozen(THRESHOLDS));
  assert.equal(THRESHOLDS.lookAgainWrongAnswers, 2);
});

test('flaggedSkillKeys uses each skill\'s latest run and hides Higher skills from Foundation', () => {
  const skills = {
    'fractions#a': [o('method', 0), o('method', 0)],
    'fractions#b': [o('method', 0), o('method', 0), o('right', 1)],
    'fractions#h': [o('method', 0), o('method', 0)],
  };
  const tierOf = { 'fractions#a': 'F', 'fractions#b': 'F', 'fractions#h': 'H' };
  assert.deepEqual(flaggedSkillKeys(skills, tierOf, 'F'), ['fractions#a']);
  assert.deepEqual(flaggedSkillKeys(skills, tierOf, 'H'), ['fractions#a', 'fractions#h']);
});
