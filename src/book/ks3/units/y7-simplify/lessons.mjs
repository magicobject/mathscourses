// Teacher lesson plans for this unit: the hand-written parts only. The rest is generated from page.html.
// Fields and rules: docs/ks3-lesson-plans-plan.md. Every number here goes through the maths accuracy gate.
export const LESSONS = [
  {
    title: 'Tidy up the letters',
    skills: [1, 2],
    can: [1, 2],
    hook: {
      ask: 'Add three whole numbers in a row, such as 7 + 8 + 9. Does the total always divide exactly by 3?',
      options: ['Always', 'Only if the first one divides by 3', 'Only if the first one is odd'],
      payoff: 'Always. Call the first number n. The next two are n + 1 and n + 2. Collect like terms and the total is 3n + 3. That is three lots of n and three more, so it always divides by 3, even for numbers in the millions. In fact it is 3 times the middle number.',
    },
    activity: {
      title: 'make a mess',
      steps: [
        'In pairs, write a long expression that simplifies to 5x − 6. Use at least five terms and at least two minus signs.',
        'Swap with another pair and simplify theirs. Did you get back to 5x − 6?',
        'If not, find the term that went wrong together.',
      ],
      listen: 'each term moves with the sign in front of it. One that works is 8x + 1 − 3x − 9 + 2: 8x − 3x = 5x and 1 − 9 + 2 = −6.',
    },
    routes: {
      build: [
        { q: '9a + 4a: 9 lots of a and 4 more lots of a. How many lots?', a: '13a' },
        { q: '3x + 8 + 6x + 1: 3x + 6x = 9x and 8 + 1 = 9. Write the answer.', a: '9x + 9' },
        { q: '7y + 2 − 4y − 6: 7y − 4y = 3y. Now work out 2 − 6.', a: '3y − 4' },
      ],
      use: [
        { q: 'Simplify 8m + 5p + m + 2p.', a: '9m + 7p' },
        { q: 'Simplify 10k − 3 − 6k + 9.', a: '4k + 6' },
        { q: 'Simplify 2x + 4 − 9x.', a: '−7x + 4, or 4 − 7x' },
      ],
      stretch: [
        { q: 'A triangle has sides 2x, x + 5 and 4x − 3. Write its perimeter.', a: '7x + 2' },
        { q: '7x + 3 + □ = 2x − 1. Which two terms go in the box?', a: '−5x − 4' },
        { q: 'Two expressions add to make 8x + 3. Take one from the other and you get 2x + 1. What are they?', a: '5x + 2 and 3x + 1' },
      ],
    },
    notes: 'The first slip to expect is joining unlike terms, so that 3x + 4 becomes 7x. Try x = 2: 3x + 4 is 10, but 7x is 14. The second is losing a sign. Have students ring each term together with the sign in front of it before they collect. A letter on its own counts as 1.',
  },
  {
    title: 'The lightning adder',
    skills: [3, 4],
    can: [3, 4, 5],
    hook: {
      ask: 'Write any two whole numbers. Add them to get the third. Add the last two again to get the fourth, and so on, until you have ten. One number in your list tells you the total of all ten. Which one?',
      options: ['The 5th', 'The 7th', 'The 10th'],
      payoff: 'The 7th: multiply it by 11. Start with a and b. The list goes a, b, a + b, a + 2b, 2a + 3b and so on. The 7th is 5a + 8b. All ten add up to 55a + 88b. Take out the common factor and you get 11(5a + 8b), which is 11 times the 7th, whatever numbers you chose.',
    },
    activity: {
      title: 'every way out',
      steps: [
        'In pairs, write 24x + 36 as a whole number times a bracket, in as many ways as you can. Use whole numbers bigger than 1 outside, and only whole numbers inside.',
        'Which of your answers has the highest common factor outside? How can you tell from what is left in the bracket?',
        'Make up an expression that has exactly three ways.',
      ],
      listen: 'there are five ways: 2(12x + 18), 3(8x + 12), 4(6x + 9), 6(4x + 6) and 12(2x + 3). Only the last is finished, because 2 and 3 share no factor but 1. One expression with three ways is 6x + 30.',
    },
    routes: {
      build: [
        { q: '7(x + 4): 7 × x = 7x and 7 × 4 = 28. Write the answer.', a: '7x + 28' },
        { q: '5(2n − 3): 5 × 2n = 10n. Now work out 5 × (−3).', a: '10n − 15' },
        { q: '6x + 21 = 3(2x + ?). What is 21 ÷ 3?', a: '7, so 3(2x + 7)' },
      ],
      use: [
        { q: 'Expand 9(n − 5).', a: '9n − 45' },
        { q: 'Expand 6(4x + 1).', a: '24x + 6' },
        { q: 'Take out the highest common factor of 20a − 16.', a: '4(5a − 4)' },
      ],
      stretch: [
        { q: '□(3x + □) = 15x + 40. Find the two missing numbers.', a: '5 and 8' },
        { q: 'Take out the highest common factor of 12a + 30b + 18.', a: '6(2a + 5b + 3)' },
        { q: '2(6x + 15) = 3(?). What goes in the second bracket?', a: '4x + 10' },
      ],
    },
    notes: 'The slip to expect is multiplying only the first term, so that 7(x + 4) becomes 7x + 4. Draw a rectangle 7 by x + 4 and cut it in two: both parts are in the area. When taking a factor out, expand again to check. Then look inside the bracket for a factor that was missed.',
  },
  {
    title: 'Mixed practice: what is hiding in −x?',
    skills: 'mixed',
    can: [1, 2, 3, 4, 5],
    hook: {
      ask: 'Is −x always a negative number?',
      options: ['Yes, it has a minus sign', 'No, not always'],
      payoff: 'No, not always. −x means the opposite of x. When x is 3, −x is −3. But when x is −3, −x is 3, which is positive. When x is 0, −x is 0. You cannot see the sign of a letter by looking at it. This is why it pays to test an expression with 0 and with a negative number, not only with 1, 2 and 3.',
    },
    deeper: {
      q: 'Draw a 3 by 3 square round nine dates on a calendar that has seven days in each row. Call the middle date m. Write the other eight dates using m. What is the total of all nine?',
      a: 'The rows are m − 8, m − 7, m − 6, then m − 1, m, m + 1, then m + 6, m + 7, m + 8. Every number taken away is also added, so the total is 9m: nine times the middle. Any shape that balances round its middle works. A plus sign of five dates gives 5m.',
    },
    notes: 'For questions 27 and 28, have students try 0 and a negative number as well. In question 30, find each rectangle first, or notice that both are 3 wide and join the lengths. In question 31, write every brick in letters, one row at a time. Then question 32 is easy to plan: b and c count three times, so give them the biggest numbers.',
  },
];
