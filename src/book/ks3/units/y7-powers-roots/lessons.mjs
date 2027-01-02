// Teacher lesson plans for this unit: the hand-written parts only. The rest is generated from page.html.
// Fields and rules: docs/ks3-lesson-plans-plan.md. Every number here goes through the maths accuracy gate.
export const LESSONS = [
  {
    title: 'Squares, cubes and the way back',
    skills: [1, 2],
    can: [1, 2],
    hook: {
      ask: 'Add up the first 20 odd numbers: 1 + 3 + 5 and so on, up to 39. What is the total?',
      options: ['About 200', 'Exactly 400', 'About 780'],
      payoff: 'Exactly 400, which is 20². Start with 1 square. Wrap 3 round it in an L shape to make 2 by 2. Wrap 5 round that to make 3 by 3. After 20 odd numbers you have a 20 by 20 square.',
      see: { title: 'Add up the odd numbers. What do you get?', path: 'big-ideas/odd-numbers.html' },
    },
    asides: [
      {
        after: 5,
        title: 'Is 7 the only one?',
        q: '7² = 49. Is there another number you can square to make 49?',
        a: 'Yes, −7. A negative times a negative is positive, so (−7)² = −7 × −7 = 49. Two numbers square to 49, but the sign √ means the positive one, so √49 = 7. Keep the brackets when you type (−7)²: without them many calculators square the 7 first and show −49.',
      },
    ],
    activity: {
      title: 'wrap the square',
      kit: 'squared paper',
      steps: [
        'Draw one square. Wrap an L shape round two sides to make a 2 by 2 square. How many squares did you add?',
        'Keep wrapping until you reach 6 by 6. Write down how many squares each L adds.',
        'Predict, with no drawing: how many squares turn an 11 by 11 into a 12 by 12?',
      ],
      listen: 'the Ls add 3, 5, 7, 9 and 11. The prediction is 23, because there are two sides of 11 and one corner. It is also 144 − 121.',
    },
    routes: {
      build: [
        { q: '15²: 15 × 10 = 150 and 15 × 5 = 75. Add them.', a: '225' },
        { q: '√9: which number times itself makes 9?', a: '3' },
        { q: '11³: 11 × 11 = 121, then 121 × 11 = ?', a: '1331' },
      ],
      use: [
        { q: 'Work out 14² − 12².', a: '52' },
        { q: 'Add √100 to the cube root of 1000.', a: '20' },
        { q: 'Work out √225 − 2³.', a: '7' },
      ],
      stretch: [
        { q: 'Work out 1³ + 2³ + 3³. Then add 4³. What kind of number do you get each time?', a: '36 and 100: square numbers' },
        { q: 'Two square numbers add to 169. Neither is 0. Find them.', a: '25 and 144' },
        { q: 'How many cube numbers are there from 1 to 2000?', a: '12 of them: 12³ is 1728 and 13³ is 2197' },
      ],
    },
    notes: 'The slip to expect is 4² = 8. Draw the 4 by 4 square each time it happens: squaring is an area, not a doubling. In the same way √36 is the side of a square, not half of it. Students who finish early can look for numbers that are both square and cube. The opening puzzle is also in "I want to know more" on the unit page, so keep that closed until the end.',
  },
  {
    title: 'Powers race ahead, roots hide',
    skills: [3, 4],
    can: [3, 4, 5],
    hook: {
      ask: 'Imagine you could fold a sheet of paper in half 42 times. How thick would it be?',
      options: ['As thick as a door', 'As high as a mountain', 'Further than the Moon'],
      payoff: 'Further than the Moon. 42 folds make 2^(42) layers, which is more than 4 million million. At about 0.1 millimetres a layer that is about 440,000 kilometres. The Moon is about 384,000 kilometres away.',
      see: { title: 'Doubling: why growth surprises us', path: 'big-ideas/doubling.html' },
    },
    activity: {
      title: 'fold it',
      kit: 'a sheet of scrap paper each, and a calculator for each pair',
      steps: [
        'Fold a sheet in half as many times as you can. Write down the number of layers after each fold.',
        'Write each number of layers as a power of 2.',
        'Keep the list going with no paper. Which fold is the first to pass 1000 layers?',
      ],
      listen: '2, 4, 8, 16 and so on: the index counts the folds. The tenth fold gives 1024. Someone may ask about no folds: one layer, so 2^0 = 1.',
    },
    routes: {
      build: [
        { q: '2^9: keep doubling. 32, 64, 128, 256, …?', a: '512' },
        { q: '1^7 is seven 1s multiplied together. What is it?', a: '1' },
        { q: '7² = 49 and 8² = 64. √55 is between which two whole numbers?', a: '7 and 8' },
      ],
      use: [
        { q: 'Work out 3^5.', a: '243' },
        { q: 'Work out 10^5 ÷ 10^2.', a: '1000' },
        { q: 'Between which two whole numbers is √110?', a: '10 and 11' },
      ],
      stretch: [
        { q: 'Which is greater, 2^(10) or 10^3?', a: '2^(10): 1024 beats 1000' },
        { q: '16 is both 2^4 and 4^2. Write 256 as a power in three ways.', a: 'For example, 2^8, 4^4 and 16^2' },
        { q: 'How many whole numbers have a square root between 5 and 6?', a: 'Ten: 26 to 35' },
      ],
    },
    notes: 'The index counts how many of the base are multiplied. It is not a multiplier, so 2^5 is 32 and not 10. For roots, write the square numbers on each side first. √2 is an exact length, the diagonal of a 1 by 1 square. What a calculator shows is only close to it.',
  },
  {
    title: 'Mixed practice: faster than a calculator',
    skills: 'mixed',
    can: [1, 2, 3, 4, 5],
    hook: {
      ask: '35² = 1225 and 75² = 5625. What is 85²? No calculator, five seconds.',
      options: ['6425', '7225', '8525'],
      payoff: '7225. Multiply the first digit by the next number up: 8 × 9 = 72. Then write 25. It works because you can cut a strip off an 85 by 85 square and turn it to make 90 by 80, which is 7200, with a 5 by 5 square left over.',
    },
    asides: [
      {
        after: 26,
        title: 'Is 12,345,678 a square number?',
        q: 'Write the last digit of each square from 0² to 10². Which digits never appear? So is 12,345,678 a square number?',
        a: 'No. The last digits are 0, 1, 4, 9, 6, 5, 6, 9, 4, 1, 0, so 2, 3, 7 and 8 never appear. Only the last digit of a number decides the last digit of its square, so this is true of every square, and 12,345,678 ends in 8. It works one way only: 26 ends in 6 and is not a square.',
      },
    ],
    deeper: {
      q: 'Does the trick for squaring numbers that end in 5 work for 105²? Find out, then explain why it works.',
      a: 'Yes: 10 × 11 = 110, so 105² = 11,025. Make one side 5 longer and the other 5 shorter: 110 × 100 = 11,000. That is always 25 less than the square.',
    },
    notes: 'Flip it questions ask for a side from an area or an edge from a volume, so have students sketch the shape before they calculate. Question 30 is a real investigation. Share the numbers out round the room and collect which ones can be done before anyone looks for the reason.',
  },
];
