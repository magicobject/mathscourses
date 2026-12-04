// "I want to know more" panel for Mental strategies and estimation (docs/extension-plan.md). Optional; nothing here is needed to pass the mission.
export const MORE = {
  wonder: `<p>I wonder how to add up a long list of numbers in your head. A famous story says a clever schoolboy called Carl Gauss added 1 to 100 very quickly by spotting pairs. You can use the same trick.</p>`,
  next: {
    'y6-order-operations': `the rules for working out a calculation with more than one operation.`,
    'y6-mean': `use your mental methods to find an average.`,
  },
  ks3: [
    { id: 'y7-rounding-estimating', why: `you will use estimates to check that an answer is sensible.` },
  ],
  everyday: [
    { where: `Shopping`, note: `You can round each price to the nearest pound to see roughly how much your basket costs.` },
  ],
  puzzle: {
    q: `<p>Add up all the whole numbers from 1 to 30: 1 + 2 + 3 + &hellip; + 30. Try not to add them one at a time.</p>`,
    hint: `<p>Pair the first number with the last, then the second with the second last. What does each pair add up to? How many pairs are there?</p>`,
    a: `<p>1 + 30 = 31, 2 + 29 = 31, 3 + 28 = 31, and every pair makes 31. There are 15 pairs, because 30 numbers make 15 pairs. So the total is 15 &times; 31 = 465.</p>`,
  },
};
