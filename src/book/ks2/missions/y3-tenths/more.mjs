// "I want to know more" panel for Tenths (docs/extension-plan.md). Optional; nothing here is needed to pass the mission.
export const MORE = {
  wonder: `<p>I wonder what comes after {frac:9/10}. Count in tenths: {frac:8/10}, {frac:9/10} and then {frac:10/10}. That is 10 tenths, which is 1 whole. The count does not have to end there. You can carry on past 1 whole.</p>`,
  next: {
    'y4-hundredths': `you will cut each tenth into 10 smaller equal parts.`,
  },
  ks3: [
    { id: 'y7-place-value-decimals', why: `you will write tenths as decimals, such as 0.3.` },
  ],
  everyday: [
    { where: `Rulers`, note: `Each millimetre is one tenth of a centimetre.` },
    { where: `Money`, note: `10p is one tenth of &pound;1.` },
  ],
  puzzle: {
    q: `<p>I am thinking of a number in the 10 times table. {frac:1/10} of it is an odd number. {frac:3/10} of it is more than 10 and less than 20. What is my number?</p>`,
    hint: `<p>Try the numbers 10, 20, 30, 40 and so on. For each one, find a tenth first. Then take 3 lots of it.</p>`,
    a: `<p>The number is 50. {frac:1/10} of 50 is 5, which is odd. {frac:3/10} of 50 is 3 &times; 5 = 15, which is between 10 and 20. Check the others. For 30, {frac:3/10} is 9, which is too small. For 40, a tenth is 4, which is even. For 60, a tenth is 6, which is even. For 70, {frac:3/10} is 21, which is too big.</p>`,
  },
};
