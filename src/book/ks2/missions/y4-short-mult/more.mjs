// "I want to know more" panel for Short multiplication (docs/extension-plan.md). Optional; nothing here is needed to pass the mission.
export const MORE = {
  wonder: `<p>I wonder if you can multiply using only doubling and adding. To work out 5 &times; 14, double 14 to get 28, and double again to get 56. That is 4 lots of 14. Add one more 14 to make 5 lots: 70. Some people long ago may have multiplied in this way.</p>`,
  next: {
    'y4-md-problems': `you will use multiplying to solve word problems.`,
    'y5-long-mult': `you will multiply by a 2-digit number as well.`,
  },
  ks3: [
    { id: 'y7-written-methods', why: `you will multiply bigger numbers, and numbers with decimals, on paper.` },
  ],
  everyday: [
    { where: `Post`, note: `A parcel firm works out the cost of 8 parcels when each one costs the same.` },
    { where: `Running`, note: `Every lap of a track is the same length, so a runner who does 6 laps covers 6 times that length.` },
  ],
  puzzle: {
    q: `<p>Work out 37 &times; 3. Then, without a new long calculation, work out 37 &times; 6 and 37 &times; 9. What do you notice about your three answers? Can you use your pattern to say what 37 &times; 12 will be?</p>`,
    hint: `<p>6 is 2 lots of 3, and 9 is 3 lots of 3. So you can use your first answer again.</p>`,
    a: `<p>37 &times; 3 = 111, 37 &times; 6 = 222 and 37 &times; 9 = 333. Each answer is one digit written three times. 37 &times; 6 is double 37 &times; 3, and 37 &times; 9 is three lots of it. For 37 &times; 12, think of 12 as 4 lots of 3. That gives 4 lots of 111, which is 444.</p>`,
  },
};
