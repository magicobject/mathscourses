// "I want to know more" panel for Multiplying in your head (docs/extension-plan.md). Optional; nothing here is needed to pass the mission.
export const MORE = {
  wonder: `<p>I wonder what 5 divided by 0 could mean. How many groups of 0 make 5? You could add groups of 0 for ever and never get to 5. That is why maths does not let you divide by 0.</p>`,
  next: {
    'y4-short-mult': `you will multiply bigger numbers on paper.`,
    'y4-perimeter': `you will use multiplying to find the distance around a shape.`,
    'y5-factors-primes': `you will find factors again and meet prime numbers.`,
  },
  ks3: [
    { id: 'y7-factors-primes', why: `you will find the factors and multiples of bigger numbers, and look for the ones that two numbers share.` },
  ],
  everyday: [
    { where: `Tiles`, note: `A wall with 6 rows of 8 tiles has 6 &times; 8 tiles. You get the same answer if you count 8 rows of 6.` },
    { where: `Gardens`, note: `A gardener who plants 5 rows of 6 seedlings can count them with a multiplication.` },
  ],
  puzzle: {
    q: `<p>Three different whole numbers, all bigger than 1, multiply to make 90. Which three numbers could they be? There is more than one answer. How many can you find?</p>`,
    hint: `<p>Start by choosing the smallest of your three numbers. Then ask what the other two must multiply to make.</p>`,
    a: `<p>There are 3 sets: 2, 3 and 15; 2, 5 and 9; and 3, 5 and 6. Check them: 2 &times; 3 &times; 15 = 90, 2 &times; 5 &times; 9 = 90 and 3 &times; 5 &times; 6 = 90. To find them in order, pick the smallest number first. If it is 2, the other two multiply to make 45, which gives 3 and 15, or 5 and 9. If it is 3, the other two multiply to make 30, and both must be bigger than 3, which gives 5 and 6. No other smallest number works.</p>`,
  },
};
