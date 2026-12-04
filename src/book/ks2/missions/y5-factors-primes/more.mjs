// "I want to know more" panel for Factors and primes (docs/extension-plan.md). Optional; nothing here is needed to pass the mission.
export const MORE = {
  wonder: `<p>I wonder if the prime numbers ever run out. Mathematicians have shown that they never do. However big a prime you find, there is always a bigger one. Computers are still used to search for very big primes.</p>`,
  next: {
    'y5-squares-cubes': `some numbers are made by multiplying a number by itself, and they have their own names.`,
    'y6-factors-multiples': `you will find the factors that two numbers share, and meet common multiples.`,
  },
  ks3: [
    { id: 'y7-factors-primes', why: `you will use factors, multiples and primes to solve problems.` },
    { id: 'y7-prime-factors', why: `you will break every number down into primes.` },
  ],
  everyday: [
    { where: `Tiles`, note: `If you have a prime number of tiles, the only rectangle you can make is one long row.` },
    { where: `Nature`, note: `Some kinds of cicada in North America come out of the ground every 13 or 17 years, and both 13 and 17 are prime.` },
    { where: `Computers`, note: `Some codes that keep messages private online use very big prime numbers.` },
  ],
  puzzle: [
    {
      q: `<p>Two primes that differ by 2 are called twin primes. 3 and 5 are twin primes. Find all the pairs of twin primes where both numbers are less than 30.</p>`,
      hint: `<p>Write out the prime numbers up to 30 in a row. Then look for neighbours in your list.</p>`,
      a: `<p>The pairs are 3 and 5, 5 and 7, 11 and 13, and 17 and 19. The primes less than 30 are 2, 3, 5, 7, 11, 13, 17, 19, 23 and 29. Look at each neighbouring pair of primes: only these four pairs differ by exactly 2. The pair 29 and 31 does not count, because 31 is more than 30.</p>`,
    },
    {
      q: `<p>Which whole number from 1 to 50 has the most factors? How many factors does it have?</p>`,
      hint: `<p>A number with lots of small factors, such as 2, 3 and 4, can have many factor pairs. Try some numbers in the 6 times table and the 12 times table.</p>`,
      a: `<p>It is 48, which has 10 factors: 1, 2, 3, 4, 6, 8, 12, 16, 24 and 48. The next best is 36, with 9 factors. 24 has 8, and so do 30, 40 and 42. No other number up to 50 has more than 8.</p>`,
    },
  ],
};
