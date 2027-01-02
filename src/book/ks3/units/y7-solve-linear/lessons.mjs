// Teacher lesson plans for this unit: the hand-written parts only. The rest is generated from page.html.
// Fields and rules: docs/ks3-lesson-plans-plan.md. Every number here goes through the maths accuracy gate.
export const LESSONS = [
  {
    title: 'Keep the scales level',
    skills: [1, 2],
    can: [1, 2, 5],
    hook: {
      ask: 'A brick weighs 1 kilogram plus half a brick. How much does the whole brick weigh?',
      options: ['1 kilogram', '1 1/2 kilograms', '2 kilograms', '3 kilograms'],
      payoff: '2 kilograms. Put the brick on one side of a set of scales, with 1 kilogram and half a brick on the other. Take half a brick off both sides. Half a brick is left on one side and 1 kilogram on the other, so a whole brick weighs 2 kilograms. 1 1/2 is tempting, but half of 1 1/2 is 3/4, and 1 + 3/4 is not 1 1/2.',
    },
    activity: {
      title: 'undo me',
      steps: [
        'Think of a whole number from 1 to 20. Multiply it, then add something or take something away. Tell your partner the steps and the answer, but not the number you started with.',
        'Your partner writes the equation, solves it, and tells you your number.',
        'Swap. Then try it with an adding step first and a multiplying step second. What changes?',
      ],
      listen: 'the last thing done is the first thing undone, like taking off shoes before socks. If you start with 6, multiply by 4 and take away 5, you say 19. Your partner writes 4x − 5 = 19, adds 5, then divides by 4.',
    },
    routes: {
      build: [
        { q: 'x + 14 = 31. Take 14 from both sides.', a: 'x = 17' },
        { q: '7x = 63. Divide both sides by 7.', a: 'x = 9' },
        { q: '6x + 5 = 47. Take 5 from both sides: 6x = 42. Now divide.', a: 'x = 7' },
      ],
      use: [
        { q: 'Solve x − 12 = 19.', a: 'x = 31' },
        { q: 'Solve 8x − 6 = 34.', a: 'x = 5' },
        { q: 'n/5 + 2 = 6. What number is n?', a: '20' },
      ],
      stretch: [
        { q: 'I think of a number, add 3, then multiply by 4. I get 48. What was my number?', a: '9: undo the 4 first' },
        { q: 'A rectangle is 5 cm longer than it is wide. Its perimeter is 34 cm. How wide is it?', a: '6 cm, from 4w + 10 = 34' },
        { q: 'Write two different two-step equations that both have the solution x = 8.', a: 'For example, 2x + 1 = 17 and 3x − 4 = 20' },
      ],
    },
    notes: 'The slip to expect is doing something to one side only, or doing the same thing again in place of its inverse. Ask "what was done to x, and in what order?" Then work back from the end. Put the answer back into the equation every time. It takes five seconds and it catches almost everything.',
  },
  {
    title: 'Prove it: put it back',
    skills: [3, 4],
    can: [3, 4],
    hook: {
      ask: 'A pen and a pencil cost £1.10 together. The pen costs £1 more than the pencil. How much is the pencil?',
      options: ['5p', '10p', '11p'],
      payoff: '5p. Most people say 10p straight away. Check it: a 10p pencil means a £1.10 pen, and together that is £1.20. As an equation in pence, with x for the pencil, x + x + 100 = 110. So 2x = 10 and x = 5. Check: 5p and £1.05 make £1.10. The quick answer feels right, but only the check tells you.',
    },
    activity: {
      title: 'find the fib',
      steps: [
        'On the board: 3x + 10 = 4, 4x − 1 = 1, 5x + 7 = 2 and 2x + 9 = 4. Each choose two and solve them in secret.',
        'Tell your partner two solutions: one true and one that is a fib, but close to the real one.',
        'Your partner finds the fib. No solving: only put the values back in.',
      ],
      listen: 'the true solutions are −2, 1/2, −1 and −2 1/2. A good checker works out the left side and compares. For 3x + 10 = 4, x = −2 gives −6 + 10 = 4, but the fib x = 2 gives 16.',
    },
    routes: {
      build: [
        { q: '3x + 16 = 4. Take 16 from both sides: 3x = −12. Now divide.', a: 'x = −4' },
        { q: '8x = 6, so x = 6/8. Write that in its simplest form.', a: 'x = 3/4' },
        { q: 'Is x = 9 the solution of 3x − 4 = 23? Work out 3 × 9 − 4.', a: 'Yes: it makes 23' },
      ],
      use: [
        { q: 'Solve 5x + 18 = 3.', a: 'x = −3' },
        { q: 'Solve 4x − 3 = 7.', a: 'x = 5/2, or 2.5' },
        { q: 'Mo says x = −2 solves 6x + 5 = 7. Check it.', a: 'No: it makes −7' },
      ],
      stretch: [
        { q: '□x + 7 = −5 has the solution x = −4. What is the missing number?', a: '3' },
        { q: 'k is a whole number, and the solution of 2x + k = 5 is negative. What can k be?', a: 'Any whole number more than 5' },
        { q: 'Write a two-step equation with the solution x = −1/2.', a: 'For example, 2x + 6 = 5' },
      ],
    },
    notes: 'Many students think a fraction or a negative answer must be a mistake. Show that the check still works. The slip to expect is 6x = 4 giving 6 ÷ 4, so ask "which number is multiplying x?" and divide by that. For the check, use brackets round a negative value.',
  },
  {
    title: 'Mixed practice: heads and legs',
    skills: 'mixed',
    can: [1, 2, 3, 4, 5],
    hook: {
      ask: 'Some rabbits and some chickens are in a yard. There are 35 heads and 94 legs. How many rabbits are there?',
      options: ['12', '23', '24'],
      payoff: '12. Tell every animal to lift two legs. That is 70 legs up and 24 still down. Every leg still down is a rabbit leg, two for each rabbit, so there are 12 rabbits. As an equation it is 2r + 70 = 94. Check: 12 rabbits and 23 chickens have 48 + 46 = 94 legs. A puzzle with these numbers is in a Chinese maths book that is well over a thousand years old.',
    },
    deeper: {
      q: 'Some scales balance. One side has 5 bags and 3 marbles. The other has 2 bags and 18 marbles. Every bag holds the same number. How many? Now invent a set of bags and marbles that could never balance.',
      a: '5 in each bag. Take 2 bags off both sides: 3 bags and 3 marbles balance 18 marbles, so 3 bags hold 15. To make one that never balances, put the same number of bags on each side and different numbers of marbles, such as 4 bags and 1 marble against 4 bags and 2 marbles.',
    },
    notes: 'In question 25, Tariq can divide first, but then he must divide every term. In question 29, dividing by 3 first is quicker than expanding. In question 31, cover x − 7 with a hand: 5 lots of something and 3 lots of the same thing make 40. What is the something?',
  },
];
