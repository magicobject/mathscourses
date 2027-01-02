// Teacher lesson plans for this unit: the hand-written parts only. The rest is generated from page.html.
// Fields and rules: docs/ks3-lesson-plans-plan.md. Every number here goes through the maths accuracy gate.
export const LESSONS = [
  {
    title: 'Every way it can happen',
    skills: [1, 2],
    can: [1, 2],
    hook: {
      ask: 'Roll two dice and take the smaller number from the larger. If you get 0, 1 or 2, your teacher wins. If you get 3, 4 or 5, you win. Is it fair?',
      options: ['Yes: three numbers each', 'No, it helps the teacher', 'No, it helps you'],
      payoff: 'No, it helps the teacher. Draw the grid of 36 equal cells. A difference of 0, 1 or 2 fills 6 + 10 + 8 = 24 of them. So your teacher wins 24/36 = 2/3 of the time. Three numbers each sounds fair, but the numbers are not equally likely.',
    },
    activity: {
      title: 'race of the totals',
      kit: 'two dice for each group',
      steps: [
        'In fours, each choose a different number from 1 to 12. It is your runner.',
        'Roll both dice and add. If the total is your runner, move one step. First to 3 steps wins. Nobody there after 25 rolls? The furthest ahead wins, and a tie is shared.',
        'Now change the rule: multiply instead. Which numbers would you choose?',
      ],
      listen: '1 can never move, and 7 is the best choice: it has 6 cells out of 36. For multiplying, 6 and 12 are best, with 4 cells each. Say "count the cells", not "it feels lucky".',
    },
    routes: {
      build: [
        { q: 'Each of 3 breads goes with 6 fillings. How many sandwiches?', a: '18' },
        { q: 'List the two-digit numbers made from 5 and 8, with repeats. Start 55, 58.', a: '55, 58, 85, 88' },
        { q: 'On two dice, 1 and 3, 2 and 2, 3 and 1 make 4. Find the chance of 4.', a: '3/36 = 1/12' },
      ],
      use: [
        { q: 'A coin is flipped and a dice with 8 faces is rolled. How many outcomes are there?', a: '16' },
        { q: 'Two fair dice are rolled. Find the probability of a total of 9.', a: '1/9' },
        { q: 'Two fair dice are rolled. Find the probability of at least one 1.', a: '11/36' },
      ],
      stretch: [
        { q: 'How many numbers use three different digits from 1, 2, 3, 4?', a: '24' },
        { q: 'Multiply two dice. Is odd or even more likely? Find both chances.', a: 'Even: 3/4. Odd is 1/4' },
        { q: 'A grid for two spinners, each with 2 or more sections, has 12 cells. What are they?', a: '2 and 6 sections, or 3 and 4' },
      ],
    },
    notes: 'The slip to expect is treating 3 and 5 as the same roll as 5 and 3. Use two dice of different colours and the two rolls look different straight away. In a list, keep the first item still while the second one changes. Ask "how do you know you have them all?"',
  },
  {
    title: 'Count what you want',
    skills: [3, 4],
    can: [3, 4, 5],
    hook: {
      ask: 'You go to the station at a random time each day and take the first train that comes. A beach train comes every 10 minutes. So does a town train. Could you end up at the beach 9 days out of 10?',
      options: ['No, it must be about half', 'Only by luck', 'Yes, it can be expected'],
      payoff: 'Yes, it can be expected. Say beach trains leave at 0, 10, 20 and so on, and town trains one minute later, at 1, 11, 21. Ten minutes are equally likely for you to arrive in. In 9 of them the next train goes to the beach. In only 1 it goes to town. Two outcomes do not have to be equally likely.',
    },
    activity: {
      title: 'the secret bag',
      steps: [
        'A bag holds 12 counters in four colours. Red is 1/3. Not blue is 3/4. Green is 1/6. The rest are yellow. What is in it?',
        'In secret, design a bag of 20 counters. Write clues for it, with one "not" and one "or".',
        'Swap clues with your partner. Is there only one bag that fits?',
      ],
      listen: 'the bag has 4 red, 3 blue, 2 green and 3 yellow. Good thinkers turn "not blue is 3/4" into "blue is 1/4" at once. If two bags fit, the clues need one more fact.',
    },
    routes: {
      build: [
        { q: 'Of 12 counters, 4 are white. Not white is 8 out of 12. Simplify.', a: '2/3' },
        { q: 'The probability of snow is 0.08. Work out 1 − 0.08 for no snow.', a: '0.92' },
        { q: 'Cards 1 to 20 have four multiples of 5 and one 13. Find the chance of either.', a: '5/20 = 1/4' },
      ],
      use: [
        { q: 'A letter is picked from MATHEMATICS. Find the probability of a vowel.', a: '4/11' },
        { q: 'A spinner is red (0.4), blue (0.15) or green. Find the chance of blue or green.', a: '0.6' },
        { q: 'A card is picked from 1 to 50. Find the chance that it is not a square number.', a: '43/50' },
      ],
      stretch: [
        { q: 'A bag has 24 counters. Not red is 5/8. How many are red?', a: '9' },
        { q: 'A and B cannot both happen. A is twice as likely as B. Neither is 0.4. Find both.', a: 'A is 0.4 and B is 0.2' },
        { q: 'Pick from 1 to 12. Why is even or in the 3 times table not 6/12 + 4/12?', a: 'It is 8/12. Adding counts 6 and 12 twice' },
      ],
    },
    notes: 'The slip to expect is adding when both things can happen at once. Before anyone adds, ask "can one result be both?" If it can, count the list instead. Another slip is counting the colours, not the counters.',
  },
  {
    title: 'Mixed practice: 9 or 10?',
    skills: 'mixed',
    can: [1, 2, 3, 4, 5],
    hook: {
      ask: 'Roll three dice and add them. Six different sets of numbers make 9, such as 1, 2, 6. Six different sets make 10. Which total comes up more often?',
      options: ['9', '10', 'They are the same'],
      payoff: '10, but only just. The sets are not equally likely. 1, 2, 6 can land in 6 orders, 1, 4, 4 in 3 orders, and 3, 3, 3 in only one. Counted in order, there are 6 × 6 × 6 = 216 rolls: 25 make 9 and 27 make 10. The scientist Galileo was asked about this about 400 years ago, and he counted the same way.',
    },
    deeper: {
      q: 'Ali flips 3 fair coins and Bea flips 2. Ali wins if he gets more heads than Bea. If not, Bea wins. Who is more likely to win?',
      a: 'Neither: it is exactly fair. There are 8 × 4 = 32 equal outcomes, and Ali has more heads in 16. Why? Ali has one more coin, so he always has either more heads than Bea or more tails, but never both. Heads and tails are equally likely, so each happens half the time.',
    },
    notes: 'For question 28, draw a 5 by 4 grid. In question 29, list the prime totals first: 2, 3, 5, 7 and 11. For question 30, draw a 3 by 3 grid for each pair of dice, as each number appears twice. In question 31, the biggest total must still be 12, which gives the biggest number at once.',
  },
];
