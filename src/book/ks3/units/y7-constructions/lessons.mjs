// Teacher lesson plans for this unit: the hand-written parts only. The rest is generated from page.html.
// Fields and rules: docs/ks3-lesson-plans-plan.md. Every number here goes through the maths accuracy gate.
export const LESSONS = [
  {
    title: 'Fair and square in the middle',
    skills: [1, 2],
    can: [1, 2],
    hook: {
      ask: 'Two friends stand at different places on a big flat field. They want to meet somewhere that is exactly as far for one as for the other. How many places would do?',
      options: ['One', 'Two', 'More than you can count'],
      payoff: 'More than you can count. Half way between them is only the nearest. Every point on the perpendicular bisector of the line between them is as far from one friend as from the other, and that line goes on across the whole field.',
    },
    activity: {
      title: 'three creases',
      kit: 'scrap paper and scissors',
      steps: [
        'Cut out a big triangle, any shape you like.',
        'Fold one corner so that its two sides lie exactly on each other. Open it. What has the crease done to the angle?',
        'Do the same at the other two corners. What do you notice about your three creases?',
      ],
      listen: 'each crease bisects its angle, because the two parts match when folded. The three creases cross at one point in every triangle. That point is the same distance from all three sides.',
    },
    routes: {
      build: [
        { q: 'AB is 17 cm. Its perpendicular bisector crosses it at M. Work out 17 ÷ 2 to find AM.', a: '8.5 cm' },
        { q: 'An angle of 96° is bisected. Work out 96 ÷ 2.', a: '48°' },
        { q: 'To bisect a line of 20 cm, set the compasses to more than 20 ÷ 2. More than what?', a: '10 cm' },
      ],
      use: [
        { q: 'An angle of 137° is bisected. How big is each new angle?', a: '68.5°' },
        { q: 'The perpendicular bisector of AB crosses it at M. AM is 4.7 cm. Find AB.', a: '9.4 cm' },
        { q: 'P is on the perpendicular bisector of AB. PA is 11 cm. How long is PB?', a: '11 cm' },
      ],
      stretch: [
        { q: 'Bisect an angle, then bisect one half. That makes 19°. Find the first angle.', a: '76°' },
        { q: 'P is on the perpendicular bisector of AB. AB = 10 cm, PA = 7 cm. Perimeter of PAB?', a: '24 cm' },
        { q: 'Angles of 50° and 130° make a straight line. Bisect both. What is between the bisectors?', a: '90°: half of 180°' },
      ],
    },
    notes: 'The slip to expect is changing the compasses between the two arcs. Say "same setting, both ends" each time. Arcs that do not cross mean the setting is too small, so open the compasses and start again. The opening question is also in "I want to know more" on the unit page, so keep that closed until the end.',
  },
  {
    title: 'The straight way there',
    skills: [3, 4],
    can: [3, 4],
    hook: {
      ask: 'You are marking out a football pitch. You have a long rope and some pegs, but no protractor. Can you mark a true right angle?',
      options: ['Yes', 'No', 'Only by guessing'],
      payoff: 'Yes. Peg a straight line and choose a point X on it. Put a peg the same distance each side of X. Swing an arc from each peg with the same length of rope, longer than the distance to X. Join X to where the arcs cross. The rope is a giant pair of compasses.',
    },
    activity: {
      title: 'by eye',
      kit: 'a ruler and a spare sheet of paper for each pair',
      steps: [
        'Draw a long sloping line and a point P away from it.',
        'With no measuring, each mark where you think the shortest route from P meets the line.',
        'Slide the corner of the spare sheet along the line until its other edge meets P. The closer mark scores a point. If it is a tie, you both score.',
      ],
      listen: 'the corner of the sheet is a right angle, so it finds the perpendicular. On a sloping line many of us look straight down the page instead.',
    },
    routes: {
      build: [
        { q: 'Routes from P to a road are 9, 7.5 and 8 cm. The 7.5 is at right angles. Shortest distance?', a: '7.5 cm' },
        { q: 'A and B are on a line, each 3.5 cm from X. Work out 3.5 + 3.5 to find AB.', a: '7 cm' },
        { q: 'The shortest way from P to a wall is 2.6 m. Another is 0.9 m longer. Work out 2.6 + 0.9.', a: '3.5 m' },
      ],
      use: [
        { q: 'A path from a gate to a road is 65 m. The shortest way is 48 m. How much shorter?', a: '17 m' },
        { q: 'AB is 19 cm and X is half way along it. How far is A from X?', a: '9.5 cm' },
        { q: 'A and B are each 4 cm from X. Will a compasses setting of 4 cm give the perpendicular at X?', a: 'No: it must be more than 4 cm' },
      ],
      stretch: [
        { q: 'P is 6 cm from a line. How many points on the line are 5 cm from P? 6 cm? 8 cm?', a: 'None, one and two' },
        { q: 'Draw perpendiculars at two points on one line. What is true of them?', a: 'They are parallel' },
        { q: 'How can you make 67.5° by bisecting right angles?', a: 'For example, 45° + 22.5°: bisect, then bisect one half' },
      ],
    },
    notes: 'The word "distance" from a point to a line always means the shortest one, at right angles. The slip to expect is drawing straight down the page when the line slopes, so turn the page until the line is level.',
  },
  {
    title: 'Mixed practice: the broken plate',
    skills: 'mixed',
    can: [1, 2, 3, 4],
    hook: {
      ask: 'Someone digs up a small piece of an old round plate. Part of its curved edge is still there. Can you draw the whole plate at its full size?',
      options: ['No, too much is missing', 'Only from half a plate', 'Yes, from that piece'],
      payoff: 'Yes, from that piece. Draw round the edge and mark three points on the curve. Each is the same distance from the centre. So the centre is on the perpendicular bisector of the first and second points, and of the second and third. It is where those two lines cross. Then draw the circle.',
    },
    deeper: {
      q: 'You can construct 60° and 90°. You may also halve angles, and add or subtract them. Make 15°, 105° and 7.5°. Can you make 10° this way?',
      a: '15° is 60° halved twice. 105° is 90° + 15°. 7.5° is half of 15°. You cannot make 10°. Both starting angles are made of 15s, so you only ever get 15s, halves of 15, quarters of 15 and so on. 10 is two thirds of 15, and halving never makes thirds.',
    },
    notes: 'Most of these questions need a sketch more than a sum. In question 29, label the two angles of 42° before drawing the second line. In question 30, work out every plan, not only the one that looks right. The opening question is close to the puzzle in "I want to know more" on the unit page, so keep that closed until the end.',
  },
];
