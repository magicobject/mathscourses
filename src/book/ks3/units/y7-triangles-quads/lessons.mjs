// Teacher lesson plans for this unit: the hand-written parts only. The rest is generated from page.html.
// Fields and rules: docs/ks3-lesson-plans-plan.md. Every number here goes through the maths accuracy gate.
export const LESSONS = [
  {
    title: 'What one angle can tell you',
    skills: [1, 2],
    can: [1, 2],
    hook: {
      ask: 'An isosceles triangle has two equal sides and two equal angles. One of its angles is 52°. What are the other two?',
      options: ['64° and 64°', '52° and 76°', 'You cannot be sure'],
      payoff: 'You cannot be sure. If 52° is the odd one out, the others share 180 − 52 = 128, so they are 64° each. If 52° is one of the equal pair, the others are 52° and 180 − 104 = 76°. Both triangles are real. You need to know where the 52° is.',
    },
    activity: {
      title: 'third angle, please',
      steps: [
        'Name two angles, such as 40° and 75°. Your partner gives the third angle and the type of triangle, or says "impossible".',
        'Swap after each go. Try to choose two angles that make each type: equilateral, isosceles, right-angled and scalene.',
        'Now choose two that are impossible. What makes them impossible?',
      ],
      listen: '40° and 75° leave 65°, so scalene. 45° and 45° is both isosceles and right-angled. A pair is impossible when it adds up to 180° or more, because nothing is left for the third angle.',
    },
    routes: {
      build: [
        { q: 'A triangle has angles of 48° and 67°. They add up to 115°. Find the third.', a: '65°' },
        { q: 'The two equal angles of an isosceles triangle are 55° each. That is 110°. Find the third.', a: '70°' },
        { q: 'A right-angled triangle has an angle of 24°. 90 + 24 = 114. Find the third angle.', a: '66°' },
      ],
      use: [
        { q: 'A triangle has angles of 29° and 108°. Find the third.', a: '43°' },
        { q: 'In an isosceles triangle the two equal sides meet at 96°. Find the other angles.', a: '42° each' },
        { q: 'A triangle has angles of 45°, 45° and 90°. Name it in two ways.', a: 'Isosceles and right-angled' },
      ],
      stretch: [
        { q: 'In a right-angled triangle, the two smaller angles differ by 16°. Find them.', a: '37° and 53°' },
        { q: 'The second angle of a triangle is twice the first. The third is 3 times the first. Find all three.', a: '30°, 60° and 90°' },
        { q: 'The two equal angles in an isosceles triangle are whole numbers. What sizes could they be?', a: 'Any from 1° to 89°' },
      ],
    },
    notes: 'The slip to expect is assuming that the equal angles are always at the bottom of the picture. Turn the page round: the equal angles are opposite the equal sides, whichever way up it is. Have students mark the equal sides before they calculate.',
  },
  {
    title: 'Four sides, many names',
    skills: [3, 4],
    can: [3, 4],
    hook: {
      ask: 'Is a square a rectangle?',
      options: ['Yes, always', 'No, never', 'Only sometimes'],
      payoff: 'Yes, always. To be a rectangle, a four-sided shape needs four right angles. A square has them. Its four equal sides are an extra, and an extra does not take the name away. It is like asking if a poodle is a dog. It does not work the other way: only some rectangles are squares.',
    },
    activity: {
      title: 'draw it if you can',
      steps: [
        'Sketch a four-sided shape with exactly four right angles. Then one with exactly two, and one with exactly one.',
        'Now try exactly three. Can you do it? Convince your partner.',
        'How many obtuse angles can a four-sided shape have? Find the greatest number.',
      ],
      listen: 'exactly three is impossible. Three right angles make 270°, which leaves 90°, so the fourth is a right angle too. Three obtuse angles is the greatest, such as 100°, 100°, 100° and 60°. Four would add up to more than 360°.',
    },
    routes: {
      build: [
        { q: 'A quadrilateral has angles of 130°, 50° and 75°. They add up to 255°. Find the fourth.', a: '105°' },
        { q: 'A parallelogram has two angles of 52°. That leaves 256° for the other two, which are equal.', a: '128° each' },
        { q: 'A shape has four equal sides and four right angles. What is it called?', a: 'A square' },
      ],
      use: [
        { q: 'A quadrilateral has angles of 88°, 97° and 133°. Find the fourth.', a: '42°' },
        { q: 'A trapezium has two right angles and an angle of 55°. Find the fourth.', a: '125°' },
        { q: 'Which special quadrilaterals have two pairs of parallel sides?', a: 'Square, rectangle, rhombus and parallelogram' },
      ],
      stretch: [
        { q: 'Two equal equilateral triangles are joined along a side. Name the new shape and give its angles.', a: 'A rhombus: 60°, 120°, 60° and 120°' },
        { q: 'Two opposite angles of a kite are 40° and 100°. Find the other two.', a: '110° each' },
        { q: 'The angles of a quadrilateral are in the ratio 1 : 2 : 3 : 4. Find them.', a: '36°, 72°, 108° and 144°' },
      ],
    },
    notes: 'The slip to expect is naming a shape by how it looks. A square standing on its corner is still a square. Ask for facts about sides and angles first, and the name last. The opening question is also in "I want to know more" on the unit page, so keep that closed until the end.',
  },
  {
    title: 'Mixed practice: a very strange walk',
    skills: 'mixed',
    can: [1, 2, 3, 4],
    hook: {
      ask: 'Imagine you can walk anywhere, even over the sea. You go straight, turn right through 90°, go straight, turn right through 90° again, and go straight. Can that bring you back to your start?',
      options: ['No, nowhere', 'Yes, but only if you walk far enough', 'Yes, in any large field'],
      payoff: 'Yes, but only if you walk far enough, because the Earth is a ball. Start at the North Pole, go down to the equator, turn and go a quarter of the way round it, then turn back up to the Pole. That triangle has three right angles: 270°! On flat ground it is impossible, because two right angles already use up 180°. The 180° rule is for flat triangles.',
    },
    deeper: {
      q: 'Draw any five-pointed star with five straight lines, without lifting your pencil. Measure the five tip angles and add them. Try a different star. Can you explain it?',
      a: 'They always add up to 180°. Pick one tip and look at the small triangle it belongs to. By the rule in question 28, each of its other two angles equals two of the other tips added together. So that one triangle holds all five tips, and its angles add up to 180°.',
    },
    notes: 'Question 28 gives a rule worth keeping: the outside angle equals the two far inside angles added together. In question 29, draw the triangle as four equal parts: one, one and two. In question 30, let students cut and measure, then prove it: find all six angles in the two pieces.',
  },
];
