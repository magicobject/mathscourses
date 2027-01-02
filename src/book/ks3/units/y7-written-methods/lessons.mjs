// Teacher lesson plans for this unit: the hand-written parts only. The rest is generated from page.html.
// Fields and rules: docs/ks3-lesson-plans-plan.md. Every number here goes through the maths accuracy gate.
export const LESSONS = [
  {
    title: 'Columns that line up',
    skills: [1, 2],
    can: [1, 2],
    hook: {
      ask: 'Pick a three-digit number whose first digit is at least 2 more than its last. Reverse it and subtract. Reverse the answer and add. How many different endings will this class get?',
      options: ['Nearly all different', 'About five', 'Just one'],
      payoff: 'Just one. Try yours now: 731 − 137 = 594, then 594 + 495 = 1089. After the subtraction the middle digit is always 9 and the outside digits add to 9, so the last step always makes 1089.',
      see: { title: 'The number that traps you', path: 'big-ideas/digit-trap.html' },
    },
    activity: {
      title: 'closest to 10',
      steps: [
        'In pairs, use each of the digits 1 to 6 once to fill □.□□ + □.□□.',
        'Get as close to 10 as you can. Set every try out in columns.',
        'Beat the pair next to you. Can anyone prove theirs is the best?',
      ],
      listen: 'the best total is 9.93, such as 3.41 + 6.52. Good reasoning starts with the ones digits: they need to add to 9, not 10.',
    },
    routes: {
      build: [
        { q: '8.3 − 2.65: write 8.3 as 8.30, then subtract in columns.', a: '5.65' },
        { q: '26 × 14: 26 × 4 = 104 and 26 × 10 = 260. Add the rows.', a: '364' },
        { q: '37 × 6 = 222. So what is 3.7 × 6?', a: '22.2' },
      ],
      use: [
        { q: 'Work out 15 − 6.48.', a: '8.52' },
        { q: 'Work out 64 × 27.', a: '1728' },
        { q: 'Work out 0.36 × 45.', a: '16.2' },
      ],
      stretch: [
        { q: '29 × 43 = 1247. So what is 2.9 × 0.43?', a: '1.247' },
        { q: '4□ × 3□ = 1512. Find both missing digits.', a: '42 × 36' },
        { q: 'Use 1, 2, 3 and 4 once each in □□ × □□. What is the greatest product?', a: '41 × 32 = 1312' },
      ],
    },
    notes: 'The slip to expect is taking the smaller digit from the larger one in each column, whichever is on top. Ask "is the top digit big enough?" in every column, and check by adding back. Writing 8.3 as 8.30 lines the columns up, but does not stop this slip. For decimals, estimate before multiplying, so the point has an obvious home: 3.7 × 6 must be near 24. The opening puzzle is also in "I want to know more" on the unit page, so keep that closed until the end.',
  },
  {
    title: 'Long division, and what is left over',
    skills: [3, 4],
    can: [3, 4, 5],
    hook: {
      ask: 'Divide 1 by 7 and keep going for ever. What happens to the decimal?',
      options: ['It stops', 'It repeats', 'It never makes a pattern'],
      payoff: 'It repeats: 0.142857142857… When you divide 1 by 7 the remainder is never 0, so it can only be 1, 2, 3, 4, 5 or 6. Within seven steps one of them has to come back, and from there everything happens again.',
    },
    activity: {
      title: 'pass it on',
      steps: [
        'In fours, with one sheet of paper, start 1058 ÷ 23.',
        'Each person does one step, says why, and passes it on: divide, multiply back, subtract, bring down.',
        'Check by multiplying. Then, with no more dividing: what is 1104 ÷ 23?',
      ],
      listen: '1058 ÷ 23 = 46, and 1104 is two more 23s, so the answer is 48. That shows what division means, not only how to do it.',
    },
    routes: {
      build: [
        { q: '392 ÷ 14: 14 goes into 39 twice, with 11 left. Bring down the 2. What is 112 ÷ 14?', a: '8, so 392 ÷ 14 = 28' },
        { q: '29 ÷ 4 = 7 remainder 1. Write it as a decimal.', a: '7.25' },
        { q: '43 ÷ 5 = 8 remainder 3. Write it as a mixed number.', a: '8 3/5' },
      ],
      use: [
        { q: 'Work out 1118 ÷ 26.', a: '43' },
        { q: 'Work out 63 ÷ 4 as a decimal.', a: '15.75' },
        { q: '270 eggs go into boxes of 12. How many boxes are needed to hold them all?', a: '23, and the last is half full' },
      ],
      stretch: [
        { q: 'A number divided by 17 gives 23 remainder 5. What is the number?', a: '396' },
        { q: 'Write a division by 8 whose answer ends in .375.', a: 'Any with remainder 3, such as 11 ÷ 8' },
        { q: 'Find the smallest number with remainder 3 when divided by 4, 4 by 5 and 5 by 6.', a: '59, which is 1 less than 60' },
      ],
    },
    notes: 'Before a long division, write the first few multiples of the divisor down the side: 14, 28, 42, 56. It takes the guessing away, so students can think about the steps. A remainder is part of another share: remainder 1 out of 4 is a quarter, so 29 ÷ 4 is 7.25 and not 7.1.',
  },
  {
    title: 'Mixed practice: undo it and check it',
    skills: 'mixed',
    can: [1, 2, 3, 4, 5],
    hook: {
      ask: 'Write any three digits twice, such as 527527. Divide by 7, then by 11, then by 13. What do you end up with?',
      options: ['It depends on the digits', 'Your three digits again', 'Never a whole number'],
      payoff: 'Your three digits again, every time. 7 × 11 × 13 = 1001, and 527 × 1001 = 527,527. Writing the digits twice multiplied by 1001, and the three divisions undid it.',
    },
    deeper: {
      q: 'Find a four-digit number that is reversed when you multiply it by 9.',
      a: '1089, because 1089 × 9 = 9801. The number cannot be more than 1111, so it starts with 1. Then the answer ends in 1, so the last digit must be 9.',
    },
    notes: 'The inverse operation does two jobs here: it finds a missing number, and it checks an answer. Ask for the check in writing at least once from everyone. In the spot-the-mistake questions, ask whether an estimate would have caught the slip before the working did.',
  },
];
