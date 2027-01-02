// Teacher lesson plans for this unit: the hand-written parts only. The rest is generated from page.html.
// Fields and rules: docs/ks3-lesson-plans-plan.md. Every number here goes through the maths accuracy gate.
export const LESSONS = [
  {
    title: 'Run it backwards',
    skills: [1, 2],
    can: [1, 2],
    hook: {
      ask: 'The Leaning Tower of Pisa is about 56 metres high. At that height it hangs about 4 metres out to one side. How far does it lean from upright?',
      options: ['About 4°', 'About 14°', 'About 24°'],
      payoff: 'About 4°. Measured from upright, the 4 m is the opposite side and the 56 m is the adjacent side. tan^−1(4 ÷ 56) is 4.1°. Did you guess more? Our eyes are quick to spot anything that is not upright.',
    },
    activity: {
      title: 'slope makers',
      kit: 'a ruler, a protractor, a calculator and some books for each pair',
      steps: [
        'Make a slope by leaning one book on a pile of others.',
        'One of you measures how far it goes up and how far it goes along. Use them to work out the angle.',
        'The other measures the angle with a protractor, and keeps it secret. Then compare.',
        'Can you build a slope of exactly 20°? Decide the height and the distance first.',
      ],
      listen: 'up ÷ along gives the tangent, and tan^−1 turns it into an angle. The two should agree to within a few degrees. tan 20° is about 0.36, so for 20° go up 36 mm for every 100 mm along.',
    },
    routes: {
      build: [
        { q: 'tan x = 0.8. Press tan^−1 0.8 to find x, to 1 decimal place.', a: '38.7°' },
        { q: 'Opposite 5 cm, adjacent 7 cm. Work out tan^−1(5 ÷ 7), to 1 decimal place.', a: '35.5°' },
        { q: 'Opposite 9 cm, adjacent 2 cm, so tan x = 9 ÷ 2 = 4.5. Find x, to 1 decimal place.', a: '77.5°' },
      ],
      use: [
        { q: 'sin x = 0.27. Find x, to 1 decimal place.', a: '15.7°' },
        { q: 'Opposite 13 cm, adjacent 8 cm. Find the angle, to 1 decimal place.', a: '58.4°' },
        { q: 'A slide drops 2 m over 3.5 m along the ground. What is its angle with the ground, to 1 decimal place?', a: '29.7°' },
      ],
      stretch: [
        { q: 'A rectangle is 9 cm by 4 cm. What angles does a diagonal make with its sides, to 1 decimal place?', a: '24.0° and 66.0°' },
        { q: 'A line goes from (1, 1) to (5, 8). What angle does it make with the x-axis, to 1 decimal place?', a: '60.3°, from tan^−1(7 ÷ 4)' },
        { q: 'tan x = 2 and tan y = 1. Is x twice as big as y?', a: 'No: x is about 63.4° and y is 45°' },
      ],
    },
    notes: 'The slip to expect is stopping at the ratio: "the angle is 0.71". Ask "0.71 of what?" A ratio has no degrees sign until the inverse button turns it into an angle. Check by going forwards: tan of the answer must give the ratio back.',
  },
  {
    title: 'Which button?',
    skills: [3, 4],
    can: [2, 3, 4, 5],
    hook: {
      ask: 'A straight pole 10 metres long was put up exactly upright. It has tipped a little, and its far end is now just 10 cm lower than it was. How far has it leaned from upright?',
      options: ['About 1°', 'About 3°', 'About 8°'],
      payoff: 'About 8°. The pole is the hypotenuse, 10 m. The height is now 9.9 m, and it is adjacent to the lean. cos^−1(9.9 ÷ 10) is 8.1°. The height drops slowly at first, so a small drop can hide a big lean.',
    },
    activity: {
      title: 'three buttons, one angle',
      kit: 'a ruler and a calculator for each pair',
      steps: [
        'Draw a large right-angled triangle, with no very small angle. Mark one acute angle x. Measure all three sides to the nearest millimetre.',
        'Find x three times: once with sin^−1, once with cos^−1 and once with tan^−1.',
        'How close are your answers? Now find the other acute angle, any way you like.',
      ],
      listen: 'the three answers should be within a degree or two. Any button works if its two sides are right, so you choose by the sides you know. The other angle is 90° − x.',
    },
    routes: {
      build: [
        { q: 'Opposite 4 cm, hypotenuse 9 cm. Work out sin^−1(4 ÷ 9), to 1 decimal place.', a: '26.4°' },
        { q: 'Adjacent 5 cm, hypotenuse 6 cm. Work out cos^−1(5 ÷ 6), to 1 decimal place.', a: '33.6°' },
        { q: 'One acute angle is 28.4°. Work out 90 − 28.4 for the other.', a: '61.6°' },
      ],
      use: [
        { q: 'Opposite 11 cm, hypotenuse 15 cm. Find the angle, to 1 decimal place.', a: '47.2°' },
        { q: 'Adjacent 2.5 cm, hypotenuse 8 cm. Find the angle, to 1 decimal place.', a: '71.8°' },
        { q: 'Opposite 6 cm, adjacent 7 cm. Find the angle, to 1 decimal place.', a: '40.6°' },
      ],
      stretch: [
        { q: 'Sides are 20, 21 and 29 cm. Find all the angles, to 1 decimal place.', a: '90°, 46.4° and 43.6°' },
        { q: 'Ropes of 6 m and 8 m run straight from 4 m up a pole to the ground. Find each angle with the ground.', a: 'About 41.8°, and exactly 30°' },
        { q: 'Sides are 10, 10 and 12 cm. Find all the angles, to 1 decimal place.', a: '53.1°, 53.1° and 73.7°' },
      ],
    },
    notes: 'The slip to expect is using tan for everything. Write O, A and H on the two sides you know, then choose. If the calculator shows an error for sin^−1 or cos^−1, the division is upside down: the hypotenuse is always the larger number, so the ratio is less than 1.',
  },
  {
    title: 'Mixed practice: walk towards it',
    skills: 'mixed',
    can: [1, 2, 3, 4, 5],
    hook: {
      ask: 'You lie on flat ground and look up at the highest point of a tower. The angle up is 30°. You move until you are only half as far from the tower. What is the angle now?',
      options: ['About 45°', 'About 49°', '60°'],
      payoff: 'About 49°. The height stays the same and the distance halves, so the tangent doubles. The angle does not. tan 30° is about 0.577, twice that is about 1.155, and tan^−1 1.155 is 49.1°. Go forwards to a ratio, change it, then come back to an angle.',
    },
    deeper: {
      q: 'A picture is 2 m tall. It hangs with its lower edge 1 m above your eye level. From 1 m away, what angle does the picture fill in your view? Try 2 m and 3 m. Where is the best place to stand?',
      a: 'Take one angle from another: tan^−1(3 ÷ 1) − tan^−1(1 ÷ 1) = 26.6°. At 2 m it is 56.3° − 26.6° = 29.7°. At 3 m it is 45° − 18.4° = 26.6°, the same as at 1 m. The best place is about 1.7 m away, where the picture fills 30°.',
    },
    notes: 'In question 28, sketch the triangle first: the 14 m and the 40 m meet at the right angle. Question 29 needs Pythagoras on the first wire to find the height of the mast. In question 30, tan x is 1/2 for one line and 1/3 for the other. Do not round until both are added.',
  },
];
