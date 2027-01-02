// Teacher lesson plans for this unit: the hand-written parts only. The rest is generated from page.html.
// Fields and rules: docs/ks3-lesson-plans-plan.md. Every number here goes through the maths accuracy gate.
export const LESSONS = [
  {
    title: 'Undo it, one step at a time',
    skills: [1, 2],
    can: [1, 2],
    hook: {
      ask: 'You pick some apples in an orchard with three gates. At each gate a guard takes half of your apples, then one more. You get out with 1 apple. How many did you pick?',
      options: ['11', '16', '22'],
      payoff: '22. Let x be the number before the last gate. Then x/2 − 1 = 1, so x/2 = 2 and x = 4. Before the gate in the middle, x/2 − 1 = 4, so x = 10. Before the first gate, x/2 − 1 = 10, so x = 22. Check: 22, then 10, then 4, then 1.',
    },
    activity: {
      title: 'build a monster',
      steps: [
        'Secretly choose a number, such as x = 6. Do the same thing to both sides three times, using a bracket or a fraction. Write only the last line.',
        'Your partner solves it. Is it your number?',
        'Swap, and make the next one look worse. It must still have a whole-number solution.',
      ],
      listen: 'every step was done to both sides, so the solution never changed. x = 6, x + 4 = 10, (x + 4)/2 = 5, then 3(x + 4)/2 = 15. Good solvers work back from the last thing done, or clear the fraction first. Both get home.',
    },
    routes: {
      build: [
        { q: '4(x + 5) = 32. Expand: 4x + 20 = 32. Now solve it.', a: 'x = 3' },
        { q: 'x/7 = 6. Multiply both sides by 7.', a: 'x = 42' },
        { q: 'x/4 − 3 = 6. Add 3 to both sides: x/4 = 9. Now finish.', a: 'x = 36' },
      ],
      use: [
        { q: 'Solve 6(x − 2) = 30.', a: 'x = 7' },
        { q: 'Solve x/8 + 5 = 9.', a: 'x = 32' },
        { q: 'Solve (x − 4)/3 = 6.', a: 'x = 22' },
      ],
      stretch: [
        { q: 'Solve 2(x + 3) + 3(x − 1) = 48.', a: 'x = 9' },
        { q: 'I add 7 to a number, divide by 3, then take away 2. I get 5. What was my number?', a: '14' },
        { q: 'Write an equation with a bracket and a fraction that has the solution x = 10.', a: 'For example, (x + 2)/4 = 3' },
      ],
    },
    notes: 'Two slips to expect: 3(x − 2) becoming 3x − 2, and x/5 + 1 = 4 becoming x + 1 = 20. Both leave out a term. Draw an arrow to every term before anything is multiplied. Put the answer back into the first line, not the second, as a slip may already be in the second.',
  },
  {
    title: 'How long did he live?',
    skills: [3, 4],
    can: [3, 4, 5],
    hook: {
      ask: 'An old puzzle says: he was a boy for 1/6 of his life. After 1/12 more he grew a beard, and after 1/7 more he married. 5 years later he had a son, who lived half as long as his father. 4 years after that, the father died. At what age?',
      options: ['60', '72', '84'],
      payoff: '84. Call his age x. Then x/6 + x/12 + x/7 + 5 + x/2 + 4 = x. Multiply every term by 84: 14x + 7x + 12x + 420 + 42x + 336 = 84x. That is 75x + 756 = 84x, so 9x = 756 and x = 84. The puzzle is said to be about Diophantus, a Greek who wrote about equations.',
    },
    activity: {
      title: 'whole or not?',
      steps: [
        'Fill the boxes in x/□ + □ = x − □ with three different digits from 1 to 9.',
        'Swap with your partner and solve. You score only if the solution is a whole number.',
        'Which denominator always works? What is the greatest solution anyone can make?',
      ],
      listen: 'every term is multiplied by the denominator. With 2 there, x is always whole: it is double the sum of the other two digits. The greatest is 34, from x/2 + 9 = x − 8. With 1 there, no number works at all.',
    },
    routes: {
      build: [
        { q: 'x/2 + 3 = x − 4. Multiply every term by 2: x + 6 = 2x − 8. Now solve it.', a: 'x = 14' },
        { q: '6(x − 1) = 4x + 8. Expand: 6x − 6 = 4x + 8. Now solve it.', a: 'x = 7' },
        { q: '28/x = 7. Multiply both sides by x: 28 = 7x.', a: 'x = 4' },
      ],
      use: [
        { q: 'Solve 7(x + 2) = 3x + 34.', a: 'x = 5' },
        { q: 'Solve x/5 + 8 = x.', a: 'x = 10' },
        { q: 'Solve 42/x − 1 = 6.', a: 'x = 6' },
      ],
      stretch: [
        { q: 'Solve 60/(x + 2) = 5.', a: 'x = 10' },
        { q: 'Solve x/2 + x/3 = x − 4.', a: 'x = 24' },
        { q: 'The solution of x/3 + k = x − 5 is x = 12. Find k.', a: 'k = 3' },
      ],
    },
    notes: 'The slip to expect is multiplying only the fraction by the denominator. Say "every term, on both sides". With x in a denominator, students may divide the wrong way round, so 18/x = 6 gives 108. Put it back: 18 ÷ 108 is far too small. Ask whether each answer makes sense in its story.',
  },
  {
    title: 'Mixed practice: who pays what?',
    skills: 'mixed',
    can: [1, 2, 3, 4, 5],
    hook: {
      ask: 'Three friends buy a present for £120. Ann pays half as much as the other two put together. Ben pays one third as much as the other two put together. Cal pays the rest. How much is that?',
      options: ['£20', '£40', '£50'],
      payoff: '£50. It is tempting to take half of £120 and then a third of £120. But the others do not pay £120. If Ann pays £a, the others pay 120 − a, so a = (120 − a)/2. That gives 2a = 120 − a, so a = 40. For Ben, b = (120 − b)/3, so b = 30. Cal pays 120 − 40 − 30 = £50.',
    },
    deeper: {
      q: 'Try to solve 6/x = 6/(x + 1). What goes wrong, and why? Then change one number so that the equation has a solution.',
      a: 'You get 6x + 6 = 6x, so 6 = 0, which is never true. Share 6 between x people, then between one more person: the shares cannot be equal. For example, changing the second 6 to 9 gives 6/x = 9/(x + 1), so 6x + 6 = 9x and x = 2. Check: 3 = 3.',
    },
    notes: 'In question 28, multiply both sides by 6, or by 2 and then by 3. In question 29, find x first, but do not stop there: it asks for an area. In question 30, ask which value x is not allowed to be. In question 31, call x − 4 "a lump": half a lump, a third of a lump and a sixth of a lump make how many lumps?',
  },
];
