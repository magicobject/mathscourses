// "I want to know more" panel for Harder equations (docs/extension-plan.md). Optional; nothing here is needed to pass the unit.
export const MORE = {
  deeper: `<p>To clear fractions, multiply both sides by a number that every denominator divides into. Take {nb:{frac:x/2} + {frac:x/3} = 10}. Both 2 and 3 divide into 6, so multiply every term by 6. That gives {nb:3x + 2x = 60}, so {nb:5x = 60} and {nb:x = 12}. Check by putting 12 back: {nb:6 + 4 = 10}.</p>
<p>The same idea works when the unknown is in a denominator. For {nb:{frac:12/x} = 3}, multiply both sides by x to get {nb:12 = 3x}, so {nb:x = 4}. Here x cannot be 0, because you cannot divide by 0. Always ask which values the letter is not allowed to take.</p>`,
  gcse: [
    { id: 'solving-equations', why: 'solving equations with brackets and fractions, and checking the answers.' },
    { id: 'algebraic-fractions', why: 'fractions that have letters in them, treated with the same rules as number fractions.' },
  ],
  subjects: [
    { subject: 'Physics', note: 'When two resistors are connected side by side, the total resistance R is given by {nb:{frac:1/R} = {frac:1/R&#8321;} + {frac:1/R&#8322;}}. Finding an unknown resistor means solving an equation with fractions.' },
    { subject: 'Everyday life', note: 'A bill of 60 pounds is shared equally between x friends, and each pays 12 pounds. That is {nb:{frac:60/x} = 12}, an equation with the unknown in a denominator.' },
    { subject: 'Computing', note: 'A program that solves equations has to check for division by 0 before it divides. It is the same reason a letter in a denominator is not allowed to be 0.' },
  ],
  puzzle: {
    q: 'Look at the equation {nb:3(x + 2) = 3x + k}, where k is a number. For some values of k it has a solution, and for others it has none. Which values of k give no solution? What happens for the other value of k? Can it ever have exactly one solution?',
    hint: 'Expand the bracket first. Then look at what happens to the 3x terms when you take 3x away from both sides.',
    a: 'Expanding gives {nb:3x + 6 = 3x + k}. Taking 3x from both sides leaves {nb:6 = k}, with no x left. If k is 6, this is true whatever x is, so every value of x is a solution. If k is any other number, {nb:6 = k} is false whatever x is, so there is no solution. The equation can never have exactly one solution, because the x terms cancel.',
  },
};
