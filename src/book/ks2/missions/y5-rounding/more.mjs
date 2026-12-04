// "I want to know more" panel for Rounding (docs/extension-plan.md). Optional; nothing here is needed to pass the mission.
export const MORE = {
  wonder: `<p>I wonder why we are happy with a rounded number. If a newspaper says about 50,000 people came to a match, nobody minds that the exact number was a little different. A rounded number is easier to read, to say and to remember.</p>`,
  next: {
    'y6-place-value': `you will round numbers up to ten million.`,
  },
  ks3: [
    { id: 'y7-rounding-estimating', why: `you will round to decimal places and use estimates to check your answers.` },
  ],
  everyday: [
    { where: `Shopping`, note: `Before you get to the till, you can round each price to the nearest pound to guess the total.` },
    { where: `News`, note: `Crowds, populations and distances are often given as rounded numbers.` },
  ],
  puzzle: {
    q: `<p>Two whole numbers are rounded to the nearest 10. One rounds to 40 and the other rounds to 60. What is the smallest total the two original numbers could make? What is the biggest?</p>`,
    hint: `<p>Find the smallest whole number that rounds to 40, and the smallest that rounds to 60. Then do the same for the biggest numbers.</p>`,
    a: `<p>The smallest total is 90 and the biggest is 108. The smallest whole number that rounds to 40 is 35, and the smallest that rounds to 60 is 55, so the smallest total is 35 + 55 = 90. The biggest whole number that rounds to 40 is 44, and the biggest that rounds to 60 is 64, so the biggest total is 44 + 64 = 108. Even though the rounded numbers add to 100, the real total can be a little less or a little more.</p>`,
  },
};
