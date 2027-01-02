// Teacher lesson plans for this unit: the hand-written parts only. The rest is generated from page.html.
// Fields and rules: docs/ks3-lesson-plans-plan.md. Every number here goes through the maths accuracy gate.
export const LESSONS = [
  {
    title: 'Slide and flip',
    skills: [1, 2],
    can: [1, 2, 4],
    hook: {
      ask: 'Lift your right hand in front of a mirror, and your reflection seems to lift its left. Nobody in a mirror is upside down. Why does a mirror swap left and right, but not up and down?',
      options: ['Our eyes are side by side', 'Mirrors hang upright on walls', 'It does not swap left and right at all'],
      payoff: 'It does not swap left and right at all. Point to the wall on your right, and it points to that wall too. Point up, and it points up. Point at the mirror, and it points back at you. A reflection sends every point straight across the mirror, to the same distance on the other side. Only front and back are swapped. We say "left" because we imagine a person who has turned to face us.',
    },
    activity: {
      title: 'find my mirror',
      kit: 'squared paper',
      steps: [
        'In secret, choose a mirror line such as x = 2 or y = −1.',
        'Your partner names a point. You reflect it in your line and say where its image is.',
        'Your partner works out the line. Is one point always enough?',
      ],
      listen: 'the line is halfway between the point and its image. One point is enough, unless it does not move. Then it is on the mirror line, but the line could go up or across.',
    },
    routes: {
      build: [
        { q: 'Move (4, −2) 3 left and 5 up. 4 − 3 = 1. What is −2 + 5?', a: '3, so the image is (1, 3)' },
        { q: 'Reflect (7, 3) in x = 5. It is 2 to the right, so its image is 2 to the left.', a: '(3, 3)' },
        { q: 'Reflect (2, 6) in the x-axis. It is 6 above, so its image is 6 below.', a: '(2, −6)' },
      ],
      use: [
        { q: 'Translate (−3, 5) by 6 right and 8 down.', a: '(3, −3)' },
        { q: 'Reflect (−1, 4) in the line y = 1.', a: '(−1, −2)' },
        { q: 'A translation moves (2, 9) to (−4, 6). Describe it.', a: '6 left and 3 down' },
      ],
      stretch: [
        { q: 'A point is reflected in x = 3. Its image is (10, 1). Where did it start?', a: '(−4, 1)' },
        { q: 'Reflect the triangle (1, 1), (4, 1), (1, 3) in x = 4. Which corner does not move?', a: '(4, 1): it is on the mirror line' },
        { q: 'Reflect a point in x = 1, then slide it 6 right. It is back where it began. Its x-coordinate?', a: '4: it goes from 4 to −2, then back to 4' },
      ],
    },
    notes: 'The slip to expect is counting from the axis when the mirror line is somewhere else. Draw the line first and count squares to it, then count the same number on the other side.',
  },
  {
    title: 'Take a quarter turn',
    skills: [3, 4],
    can: [3, 4, 5],
    hook: {
      ask: 'A see-through copy lies exactly on a sheet of paper that goes on for ever. You give the copy a quarter turn, then slide it a little. Is any point of it still over its old place?',
      options: ['No, every point has moved', 'Yes, just one', 'Yes, lots of them'],
      payoff: 'Yes, just one. A turn and then a slide is the same as one turn about a new centre, and a centre does not move. Try a quarter turn anticlockwise about (0, 0), then a slide of 4 right and 2 down. The point (3, 1) turns to (−1, 3), and then slides back to (3, 1).',
    },
    activity: {
      title: 'the missing piece',
      steps: [
        'Write a full description of a rotation, a reflection or a translation. Read it out, but leave one piece out.',
        'Your partner says what is missing and fills it in two ways.',
        'Try both ways on the point (3, 1). Does it land in two different places?',
      ],
      listen: '"a turn of 90° about the origin" has no direction. Clockwise sends (3, 1) to (1, −3) and anticlockwise sends it to (−1, 3). A turn of 180° needs no direction, because both ways land in the same place.',
    },
    routes: {
      build: [
        { q: 'Turn (5, 1) 180° about the origin. 5 right, 1 up becomes 5 left, 1 down.', a: '(−5, −1)' },
        { q: 'Turn (4, 2) 90° clockwise about the origin. 4 right, 2 up becomes 2 right, 4 down.', a: '(2, −4)' },
        { q: 'A reflection moves (2, 6) to (8, 6). The mirror is halfway. What is its equation?', a: 'x = 5' },
      ],
      use: [
        { q: 'Turn (−2, 5) 90° anticlockwise about the origin.', a: '(−5, −2)' },
        { q: 'Turn (6, 2) 180° about the point (4, 3).', a: '(2, 4)' },
        { q: 'A turn of less than 180° about the origin moves (1, 4) to (4, −1). Describe it fully.', a: 'Rotation, 90° clockwise, centre the origin' },
      ],
      stretch: [
        { q: 'A half turn moves (1, 3) to (7, 5). Where is the centre?', a: '(4, 4), the point halfway between' },
        { q: 'Turn a point 90° clockwise about the origin. It lands on (6, −3). Where did it start?', a: '(3, 6)' },
        { q: 'Reflect any point in the y-axis, then in the x-axis. Which single move does the same?', a: 'A rotation of 180° about the origin' },
      ],
    },
    notes: 'The slip to expect is going the wrong way round. Draw an arrow from the centre to the point, then turn the page. A rotation needs an angle, a direction and a centre. Invariant points are a GCSE topic and are optional here.',
  },
  {
    title: 'Mixed practice: touch the wall',
    skills: 'mixed',
    can: [1, 2, 3, 4, 5],
    hook: {
      ask: 'You are 30 m from a long straight wall. Your friend is 40 m further along, and only 10 m from it. Run to the wall, touch it, then run to your friend. Where should you touch it for the shortest run?',
      options: ['Straight in front of you', 'Halfway along', 'Nearer to your friend'],
      payoff: 'Nearer to your friend: 30 m along, with 10 m still to go. Reflect your friend in the wall, to a point 10 m behind it. Every run to your friend is as long as a run to that reflection, and the shortest is a straight line. Draw it with 1 cm for 10 m. The straight line is about 57 m. Touching halfway gives about 58 m, and straight in front of you about 71 m.',
    },
    deeper: {
      q: 'Reflect a shape in x = 2, then reflect the image in y = 3. Which single move does the same? Does the order matter? Now try the mirrors x = 1 and then x = 4. Does the order matter this time?',
      a: 'Mirrors that cross at right angles give a half turn about the point where they cross, here (2, 3). The order does not matter. Mirrors side by side give a slide of twice the gap. x = 1 then x = 4 slides the shape 6 right. Swap the order and it slides 6 left.',
    },
    notes: 'In question 28, plot every step and do not guess. The start and the finish are on the same row. In question 29, turn first and slide second. For question 30, test each pair of mirrors with one easy point, such as (1, 0), before looking for a rule. Question 27 is optional. Ask where a point would have to be.',
  },
];
