// "I want to know more" panel for Families of equivalent fractions (docs/extension-plan.md). Optional; nothing here is needed to pass the mission.
export const MORE = {
  wonder: `<p>I wonder how many names one fraction can have. Every name comes from multiplying the numerator and the denominator by the same number. You can pick a new number each time, so a fraction has a family that never ends.</p>`,
  next: {
    'y5-fractions-compare': `you will use families of fractions to compare fractions and put them in order.`,
  },
  ks3: [
    { id: 'y7-fractions-equiv', why: `you will find the simplest name in a family and use families to compare fractions.` },
  ],
  everyday: [
    { where: `Cooking`, note: `Two quarters of a cup of flour is the same amount as half a cup, so a cook can use whichever measuring cup is nearest.` },
    { where: `Time`, note: `Fifteen minutes is {frac:15/60} of an hour, which is the same as {frac:1/4} of an hour.` },
  ],
  puzzle: {
    q: `<p>The fraction {frac:3/4} has a family: {frac:6/8}, {frac:9/12} and more. Find the member of the family where the numerator and the denominator add up to 35. Then try to find a member where they add up to 30. What happens, and why?</p>`,
    hint: `<p>Write out the family and add the numerator to the denominator each time. Look at the totals you get. Is there a pattern?</p>`,
    a: `<p>The family goes {frac:3/4}, {frac:6/8}, {frac:9/12}, {frac:12/16}, {frac:15/20}. Adding the numerator and the denominator gives 7, 14, 21, 28 and 35. So the member with a total of 35 is {frac:15/20}. The totals go up in sevens, because every member is 3 lots of something over 4 lots of the same thing, which makes 7 lots of it. 30 is not in the 7 times table, so no member of the family has a total of 30.</p>`,
  },
};
