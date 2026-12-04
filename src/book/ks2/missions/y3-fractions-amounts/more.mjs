// "I want to know more" panel for Fractions of an amount (docs/extension-plan.md). Optional; nothing here is needed to pass the mission.
export const MORE = {
  wonder: `<p>I wonder why some amounts share out so neatly. 12 sweets can go into 2, 3, 4 or 6 equal groups with none left over. 7 sweets can only go into 1 group or 7 groups. The number you start with decides which fractions work.</p>`,
  next: {
    'y4-fractions-problems': `you will solve harder puzzles about fractions of an amount.`,
  },
  ks3: [
    { id: 'y7-percent-of', why: `you will find a percentage of an amount, which is a fraction of an amount too.` },
  ],
  everyday: [
    { where: `Shops`, note: `A sign that says half price means you pay half of the usual price.` },
    { where: `Sharing`, note: `If 3 friends share 12 sweets fairly, each gets {frac:1/3} of them, which is 4 sweets.` },
  ],
  puzzle: {
    q: `<p>Pip is thinking of a number. {frac:1/3} of it is 4 more than {frac:1/6} of it. What is Pip&rsquo;s number?</p>`,
    hint: `<p>Try a number you can share into 3 equal groups and also into 6 equal groups, such as 12. Work out {frac:1/3} and {frac:1/6} of it. How far apart are the answers? Is that gap too big or too small?</p>`,
    a: `<p>The number is 24. {frac:1/3} of 24 is 8, and {frac:1/6} of 24 is 4. The two answers are 8 and 4, which are 4 apart. With 12, the answers are 4 and 2, which are only 2 apart, so the number must be bigger than 12. Doubling the number doubles the gap, so 24 gives a gap of 4.</p>`,
  },
};
