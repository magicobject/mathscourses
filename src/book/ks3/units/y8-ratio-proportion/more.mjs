// "I want to know more" panel for Ratio and proportion (docs/extension-plan.md). Optional; nothing here is needed to pass the unit.
export const MORE = {
  deeper: `<p>A sheet of A3 paper measures 420 mm by 297 mm. Cut it in half and you get A4, which measures 297 mm by 210 mm. Divide the long side by the short side for each sheet: 420 &divide; 297 and 297 &divide; 210 are both about 1.41. The two sheets have the same shape, because their sides are in the same {term:ratio}. That is why a photocopier can shrink A3 onto A4 with nothing cut off.</p>
<p>Two ratios such as 2 : 5 and 3 : 7 are hard to compare. Divide both parts by the first number to write each as 1 : n. You get 1 : 2.5 and 1 : 2.33 (rounded). The smaller n is, the bigger the first part is, compared with the second.</p>`,
  next: {
    'y8-compound-units': `a rate such as miles per hour is a ratio between two different kinds of quantity.`,
    'y8-direct-proportion': `when two quantities stay in the same ratio, one is always a fixed multiple of the other.`,
    'y8-enlargement': `an enlargement keeps the ratio of the sides, so the shape does not change.`,
    'y9-proportion-problems': `ratio, percentage and rate problems with several steps.`,
    'y9-similar-triangles': `matching sides in the same ratio let you find a length you cannot measure.`,
  },
  gcse: [
    { id: 'ratio', why: `sharing an amount in a ratio, and problems that join ratios with fractions and best buys.` },
  ],
  subjects: [
    { subject: `Building`, note: `A common mix for concrete is 1 part cement, 2 parts sand and 4 parts gravel, in the ratio 1 : 2 : 4.` },
    { subject: `Music`, note: `Two notes an octave apart have frequencies in the ratio 2 : 1. The higher note vibrates twice as fast.` },
    { subject: `Geography`, note: `A map with a scale of 1 : 25 000 shows 1 cm for every 250 m on the ground.` },
  ],
  puzzle: {
    q: `Jar A has red and white paint in the ratio 1 : 3. Jar B has them in the ratio 2 : 5. Which jar is redder? Then think about pouring some of A and some of B into a new pot. Could the new mix be redder than both jars, or paler than both?`,
    hint: `Write the red paint as a fraction of the whole paint in each jar. Then use a common denominator to compare the two fractions.`,
    a: `In jar A, red is {frac:1/4} of the paint. In jar B, it is {frac:2/7}. With a common denominator of 28, these are {frac:7/28} and {frac:8/28}, so jar B is redder. When you mix some of each, the fraction of red in the new pot is between {frac:7/28} and {frac:8/28}. The mix cannot be redder than the redder jar, or paler than the paler one.`,
  },
};
