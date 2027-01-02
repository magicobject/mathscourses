// Teacher lesson plans for this unit: the hand-written parts only. The rest is generated from page.html.
// Fields and rules: docs/ks3-lesson-plans-plan.md. Every number here goes through the maths accuracy gate.
export const LESSONS = [
  {
    title: 'The great chase',
    skills: [1, 2],
    can: [1, 2, 5],
    hook: {
      ask: 'A tortoise starts 90 m ahead of a runner who is 10 times as fast. Each time the runner gets to where the tortoise was, it has moved on a little. Where does the runner catch it?',
      options: ['Never', '99 m from the runner’s start', '100 m from the runner’s start'],
      payoff: '100 m. Let the tortoise walk x metres before it is caught. The runner goes 10x metres in that time, and also x + 90. So 10x = x + 90, 9x = 90 and x = 10. Check: 10 × 10 = 100 and 10 + 90 = 100. The "never" argument is a Greek puzzle more than 2000 years old. It has endless steps, but they shrink so fast that they add up to only 100 m.',
    },
    activity: {
      title: 'disguise it',
      steps: [
        'Start with a secret solution, such as x = 4. Do the same thing to both sides. Do it twice more, and make sure that one step adds some x’s.',
        'Give your partner only the last equation. They take the disguise off, one step at a time.',
        'Swap. Who can find a disguise that needs a bracket?',
      ],
      listen: 'every step keeps the same solution, because both sides are treated alike. (Ban multiplying by 0 or by x.) From x = 4: 3x = 12, then 3x + 2 = 14, then 5x + 2 = 2x + 14. To undo it, take the smaller x term from both sides first.',
    },
    routes: {
      build: [
        { q: '9x + 2 = 6x + 17. Take 6x from both sides: 3x + 2 = 17. Finish it.', a: 'x = 5' },
        { q: '7x − 6 = 4x + 15. Take 4x from both sides: 3x − 6 = 15. Finish it.', a: 'x = 7' },
        { q: '3(x + 4) = x + 20. Expand: 3x + 12 = x + 20. Finish it.', a: 'x = 4' },
      ],
      use: [
        { q: 'Solve 10x + 4 = 6x + 36.', a: 'x = 8' },
        { q: 'Solve 2x + 21 = 9x.', a: 'x = 3' },
        { q: 'Solve 6(x − 3) = 2x + 6.', a: 'x = 6' },
      ],
      stretch: [
        { q: '5x + □ = 3x + 11 has the solution x = −2. What is the missing number?', a: '15' },
        { q: '4 lots of a number, take away 7, is the same as 2 lots of it, add 12. What is it?', a: '9.5' },
        { q: 'Write an equation with a bracket, and x on both sides, with the solution x = 3.', a: 'For example, 2(x + 4) = 5x − 1' },
      ],
    },
    notes: 'The slip to expect is 5x + 2 = 3x + 10 turning into 8x + 2 = 10. Ask "what did you do to the other side?" and write it under both sides, every time. Taking away the smaller x term keeps the number of x’s positive. Put the answer back into both sides at the end.',
  },
  {
    title: 'Clear the fractions, check the catch',
    skills: [3, 4],
    can: [3, 4],
    hook: {
      ask: 'A fish has a head 10 cm long. Its tail is as long as its head and half its body. Its body is as long as its head and tail together. How long is the whole fish?',
      options: ['40 cm', '60 cm', '80 cm'],
      payoff: '80 cm. Let the body be b cm. The tail is 10 + b/2. The body is the head and the tail, so b = 10 + 10 + b/2. Multiply every term by 2: 2b = 40 + b, so b = 40. The tail is 10 + 20 = 30. Check: 10 + 30 = 40, which is the body. Altogether, 10 + 40 + 30 = 80.',
    },
    activity: {
      title: 'plant a slip',
      steps: [
        'Each solve x/3 + 2 = x − 4 in four lines. Plant one slip on purpose and carry it on to the end.',
        'Swap. First prove that your partner’s answer is wrong, by checking it in both sides.',
        'Then find the line where it went wrong, and put it right.',
      ],
      listen: 'the right answer is x = 9, because both sides are then 5. The best slip to plant is x + 2 = 3x − 12, where the 2 was not multiplied by 3. It leads to x = 7, but then the sides are 4 1/3 and 3.',
    },
    routes: {
      build: [
        { q: 'x/2 + 5 = 9. Multiply every term by 2: x + 10 = 18. Finish it.', a: 'x = 8' },
        { q: 'x/5 = x − 8. Multiply every term by 5: x = 5x − 40. Finish it.', a: 'x = 10' },
        { q: 'Does x = 6 solve 5x − 8 = 3x + 4? Work out 30 − 8, then 18 + 4.', a: 'Yes: both are 22' },
      ],
      use: [
        { q: 'Solve x/4 + 3 = x − 6.', a: 'x = 12' },
        { q: 'Solve (x + 9)/4 = 6.', a: 'x = 15' },
        { q: 'Ava says x = 4 solves 7x − 5 = 4x + 9. Check it.', a: 'No: the sides are 23 and 25' },
      ],
      stretch: [
        { q: '(x + □)/5 = x − 3 has the solution x = 6. What is the missing number?', a: '9' },
        { q: 'A third of a number, add 10, is the same as the number take away 2. What is it?', a: '18' },
        { q: 'Write an equation with x/3 on one side and x on the other, and the solution x = 12.', a: 'For example, x/3 + 8 = x' },
      ],
    },
    notes: 'The slip to expect is multiplying only the fraction. Before anything else, draw a ring round each term and write "× 2" above every ring. To check, work out each side on its own. Do not move anything across. If the sides differ, the check has done its job, so go back line by line.',
  },
  {
    title: 'Mixed practice: when the hands meet',
    skills: 'mixed',
    can: [1, 2, 3, 4, 5],
    hook: {
      ask: 'At 12 o’clock the two hands of a clock point the same way. When do they next point exactly the same way?',
      options: ['Exactly 1 o’clock', 'Exactly 5 past 1', 'A little after 5 past 1'],
      payoff: 'A little after 5 past 1. The minute hand turns 6° a minute and the hour hand turns 0.5° a minute. To catch up, the minute hand must turn one full turn more. After x minutes, 6x = 0.5x + 360, so 5.5x = 360 and x is about 65.45. That is about 27 seconds after 5 past 1. At 5 past 1 the hour hand has already moved on a little from the 1.',
    },
    deeper: {
      q: 'Put four different digits from 1 to 9 in the boxes: □x + □ = □x + □. What is the greatest solution you can make? What is the least? Which whole numbers between them can you not make?',
      a: 'The greatest is 8, as in 3x + 1 = 2x + 9. You want the x terms to differ by only 1 and the numbers to differ by as much as possible. The least is −8: swap the 1 and the 9. The only whole number you cannot make is 0, because that needs the two number terms to be equal.',
    },
    notes: 'In question 29, the + 2 is outside the bracket, so it is not multiplied by 5. In question 30, let x be the miles and write each cost before making them equal. In question 32, an equation with no solution ends in something false, such as 14 = 10. Ask "what has to be the same, and what has to be different?"',
  },
];
