// "I want to know more" panel for Adding and subtracting fractions (docs/extension-plan.md). Optional; nothing here is needed to pass the mission.
export const MORE = {
  wonder: `<p>I wonder how many ways there are to split one whole into pieces. Cut it into 7 equal pieces and you can give out the pieces in lots of different ways. Each way is a different sum, but every one of them has to use all 7 sevenths to make 1 whole.</p>`,
  next: {
    'y5-mixed-improper': `you will write amounts bigger than 1 whole as mixed numbers and improper fractions.`,
  },
  ks3: [
    { id: 'y7-fractions-calc', why: `you will add and take away fractions with different denominators.` },
  ],
  everyday: [
    { where: `Baking`, note: `A recipe might use {frac:3/8} of a bag of flour for one cake and {frac:2/8} for another, which is {frac:5/8} of the bag in all.` },
    { where: `Pizza`, note: `If you eat {frac:2/8} of a pizza and a friend eats {frac:3/8}, you can see how much is left by thinking of 8 slices.` },
  ],
  puzzle: {
    q: `<p>Pip wants three different fractions that all have 7 as the denominator and add up to exactly 1 whole. Every numerator must be 1 or more. Which three fractions could Pip use? Is there more than one set of three?</p>`,
    hint: `<p>The three numerators must all be different and add up to 7. What is the smallest total that three different numerators can make?</p>`,
    a: `<p>The three numerators need to add up to 7. The smallest total three different numerators can make is 1 + 2 + 3 = 6, which is 1 too small. To make 7, change the 3 into a 4. So {frac:1/7} + {frac:2/7} + {frac:4/7} = {frac:7/7}, which is 1 whole. Any other choice makes a total that is too big or has a numerator that repeats, so this is the only set.</p>`,
  },
};
