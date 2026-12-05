// Words for the KS2 "counters in groups" tool. Hand-maintained; pure functions so test-unit can check them without a browser.

// The times sign, written as a character code so this file stays plain ASCII.
const TIMES = String.fromCharCode(0xd7);

export const groupsWord = (groups) => (groups === 1 ? 'group' : 'groups');

// For example: "7 groups of 8 make 56. That is 7 x 8 = 56." (with the real times sign)
export function describeGroups(groups, each) {
  const product = groups * each;
  return `${groups} ${groupsWord(groups)} of ${each} make ${product}. That is ${groups} ${TIMES} ${each} = ${product}.`;
}

// The same counters, regrouped the other way round: 7 groups of 8 becomes 8 groups of 7.
export const flipGroups = ({ groups, each }) => ({ groups: each, each: groups });

// The button's label, naming what pressing it will do.
export const flipLabel = (arrangement) => {
  const flipped = flipGroups(arrangement);
  return `Flip it: ${flipped.groups} ${groupsWord(flipped.groups)} of ${flipped.each}`;
};

// Said after a flip, so a listener hears that the total did not change.
export function describeFlip(after) {
  return `Flipped. ${describeGroups(after.groups, after.each)} The total is still ${after.groups * after.each}.`;
}
