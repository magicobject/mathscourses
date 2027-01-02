// Teacher lesson plans for this unit: the hand-written parts only. The rest is generated from page.html.
// Fields and rules: docs/ks3-lesson-plans-plan.md. Every number here goes through the maths accuracy gate.
export const LESSONS = [
  {
    title: 'Solids and their skins',
    skills: [1, 2],
    can: [1, 2, 5],
    hook: {
      ask: 'A spider sits on one corner of a wooden cube. It walks on the outside to the corner furthest away. Which way is shortest?',
      options: ['Along three edges', 'Across one face from corner to corner, then along an edge', 'Across two faces, over the middle of the edge between them'],
      payoff: 'Across two faces, over the middle of an edge. Unfold the two faces flat, like part of a net. Now the shortest way is one straight line. For a 10 cm cube the three routes are 30 cm, about 24.1 cm and about 22.4 cm. Draw a 10 cm by 20 cm rectangle and measure its diagonal.',
    },
    activity: {
      title: 'which solid am I?',
      steps: [
        'Think of a prism or a pyramid. Tell your partner only one fact, such as "I have 8 faces".',
        'Your partner names every prism and pyramid it could be.',
        'Swap. Then find a number of edges that fits both a prism and a pyramid.',
      ],
      listen: '8 faces could be a hexagonal prism or a pyramid with a 7-sided base. A prism has 3 edges for each side of its end. A pyramid has 2 for each side of its base. So both are possible with 12, 18, 24 and so on.',
    },
    routes: {
      build: [
        { q: 'An octagonal prism has 8 edges round each end and 8 joining them. How many edges?', a: '24' },
        { q: 'A pyramid has a pentagon base: 5 corners, and the point. How many vertices?', a: '6' },
        { q: 'The net of a 5 cm cube has 6 squares. Each is 25 cm². What is the total area?', a: '150 cm²' },
      ],
      use: [
        { q: 'Each end of a prism has 10 sides. How many faces does it have?', a: '12' },
        { q: 'A pyramid has a base with 9 sides. How many edges does it have?', a: '18' },
        { q: 'A cuboid has square ends with 4 cm sides. In its net, the 4 other faces make a row. How long?', a: '16 cm' },
      ],
      stretch: [
        { q: 'A prism has 27 edges. How many faces does it have?', a: '11: each end has 9 sides' },
        { q: 'You cut a small piece off every corner of a cube. How many faces are there now?', a: '14: the 6 old faces and 8 new ones' },
        { q: 'A prism and a pyramid have the same shape of base. Together they have 40 edges. What shape?', a: 'An octagon: 24 + 16' },
      ],
    },
    notes: 'The slip to expect is counting only what can be seen in the drawing. Count in groups: one end, the other end, then what joins them. For a prism or a pyramid, ask "how many for each side of the base?"',
  },
  {
    title: 'Look at it from here',
    skills: [3, 4],
    can: [3, 4],
    hook: {
      ask: 'A board has three holes: a square, a circle and a triangle. Each is 4 cm wide and 4 cm high. Could one solid block fit through each hole in turn, filling it completely?',
      options: ['No, that is impossible', 'Only if the block is soft', 'Yes, one solid can do it'],
      payoff: 'Yes, one solid can do it. Start with a cylinder 4 cm wide and 4 cm high. From above it is a circle and from the front it is a square. Now make two sloping cuts, from a line across the middle of the upper face down to opposite sides of the base. From the side it is a triangle, and the other two views have not changed.',
    },
    activity: {
      title: 'rebuild my towers',
      steps: [
        'In secret, write 1, 2 or 3 in each square of a 2 by 2 grid. Each number is the height of a tower of cubes.',
        'Show your partner only the front and side elevations.',
        'Your partner writes numbers in a grid that fit both views. Must it be the same as yours?',
      ],
      listen: 'a view shows only the tallest tower in each line, so more than one grid can fit. If the front and the side both show heights of 3 and 2, the solid can have as few as 7 cubes or as many as 9.',
    },
    routes: {
      build: [
        { q: 'A cuboid is 7 cm by 5 cm and 2 cm high. From above you see 7 by 5. What area?', a: '35 cm²' },
        { q: 'A cuboid is 9 cm by 4 cm and 3 cm high. From the front you see 9 by 3. What area?', a: '27 cm²' },
        { q: 'Add stacks of 4, 2, 2 and 1 cubes. How many?', a: '9' },
      ],
      use: [
        { q: 'A cuboid is 10 cm long, 6 cm deep, 3 cm high. Area of its side elevation?', a: '18 cm²' },
        { q: 'A solid block is 4 cubes long, 3 deep and 3 high. How many cubes is that?', a: '36' },
        { q: 'What do the plan and the elevations of a ball look like?', a: 'All circles of the same size' },
      ],
      stretch: [
        { q: 'A cuboid is 6 cm long. Plan 24 cm², front 30 cm². Area of its side view?', a: '20 cm²: 4 cm deep, 5 cm high' },
        { q: 'Stacks of cubes look 3 by 3 from above, front and side. Fewest cubes?', a: '15: three stacks of 3, six of 1' },
        { q: 'Take the 8 corner cubes off a 3 by 3 by 3 block. What is the front view?', a: 'Still 3 by 3: you see cubes behind' },
      ],
    },
    notes: 'Plans and elevations are a GCSE topic, so they are optional here. The slip to expect is counting only the cubes that can be seen. Write the height on each stack, then add.',
  },
  {
    title: 'Mixed practice: one straight cut',
    skills: 'mixed',
    can: [1, 2, 3, 4, 5],
    hook: {
      ask: 'You slice a cube of cheese with one straight cut. You may cut at any angle. Which of these shapes can the cut face never be?',
      options: ['A triangle', 'A hexagon', 'An octagon'],
      payoff: 'An octagon. The knife leaves one straight line on each face that it cuts. Those lines are the sides of the new shape. A cube has only 6 faces, so the new shape can have at most 6 sides. Slice off a corner and you get a triangle. Cut through the middles of six edges, tilting the knife so that it crosses all six faces, and you get a regular hexagon.',
    },
    deeper: {
      q: 'A classic football is sewn from 12 pentagons and 20 hexagons. Three pieces meet at every corner. Without looking at a ball, work out how many edges and how many corners it has. Does the rule in question 28 still work?',
      a: '90 edges and 60 corners. The pieces have 12 × 5 + 20 × 6 = 180 sides. Two sides are sewn together at each edge, so halve it. Three pieces meet at each corner, so 180 ÷ 3 = 60. The rule works: 32 + 60 = 92, and 90 + 2 = 92.',
    },
    notes: 'In question 28, put the numbers into the rule and then undo the + 2. In question 22, every side of the base gives 2 edges. For question 30, find the solid with the fewest edges first, then try to add just one more. In question 29, count the two kinds of straw apart.',
  },
];
