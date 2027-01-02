// Teacher lesson plans for this unit: the hand-written parts only. The rest is generated from page.html.
// Fields and rules: docs/ks3-lesson-plans-plan.md. Every number here goes through the maths accuracy gate.
export const LESSONS = [
  {
    title: 'Four boxes, no gaps',
    skills: [1, 2],
    can: [1, 2],
    hook: {
      ask: 'Write four whole numbers in a row, such as 20, 21, 22, 23. Multiply the two on the outside. Multiply the two on the inside. How far apart are the answers?',
      options: ['Always 2', 'Further apart for bigger numbers', 'It could be anything'],
      payoff: 'Always 2. Call the first number n. The outside pair gives n(n + 3) = n² + 3n. The inside pair gives (n + 1)(n + 2) = n² + 3n + 2. The two are the same except for the 2, however big n is. With these numbers it is 20 × 23 = 460 and 21 × 22 = 462.',
    },
    activity: {
      title: 'end in 24',
      steps: [
        'On the board: (x + □)(x + □) = x² + □x + 24. Find every pair of positive whole numbers that works, and the middle number each pair makes.',
        'Now allow negative numbers in the brackets. What new middle numbers can you make?',
        'Change the 24 to −24. Find two ways.',
      ],
      listen: 'positive numbers give 25x, 14x, 11x and 10x. The last box needs two numbers that multiply to 24, and the middle is their total. Two negatives also multiply to 24, so −25x, −14x, −11x and −10x work too. For −24 the signs are different, such as (x + 8)(x − 3), which has 5x.',
    },
    routes: {
      build: [
        { q: '(x + 5)(x + 6): the boxes are x², 6x, 5x and 30. Collect like terms.', a: 'x² + 11x + 30' },
        { q: '(n + 9)(n + 4): three boxes are n², 4n and 9n. Find the last, then collect.', a: 'n² + 13n + 36' },
        { q: '(y − 8)(y + 5): the boxes are y², 5y, −8y and −40. Collect like terms.', a: 'y² − 3y − 40' },
      ],
      use: [
        { q: 'Expand and simplify (x + 10)(x + 3).', a: 'x² + 13x + 30' },
        { q: 'Expand and simplify (n − 5)(n + 9).', a: 'n² + 4n − 45' },
        { q: 'Expand and simplify (y − 6)(y − 10).', a: 'y² − 16y + 60' },
      ],
      stretch: [
        { q: '(x + □)(x − 4) = x² + 7x − 44. What is the missing number?', a: '11' },
        { q: 'Which two brackets multiply to make x² − x − 30?', a: '(x − 6)(x + 5)' },
        { q: '(x + 5)(x + 2) is 80 more than x². What is x?', a: '10, from 7x + 10 = 80' },
      ],
    },
    notes: 'The slip to expect is two products in place of four, so (x + 5)(x + 2) turns into x² + 10. Draw the grid every time: an empty box is easy to spot. Write the sign with each number along the edge of the grid. The puzzle in "I want to know more" on the unit page is close to the opening question, so keep that closed until the end.',
  },
  {
    title: 'The square that hides two strips',
    skills: [3, 4],
    can: [3, 4, 5, 6],
    hook: {
      ask: 'You make a square photo bigger. It is now 10% wider and 10% taller. How much more area does it have?',
      options: ['10% more', '20% more', '21% more'],
      payoff: '21% more. Cut each side of the old square into 10 equal parts, to make 100 small squares. The new photo is 11 parts by 11 parts, which is 121 small squares. As a bracket it is (10 + 1)² = 100 + 10 + 10 + 1. Two strips of 10 make the 20% that people expect. The extra 1% is the small square in the corner.',
    },
    activity: {
      title: 'mind the gap',
      steps: [
        'Give everyone a whole number from 0 to 10 for x. Work out (x + 4)² and x² + 16. How far apart are your answers?',
        'Line up in order of x, with equal numbers side by side. Call out the gaps along the line. What is the pattern?',
        'Who has no gap? Predict the gap for x = 100.',
      ],
      listen: 'the gaps are 0, 8, 16, 24 and so on, so the gap is 8x. It is the two boxes of 4x that x² + 16 leaves out. Only x = 0 has no gap, which is why 0 is a poor number to check with. For x = 100 the gap is 800.',
    },
    routes: {
      build: [
        { q: '(x + 7)²: the boxes are x², 7x, 7x and 49. Collect like terms.', a: 'x² + 14x + 49' },
        { q: '(y − 5)²: the boxes are y², −5y, −5y and 25. Collect like terms.', a: 'y² − 10y + 25' },
        { q: '(x + 3)(x + 8) = x² + 11x + 24. Check it with x = 1: 4 × 9, and 1 + 11 + 24.', a: 'Both are 36' },
      ],
      use: [
        { q: 'Expand (n + 9)².', a: 'n² + 18n + 81' },
        { q: 'Expand (2x − 5)².', a: '4x² − 20x + 25' },
        { q: 'A rectangle is (x + 10) cm by (x + 4) cm. Write its area without brackets.', a: 'x² + 14x + 40' },
      ],
      stretch: [
        { q: '(x + □)² = x² + 22x + 121. What is the missing number?', a: '11' },
        { q: 'Expand (x + 2)³. Do two brackets first, then the third.', a: 'x³ + 6x² + 12x + 8' },
        { q: 'Each side of a square grows by 3 cm. Its area grows by 69 cm². How long was a side?', a: '10 cm, from 6x + 9 = 69' },
      ],
    },
    notes: 'The slip to expect is (x + 5)² = x² + 25. Write the bracket out twice before drawing the grid. Point at the two equal boxes and ask "where are these in your answer?" For three brackets, finish and simplify the first two, then multiply that by the third with a grid of six boxes.',
  },
  {
    title: 'Mixed practice: odd squares, even luck',
    skills: 'mixed',
    can: [1, 2, 3, 4, 5, 6],
    hook: {
      ask: 'Take any odd number bigger than 1. Square it, then take away 1. What is the biggest number that divides the answer exactly, whichever odd number you choose?',
      options: ['2', '4', '8'],
      payoff: '8. Every odd number is 2n + 1, for some whole number n. (2n + 1)² = 4n² + 4n + 1, so taking away 1 leaves 4n² + 4n, which is 4n(n + 1). That is 4 lots of n(n + 1). One of n and n + 1 is even, so there is another 2 hiding, and 4 × 2 = 8. It cannot be more than 8, because 3² − 1 is only 8.',
    },
    deeper: {
      q: 'Expand (x + 1)², then (x + 1)³, then (x + 1)^4. For each one, write down only the numbers in front of the terms, in a row. Predict the row for (x + 1)^5. How could you check it?',
      a: 'The rows are 1, 2, 1, then 1, 3, 3, 1, then 1, 4, 6, 4, 1. Each number between the end 1s is the sum of the two above it, so the next row is 1, 5, 10, 10, 5, 1. It happens because multiplying by x + 1 adds the row to a copy of itself moved one place along. Check with x = 1: the row must add up to 2^5, which is 32, and it does.',
    },
    notes: 'In question 29, keep the second square in a bracket until the minus sign has reached every term. In question 30 the frame is on both sides, so the big square is 4 cm longer than the photo, not 2. In question 31, ask how far 8,091 is from 90². Is that number a square?',
  },
];
