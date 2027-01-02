// Teacher lesson plans for this unit: the hand-written parts only. The rest is generated from page.html.
// Fields and rules: docs/ks3-lesson-plans-plan.md. Every number here goes through the maths accuracy gate.
export const LESSONS = [
  {
    title: 'Chain reaction',
    skills: [1, 2],
    can: [1, 2],
    hook: {
      ask: 'A tall tree stands on flat ground. You have a tape measure and something that measures angles. You want its height with no climbing and no drawing. Where should you stand?',
      options: ['Right at its foot', 'Where you look up at 30°', 'Where you look up at 45°'],
      payoff: 'Where you look up at the tip at 45°. The tree makes a right angle with the ground, so the third angle is 45° too. That makes an isosceles triangle, so the height above your eyes equals your distance from the tree. Add the height of your eyes. At 30° you would need a drawing.',
    },
    activity: {
      title: 'pass the angle',
      steps: [
        'In threes. The first says the top angle of an isosceles triangle: an even number below 180.',
        'The second says a base angle. The third says the angle outside the triangle at that corner, with one side extended.',
        'Each say your reason out loud. After four turns, go backwards: start from the outside angle.',
      ],
      listen: 'a reason every time. A top angle of 50° gives 65°, then 115°. Backwards, 125° gives 55°, then 70°. Who spots that the outside angle is always 90° plus half the top angle?',
    },
    routes: {
      build: [
        { q: 'Isosceles, top angle 36°. 180 − 36 = 144. Find each base angle.', a: '72°' },
        { q: 'Angles of 48° and 79° leave 53° in a triangle. Find the angle outside the 53°.', a: '127°' },
        { q: 'One angle in a Z shape on parallel lines is 64°. Find the other. Why?', a: '64°: alternate angles' },
      ],
      use: [
        { q: 'A base angle of an isosceles triangle is 37°. Find the top angle.', a: '106°' },
        { q: 'In triangle ABC, AB = AC and A is 44°. BC is extended to D. Find angle ACD.', a: '112°' },
        { q: 'In ABCD, AB is parallel to DC. Angle DAB is 127°. Find angle ADC.', a: '53°' },
      ],
      stretch: [
        { q: 'AB = AC in triangle ABC. BC is extended to D. Angle ACD is 118°. Find A.', a: '56°' },
        { q: 'An angle outside an isosceles triangle is 100°. Find every possible set of angles.', a: '80°, 80°, 20° or 80°, 50°, 50°' },
        { q: 'The angles outside two corners of a triangle are 110° and 130°. Find the third.', a: '120°: inside are 70°, 50°, 60°' },
      ],
    },
    notes: 'The slip to expect is a correct number with no reason, or "it looks the same". Ask "how do you know?" after every step. Mark each angle as you find it. Stuck? Find any angle you can, then look again.',
  },
  {
    title: 'Corners and equations',
    skills: [3, 4],
    can: [3, 4],
    hook: {
      ask: 'Draw a five-pointed star with five straight lines, without lifting your pen. Make it as wonky as you like. What do the angles at its five points add up to?',
      options: ['180°', '360°', 'It depends on the star'],
      payoff: '180°, for every star. There is a pentagon in the middle and a triangle on each of its sides. The five triangles have 5 × 180 = 900° in all. Their base angles are exterior angles of the pentagon, and each exterior angle is used twice: 2 × 360 = 720°. So the points have 900 − 720 = 180°.',
    },
    activity: {
      title: 'whole degrees only',
      steps: [
        'In pairs, find regular polygons whose interior angles are a whole number of degrees. You have three minutes.',
        'Say a number of sides. Your partner works out the exterior angle, then the interior angle.',
        'Which is the smallest number of sides that does not work? How would you find them all?',
      ],
      listen: '7 is the first that fails, because 7 does not divide into 360. The exterior angle is 360 ÷ n, so you need the factors of 360. There are 22 such polygons, from 3 sides up to 360.',
    },
    routes: {
      build: [
        { q: 'A regular polygon has 24 sides. 360 ÷ 24 = 15. Find each interior angle.', a: '165°' },
        { q: 'An octagon splits into 6 triangles. Find the sum of its interior angles.', a: '1080°' },
        { q: '2x and 3x + 30 are on a straight line, in degrees. So 5x + 30 = 180. Find x.', a: 'x = 30' },
      ],
      use: [
        { q: 'Find each interior angle of a regular polygon with 18 sides.', a: '160°' },
        { q: 'A triangle has angles x, 2x and x + 40, in degrees. Find the largest.', a: '75°' },
        { q: 'Alternate angles between parallel lines are 5x − 12 and 3x + 30. Find x.', a: 'x = 21' },
      ],
      stretch: [
        { q: 'In a regular polygon, interior is 100° more than exterior. How many sides?', a: '9: the angles are 140° and 40°' },
        { q: 'A pentagon has angles x, x + 10, x + 20, x + 30 and x + 40. Find them all.', a: '88°, 98°, 108°, 118°, 128°' },
        { q: 'A square and a regular hexagon are joined along a side. What angle is left at the join?', a: '150°' },
      ],
    },
    notes: 'The slip to expect is giving 360 ÷ n as the interior angle. Ask "is that the turn, or the corner?" With equations, the slip is stopping at x. Read the question again: does it want x, or an angle? Then check that the angles fit the fact you started from.',
  },
  {
    title: 'Mixed practice: how sharp can it be?',
    skills: 'mixed',
    can: [1, 2, 3, 4],
    hook: {
      ask: 'A shape has 100 straight sides and no dents. How many of its interior angles could be acute, at most?',
      options: ['3', '50', '99'],
      payoff: '3. If an interior angle is less than 90°, its exterior angle is more than 90°. All the exterior angles add up to 360°. Four of them, each more than 90°, would already be more than 360°. So 3 is the most, for any number of sides. You can reach 3: take an equilateral triangle and bend its sides outwards a little, in many tiny steps.',
    },
    deeper: {
      q: 'Mia adds up the interior angles of a polygon with no dents, but misses one. She gets 1600°. How many sides does it have, and which angle did she miss? Then try 1000°. Why could she never get 1440°?',
      a: '11 sides, and she missed 20°. The full sum is a multiple of 180, and the missing angle is less than 180°, so the sum must be 1620°. For 1000° the sum is 1080°: 8 sides, with 80° missing. 1440 is a multiple of 180 already, so the missing angle would have to be 0° or 180°.',
    },
    notes: 'In question 28, find the whole angle at B first, then take off the part inside triangle ABE. In question 29, two angles of 135° meet at the corner. For question 30, try 5, 6, 7 and 8 sides in a table: interior angle, exterior angle, then divide.',
  },
];
