// Teacher lesson plans for this unit: the hand-written parts only. The rest is generated from page.html.
// Fields and rules: docs/ks3-lesson-plans-plan.md. Every number here goes through the maths accuracy gate.
export const LESSONS = [
  {
    title: 'Fold it or spin it',
    skills: [1, 2],
    can: [1, 2],
    hook: {
      ask: 'Fold a sheet of paper in half, then in half again the other way. Snip off the corner where the two folds meet. Open it out. What do you see?',
      options: ['One hole in the middle', 'Four holes', 'Four corners missing'],
      payoff: 'One hole in the middle. The corner where the folds meet is the centre of the sheet. Each fold is a line of symmetry, so one snip is copied into all four quarters. The four copies meet at the centre and join up into one hole.',
    },
    activity: {
      title: 'snip and predict',
      kit: 'scrap paper and scissors',
      steps: [
        'Fold a sheet in half, then in half again the other way. One of you makes one small cut, but not where the two folds meet.',
        'Before it is opened, the other sketches the whole sheet.',
        'Open it and check. How many lines of symmetry does it have? What is its order of rotational symmetry? Then swap.',
      ],
      listen: 'each fold is a line of symmetry, so there are at least 2 lines and the order is at least 2. A cut into one fold opens into 2 holes. A cut into an open edge gives 4 notches.',
    },
    routes: {
      build: [
        { q: 'A shape fits after each turn of 24°. Its order is 360 ÷ 24. What is it?', a: '15' },
        { q: 'Fold a half circle so that the curve matches. In how many ways can you do it?', a: '1' },
        { q: 'A scalene triangle has no equal sides. How many lines of symmetry can it have?', a: '0' },
      ],
      use: [
        { q: 'A plus sign has four equal arms. How many lines of symmetry? What order?', a: '4 lines, order 4' },
        { q: 'A shape has rotational symmetry of order 18. What is the smallest turn that fits it?', a: '20°' },
        { q: 'Two equal circles touch to make an 8. How many lines of symmetry? What order?', a: '2 lines, order 2' },
      ],
      stretch: [
        { q: 'A shape has exactly 2 lines of symmetry. At what angle do they cross? What order?', a: '90° and order 2' },
        { q: 'A dial has 12 equal marks. Rub out 12 and 6. How many lines? What order?', a: '2 lines, order 2' },
        { q: 'A shape fits onto itself after a turn of 80°. What is its smallest possible order?', a: '9: 5 × 80° is 40° past a full turn' },
      ],
    },
    notes: 'The slip to expect is calling the diagonal of a rectangle a line of symmetry. Hand out a sheet of paper and have it folded. Keep a sheet and scissors ready, so that you can settle the opening question by doing it.',
  },
  {
    title: 'Mirrors and windmills',
    skills: [3, 4],
    can: [3, 4],
    hook: {
      ask: 'You walk towards a flat mirror on the wall. After one step of 50 cm, how much closer are you to your reflection?',
      options: ['25 cm', '50 cm', '1 metre'],
      payoff: '1 metre. Your reflection is always as far behind the mirror as you are in front of it. You move 50 cm nearer to the mirror, and so does your reflection. The gap between you shrinks from both ends.',
    },
    activity: {
      title: 'human windmill',
      steps: [
        'In fours, stand in a ring and make a pattern that looks the same after a quarter turn. Let another group check it.',
        'Now all put your right hand into the middle, like a windmill. What is the order? Is there a line of symmetry?',
        'Make a pattern with one line of symmetry and order 1. Groups of three or five can play too.',
      ],
      listen: 'the windmill has order 4 but no line of symmetry, because a mirror would show four left hands. Groups of three or five get order 3 or 5. For the last one, two people can mirror the other two.',
    },
    routes: {
      build: [
        { q: 'A regular polygon has one line for each side. Describe a decagon (10 sides).', a: '10 lines, order 10' },
        { q: 'A mirror is between columns 4 and 5. Column 2 is third from it. Which is third on the other side?', a: 'Column 7' },
        { q: 'A dot is 4 squares from a mirror. Its reflection is 4 past it. How far apart?', a: '8 squares' },
      ],
      use: [
        { q: 'Describe the symmetry of an isosceles trapezium.', a: '1 line, order 1' },
        { q: 'A dot and its reflection are 14 squares apart. How far is the dot from the mirror line?', a: '7 squares' },
        { q: 'A 12 by 12 grid gets a half turn about its centre. Where does column 3, row 5 go?', a: 'Column 10, row 8' },
      ],
      stretch: [
        { q: 'Column 4 reflects to column 11. Where is the mirror line?', a: 'Between columns 7 and 8' },
        { q: 'Sketch a shape with order 3 and no line of symmetry.', a: 'For example, three arms bent the same way' },
        { q: 'Column 3 reflects between 4 and 5, then between 8 and 9. What one move does the same?', a: 'To 6, then 11: a slide of 8' },
      ],
    },
    notes: 'The slip to expect is measuring from the shape and not from the mirror line. Count "first, second, third" out loud, starting at the mirror. A half turn swaps both ways: left with right, and the first row with the last.',
  },
  {
    title: 'Mixed practice: upside down',
    skills: 'mixed',
    can: [1, 2, 3, 4],
    hook: {
      ask: 'Write these words in plain capital letters and turn the page upside down. Which one still says the same thing?',
      options: ['LEVEL', 'SWIMS', 'MUM'],
      payoff: 'SWIMS. Turning the page upside down is a half turn. S and I look the same, W and M swap, and the order of the letters is reversed, so the whole word has rotational symmetry of order 2. LEVEL is the same spelled backwards, but an upside-down L is not an L. MUM has a line of symmetry down the middle instead.',
    },
    deeper: {
      q: 'Question 30 needs a bigger grid. On a 4 by 4 grid, shade squares to make a pattern with order 4 and no line of symmetry. What is the fewest squares? How many such patterns are there?',
      a: 'The fewest is 4. Shade row 1 column 2, then follow the quarter turns: row 2 column 4, row 4 column 3, row 3 column 1. There are 8 patterns. Use this windmill or its mirror image, shade the corners or not, and shade the middle four or not: 2 × 2 × 2.',
    },
    notes: 'In question 29, list the turns that fit: 45°, 90°, 135°. The wheel stops between two of them. For question 21, half of the 10 squares are on each side of the mirror. In question 30, ask where quarter turns send one corner square. That shows why the corners must all be shaded or all be blank.',
  },
];
