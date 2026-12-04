// "I want to know more" panel for Add and subtract fractions (docs/extension-plan.md). Optional; nothing here is needed to pass the mission.
export const MORE = {
  wonder: `<p>I wonder how you can add fractions when the pieces are different sizes. You cannot count a half and a quarter together until you cut them into pieces of the same size. Cut the half into two quarters and then you can count them.</p>`,
  next: {
    'y6-fractions-add-sub': `you will add and take away fractions when neither denominator goes into the other.`,
  },
  ks3: [
    { id: 'y7-fractions-calc', why: `you will add fractions with any denominators, and work with mixed numbers too.` },
  ],
  everyday: [
    { where: `Music`, note: `A semibreve is a whole bar. A minim is {frac:1/2} of it and a crotchet is {frac:1/4} of it. A minim and two crotchets add up to {frac:1/2} + {frac:1/4} + {frac:1/4} = 1 whole bar.` },
    { where: `Cooking`, note: `If a recipe needs {frac:1/2} cup of milk and then {frac:1/4} cup more, you need {frac:3/4} cup in all.` },
  ],
  puzzle: {
    q: `<p>Pip stands at 0 on a number line. On each move, Pip may either add {frac:3/8} or take away {frac:1/8}. What is the fewest number of moves Pip needs to land exactly on 1 whole? Then find the fewest moves to land exactly on {frac:1/2}.</p>`,
    hint: `<p>Count in eighths. For each target, think about how many lots of 3 eighths to add, and then how many single eighths to take away.</p>`,
    a: `<p>Write 1 as {frac:8/8}. Adding {frac:3/8} three times reaches {frac:9/8}, which is one eighth too far. Taking away {frac:1/8} once then lands exactly on 1. That is 4 moves. It cannot be done in fewer: 3 moves can only reach {frac:9/8}, {frac:5/8}, {frac:1/8} or a number below zero, 2 moves can only reach {frac:6/8}, {frac:2/8} or a number below zero, and 1 move reaches {frac:3/8} or a number below zero. For {frac:1/2}, write it as {frac:4/8}. Adding {frac:3/8} twice reaches {frac:6/8}, and taking away {frac:1/8} twice lands on {frac:4/8}. That is 4 moves again, and the same check shows that nothing shorter works.</p>`,
  },
};
