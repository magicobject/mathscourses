// Teacher lesson plans for this unit: the hand-written parts only. The rest is generated from page.html.
// Fields and rules: docs/ks3-lesson-plans-plan.md. Every number here goes through the maths accuracy gate.
export const LESSONS = [
  {
    title: 'What makes a match?',
    skills: [1, 2],
    can: [1, 2],
    hook: {
      ask: 'A triangle has six measurements: three sides and three angles. Two triangles share five of them. Must the two triangles be exactly the same?',
      options: ['Yes', 'No'],
      payoff: 'No. Take a triangle with sides of 16, 24 and 36 cm, and one with sides of 24, 36 and 54 cm. Each side of the second is 1.5 times a side of the first. So they are similar, and all three angles match. They share the lengths 24 and 36 too. That makes five, but one triangle is bigger.',
    },
    activity: {
      title: 'same angles, any size',
      kit: 'a ruler, a protractor and a calculator for each pair',
      steps: [
        'Each draw a triangle with angles of 50° and 60°. One of you draws a large one, the other a small one.',
        'Measure all three sides of both. Put each set in order of size.',
        'Divide each side of the large triangle by its partner in the small one. What do you notice?',
      ],
      listen: 'the three answers are nearly the same, and that number is the scale factor. Small differences come from measuring. If one answer is far out, the wrong sides have been paired.',
    },
    routes: {
      build: [
        { q: 'Two angles are 35° and 80°. Work out 180 − 35 − 80 for the third.', a: '65°' },
        { q: 'Sides are 5, 6, 8 and 15, 18, 24. Work out 15 ÷ 5, 18 ÷ 6 and 24 ÷ 8. Similar?', a: 'All three make 3, so yes' },
        { q: 'AB is 9 cm and its matching side is 45 cm. Work out 45 ÷ 9 for the scale factor.', a: '5' },
      ],
      use: [
        { q: 'One triangle has angles of 42° and 63°. Another has 63° and 75°. Are they similar?', a: 'Yes: both have 42°, 63° and 75°' },
        { q: 'The scale factor is 6. A side is 4.5 cm. How long is its matching side?', a: '27 cm' },
        { q: 'Triangles have sides 4, 7, 9 and 12, 21, 28. Are they similar?', a: 'No: 28 ÷ 9 is not 3' },
      ],
      stretch: [
        { q: 'Two isosceles triangles both have a 40° angle. Must they be similar?', a: 'No: 40, 70, 70 or 40, 40, 100' },
        { q: 'A triangle has sides 4, 6, 7. A similar one has a side of 42. List the possible scale factors.', a: '10.5, 7 or 6' },
        { q: 'A to B has scale factor 3. B to C has scale factor 5. What is it from A to C?', a: '15' },
      ],
    },
    notes: 'The slip to expect is adding in place of multiplying: "10 more on each side, so it is the same shape". Try it on a thin triangle with sides 1, 5, 5. It turns into 11, 15, 15, which is not thin at all.',
  },
  {
    title: 'Measure it without going there',
    skills: [3, 4],
    can: [3, 4, 5],
    hook: {
      ask: 'At night you walk away from a street lamp at a steady speed. Your shadow stretches out in front of you. How fast does the far end of the shadow move?',
      options: ['Slower than you', 'The same speed as you', 'Faster than you'],
      payoff: 'Faster than you, at a steady speed. Say the lamp is 3 times as tall as you. The lamp and you make similar triangles, so the shadow is always 1/3 of the distance from the lamp to its far end. You are 2/3 of the way there, so the far end moves 1.5 times as fast as you.',
    },
    activity: {
      title: 'the jumping thumb',
      kit: 'a ruler and a tape measure',
      steps: [
        'Face a far wall with one arm out straight, thumb up. Close one eye, then open it and close the other. Your thumb seems to jump along the wall.',
        'Estimate how long the jump is, in metres.',
        'Your partner measures from your eyes to your thumb, and the gap between your eyes. Use the two similar triangles to find how far away the wall is. Check with the tape.',
      ],
      listen: 'the gap between the eyes matches the jump, and eye to thumb matches thumb to wall. For most people the wall is about 10 jumps away.',
    },
    routes: {
      build: [
        { q: '4 cm matches 14 cm, so the scale factor is 3.5. What matches 6 cm?', a: '21 cm' },
        { q: 'A smaller copy has scale factor 8 ÷ 20 = 0.4. A side is 35 cm. Find its match.', a: '14 cm' },
        { q: 'A 2 m rod has a 5 m shadow. A wall has a 20 m shadow, 4 times as long. How tall is it?', a: '8 m' },
      ],
      use: [
        { q: 'In similar triangles, 9 cm matches 6 cm. What does 15 cm match?', a: '10 cm' },
        { q: 'A 1.5 m child has a 2 m shadow. At the same time a tree has a 14 m shadow. How tall is it?', a: '10.5 m' },
        { q: 'Matching sides give 5 : 8 = x : 12. Find x.', a: '7.5' },
      ],
      stretch: [
        { q: 'D is on AB, E is on AC and DE is parallel to BC. AD = 4, DB = 6, DE = 5. Find BC.', a: '12.5: the scale factor is 10 ÷ 4' },
        { q: 'Sides are 6, 9 and 12. A similar triangle has perimeter 18. Its sides?', a: '4, 6 and 8' },
        { q: 'Shadows grow from half an object’s height to 3 times it. A post’s grows 10 m. How tall is it?', a: '4 m' },
      ],
    },
    notes: 'The slip to expect is using the scale factor the wrong way round. Ask "bigger or smaller?" before working anything out. When one triangle sits inside another, draw the two apart.',
  },
  {
    title: 'Mixed practice: mirror, mirror',
    skills: 'mixed',
    can: [1, 2, 3, 4, 5],
    hook: {
      ask: 'You want a flat mirror on a wall in which you can see all of yourself, from head to toe. How tall must it be?',
      options: ['As tall as you', 'Half as tall as you', 'It depends how far away you stand'],
      payoff: 'Half as tall as you, if it is hung at the right height. Your reflection is as far behind the glass as you are in front. Lines from your eye to its head and its feet make a big triangle. The mirror cuts that triangle half way along, so it makes a similar one with scale factor 1/2. Step back and it is still half way, so the distance does not matter.',
    },
    deeper: {
      q: 'In question 30, poles of 15 m and 10 m cross their wires 6 m up. Try poles of 12 m and 6 m, then 12 m and 4 m. Can you find a rule? Why does the gap between the poles not matter?',
      a: '4 m and 3 m. Multiply the heights and divide by their total: 15 × 10 ÷ 25 = 6. If the wires cross h metres up, similar triangles say the crossing is h/15 of the gap from one pole and h/10 of the gap from the other. Those two fractions make one whole gap, however wide it is.',
    },
    notes: 'In question 28 the shortest sides match, so the scale factor is 15 ÷ 10. In question 29 the big triangle is 9 m long, not 6 m: add the shadow. For question 31, split the garden into smaller similar triangles round each square. The two beds are close: about 3.43 m and 3.24 m wide.',
  },
];
