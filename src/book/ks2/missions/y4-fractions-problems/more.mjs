// "I want to know more" panel for Fractions of amounts, harder (docs/extension-plan.md). Optional; nothing here is needed to pass the mission.
export const MORE = {
  wonder: `<p>I wonder why fractions are such a fair way to share. If three friends share a pizza fairly, each gets {frac:1/3} of it, and the three shares fit together to make the whole pizza. A fraction of an amount is a share, and the shares of one whole always add up to 1.</p>`,
  ks3: [
    { id: 'y7-fractions-calc', why: `you will find fractions of amounts and solve harder problems with fractions.` },
  ],
  everyday: [
    { where: `Sharing`, note: `If you give {frac:2/5} of a bag of sweets to a friend, you can find how many sweets that is by sharing the bag into 5 equal parts.` },
    { where: `Sale prices`, note: `A shop might take {frac:1/4} off a price, which means you find a quarter of the price and take it away.` },
  ],
  puzzle: {
    q: `<p>Pip has a bag of counters. Half of the counters are red and a third of them are blue. The other 5 counters are green. How many counters are in the bag?</p>`,
    hint: `<p>Change both fractions into sixths and add them. What fraction of the bag is left over for the green counters?</p>`,
    a: `<p>Half is {frac:3/6} and a third is {frac:2/6}, so the red and blue counters together are {frac:5/6} of the bag. That leaves {frac:1/6} of the bag for the green counters. If {frac:1/6} of the bag is 5 counters, the whole bag is 6 &times; 5 = 30 counters. Check: half of 30 is 15 and a third of 30 is 10, and 15 + 10 + 5 = 30.</p>`,
  },
};
