// "I want to know more" panel for Fractions, decimals and percentages (docs/extension-plan.md). Optional; nothing here is needed to pass the mission.
export const MORE = {
  wonder: `<p>I wonder what happens when a decimal never stops. Try {frac:1/3}. Its decimal is 0.333&hellip; and the 3s go on for ever. Some fractions make decimals with a pattern that repeats.</p>`,
  next: {
    'y6-percentages': `find percentages of amounts and compare them.`,
  },
  ks3: [
    { id: 'y7-fdp', why: `you will switch between fractions, decimals and percentages, and see which decimals stop and which repeat.` },
  ],
  everyday: [
    { where: `Shops`, note: `A sale sign might say 25% off, but you can think of it as a quarter off, or take 0.25 of the price.` },
  ],
  puzzle: {
    q: `<p>Use short division to work out 1 &divide; 7 as a decimal. Write 1 as 1.000000 and divide it by 7, keeping track of each remainder. When do the digits start to repeat? Then work out 2 &divide; 7 the same way.</p>`,
    hint: `<p>Watch the remainders. When a remainder you have already had turns up again, the digits will repeat from there.</p>`,
    a: `<p>1 &divide; 7 = 0.142857 and then the same six digits again, 142857, over and over. The remainders go 3, 2, 6, 4, 5, 1, and the remainder 1 is where we started, so the pattern repeats after six digits. For 2 &divide; 7 the digits are 0.285714 and then repeat. They are the same six digits, starting in a different place.</p>`,
  },
};
