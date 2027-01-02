// Teacher lesson plans for this unit: the hand-written parts only. The rest is generated from page.html.
// Fields and rules: docs/ks3-lesson-plans-plan.md. Every number here goes through the maths accuracy gate.
export const LESSONS = [
  {
    title: 'The line that was rubbed out',
    skills: [1, 2],
    can: [1, 2],
    hook: {
      ask: 'A straight line was drawn on a grid, then rubbed out. All that is left is one point on it, (10, 32), and a note: "up 3 for every 1 across". How many different lines could it have been?',
      options: ['1', '2', 'Too many to count'],
      payoff: 'Just 1. Start at (10, 32) and walk back 10 squares. Each step drops 3, so you go down 30 and reach the y-axis at (0, 2). The line is y = 3x + 2. A point alone leaves too many lines to count, and so does a gradient alone. Together they leave exactly one.',
    },
    activity: {
      title: 'who is on my line?',
      steps: [
        'Everyone secretly writes down a point, using whole numbers from 0 to 5.',
        'Call out "gradient 1". Each find the equation of the line with gradient 1 through your own point.',
        'Find everyone with the same equation. Then call "gradient 2" and regroup. Who is still with you?',
      ],
      listen: 'the value of c, not the point, decides the group. With gradient 1, (1, 3) and (3, 5) both give c = 2, so they share y = x + 2. With gradient 2 they split up: c is 1 and −1.',
    },
    routes: {
      build: [
        { q: 'A line crosses the y-axis at (0, 4) and goes up 5 for every 1 across. Fill in y = □x + □.', a: 'y = 5x + 4' },
        { q: 'Gradient 2, through (5, 17). So 17 = 10 + c. Find c, then write the equation.', a: 'c = 7, so y = 2x + 7' },
        { q: 'Gradient −3, through (1, 6). So 6 = −3 + c. Write the equation.', a: 'c = 9, so y = −3x + 9' },
      ],
      use: [
        { q: 'A line goes through (0, 1) and (2, 13). Write its equation.', a: 'y = 6x + 1' },
        { q: 'A line has gradient 4 and passes through (5, 12). Write its equation.', a: 'y = 4x − 8' },
        { q: 'A line has gradient −5 and passes through (2, 3). Write its equation.', a: 'y = −5x + 13' },
      ],
      stretch: [
        { q: 'The line y = □x − 7 passes through (4, 13). What is the missing number?', a: '5' },
        { q: 'A line has gradient 1/2 and passes through (8, 3). Where does it cross each axis?', a: '(0, −1) and (2, 0)' },
        { q: 'Write three lines through (2, 10). What is true of m and c every time?', a: 'For example, y = x + 8, y = 3x + 4 and y = 5x. 2m + c is always 10' },
      ],
    },
    notes: 'The slip to expect is writing the y-coordinate of the point as c. Ask "is that point on the y-axis?" If it is not, there is still work to do. Put the point back into the finished equation as a check: both sides must match.',
  },
  {
    title: 'The square that came from nowhere',
    skills: [3, 4],
    can: [3, 4],
    hook: {
      ask: 'Cut an 8 by 8 square of card into four pieces. Move them round and they seem to make a 13 by 5 rectangle. 64 squares, then 65! Where did the extra square come from?',
      options: ['Cutting card adds area', 'The pieces do not quite fit', 'The square was never 64'],
      payoff: 'The pieces do not quite fit. The slanting cut looks like one straight line from (0, 0) through (8, 3) to (13, 5). Check the gradients. From (0, 0) to (8, 3) it is 3/8 = 0.375. From (8, 3) to (13, 5) it is 2/5 = 0.4. So it bends, and leaves a long, thin gap with an area of exactly 1 square.',
    },
    activity: {
      title: 'two questions only',
      steps: [
        'Secretly write a line y = mx + c, with m and c whole numbers from −5 to 5.',
        'Your partner names two x-values, and you give the y-value for each. Nothing else!',
        'Your partner says your equation, then one parallel to it. Swap. Which x-values are best to ask for?',
      ],
      listen: 'two points are enough to fix a line. For y = 4x − 3, asking for 0 and 1 gives −3 and 1: the first is c and the change is m.',
    },
    routes: {
      build: [
        { q: 'Through (1, 7) and (3, 17): rise 10, run 2. So 7 = 5 + c. Write the equation.', a: 'y = 5x + 2' },
        { q: 'Through (2, 1) and (6, 13): rise 12, run 4. So 1 = 6 + c. Write the equation.', a: 'y = 3x − 5' },
        { q: 'Parallel to y = 6x + 2, through (1, 10). So 10 = 6 + c. Write the equation.', a: 'y = 6x + 4' },
      ],
      use: [
        { q: 'Find the equation of the line through (2, 3) and (7, 23).', a: 'y = 4x − 5' },
        { q: 'Find the equation of the line through (1, 9) and (4, −3).', a: 'y = −4x + 13' },
        { q: 'Which line is parallel to y = −3x + 1 and passes through (2, 8)?', a: 'y = −3x + 14' },
      ],
      stretch: [
        { q: 'Three of (1, 5), (3, 11), (4, 13) and (6, 20) are on one line. Which is not?', a: '(4, 13): the line is y = 3x + 2' },
        { q: 'Join (0, 1), (4, 3), (6, 8), (2, 6) in order. Is it a parallelogram? Use gradients.', a: 'Yes: opposite sides have gradients 1/2 and 1/2, 5/2 and 5/2' },
        { q: 'A line is parallel to y = 2x + 3 and crosses the x-axis at (5, 0). Find its equation.', a: 'y = 2x − 10' },
      ],
    },
    notes: 'The slip to expect is run over rise, or taking the points in one order for the rise and the other order for the run. Write one point under the other and subtract the same way both times. The second point is a free check, so use it every time.',
  },
  {
    title: 'A start and a steady rate',
    skills: [5],
    can: [5],
    hook: {
      ask: 'The lights go out, and somebody lights a new candle, 26 cm tall. At 9 pm it is 14 cm tall. At 11 pm it is 8 cm tall. When did the lights go out?',
      options: ['3 pm', '5 pm', '7 pm'],
      payoff: '5 pm. Use the points (9, 14) and (11, 8). The height falls 6 cm in 2 hours, so the gradient is −3: it loses 3 cm an hour. Then 14 = −27 + c gives c = 41, so H = −3t + 41. Put in H = 26: 3t = 15, so t = 5. Check: 4 hours at 3 cm an hour is 12 cm, and 26 − 12 = 14.',
    },
    activity: {
      title: 'tell me the story',
      steps: [
        'In pairs, invent a story with a start and a steady rate, up or down. Write its formula in secret.',
        'Give another pair two readings from your story. Neither may be the start.',
        'They find your formula, then tell the story back: the start and the rate.',
        'Together, decide when the story must stop.',
      ],
      listen: 'the rate said with its units, and the start found by working back. A tank with 44 litres after 4 minutes and 29 litres after 9 minutes loses 3 litres a minute. It held 56 at the start.',
    },
    routes: {
      build: [
        { q: 'A 24 litre tank loses 2 litres an hour: V = 24 − 2t. Put t = 5. What is left?', a: '14 litres' },
        { q: 'A taxi is £9 for 2 miles and £17 for 6. That is £8 for 4 more miles. What is the price a mile?', a: '£2' },
        { q: 'A hall costs 15h + 40 pounds for h hours. What is the fixed fee?', a: '£40' },
      ],
      use: [
        { q: 'A bath holds 30 litres after 1 minute and 72 after 4. Write a formula for V litres at t minutes.', a: 'V = 14t + 16' },
        { q: 'A battery is at 80% after 2 hours and 56% after 5. Write a formula for P after h hours.', a: 'P = −8h + 96' },
        { q: 'n printed T-shirts cost C = 12n + 30 pounds. What does the 30 mean?', a: 'A fixed charge of £30, however many you buy' },
      ],
      stretch: [
        { q: 'An icicle melts steadily. It is 18 cm long after 2 hours and 12 cm after 6. When is it gone?', a: 'After 14 hours: it starts at 21 cm and loses 1.5 cm an hour' },
        { q: 'Gym A costs £30 to join, then £4 a visit. Gym B is £6 a visit. When is A cheaper?', a: 'For more than 15 visits' },
        { q: 'Make up a story for P = 50 − 4t. Which values of t make sense?', a: 'For example, a 50 litre tank losing 4 litres a minute: 0 to 12.5' },
      ],
    },
    notes: 'The slip to expect is reading the first value given as the start. Ask "what was there at zero?" Always ask for the units of the gradient, such as litres for each minute.',
  },
  {
    title: 'Mixed practice: pick a number, draw a line',
    skills: 'mixed',
    can: [1, 2, 3, 4, 5],
    hook: {
      ask: 'Everyone picks a number and uses it twice: as the gradient and as the y-intercept. Pick 3, and your line is y = 3x + 3. Put the whole class on one grid. What do you see?',
      options: ['The lines are all parallel', 'They all pass through one point', 'No pattern at all'],
      payoff: 'They all pass through one point: (−1, 0). Put x = −1 into y = mx + m and you get −m + m = 0, whatever m is. So nobody can pick a number that misses it. Negative numbers, fractions and even 0 all work.',
    },
    deeper: {
      q: 'This time the y-intercept is double the gradient, as in y = 5x + 10. Where do all those lines meet? Then find a rule for c that makes every line pass through (4, 1).',
      a: 'They meet at (−2, 0), because −2m + 2m = 0. For (4, 1) you need 1 = 4m + c, so c = 1 − 4m. For example, m = 2 gives y = 2x − 7 and m = −1 gives y = −x + 5.',
    },
    notes: 'In question 31, ask for a line with a negative gradient that starts below 0. In question 33, write a formula for each plant before anything else. In question 34, sketch the beam and try a = 4 first: what gradient does it need, and where does it cross the y-axis? Then try a = 5, and keep a neat list.',
  },
];
