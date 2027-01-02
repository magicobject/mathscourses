// Teacher lesson plans for this unit: the hand-written parts only. The rest is generated from page.html.
// Fields and rules: docs/ks3-lesson-plans-plan.md. Every number here goes through the maths accuracy gate.
export const LESSONS = [
  {
    title: 'What comes next?',
    skills: [1, 2],
    can: [1, 2],
    hook: {
      ask: 'You cut a round pizza with straight cuts. 1 cut makes 2 pieces. 2 cuts can make 4. What is the most pieces you can make with 3 cuts?',
      options: ['6', '7', '8'],
      payoff: '7. The third cut can cross the other two, so it goes through 3 pieces and adds 3. The pieces do not have to be the same size. With no cuts there is 1 piece, so the sequence is 1, 2, 4, 7, 11. The gaps are 1, 2, 3, 4. It has a clear rule, but it is not arithmetic, because the gaps are not all the same. Guessing "double it" after two terms was a trap.',
      see: { title: 'Cutting a pizza', path: 'big-ideas/pizza-cuts.html' },
    },
    activity: {
      title: 'the odd one in',
      steps: [
        'In secret, write an arithmetic sequence with six terms. Change one term, but not the first or the last.',
        'Swap. Find the wrong term and put it right.',
        'How many gaps does one wrong term spoil? What if it were the first or the last?',
      ],
      listen: 'one wrong term in the middle spoils two gaps: one is too big and the next is too small, or the other way round. In 5, 12, 20, 26, 33, 40 the gaps are 7, 8, 6, 7, 7, so 20 should be 19. A wrong term at an end spoils only one gap.',
    },
    routes: {
      build: [
        { q: 'Start at 9 and add 5: 9, 14, 19. Write the next two terms.', a: '24 and 29' },
        { q: '45, 38, 31, 24: each term is 7 less. What is the common difference?', a: '−7' },
        { q: '2, 6, 18: each term is 3 times the one before. What is next?', a: '54' },
      ],
      use: [
        { q: 'The first term is 60 and the rule is "subtract 9". Write the first five terms.', a: '60, 51, 42, 33, 24' },
        { q: 'What is the common difference of 13, 25, 37, 49?', a: '12' },
        { q: 'Is 5, 10, 20, 40 arithmetic? Say why.', a: 'No: the gaps are 5, 10 and 20' },
      ],
      stretch: [
        { q: '7, □, □, 31 is arithmetic. Find the two missing terms.', a: '15 and 23' },
        { q: '100, 93, 86 carries on in the same way. What is the first negative term?', a: '−5' },
        { q: 'The rule is "double it, then take away 3". Which first term gives the same number for ever?', a: '3' },
      ],
    },
    notes: 'The slip to expect is calling any list that goes up arithmetic. Have students write the gaps under the list every time. Two terms are never enough to be sure of a rule. When a sequence goes down, the common difference is negative, so write its sign.',
  },
  {
    title: 'Jump straight to the hundredth',
    skills: [3, 4],
    can: [3, 4],
    hook: {
      ask: 'Six sticks make a hexagon. Put 100 hexagons in a row, so that each one shares a side with the next. How many sticks do you need?',
      options: ['500', '501', '595', '600'],
      payoff: '501. The first hexagon needs 6 sticks. Each new one needs only 5 more, because one side is already there. So the sequence is 6, 11, 16, 21. Think of it as 1 stick to start, then 5 for every hexagon: 5n + 1. For 100 hexagons that is 501. 600 counts all the shared sticks twice.',
      see: { title: 'Squares made of matchsticks', path: 'big-ideas/matchstick-squares.html' },
    },
    activity: {
      title: 'the human sequence',
      steps: [
        'Stand in a line and count along it: 1, 2, 3 and so on. Your number is your position, n. Work out 4n + 3.',
        'Say your answers in order along the line. What do you hear?',
        'If the line went on for ever, would anyone say 50? Which position would say 203?',
      ],
      listen: 'the terms go up by 4, which is the number multiplying n. Nobody says 50, because 50 − 3 = 47, and 47 is not in the 4 times table. Position 50 says 203, because 203 − 3 = 200 and 200 ÷ 4 = 50.',
    },
    routes: {
      build: [
        { q: 'The rule is 8n + 1. For the 5th term, 8 × 5 = 40. Now add 1.', a: '41' },
        { q: 'The rule is 3n − 2. Put in n = 1, then 2, then 3.', a: '1, 4, 7' },
        { q: 'Patterns have 3, 9 and 15 dots. Each has 6 more. How many dots are in pattern 5?', a: '27' },
      ],
      use: [
        { q: 'The rule is 9n − 5. Find the 12th term.', a: '103' },
        { q: 'The rule is 30 − 4n. Write the first three terms.', a: '26, 22, 18' },
        { q: 'Patterns 1, 2 and 3 have 8, 11 and 14 tiles. How many tiles are in pattern 10?', a: '35' },
      ],
      stretch: [
        { q: 'The rule is 6n + 5. Which position has the term 95?', a: 'The 15th' },
        { q: '9, 13, 17, 21 has the rule 4n + □. What is the missing number?', a: '5' },
        { q: 'One sequence has the rule 3n + 2. Another has 5n + 3. Which numbers under 50 are in both?', a: '8, 23 and 38' },
      ],
    },
    notes: 'The slip to expect is mixing up the two kinds of rule: "add 4" gets you to the next term, but 4n + 3 takes you straight to any term. The other slip is multiplying the first term by the position you want, so that the 10th term of 5, 8, 11 becomes 50. Test every rule on the first two terms before trusting it.',
  },
  {
    title: 'Mixed practice: which job pays more?',
    skills: 'mixed',
    can: [1, 2, 3, 4, 5],
    hook: {
      ask: 'Two jobs last 10 days. Job A pays £100 every day. Job B pays £1 on day 1, £2 on day 2, £4 on day 3, and keeps doubling. Which pays more in total?',
      options: ['Job A, by a lot', 'Job B, by a little', 'They pay the same'],
      payoff: 'Job B, by a little. Job A pays £1000. Job B pays £1, £2, £4, £8, £16, £32, £64, £128, £256 and £512, which adds up to £1023. Up to day 9, Job A is well ahead: £900 against £511. Adding the same amount wins at first, but doubling catches up in the end.',
    },
    deeper: {
      q: 'In question 30 the rows are 6, 11, 16, 21, 26. Write the list again backwards underneath and add each column. How does that give the total? Use it to find the total for 50 rows.',
      a: 'Every column adds up to 32. Five columns make 160, but that is the list twice, so the total is 80. Row 50 has 6 + 49 × 5 = 251 slabs. Each column is now 6 + 251 = 257. 50 × 257 = 12,850, and half of that is 6425.',
    },
    notes: 'In question 29, count the steps between the terms: from the third to the sixth is three steps, not four. In question 31, 31 − 3 = 28 has to be made of equal steps, so look for the factors of 28. Question 32 asks the same of 100 − 3 = 97. Ask what is special about 97.',
  },
];
