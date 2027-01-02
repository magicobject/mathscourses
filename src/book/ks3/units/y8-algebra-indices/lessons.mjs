// Teacher lesson plans for this unit: the hand-written parts only. The rest is generated from page.html.
// Fields and rules: docs/ks3-lesson-plans-plan.md. Every number here goes through the maths accuracy gate.
export const LESSONS = [
  {
    title: 'The trouble with giants',
    skills: [1],
    can: [1],
    hook: {
      ask: 'In a film, a gorilla is made 10 times as tall, 10 times as wide and 10 times as deep. How many times as heavy is it now?',
      options: ['10 times', '30 times', '1000 times'],
      payoff: '1000 times. Think of a cube of side x. Its volume is x × x × x. Make every side 10x and you get 10x × 10x × 10x, which is 1000 lots of x³. But cut across a leg bone and its area is only 10 × 10 = 100 times as big, so each part of it carries 10 times the load. A real giant could hardly stand.',
    },
    activity: {
      title: 'the great x race',
      kit: 'scrap paper for four cards for each pair',
      steps: [
        'Write x, 2x, x² and x³ on four cards. Put them in order, smallest first, for x = 3.',
        'Predict the order for x = 2 and for x = 1/2. Then work out the values and check.',
        'Is there a number that makes x, x² and x³ all equal? Is there more than one?',
      ],
      listen: 'for x = 3 the order is x, 2x, x², x³: 3, 6, 9, 27. For x = 2, 2x and x² tie at 4. For x = 1/2 it turns round: x³ is 1/8, x² is 1/4, x is 1/2 and 2x is 1. All three are equal when x is 1, and also when x is 0.',
    },
    routes: {
      build: [
        { q: 'm × m × m × m × m: count the copies of m.', a: 'm^5' },
        { q: '3x² when x = 4: square first, so 3 × 16.', a: '48' },
        { q: 'a × a × b × b × b: 2 copies of a and 3 of b.', a: 'a²b³' },
      ],
      use: [
        { q: 'Find the value of x³ − x when x = 4.', a: '60' },
        { q: 'Write 5 × t × t × t in a shorter way.', a: '5t³' },
        { q: 'Find the value of x² when x = −6.', a: '36' },
      ],
      stretch: [
        { q: 'When x = 3, which is greater: 2x³ or (2x)²?', a: '2x³: 54 beats 36' },
        { q: '3x² = 75. Find both values of x.', a: '5 and −5' },
        { q: 'x is a positive whole number and x³ is less than 100. What could x be?', a: '1, 2, 3 or 4' },
      ],
    },
    notes: 'The slip to expect is 3x² worked out as (3x)². The power belongs only to the thing it touches, so square first and then multiply. Write 3 × x × x underneath. The other slip is x³ as 3x. Put in x = 10: one is 1000 and the other is 30.',
  },
  {
    title: 'Copies on, copies off',
    skills: [2, 3],
    can: [2, 3],
    hook: {
      ask: 'Choose 2, 3, 5 or 10. Multiply its square by its cube. Then divide by your number to the power 4. What will everyone get?',
      options: ['Everyone gets 1', 'Everyone gets their own number', 'There is no pattern'],
      payoff: 'Everyone gets their own number. x² × x³ is five copies of x multiplied together. Dividing by x^4 cancels four of them, and one x is left. With 2, it is 4 × 8 = 32, and 32 ÷ 16 = 2. Algebra shows that it works for every number except 0, without trying them all.',
      see: { title: 'Think of a number', path: 'big-ideas/think-of-a-number.html' },
    },
    activity: {
      title: 'the missing headings',
      steps: [
        'Draw a 2 by 2 multiplication grid with no headings. In the first row write 2x^5 and 10x³. In the second row write 3x^7 and 15x^5.',
        'Find a heading for each row and each column, so that every multiplication is right.',
        'There is more than one answer. How many can you find?',
      ],
      listen: 'look for what each row shares. One answer is rows 2x and 3x³, with columns x^4 and 5x². Move one x from both columns to both rows, and every product stays the same: 2x² and 3x^4, with x³ and 5x. Rows 2 and 3x², or 2x³ and 3x^5, work too.',
    },
    routes: {
      build: [
        { q: 'a^5 × a^4: five copies, then four more.', a: 'a^9' },
        { q: '3x² × 6x^4: the numbers make 18. Now do the powers.', a: '18x^6' },
        { q: '12n^9 ÷ 4n³: the numbers make 3. Now do the powers.', a: '3n^6' },
      ],
      use: [
        { q: 'Simplify 7y × 2y^5.', a: '14y^6' },
        { q: 'Simplify 30a^8 ÷ 5a^7.', a: '6a' },
        { q: 'Simplify 4ab³ × 5a²b.', a: '20a³b^4' },
      ],
      stretch: [
        { q: '□ × 3x² = 21x^7. What is missing?', a: '7x^5' },
        { q: 'Simplify 6x³ × 4x^5 ÷ 8x².', a: '3x^6' },
        { q: 'Write 12x^5 as a product of two terms in three ways.', a: 'For example, 3x² × 4x³, 2x × 6x^4 and 12x³ × x²' },
      ],
    },
    notes: 'Both skills are optional here: they are GCSE work. Numbers and powers follow different rules: multiply the numbers, but add the indices. Use two colours for them. A letter with no index has index 1, so x × x^6 is x^7.',
  },
  {
    title: 'Is that an add or a times?',
    skills: [4, 5],
    can: [4, 5],
    hook: {
      ask: 'Jo writes x² + x² = x³. For which numbers x is that true?',
      options: ['Every number', 'No number at all', 'Just two numbers'],
      payoff: 'Just two numbers: 2 and 0. x² + x² is two lots of x², so it is 2x². But x³ is x lots of x². They match when x is 2, as 4 + 4 = 8, and when x is 0. Try 4: 16 + 16 = 32, but 4³ is 64. So Jo’s rule is wrong, even though it works if you happen to test it with 2.',
    },
    activity: {
      title: 'two families and a stranger',
      steps: [
        'On the board: (x²)³, x³ + x³, x³ × x³, x² + x^4, x × 2x², (x³)², 3x³ − x³.',
        'In pairs, sort them into two families. In each family, all are equal. One stranger fits in neither.',
        'Put in x = 2 to check every one.',
      ],
      listen: '(x²)³, x³ × x³ and (x³)² are all x^6, which is 64 when x = 2. x³ + x³, x × 2x² and 3x³ − x³ are all 2x³, which is 16. The stranger is x² + x^4: unlike terms, so it stays as it is. Its value is 20.',
    },
    routes: {
      build: [
        { q: '(a^5)³: three lots of five copies of a.', a: 'a^(15)' },
        { q: '(4x³)²: 4² = 16. Now do the power of x.', a: '16x^6' },
        { q: '8y² + 2y² − y: only the y² terms are alike.', a: '10y² − y' },
      ],
      use: [
        { q: 'Simplify (m^6)^4.', a: 'm^(24)' },
        { q: 'Simplify (2x^5)³.', a: '8x^(15)' },
        { q: 'Simplify 9a³ − 4a³ + 2a.', a: '5a³ + 2a' },
      ],
      stretch: [
        { q: 'Simplify (2x²)³ + x × x^5.', a: '9x^6' },
        { q: 'A cube has edges of 3x² cm. Find its total surface area.', a: '54x^4 square cm' },
        { q: '(□x^4)² = 49x^8. Which two numbers could the box be?', a: '7 or −7' },
      ],
    },
    notes: 'Both skills are optional here: they are GCSE work. Before anything else, ask "is this adding or multiplying?" Adding counts like terms and the power does not change. To check an answer, put in x = 3. Avoid 0 and 1, and take care with 2, because wrong answers can look right with those.',
  },
  {
    title: 'Mixed practice: squares times squares',
    skills: 'mixed',
    can: [1, 2, 3, 4, 5],
    hook: {
      ask: 'Choose any two square numbers, such as 4 and 9, and multiply them. Is the answer always a square number?',
      options: ['Always', 'Sometimes', 'Never'],
      payoff: 'Always. Call the two numbers a² and b². Then a² × b² = a × a × b × b = (ab) × (ab), which is (ab)². So 4 × 9 = 36 = 6². Two lines of algebra settle it for every pair. Adding is different: 9 + 16 = 25 is a square number, but 4 + 9 = 13 is not.',
    },
    deeper: {
      q: 'Amira multiplies the indices in question 27. Is there any pair of positive whole numbers a and b where her way gives the right answer, so that x^a × x^b does equal x^(a × b) for every x?',
      a: 'Only 2 and 2: x² × x² = x^4. She needs a + b = a × b. If one of them is 1, adding gives 1 more than multiplying. If both are at least 2, multiplying gives more, unless both are 2. One lucky example does not make a rule.',
    },
    notes: 'The closing questions are optional GCSE work, except question 34. In question 31, try two powers that are the same, then two that are different. In question 32, square the whole bracket first. In question 34, try x = 1, 2, 3 and so on, and see which squares divide into 72.',
  },
];
