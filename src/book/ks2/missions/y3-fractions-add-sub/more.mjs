// "I want to know more" panel for Adding and subtracting fractions (docs/extension-plan.md). Optional; nothing here is needed to pass the mission.
export const MORE = {
  wonder: `<p>I wonder what happens when the pieces add up to more than one whole. Try {frac:3/4} + {frac:3/4}. That is 3 quarters and 3 more quarters, which is 6 quarters. A whole has only 4 quarters, so you have 1 whole and 2 quarters. You will meet numbers like this in Year 4.</p>`,
  next: {
    'y4-fractions-add-sub': `you will add and take away fractions, and go past 1 whole.`,
  },
  ks3: [
    { id: 'y7-fractions-calc', why: `you will add fractions with different denominators.` },
  ],
  everyday: [
    { where: `Cooking`, note: `A recipe may ask for {frac:1/4} of a cup of milk, and then another {frac:1/4}.` },
    { where: `Sharing`, note: `If you eat {frac:2/8} of a pizza and a friend eats {frac:3/8}, you can add the eighths to see how much has gone.` },
  ],
  puzzle: {
    q: `<p>A strip is 1 whole long. Pip covers it exactly with tiles. Some tiles are {frac:1/4} of the strip and some are {frac:1/8} of the strip. Pip uses at least one tile of each kind. How many different ways can Pip cover the strip? Two ways are different if they use a different number of {frac:1/4} tiles.</p>`,
    hint: `<p>A quarter is the same as 2 eighths. Start with 1 quarter tile. How many eighths are left to fill?</p>`,
    a: `<p>There are 3 ways. The strip is {frac:8/8} long, and each quarter tile covers {frac:2/8}. With 1 quarter tile, {frac:6/8} is left, so Pip needs 6 eighth tiles. With 2 quarter tiles, {frac:4/8} is left, so Pip needs 4 eighth tiles. With 3 quarter tiles, {frac:2/8} is left, so Pip needs 2 eighth tiles. With 4 quarter tiles there is no space left for an eighth tile, so that does not fit the puzzle.</p>`,
  },
};
