// "I want to know more" panel for Up to ten million (docs/extension-plan.md). Optional; nothing here is needed to pass the mission.
export const MORE = {
  wonder: `<p>I wonder how long a million seconds is. It is about 11 and a half days. A thousand million seconds is much longer: about 32 years. A thousand million is a thousand times as big as a million, and that is hard to picture.</p>`,
  next: {
    'y6-npv-problems': `use big numbers to solve problems.`,
  },
  ks3: [
    { id: 'y7-place-value-decimals', why: `place value goes on past the decimal point, with tenths, hundredths and thousandths.` },
  ],
  everyday: [
    { where: `Cities`, note: `The number of people in a big city is often a number of millions.` },
    { where: `Space`, note: `Distances in space are so big that scientists measure them in millions of kilometres.` },
  ],
  puzzle: {
    q: `<p>A palindrome number reads the same forwards and backwards, like 4,774. What is the smallest 7-digit palindrome? What is the next one after it?</p>`,
    hint: `<p>The first digit cannot be 0. The last digit has to match the first digit, the second digit has to match the second last, and so on.</p>`,
    a: `<p>The smallest is 1,000,001. The first and last digits are 1, and the digits between them are as small as they can be. To get the next palindrome, change the middle digit, which has no partner. That makes 1,001,001.</p>`,
  },
};
