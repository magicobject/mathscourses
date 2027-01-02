// Teacher lesson plans for this unit: the hand-written parts only. The rest is generated from page.html.
// Fields and rules: docs/ks3-lesson-plans-plan.md. Every number here goes through the maths accuracy gate.
export const LESSONS = [
  {
    title: 'F shapes and Z shapes',
    skills: [1, 2],
    can: [1, 2],
    hook: {
      ask: 'The Sun is straight overhead in one town. At the same moment, 800 km due north, its rays make 7.2° with an upright stick. Can you work out the distance round the Earth?',
      options: ['No, that is not enough', 'Yes, about 4000 km', 'Yes, about 40 000 km'],
      payoff: 'Yes, about 40 000 km. The Sun is so far away that its rays are very nearly parallel. A line from the centre of the Earth through the stick crosses them, so the alternate angle at the centre is also 7.2°. 360 ÷ 7.2 = 50, and 50 × 800 = 40 000 km. Eratosthenes used this idea in Egypt over 2000 years ago.',
    },
    activity: {
      title: 'two edges of a ruler',
      kit: 'a ruler and a protractor for each pair',
      steps: [
        'Draw along both edges of a ruler for parallel lines. Draw a slanting line across both.',
        'One of you measures an angle between the lines. The other finds its F and Z partners, and says their sizes before measuring.',
        'Now try it with two lines that are not parallel. What changes?',
      ],
      listen: 'with parallel lines the partners match to within a degree or two. Without them there is still an F and a Z, but the angles are not equal.',
    },
    routes: {
      build: [
        { q: 'Corresponding angles make an F shape. What shape do alternate angles make?', a: 'A Z shape' },
        { q: 'Two lines are parallel. An angle is 73°. What is its corresponding angle?', a: '73°' },
        { q: 'Two alternate angles between parallel lines add up to 92°. They are equal, so halve it.', a: '46° each' },
      ],
      use: [
        { q: 'An angle between two parallel lines is 57°. Write its corresponding and alternate angles.', a: '57° and 57°' },
        { q: 'Two alternate angles are 81° and 83°. Are the lines parallel?', a: 'No: they are not equal' },
        { q: 'Parallel lines: an angle is 127°. What is next to its corresponding angle on the line?', a: '53°' },
      ],
      stretch: [
        { q: 'The uprights of a capital N are parallel. One corner is 32°. What is the other?', a: '32°: an N is a Z turned round' },
        { q: 'Parallel lines: an angle, its F partner and its Z partner add up to 216°. Find each.', a: '72°' },
        { q: 'A line crosses two parallel lines. How many of the 8 angles can be acute?', a: '4, or 0 if it crosses at 90°' },
      ],
    },
    notes: 'The slip to expect is thinking that an F or a Z always means equal. Always ask "are the lines parallel?" Trace the letter with a finger: it may be backwards or upside down. Ask for the full reason, not "F angles".',
  },
  {
    title: 'C shapes, and a reason every time',
    skills: [3, 4],
    can: [1, 2, 3, 4],
    hook: {
      ask: 'Two long, straight fences start 10 m apart, joined by a wall. Between the fences, the wall makes 90° with one and 89° with the other. Carry the fences on. Will they ever meet?',
      options: ['No, never', 'Yes, in less than 1 km', 'Yes, but only after 100 km or more'],
      payoff: 'Yes, in less than 1 km. These are co-interior angles. Between parallel lines they add up to 180°, but 90 + 89 = 179, so the fences are not parallel. They lean in by only 1°, yet they meet after about 570 m.',
    },
    activity: {
      title: 'seven angles, seven reasons',
      steps: [
        'Draw two parallel lines and a line across them. Write 59° in one of the eight angles.',
        'Take turns to fill in one more angle and say the reason. You cannot use the same reason as the person before you. If you have no reason, the turn passes.',
        'When all eight are filled in, how many different sizes are there?',
      ],
      listen: 'there are only two sizes, 59° and 121°, which add up to 180°. Listen for full reasons, such as "co-interior angles add up to 180°".',
    },
    routes: {
      build: [
        { q: 'Parallel lines: one of two co-interior angles is 98°. Work out 180 − 98.', a: '82°' },
        { q: 'Co-interior angles are 84° and 96°. Add them. Are the lines parallel?', a: 'They make 180°, so yes' },
        { q: 'Parallel lines: an angle is 77°, so its alternate angle is 77°. What is next to that on the line?', a: '103°' },
      ],
      use: [
        { q: 'Parallel lines: one of two co-interior angles is 39°. Find the other.', a: '141°' },
        { q: 'Co-interior angles are 112° and 78°. Are the lines parallel?', a: 'No: they add up to 190°' },
        { q: 'One angle of a parallelogram is 67°. Use co-interior angles to find the other three.', a: '113°, 67° and 113°' },
      ],
      stretch: [
        { q: 'Parallel lines: one co-interior angle is 5 times the other. Find both.', a: '30° and 150°' },
        { q: 'A trapezium has angles of 62° and 105° at the ends of one parallel side. Find the others.', a: '118° and 75°' },
        { q: 'You cycle, turn 65° left, ride on, then turn 65° right. Compare your first and last roads.', a: 'Parallel: corresponding angles are equal' },
      ],
    },
    notes: 'The slip to expect is calling co-interior angles equal. Look at the C: one angle opens wide and the other is narrow, unless both are 90°. For two-step questions, mark the in-between angle and write its reason before going on.',
  },
  {
    title: 'Mixed practice: off two sides',
    skills: 'mixed',
    can: [1, 2, 3, 4],
    hook: {
      ask: 'A ball rolls towards the corner of a rectangular table. It bounces off one side, then the other. Each time it leaves the side at the same angle as it arrived. Which way does it go in the end?',
      options: ['Parallel to the way it came', 'At right angles to the way it came', 'It depends on the shot'],
      payoff: 'Parallel to the way it came, every time. Say it meets the first side at 35°. It leaves at 35°, so its path bends through an angle of 180 − 35 − 35 = 110°. The corner is 90°, so it meets the next side at 55°, and that bend is 180 − 55 − 55 = 70°. Those are co-interior angles, and 110 + 70 = 180. Any other angle works too.',
    },
    deeper: {
      q: 'In question 30, add up the angles that open to the left: 70° and the 25° at B. Add up the angles that open to the right. What do you notice? Draw your own zigzag between parallel lines and test it.',
      a: 'Both totals are 95°: 70 + 25 and 30 + 65. They are always equal. A parallel line through each bend cuts its angle in two. Each piece has an equal alternate angle that opens the other way, so the two totals match.',
    },
    notes: 'Questions 28 and 30 need an extra line, parallel to the others, through each bend. Let students struggle first, then ask "where would another parallel line help?" In question 29, sketch and label the parallelogram before deciding which angles are co-interior.',
  },
];
