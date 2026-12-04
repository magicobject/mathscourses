// "I want to know more" panel for The nth term (docs/extension-plan.md). Optional; nothing here is needed to pass the unit.
export const MORE = {
  deeper: `<p>Why is the number in front of n the {term:common-difference}? Take the {term:nth-term} 4n + 1. Position 1 gives 5, position 2 gives 9 and position 3 gives 13. Each step of 1 in the position adds 4 to the term, because n is multiplied by 4.</p>
<p>Plot the positions along the horizontal axis of a graph and the terms up the vertical axis. The dots lie on a straight line, and the common difference is its {term:gradient}.</p>
<p>Not every sequence has a common difference. The square numbers 1, 4, 9, 16 have gaps of 3, 5 and 7. The gaps themselves grow by 2 each time. A {term:quadratic-sequence|sequence} like that has an n squared in its rule, not only n.</p>`,
  next: {
    'y9-sequences-more': `sequences where you multiply each time, or add the last two terms, do not have a common difference.`,
  },
  gcse: [
    { id: 'sequences', why: `nth terms for sequences whose gaps change, and sequences that multiply each time.` },
  ],
  subjects: [
    { subject: `Art and design`, note: `A row of squares made from matchsticks, with each square sharing a side with the next, needs more sticks as the row grows. The nth term gives the number of sticks for n squares.` },
    { subject: `Everyday life`, note: `If you start with 20 pounds and save 5 pounds each week, your total after n weeks is 20 + 5n.` },
    { subject: `Computing`, note: `A program often builds a list of numbers from a rule and a counter that goes up by 1 each time.` },
  ],
  puzzle: {
    q: `Make a row of shapes from sticks, with each new shape sharing one side with the shape before it. Start with triangles: 1 triangle uses 3 sticks. Find the rule for the number of sticks in n triangles. Then try a row of hexagons. What do you notice about the number in front of n? Can you explain why?`,
    hint: `Draw rows of 1, 2 and 3 shapes and count the sticks each time. Then look at how many sticks are added each time you add a shape.`,
    a: `Triangles use 3, 5, 7, ... sticks, so the rule is 2n + 1. Hexagons use 6, 11, 16, ... sticks, so the rule is 5n + 1. The number in front of n is the number of new sticks each extra shape needs. A new triangle shares one side, so it adds 3 &minus; 1 = 2 sticks. A new hexagon adds 6 &minus; 1 = 5. The first shape needs all its sticks, which is why a 1 is left over: for a shape with s sides the rule is (s &minus; 1)n + 1.`,
  },
};
