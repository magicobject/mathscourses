// "I want to know more" panel for Per cent (docs/extension-plan.md). Optional; nothing here is needed to pass the mission.
export const MORE = {
  wonder: `<p>I wonder whether you can have more than 100 per cent. 100% means all of something. If you have twice as many stickers as a friend, you have 200% of your friend&rsquo;s stickers. When you compare one amount with another, a percentage can be bigger than 100.</p>`,
  next: {
    'y6-fdp': `you will move between fractions, decimals and percentages, and find a percentage of an amount.`,
  },
  ks3: [
    { id: 'y7-fdp', why: `you will change between fractions, decimals and percentages of every size.` },
    { id: 'y7-percent-of', why: `you will find a percentage of an amount.` },
  ],
  everyday: [
    { where: `Shopping`, note: `A sign saying 50% off means you pay half of the usual price.` },
    { where: `Phones`, note: `A battery showing 25% has a quarter of its charge left.` },
  ],
  puzzle: {
    q: `<p>You know that {frac:1/4} = 25%. The fraction {frac:1/8} is half of {frac:1/4}. What per cent is {frac:1/8}? Then use your answer to find {frac:3/8} as a per cent.</p>`,
    hint: `<p>If you halve the fraction, what should you do to the per cent?</p>`,
    a: `<p>Half of 25 is 12.5, so {frac:1/8} is 12.5%, which is 12 and a half per cent. The fraction {frac:3/8} is 3 lots of {frac:1/8}, so it is 3 &times; 12.5 = 37.5%. Check: 8 lots of 12.5% make 100%, which is the whole.</p>`,
  },
};
