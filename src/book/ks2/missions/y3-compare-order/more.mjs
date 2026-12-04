// "I want to know more" panel for Compare and order to 1000 (docs/extension-plan.md). Optional; nothing here is needed to pass the mission.
export const MORE = {
  wonder: `<p>I wonder why we look at the hundreds digit first when we compare. A dictionary works in a similar way. To put words in order you look at the first letter first, and you only look at the next letter if the first letters match. Numbers work like that too: hundreds first, then tens, then ones.</p>`,
  next: {
    'y3-npv-problems': `you will use comparing and ordering to solve number puzzles.`,
    'y4-place-value': `the same ideas carry on to bigger numbers with 4 digits.`,
  },
  ks3: [
    { id: 'y7-place-value-decimals', why: `you will compare and order decimals as well as whole numbers.` },
  ],
  everyday: [
    { where: `Sport`, note: `A league table puts the teams in order, with the team with the most points first.` },
    { where: `Shops`, note: `You compare two prices to find the cheaper one.` },
  ],
  puzzle: {
    q: `<p>A ? stands for one missing digit, from 0 to 9. Which digits could the ? be in each of these? 4?7 is greater than 438. 5?2 is less than 540.</p>`,
    hint: `<p>Try the smallest digit and the biggest digit first. Then look for the place where the answer changes from true to not true.</p>`,
    a: `<p>For 4?7 greater than 438, try 3: 437 is less than 438, so 3 does not work. 4 gives 447, which is greater than 438, and every bigger digit works too. So the ? can be 4, 5, 6, 7, 8 or 9. For 5?2 less than 540, try 3: 532 is less than 540, so 3 works, and so do 0, 1 and 2. But 4 gives 542, which is greater than 540. So the ? can be 0, 1, 2 or 3.</p>`,
  },
};
