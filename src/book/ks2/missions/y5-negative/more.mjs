// "I want to know more" panel for Negative numbers in context (docs/extension-plan.md). Optional; nothing here is needed to pass the mission.
export const MORE = {
  wonder: `<p>I wonder how cold a home freezer is. It is usually kept at about -18 degrees. Water freezes at 0 degrees, so a freezer is much colder than that. Negative numbers let us give a number to every temperature below zero.</p>`,
  next: {
    'y6-negative': `you will work with negative numbers in more ways, and find the gap between numbers on either side of zero.`,
  },
  ks3: [
    { id: 'y7-negatives-calc', why: `you will add, take away, multiply and divide with negative numbers.` },
  ],
  everyday: [
    { where: `Lifts`, note: `Some buildings have floors below the ground, and their lifts show them as -1 and -2.` },
    { where: `The sea`, note: `Heights are measured from sea level, so a place below the sea has a negative height.` },
    { where: `Weather`, note: `Winter forecasts often give temperatures below zero.` },
  ],
  puzzle: {
    q: `<p>Put the nine numbers -4, -3, -2, -1, 0, 1, 2, 3 and 4 into a 3 by 3 grid, one in each square. Make every row, every column and both long diagonals add up to 0. Can you do it?</p>`,
    hint: `<p>The middle square is part of four lines. Think about which number should go there, and which numbers can be partners in a line with it.</p>`,
    a: `<p>Here is one way. Row 1: -1, 4, -3. Row 2: -2, 0, 2. Row 3: 3, -4, 1. Every row adds to 0. Every column adds to 0, and so do both diagonals: -1 + 0 + 1 = 0 and -3 + 0 + 3 = 0. The middle number has to be 0, so that the other eight numbers can make pairs, like 4 and -4. You may find a different grid that works too.</p>`,
  },
};
