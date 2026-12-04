// "I want to know more" panel for Mixed numbers and improper fractions (docs/extension-plan.md). Optional; nothing here is needed to pass the mission.
export const MORE = {
  wonder: `<p>I wonder why we need two ways to write the same amount. {frac:7/4} and 1 and {frac:3/4} are exactly the same. A mixed number is easy to picture, because it is some wholes and a bit. An improper fraction is easier to calculate with, because it is all one kind of piece.</p>`,
  next: {
    'y5-fractions-add-sub': `you will add and take away fractions, and write totals bigger than 1 as mixed numbers.`,
    'y5-fractions-mult': `you will multiply fractions by whole numbers and write the answers both ways.`,
  },
  ks3: [
    { id: 'y7-fractions-calc', why: `you will do sums with mixed numbers and improper fractions.` },
  ],
  everyday: [
    { where: `Cooking`, note: `A recipe may need 2 and {frac:1/2} cups of flour. A cook with only a half-cup measure needs {frac:5/2}, which is 5 half-cups.` },
    { where: `Time`, note: `1 and {frac:1/4} hours is the same as {frac:5/4} hours, which is 5 quarter-hours.` },
  ],
  puzzle: {
    q: `<p>Write these mixed numbers as improper fractions: 1 and {frac:1/2}, then 2 and {frac:1/3}, then 3 and {frac:1/4}, then 4 and {frac:1/5}. Look at the numerators. Can you spot a pattern? Use it to predict 5 and {frac:1/6} as an improper fraction. Then check your prediction by changing it in the usual way.</p>`,
    hint: `<p>Find how much each numerator goes up by to get to the next one. Then look at those jumps.</p>`,
    a: `<p>They are {frac:3/2}, {frac:7/3}, {frac:13/4} and {frac:21/5}. The numerators 3, 7, 13 and 21 go up by 4, then 6, then 8. The jumps grow by 2 each time, so the next jump is 10, and the next numerator is 31. So 5 and {frac:1/6} should be {frac:31/6}. Check: 5 &times; 6 = 30, and 30 + 1 = 31. The prediction works.</p>`,
  },
};
