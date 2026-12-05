// The words of the KS2 counters tool, including "Flip it": no browser needed.
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { describeGroups, flipGroups, flipLabel, describeFlip } from '../public/js/ks2-counters.mjs?m=1';

const TIMES = String.fromCharCode(0xd7);

test('describeGroups gives the sentence and the number sentence, singular for one group', () => {
  assert.equal(describeGroups(7, 8), `7 groups of 8 make 56. That is 7 ${TIMES} 8 = 56.`);
  assert.equal(describeGroups(1, 5), `1 group of 5 make 5. That is 1 ${TIMES} 5 = 5.`);
});

test('flipGroups swaps the two numbers and flipping twice gets back to the start', () => {
  assert.deepEqual(flipGroups({ groups: 7, each: 8 }), { groups: 8, each: 7 });
  assert.deepEqual(flipGroups(flipGroups({ groups: 7, each: 8 })), { groups: 7, each: 8 });
});

test('flipping never changes the total', () => {
  for (let groups = 1; groups <= 12; groups += 1) {
    for (let each = 1; each <= 12; each += 1) {
      const flipped = flipGroups({ groups, each });
      assert.equal(flipped.groups * flipped.each, groups * each);
    }
  }
});

test('the button label says what the flip will give', () => {
  assert.equal(flipLabel({ groups: 7, each: 8 }), 'Flip it: 8 groups of 7');
  assert.equal(flipLabel({ groups: 5, each: 1 }), 'Flip it: 1 group of 5');
});

test('describeFlip says the new sentence and that the total is unchanged', () => {
  assert.equal(describeFlip({ groups: 8, each: 7 }), `Flipped. 8 groups of 7 make 56. That is 8 ${TIMES} 7 = 56. The total is still 56.`);
});
