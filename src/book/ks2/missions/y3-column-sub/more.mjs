// "I want to know more" panel for Column subtraction (docs/extension-plan.md). Optional; nothing here is needed to pass the mission.
export const MORE = {
  wonder: `<p>I wonder why exchanging does not change the number. If you swap a ten-pound note for ten pound coins, you have the same money, in smaller pieces. Exchanging 1 ten for 10 ones works in the same way. The number stays the same, and only the pieces are different.</p>`,
  next: {
    'y3-estimate-check': `you will round numbers to check that an answer makes sense.`,
    'y3-money': `you will add and take away pounds and pence.`,
  },
  ks3: [
    { id: 'y7-negatives-calc', why: `you will take away a bigger number from a smaller one, and the answer goes below zero.` },
  ],
  everyday: [
    { where: `Journeys`, note: `To find how far is left to go, take the distance you have travelled away from the whole distance.` },
    { where: `Savings`, note: `When you spend some of your money, taking away tells you how much is left.` },
  ],
  puzzle: {
    q: `<p>Dot works out 523 &minus; 298 in columns. Pip changes the sum to 525 &minus; 300, by adding 2 to both numbers. Work out Pip&rsquo;s sum. Is the answer the same as Dot&rsquo;s? Why do you think that is? Then use Pip&rsquo;s idea on 804 &minus; 596.</p>`,
    hint: `<p>Picture the two numbers on a number line. What happens to the gap between them when both numbers move the same distance?</p>`,
    a: `<p>525 &minus; 300 = 225, and 523 &minus; 298 = 225 as well. The answers match because adding 2 to both numbers moves them both along the number line by the same distance, so the gap between them does not change. For 804 &minus; 596, add 4 to both numbers to make 808 &minus; 600 = 208. The columns for 804 &minus; 596 give 208 too.</p>`,
  },
};
