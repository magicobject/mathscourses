// Teacher lesson plans for this unit: the hand-written parts only. The rest is generated from page.html.
// Fields and rules: docs/ks3-lesson-plans-plan.md. Every number here goes through the maths accuracy gate.
export const LESSONS = [
  {
    title: 'What is it made of?',
    skills: [1, 2],
    can: [1, 2],
    hook: {
      ask: 'I multiply some prime numbers together and get 1001. How many primes did I use?',
      options: ['One: 1001 is prime', 'Two', 'Three'],
      payoff: 'Three: 7 × 11 × 13 = 1001. You may remember the trick it makes. Write any three-digit number twice, such as 582,582. Divide by 7, then by 11, then by 13, and you are back at 582. Writing it twice multiplied it by 1001.',
    },
    activity: {
      title: 'build with primes',
      steps: [
        'Your bricks are 2, 2, 2, 3, 3 and 5. You may use some or all of them, multiplied together.',
        'In pairs, find every number from 2 to 20 that you can build.',
        'Look at the numbers you cannot build. Which brick does each one need?',
      ],
      listen: 'twelve can be built: 2, 3, 4, 5, 6, 8, 9, 10, 12, 15, 18 and 20. 16 needs a fourth 2, 14 needs a 7, and 7, 11, 13, 17 and 19 are bricks themselves.',
    },
    routes: {
      build: [
        { q: '70 = 7 × 10, and 10 = 2 × 5. Write 70 as a product of primes.', a: '2 × 5 × 7' },
        { q: '2 × 2 × 2 × 7: write the three 2s as a power.', a: '2^3 × 7' },
        { q: '3^2 × 11: 3^2 = 9. Now multiply by 11.', a: '99' },
      ],
      use: [
        { q: 'Write 234 as a product of primes in index form.', a: '2 × 3^2 × 13' },
        { q: 'Write 80 as a product of primes in index form.', a: '2^4 × 5' },
        { q: 'Work out 2 × 3^2 × 5^2.', a: '450' },
      ],
      stretch: [
        { q: 'What is the smallest odd number with three different prime factors?', a: '105 = 3 × 5 × 7' },
        { q: 'A number is 2^3 × 3 × 5. Double it. Write the new number in index form.', a: '2^4 × 3 × 5' },
        { q: '432 = 2^4 × 3^3. Use this to write 864 and 144 in index form.', a: '2^5 × 3^3 and 2^4 × 3^2' },
      ],
    },
    notes: 'The slip to expect is stopping too soon, with a 4, 8 or 9 left at the end of a branch. Circle each prime as it appears and keep splitting whatever is not circled. 2^3 × 5 is a product: read the sign aloud, because some students add the parts.',
  },
  {
    title: 'One fingerprint each',
    skills: [3, 4],
    can: [3, 4],
    hook: {
      ask: 'Is 7 × 11 × 13 × 17 equal to 3 × 5 × 17 × 67? All of these numbers are prime. You have ten seconds and no calculator.',
      options: ['Yes', 'No', 'You have to work both out'],
      payoff: 'No, and you do not need to work them out. A number breaks into primes in only one way. Different primes mean different numbers. They are 17,017 and 17,085: close, but not equal.',
    },
    activity: {
      title: 'crack my number',
      steps: [
        'Secretly choose three primes from 2, 3 and 5. You may repeat them. Multiply them and tell your partner only the answer.',
        'Crack your partner\'s number: which three primes did they use?',
        'Together, use the primes to find the HCF and the LCM of your two numbers.',
      ],
      listen: 'there is only ever one set of primes to find. For the HCF, take only what both numbers have. For the LCM, take enough to build either number. If they share no prime, the HCF is 1.',
    },
    routes: {
      build: [
        { q: '28 = 2 × 2 × 7 and 70 = 2 × 5 × 7. Which primes do both have? Multiply them for the HCF.', a: '2 and 7, so 14' },
        { q: '18 = 2 × 3^2 and 24 = 2^3 × 3. The LCM needs 2^3 and 3^2. What is it?', a: '72' },
        { q: 'One tree for 42 starts 6 × 7. Another starts 2 × 21. Which primes do both end in?', a: '2, 3 and 7' },
      ],
      use: [
        { q: 'Use primes to find the HCF of 108 and 120.', a: '12' },
        { q: 'Use primes to find the LCM of 24 and 100.', a: '600' },
        { q: 'A number is 2^2 × 3 × 5. Is 12 a factor of it? Is 8?', a: '12 is, 8 is not' },
      ],
      stretch: [
        { q: 'Find the HCF and the LCM of 12 and 20 and multiply them. What do you notice?', a: '4 × 60 = 240, the same as 12 × 20' },
        { q: 'Two numbers have an HCF of 6 and an LCM of 60. Neither is 6. What are they?', a: '12 and 30' },
        { q: 'Why can no power of 2 end in 0?', a: 'It would need a factor of 5, and its only prime factor is 2' },
      ],
    },
    notes: 'Students often swap the two rules. Go back to the meaning: the HCF must fit inside both numbers, so it can only use what both have. The LCM must contain both numbers, so it needs the larger index of each prime. A Venn diagram of the primes shows both at once.',
  },
  {
    title: 'Mixed practice: easy to do, hard to undo',
    skills: 'mixed',
    can: [1, 2, 3, 4],
    hook: {
      ask: 'A computer can multiply two primes, each 300 digits long, in less than a second. How long would it take to find the two primes if you gave it only the answer?',
      options: ['About a second', 'About a day', 'Longer than a lifetime'],
      payoff: 'Longer than a lifetime, for any ordinary computer and the methods known today. Multiplying is easy and undoing it is hard. Feel it for yourself: 43 × 47 = 2021 takes a minute, but finding 43 and 47 from 2021 takes much longer. Some of the codes that keep messages private depend on this.',
    },
    deeper: {
      q: 'Find every number up to 100 that has exactly 10 factors.',
      a: 'Two of them: 48 = 2^4 × 3 and 80 = 2^4 × 5. The factors of 48 are 1, 2, 4, 8 and 16, and each of those times 3. A prime to the power 9 would also have 10 factors, but 2^9 is already 512.',
    },
    notes: 'In question 28, get the prime factors first: a square number has every prime an even number of times. For question 30, ask where a zero at the end comes from. It needs a 2 and a 5, and there are fewer 5s. 25 brings two of them at once.',
  },
];
