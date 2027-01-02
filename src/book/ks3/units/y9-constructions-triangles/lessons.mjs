// Teacher lesson plans for this unit: the hand-written parts only. The rest is generated from page.html.
// Fields and rules: docs/ks3-lesson-plans-plan.md. Every number here goes through the maths accuracy gate.
export const LESSONS = [
  {
    title: 'Will it close?',
    skills: [1, 2],
    can: [1, 2],
    hook: {
      ask: 'Lay all 12 matchsticks from a box end to end to make one triangle. You may not break any. How many different triangles can you make?',
      options: ['3', '5', '12'],
      payoff: '3. There are 12 ways to split 12 into three whole numbers, such as 1, 1, 10. But the two shorter sides must add up to more than the longest, or they cannot reach. Only 2, 5, 5 and 3, 4, 5 and 4, 4, 4 work.',
    },
    activity: {
      title: 'over the phone',
      kit: 'a ruler, compasses and a protractor for each pair',
      steps: [
        'Draw a triangle and keep it hidden. Measure it.',
        'Tell your partner just three measurements: two sides and the angle between them, or a side and the angle at each end.',
        'They draw it from your words. Hold the two sheets up to the light, one on the other. Do they match?',
      ],
      listen: 'say where each measurement goes: "the angle between those two sides". If the triangles do not match, was it the words or the drawing? One may need turning over.',
    },
    routes: {
      build: [
        { q: 'Sides of 5, 8 and 11 cm. Work out 5 + 8. Is it more than 11? Can it be drawn?', a: '13 is more than 11, so yes' },
        { q: 'A 9 cm side has angles of 45° and 72° at its ends. Work out 180 − 45 − 72.', a: '63°' },
        { q: 'Sides of 4, 6 and 10 cm. 4 + 6 = 10 exactly. Do you get a triangle?', a: 'No: it lies flat' },
      ],
      use: [
        { q: 'Can you draw a triangle with sides of 4, 9 and 14 cm?', a: 'No: 4 + 9 is only 13' },
        { q: 'A 7 cm side has angles of 38° and 94° at its ends. Find the third angle.', a: '48°' },
        { q: 'Two sides are 3 cm and 8 cm. What is the longest whole number for the third?', a: '10 cm' },
      ],
      stretch: [
        { q: 'An isosceles triangle has sides of 4 cm and 9 cm. Find its perimeter.', a: '22 cm: 4, 4, 9 will not close' },
        { q: 'A triangle has whole-number sides and a perimeter of 15 cm. How long can its longest side be?', a: '7 cm at most' },
        { q: 'A side has an angle of 95° at one end. What can the angle at the other end be?', a: 'Anything less than 85°' },
      ],
    },
    notes: 'The slip to expect is adding any two sides. Add the two shorter ones and compare with the longest. If they only just reach, the triangle is flat and does not count. Leave the arcs on every drawing: they show how it was made.',
  },
  {
    title: 'Close enough?',
    skills: [3, 4],
    can: [1, 3, 4, 5],
    hook: {
      ask: 'A camp is 10 km away across a flat plain. You walk in a perfectly straight line, but you set off just 1° in the wrong direction. By how much do you miss the camp?',
      options: ['About 2 metres', 'About 20 metres', 'About 175 metres'],
      payoff: 'About 175 metres. Two sides of 10 km with 1° between them fix one triangle, by SAS. Its short side is very nearly 1/360 of the way round a circle of radius 10 km, which is about 0.175 km. With 10 cm sides the same slip is under 2 mm. So 1° is a fair tolerance on paper, but not on a long walk.',
    },
    activity: {
      title: 'same shape or same size?',
      kit: 'a ruler, compasses and a protractor for each pair',
      steps: [
        'One of you draws a triangle with angles of 40°, 60° and 80°. The other draws one with sides of 6, 7 and 9 cm.',
        'Agree a tolerance for sides and for angles.',
        'Compare each triangle with those of another pair. Which ones match within your tolerance?',
      ],
      listen: 'the triangles drawn from sides all match, within a millimetre or two. The ones drawn from angles have the same shape but can be any size.',
    },
    routes: {
      build: [
        { q: 'Two triangles both have sides of 6, 8 and 9 cm. Are they congruent? Is it SSS or ASA?', a: 'Yes, by SSS' },
        { q: 'A side should be 7.3 cm, tolerance 0.2 cm. Work out 7.3 − 0.2 and 7.3 + 0.2.', a: '7.1 cm to 7.5 cm' },
        { q: 'Two triangles both have angles of 35°, 65° and 80°. Must they be the same size?', a: 'No' },
      ],
      use: [
        { q: 'Two triangles have sides of 5 cm and 9 cm with 70° between. Are they congruent?', a: 'Yes, by SAS' },
        { q: 'An angle should be 48°, with a tolerance of 3°. Is 44° accepted?', a: 'No: 45° to 51° is' },
        { q: 'A side should be 12.5 cm, with a tolerance of 2 mm. What is the longest it can be?', a: '12.7 cm' },
      ],
      stretch: [
        { q: 'A 7 cm side has 50° and 60° at its ends. Another has 60° and 70°. Congruent?', a: 'No: 7 cm faces 70°, then 50°' },
        { q: 'Lengths from 8.35 cm to 8.65 cm are accepted. Find the target and the tolerance.', a: '8.5 cm and 0.15 cm' },
        { q: 'Sides of 3, 4 and 5 cm may each be 2 mm out. Between what is the perimeter?', a: '11.4 cm and 12.6 cm' },
      ],
    },
    notes: 'The slip to expect is thinking equal angles are enough. For ASA the side must be between the two angles in both triangles. Tolerance goes both ways: too long and too short.',
  },
  {
    title: 'Mixed practice: two flags',
    skills: 'mixed',
    can: [1, 2, 3, 4, 5],
    hook: {
      ask: 'One triangular flag has sides of 13, 13 and 10 cm. Another has sides of 13, 13 and 24 cm. Which one uses more cloth?',
      options: ['The one with the 10 cm side', 'The one with the 24 cm side', 'They use the same'],
      payoff: 'They use the same. Stand each flag on its odd side and it splits into two right-angled triangles. For the first they have sides of 5, 12 and 13. For the second they have sides of 12, 5 and 13. They are the same pieces, put together in two ways. Each flag is 60 cm².',
    },
    deeper: {
      q: 'Every side is a whole number of centimetres, and the longest is 1 cm: there is 1 triangle. If the longest is 2 cm there are 2: 1, 2, 2 and 2, 2, 2. Carry on up to 6 cm. Then predict the number for 7 cm, and check.',
      a: '1, 2, 4, 6, 9, 12. The steps are 1, 2, 2, 3, 3, so the next should be 4, which makes 16 for 7 cm. It does. List them in order: fix the longest side, then the middle one, then count the shortest sides that will reach.',
    },
    notes: 'In question 28, the height cuts the 6 cm side in half, so Pythagoras gives it exactly. In question 29 there are two limits: the sides must meet, and the total must be 24 cm or less. In question 32, start with 1 and 2. What is the shortest next stick that makes no triangle?',
  },
];
