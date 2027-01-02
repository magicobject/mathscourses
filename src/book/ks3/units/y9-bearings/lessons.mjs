// Teacher lesson plans for this unit: the hand-written parts only. The rest is generated from page.html.
// Fields and rules: docs/ks3-lesson-plans-plan.md. Every number here goes through the maths accuracy gate.
export const LESSONS = [
  {
    title: 'Which way, exactly?',
    skills: [1, 2],
    can: [1, 2],
    hook: {
      ask: 'Every direction can be given as three figures, from 000 up to 359, going clockwise from north. On a crackly radio, a pilot hears only the last two figures: "four, zero". How many directions could it be?',
      options: ['1', '4', '10'],
      payoff: '4: 040°, 140°, 240° or 340°. 440 is more than a full turn of 360°, so it is not a bearing. They point in four very different directions, so a lost figure could send you anywhere. That is why all three figures are always said, even when the first is zero.',
    },
    activity: {
      title: 'human compass',
      steps: [
        'Agree which wall is north. Everyone stands up and faces it, with room to turn.',
        'Your teacher calls a direction. Shut your eyes, turn clockwise to face it, then point. Open your eyes and compare.',
        'Try 045°, 200°, "30° anticlockwise from north" and "20° from due south, towards the west". Which two were the same?',
        'Now a student calls one.',
      ],
      listen: '30° anticlockwise from north is 330°. 20° past south towards the west is 200°, so that one matches. Good turners use east (090°), south (180°) and west (270°) as stepping stones.',
    },
    routes: {
      build: [
        { q: 'B is 73° clockwise from north. Write it with three figures.', a: '073°' },
        { q: 'B is 80° anticlockwise from north. Work out 360 − 80.', a: '280°' },
        { q: 'B is 30° past due south, towards the west. Work out 180 + 30.', a: '210°' },
      ],
      use: [
        { q: 'B is 17° anticlockwise from north. Write the bearing.', a: '343°' },
        { q: 'B is 12° from due east, towards the south. Write the bearing.', a: '102°' },
        { q: 'B is 65° from due south, towards the east. Write the bearing.', a: '115°' },
      ],
      stretch: [
        { q: 'A bearing is 228°. How far is that from north if you turn anticlockwise?', a: '132°' },
        { q: 'You face 350°. A friend faces 030°. What is half way between, the short way round?', a: '010°' },
        { q: 'You face 125°, then turn clockwise through 270°. What bearing do you face now?', a: '035°: 395 − 360' },
      ],
    },
    notes: 'The slip to expect is measuring from the nearest line, or anticlockwise. Always put a finger on north and sweep it clockwise to the line. Ask "is it more or less than 180°?" before giving a number. A bearing of 73° is 073°, never 73°.',
  },
  {
    title: 'Out and home again',
    skills: [3, 4],
    can: [3, 4],
    hook: {
      ask: 'You are lost on a wide, flat moor with a map, a compass, a ruler and a protractor. You can see a church and a windmill, and both are on the map. Can you mark exactly where you are?',
      options: ['Yes', 'No, only which line you are on', 'No, you need a third thing to see'],
      payoff: 'Yes. Take the bearing of the church from you. Work out the back bearing, which is the bearing of you from the church. Draw that line on the map from the church. Do the same from the windmill. You are where the two lines cross. It fails only if all three of you are in one straight line.',
    },
    activity: {
      title: 'send them out, bring them home',
      kit: 'a ruler and a protractor for each pair',
      steps: [
        'Mark a point A with a north line. Give your partner a bearing and a distance, such as 072° and 9 cm. They draw it and mark the end B.',
        'Draw a north line at B. Say what the bearing of A from B must be. Then measure it.',
        'If 1 cm stands for 4 km, how long is the real journey? Swap.',
      ],
      listen: 'the two north lines are parallel, so the angles match and the way back is a half turn more: 072° out, 252° home. If the first bearing is more than 180°, take 180 away. 9 cm stands for 36 km.',
    },
    routes: {
      build: [
        { q: 'The bearing of B from A is 081°. Work out 81 + 180 for A from B.', a: '261°' },
        { q: 'The bearing of B from A is 294°. Work out 294 − 180 for A from B.', a: '114°' },
        { q: '1 cm stands for 3 km. A path is 7.5 cm. Work out 7.5 × 3.', a: '22.5 km' },
      ],
      use: [
        { q: 'The bearing of P from Q is 163°. Write the bearing of Q from P.', a: '343°' },
        { q: 'The bearing of Q from P is 207°. Write the bearing of P from Q.', a: '027°' },
        { q: '1 cm stands for 8 km. How long is a line for 52 km?', a: '6.5 cm' },
      ],
      stretch: [
        { q: 'A bearing is 5 times its back bearing. Find both.', a: '225° and 045°' },
        { q: 'You walk 3 km on 020°, then 5 km on 200°. How far are you from the start, and which way?', a: '2 km, on a bearing of 200°' },
        { q: '1 cm stands for 4 km. A plane flies 5 cm on the map in 10 minutes. Find its speed.', a: '120 km per hour' },
      ],
    },
    notes: 'The slip to expect is mixing up "of B from A" and "of A from B". The word after "from" is where you stand, so draw the north line there. Sketch every back bearing: one should point the opposite way to the other.',
  },
  {
    title: 'Mixed practice: two walkers',
    skills: 'mixed',
    can: [1, 2, 3, 4],
    hook: {
      ask: 'Two friends set off from the same gate across a flat field. Each walks exactly 5 km in a straight line, one on a bearing of 000° and one on 060°. How far apart are they at the end?',
      options: ['About 2 1/2 km', 'Exactly 5 km', 'About 7 km'],
      payoff: 'Exactly 5 km. The angle between their paths is 60°, and both paths are 5 km. So the other two angles are equal and share 120°, which is 60° each. The triangle is equilateral, and all its sides are 5 km. A scale drawing shows it too.',
    },
    deeper: {
      q: 'A ship sails due north. A lighthouse is on a bearing of 040°. After 6 km, it is on 080°. Without drawing, how far is the ship from the lighthouse now? Try it with 025° and then 050°. Why does it work?',
      a: '6 km, both times. The angle at the start is 40°. At the second point, the angle inside the triangle is 180 − 80 = 100°. That leaves 40° at the lighthouse, so the triangle is isosceles and the two sides match. Whenever the bearing doubles like this, the distance left is the distance sailed.',
    },
    notes: 'In question 29, draw a north line at B and find the back bearing to A first. In question 30, east then south makes a right angle, so use Pythagoras. In question 31, ask what the angles of the triangle are before drawing: one of them is a right angle.',
  },
];
