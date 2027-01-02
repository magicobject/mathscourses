// Teacher lesson plans for this unit: the hand-written parts only. The rest is generated from page.html.
// Fields and rules: docs/ks3-lesson-plans-plan.md. Every number here goes through the maths accuracy gate.
export const LESSONS = [
  {
    title: 'More hands, less time',
    skills: [1, 2],
    can: [1, 2],
    hook: {
      ask: 'One person digs over a garden in 6 hours. Suppose a crowd could help, each digging at that same rate. How many people would finish it in 1 second?',
      options: ['360', '3600', '21,600'],
      payoff: '21,600. 6 hours is 6 × 60 × 60 = 21,600 seconds, so the job is 21,600 person-seconds of digging. In 1 second it needs 21,600 people. Of course they would never fit! Inverse proportion is true only while everyone can keep working at the same rate.',
    },
    activity: {
      title: 'the 24-clap job',
      steps: [
        'The job is 24 claps, to a steady beat. One person does it all. Everyone else counts the beats.',
        'Share the 24 claps between 2 people who clap at the same time. Predict the number of beats, then test it. Try 3, 4, 6 and 8 people.',
        'How many people would finish in 2 beats? What goes wrong with 5 people?',
      ],
      listen: 'people × beats is always 24: 12, 8, 6, 4 and 3 beats. Double the people and you halve the beats. 12 people finish in 2 beats. 24 ÷ 5 = 4.8, so 4 people clap 5 times and one claps 4 times.',
    },
    routes: {
      build: [
        { q: '5 people paint a hall in 12 hours: 5 × 12 = 60. How long do 3 take?', a: '20 hours' },
        { q: 'In inverse proportion, x = 6 when y = 7, so xy = 42. Find y when x = 14.', a: '3' },
        { q: '8 cows eat a bale in 6 days: 8 × 6 = 48. How long does it last 4 cows?', a: '12 days' },
      ],
      use: [
        { q: '9 builders take 10 days. At the same rate, how long do 15 builders take?', a: '6 days' },
        { q: 'In inverse proportion, y = 25 when x = 8. Find y when x = 40.', a: '5' },
        { q: 'A trip takes 6 hours at 50 km per hour. How long does it take at 75 km per hour?', a: '4 hours' },
      ],
      stretch: [
        { q: 'x = 4, 10, □ and y = 35, □, 7 are in inverse proportion. Fill the gaps.', a: 'y = 14 and x = 20' },
        { q: 'Food lasts 6 cats 20 days. After 5 days, 4 more cats come. How long does the rest last?', a: '9 days: 90 cat-days are left' },
        { q: 'A job takes 12 people 15 days. How many extra people get it done in 9?', a: '8 extra people' },
      ],
    },
    notes: 'The slip to expect is doubling both numbers, as in direct proportion. Before any sum, ask "will it take more time, or less?" Then find the total job: workers × days. It is the number that never changes. Say its unit out loud, such as "worker-days".',
  },
  {
    title: 'The curve that never lands',
    skills: [3, 4],
    can: [3, 4],
    hook: {
      ask: 'You have 60 km to travel. Which saves you more time: speeding up from 10 to 20 km per hour, or from 20 to 100?',
      options: ['10 to 20', '20 to 100', 'They save the same'],
      payoff: '10 to 20. The time is t = 60/s. At 10 km per hour it takes 6 hours and at 20 it takes 3, so you save 3 hours. At 100 it takes 0.6 hours, so going from 20 to 100 saves only 2.4. The curve drops steeply, then flattens. Starting from 20, not even a rocket could save all 3 hours.',
    },
    activity: {
      title: 'last point wins',
      steps: [
        'The curve is y = 30/x. Take turns to name a point on it. Both coordinates must be positive whole numbers. No repeats. The last player able to name a point wins.',
        'Play again with y = 16/x. Who wins now?',
        'Pick a k that lets the first player win, as long as nobody misses a point.',
      ],
      listen: 'x × y = k gives every point. y = 30/x has 8 points, so the second player wins. y = 16/x has 5, so the first wins. Points come in pairs, such as (2, 8) and (8, 2), except when x = y. So k must be a square number.',
    },
    routes: {
      build: [
        { q: 'y is inversely proportional to x. y = 9 when x = 5, so k = 45. Write the formula.', a: 'y = 45/x' },
        { q: 'A curve y = k/x passes through (6, 8), so k = 48. Find y when x = 4.', a: '12' },
        { q: 'y = 54/x. Put x = 6 into the formula. What is y?', a: '9' },
      ],
      use: [
        { q: 'y is inversely proportional to x. y = 12 when x = 7. Write the formula.', a: 'y = 84/x' },
        { q: 'The curve y = k/x passes through (5, 14). Find y when x = 2.', a: '35' },
        { q: 'y = 68/x. Find x when y = 4.', a: '17' },
      ],
      stretch: [
        { q: 'Three of (3, 32), (8, 12), (5, 19) and (16, 6) are on one curve y = k/x. Which is not?', a: '(5, 19): its product is 95, not 96' },
        { q: 'x and y are positive. Where does the line y = x meet the curve y = 49/x?', a: '(7, 7)' },
        { q: 'On y = k/x, y falls by 7 as x goes from 2 to 4. Find k.', a: '28: y falls from 14 to 7' },
      ],
    },
    notes: 'The slip to expect is writing y = 24x after finding k = 24. Put a point back in: (4, 6) gives 96, not 6. When reading a graph, use a second point to check k. Ask why the curve cannot touch an axis: then x or y would be 0, and the product would be 0.',
  },
  {
    title: 'Direct, inverse or neither?',
    skills: [5],
    can: [1, 5],
    hook: {
      ask: 'An orchestra of 60 players takes 40 minutes to play a piece of music. How long would an orchestra of 120 players take?',
      options: ['20 minutes', '40 minutes', '80 minutes'],
      payoff: '40 minutes. The music lasts as long as it lasts! More players do not share out the notes, so it is not inverse proportion, and they do not add any time, so it is not direct. Before you multiply or divide, always ask what really happens when one quantity doubles.',
    },
    activity: {
      title: 'three walls of proportion',
      steps: [
        'Name three walls: direct, inverse, neither. Point to one, then defend it.',
        'Read out one at a time: (1) identical books and the height of the pile; (2) people sharing 60 sweets and how many each gets; (3) a child’s age and height; (4) speed and time for the same journey; (5) towels on a line and the time they take to dry; (6) the side of a square and its perimeter.',
        'Each pair invents one more and tests the class.',
      ],
      listen: '"if this doubles, that…". 1 and 6 are direct, 2 and 4 are inverse, and 3 and 5 are neither. Two towels side by side dry in the same time as one.',
    },
    routes: {
      build: [
        { q: 'x = 2, 4, 8 and y = 20, 10, 5. Work out x × y each time. Direct or inverse?', a: 'Inverse: always 40' },
        { q: 'x = 3, 5, 9 and y = 12, 20, 36. Work out y ÷ x each time. Direct or inverse?', a: 'Direct: always 4' },
        { q: '4 taps fill a tank in 30 minutes: 4 × 30 = 120. How long do 5 taps take?', a: '24 minutes' },
      ],
      use: [
        { q: '6 pens cost £4.50. Direct or inverse? How much do 10 pens cost?', a: 'Direct: £7.50' },
        { q: '8 people get 9 sandwiches each. Share the same sandwiches between 12. How many each?', a: '6: it is inverse' },
        { q: 'x = 2, 3, 6 and y = 10, 9, 6. Direct, inverse or neither?', a: 'Neither' },
      ],
      stretch: [
        { q: 'y = 10 when x = 4. Find y when x = 20 in direct, then in inverse, proportion.', a: '50, then 2' },
        { q: '3 bakers make 60 loaves in 2 hours. How many bakers make 200 loaves in 4 hours?', a: '5 bakers' },
        { q: 'x and y are in inverse proportion. x is halved, then trebled. What happens to y?', a: 'It becomes 2/3 of what it was' },
      ],
    },
    notes: 'The slip to expect is "up and down, so inverse". Test it: double one, and see whether the other halves. From a table, use two checks: y ÷ x always the same means direct, and x × y always the same means inverse.',
  },
  {
    title: 'Mixed practice: the elephant on the seesaw',
    skills: 'mixed',
    can: [1, 2, 3, 4, 5],
    hook: {
      ask: 'An elephant with a mass of 3000 kg sits 1 metre from the middle of a giant seesaw. Could a 30 kg child balance it?',
      options: ['No, never', 'Yes, from 10 metres away', 'Yes, from 100 metres away'],
      payoff: 'Yes, from 100 metres away, if the plank were strong enough and weighed almost nothing. On a balanced seesaw, mass × distance from the middle is the same on both sides. 3000 × 1 = 3000, and 30 × 100 = 3000. That is inverse proportion: 100 times lighter needs 100 times further.',
    },
    deeper: {
      q: 'In y = 144/x there is one x. Try y = 144/x². What happens to y when x doubles? When x trebles? Find the values for x = 1, 2, 3 and 4 to check.',
      a: 'y is 144, 36, 16 and 9. Doubling x makes y a quarter of what it was, and trebling x makes it one ninth. Light from a small lamp acts like this: twice as far away, it is only a quarter as bright.',
    },
    notes: 'In question 32, choose easy numbers, such as x = 4 and y = 5. In question 33, count worker-days: how many are in the whole job, and how many are used in the first 4 days? In question 34, ask how much of the pool each hose fills in 1 hour. Each hose alone must take more than 6 hours, so start at 7.',
  },
];
