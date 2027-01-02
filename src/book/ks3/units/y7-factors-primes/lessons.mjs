// Teacher lesson plans for this unit: the hand-written parts only. The rest is generated from page.html.
// Fields and rules: docs/ks3-lesson-plans-plan.md. Every number here goes through the maths accuracy gate.
export const LESSONS = [
  {
    title: 'The locker puzzle',
    skills: [1, 2],
    can: [1, 2],
    hook: {
      ask: '100 lockers are shut. Student 1 changes every locker, student 2 every second one, student 3 every third one, and so on up to student 100. A change opens a shut locker and shuts an open one. How many end up open?',
      options: ['None', '10', '50'],
      payoff: '10. Locker 12 is changed by students 1, 2, 3, 4, 6 and 12: its factors. Factors come in pairs, so most lockers are changed an even number of times and end shut. In a square number one factor pairs with itself, as in 6 × 6 = 36. So 1, 4, 9 and on to 100 end open.',
      see: { title: 'The hundred lockers', path: 'big-ideas/hundred-lockers.html' },
    },
    activity: {
      title: 'the factor game',
      steps: [
        'In pairs, write the numbers 1 to 20. Take turns to be the picker.',
        'The picker takes a number and scores it. The other player takes every factor of it that is still there, and scores those.',
        'Stop after three turns each. Who is ahead, and why?',
      ],
      listen: 'a prime is a good first pick: 19 scores 19 and gives away only 1. 20 is a bad one. It gives away 1, 2, 4, 5 and 10, which is 22.',
    },
    routes: {
      build: [
        { q: 'Finish the factor pairs of 40: 1 × 40, 2 × 20, 4 × 10, 5 × □.', a: '8' },
        { q: 'Is 57 prime? 2 does not divide into it. Now try 3: 3 × 19 = ?', a: '57, so it is not prime' },
        { q: 'Count on in 7s from 49. What is the first multiple of 7 past 60?', a: '63' },
      ],
      use: [
        { q: 'List all the factors of 52.', a: '1, 2, 4, 13, 26, 52' },
        { q: 'List the prime numbers between 40 and 50.', a: '41, 43, 47' },
        { q: 'Which multiple of 8 is between 50 and 60?', a: '56' },
      ],
      stretch: [
        { q: 'What is the smallest number with exactly 5 factors?', a: '16: 1, 2, 4, 8, 16' },
        { q: 'Find every pair of primes that add up to 40.', a: '3 + 37, 11 + 29, 17 + 23' },
        { q: 'A two-digit prime becomes a different prime when its digits are swapped. What could it be?', a: '13, 17, 31, 37, 71, 73, 79 or 97' },
      ],
    },
    notes: 'The slip to expect is a list of factors with a gap in it. Work in pairs from 1 upwards and stop when the pairs meet. Many students think every odd number is prime, so keep 9, 15, 21 and 27 in sight. 1 is not prime: it has one factor, not two.',
  },
  {
    title: 'What do they share?',
    skills: [3, 4],
    can: [3, 4, 5],
    hook: {
      ask: 'In the United States, some insects called cicadas come out of the ground every 13 years. Others come out every 17 years. One group of each came out together in 2024. When will those two next come out together?',
      options: ['2041', '2054', '2245'],
      payoff: '2245. You need a number that is a multiple of 13 and of 17. Both are prime, so the lowest is 13 × 17 = 221. Add that to 2024 and you get 2245.',
    },
    activity: {
      title: 'clap the multiples',
      steps: [
        'Count together from 1. One half of the room claps on multiples of 4, the other half on multiples of 10.',
        'Before you start: on which number will everyone clap together first?',
        'Try it. Then predict for 6 and 9, and for 3 and 5, and test one of them.',
      ],
      listen: 'the answers are 20, 18 and 15. Multiplying the two numbers works only for 3 and 5, because they share no factor except 1.',
    },
    routes: {
      build: [
        { q: 'Factors of 20: 1, 2, 4, 5, 10, 20. Factors of 50: 1, 2, 5, 10, 25, 50. What is the HCF?', a: '10' },
        { q: 'Multiples of 8: 8, 16, 24, 32, 40. Which is the first that is also a multiple of 10?', a: '40' },
        { q: 'The factors of 8 are 1, 2, 4 and 8. Which are also factors of 12?', a: '1, 2 and 4: they go in the overlap' },
      ],
      use: [
        { q: 'Find the HCF of 36 and 60.', a: '12' },
        { q: 'Find the LCM of 8 and 14.', a: '56' },
        { q: 'One light flashes every 9 seconds and another every 15 seconds. They flash together now. When is the next time?', a: 'In 45 seconds' },
      ],
      stretch: [
        { q: 'Two different numbers, both more than 5 and less than 30, have an HCF of 5. Find every pair.', a: '10 and 15, 10 and 25, 15 and 20, 15 and 25, 20 and 25' },
        { q: 'Can the HCF of two different numbers be one of the numbers?', a: 'Yes, such as 6 and 18: the HCF is 6' },
        { q: 'What is the smallest number that 2, 3, 4, 5 and 6 all divide into?', a: '60' },
      ],
    },
    notes: 'The names are the hard part, because the highest factor is a small number and the lowest multiple is a big one. Ask each time: is the answer going to be smaller or bigger than the numbers I started with? Factors fit inside. Multiples grow. It can also be equal: 6 and 18 have an HCF of 6 and an LCM of 18.',
  },
  {
    title: 'Mixed practice: do primes run out?',
    skills: 'mixed',
    can: [1, 2, 3, 4, 5],
    hook: {
      ask: 'Is there a biggest prime number?',
      options: ['Yes', 'No, they go on for ever', 'Nobody knows'],
      payoff: 'No, they go on for ever. Say you had a list of every prime. Multiply them all together and add 1. Every prime on your list now leaves a remainder of 1. So the new number is prime itself, or a prime you missed divides into it. No list can ever be complete.',
      see: { title: 'Is there a biggest prime number?', path: 'big-ideas/infinite-primes.html' },
    },
    deeper: {
      q: 'It looks as if every even number bigger than 2 is two primes added together. Test it from 4 to 30. Can you find one that fails?',
      a: 'None fails: 4 = 2 + 2, 6 = 3 + 3, 8 = 3 + 5 and so on. This is called Goldbach\'s conjecture. Computers have checked it far beyond 30, but nobody has proved it is always true.',
    },
    notes: 'Question 29 is a highest common factor in disguise, and the buses in the last lesson were a lowest common multiple. Ask which words in the story tell you. In question 30, students often stop at one pair. Ask how they know there are no more. "I want to know more" on the unit page gives away the opening question, so keep that closed until the end.',
  },
];
