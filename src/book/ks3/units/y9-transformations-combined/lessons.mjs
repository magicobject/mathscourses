// Teacher lesson plans for this unit: the hand-written parts only. The rest is generated from page.html.
// Fields and rules: docs/ks3-lesson-plans-plan.md. Every number here goes through the maths accuracy gate.
export const LESSONS = [
  {
    title: 'Turn it, then grow it',
    skills: [1, 2],
    can: [1, 2],
    hook: {
      ask: 'You have a big map of your town, and a small copy of it. You drop the small one on the big one, the same way up, so that it lies completely inside. Is any place on the small map exactly over the same place on the big map?',
      options: ['No, except by luck', 'Yes, exactly one', 'Yes, lots'],
      payoff: 'Yes, exactly one. One map is an enlargement of the other, so there is a centre of enlargement. To find it, join places to their copies with straight lines. All the lines meet at the centre. The centre is the one point that an enlargement does not move.',
    },
    activity: {
      title: 'turn it in your head',
      kit: 'squared paper and tracing paper',
      steps: [
        'Draw axes from −8 to 8. Draw a small L shape. Your partner marks a centre, away from the shape.',
        'Imagine a quarter turn clockwise about the centre. Each write where one corner will go.',
        'Trace the shape, hold the centre still with a pencil and turn. Who was right? Swap, and try a half turn.',
      ],
      listen: 'count from the centre, not from (0, 0). In a quarter turn clockwise, right becomes down and up becomes right. So 3 right and 1 up becomes 1 right and 3 down.',
    },
    routes: {
      build: [
        { q: '(6, 5) is 4 right and 1 up from (2, 4). A half turn makes it 4 left and 1 down. Where is it?', a: '(−2, 3)' },
        { q: '(4, 6) is 3 up from (4, 3). A quarter turn clockwise makes it 3 right. Where is it?', a: '(7, 3)' },
        { q: '(5, 4) is 2 right and 3 up from (3, 1). Double both steps. Where is it?', a: '(7, 7)' },
      ],
      use: [
        { q: 'Rotate (8, 3) by 90° clockwise about (5, 2).', a: '(6, −1)' },
        { q: 'Rotate (1, 6) by 180° about (4, 4).', a: '(7, 2)' },
        { q: 'Enlarge (4, 0) by scale factor 3 from the centre (2, 1).', a: '(8, −2)' },
      ],
      stretch: [
        { q: 'A half turn takes (2, 7) to (8, 1). Where is the centre?', a: '(5, 4): half way between them' },
        { q: 'An enlargement from (1, 2) takes (3, 5) to (9, 14). Find the scale factor.', a: '4' },
        { q: '(6, 2) is turned 90° clockwise and does not move. Where is the centre?', a: 'At (6, 2)' },
      ],
    },
    notes: 'The slip to expect is counting from the origin in place of the centre. Put a finger on the centre and say "how far across, how far up?" before doing anything. For an enlargement, multiply those steps, not the coordinates.',
  },
  {
    title: 'First this, then that',
    skills: [3, 4],
    can: [3, 4, 5],
    hook: {
      ask: 'You wear a T-shirt with a word on it. In a flat mirror the word is back to front. Now look into the corner where two mirrors meet at right angles. How does the word look in the middle picture?',
      options: ['Back to front', 'The right way round', 'Upside down'],
      payoff: 'The right way round. The light has bounced off both mirrors. One reflection turns the word back to front, and the second turns it back again. Seen from above, two reflections in lines at right angles make a half turn.',
    },
    activity: {
      title: 'does the order matter?',
      kit: 'squared paper',
      steps: [
        'Here are four moves. A: reflect in the y-axis. B: go 4 right. C: go 3 up. D: a half turn about (0, 0).',
        'Choose two of them. Start at (2, 1). One of you does them in one order, and your partner in the other.',
        'Do you finish at the same place? Find a pair where the order matters, and a pair where it does not.',
      ],
      listen: 'A then C and C then A both reach (−2, 4). But A then B reaches (2, 1), and B then A reaches (−6, 1). The order does not matter for A and C, A and D, or B and C. It matters for the other three pairs.',
    },
    routes: {
      build: [
        { q: '(3, 5) moves 2 left to (1, 5). Now reflect that in the y-axis.', a: '(−1, 5)' },
        { q: '(−4, 1) reflected in the x-axis is (−4, −1). Now move that 6 up.', a: '(−4, 5)' },
        { q: 'A shape slides 6 right and 3 down. What is this kind of move called?', a: 'A translation' },
      ],
      use: [
        { q: 'Give (2, −3) a half turn about (0, 0), then move it 4 left.', a: '(−6, 3)' },
        { q: 'Reflect (1, 4) in the y-axis, then in the x-axis.', a: '(−1, −4)' },
        { q: 'A reflection takes (2, 1) to (2, 7). Which line is the mirror?', a: 'y = 4' },
      ],
      stretch: [
        { q: 'A point is reflected in the x-axis, then moved 3 up. It ends at (5, 1). Where did it start?', a: '(5, 2)' },
        { q: 'Reflect a shape in x = 1, then in x = 6. Which single move does the same?', a: 'A translation 10 right' },
        { q: 'Describe fully three different moves that take (2, 0) to (0, 2).', a: 'For example, 2 left and 2 up; reflect in y = x; turn 90° anticlockwise about (0, 0)' },
      ],
    },
    notes: 'Two moves in a row is a GCSE idea, so go gently. Write down the point after each move: most slips come from doing both at once. For a full description, a rotation needs an angle, a direction and a centre.',
  },
  {
    title: 'Mixed practice: the sliding postcard',
    skills: 'mixed',
    can: [1, 2, 3, 4, 5],
    hook: {
      ask: 'Put a postcard on a big table. Slide it, turn it, slide it and turn it again, as often as you like. Keep the same side up. Could one single turn, or one single slide, have taken it straight from start to finish?',
      options: ['Yes, every time', 'Only if you are lucky', 'No, never'],
      payoff: 'Yes, every time. If the postcard ends facing the way it began, one slide does it. If not, one turn does it, though the centre may be off the table. Join two corners to where they finish. The perpendicular bisectors of those two lines both go through the centre.',
    },
    deeper: {
      q: 'In question 30, change (6, 0) to (4, 0), and then to (10, 0). Where is the centre of the half turn each time? What changes if you do the two turns in the other order?',
      a: '(2, −2) and (5, −5). The centre is half way across and the same distance down. In the other order it is the same distance up instead: (2, 2) and (5, 5), and (3, 3) for the one in question 30. So the order matters, even for two quarter turns.',
    },
    notes: 'In question 28 the image is twice as far from the centre, so the point is half way between the centre and its image. In question 29, write the point after each of the three moves. In question 30, follow (0, 0) through both turns: a half turn’s centre is half way from start to finish.',
  },
];
