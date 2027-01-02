// Teacher lesson plans for this unit: the hand-written parts only. The rest is generated from page.html.
// Fields and rules: docs/ks3-lesson-plans-plan.md. Every number here goes through the maths accuracy gate.
export const LESSONS = [
  {
    title: 'Hit or miss?',
    skills: [1, 2],
    can: [1, 2, 5],
    hook: {
      ask: 'Imagine squared paper that goes on for ever. You draw a straight line across it, for ever in both directions. Could the line miss every point where the grid lines cross?',
      options: ['No, it must hit one in the end', 'Yes, it could miss them all'],
      payoff: 'Yes, it could miss them all. Make a table for y = x + 1/2. When x is a whole number, y is always halfway between two whole numbers: 1/2, 1 1/2, 2 1/2 and so on, for ever. So x and y are never both whole, and the line never goes through a crossing point. Can you find another line that misses?',
    },
    activity: {
      title: 'crack my rule',
      steps: [
        'In secret, write a rule such as y = 3x + 4. Use whole numbers from 1 to 5 for both the multiplier and the number added.',
        'Your partner gives you a value of x. You say only the value of y. How many goes do they need to find the rule?',
        'Swap. Then plan together: what is the fewest goes that always works?',
      ],
      listen: 'two goes always work. x = 0 gives the number added, and x = 1 shows how far y goes up. A very clever caller needs one: x = 10 gives 34 for y = 3x + 4, and the two digits are the rule.',
    },
    routes: {
      build: [
        { q: 'y = 4x − 5. When x = −2, 4 × (−2) = −8. Now take away 5.', a: '−13' },
        { q: 'y = 2x + 7. When x = −1, y = −2 + 7 = 5. Find y when x = 0 and x = 1.', a: '7 and 9' },
        { q: 'Is (4, 16) on the line y = 3x + 5? 3 × 4 = 12. Now add 5.', a: 'No: y is 17 there' },
      ],
      use: [
        { q: 'y = 6x − 1. Find y when x is −1, 0, 1 and 2.', a: '−7, −1, 5 and 11' },
        { q: 'y = 8 − 2x. Find y when x = −3.', a: '14' },
        { q: 'Which point is on the line y = 4x + 2: (3, 14) or (5, 20)?', a: '(3, 14)' },
      ],
      stretch: [
        { q: 'One point on the line y = 5x − 4 has x and y the same. Which point?', a: '(1, 1)' },
        { q: '(1, 4), (2, 6), (3, 9), (4, 10). All but one are on the same line. Put the wrong one right.', a: '(3, 9) should be (3, 8)' },
        { q: 'The line y = □x + 3 goes through (−2, −7). What is the missing number?', a: '5' },
      ],
    },
    notes: 'The slip to expect is a negative x: 3 × (−2) written as 6. Look down the y-values: they should go up or down in equal steps, so one wrong value stands out. Two points are enough to draw a line, but a third one checks it.',
  },
  {
    title: 'Straight or bent?',
    skills: [3, 4],
    can: [3, 4],
    hook: {
      ask: 'Number both axes from 0 to 10. With a ruler, join 10 on the y-axis to 1 on the x-axis. Then join 9 to 2, 8 to 3, and so on, down to 1 to 10. What does the outer edge of your ten lines look like?',
      options: ['A straight line', 'A sharp corner', 'A smooth curve'],
      payoff: 'A smooth curve. Every line you draw is straight. But each new line is less steep than the one before, so the edge keeps bending. If you look closely, it is made of short straight pieces. A real curve, such as y = x², changes its steepness all the time.',
    },
    activity: {
      title: 'be the graph',
      steps: [
        'Stand up. Your arms are the graph. Show y = 3, then x = 2, then y = 4x, then y = x².',
        'In pairs, take turns to call an equation. Your partner makes the shape and says why.',
        'Invent an equation that looks as if it gives a curve but does not.',
      ],
      listen: 'y = 3 is arms straight out, because every y is the same. x = 2 is straight up and down. y = 4x slopes up, and y = x² is a U shape. A good trick is y = x² − x² + 2, which is only y = 2.',
    },
    routes: {
      build: [
        { q: '(−3, 4) and (−3, 8) have the same x-coordinate. Write the equation of the line.', a: 'x = −3' },
        { q: 'A horizontal line goes through (5, −6). Every y is the same. Write its equation.', a: 'y = −6' },
        { q: 'y = x² + 5 gives 5, 6, 9, 14 when x is 0, 1, 2, 3. Are the steps equal?', a: 'No: 1, 3, 5, so it is a curve' },
      ],
      use: [
        { q: 'Where do the lines x = −2 and y = 8 cross?', a: '(−2, 8)' },
        { q: 'Write the equation of the line through (−4, 1) and (6, 1).', a: 'y = 1' },
        { q: 'Which are straight lines: y = 7 − 4x, y = x² − 7, y = x/3, y = 6/x?', a: 'y = 7 − 4x and y = x/3' },
      ],
      stretch: [
        { q: 'Three sides of a square are on x = 1, x = 6 and y = −2. Where could the fourth be?', a: 'y = 3 or y = −7' },
        { q: 'The lines x = 4, y = 0 and y = 2x make a triangle. Find its area.', a: '16 square units' },
        { q: 'x is 1, 3, 4, 8 and y is 5, 9, 11, 19. Do the points make a straight line?', a: 'Yes: they all fit y = 2x + 3' },
      ],
    },
    notes: 'The slip to expect is drawing y = 5 as a vertical line. Ask for three points with y-coordinate 5. In the last Stretch it question the steps in x are not equal, so the steps in y are not either. Ask how much y goes up for each 1 along.',
  },
  {
    title: 'Mixed practice: corner to corner',
    skills: 'mixed',
    can: [1, 2, 3, 4, 5],
    hook: {
      ask: 'On squared paper, draw a rectangle 9 squares wide and 6 squares high. Draw a straight line from one corner to the opposite corner. How many squares does the line go through?',
      options: ['9', '12', '14', '15'],
      payoff: '12. The line enters a new square each time it crosses a grid line. It crosses 8 lines going up and 5 going across, so it looks like 1 + 8 + 5 = 14. But at (3, 2) and (6, 4) it goes through a grid point, and crosses two lines at once. That takes off 2. On this line y is always 2/3 of x, so y is a whole number only when x is a multiple of 3.',
    },
    deeper: {
      q: 'In question 31 you counted points on a line where x and y are whole numbers and neither is negative. Do the same for 3x + 4y = 61. Then find out why 6x + 4y = 61 has none at all.',
      a: '3x + 4y = 61 has five: (3, 13), (7, 10), (11, 7), (15, 4) and (19, 1). Each step is 4 along and 3 down, because 3 more lots of 4 balance 4 lots of 3. For 6x + 4y = 61, 6x and 4y are both even when x and y are whole. An even total can never be 61.',
    },
    notes: 'For question 21, put both numbers from the point into the equation, then solve for c. In question 29, every point on x = 4 has the same x, so there is only y to find. For question 30, a table for n = 0, 1, 2, 3 and so on is enough. In question 31, start with x = 0 and look for the pattern.',
  },
];
