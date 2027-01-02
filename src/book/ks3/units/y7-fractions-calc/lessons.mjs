// Teacher lesson plans for this unit: the hand-written parts only. The rest is generated from page.html.
// Fields and rules: docs/ks3-lesson-plans-plan.md. Every number here goes through the maths accuracy gate.
export const LESSONS = [
  {
    title: 'Same-size pieces first',
    skills: [1],
    can: [1],
    hook: {
      ask: 'Do not work it out. Which number is 12/13 + 7/8 closest to?',
      options: ['1', '2', '19', '21'],
      payoff: '2. 12/13 is nearly 1, and so is 7/8, so together they are nearly 2. When 13-year-olds in the United States were asked this in a big survey, more than half chose 19 or 21. They had added the numerators or the denominators. A quick look at the size would have told them.',
    },
    activity: {
      title: 'make exactly 1',
      steps: [
        'A unit fraction has a numerator of 1, such as 1/5. In pairs, find three different unit fractions that add up to exactly 1.',
        'Now find four different ones that add up to exactly 1. Is there more than one way?',
        'Prove each answer to another pair with a common denominator.',
      ],
      listen: 'the only set of three is 1/2 + 1/3 + 1/6. There are six sets of four, such as 1/2 + 1/4 + 1/6 + 1/12. A good first thought: 1/2 has to be in it.',
    },
    routes: {
      build: [
        { q: '1/4 + 3/8: 1/4 is the same as 2/8. Now add.', a: '5/8' },
        { q: '4/5 − 1/2: in tenths, that is 8/10 − 5/10.', a: '3/10' },
        { q: '1/6 + 1/9: in eighteenths, that is 3/18 + 2/18.', a: '5/18' },
      ],
      use: [
        { q: 'Work out 3/4 + 1/6.', a: '11/12' },
        { q: 'Work out 5/8 − 1/3.', a: '7/24' },
        { q: 'Work out 4/9 + 1/6.', a: '11/18' },
      ],
      stretch: [
        { q: 'Work out 1/2 − 1/3, then 1/3 − 1/4, then 1/4 − 1/5. What will 1/5 − 1/6 be?', a: '1/6, 1/12, 1/20, then 1/30' },
        { q: '□/3 + □/4 = 11/12. Find the two missing numbers.', a: '2/3 + 1/4' },
        { q: 'A jug is 3/4 full. Pour out 1/6 of a jugful, then pour in 1/3 of a jugful. Does it overflow?', a: 'No: it is 11/12 full' },
      ],
    },
    notes: 'The slip to expect is adding the numerators and adding the denominators. Test it: 1/2 + 1/2 would be 2/4, which is a half again. Ask "what size are the pieces?" before every sum. Any common denominator works. The lowest one keeps the numbers small.',
  },
  {
    title: 'Can dividing make it bigger?',
    skills: [2, 3],
    can: [2, 3],
    hook: {
      ask: 'What is 10 ÷ 1/2?',
      options: ['5', '10', '20'],
      payoff: '20. It asks how many halves fit into 10. Two fit into each 1, so 20 fit into 10. 5 is the answer to a different question: 10 ÷ 2. Dividing a positive number by a number between 0 and 1 makes it bigger.',
    },
    activity: {
      title: 'fold, shade, multiply',
      kit: 'a sheet of scrap paper each',
      steps: [
        'Fold a sheet into three equal strips, open it, and shade two of them.',
        'Turn it round. Fold it into four equal strips the other way, and shade three of those with lines.',
        'How many pieces are shaded twice, and out of how many? Which multiplication have you drawn?',
      ],
      listen: '6 of the 12 pieces are shaded twice, so 2/3 × 3/4 = 6/12, which is 1/2. The numerators multiply to count those pieces. The denominators multiply to count all the pieces.',
    },
    routes: {
      build: [
        { q: '2/5 × 3/4: 2 × 3 = 6 and 5 × 4 = 20. Now simplify 6/20.', a: '3/10' },
        { q: '4 ÷ 1/3: three thirds fit into 1. How many fit into 4?', a: '12' },
        { q: '2/7 ÷ 3/5 is the same as 2/7 × 5/3. Multiply.', a: '10/21' },
      ],
      use: [
        { q: 'Work out 7/8 × 4/21.', a: '1/6' },
        { q: 'Work out 9/10 ÷ 3/5.', a: '3/2, which is 1 1/2' },
        { q: 'Work out 2/9 × 15.', a: '10/3, which is 3 1/3' },
      ],
      stretch: [
        { q: 'Work out 2/3 × 3/4 × 4/5 × 5/6. Look before you multiply.', a: '1/3: most of it cancels' },
        { q: '□ ÷ 2/3 = 9/10. What is the missing fraction?', a: '3/5' },
        { q: 'With no working, put 6, 6 × 2/3 and 6 ÷ 2/3 in order, smallest first.', a: '6 × 2/3, then 6, then 6 ÷ 2/3' },
      ],
    },
    notes: 'The slip to expect is turning the wrong fraction upside down. Say it as you write it: keep the first, change the sign, flip the second. Start with questions such as 4 ÷ 1/3, where students can count the pieces, so that the rule has a reason.',
  },
  {
    title: 'Seventeen goats',
    skills: [4, 5],
    can: [4, 5],
    hook: {
      ask: 'Three friends own 17 goats. Ana should get 1/2 of them, Ben 1/3 and Cal 1/9. No goat may be cut up! Can they do it?',
      options: ['No, it is impossible', 'Yes, just as they are', 'Yes, if they borrow a goat'],
      payoff: 'Yes, if they borrow a goat. With 18 goats, Ana gets 9, Ben gets 6 and Cal gets 2. That makes 17, so the borrowed goat goes home. The trick is that 1/2 + 1/3 + 1/9 is 17/18, not 1. Each friend gets a little more than a true share of 17. If you said impossible, you had a point: exact shares of 17 would mean cutting a goat.',
    },
    activity: {
      title: 'recipe rescue',
      steps: [
        'A recipe for 4 people needs 1 1/2 cups of rice, 2/3 of a cup of beans and 2 1/4 cups of stock.',
        'In pairs, one of you changes it to serve 6 people. The other changes it to serve 2.',
        'Add your two amounts of each thing. Together they should be enough for 8.',
      ],
      listen: '6 people need 2 1/4, 1 and 3 3/8. 2 people need 3/4, 1/3 and 1 1/8. Together that is 3, 1 1/3 and 4 1/2, which is double the recipe.',
    },
    routes: {
      build: [
        { q: '2 1/4 + 1 1/2: that is 9/4 + 6/4. Add, then write a mixed number.', a: '15/4, which is 3 3/4' },
        { q: '1 2/5 × 5: 1 2/5 is 7/5. Now multiply by 5.', a: '7' },
        { q: '4/9 of 63: 63 ÷ 9 = 7. Now multiply by 4.', a: '28' },
      ],
      use: [
        { q: 'Work out 4 1/6 − 2 3/4.', a: '1 5/12' },
        { q: 'Work out 2 4/5 ÷ 7/10.', a: '4' },
        { q: 'What fraction of 2 hours is 45 minutes?', a: '3/8' },
      ],
      stretch: [
        { q: 'Find 1/2 of 2/3 of 3/4 of 80.', a: '20' },
        { q: '3 1/3 × □ = 5. What is the missing number?', a: '1 1/2' },
        { q: 'A race is 5 1/4 km long. There is a flag at the start, at the finish and every 3/4 km between. How many flags?', a: '8: seven gaps need eight flags' },
      ],
    },
    notes: 'The slip to expect is multiplying the whole numbers and the fractions separately, so that 1 1/2 × 2 2/3 becomes 2 1/3. Check the size: 1 × 2 2/3 is already more than 2 1/3, so that cannot be right. The answer is 4. Improper fractions are safer. In "what fraction of" questions, make the units match before anything else.',
  },
  {
    title: 'Mixed practice: a third off, a third on',
    skills: 'mixed',
    can: [1, 2, 3, 4, 5],
    hook: {
      ask: 'A £90 coat goes down by 1/3 of its price. Then the new price goes up by 1/3. Is it back to £90?',
      options: ['Yes, it is £90 again', 'No, it is less', 'No, it is more'],
      payoff: 'No, it is less. 1/3 of £90 is £30, so it drops to £60. 1/3 of £60 is only £20, so it goes up to £80. The second third is a third of a smaller amount. To get back to £90 it would have to go up by 1/2.',
    },
    deeper: {
      q: '1/2 = 1/3 + 1/6, and 1/3 = 1/4 + 1/12. Write 1/5 in the same way, then 1/10. What is the rule?',
      a: '1/5 = 1/6 + 1/30, and 1/10 = 1/11 + 1/110. Make the denominator 1 bigger for the first fraction. Multiply the old and new denominators for the second. It works for any unit fraction.',
    },
    notes: 'For questions 25, 27 and 34 a bar drawn in equal parts does most of the work: find one part, then build the whole. In question 35, the first totals are 1/2, 2/3 and 3/4. Ask students to look for a pattern before they add all nine.',
  },
];
