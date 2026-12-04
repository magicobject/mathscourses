// "I want to know more" panel for Fractional indices (docs/extension-plan.md). Optional; nothing here is needed to pass the unit.
export const MORE = {
  deeper: `<p>The index in 10<sup>x</sup> is a smooth scale. With x = 0 you get 1, and with x = 1 you get 10. An index of one half sits halfway along the scale, and 10<sup>1/2</sup> is &radic;10, which is about 3.2. So every number between 1 and 10 can be reached by an index between 0 and 1. Scientists use scales built on powers of 10 when numbers change by huge amounts: on the pH scale for acidity, a step of 1 means a change by a factor of 10.</p>
<p>In this unit the base is a positive number. The rules for negative bases need care. The cube root of &minus;8 is &minus;2, but there is no ordinary number that squares to make &minus;4, so a half index of a negative number does not give a usual answer. That is one reason the work stays with positive numbers for now.</p>`,
  gcse: [
    { id: 'indices', why: `the full rules for working with powers and roots, including fractional and negative indices.` },
  ],
  subjects: [
    { subject: `Science`, note: `The pH scale uses powers of 10. A liquid with pH 4 has 10 times the concentration of hydrogen ions of a liquid with pH 5, so it is more acidic.` },
    { subject: `Computing`, note: `Some programs find roots by raising a number to the power 0.5, which is the same as one half.` },
    { subject: `Finance`, note: `If money grows by a fixed multiplier each year, the multiplier for half a year is the multiplier to the power one half.` },
  ],
  puzzle: {
    q: `Find a whole number bigger than 1 and smaller than 100 that has a whole-number value for both x<sup>1/2</sup> and x<sup>1/3</sup>.`,
    hint: `Write out the square numbers up to 100 and the cube numbers up to 100, and look for one that is in both lists.`,
    a: `The square numbers bigger than 1 and smaller than 100 are 4, 9, 16, 25, 36, 49, 64 and 81. The cube numbers in that range are 8, 27 and 64. Only 64 is in both lists. Check: 64<sup>1/2</sup> = 8 because 8 &times; 8 = 64, and 64<sup>1/3</sup> = 4 because 4 &times; 4 &times; 4 = 64.`,
  },
};
