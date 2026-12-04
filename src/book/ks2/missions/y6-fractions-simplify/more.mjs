// "I want to know more" panel for Simplify, compare and order fractions (docs/extension-plan.md). Optional; nothing here is needed to pass the mission.
export const MORE = {
  wonder: `<p>I wonder how many fractions fit between {frac:1/3} and {frac:1/2}. You can always find another one in the gap, and then another one in the new gap. The number line never runs out of room.</p>`,
  next: {
    'y6-fractions-add-sub': `add and take away fractions once they share a denominator.`,
    'y6-fractions-mult-div': `multiply and divide fractions, and simplify the answer.`,
    'y6-ratio': `ratios can be simplified in the same way as fractions.`,
  },
  ks3: [
    { id: 'y7-fractions-equiv', why: `you will use equivalent fractions to compare and to calculate.` },
  ],
  everyday: [
    { where: `Cooking`, note: `A recipe might call for {frac:2/4} of a cup, but a cook would say half a cup, which is the same amount in its simplest form.` },
  ],
  puzzle: {
    q: `<p>Take {frac:1/5} and {frac:1/2}. Add the two numbers above the lines (1 + 1) and add the two numbers below the lines (5 + 2) to make a new fraction. Use a common denominator to check whether the new fraction is between {frac:1/5} and {frac:1/2}. Then try the same trick with {frac:1/4} and {frac:2/3}.</p>`,
    hint: `<p>For the first pair, 70 is a good common denominator. For the second pair, think about a number that 4, 3 and the new denominator all go into.</p>`,
    a: `<p>For the first pair the new fraction is {frac:2/7}. Over 70, {frac:1/5} is {frac:14/70}, {frac:2/7} is {frac:20/70} and {frac:1/2} is {frac:35/70}. So {frac:2/7} is between them. For the second pair the new fraction is {frac:3/7}. Over 84, {frac:1/4} is {frac:21/84}, {frac:3/7} is {frac:36/84} and {frac:2/3} is {frac:56/84}. Again the new fraction is between. It worked both times. Try some pairs of your own to see whether it keeps working.</p>`,
  },
};
