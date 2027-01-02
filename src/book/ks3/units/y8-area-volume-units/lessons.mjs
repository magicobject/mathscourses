// Teacher lesson plans for this unit: the hand-written parts only. The rest is generated from page.html.
// Fields and rules: docs/ks3-lesson-plans-plan.md. Every number here goes through the maths accuracy gate.
export const LESSONS = [
  {
    title: 'Squares inside squares',
    skills: [1, 2],
    can: [1, 2, 5],
    hook: {
      ask: 'You have a million paper squares. Each one is 1 cm by 1 cm. Lay them flat, edge to edge. What could you just about cover?',
      options: ['A big dining table', 'A badminton court', 'A full-size football pitch'],
      payoff: 'A badminton court, with a little left over. 1 m² is 100 rows of 100 squares, which is 10 000 squares. A million ÷ 10 000 is 100, so you can cover 100 m². A badminton court is about 13.4 m by 6.1 m, which is about 82 m². A football pitch is about 7000 m². If you think 1 m² is only 100 cm², you get 10 000 m² and choose the pitch.',
    },
    activity: {
      title: 'one desk, two answers',
      kit: 'a ruler marked in millimetres and a calculator for each pair',
      steps: [
        'Choose a book. One of you measures its cover in whole centimetres. The other measures it in millimetres.',
        'Each work out the area in your own unit. Before you compare, predict: how many times as big will the second number be?',
        'Now write the area in square metres.',
      ],
      listen: 'about 100 times, not 10, because the length and the width both change. An A4 cover is 21 cm by 30 cm, or 210 mm by 297 mm. That gives 630 cm² and 62 370 mm². The small difference comes from rounding. It is about 0.06 m².',
    },
    routes: {
      build: [
        { q: 'Change 4 m² to cm². One square metre is 100 × 100 = 10 000 cm².', a: '40 000 cm²' },
        { q: 'Change 12 cm² to mm². One square centimetre is 10 × 10 = 100 mm².', a: '1200 mm²' },
        { q: 'Change 80 000 cm² to m². The new unit is bigger, so divide by 10 000.', a: '8 m²' },
      ],
      use: [
        { q: 'Change 0.7 m² to cm².', a: '7000 cm²' },
        { q: 'Change 250 mm² to cm².', a: '2.5 cm²' },
        { q: 'A table is 180 cm by 75 cm. What is its area in m²?', a: '1.35 m²' },
      ],
      stretch: [
        { q: 'Change 0.002 m² to mm².', a: '2000 mm²: 1 m² is 1 000 000 mm²' },
        { q: '25 equal square tiles cover exactly 1 m². How long is each side?', a: '20 cm: each tile is 400 cm²' },
        { q: 'A rectangle has an area of 500 mm². Its sides are whole numbers of cm. What are they?', a: '1 cm and 5 cm' },
      ],
    },
    notes: 'The slip to expect is using 100 once, so that 4 m² becomes 400 cm². Sketch the square and write 100 cm on two sides of it. Then ask "will the number get bigger or smaller?" before any sum. Smaller units need more of them. The opening question is also in "I want to know more" on the unit page, so keep that closed until the end.',
  },
  {
    title: 'Fill it up',
    skills: [3, 4],
    can: [3, 4, 5],
    hook: {
      ask: 'A box is 1 metre long, 1 metre wide and 1 metre high. You fill it with water. Every litre of water weighs 1 kilogram. What weighs about the same as the water?',
      options: ['A large dog', 'A grown-up', 'A small car'],
      payoff: 'A small car. The box holds 100 × 100 × 100 = 1 000 000 cubic centimetres. A litre is 1000 of those, so it holds 1000 litres. That is 1000 kilograms. It does not look like much water, because we forget that all three lengths are multiplied by 100.',
    },
    activity: {
      title: 'the one-litre box',
      steps: [
        'A box holds exactly 1 litre. Its sides are whole numbers of centimetres. What size could it be?',
        'In pairs, list as many different boxes as you can in two minutes. Turning a box round does not make a new one.',
        'Pairs take turns to call one out. No repeats. Who can keep going longest?',
      ],
      listen: 'the three sides must multiply to make 1000 cm³, such as 10 by 10 by 10, or 5 by 10 by 20. There are 19 boxes, from 10 by 10 by 10 to 1 by 1 by 1000. Finding them all needs a list in order. If two pairs are left, share the win.',
    },
    routes: {
      build: [
        { q: 'Change 4 m³ to cm³. 1 m³ is 100 × 100 × 100 = 1 000 000 cm³.', a: '4 000 000 cm³' },
        { q: 'Change 9000 mm³ to cm³. 1 cm³ is 1000 mm³, so divide.', a: '9 cm³' },
        { q: 'How many cm³ are in 4.5 litres? 1 litre is 1000 cm³.', a: '4500 cm³' },
      ],
      use: [
        { q: 'Change 0.25 m³ to cm³.', a: '250 000 cm³' },
        { q: 'How many litres is 750 cm³?', a: '0.75 litres' },
        { q: 'A bath holds 0.2 m³ of water. How many litres is that?', a: '200 litres' },
      ],
      stretch: [
        { q: 'A tap gives 12 litres a minute. How long does it take to fill a 3 m³ tank?', a: '250 minutes, or 4 hours 10 minutes' },
        { q: 'A cube holds exactly 8 litres. How long is each edge?', a: '20 cm: 20 × 20 × 20 = 8000' },
        { q: 'Pour 1 litre of water into a tank with a base 25 cm by 20 cm. How deep is it?', a: '2 cm: 1000 ÷ 500' },
      ],
    },
    notes: 'Three facts do all the work: 1 cm³ is 1000 mm³, 1 litre is 1000 cm³, and 1 m³ is 1000 litres. The slip to expect is using 1000 to go from cm³ to m³. Ask "how many lengths are multiplied?" It is three, so the factor is 100 × 100 × 100.',
  },
  {
    title: 'Mixed practice: a spoonful on a pond',
    skills: 'mixed',
    can: [1, 2, 3, 4, 5],
    hook: {
      ask: 'Around 1770, a scientist poured one teaspoon of oil on a pond. That is 5 cubic centimetres. It spread out to cover about 2000 square metres. How thick was the layer of oil?',
      options: ['Like a sheet of paper', 'About 10 times thinner than paper', 'Thousands of times thinner than paper'],
      payoff: 'Thousands of times thinner than paper. Make the units match first: 2000 m² is 20 000 000 cm². Volume ÷ area gives the thickness, 5 ÷ 20 000 000 = 0.000 000 25 cm. That is 0.000 0025 mm. Paper is about 0.1 mm, which is 40 000 times as thick. With two unit changes, a spoon and a pond tell you about something far too small to see.',
    },
    deeper: {
      q: 'Invent a unit called the span. One span is 20 cm. How many square spans make 1 m²? How many cubic spans make 1 m³? Another unit has 64 of its cubes in 1 m³. How long is that unit, and how many of its squares make 1 m²?',
      a: '5 spans make 1 m, so it is 5 × 5 = 25 square spans and 5 × 5 × 5 = 125 cubic spans. For the other unit, 4 × 4 × 4 = 64, so 4 of them make 1 m. It is 25 cm long, and 4 × 4 = 16 of its squares make 1 m².',
    },
    notes: 'In question 21, change 56 litres to cm³ before anything else. In question 28, find the volume in m³ and then multiply by 1000. In question 29, change the floor and the tile to the same unit, then divide. Question 30 is worth an argument: ask what changes about the cube, and what does not.',
  },
];
