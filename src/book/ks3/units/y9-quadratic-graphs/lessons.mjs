// Teacher lesson plans for this unit: the hand-written parts only. The rest is generated from page.html.
// Fields and rules: docs/ks3-lesson-plans-plan.md. Every number here goes through the maths accuracy gate.
export const LESSONS = [
  {
    title: 'Same answer, either side of zero',
    skills: [1, 2],
    can: [1],
    hook: {
      ask: '20 × 20 = 400. Move each number 7 away, one down and one up: 13 × 27. How much less than 400 is that?',
      options: ['7 less', '14 less', '49 less'],
      payoff: '49 less: 13 × 27 = 351. Move each number x away and make a table of the answer, y. For x = 0, 1, 2 and 3 you get 400, 399, 396 and 391. The drop is 0, 1, 4 and 9: it is x². So the rule is y = 400 − x², and for x = 7 that is 400 − 49. Moving −7 gives 27 × 13, the same answer.',
    },
    activity: {
      title: 'find the false value',
      steps: [
        'Choose a rule such as y = x² + 3x − 1. Work out y for x = −3, −2, −1, 0, 1 and 2. Write the table, but change one y-value to a false one.',
        'Swap tables and rules. Can your partner find the false value?',
        'Now look at the gaps between neighbours in a true table. Could you find a false value without the rule?',
      ],
      listen: 'brackets round negative numbers: (−3)² is 9. The true values for that rule are −1, −3, −3, −1, 3 and 9. The gaps are −2, 0, 2, 4 and 6, so they go up by 2 each time. One false value spoils the pattern.',
    },
    routes: {
      build: [
        { q: 'y = x² + 7 when x = −3. (−3)² = 9. Now add 7.', a: '16' },
        { q: 'y = x² − 5x when x = −2. x² is 4, and −5 × −2 is 10. Add them.', a: '14' },
        { q: 'y = 2x² + 1 when x = 4. Square first: 16. Then double, then add 1.', a: '33' },
      ],
      use: [
        { q: 'y = x² − 10. Find y when x = −6.', a: '26' },
        { q: 'y = x² + 6x + 2. Find y when x = −4.', a: '−6' },
        { q: 'y = 4x² − x. Find y when x = −1.', a: '5' },
      ],
      stretch: [
        { q: 'y = x² + □x + 4. When x = −2, y = −2. What is the missing number?', a: '5' },
        { q: 'y = x² − 6x. Which two values of x give y = −8?', a: '2 and 4' },
        { q: 'For how many whole numbers x, negatives too, is x² + 4 less than 20?', a: '7: from −3 to 3' },
      ],
    },
    notes: 'The slip to expect is −3² in place of (−3)². Say "negative three, all squared" and keep the brackets. In y = x² − 5x, work out the two parts on separate lines and then join them. If a table for a rule such as y = x² + 7 is lopsided, check the negative values first.',
  },
  {
    title: 'Fold the curve in half',
    skills: [3, 4],
    can: [2, 3, 4],
    hook: {
      ask: 'You film a ball going straight up and falling back to your hand. You play the film backwards. Can anyone tell?',
      options: ['Yes, easily', 'Only if they look closely', 'No, it looks the same'],
      payoff: 'No, it looks the same, as long as the air hardly slows the ball. The graph of height against time is an upside-down U with a line of symmetry through its highest point. Playing the film backwards swaps left and right, and the curve lands on itself. So the ball passes each height twice, except the highest, and the way up takes as long as the way down.',
    },
    activity: {
      title: 'mirror rally',
      steps: [
        'In pairs, agree a line of symmetry, such as x = 3. One of you says a point on the curve, such as (1, 8). The other says its mirror point.',
        'Rally for five points each. Swap jobs and choose a new line.',
        'Now one of you says two points at the same height. The other says the line of symmetry.',
      ],
      listen: '"2 to the left, so 2 to the right." (1, 8) comes back as (5, 8), and (−4, 10) comes back as (10, 10). For two points, halfway is the two x-values added and then halved: −2 and 9 give x = 3.5.',
    },
    routes: {
      build: [
        { q: '(2, 9) and (8, 9) are on a quadratic curve. What is halfway between 2 and 8?', a: '5, so the line is x = 5' },
        { q: 'y = x² − 8 is lowest when x = 0. What is its turning point?', a: '(0, −8)' },
        { q: 'On y = x², one point at height 49 is (7, 49). What is the other?', a: '(−7, 49)' },
      ],
      use: [
        { q: 'For y = x² − 7, which values of x give y = 18?', a: '5 and −5' },
        { q: 'What is the turning point of y = 10 − x²? Is it highest or lowest?', a: '(0, 10), highest' },
        { q: '(−6, 1) and (2, 1) are on a quadratic curve. What is its line of symmetry?', a: 'x = −2' },
      ],
      stretch: [
        { q: 'A curve has line of symmetry x = 2. It goes through (7, 0) and (0, 5). Name two more points.', a: '(−3, 0) and (4, 5)' },
        { q: 'The lowest point of y = x² + c is (0, −6). Find y when x = 10.', a: '94' },
        { q: 'A ball is at one height after 0.8 s and again after 3.4 s. When is it highest?', a: 'After 2.1 s' },
      ],
    },
    notes: 'On the page’s graphs, run a ruler from x to the curve and then across to y, or back the other way. The slip to expect is giving only one x for a height. Ask "where else?" every time. Joining the points with straight lines is the other slip, so draw one smooth curve.',
  },
  {
    title: 'Crossing the axis',
    skills: [5],
    can: [5],
    hook: {
      ask: 'Is there a number that gives exactly 1 when you square it and then take away the number you started with?',
      options: ['No', 'Yes, just one', 'Yes, two'],
      payoff: 'Yes, two. Draw y = x² − x − 1. At x = 1 it is −1 and at x = 2 it is 1, so it crosses the x-axis in between, at about 1.618. By symmetry there is another crossing on the left, at about −0.618. Check: 1.618² is about 2.618. The first number is called the golden ratio. Neither is a whole number or a fraction, so trying easy numbers never finds them.',
    },
    activity: {
      title: 'trap the root',
      kit: 'a calculator for each pair',
      steps: [
        'The rule is y = x² + 3x − 7. Find two neighbouring positive whole numbers, with a negative y at one and a positive y at the other. The root is trapped between them.',
        'Take turns. Choose a decimal in the gap and work out y. Use its sign to make the gap smaller. Have four turns each.',
        'Compare with another pair. Whose trap is the tightest? On a tie, have one more turn.',
      ],
      listen: 'a change of sign means the curve has crossed. The trap starts at 1 and 2, where y is −3 and 3. y is −0.25 at 1.5 and 0.36 at 1.6, so the root is between, at about 1.54. Early finishers can trap the negative root, at about −4.54.',
    },
    routes: {
      build: [
        { q: 'y = x² − 36 meets the x-axis where x² = 36. What are its two roots?', a: '6 and −6' },
        { q: 'y = x² − 10 is −1 at x = 3 and 6 at x = 4. Is the positive root nearer 3 or 4?', a: '3' },
        { q: 'A curve has roots 1 and 7. Its line of symmetry is halfway. What is it?', a: 'x = 4' },
      ],
      use: [
        { q: 'The positive root of y = x² − 30 is between which two whole numbers?', a: '5 and 6' },
        { q: 'How many roots does y = x² + 20 have?', a: 'None: y is never below 20' },
        { q: 'Find both roots of y = x² − 3x. Try small whole numbers.', a: '0 and 3' },
      ],
      stretch: [
        { q: 'A curve has line of symmetry x = 4. One root is −2. What is the other?', a: '10' },
        { q: 'The two roots of y = x² + c are 14 apart. What is c?', a: '−49: the roots are 7 and −7' },
        { q: 'Write a quadratic rule with two roots, one with one root and one with none.', a: 'For example, y = x² − 1, y = x² and y = x² + 1' },
      ],
    },
    notes: 'This is GCSE work, so it is a bonus. A root is an x-value where y = 0. The slip to expect is giving the y-intercept, so point to the axis that is crossed. For an estimate, ask which side is nearer to zero, and lean that way.',
  },
  {
    title: 'Mixed practice: the best price',
    skills: 'mixed',
    can: [1, 2, 3, 4, 5],
    hook: {
      ask: 'At £4 a ticket, a school play sells 120 tickets. Every £1 added to the price loses 10 sales. Which price brings in the most money?',
      options: ['£4', '£8', '£12'],
      payoff: '£8. At £4 they take 4 × 120 = £480. At £8 they sell 80 tickets and take £640. At £12 they sell 40 and take £480 again, the same as at £4! The money makes an upside-down U, and £4 and £12 are at the same height. So its highest point is halfway, at £8. Check: £7 and £9 both bring in £630.',
    },
    deeper: {
      q: 'The curve y = (x − 3)(x − 11) has roots 3 and 11. Find its lowest y. Now choose other pairs of roots. What decides how low the curve goes?',
      a: 'Halfway is x = 7, and y = 4 × −4 = −16. Only the gap between the roots matters, not where they are. Halfway, one bracket is half the gap and the other is minus half the gap. So the lowest y is minus the square of half the gap. Here the gap is 8, half is 4, and 4² = 16.',
    },
    notes: 'In question 32, two points at the same height give the line of symmetry. Or put x = 2 into the rule. In question 33, make a table for w from 0 to 20 and look for the symmetry. In question 34, start with y = (x − 2)(x − 8), see what it gives at x = 0, and ask how to make that 32.',
  },
];
