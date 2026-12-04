// "I want to know more" panel for Counting in 6s, 7s, 9s, 25s and 1000s (docs/extension-plan.md). Optional; nothing here is needed to pass the mission.
export const MORE = {
  wonder: `<p>I wonder what happens if you keep counting back in 7s after you reach 0. The count does not have to end at 0. The numbers carry on below it. You will meet them in the next mission.</p>`,
  next: {
    'y4-negative': `counting back goes past 0 and into numbers below zero.`,
    'y4-tables-to-12': `counting in steps is the start of the times tables.`,
  },
  ks3: [
    { id: 'y7-factors-primes', why: `the numbers in a count are called multiples, and you will look at the ones that two counts share.` },
  ],
  everyday: [
    { where: `Shops`, note: `Eggs, cans and rolls come in packs of 6, so counting in 6s tells you how many are in 4 packs.` },
    { where: `Calendars`, note: `If today is the 3rd, the same day next week is the 10th. Counting in 7s finds it.` },
  ],
  puzzle: {
    q: `<p>Pip counts in 4s from 0. Dot counts in 6s from 0. They both say 12. Write out both counts up to 60. Which numbers do they both say? What do you notice about the gaps between those numbers?</p>`,
    hint: `<p>Write the two counts one above the other. Then look for the numbers that are in both lists.</p>`,
    a: `<p>Pip says 4, 8, 12, 16, 20, 24, 28, 32, 36, 40, 44, 48, 52, 56, 60. Dot says 6, 12, 18, 24, 30, 36, 42, 48, 54, 60. They both say 12, 24, 36, 48 and 60. The gaps between these numbers are all 12. That is because 12 is 3 jumps of 4 and also 2 jumps of 6, so both counts land on it together again and again. Numbers that are in both counts are called common multiples of 4 and 6.</p>`,
  },
};
