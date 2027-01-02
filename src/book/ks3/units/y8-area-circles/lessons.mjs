// Teacher lesson plans for this unit: the hand-written parts only. The rest is generated from page.html.
// Fields and rules: docs/ks3-lesson-plans-plan.md. Every number here goes through the maths accuracy gate.
export const LESSONS = [
  {
    title: 'All the way round',
    skills: [1, 2],
    can: [1, 2, 3],
    hook: {
      ask: 'Three tennis balls just fit in a tube, one above the other. Which is longer: the height of the tube, or the distance round its rim?',
      options: ['The height', 'The distance round the rim', 'They are the same'],
      payoff: 'The distance round the rim. The tube is 3 balls high, so its height is 3 diameters. The rim is a circle as wide as one ball, so the distance round it is π diameters, and π is a little more than 3. For a ball 6.7 cm wide, that is 20.1 cm high and 21.0 cm round.',
    },
    activity: {
      title: 'who can get closest to π?',
      kit: 'string, a ruler and a calculator for each pair, and round things such as cups and tins',
      steps: [
        'Choose something round. Measure the distance round it with string, and the distance across its widest part.',
        'Divide the distance round by the distance across. Write your answer on the board.',
        'Measure across something new. Predict the distance round it, then check with the string.',
      ],
      listen: 'answers close to 3.1, whatever the size. If one is far out, ask whether they measured across the widest part. A slip of 1 mm matters less on bigger things.',
    },
    routes: {
      build: [
        { q: 'Diameter 20 cm. Find the circumference, π × 20, to 1 decimal place.', a: '62.8 cm' },
        { q: 'Radius 8 cm, so the diameter is 16 cm. Find the circumference to 1 decimal place.', a: '50.3 cm' },
        { q: 'Radius 2 cm. Square it first: 2² = 4. Find the area, π × 4, to 1 decimal place.', a: '12.6 cm²' },
      ],
      use: [
        { q: 'Diameter 25 cm. Find the circumference to 1 decimal place.', a: '78.5 cm' },
        { q: 'Radius 10 cm. Write the area in terms of π.', a: '100π cm²' },
        { q: 'Diameter 24 cm. Find the area to 1 decimal place.', a: '452.4 cm²' },
      ],
      stretch: [
        { q: 'A wheel has a radius of 30 cm. How many full turns does it make in 1 km?', a: '530: each turn is about 188.5 cm' },
        { q: 'Which is bigger: a circle 30 cm across, or a square with 27 cm sides?', a: 'The square: 729 cm² beats 706.9 cm²' },
        { q: 'A circle has a circumference of 24π cm. Write its area in terms of π.', a: '144π cm²: the radius is 12 cm' },
      ],
    },
    notes: 'Two slips to expect: using the diameter where the radius is needed, and doubling the radius when it should be squared. Ask "is that distance right across, or only to the middle?" before anything is typed.',
  },
  {
    title: 'Halves, joins and going backwards',
    skills: [3, 4],
    can: [3, 4, 5],
    hook: {
      ask: 'Six friends, who can each stretch 1.5 metres, just reach round a huge old oak tree. About how far is it straight through the middle of the trunk?',
      options: ['1.5 m, one friend', '3 m, two friends', '4.5 m, three friends'],
      payoff: 'About 3 m. The circumference is 6 × 1.5 = 9 m, and 9 ÷ π = 2.86 m, nearly two friends. It cannot be three friends: they reach halfway round the outside, and straight across must be shorter.',
    },
    activity: {
      title: 'one number, two circles',
      kit: 'a calculator for each pair',
      steps: [
        'Choose a secret radius, a whole number from 2 to 12. Work out the circumference or the area in terms of π.',
        'Tell your partner only that number, such as "36π". Do not say which one it is.',
        'Your partner gives two answers: the radius if it is a circumference, and the radius if it is an area. Then swap.',
        'Which numbers give a whole-number radius both ways?',
      ],
      listen: 'halve it for a circumference, and take the square root for an area. So 36π means a radius of 18 or 6. Even square numbers work both ways, such as 16, 36, 64 and 100.',
    },
    routes: {
      build: [
        { q: 'A semicircle has radius 10 cm. The whole circle is 314.159… cm². Halve it.', a: '157.1 cm²' },
        { q: 'A circumference is 60 cm. Find the diameter, 60 ÷ π, to 1 decimal place.', a: '19.1 cm' },
        { q: 'A circle has area 150 cm². r² = 150 ÷ π = 47.746… Now find r.', a: '6.9 cm' },
      ],
      use: [
        { q: 'A semicircle has diameter 20 cm. Find its perimeter to 1 decimal place.', a: '51.4 cm' },
        { q: 'A coin has a circumference of 9 cm. Find its radius to 1 decimal place.', a: '1.4 cm' },
        { q: 'A 12 cm by 8 cm rectangle has a semicircle on one 8 cm side. Total area, to 1 decimal place?', a: '121.1 cm²' },
      ],
      stretch: [
        { q: 'A semicircle has area 18π cm². Write its perimeter in terms of π.', a: '(6π + 12) cm: the radius is 6 cm' },
        { q: 'A square and a circle each have a perimeter of 100 cm. Which has more area? How much more?', a: 'The circle, by about 171 cm²' },
        { q: 'A quarter of a circle has radius 6 cm. Find its perimeter to 1 decimal place.', a: '21.4 cm: a curve and two straight edges' },
      ],
    },
    notes: 'The slip to expect is leaving the straight edge out of the perimeter of a semicircle. Run a finger all the way round the shape. To undo an area, divide by π first and then take the square root.',
  },
  {
    title: 'Mixed practice: pegs and holes',
    skills: 'mixed',
    can: [1, 2, 3, 4, 5],
    hook: {
      ask: 'You push a round peg into a square hole, as big as will fit. Then you push a square peg into a round hole, as big as will fit. Which peg fills more of its hole?',
      options: ['The round peg', 'The square peg', 'They are the same'],
      payoff: 'The round peg. Give both circles a radius of 10 cm. The round peg has an area of 314 cm² and its square hole is 20 by 20, which is 400 cm². It fills about 79%. The square peg splits into four right-angled triangles, each ½ × 10 × 10 = 50 cm². That is 200 cm² in a hole of 314 cm², or about 64%.',
    },
    deeper: {
      q: 'A shed is 6 m long and 4 m wide, with grass all round it. A goat is tied to the outside of one corner by an 8 m rope. Sketch the grass it can reach. What is the area?',
      a: 'About 166.5 m², or exactly 53π. It can reach three quarters of a circle of radius 8 m, which is 48π. At the end of the 6 m wall it has 2 m of rope left for a quarter of a circle, π. At the end of the 4 m wall it has 4 m left, which gives 4π.',
    },
    notes: 'In question 29, the two ends of the track make one whole circle, so a lap is 200 + 60π. Then ask why the answer must be rounded up. In question 27, find the square and the circle first, then subtract. For question 31, try 2, 3 and 4 semicircles before you think about 1,000.',
  },
];
