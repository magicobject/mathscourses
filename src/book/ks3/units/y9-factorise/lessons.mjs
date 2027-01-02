// Teacher lesson plans for this unit: the hand-written parts only. The rest is generated from page.html.
// Fields and rules: docs/ks3-lesson-plans-plan.md. Every number here goes through the maths accuracy gate.
export const LESSONS = [
  {
    title: 'Expanding in reverse',
    skills: [1, 2],
    can: [1, 2],
    hook: {
      ask: 'Choose any whole number from 1 upwards. Square it, then add 3 times the number you chose. Can the answer ever be a prime number?',
      options: ['Yes, often', 'Yes, but only once', 'No, never'],
      payoff: 'No, never. Call the number n. The answer is n² + 3n, which is n(n + 3): always one whole number times another. If n is 2 or more, both are bigger than 1, so the answer is not prime. If n is 1, the answer is 1 × 4 = 4, and that is not prime either. Testing numbers could never finish the job. Factorising does it in one line.',
    },
    activity: {
      title: 'all the rectangles',
      steps: [
        'A rectangle has an area of 12x + 30. Its width is a whole number bigger than 1, and its length has only whole numbers in it. Find every one.',
        'Make up an area that has only one rectangle like this. Test it on another pair.',
        'Now try x² + 20x, with x for the width. How long is it?',
      ],
      listen: 'there are three: 2 by 6x + 15, 3 by 4x + 10, and 6 by 2x + 5. An area with only one has a highest common factor that is prime, such as 5x + 15. The last one is x by x + 20. Ask which of the first three has nothing left to take out.',
    },
    routes: {
      build: [
        { q: 'Factorise 6x + 21. Both divide by 3: 6x ÷ 3 = 2x and 21 ÷ 3 = 7.', a: '3(2x + 7)' },
        { q: 'Factorise 25n − 10. The highest common factor is 5.', a: '5(5n − 2)' },
        { q: 'Factorise p² + 10p. That is p × p + 10 × p, so take out p.', a: 'p(p + 10)' },
      ],
      use: [
        { q: 'Factorise fully 16y + 40.', a: '8(2y + 5)' },
        { q: 'Factorise t² − 11t.', a: 't(t − 11)' },
        { q: 'Factorise 9a + 6b − 15.', a: '3(3a + 2b − 5)' },
      ],
      stretch: [
        { q: '□x + 42 = 6(4x + □). What are the two missing numbers?', a: '24 and 7' },
        { q: 'Expand and simplify 5(x + 3) + 2(x + 10). Then factorise it.', a: '7x + 35 = 7(x + 5)' },
        { q: 'Factorise n² + 12n. Use it to work out 88² + 12 × 88 in your head.', a: 'n(n + 12), so 88 × 100 = 8800' },
      ],
    },
    notes: 'The slip to expect is dividing only one term, so 6x + 21 becomes 3(2x + 21). Ask for a check by expanding every time: it takes five seconds. In p² + 10p some students want to take out 10. Write p² as p × p and ask what is in both terms.',
  },
  {
    title: 'Take out everything you can',
    skills: [3, 4],
    can: [3, 4, 5],
    hook: {
      ask: 'What is 6789² − 6789 × 6788? No calculator, ten seconds.',
      options: ['1', '6789', '13,577'],
      payoff: '6789. Both parts have a factor of 6789, so take it out: 6789 × (6789 − 6788) = 6789 × 1. The long way needs two multiplications with answers of more than 46 million. Spotting a common factor leaves you with nothing to do but take 6788 from 6789.',
    },
    activity: {
      title: 'wrong, unfinished or done?',
      steps: [
        'Here are five tries at factorising 24x² + 36x fully: 2x(12x + 18), 12x(2x + 3), 12x(2x + 36), 12(2x² + 3x) and 6x(4x + 6).',
        'In pairs, sort them: wrong, right but unfinished, or done. Expand to check.',
        'Write one wrong and one unfinished try at 18y² + 30y. Can another pair tell which is which?',
      ],
      listen: 'two separate questions: "does it expand back?" and "is anything left to take out?" Only 12x(2x + 3) is done, and only 12x(2x + 36) is wrong. 18y² + 30y finishes as 6y(3y + 5).',
    },
    routes: {
      build: [
        { q: 'Factorise 14x² + 21x. Take out 7x: 14x² ÷ 7x = 2x and 21x ÷ 7x = 3.', a: '7x(2x + 3)' },
        { q: 'Is 9n² + 12n = 3n(3n + 4)? Expand the bracket to check.', a: 'Yes' },
        { q: 'A rectangle has area 10x + 35 cm² and width 5 cm. Divide each term by 5.', a: 'Length 2x + 7 cm' },
      ],
      use: [
        { q: 'Factorise fully 40y² − 24y.', a: '8y(5y − 3)' },
        { q: 'Factorise fully 30a² + 18a.', a: '6a(5a + 3)' },
        { q: 'Jo writes 20x + 28 = 4(5x + 24). Put it right.', a: '4(5x + 7)' },
      ],
      stretch: [
        { q: 'No calculator: work out 67 × 38 + 67 × 62.', a: '6700: 67 × 100' },
        { q: 'A rectangle has area 6x² + 21x and width 3x. Find its perimeter, fully factorised.', a: '2(5x + 7): the length is 2x + 7' },
        { q: 'k is a whole number. 12x² + kx has the highest common factor 4x. Give two values of k.', a: 'For example, 4 and 8: any multiple of 4 that is not a multiple of 3' },
      ],
    },
    notes: 'Find the number part first, then the letter part, then put them together. The slip to expect is stopping at the first factor that works. It is not wrong, but it is not finished, so look inside the bracket once more. Going twice is fine: taking out 2x and then 6 gets to 12x in the end.',
  },
  {
    title: 'Mixed practice: edges and areas',
    skills: 'mixed',
    can: [1, 2, 3, 4, 5],
    hook: {
      ask: 'A 4 by 4 square has a perimeter of 16 and an area of 16. How many other rectangles with whole-number sides have the same number for both?',
      options: ['None', 'Just one', 'Lots'],
      payoff: 'Just one: 3 by 6, with 18 for both. Call the sides a and b. Then ab = 2a + 2b, which is the same as (a − 2)(b − 2) = 4. Expand the brackets to check. Now only three products of whole numbers make 4: 2 × 2, 1 × 4 and 4 × 1. They give 4 by 4, then 3 by 6 and 6 by 3, which are the same rectangle. Factorising turns an endless search into a short one.',
    },
    deeper: {
      q: 'Add up the first even numbers: 2, then 2 + 4, then 2 + 4 + 6, and so on. Write each total as two neighbours multiplied. What is 2 + 4 + 6 + … + 100? Use it to find 1 + 2 + 3 + … + 50.',
      a: 'The totals are 2, 6, 12 and 20, which are 1 × 2, 2 × 3, 3 × 4 and 4 × 5. With n even numbers the total is n(n + 1). Up to 100 there are 50 of them, so it is 50 × 51 = 2550. Take out the common factor 2: 2(1 + 2 + … + 50) = 2550, so the sum is 1275.',
    },
    notes: 'In question 28, list the pairs that multiply to 30, then pick the pair that adds to 11. In question 29, find the length as an expression before putting in x = 5. In question 30, add 6 to both sides, so that the left side becomes (a + 2)(b + 3). Then list the factor pairs of 36.',
  },
];
