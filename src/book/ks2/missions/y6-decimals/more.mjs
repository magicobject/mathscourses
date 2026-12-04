// "I want to know more" panel for Multiply and divide decimals (docs/extension-plan.md). Optional; nothing here is needed to pass the mission.
export const MORE = {
  wonder: `<p>I wonder what happens when you halve a number again and again. The numbers get smaller and smaller, and they never reach 0. Let us see what the decimals do.</p>`,
  next: {
    'y6-convert-units': `use decimals to change between units, like metres and kilometres.`,
  },
  ks3: [
    { id: 'y7-written-methods', why: `you will multiply and divide by decimals, not only by whole numbers.` },
  ],
  everyday: [
    { where: `Money`, note: `Prices use decimals with two places, so splitting a bill between friends often needs rounding to the nearest penny.` },
  ],
  puzzle: {
    q: `<p>Start at 1 and keep halving: 0.5, 0.25, 0.125. Carry on to find the next three numbers. How many decimal places does each number have? Why does that happen in this run?</p>`,
    hint: `<p>Look at the last digit of each number. What do you get when you halve a 5?</p>`,
    a: `<p>The next three numbers are 0.0625, 0.03125 and 0.015625. They have 4, 5 and 6 decimal places. Every number in the run ends in 5. Halving that 5 gives 2.5, which makes a 2 and a new 5 one place further along. So each halving adds one more decimal place, and the new last digit is 5 again.</p>`,
  },
};
