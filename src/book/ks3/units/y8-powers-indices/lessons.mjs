// Teacher lesson plans for this unit: the hand-written parts only. The rest is generated from page.html.
// Fields and rules: docs/ks3-lesson-plans-plan.md. Every number here goes through the maths accuracy gate.
export const LESSONS = [
  {
    title: 'Count the copies',
    skills: [1, 2],
    can: [1, 2],
    hook: {
      ask: '2^(100) is a huge number: one hundred 2s multiplied together. What is half of it?',
      options: ['2^(50)', '1^(100)', '2^(99)'],
      payoff: '2^(99). Halving is dividing by 2, and that cancels just one of the hundred 2s. Ninety-nine are left. 2^(50) is far too small: you would have to multiply it by itself to get back to 2^(100). And 1^(100) is only 1.',
    },
    activity: {
      title: 'multiply by adding',
      steps: [
        'Together, list the powers of 2 from 2^1 = 2 up to 2^(10) = 1024.',
        'Use your list to work out 16 × 32, 8 × 128 and 1024 ÷ 64. You may only add or take away indices.',
        'Write one for your partner to do the same way.',
      ],
      listen: '16 × 32 is 2^4 × 2^5 = 2^9, so look along the list: 512. 8 × 128 is 2^3 × 2^7 = 1024, and 1024 ÷ 64 is 2^(10) ÷ 2^6 = 16. A hard multiplication has turned into an easy addition.',
    },
    routes: {
      build: [
        { q: '8^5 × 8^4: five 8s, then four more. Write one power.', a: '8^9' },
        { q: '11^7 ÷ 11^3: three of the seven 11s cancel.', a: '11^4' },
        { q: '3 × 3^3: 3 is 3^1, so this is 3^4. Work it out.', a: '81' },
      ],
      use: [
        { q: 'Write 12^3 × 12^8 as a single power.', a: '12^(11)' },
        { q: 'Write 10^9 ÷ 10^5 as an ordinary number.', a: '10,000' },
        { q: '5^n × 5^4 = 5^(10). What is n?', a: '6' },
      ],
      stretch: [
        { q: 'Write 3^5 + 3^5 + 3^5 as a single power of 3.', a: '3^6: it is 3 lots of 3^5' },
        { q: 'Write 4 × 2^6 as a single power of 2.', a: '2^8' },
        { q: 'Work out 6^8 × 6^5 ÷ 6^(11), with no calculator.', a: '36' },
      ],
    },
    notes: 'The slip to expect is multiplying the indices, or multiplying the bases as well. Write the copies out in full the first few times, and the rule looks after itself. Ask "how many 7s are there now?" If the bases differ, there is nothing to count together.',
  },
  {
    title: 'What could a power of −4 mean?',
    skills: [3, 4],
    can: [3, 4],
    hook: {
      ask: 'Each click of + makes a map on a screen twice as wide. So 4 clicks make it 2^4 = 16 times as wide. What could 2^(−4) mean?',
      options: ['Nothing: you cannot have −4 clicks', '−16 times as wide', '1/16 of the width'],
      payoff: '1/16 of the width. A click of + doubles, so going back one click halves. Four clicks back is 1/2, 1/4, 1/8, then 1/16. No clicks at all leaves the map as it was, 1 times as wide, and that is why 2^0 is 1 and not 0.',
    },
    activity: {
      title: 'the living ladder',
      kit: 'five sheets of paper',
      steps: [
        'Five students stand in line holding 4^2, 4^1, 4^0, 4^(−1) and 4^(−2). The class tells each one their value.',
        'Two step forward. Multiply them by adding the indices. Then check it with the values.',
        'Which pairs multiply to make exactly 1?',
      ],
      listen: 'the values are 16, 4, 1, 1/4 and 1/16: divide by 4 at each step. 4^2 × 4^(−1) = 4^1, and 16 × 1/4 is 4. The pairs that make 1 have indices that add to 0: 4^2 with 4^(−2), and 4^1 with 4^(−1).',
    },
    routes: {
      build: [
        { q: '(6^2)^5: five lots of two 6s. Write one power.', a: '6^(10)' },
        { q: '6^(−2): 6² = 36. Now write 1 over it.', a: '1/36' },
        { q: '10^(−4): keep dividing by 10. 0.1, 0.01, 0.001, …?', a: '0.0001' },
      ],
      use: [
        { q: 'Work out (2^5)^2.', a: '1024' },
        { q: 'Write 5^(−3) as a fraction.', a: '1/125' },
        { q: 'Work out 8^0 + 8^1.', a: '9' },
      ],
      stretch: [
        { q: 'Write 4^5 as a power of 2.', a: '2^(10), because 4 is 2^2' },
        { q: 'Put in order, smallest first: 5^(−2), 1^(−10), 2^(−5).', a: '2^(−5), 5^(−2), 1^(−10)' },
        { q: '3^6 × 3^n = 1/9. What is n?', a: '−8' },
      ],
    },
    notes: 'The slip to expect is a negative index making a negative number. Walk down the ladder: dividing a positive number by 4 never gets you below 0. Students who say 7^0 is 0 should carry on the pattern 49, 7, … and see what comes next.',
  },
  {
    title: 'A number in kit form',
    skills: [5],
    can: [5],
    hook: {
      ask: 'Can you multiply two whole numbers to make exactly 1,000,000 if neither of them has a 0 in it?',
      options: ['No, it is impossible', 'Yes, in just one way', 'Yes, in lots of ways'],
      payoff: 'Yes, in just one way: 64 × 15,625. In index form, 1,000,000 = 2^6 × 5^6. If one number had a 2 and a 5 in it, it would be a multiple of 10 and end in 0. So all the 2s must go in one number, and all the 5s in the other.',
    },
    activity: {
      title: 'six scraps',
      kit: 'six scraps of paper for each pair',
      steps: [
        'Write 2, 2, 2, 3, 3 and 5 on your scraps. Multiply any of them together to make 12, then 40, then 45.',
        'No scraps at all counts as 1. Which numbers from 1 to 20 can you not make?',
        'How many different numbers can you make in all? Find a way to count them without a list.',
      ],
      listen: 'you cannot make 7, 11, 13, 14, 16, 17 or 19. Each needs a new prime, or a fourth 2. In all there are 24. Choose how many 2s (0 to 3), how many 3s (0 to 2) and how many 5s (0 or 1): 4 × 3 × 2. These are all the factors of 360.',
    },
    routes: {
      build: [
        { q: '140 = 2 × 7 × 2 × 5. Put the primes in order, with an index.', a: '2^2 × 5 × 7' },
        { q: '2^3 × 3^3: that is 8 × 27. Work it out.', a: '216' },
        { q: '(2^3 × 5) × (2^2 × 5): add the indices of each prime.', a: '2^5 × 5^2' },
      ],
      use: [
        { q: 'Write 504 as a product of primes in index form.', a: '2^3 × 3^2 × 7' },
        { q: 'Which number is 3^2 × 5 × 11?', a: '495' },
        { q: 'Work out (2^6 × 7^3) ÷ (2^2 × 7), in index form.', a: '2^4 × 7^2' },
      ],
      stretch: [
        { q: '2^4 × 3^6 is a square number. What is its square root?', a: '2^2 × 3^3, which is 108' },
        { q: 'What is the smallest number to multiply 2^3 × 3^2 × 5 by to make a square?', a: '10: every index must be even' },
        { q: '2^a × 3^b is between 50 and 100. Both a and b are at least 1. Find every answer.', a: '54, 72 and 96' },
      ],
    },
    notes: 'The slip to expect is stopping too soon, with a 4, 6 or 9 still in the list. Ask "is every number here a prime?" Then multiply back to check. When two numbers are multiplied, a prime with no index shown counts as index 1, not 0.',
  },
  {
    title: 'Mixed practice: pass it on',
    skills: 'mixed',
    can: [1, 2, 3, 4, 5],
    hook: {
      ask: 'You know a secret. Every 10 minutes, everyone who knows it tells one new person. How long until all 8 billion people on Earth know?',
      options: ['About 6 hours', 'About 6 weeks', 'About 6 years'],
      payoff: 'About 6 hours. The number who know doubles each time. 2^(10) is about 1000, so 2^(30) = (2^(10))^3 is about 1000 × 1000 × 1000, which is a billion. Three more doublings give 2^(33), over 8 billion. That is 33 lots of 10 minutes: five and a half hours.',
      see: { title: 'Doubling: why growth surprises us', path: 'big-ideas/doubling.html' },
    },
    deeper: {
      q: 'How many digits does 2^(10) × 5^(12) have? No calculator. Then make up a product of a power of 2 and a power of 5 that has exactly 20 digits.',
      a: '12 digits. Pair each 2 with a 5: 2^(10) × 5^(10) = 10^(10), with 5^2 = 25 left over. So it is 25 followed by ten zeros. For 20 digits, 2^(19) × 5^(19) = 10^(19) works, and there are others.',
    },
    notes: 'In question 34, there is no index rule for taking away, so work out the numbers or divide each part by 2^3. In question 35, write all three with the index 10. In question 36, write the last digits of 7, 7^2, 7^3 and so on, until they repeat.',
  },
];
