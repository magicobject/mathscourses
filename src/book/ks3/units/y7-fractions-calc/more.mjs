// "I want to know more" panel for this unit (plan: docs/extension-plan.md). Optional reading; nothing here is assessed.
export const MORE = {
  deeper: `<p>Dividing by a fraction asks "how many fit?". 6 &divide; {frac:1/2} asks how many halves fit into 6. The answer is 12. So dividing by {frac:1/2} gives the same answer as multiplying by 2. The number 2 is the {term:reciprocal|reciprocal} of {frac:1/2}. This is why you turn the second fraction upside down and multiply.</p>
<p>Multiplying does not always make a number bigger. {frac:1/2} &times; {frac:1/2} = {frac:1/4}, which is smaller than both. Multiply a positive number by a fraction between 0 and 1 and the answer is smaller.</p>
<p>You can cancel before you multiply. In {frac:2/3} &times; {frac:3/4}, the two 3s cancel, because multiplying by 3 and dividing by 3 undo each other, leaving {frac:2/4}, which is {frac:1/2}. The numbers stay small.</p>`,
  next: {
    'y8-ratio-proportion': `sharing in a ratio uses fractions of an amount.`,
    'y8-sample-spaces': `a chance is a fraction of all the possible outcomes.`,
    'y8-fractions-negative': `the same four operations, now with negative fractions.`,
  },
  gcse: [
    { id: 'fractions', why: `the same four operations with harder fractions, then fractions as decimals.` },
  ],
  subjects: [
    { subject: `Cooking`, note: `To halve a recipe that needs {frac:3/4} of a cup of flour, work out {frac:3/4} &divide; 2 = {frac:3/8}.` },
    { subject: `Building`, note: `A 3 metre plank cut into pieces of {frac:3/4} metre gives 4 pieces, because 3 &divide; {frac:3/4} = 4.` },
    { subject: `Music`, note: `In 4/4 time a bar holds one semibreve's worth of music, which is the same as four crotchets. A minim and two crotchets fit: {frac:1/2} + {frac:1/4} + {frac:1/4} = 1.` },
  ],
  puzzle: {
    q: `You eat half of a cake. Then you eat half of what is left. Then half of what is left again. How much of the whole cake have you eaten after 5 steps? Could you ever eat the whole cake this way?`,
    hint: `Draw the cake as a rectangle and shade each piece you eat. How much is left after each step?`,
    a: `You eat {frac:1/2} + {frac:1/4} + {frac:1/8} + {frac:1/16} + {frac:1/32} = {frac:31/32}. What is left each time is {frac:1/2}, {frac:1/4}, {frac:1/8}, {frac:1/16} and {frac:1/32}, and {frac:31/32} + {frac:1/32} = 1. However many steps you take, a small piece is always left. In this story you never eat the whole cake, but you get as close as you like.`,
  },
};
