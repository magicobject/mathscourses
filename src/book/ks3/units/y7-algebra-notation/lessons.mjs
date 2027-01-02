// Teacher lesson plans for this unit: the hand-written parts only. The rest is generated from page.html.
// Fields and rules: docs/ks3-lesson-plans-plan.md. Every number here goes through the maths accuracy gate.
export const LESSONS = [
  {
    title: 'What does the letter mean?',
    skills: [1],
    can: [1],
    hook: {
      ask: 'A school has 6 students for every teacher. S is the number of students and T is the number of teachers. Which is right?',
      options: ['6 × S = T', 'S = 6 × T', 'Both are right'],
      payoff: 'S = 6 × T. Try it with 10 teachers: there are 60 students, and 60 = 6 × 10. The other one says 6 × 60 = 10. It is easy to read S as the word "students", but S is a number. In a well-known study, more than a third of engineering students got this wrong.',
    },
    activity: {
      title: 'the algebra line',
      steps: [
        'n is the number of letters in your first name. Work out n + 2. Line up in that order, smallest first. Ties stand side by side.',
        'Next, work out 20 − n. Before anyone moves, predict what will happen to the line. Then line up again.',
        'In pairs, make up one expression that keeps the first order, and one that turns the line round.',
      ],
      listen: 'n + 2 keeps the order of n, and so does n − 1. 20 − n turns the line round, because a bigger n takes more away. So does 15 − n. n is a different number for each person, so it is a variable.',
    },
    routes: {
      build: [
        { q: 'A bus has n people on it. 8 more get on. Start with n and add 8.', a: 'n + 8' },
        { q: 'Ravi is n years old. His sister is 2 years younger. If n is 11, she is 9. Write her age using n.', a: 'n − 2' },
        { q: 'n − 5 = 12. Go back: 12 + 5. What is n?', a: '17' },
      ],
      use: [
        { q: 'A jar holds n sweets. 15 are eaten. Write an expression for how many are left.', a: 'n − 15' },
        { q: 'A pen costs p pence and a ruler costs r pence. Write the total cost in pence.', a: 'p + r' },
        { q: 'n + 18 = 50. Which number is n?', a: '32' },
      ],
      stretch: [
        { q: 'Ali has n stickers. Bea has 3 more than Ali. Cal has 5 fewer than Bea. How many has Cal?', a: 'n − 2' },
        { q: 'A 20 cm ribbon is cut into two pieces. One is n cm long. How long is the other? When are they equal?', a: '20 − n cm. Equal when n is 10' },
        { q: 'Make up a story for 30 − n, and a different one for n − 30.', a: 'For example: 30 birds and n fly off; n birds and 30 fly off' },
      ],
    },
    notes: 'The slip to expect is treating a letter as a label, so that n means "marbles" and not "how many marbles". Always say "n is the number of…". When a student is stuck, or gets a take-away the wrong way round, put an easy number in place of n and ask what they did with it.',
  },
  {
    title: 'The case of the missing times sign',
    skills: [2, 3],
    can: [2, 3, 4],
    hook: {
      ask: 'Every letter of the alphabet has a secret number. A word is worth its letters multiplied together, so CAT = C × A × T. Which word must be worth the same as LISTEN?',
      options: ['LISTENS', 'SILENT', 'You need to know the numbers'],
      payoff: 'SILENT. It has the same letters, so the same numbers are multiplied in a different order. LISTENS has an extra S, so it is only the same if S is 1 or LISTEN is worth 0. In algebra the times sign is left out, so abc really does mean a × b × c. By the same rule, NOON is n²o².',
    },
    activity: {
      title: 'guess my expression',
      steps: [
        'On the board: 4x + 7, 4x + 7y, 9x, 2x + 7, 2x + y + 7 and x + 5. One of you picks one in secret.',
        'Your partner asks yes-or-no questions. Each one must use the word term or coefficient.',
        'Swap. How few questions can you always do it in?',
      ],
      listen: 'a good first question cuts the list in half: "is the coefficient of x more than 3?" gives three each way. Three questions are always enough. Two are not, because they have only four sets of answers. In x + 5 the coefficient of x is 1.',
    },
    routes: {
      build: [
        { q: '9 × a: leave out the times sign and keep the number in front.', a: '9a' },
        { q: 'm × m is a letter times itself, so use a small 2.', a: 'm²' },
        { q: '6x + 11 has two terms, 6x and 11. What is the coefficient of x?', a: '6' },
      ],
      use: [
        { q: 'Write b × 8 in algebra notation.', a: '8b' },
        { q: 'Write r ÷ 4 as a fraction.', a: 'r/4' },
        { q: 'How many terms are in 7a + 2b − c + 9?', a: '4' },
      ],
      stretch: [
        { q: 'Write 2 × a × 3 × b in algebra notation, with only one number.', a: '6ab' },
        { q: 'Write 5p² with times signs and no small 2.', a: '5 × p × p' },
        { q: 'Write an expression with three terms. The coefficient of x is 6 and the coefficient of y is 1.', a: 'For example, 6x + y + 2' },
      ],
    },
    notes: 'Two slips to expect: n5 for 5n, and n² read as 2n. Say them aloud: "5 lots of n" and "n times n". A letter on its own has coefficient 1, which many students call 0. Keep asking "is there an equals sign?" to tell an expression from an equation.',
  },
  {
    title: 'Put a number in',
    skills: [4, 5],
    can: [4, 5],
    hook: {
      ask: 'Put n = 1 into n² + n + 41 and you get 43. n = 2 gives 47 and n = 3 gives 53. All of those are prime. Does every whole number n give a prime?',
      options: ['Yes, always', 'No, it fails at some point'],
      payoff: 'No, it fails at some point. It gives a prime for every n from 0 to 39. Then n = 40 gives 1600 + 40 + 41 = 1681, which is 41 × 41. It worked 40 times in a row and still was not always true. Testing numbers can show that a rule is wrong, but it cannot prove that it is always right.',
    },
    activity: {
      title: 'worth 20',
      steps: [
        'n = 4. In pairs, write as many expressions as you can that are worth 20. Each one must use n. You have two minutes.',
        'Swap lists with another pair and check every one.',
        'Score 1 for each correct expression, and 2 if the other pair did not think of it. A tie is fine.',
      ],
      listen: '5n, 3n + 8, n² + 4, 24 − n and 80/n all work. Check anything with n² with care: it is 4 × 4 = 16, not 8.',
    },
    routes: {
      build: [
        { q: 'Find 4n + 5 when n = 7. First, 4 × 7 = 28.', a: '33' },
        { q: 'Find y² − 6 when y = 5. First, 5 × 5 = 25.', a: '19' },
        { q: 'C = 9 + 3h and h = 4. First, 3 × 4 = 12. What is C?', a: '21' },
      ],
      use: [
        { q: 'Find 6a − 7 when a = 3.', a: '11' },
        { q: 'a = 4 and b = 9. Find 2ab.', a: '72' },
        { q: 'A fair costs £9 to get in and £2 a ride. Write a formula for the cost, C pounds, of n rides.', a: 'C = 9 + 2n' },
      ],
      stretch: [
        { q: 'n = 5. Put in order, smallest first: n², 2n + 8, 3n, 22 − n.', a: '3n, 22 − n, 2n + 8, n²' },
        { q: '5n − 2 is worth 33. What is n?', a: '7' },
        { q: 'a and b are whole numbers, 1 or more, and 2a + b = 9. List every pair.', a: '1 and 7, 2 and 5, 3 and 3, 4 and 1 (a first)' },
      ],
    },
    notes: 'The slip to expect is writing 3n as 34 when n is 4. Have students put the times sign back before they do anything else. Then multiply before adding, as with any numbers. When writing a formula, ask which part is paid once and which part is paid every time.',
  },
  {
    title: 'Mixed practice: same letter, same number?',
    skills: 'mixed',
    can: [1, 2, 3, 4, 5],
    hook: {
      ask: 'x + y = 10. Can x and y both be 5?',
      options: ['Yes', 'No, different letters must be different numbers'],
      payoff: 'Yes. Different letters can stand for different numbers, but they do not have to. 5 + 5 = 10, so it works. The rule goes the other way: the same letter must be the same number all through a question. In x + x = 10, x has to be 5. That is why question 37 says that its two numbers are different.',
    },
    deeper: {
      q: 'Question 37 had two numbers with the same sum and product. Find three whole numbers, 1 or more, with the same sum and product. Is there more than one set?',
      a: 'Only 1, 2 and 3: both give 6. Call the numbers a, b and c, with c the biggest. Their sum is at most 3c, so the product abc is at most 3c and ab is at most 3. So a and b are 1 and 1, 1 and 2, or 1 and 3. Try each one: 1 and 1 never works, and the other two both give 1, 2 and 3.',
    },
    notes: 'In question 35, write 2xy as 2 × 3 × 5 before anything is added. In question 36, work out both fares in full, then compare. For question 37, n = 1 makes the sum bigger and n = 2 makes the product bigger, so the number is between them. Question 38 needs only one more pair to settle it, so ask students to test the pairs they are given.',
  },
];
