// "I want to know more" panel for this unit (plan: docs/extension-plan.md). Optional reading; nothing here is assessed.
export const MORE = {
  deeper: `<p>Why is a negative times a negative positive? Look at a pattern. 3 &times; (&minus;2) = &minus;6, 2 &times; (&minus;2) = &minus;4, 1 &times; (&minus;2) = &minus;2 and 0 &times; (&minus;2) = 0. The answers go up by 2 each time. The next one in the pattern is (&minus;1) &times; (&minus;2) = 2.</p>
<p>Subtracting a negative number is the same as adding. Think of the gap between two temperatures. From &minus;4 degrees up to 3 degrees is a gap of 7, and 3 &minus; (&minus;4) = 7.</p>
<p>Division follows the same sign rules as multiplication, because dividing undoes multiplying.</p>`,
  next: {
    'y7-simplify': `letters can stand for negative numbers too, so the same rules work in algebra.`,
    'y8-expand': `multiplying out brackets with negative numbers uses the multiplication rules.`,
    'y8-fractions-negative': `the same rules, now with negative fractions and decimals.`,
  },
  gcse: [
    { id: 'negative-numbers', why: `the same rules in longer calculations and in problems.` },
  ],
  subjects: [
    { subject: `Science`, note: `Temperatures can fall below zero. From 5 degrees to &minus;3 degrees is a fall of 8 degrees.` },
    { subject: `Money`, note: `An overdrawn bank account has a negative balance. Spend 15 pounds more from &minus;20 pounds and the balance is &minus;35 pounds.` },
    { subject: `Geography`, note: `Some land is below sea level, so its height is a negative number.` },
  ],
  puzzle: {
    q: `Multiply a list of negative numbers together, such as &minus;1 &times; &minus;1 &times; &minus;1. Is the answer positive or negative? Try 2, 3, 4 and 5 negative numbers. What is the rule? Does it matter which negative numbers you use?`,
    hint: `Multiply two at a time and write down the sign after each step.`,
    a: `With 2 negative numbers the answer is positive, with 3 it is negative, with 4 it is positive and with 5 it is negative. Each new negative number flips the sign. So an even number of negative numbers gives a positive answer and an odd number gives a negative answer. The sizes of the numbers do not matter, only how many are negative.`,
  },
};
