// Teacher lesson plans for this unit: the hand-written parts only. The rest is generated from page.html.
// Fields and rules: docs/ks3-lesson-plans-plan.md. Every number here goes through the maths accuracy gate.
export const LESSONS = [
  {
    title: 'How steep is steep?',
    skills: [1, 2],
    can: [1, 2],
    hook: {
      ask: 'A road sign gives the steepness of a hill as a percentage. What would a 100% hill be like?',
      options: ['Straight up, like a wall', 'Up at 45°, half a right angle', 'There is no such thing'],
      payoff: 'Up at 45°. The sign compares the rise with the run. 100% means 100 metres up for every 100 metres along, which is a gradient of 1. That is half of a right angle. A hill can even be more than 100%: 200% is a gradient of 2. A wall has no percentage at all, because it goes up with no run.',
    },
    activity: {
      title: 'change one number',
      kit: 'squared paper',
      steps: [
        'Each write down a point. Use numbers from −5 to 5, and make sure the two x-coordinates are different. Find the gradient of the line through both points.',
        'Now change just one of the four numbers to make the gradient 2. Then −1. Then 0.',
        'Sketch each line to check its sign and steepness.',
      ],
      listen: 'the run stays the same, so only the rise has to change. With (1, 2) and (4, 5) the run is 3. A gradient of 2 needs a rise of 6, so change the 5 to 8. For −1 change it to −1, and for 0 change it to 2.',
    },
    routes: {
      build: [
        { q: '(1, 4) and (3, 14): the rise is 14 − 4 = 10 and the run is 3 − 1 = 2. Divide.', a: '5' },
        { q: 'A line goes down 15 for every 5 along. The rise is −15. Find the gradient.', a: '−3' },
        { q: '(−2, 1) and (2, 13): the rise is 12 and the run is 2 − (−2) = 4. Divide.', a: '3' },
      ],
      use: [
        { q: 'Find the gradient of the line through (4, 9) and (7, 3).', a: '−2' },
        { q: 'Find the gradient of the line through (−3, −5) and (1, 11).', a: '4' },
        { q: 'Find the gradient of the line through (2, 6) and (10, 10).', a: '1/2' },
      ],
      stretch: [
        { q: 'The line through (1, 3) and (5, □) has gradient −2. What is the missing number?', a: '−5' },
        { q: 'Are (0, 1), (4, 3) and (10, 6) all on one straight line?', a: 'Yes: the gradient is 1/2 each time' },
        { q: 'A line has gradient 3/4 and goes through (1, 2). Find two more points on it.', a: 'For example, (5, 5) and (9, 8)' },
      ],
    },
    notes: 'Two slips to expect: run divided by rise, and taking the points in a different order for the two parts. Always check the sign with your hand: uphill from left to right is positive. Then check the size: for each 1 along, how far up?',
  },
  {
    title: 'Ten lines at once',
    skills: [3, 4],
    can: [3, 4],
    hook: {
      ask: 'Draw the ten lines y = x + 1, y = 2x + 1, y = 3x + 1, and so on, up to y = 10x + 1. In how many different places do they cross each other?',
      options: ['1', '10', '45'],
      payoff: '1. Every line has c = 1, so they all go through (0, 1). Two different straight lines can never cross more than once, so that is the only crossing point. 45 is a clever thought: there are 45 pairs of lines, and each pair does cross. They just all do it in the same place.',
    },
    activity: {
      title: 'lines in disguise',
      steps: [
        'Secretly write a line such as y = 3x + 2. Now disguise it. Multiply every term by the same number, or add a term in x to both sides.',
        'Your partner takes off the disguise and tells you the gradient and the y-intercept.',
        'Swap. Then try a double disguise.',
      ],
      listen: 'every term has changed in the same way. y = 3x + 2 can become 2y = 6x + 4, then 2y − 6x = 4. If someone writes 2y = 6x + 2, they forgot a term, and it is now a different line.',
    },
    routes: {
      build: [
        { q: 'y = 8 − 3x is the same as y = −3x + 8. Write the gradient and the y-intercept.', a: '−3 and 8' },
        { q: '5y = 10x + 15. Divide every term by 5.', a: 'y = 2x + 3' },
        { q: 'y + 4x = 1. Take 4x from both sides.', a: 'y = −4x + 1' },
      ],
      use: [
        { q: 'Write the gradient and the y-intercept of y = x − 6.', a: '1 and −6' },
        { q: 'A line has gradient −2 and goes through (0, 7). Write its equation.', a: 'y = −2x + 7' },
        { q: '8y = 4x − 24. Find the gradient and the y-intercept.', a: '1/2 and −3' },
      ],
      stretch: [
        { q: 'Which two have the same gradient: 2y = 4x + 9, y = 4x + 9, y − 2x = 1?', a: 'The first and the last: both 2' },
        { q: '3x + 2y = 12. Find the gradient and the y-intercept.', a: '−3/2 and 6' },
        { q: 'Two lines cross at (0, −3). One goes uphill and one goes downhill. Write their equations.', a: 'For example, y = 2x − 3 and y = −x − 3' },
      ],
    },
    notes: 'The slip to expect is reading the numbers in the order they are written, so that y = 8 − 3x has gradient 8. Ask "which number is stuck to x, and what sign is in front of it?" When dividing, draw an arrow to every term.',
  },
  {
    title: 'The snail in the well',
    skills: [5],
    can: [5],
    hook: {
      ask: 'A snail is at the foot of a well 10 metres deep. Each day it climbs 3 metres. Each night it slides back 2 metres. On which day does it get out?',
      options: ['Day 5', 'Day 8', 'Day 10'],
      payoff: 'Day 8. The highest it reaches on day 1 is 3 metres, on day 2 it is 4, on day 3 it is 5. So on day n it reaches n + 2 metres. The gradient is 1, because it gains 1 metre a day. The extra 2 is the climb it has not lost yet. n + 2 = 10 when n = 8, and once it is out it does not slide back.',
    },
    activity: {
      title: 'tell me the story',
      steps: [
        'On the board: y = 2x + 5, y = 20 − 2x and y = 6x. In pairs, choose one in secret. Write a real story for it, with units. Do not write the equation.',
        'Swap with another pair. Which line is it? What do m and c mean in their story?',
        'Together, find a story for y = 3x − 12. What could the −12 be?',
      ],
      listen: 'the start, or the fixed amount, is c. What happens for each 1 more is m. 20 − 2x suits something that runs out, and it stops making sense after x = 10. The −12 could be money spent first: £12 on lemons and sugar, then £3 for each jug sold.',
    },
    routes: {
      build: [
        { q: 'C = 7h + 20 is the cost in pounds of a boat for h hours. What is the fixed charge?', a: '£20' },
        { q: 'C = 7h + 20. For 5 hours, 7 × 5 = 35. Now add the fixed charge.', a: '£55' },
        { q: 'A bath holds 90 litres and loses 15 litres a minute: W = 90 − □t. Fill the gap.', a: '15' },
      ],
      use: [
        { q: 'A plant is 8 cm tall and grows 3 cm a week. Write its height, H, after w weeks.', a: 'H = 3w + 8' },
        { q: 'A battery is at B = 100 − 12t per cent after t hours. When is it at 40 per cent?', a: 'After 5 hours' },
        { q: 'A hall costs C = 25h + 60 pounds for h hours. Find the cost for 6 hours.', a: '£210' },
      ],
      stretch: [
        { q: 'A taxi has a fixed charge plus a price per km. 3 km is £11, 7 km is £19. Find both.', a: '£5 fixed, and £2 per km' },
        { q: 'Club A: £30, then £8 a month. Club B: £12 a month. When is A cheaper in total?', a: 'From month 8' },
        { q: 'A candle is 18 cm tall after 2 hours and 12 cm after 4. How tall at first?', a: '24 cm' },
      ],
    },
    notes: 'The slip to expect is swapping m and c. Ask two questions of every story: "what is there when x is 0?" and "what changes each time x goes up by 1?" Insist on units: £7 for each hour, not £7.',
  },
  {
    title: 'Mixed practice: a ramp to the door',
    skills: 'mixed',
    can: [1, 2, 3, 4, 5],
    hook: {
      ask: 'Three steps go up to a door. Each is 17 cm high. A builder is asked for a wheelchair ramp that goes up no more than 1 cm for every 12 cm along. How far out from the door must it start?',
      options: ['About 2 metres', 'About 4 metres', 'More than 6 metres'],
      payoff: 'More than 6 metres. The rise is 3 × 17 = 51 cm. The gradient can be 1/12 at most, so the run is at least 51 × 12 = 612 cm, or 6.12 metres. That is longer than most cars. It is why a long ramp often turns back on itself. A gentle gradient needs a lot of room.',
    },
    deeper: {
      q: 'A square has corners (1, 1), (5, 3), (3, 7) and (−1, 5). Find the gradient of each side. Multiply the gradients of two sides that meet. Try another tilted square. What do you notice, and why?',
      a: 'The gradients are 1/2, −2, 1/2 and −2. Sides that meet multiply to −1, and this is true of every tilted square. One side goes 4 along and 2 up. Turn it through a right angle and it goes 2 back and 4 up. Rise and run swap places and one changes sign, so 2/4 becomes −4/2.',
    },
    notes: 'In question 32, find the gradient first, then walk back from (2, 7) to the y-axis. In question 33, find how much leaves each minute, then work out how much there was at the start. For question 34, write the two gradients as decimals: they are close, but not equal. Draw it on squared paper and cut it out.',
  },
];
