// Teacher lesson plans for this unit: the hand-written parts only. The rest is generated from page.html.
// Fields and rules: docs/ks3-lesson-plans-plan.md. Every number here goes through the maths accuracy gate.
export const LESSONS = [
  {
    title: 'Every number at once',
    skills: [1, 2],
    can: [1, 2, 3],
    hook: {
      ask: 'Hide an even number of coins in one hand and an odd number in the other. Double the left number, treble the right one, and add. You say only "odd" or "even". Can a friend tell which hand has the odd number?',
      options: ['No, it is a guess', 'Yes, but only for small numbers', 'Yes, every time'],
      payoff: 'Yes, every time. The left hand is doubled, so it always gives an even number. If the right hand is even, 2n, then 3 × 2n = 6n is even and the total is even. If it is odd, 2n + 1, then 6n + 3 is odd and the total is odd. So "odd" means the odd number is in the right hand.',
    },
    activity: {
      title: 'the one left over',
      steps: [
        'Make two groups with an odd number in each. The teacher joins in if the class is odd.',
        'Each group stands in twos. Who is left over?',
        'Put the groups together. What happens to the two left over?',
        'Now (2n + 1) + (2k + 1) = 2(n + k + 1). Where is the "+ 1" in the room?',
      ],
      listen: '"the two left over make one more pair." That pair is the + 1 inside the bracket. The groups may have different numbers of pairs, so they need different letters.',
    },
    routes: {
      build: [
        { q: 'An even number is 2n. Take away 2 to get the one before, then 2 again. Write both.', a: '2n − 2 and 2n − 4' },
        { q: 'Three even numbers are 2n, 2k and 2m. Add them, then take out the 2. What does it show?', a: '2(n + k + m), so the sum is even' },
        { q: 'Two multiples of 5 are 5n and 5k. Add them, then take out the 5.', a: '5(n + k)' },
      ],
      use: [
        { q: 'Write an expression for the odd number just before 2n + 1.', a: '2n − 1' },
        { q: 'Show that an odd number plus 7 is always even.', a: '2n + 1 + 7 = 2(n + 4)' },
        { q: 'Show that a multiple of 6 plus a multiple of 9 is a multiple of 3.', a: '6n + 9k = 3(2n + 3k)' },
      ],
      stretch: [
        { q: 'Show that the product of two odd numbers is always odd.', a: '(2n + 1)(2k + 1) = 2(2nk + n + k) + 1' },
        { q: 'Show that the square of an odd number is always 1 more than a multiple of 4.', a: '(2n + 1)² = 4(n² + n) + 1' },
        { q: 'One of 4n + 3, 3n + 4 and 6n + 1 is not always odd. Which, and when is it even?', a: '3n + 4: it is even when n is even' },
      ],
    },
    notes: 'The slip to expect is using n for both numbers. Ask "could yours be 3 and 11?" A proof needs a last line in words, such as "2 times a whole number, so it is even".',
  },
  {
    title: 'Prove it or break it',
    skills: [3, 4],
    can: [3, 4, 5],
    hook: {
      ask: 'Write any ten whole numbers in a row, such as 7, 8, 9 and so on up to 16. Could a friend see the list and tell you the total in two seconds?',
      options: ['No, there is too much to add', 'Only if the numbers are small', 'Yes, for any list'],
      payoff: 'Yes, for any list. Write a 5 after the fifth number. Here that is 11, so the total is 115. Call the first number n. The total is 10n + 45 = 10(n + 4) + 5, and n + 4 is the fifth number. Ten of them, plus 5, ends in 5.',
    },
    activity: {
      title: 'break the rule',
      steps: [
        'On the board: (A) Doubling makes a number bigger. (B) Every multiple of 6 is a multiple of 4. (C) Two consecutive odd numbers add up to a multiple of 4. (D) Squaring makes a number bigger.',
        'In pairs, break as many as you can. One counter-example each is enough.',
        'One rule cannot be broken. Find it, and use algebra to show why.',
      ],
      listen: 'A fails for 0 or a negative, B for 6, and D for 1, 0 or 1/2. C is true: (2n + 1) + (2n + 3) = 4n + 4 = 4(n + 1). Good hunters try 0, 1, negatives and fractions.',
    },
    routes: {
      build: [
        { q: 'Six numbers in a row, starting at n, add up to 6n + 15. Take out a factor of 3.', a: '3(2n + 5)' },
        { q: 'Two consecutive numbers add up to 37, so 2n + 1 = 37. Find both.', a: '18 and 19' },
        { q: '“Every multiple of 3 is odd.” Work out 3 × 1, 3 × 2 and 3 × 3. Which one breaks the rule?', a: '3 × 2 = 6' },
      ],
      use: [
        { q: 'Three consecutive even numbers start at 2n. Show that their sum is a multiple of 6.', a: '6n + 6 = 6(n + 1)' },
        { q: 'Find a counter-example: “Every multiple of 4 is a multiple of 8.”', a: 'For example, 12' },
        { q: 'Find a counter-example: “Two square numbers never add up to a square number.”', a: 'For example, 9 + 16 = 25' },
      ],
      stretch: [
        { q: 'Five consecutive numbers add up to 200. Find them.', a: '38, 39, 40, 41 and 42' },
        { q: 'Add any seven consecutive numbers. How is the total linked to the middle one? Prove it.', a: '7 times the middle: 7n + 21 = 7(n + 3)' },
        { q: '“n² + n + 11 is prime for every whole number n.” Find the smallest n, from 1 up, that breaks it.', a: '10: it gives 121 = 11 × 11' },
      ],
    },
    notes: 'The slip to expect is "it worked five times, so it is true". Only algebra tries every number. One counter-example is not bad luck: "always" has no room for even one.',
  },
  {
    title: 'Mixed practice: luck or law?',
    skills: 'mixed',
    can: [1, 2, 3, 4, 5],
    hook: {
      ask: '8² − 7² = 15, and 8 + 7 = 15 as well. Is that luck?',
      options: ['Yes, it is luck', 'It works for some pairs in a row', 'It works for every pair in a row'],
      payoff: 'It works for every pair in a row. Call them n and n + 1. Then (n + 1)² − n² = n² + 2n + 1 − n² = 2n + 1, and n + (n + 1) = 2n + 1 too. So 1000² − 999² is 1999, with no squaring at all.',
    },
    deeper: {
      q: '9 = 4 + 5 and 10 = 1 + 2 + 3 + 4. Which numbers from 1 to 20 cannot be made by adding two or more consecutive whole numbers, starting at 1 or more? What do they have in common?',
      a: '1, 2, 4, 8 and 16. Each is 1 doubled again and again. Every odd number from 3 is easy: it is n + (n + 1). For even numbers, try three, four or five in a row: 6 = 1 + 2 + 3, 14 = 2 + 3 + 4 + 5 and 20 = 2 + 3 + 4 + 5 + 6.',
    },
    notes: 'In question 27, try a run that starts with an odd number, then one that starts with an even number. In question 29, let the middle house be the letter and the sum is very neat. Question 30 needs a reason as well as a pattern. Look at p − 1, p and p + 1: three numbers in a row, and p is the only one that is prime.',
  },
];
