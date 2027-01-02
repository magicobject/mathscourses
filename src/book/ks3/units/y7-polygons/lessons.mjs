// Teacher lesson plans for this unit: the hand-written parts only. The rest is generated from page.html.
// Fields and rules: docs/ks3-lesson-plans-plan.md. Every number here goes through the maths accuracy gate.
export const LESSONS = [
  {
    title: 'Cut it into triangles',
    skills: [1, 2],
    can: [1, 2],
    hook: {
      ask: 'You want to cover a floor with tiles that are all the same regular shape, with no gaps. Which shape works?',
      options: ['Pentagons (5 sides)', 'Hexagons (6 sides)', 'Octagons (8 sides)'],
      payoff: 'Hexagons. Where corners meet, the angles must add up to 360°. A hexagon has angles of 120°, and three of them make 360°. A pentagon has 108°: three leave a gap and four overlap. An octagon has 135°: two leave a gap and three overlap.',
      see: { title: 'Which shapes can tile a floor?', path: 'big-ideas/tiling-shapes.html' },
    },
    activity: {
      title: 'the dot in the middle',
      kit: 'a ruler each',
      steps: [
        'Draw any shape with 6 straight sides and no dents. Mark a dot inside and join it to every corner.',
        'How many triangles are there now? What do all their angles add up to?',
        'The angles of a hexagon add up to 720°. Where has the extra come from?',
      ],
      listen: 'there are 6 triangles, so 1080°. The extra 360° is the full turn round the dot, which is not part of any corner. Take it off and 720° is left. It works for any number of sides: one triangle a side, then take off 360°.',
    },
    routes: {
      build: [
        { q: 'A polygon has 14 sides, so it splits into 14 − 2 = 12 triangles. What is its angle sum?', a: '2160°' },
        { q: 'The angles of a regular polygon with 18 sides add up to 2880°. Divide by 18.', a: '160° each' },
        { q: 'A hexagon’s angles add up to 720°. Five of them add up to 590°. Find the sixth.', a: '130°' },
      ],
      use: [
        { q: 'Find the angle sum of a polygon with 20 sides.', a: '3240°' },
        { q: 'Find each interior angle of a regular polygon with 36 sides.', a: '170°' },
        { q: 'Six angles of a heptagon (7 sides) are 125° each. Find the seventh.', a: '150°' },
      ],
      stretch: [
        { q: 'The angles of a polygon add up to 3600°. How many sides does it have?', a: '22: that is 20 triangles' },
        { q: 'A pentagon has three right angles. Its other two angles are equal. How big are they?', a: '135° each' },
        { q: 'Five angles of a hexagon are right angles. Find the sixth. What could the shape look like?', a: '270°: an L-shape' },
      ],
    },
    notes: 'The slip to expect is multiplying the number of sides by 180. Ask for the number of triangles first, every time. Polygons with a dent are polygons too, as the last Stretch it question shows. "I want to know more" on the unit page names a shape that fits with no gaps, so keep that closed until the end.',
  },
  {
    title: 'Walk round the edge',
    skills: [3, 4],
    can: [3, 4],
    hook: {
      ask: 'Walk once round the edge of a triangle, until you face the way you started. Then walk round a regular shape with 50 sides. On which walk do you turn more?',
      options: ['Round the triangle', 'Round the 50 sides', 'The same on both'],
      payoff: 'The same on both. Each walk turns you through one full turn, which is 360°. The triangle has 3 big turns. The other shape has 50 turns of 7.2°. The turns are exterior angles. They add up to 360° for any polygon with no dents.',
    },
    activity: {
      title: 'program the robot',
      steps: [
        'One of you is the robot. It knows two orders: "forward 2 steps" and "turn", with a number of degrees.',
        'Write the orders that walk it round a square. Then do an equilateral triangle. Try them out.',
        'On paper, write the orders for a regular pentagon and for a regular polygon with 12 sides.',
      ],
      listen: 'the turn for the triangle is 120°, not 60°, because the robot turns through the exterior angle. The pentagon needs 72° and the 12 sides need 30°. All the turns together make 360°.',
    },
    routes: {
      build: [
        { q: 'A regular polygon has 45 sides. Each exterior angle is 360 ÷ 45. How big is it?', a: '8°' },
        { q: 'Each exterior angle is 5°. Work out 360 ÷ 5. How many sides?', a: '72 sides' },
        { q: 'Each interior angle is 156°, so each exterior angle is 24°. How many sides?', a: '15 sides' },
      ],
      use: [
        { q: 'Find each interior angle of a regular polygon with 60 sides.', a: '174°' },
        { q: 'Each interior angle of a regular polygon is 178°. How many sides?', a: '180 sides' },
        { q: 'Four exterior angles of a pentagon are 60°, 75°, 80° and 90°. Find the fifth.', a: '55°' },
      ],
      stretch: [
        { q: 'In a regular polygon, each interior angle is 140° more than each exterior angle. How many sides?', a: '18: 160° and 20°' },
        { q: 'Can a regular polygon have exterior angles of 50°? Why?', a: 'No: 360 ÷ 50 = 7.2 sides' },
        { q: 'The interior angles of a regular polygon add up to 3960°. Find each exterior angle.', a: '15°: it has 24 sides' },
      ],
    },
    notes: 'The slip to expect is dividing 360 by an interior angle. For angles over 90° that gives less than 4, which cannot be right. Write "interior + exterior = 180°" on the board and leave it there.',
  },
  {
    title: 'Mixed practice: do the pieces fit?',
    skills: 'mixed',
    can: [1, 2, 3, 4],
    hook: {
      ask: 'A classic football is sewn from regular pentagons and hexagons. One pentagon and two hexagons meet at every corner. Lay three such pieces flat on a table. Do they fit together round a point?',
      options: ['Yes, exactly', 'No, there is a gap', 'No, they overlap'],
      payoff: 'No, there is a gap. 108° + 120° + 120° = 348°, which is 12° short of a full turn. Sewing that gap shut pulls the pieces out of the flat. It happens at every corner, and that is how flat pieces make a ball.',
      see: { title: 'The football’s twelve pentagons', path: 'big-ideas/football-pentagons.html' },
    },
    deeper: {
      q: 'Question 29 uses two copies of one regular polygon and one more. Find every way to fit three regular polygons round a point when at least two are the same.',
      a: 'There are four ways. Two octagons and a square, two pentagons and a decagon (108 + 108 + 144), two 12-sided shapes and a triangle (150 + 150 + 60), and three hexagons. Try each interior angle twice, and see whether what is left is the angle of a regular polygon. Stop at 12 sides: after that, less than 60° is left.',
    },
    notes: 'In question 21, call the exterior angle one part. The interior angle is four parts, so five parts make 180°. For questions 28 and 29, write the angles round the point first and take them from 360°. In question 30, the 24 factors of 360 include 1 and 2, and no polygon has 1 or 2 sides.',
  },
];
