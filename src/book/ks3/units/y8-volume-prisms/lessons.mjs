// Teacher lesson plans for this unit: the hand-written parts only. The rest is generated from page.html.
// Fields and rules: docs/ks3-lesson-plans-plan.md. Every number here goes through the maths accuracy gate.
export const LESSONS = [
  {
    title: 'Layer on layer',
    skills: [1, 2],
    can: [1, 2],
    hook: {
      ask: 'All the gold that people have ever dug up would fill about 11 000 cubic metres. Melt it all into one giant cube. How long would each edge be?',
      options: ['About 22 metres', 'About 110 metres', 'About 1100 metres'],
      payoff: 'About 22 metres, which is about as long as two buses end to end. Test it: 22 × 22 × 22 = 10 648 cubic metres. A cube with 110 metre edges would hold over 1.3 million. Volume multiplies three lengths, so it grows very fast.',
    },
    activity: {
      title: 'letters you could pick up',
      kit: 'squared paper',
      steps: [
        'Draw a block letter made of whole 1 cm squares, such as L, T or H. This is the end of a prism.',
        'Choose a length for your prism, from 3 cm to 10 cm. Work out its volume.',
        'Can your partner choose a length for their letter that gives the same volume?',
      ],
      listen: 'count the squares on the end, then multiply by the length. An H of 7 squares that is 5 cm long has a volume of 35 cm³. The length may not be a whole number: an L of 4 squares needs 8.75 cm.',
    },
    routes: {
      build: [
        { q: 'A cuboid is 11 cm by 4 cm by 5 cm. 11 × 4 = 44. Now multiply by 5.', a: '220 cm³' },
        { q: 'A triangle has base 10 cm and height 9 cm, so area 45 cm². The prism is 4 cm long. Volume?', a: '180 cm³' },
        { q: 'The end is a 5 by 5 square with 2 by 2 cut out: 25 − 4 = 21 cm². It is 6 cm long. Volume?', a: '126 cm³' },
      ],
      use: [
        { q: 'Find the volume of a cube with 8 cm edges.', a: '512 cm³' },
        { q: 'A prism is 10 cm long. Its ends are right-angled triangles: 5, 12 and 13 cm. Volume?', a: '300 cm³' },
        { q: 'A skip is 2 m long, 1.5 m wide and 0.4 m deep. How many cubic metres does it hold?', a: '1.2 m³' },
      ],
      stretch: [
        { q: 'How many 5 cm cubes fit in a box 30 cm by 20 cm by 10 cm?', a: '48: 6 × 4 × 2' },
        { q: 'A cuboid is made twice as long and half as wide. What happens to its volume?', a: 'Nothing: it stays the same' },
        { q: 'Two prisms have equal lengths and volumes. One end is 6 by 4. One is a triangle, base 6. Height?', a: '8: both ends have area 24' },
      ],
    },
    notes: 'The slip to expect is multiplying every number in sight, such as all three sides of a triangle and the length. Ask for the cross-section first, and have it sketched and shaded. Write its area down before the length is mentioned.',
  },
  {
    title: 'Tins, boxes and wrapping',
    skills: [3, 4],
    can: [1, 3],
    hook: {
      ask: 'Take two sheets of A4 paper. Roll one the long way to make a tall, thin tube. Roll the other to make a short, wide tube. Which tube holds more?',
      options: ['The tall, thin tube', 'The short, wide tube', 'They hold the same'],
      payoff: 'The short, wide tube. It holds about 1474 cm³ and the tall one about 1042 cm³. The curved surfaces have the same area. But the volume uses the radius twice and the height only once, so wider helps more than taller.',
    },
    activity: {
      title: 'twelve cubes, least paint',
      steps: [
        'You glue 12 cubes with 1 cm edges into a cuboid and paint the outside. In pairs, sketch every cuboid you could make.',
        'Predict which one needs the least paint, and which the most.',
        'Work out all the surface areas. Who was right?',
      ],
      listen: 'there are four cuboids. 1 by 1 by 12 needs the most, 50 cm². 1 by 2 by 6 needs 40, 1 by 3 by 4 needs 38, and 2 by 2 by 3 needs the least, 32. The closer to a cube, the more faces are hidden.',
    },
    routes: {
      build: [
        { q: 'A cylinder has radius 2 cm and height 7 cm. The circle is 12.566… cm². Multiply by 7.', a: '88.0 cm³' },
        { q: 'A cuboid is 7 by 4 by 2 cm. Three faces are 28, 14 and 8 cm². Add them, then double.', a: '100 cm²' },
        { q: 'One face of a 3 cm cube is 9 cm². What is the surface area of the cube?', a: '54 cm²' },
      ],
      use: [
        { q: 'A cylinder has radius 6 cm and height 10 cm. Write its volume in terms of π.', a: '360π cm³' },
        { q: 'A cylinder is 20 cm across and 30 cm high. Find its volume to 1 decimal place.', a: '9424.8 cm³' },
        { q: 'Find the surface area of a cuboid 8 cm by 6 cm by 5 cm.', a: '236 cm²' },
      ],
      stretch: [
        { q: 'Tin A: radius 3 cm, height 8 cm. Tin B: radius 6 cm, height 2 cm. Which holds more?', a: 'Neither: both hold 72π cm³' },
        { q: 'Two 4 cm cubes are glued together to make a cuboid. What is its surface area?', a: '160 cm²: 192 take away two hidden faces' },
        { q: 'A cuboid has 3 cm square ends and a surface area of 102 cm². How long is it?', a: '7 cm: 18 + 12 × length = 102' },
      ],
    },
    notes: 'Keep two questions apart: "how much does it hold?" is a volume in cm³, and "how much wrapping?" is an area in cm². For a cylinder, the slip is forgetting to square the radius. For a surface area, it is missing the faces at the back. List the faces in pairs.',
  },
  {
    title: 'Pour it, then find the height',
    skills: [5],
    can: [4],
    hook: {
      ask: 'A tall glass with straight sides is filled with water 16 cm deep. You pour it all into another glass with straight sides, twice as wide. How deep is the water now?',
      options: ['8 cm', '4 cm', '2 cm'],
      payoff: '4 cm, only a quarter as deep. Say the first glass has a radius of 3 cm. The water is 9π × 16 = 144π cm³. The second glass has a radius of 6 cm, so its base is 36π cm². 144 ÷ 36 = 4. Twice as wide means 4 times the base area.',
    },
    activity: {
      title: 'design a tin',
      kit: 'a calculator for each pair',
      steps: [
        'A tin must hold 400 cm³. In pairs, find the height it needs for a radius of 2, 3, 4, 5 and 6 cm.',
        'Hold out your hands to show how big each tin would be.',
        'Agree which tin you would make, and why. Then persuade another pair.',
      ],
      listen: 'the heights are 31.8, 14.1, 8.0, 5.1 and 3.5 cm. The volume is divided by the area of the circle each time. Someone may spot that doubling the radius from 2 to 4 makes the height four times smaller. Ask them to keep it quiet until the end.',
    },
    routes: {
      build: [
        { q: 'A cuboid is 210 cm³. Its base is 10 by 7, so 70 cm². How high is it?', a: '3 cm' },
        { q: 'A prism has volume 320 cm³. The cross-section is 40 cm². Work out 320 ÷ 40.', a: '8 cm long' },
        { q: 'A cylinder holds 300 cm³. Divide by its base, 78.539… cm². Height?', a: '3.8 cm' },
      ],
      use: [
        { q: 'A pool is 6 m long and 5 m wide. It holds 75 m³ of water. How deep is it?', a: '2.5 m' },
        { q: 'A cylinder has volume 192π cm³ and radius 8 cm. How high is it?', a: '3 cm' },
        { q: 'A 15 cm prism has volume 270 cm³. What is the area of its cross-section?', a: '18 cm²' },
      ],
      stretch: [
        { q: 'A 10 cm prism has volume 150 cm³. Its end is a triangle 6 cm high. Its base?', a: '5 cm: the area is 15 cm²' },
        { q: 'A cube has the same volume as a 4 by 2 by 27 cm cuboid. How long is its edge?', a: '6 cm: both are 216 cm³' },
        { q: 'A stone sinks in a tank with a 50 by 20 cm base. The water rises 3 cm. Its volume?', a: '3000 cm³' },
      ],
    },
    notes: 'Write the volume formula with the numbers in place and a box for the missing one, then ask what undoes it. The slip to expect is dividing by only one of the lengths. Check every answer by multiplying back.',
  },
  {
    title: 'Mixed practice: three cuts',
    skills: 'mixed',
    can: [1, 2, 3, 4],
    hook: {
      ask: 'Three straight cuts turn a wooden cube into 8 equal small cubes. No wood is lost. What happens to the total surface area?',
      options: ['It stays the same', 'It doubles', 'It is 8 times as big'],
      payoff: 'It doubles. Every cut makes two new faces, each the size of a face of the big cube. Three cuts make 6 new faces, and the cube had 6 to start with. Check with a 2 cm cube: its surface area is 24 cm². Each of the 8 small cubes has 6 cm², and 8 × 6 = 48. The volume has not changed at all.',
    },
    deeper: {
      q: 'Do question 34 again with card 18 cm wide, and then 24 cm wide. Use whole numbers for x. What do you notice? Predict the best cut for card 30 cm wide, then test it.',
      a: 'For 18 cm the best cut is 3 cm, which gives 12 × 12 × 3 = 432 cm³. For 24 cm it is 4 cm, which gives 16 × 16 × 4 = 1024 cm³. The best cut is one sixth of the width. For 30 cm that is 5 cm, and the tray holds 20 × 20 × 5 = 2000 cm³.',
    },
    notes: 'In question 33, the prism lies on its side: the cross-section is the long wall of the pool, which is not a rectangle. In question 32, find one face first. For question 34, share out the values of x and make one table together. "I want to know more" on the unit page is close to the opening question, so keep that closed until the end.',
  },
];
