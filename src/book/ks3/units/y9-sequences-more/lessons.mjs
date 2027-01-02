// Teacher lesson plans for this unit: the hand-written parts only. The rest is generated from page.html.
// Fields and rules: docs/ks3-lesson-plans-plan.md. Every number here goes through the maths accuracy gate.
export const LESSONS = [
  {
    title: 'What does each term do next?',
    skills: [1, 2],
    can: [1, 2],
    hook: {
      ask: 'You climb 10 steps. Each stride takes you up 1 step or 2, in any mix. How many different ways are there to get to the last step?',
      options: ['10', '20', '89'],
      payoff: '89. Count small staircases first: 1 step has 1 way, 2 steps have 2, 3 steps have 3, and 4 steps have 5. Your last stride is a 1 or a 2, so you add the ways for the two staircases before. It is a Fibonacci-type sequence: 1, 2, 3, 5, 8, 13, 21, 34, 55, 89.',
      see: { title: 'Climbing stairs and the Fibonacci numbers', path: 'big-ideas/fibonacci-stairs.html' },
    },
    activity: {
      title: 'run it back',
      steps: [
        'Secretly choose two whole numbers from 1 to 9. Carry on as a Fibonacci-type sequence until you have five terms.',
        'Tell your partner only the 4th and 5th terms. Can they find your first two?',
        'Swap. Then do the same with a geometric sequence, telling only the 3rd and 4th terms.',
      ],
      listen: 'subtracting to go back. With 6, 2, 8, 10, 18 you say 10 and 18. Your partner works out 18 − 10 = 8, 10 − 8 = 2 and 8 − 2 = 6. For a geometric sequence they divide to find the ratio, then keep dividing: 135 and 45 give a ratio of 3, then 15 and 5.',
    },
    routes: {
      build: [
        { q: '7, 21, 63, … The common ratio is 21 ÷ 7 = 3. Find the next term.', a: '189' },
        { q: 'A Fibonacci-type sequence starts 4, 6, 10, 16. Add the last two terms. What comes next?', a: '26' },
        { q: 'The 10th triangular number is 55. Add 11 to get the 11th.', a: '66' },
      ],
      use: [
        { q: 'Find the common ratio and the next term of 3, 18, 108, …', a: 'Ratio 6, next term 648' },
        { q: 'Find the next two terms of 400, 200, 100, …', a: '50 and 25' },
        { q: 'Which is greater: the 9th square number or the 4th cube number?', a: 'The 9th square: 81 beats 64' },
      ],
      stretch: [
        { q: 'A geometric sequence starts 5, □, 45. Find both numbers the box could be.', a: '15 or −15' },
        { q: 'A Fibonacci-type sequence starts 2, □, □, 16. Find the two missing terms.', a: '7 and 9' },
        { q: 'After 1, what is the first number that is both square and triangular?', a: '36: it is 6² and the 8th triangular number' },
      ],
    },
    notes: 'The slip to expect is hunting for a difference every time. Check two gaps before naming the type. If they are not equal, try dividing. A ratio can be less than 1, so a geometric sequence can go down. Draw the special sequences as dots.',
  },
  {
    title: 'The gaps tell the story',
    skills: [3, 4],
    can: [3, 4, 5],
    hook: {
      ask: 'A sequence starts 1, 2, 4. What is the next term?',
      options: ['It must be 7', 'It must be 8', 'You cannot tell'],
      payoff: 'You cannot tell. Doubling gives 8. But look at the gaps: 1, then 2. If the next gap is 3, the next term is 7. Both are good rules that fit. Three terms are only a clue, so you need the rule, or a reason, before you can be sure.',
    },
    activity: {
      title: 'three walls',
      steps: [
        'Name three walls: arithmetic, geometric and quadratic.',
        'In pairs, write the first four terms of one sequence. Keep its type secret.',
        'Pairs read theirs out in turn. Everyone else points to a wall on the count of three, and someone says why.',
      ],
      listen: 'looking at gaps first. 5, 9, 13, 17 has equal gaps, so it is arithmetic. 5, 7, 11, 17 has gaps 2, 4, 6, which go up evenly, so it is quadratic. 7, 14, 28, 56 has gaps that double, and so do its terms, so it is geometric.',
    },
    routes: {
      build: [
        { q: '6, 8, 12, 18, … The gaps are 2, 4, 6. Find the next gap, then the next term.', a: '8, then 26' },
        { q: '12, 15, 20, 27, … Take away 1, 4, 9, 16. What is left each time? So what is the nth term?', a: '11 is left: n² + 11' },
        { q: 'The nth term is n² − 4. Find the 7th term: 7² = 49, then take away 4.', a: '45' },
      ],
      use: [
        { q: 'Find the next term of 3, 5, 10, 18, …', a: '29' },
        { q: 'Find the nth term of −2, 1, 6, 13, …', a: 'n² − 3' },
        { q: 'Is 2, 6, 12, 20, … arithmetic, geometric or quadratic?', a: 'Quadratic: the gaps 4, 6, 8 go up evenly' },
      ],
      stretch: [
        { q: 'Which term of the sequence n² − 5 is equal to 139?', a: 'The 12th' },
        { q: '5, □, □, 23 has second differences of 2. Find the missing terms.', a: '9 and 15: the gaps are 4, 6, 8' },
        { q: 'A geometric and a quadratic sequence both start 1, 3. The second difference of the quadratic one is 2. How far apart are their 5th terms?', a: '60: they are 81 and 21' },
      ],
    },
    notes: 'The slip to expect is using the first term as the number to add, so 7, 10, 15 becomes n² + 7. Write the square numbers underneath and subtract. The same number must be left every time, not only the first time. If what is left changes, as with 2, 6, 12, 20, the rule is not n² plus a number.',
  },
  {
    title: 'Mixed practice: a race between sequences',
    skills: 'mixed',
    can: [1, 2, 3, 4, 5],
    hook: {
      ask: 'Three sequences have nth terms 100n, n² and 2^n. Their 5th terms are 500, 25 and 32. Whose 10th term is the greatest?',
      options: ['100n', 'n²', '2^n'],
      payoff: '2^n, by a whisker. The 10th terms are 1000, 100 and 1024. At the 9th term 100n was still well ahead, 900 to 512. After that, doubling runs away: by the 100th term, 100n and n² are level at 10,000, and 2^n has 31 digits.',
    },
    deeper: {
      q: 'The second difference of n² is always 2. Use (n + 1)² − n² to show why. Then find the second difference of 5n² without writing out any terms.',
      a: '(n + 1)² − n² = 2n + 1. These are the first differences: 3, 5, 7, 9 and so on, and they go up by 2 each time. Every term of 5n² is five times as big, so every gap is too. Its second difference is 5 × 2 = 10.',
    },
    notes: 'In question 29, the drop is not a bounce, so the first bounce reaches 112 centimetres. In question 28, ask what every term divides by. In question 31, put the dots at uneven gaps, so that no three lines cross at one spot, and number the pieces as you count. Let students say what they expect first, and then trust the count.',
  },
];
