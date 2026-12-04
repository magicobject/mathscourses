// "I want to know more" panel for Fractions of a shape (docs/extension-plan.md). Optional; nothing here is needed to pass the mission.
export const MORE = {
  wonder: `<p>I wonder why the parts of a fraction must be equal. If you cut a cake into two pieces of different sizes, you cannot call each one a half. Equal parts are what make the sharing fair.</p>`,
  next: {
    'y3-fractions-equivalent': `you will see that different fractions can show the same amount.`,
    'y3-fractions-amounts': `you will find a fraction of a group of things.`,
    'y3-tenths': `you will cut a whole into 10 equal parts.`,
  },
  ks3: [
    { id: 'y7-fdp', why: `you will link fractions to decimals and percentages.` },
  ],
  everyday: [
    { where: `Food`, note: `A fair share of a pizza or a cake needs equal slices.` },
    { where: `Chocolate`, note: `A bar is made of equal squares, so you can say what fraction you ate.` },
  ],
  puzzle: {
    q: `<p>A square is made of 4 small squares, 2 across and 2 down. Shade exactly half of it, which is 2 small squares. How many different ways can you do it? Two ways are different if they shade different small squares.</p>`,
    hint: `<p>Call the small squares A, B, C and D. Start with A shaded and find every partner for it. Then try B without A, and so on. Do not count the same pair twice.</p>`,
    a: `<p>There are 6 ways. Call the small squares A and B on the upper row, and C and D on the lower row. The pairs are A and B, C and D, A and C, B and D, A and D, and B and C. Each way shades 2 of the 4 small squares, so each shades {frac:2/4}, which is the same as {frac:1/2}.</p>`,
  },
};
