// "I want to know more" panel for Adding and subtracting big numbers (docs/extension-plan.md). Optional; nothing here is needed to pass the mission.
export const MORE = {
  wonder: `<p>I wonder how to spot a mistake in an addition before you check it properly. If you add two odd numbers, the answer is always even. So if your answer to 4,731 + 2,865 comes out odd, you know there is a mistake. Quick checks like this save time.</p>`,
  next: {
    'y5-decimals-add-sub': `the same column method works for decimals when you line up the places.`,
  },
  ks3: [
    { id: 'y7-written-methods', why: `you will use written methods with bigger numbers and with decimals.` },
  ],
  everyday: [
    { where: `Bills`, note: `A shop till adds up everything in your basket, and a bank statement takes away what you spend.` },
    { where: `Journeys`, note: `A long trip adds up the distances of each part of the journey.` },
  ],
  puzzle: {
    q: `<p>Each letter stands for one digit. Find A, B and C to make this addition correct: 3A64 + B8C7 = 6031.</p>`,
    hint: `<p>Start with the ones column, as you would for any column addition. Does it carry? Then work along the columns one at a time.</p>`,
    a: `<p>A = 1, B = 2 and C = 6, so the sum is 3164 + 2867 = 6031. In the ones, 4 + 7 = 11, so write 1 and carry 1. In the tens, 6 + C + 1 must end in 3, so C = 6, which makes 13: write 3 and carry 1. In the hundreds, A + 8 + 1 must end in 0, so A = 1, which makes 10: write 0 and carry 1. In the thousands, 3 + B + 1 = 6, so B = 2.</p>`,
  },
};
