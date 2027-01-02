// Teacher lesson plans for this unit: the hand-written parts only. The rest is generated from page.html.
// Fields and rules: docs/ks3-lesson-plans-plan.md. Every number here goes through the maths accuracy gate.
export const LESSONS = [
  {
    title: 'Chop and count',
    skills: [1, 2],
    can: [1, 2, 5],
    hook: {
      ask: 'A wooden cube has 12 edges. You slice off all 8 corners, with one small straight cut each. The cuts do not touch. How many edges does it have now?',
      options: ['20', '24', '36'],
      payoff: '36. Every cut leaves a small triangle, which brings 3 new edges. That is 8 × 3 = 24 new ones. The 12 old edges are shorter, but they are all still there. 12 + 24 = 36.',
    },
    activity: {
      title: 'guess my solid',
      steps: [
        'Think of a prism or a pyramid. Its base can have from 3 to 12 sides. Tell your partner only how many edges it has.',
        'Your partner says every solid it could be. If there is more than one, they may ask how many faces it has.',
        'Swap. Who can find a number of edges that gives two answers? Or none at all?',
      ],
      listen: 'a prism has 3 edges for each side of its base, and a pyramid has 2. So 12 edges could be a cuboid or a pyramid with a 6-sided base. 10 can only be a pyramid, and 9 can only be a prism. 11 is impossible.',
    },
    routes: {
      build: [
        { q: 'A pyramid’s base has 7 sides: 7 edges on the base and 7 sloping ones. How many in all?', a: '14' },
        { q: 'An L-shaped end is 30 + 12 = 42 cm². The prism is 6 cm long. Work out 42 × 6.', a: '252 cm³' },
        { q: 'A 100 cm³ block has a 2 by 2 by 4 cm hole. Take away 2 × 2 × 4.', a: '84 cm³' },
      ],
      use: [
        { q: 'A prism has triangles at its ends. How many faces, edges and vertices has it?', a: '5, 9 and 6' },
        { q: 'A T-shaped end is 8 by 2 cm joined to 3 by 5 cm. The prism is 10 cm long. Find its volume.', a: '310 cm³' },
        { q: 'A 3 by 3 cm hole goes right through the 5 cm depth of a 9 by 8 by 5 cm block. What is left?', a: '315 cm³' },
      ],
      stretch: [
        { q: 'A pyramid has 26 edges. How many sides has its base?', a: '13' },
        { q: 'A prism and a pyramid both have 12 vertices. How many edges has each?', a: '18 and 22' },
        { q: 'Three equal cubes are glued in a row. Their volume is 192 cm³. How long is the row?', a: '12 cm: each edge is 4 cm' },
      ],
    },
    notes: 'The slip to expect is counting edges twice or missing the hidden ones. Count in groups: round the base, going up, then round the other end. For a composite solid, sketch the end and draw the line that splits it. Write the area of each part inside.',
  },
  {
    title: 'The skin of a solid',
    skills: [3, 4],
    can: [3, 4],
    hook: {
      ask: 'A cake has three round tiers, 30 cm, 20 cm and 10 cm wide, one on another. You ice every flat part that you can see from above. How does that area compare with the flat part of the 30 cm tier on its own?',
      options: ['It is the same', 'It is about half as much again', 'It is nearly twice as much'],
      payoff: 'It is the same. Look straight down and you see one full circle, 30 cm wide, with nothing missing. Each tier hides a circle on the tier below, then gives back a circle of exactly the same size. Only the curved sides add more icing.',
    },
    activity: {
      title: 'eight cubes',
      kit: '8 small cubes for each pair, or squared paper to sketch on',
      steps: [
        'Join 8 cubes face to face to make one solid. Each face counts as 1 square. Count the squares outside.',
        'Rebuild it to get the smallest surface you can. Then get the largest.',
        'What decides the surface area?',
      ],
      listen: 'eight loose cubes have 48 faces. Every join hides two. A 2 by 2 by 2 cube has 12 joins, so 24 is the smallest. To hold 8 cubes together takes at least 7 joins, so 34 is the largest.',
    },
    routes: {
      build: [
        { q: 'Cylinder: radius 5 cm, height 4 cm. The circle is 3.14 × 25 = 78.5 cm². Find the volume.', a: '314 cm³' },
        { q: 'A cylinder is 31.4 cm round and 7 cm high. For its curved area, work out 31.4 × 7.', a: '219.8 cm²' },
        { q: 'Two 6 cm cubes are joined: 2 × 216 = 432. Take away 2 × 36.', a: '360 cm²' },
      ],
      use: [
        { q: 'A cylinder has radius 6 cm and height 10 cm. Find its volume. Use 3.14 for π.', a: '1130.4 cm³' },
        { q: 'A closed cylinder has radius 2 cm and height 6 cm. Find its surface area. Use 3.14 for π.', a: '100.48 cm²' },
        { q: 'A 3 cm cube is stuck on a 6 cm cube. Find the surface area.', a: '252 cm²: 216 + 45 − 9' },
      ],
      stretch: [
        { q: 'Cylinder A: radius 3, height 8. Cylinder B: radius 6, height 2. Which holds more?', a: 'Neither: both hold 72π' },
        { q: 'Five cubes in a row have a surface area of 198 cm². Find one edge.', a: '3 cm: 22 faces of 9 cm²' },
        { q: 'You double a cylinder’s radius and halve its height. What happens to its volume?', a: 'It doubles: 4 × 1/2' },
      ],
    },
    notes: 'The slip to expect is mixing up volume and surface area. Ask "fill it or wrap it?" For a cylinder, square the radius before multiplying by 3.14. Roll up some paper to show that the curved part is a rectangle.',
  },
  {
    title: 'Mixed practice: holes in a cube',
    skills: 'mixed',
    can: [1, 2, 3, 4, 5],
    hook: {
      ask: 'A cube has 3 cm edges. A square hole, 1 cm by 1 cm, goes straight through the middle from front to back. Two more go from side to side and straight down. What volume is left?',
      options: ['18 cm³', '20 cm³', '24 cm³'],
      payoff: '20 cm³. The cube is 27 cm³. Each hole is 1 × 1 × 3 = 3 cm³, so it is tempting to take away 9. But all three holes meet in the middle, and that centre cube can be taken out only once. So 3 + 2 + 2 = 7 cm³ goes, and 27 − 7 = 20.',
    },
    deeper: {
      q: 'A 4 cm cube is made of 64 small cubes. You paint its outside, then take it apart. How many small cubes have 3 painted faces? 2? 1? None? Now do it for a 10 cm cube.',
      a: '8, 24, 24 and 8. The 8 corners have 3. Each of the 12 edges has 2 more cubes, and each of the 6 faces has 2 × 2. The inside is 2 × 2 × 2. For a 10 cm cube it is 8, 96, 384 and 512, from 12 × 8, 6 × 8² and 8³. Check: they add up to 1000.',
    },
    notes: 'Question 28 is a GCSE idea: use Pythagoras across the base, then again going up. In question 29, take away all 6 tins. In question 30, unfold two faces so they lie flat, and draw a straight line. There are three ways to unfold it, so try each one.',
  },
];
