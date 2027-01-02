// Teacher lesson plans for this unit: the hand-written parts only. The rest is generated from page.html.
// Fields and rules: docs/ks3-lesson-plans-plan.md. Every number here goes through the maths accuracy gate.
export const LESSONS = [
  {
    title: 'Curves that never touch, graphs in pieces',
    skills: [1, 2],
    can: [1, 2],
    hook: {
      ask: 'You drive 60 miles at a steady speed. Which change saves you more time: going at 30 miles per hour instead of 20, or at 60 instead of 30?',
      options: ['20 to 30', '30 to 60', 'They save the same'],
      payoff: 'They save the same: one hour each. The time is y = 60 ÷ x. At 20 it takes 3 hours, at 30 it takes 2, and at 60 it takes 1. The curve drops steeply at first and then flattens out. So 10 more miles per hour at a low speed saves as much as 30 more at a higher one.',
    },
    activity: {
      title: 'walk my graph',
      kit: 'scrap paper',
      steps: [
        'Draw a secret graph of distance from a wall against time. Use three straight pieces, with at least one flat.',
        'Tell it to your partner as a story, or walk it. They draw the graph they hear or see.',
        'Compare, then swap. Is there a straight piece that nobody could walk?',
      ],
      listen: 'steep means fast, flat means standing still, and falling means coming back to the wall. Nobody can walk a vertical piece: it means being at many distances at the same moment.',
    },
    routes: {
      build: [
        { q: 'y = 30 ÷ x. Work out y when x = 5.', a: '6' },
        { q: '(4, 9) is on y = k ÷ x, so k = 4 × 9 = 36. Find y when x = 3.', a: '12' },
        { q: 'Parking is £3 for the first hour, then £2 for each extra hour. 5 hours is 3 + 4 × 2.', a: '£11' },
      ],
      use: [
        { q: 'y = 56 ÷ x. Find x when y = 8.', a: '7' },
        { q: '(10, 7) is on the graph of y = k ÷ x. Find y when x = 5.', a: '14' },
        { q: 'A tank holds 50 litres for 3 minutes, then drains at 10 litres a minute. When is it empty?', a: 'After 8 minutes' },
      ],
      stretch: [
        { q: 'How many points on y = 20 ÷ x have two whole-number coordinates? Count negatives too.', a: '12: x can be any of the 6 factors of 20, or its negative' },
        { q: 'Which points on y = 64 ÷ x have x and y equal?', a: '(8, 8) and (−8, −8)' },
        { q: 'A taxi costs £4 for up to 2 km, then £1.50 for each extra km. How far can you go for £13?', a: '8 km: £9 buys 6 extra km' },
      ],
    },
    notes: 'For a reciprocal graph, keep saying "x times y stays the same". The slip to expect is reading it like a straight line, so that double x means double y. For a graph in pieces, ask "what is happening here?" for one piece at a time before anyone reads a number. Flat means no change, not zero.',
  },
  {
    title: 'Name that graph',
    skills: [3, 4],
    can: [3, 4],
    hook: {
      ask: 'In the Tower of Hanoi puzzle, 1 disc needs 1 move, 2 discs need 3, 3 need 7 and 4 need 15. You make one move every second. How long would 64 discs take?',
      options: ['About 5 minutes', 'About a year', 'Longer than the Earth has existed'],
      payoff: 'Longer than the Earth has existed. The numbers of moves are 1 less than 2, 4, 8 and 16, so the rule is y = 2^x − 1. For x = 64 that is about 18 million million million seconds, or about 585 thousand million years. The Earth is about 4.5 thousand million years old. In an exponential rule each step multiplies, so it soon runs away.',
      see: { title: 'The Tower of Hanoi', path: 'big-ideas/tower-of-hanoi.html' },
    },
    activity: {
      title: 'guess my rule',
      steps: [
        'Choose a type: straight line, quadratic, cubic, reciprocal or exponential. Write a secret rule. Tell your partner only the y-values for x = 1, 2, 3 and 4.',
        'Your partner names the type first, then tries to find the rule.',
        'Swap. Which type is the quickest to spot?',
      ],
      listen: 'a test for each type. Equal gaps mean a straight line. Multiplying by the same number means exponential. The same x × y means reciprocal. Gaps that go up evenly, as in 5, 8, 13, 20, mean a quadratic: here y = x² + 4. If no test fits, try a cubic.',
    },
    routes: {
      build: [
        { q: 'x = 1, 2, 3, 4 gives y = 7, 10, 13, 16. It goes up by 3 each time. Which type?', a: 'Straight line' },
        { q: 'y = 8^x gives 1, 8, 64 for x = 0, 1, 2. Multiply by 8 again. What is y when x = 3?', a: '512' },
        { q: 'x = 1, 2, 4, 5 gives y = 20, 10, 5, 4. Multiply each x by its y. Which type?', a: 'Reciprocal' },
      ],
      use: [
        { q: 'y = x^3. Find y when x = −4.', a: '−64' },
        { q: 'x = −2, −1, 0, 1, 2 gives y = 7, 4, 3, 4, 7. Name the type and the rule.', a: 'Quadratic: y = x² + 3' },
        { q: 'y = 10^x. Find y when x = 6.', a: '1,000,000' },
      ],
      stretch: [
        { q: 'y = k^x goes through (3, 343). Find y when x = 2.', a: '49: k is 7' },
        { q: 'Some cells double every hour. After 5 hours there are 160. How many were there at the start?', a: '5' },
        { q: 'For which values of x does x^3 equal 4x?', a: '−2, 0 and 2' },
      ],
    },
    notes: 'Have students check in order: gaps first, then multipliers, then x × y. The slip to expect is calling anything that grows fast exponential: 1, 4, 9, 16 is not. Exponential graphs are GCSE work: a bonus. 2^x is not 2 × x, so write out the twos for x = 1, 2 and 3.',
  },
  {
    title: 'Mixed practice: going, going, gone',
    skills: 'mixed',
    can: [1, 2, 3, 4],
    hook: {
      ask: 'You have £1,000,000. Every day you spend half of what is left. How long is it until you have less than 1p?',
      options: ['About a month', 'About a year', 'About 1000 years'],
      payoff: 'About a month: 27 days. £1,000,000 is 100 million pence. Halving 26 times leaves about 1.5p, and the 27th time leaves about 0.7p, because 2^(27) is more than 134 million. Now meet a friend who has £1,000,000 ÷ x left on day x. That is a reciprocal rule. It also falls fast at first, but it takes over 270,000 years to get below 1p.',
    },
    deeper: {
      q: 'A rectangle has an area of 36 cm². Make a table of its perimeter for widths of 1, 2, 3, 4, 6, 9 and 12 cm. What shape would the graph be? Is there a smallest perimeter? Is there a greatest?',
      a: 'The perimeters are 74, 40, 30, 26, 24, 26 and 30 cm. The graph falls, turns and rises, but it is not symmetrical, so it is not a quadratic. The smallest is 24 cm, for the 6 by 6 square. There is no greatest: a width of 0.1 cm needs a length of 360 cm, and thinner still is longer still.',
    },
    notes: 'In question 22, take off the £12 first, then count the extra hours. In question 28, keep doubling and count the steps. In question 29, work out 100 ÷ 3 first and ask which power of 2 passes it. In question 30, two answers are easy to find. Then ask about negative values of x, and use a table to trap the third.',
  },
];
