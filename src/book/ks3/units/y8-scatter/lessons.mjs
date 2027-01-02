// Teacher lesson plans for this unit: the hand-written parts only. The rest is generated from page.html.
// Fields and rules: docs/ks3-lesson-plans-plan.md. Every number here goes through the maths accuracy gate.
export const LESSONS = [
  {
    title: 'Two facts, one point',
    skills: [1, 2],
    can: [1, 2],
    hook: {
      ask: 'Two groups of five take a maths test and an art test. In both groups the maths marks are 1, 2, 3, 4 and 5, and so are the art marks. Must both groups show the same link between maths and art?',
      options: ['Yes: the marks are the same', 'No: the link could be opposite'],
      payoff: 'No: the link could be opposite. It depends on who got what. One group could have (1, 1), (2, 2) up to (5, 5): the marks rise together. The other could have (1, 5), (2, 4) up to (5, 1). The means match too. Only the pairs show the link, and a scatter graph shows pairs.',
    },
    activity: {
      title: 'be the point',
      steps: [
        'Along the front wall: letters in your first name. Up a side wall: letters in your surname. Stand at your point.',
        'Is there any correlation? Now change the up axis to the number of vowels in your first name. Move.',
        'In pairs, invent two axes that would give negative correlation.',
      ],
      listen: 'first names and surnames should show little or no correlation. Longer names tend to have more vowels: positive. For negative, try hours asleep and hours awake in a day.',
    },
    routes: {
      build: [
        { q: '(2, 78) and (6, 42) show hours and battery charge. Work out 78 − 42.', a: 'The charge fell by 36' },
        { q: 'As speed goes up, journey time goes down. Which correlation?', a: 'Negative' },
        { q: 'In (3, 10), (5, 14), (8, 13), (9, 20), how many second numbers are over 12?', a: '3' },
      ],
      use: [
        { q: 'Maths, then art: (40, 55), (62, 58), (71, 80), (35, 30). How many did better in art?', a: '2' },
        { q: 'Describe the correlation: (2, 9), (4, 7), (6, 4), (8, 1).', a: 'Strong negative' },
        { q: 'Adults: day of the month they were born, and height. Which correlation?', a: 'None expected' },
      ],
      stretch: [
        { q: 'Everyone scores 10 more in art than in maths. Which correlation?', a: 'Positive, as strong as can be' },
        { q: 'Glove and scarf sales both fall as it warms up. How are they linked?', a: 'Positive: both rise when it is cold' },
        { q: 'Use 1, 2, 3, 4 once across and once up for a negative, not straight, pattern.', a: 'For example, (1, 4), (2, 3), (3, 1), (4, 2)' },
      ],
    },
    notes: 'The slip to expect is reading one axis only. Point at a dot and ask "who is this, and what two things do we know?" Negative does not mean bad or weak: one goes down as the other goes up.',
  },
  {
    title: 'A line through the points',
    skills: [3, 4],
    can: [3, 4],
    hook: {
      ask: 'Mia was 128 cm tall at 8, 134 cm at 9 and 140 cm at 10. The three points are on a straight line. How tall will she be at 30?',
      options: ['260 cm', '140 cm', 'The line cannot tell you'],
      payoff: 'The line cannot tell you. It goes up 6 cm a year, so at 30 it says 140 + 20 × 6 = 260 cm. That is taller than an ordinary door! People stop growing. A line is a good guide inside the data. Far outside it, the pattern may change.',
    },
    activity: {
      title: 'one set of points, many lines',
      kit: 'squared paper and a ruler each',
      steps: [
        'Draw axes to 20 across and 50 up. Plot (1, 2), (2, 5), (3, 5), (4, 8), (6, 11), (7, 15) and (8, 15). Work alone.',
        'Draw your line of best fit. Use it to estimate y when x is 5.',
        'Collect the answers from the class. Then all estimate y when x is 20. What changes?',
      ],
      listen: 'at 5, most answers should be close to 10. At 20 they spread out much more, because a small tilt in the line grows as you go further. A computer\'s best line gives about 9.8 and 38.5.',
    },
    routes: {
      build: [
        { q: 'Of 16 points, 3 are on the line and 6 are above. Take both from 16. How many are below?', a: '7' },
        { q: 'A line goes through (4, 30) and (8, 50). x = 6 is halfway. Estimate y.', a: '40' },
        { q: 'The data run from 5 to 25 degrees. Is 12 inside? Can you trust an estimate there?', a: 'Yes: it is interpolation' },
      ],
      use: [
        { q: 'A line of best fit goes through (0, 12) and (10, 32). Estimate y at x = 5.', a: '22' },
        { q: 'A line goes through (20, 90) and (30, 60). Estimate y when x is 24.', a: '78' },
        { q: 'The data are for dogs aged 1 to 12. Which is less reliable: age 7 or age 16?', a: 'Age 16: outside the data' },
      ],
      stretch: [
        { q: 'A line goes through (2, 15) and (6, 35). For which x is y = 50?', a: 'x = 9' },
        { q: 'A line has 5 points above and 5 below, but it is a bad fit. How?', a: 'All those above are at one end: it has the wrong slope' },
        { q: 'A line goes up 4 for each 1 across, through (3, 20). Data start at 2. Find y at 0.', a: '8, but do not rely on it' },
      ],
    },
    notes: 'The slip to expect is forcing the line through the first and last points, or through (0, 0). Lay a ruler on its edge and move it until the points are shared out on both sides, all the way along. Ask "is that inside the data?" each time.',
  },
  {
    title: 'Chocolate and prizes',
    skills: [5],
    can: [5],
    hook: {
      ask: 'This is real. In 2012 a doctor made a graph of 23 countries. Those that ate more chocolate had usually won more Nobel Prizes for their size. What does it show?',
      options: ['Chocolate makes you cleverer', 'Prize winners are given chocolate', 'Only that the two go together'],
      payoff: 'Only that the two go together. The likely third thing is money. Richer countries can buy more chocolate and spend more on schools and science. The graph cannot tell you which story is right.',
    },
    activity: {
      title: 'silly headlines',
      steps: [
        'These go up together: churches and crimes in a town; hot chocolate sales and colds; running speed and spelling scores for ages 5 to 11; sunglasses and wasp stings.',
        'In pairs, choose one. Write a silly headline that says one causes the other.',
        'Swap with another pair. Find the third thing behind theirs. How could you check it?',
      ],
      listen: 'size of the town, cold weather, age, and summer. A good check keeps the third thing the same: is the link still there in children of one age?',
    },
    routes: {
      build: [
        { q: 'Towns with more schools have more dentists. Both depend on the number of what?', a: 'People' },
        { q: 'Scarf sales and colds both depend on the season. Do scarves cause colds?', a: 'No: both rise in winter' },
        { q: 'Plants are 20 to 40 cm, but one is written as 310. What went wrong?', a: 'Perhaps it was 31.0 cm' },
      ],
      use: [
        { q: 'Cafes that sell more tea sell more cake. What could explain it?', a: 'The number of customers' },
        { q: 'Homes with more bathrooms use more electricity. Is it all used in the bathrooms?', a: 'No: bigger homes hold more people' },
        { q: '"Pupils who read more get better marks, so reading works." What is wrong?', a: 'Free time may raise both, for example' },
      ],
      stretch: [
        { q: 'People who sleep badly use phones more at night. Give two reasons.', a: 'Phones keep them up, or they are up so they use one' },
        { q: 'Name two things that are linked where one does cause the other.', a: 'Hours a heater is on and its cost' },
        { q: 'How could you test whether music helps people learn a list?', a: 'Two random groups, one list, music for one group' },
      ],
    },
    notes: '"Correlation means nothing" goes too far: it is a clue worth testing. Each time ask: could A cause B? Could B cause A? Could a third thing cause both?',
  },
  {
    title: 'Mixed practice: the curse of first place',
    skills: 'mixed',
    can: [1, 2, 3, 4, 5],
    hook: {
      ask: 'A year group takes two tests that are equally hard. Most of the ten best in Test 1 do less well in Test 2. Most of the ten worst do better. Must the best have got lazy?',
      options: ['Yes, success made them lazy', 'Yes, and the worst worked harder', 'No, luck alone can do this'],
      payoff: 'No, luck alone can do this. A mark is part skill and part luck: the right questions, a good day. The best ten in Test 1 mostly had both. The skill stays but the luck does not. On a scatter graph the points are near the line, not on it, so the point furthest to the right is often not the highest.',
    },
    deeper: {
      q: 'Plot (1, 5), (2, 4), (3, 3), then (4, 8), (5, 7), (6, 6), then (7, 11), (8, 10), (9, 9). What is the correlation in each set of three? What is it for all nine? How can both be true?',
      a: 'Each set of three has strong negative correlation. All nine together have positive correlation. Each set goes down, but each one starts higher than the last. If the sets are three age groups, age is the third thing. So ask whether a graph mixes groups that should be looked at separately.',
    },
    notes: 'In questions 24, 26, 32 and 33, find how far the line goes up or down for 1 across, then count on. In question 32, ask whether 40 is inside the data. For question 30, sketch three points that rise overall, with the last one a little lower than the one before.',
  },
];
