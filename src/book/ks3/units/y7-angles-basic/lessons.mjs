// Teacher lesson plans for this unit: the hand-written parts only. The rest is generated from page.html.
// Fields and rules: docs/ks3-lesson-plans-plan.md. Every number here goes through the maths accuracy gate.
export const LESSONS = [
  {
    title: 'Under the magnifying glass',
    skills: [1, 2],
    can: [1, 2],
    hook: {
      ask: 'You look at a 10° angle through a magnifying glass that makes everything 4 times as big. What size is the angle you see?',
      options: ['10°', '40°', 'It depends how close you hold it'],
      payoff: '10°. The arms look longer and thicker, but the turn from one arm to the other is the same. Test it: measure an angle, draw its arms twice as long, and measure again. If angles did grow, a square corner would look like a full turn of 360°.',
    },
    activity: {
      title: 'draw it by eye',
      kit: 'a protractor and a ruler for each pair',
      steps: [
        'Name an angle for your partner, such as 35°, 140° or 310°. They draw it with a ruler only.',
        'Measure it. The score is the number of degrees they are out. Swap.',
        'After two angles each, the lowest total wins. If it is a tie, both draw 95°.',
      ],
      listen: 'good eyes use a right angle as a yardstick: 35° is less than half of it, and 140° is one right angle and a bit more than half another. For 310°, draw 50° and mark the outside.',
    },
    routes: {
      build: [
        { q: 'One scale on a protractor says 25. What does the other scale say at that mark? 180 − 25 = ?', a: '155' },
        { q: 'To draw a reflex angle of 320°, take it from 360. What angle do you draw?', a: '40°' },
        { q: 'An angle is a little more than a right angle. Is it 82° or 98°?', a: '98°' },
      ],
      use: [
        { q: 'Name each type of angle: 89°, 91° and 181°.', a: 'Acute, obtuse, reflex' },
        { q: 'You want to draw 275°. What angle do you measure?', a: '85°' },
        { q: 'Ben reads 145° for an angle that is acute. What size is it really?', a: '35°' },
      ],
      stretch: [
        { q: 'At one mark, the two protractor scales differ by 40. What do they say?', a: '70 and 110' },
        { q: 'It is exactly 8 o\'clock. Find both angles between the hands.', a: '120° and 240°' },
        { q: 'An angle is acute. 3 times it is obtuse. 5 times it is reflex. What whole numbers could it be?', a: 'Any from 37 to 59' },
      ],
    },
    notes: 'The slip to expect is reading the wrong scale. Before the protractor touches the paper, have students say "acute" or "obtuse" out loud, then check that the reading agrees. Start from the scale that says 0 on the base line. In a reflex angle, mark the arc first.',
  },
  {
    title: 'Where lines cross',
    skills: [3, 4],
    can: [3, 4, 5],
    hook: {
      ask: 'Three straight lines cross at one point and make six angles. What is the fewest you have to measure to know all six?',
      options: ['2', '3', '5'],
      payoff: '2, as long as they are not opposite each other. Three angles side by side fill a straight line, so two of them give you the third: take them from 180°. The other three are opposite those, so they are equal to them. The answer 5 uses only the full turn. The answer 3 uses only opposite angles.',
    },
    activity: {
      title: 'say one, get three',
      kit: 'two pencils for each pair',
      steps: [
        'Cross the pencils on a sheet of paper. Label the ends of one A and B, the ends of the other C and D, and the crossing point E.',
        'One of you says "Angle AEC is 41°". The other names the other three angles, gives their sizes and says why.',
        'Change the size and swap. Is there a size that makes all four angles equal?',
      ],
      listen: 'angle BED is 41° (vertically opposite). Angles AED and BEC are 139° (on a straight line). All four are equal only at 90°, when the pencils are perpendicular. The middle letter is always E.',
    },
    routes: {
      build: [
        { q: 'Two angles are on a straight line. One is 143°. Work out 180 − 143.', a: '37°' },
        { q: 'Three angles meet at a point. Two are 150° and 90°, which make 240°. Find the third.', a: '120°' },
        { q: 'Two lines cross. One angle is 65°, so the opposite one is too. How big is an angle next to it?', a: '115°' },
      ],
      use: [
        { q: 'Angles of 34°, 71° and one more fill a straight line. Find it.', a: '75°' },
        { q: 'Four angles meet at a point. Three are 85°, 115° and 90°. Find the fourth.', a: '70°' },
        { q: 'Lines PQ and RS cross at T. Angle PTR is 49°. Find angles QTS and PTS.', a: '49° and 131°' },
      ],
      stretch: [
        { q: 'Two angles are on a straight line. One is 4 times the other. Find both.', a: '36° and 144°' },
        { q: 'Two lines cross. Three of the four angles add up to 250°. Find all four.', a: '110°, 70°, 110° and 70°' },
        { q: 'Three angles meet at a point. Their sizes are three whole numbers in a row. Find them.', a: '119°, 120° and 121°' },
      ],
    },
    notes: 'The slip to expect is using 360 for a line. Ask "half turn or full turn?" before any subtraction. Insist on a reason in words each time. For angle ABC, trace A to B to C with a finger: the corner is where the finger turns.',
  },
  {
    title: 'Mixed practice: quarter past three',
    skills: 'mixed',
    can: [1, 2, 3, 4, 5],
    hook: {
      ask: 'It is exactly quarter past three. What is the angle between the two hands of the clock?',
      options: ['0°: one is on top of the other', '7.5°', '15°'],
      payoff: '7.5°. The minute hand points exactly at the 3. The hour hand was there at 3 o\'clock, but it has moved on. It turns 360° in 12 hours, so 30° in an hour. In a quarter of an hour it turns 30 ÷ 4 = 7.5°.',
    },
    deeper: {
      q: 'Mark a point on the edge of a sheet of paper. Fold up the edge on its left, then the edge on its right, so the two parts of the edge meet. Unfold it. What is the angle between the creases? Is it always?',
      a: '90°, always. The edge is a straight line, so the angles at your point add up to 180°. Each crease cuts its own angle in half. The two halves between the creases make half of 180°, which is 90°. Move the first fold and test it again.',
    },
    notes: 'In question 22, take the difference of 70° off first, then share what is left. In question 29, look for three angles side by side on one line. Question 31 is hard: let students turn the hands of a real or drawn clock, and ask them to test "twice an hour" before they trust it.',
  },
];
