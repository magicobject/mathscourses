// "I want to know more" panel for Multiply a fraction by a whole number (docs/extension-plan.md). Optional; nothing here is needed to pass the mission.
export const MORE = {
  wonder: `<p>I wonder whether lots of small pieces can add up to something big. One piece of {frac:1/10} is small. But 30 lots of {frac:1/10} make 3 whole ones. Small pieces can add up.</p>`,
  next: {
    'y6-fractions-mult-div': `you will multiply a fraction by another fraction, and divide a fraction by a whole number.`,
  },
  ks3: [
    { id: 'y7-fractions-calc', why: `you will multiply and divide fractions of every kind, including mixed numbers.` },
  ],
  everyday: [
    { where: `Cooking`, note: `To make 3 batches of a recipe that needs {frac:2/3} of a cup of milk, you work out 3 &times; {frac:2/3}, which is 2 cups.` },
  ],
  puzzle: {
    q: `<p>Some lots of {frac:5/6} make a whole number. Work out 1 lot, 2 lots, 3 lots and so on, and write each answer as an improper fraction. Find the first three whole-number answers. How many lots gave each one?</p>`,
    hint: `<p>Make a list: 1 lot is {frac:5/6} and 2 lots is {frac:10/6}. Keep going, and check each one to see whether it is a whole number.</p>`,
    a: `<p>The answers are {frac:5/6}, {frac:10/6}, {frac:15/6}, {frac:20/6}, {frac:25/6} and {frac:30/6}. The last one is 5, so 6 lots give 5. Carrying on, 12 lots give {frac:60/6}, which is 10, and 18 lots give {frac:90/6}, which is 15. The whole-number answers come after 6, 12 and 18 lots. Those are the numbers in the 6 times table, and 6 is the denominator.</p>`,
  },
};
