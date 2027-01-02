// Teacher lesson plans for this unit: the hand-written parts only. The rest is generated from page.html.
// Fields and rules: docs/ks3-lesson-plans-plan.md. Every number here goes through the maths accuracy gate.
export const LESSONS = [
  {
    title: 'Shrink the Earth',
    skills: [1, 2],
    can: [1, 2],
    hook: {
      ask: 'Shrink the Earth to the size of a football, 22 cm wide. Shrink the Moon and the space between by the same amount. How far from the football is the Moon?',
      options: ['About 50 cm', 'About 2 m', 'About 7 m'],
      payoff: 'About 7 m. The real Moon is about 30 Earths away. In a scale model every length shrinks by the same number, so it is still 30 footballs away: 30 × 22 = 660 cm, or 6.6 m. The Moon would be 6 cm wide, a little smaller than a tennis ball. Pictures often show it far too close.',
    },
    activity: {
      title: 'walk it, cycle it or drive it?',
      kit: 'a ruler each',
      steps: [
        'Draw a route of three straight lines, each a whole number of centimetres. Write a scale on it: 1 : 20 000 or 1 : 50 000.',
        'Swap. Measure your partner\'s route and work out the real distance in kilometres.',
        'Would you walk it, cycle it or go by car? What would the route be on the other scale?',
      ],
      listen: 'good thinkers work out what 1 cm stands for once, 200 m or 500 m, and use it each time. A 15 cm route is 3 km on one scale and 7.5 km on the other.',
    },
    routes: {
      build: [
        { q: 'Scale 1 : 15. A shelf is 6 cm long on the plan. Work out 6 × 15 for the real length in cm.', a: '90 cm' },
        { q: 'Scale 1 : 10 000. 1 cm stands for 10 000 cm, which is 100 m. What does 9 cm stand for?', a: '900 m' },
        { q: '5 cm on a 1 : 60 000 map is 300 000 cm in real life. Change it to km.', a: '3 km' },
      ],
      use: [
        { q: 'A model bus is 24 cm long. The scale is 1 : 50. How long is the real bus, in metres?', a: '12 m' },
        { q: 'A lane is 2.5 cm long on a 1 : 40 000 map. How long is the real lane?', a: '1 km' },
        { q: 'A river is 11 cm long on a 1 : 25 000 map. How long is it in km?', a: '2.75 km' },
      ],
      stretch: [
        { q: 'Which real road is longer: 9 cm at 1 : 20 000, or 3.5 cm at 1 : 50 000?', a: 'The first: 1.8 km beats 1.75 km' },
        { q: 'A path is 12 cm long at 1 : 25 000. How long does it take to walk at 4 km an hour?', a: '45 minutes: it is 3 km' },
        { q: 'An ant is 4 cm long in a drawing. The scale is 5 : 1. How long is the real ant?', a: '8 mm: the drawing is bigger than the ant' },
      ],
    },
    notes: 'The slip to expect is writing the centimetre answer with km after it. Always ask "is that sensible?" before moving on. The anchor is 100 000 cm = 1 km. Have students say what 1 cm stands for before they start.',
  },
  {
    title: 'Will it fit on the paper?',
    skills: [3, 4],
    can: [3, 4],
    hook: {
      ask: 'You want one map of the whole of Great Britain at 1 : 25 000, a scale that walkers use. Great Britain is about 1000 km from end to end. How long must the paper be?',
      options: ['About as long as a bed', 'About as long as a bus', 'Longer than three buses'],
      payoff: 'Longer than three buses. 1000 km is 100 000 000 cm. Divide by 25 000 and you get 4000 cm, which is 40 m. A bus is about 12 m long. That is why walking maps come in hundreds of separate sheets, and a map of the whole country in a book needs a second number in the millions.',
    },
    activity: {
      title: 'fill the page',
      steps: [
        'You have a line 20 cm long on a page. Choose a scale that makes a 12 m bus just fit on it.',
        'Do the same for a 100 m sports field, then for your own height.',
        'Now choose a friendlier scale for each, one you might really see on a plan. Does it still fit?',
      ],
      listen: 'the bus is 1200 cm and 1200 ÷ 20 = 60, so 1 : 60. The field is 1 : 500. Someone 160 cm tall is 1 : 8. A bigger second number always still fits, because it makes a smaller drawing: 1 : 100 is fine for the bus.',
    },
    routes: {
      build: [
        { q: 'Scale 1 : 50. A wall is 4 m long, which is 400 cm. Divide 400 by 50.', a: '8 cm' },
        { q: 'Scale 1 : 30 000. A road is 6 km long, which is 600 000 cm. How long is it on the map?', a: '20 cm' },
        { q: '3 cm stands for 90 m, so the ratio is 3 : 9000. Divide both parts by 3.', a: '1 : 3000' },
      ],
      use: [
        { q: 'A pool is 50 m long. How long is it on a 1 : 200 plan?', a: '25 cm' },
        { q: 'A road is 3.2 km long. How long is it on a 1 : 20 000 map?', a: '16 cm' },
        { q: 'On a map, 8 cm stands for 6 km. Write the scale as 1 : n.', a: '1 : 75 000' },
      ],
      stretch: [
        { q: 'You walk for 30 minutes at 5 km an hour. How long is that on a 1 : 25 000 map?', a: '10 cm: you walk 2.5 km' },
        { q: 'Which fits a 5 m by 4 m room on a 21 cm by 18 cm page: 1 : 20 or 1 : 25?', a: '1 : 25, as 20 cm by 16 cm' },
        { q: '12 cm on a 1 : 50 000 map is 5 cm on another map. What is its scale?', a: '1 : 120 000' },
      ],
    },
    notes: 'The slip to expect is multiplying when the answer should be on the map. Ask first: "Should my answer be tiny or huge?" Change everything to centimetres before dividing. A scale with units left in it, such as 4 cm : 1.6 km, is not finished.',
  },
  {
    title: 'Mixed practice: the photocopier puzzle',
    skills: 'mixed',
    can: [1, 2, 3, 4],
    hook: {
      ask: 'A map has "Scale 1 : 50 000" printed in the corner. A photocopier makes every length on it twice as long. What is the scale of the copy?',
      options: ['1 : 100 000', '1 : 50 000', '1 : 25 000'],
      payoff: '1 : 25 000. On the old map, 1 cm stood for 500 m. That 1 cm is now 2 cm long, so 1 cm on the copy stands for only 250 m. The copy still says 1 : 50 000, and now that is wrong! This is why many maps also draw a small bar marked in kilometres: the bar grows with the map.',
    },
    deeper: {
      q: 'Draw a timeline of the last 2000 years, 1 metre long. On the same scale, how far back did the last giant dinosaurs live, about 66 million years ago? How long is your own life?',
      a: '66 000 000 ÷ 2000 = 33 000, so they are 33 000 metres back: 33 km! 1 cm stands for 20 years, so a 12-year-old\'s life is 0.6 cm, or 6 mm long.',
    },
    notes: 'In question 21, find what 1 cm stands for before anything else. In question 29, check that students have doubled for the walk back. In question 30, draw one square and write its real sides on it, 250 m by 250 m. Watch for anyone who works out 8 × 250.',
  },
];
