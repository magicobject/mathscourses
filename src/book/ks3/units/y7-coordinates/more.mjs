// "I want to know more" panel for this unit (plan: docs/extension-plan.md).
export const MORE = {
  deeper: `<p>Pairs of coordinates are often called Cartesian coordinates, after the French thinker Ren&eacute; Descartes, who lived from 1596 to 1650. His big idea was to link shapes and numbers, so that a point on a grid is a pair of numbers.</p>
<p>A line on a grid is a pattern of points. Every point on a vertical line has the same x-coordinate. For example, {nb:(3, 1)}, {nb:(3, 5)} and {nb:(3, &minus;2)} all sit on the line {nb:x = 3}.</p>
<p>The {term:midpoint|midpoint} of two points is the mean of their x-coordinates and the mean of their y-coordinates. A grid with a third number can describe a point in space, with a height as well as a place on the map.</p>`,
  next: {
    'y8-straight-line-graphs': 'it draws a line from a rule, by finding points that fit the rule.',
    'y8-transformations': 'it moves shapes on the grid by changing their coordinates.',
    'y8-scatter': 'it plots pairs of measurements as points to see if they are linked.',
  },
  gcse: [
    { id: 'coordinates-graphs', why: 'GCSE draws and uses graphs of many kinds, using the same grid.' },
  ],
  subjects: [
    { subject: 'Geography', note: 'Latitude and longitude are a pair of numbers that give any place on Earth, and map grid references work in a similar way.' },
    { subject: 'Games', note: 'A chess square such as e4 is named by a letter and a number, in a way that is a lot like coordinates.' },
    { subject: 'Computing', note: 'Every pixel on a screen has a pair of numbers that say where it is.' },
  ],
  puzzle: {
    q: `<p>Find six points whose x-coordinate and y-coordinate add up to 6. Include one point with a negative coordinate and one with a decimal. Plot them. What do you notice? Where does the pattern cross the two axes?</p>`,
    hint: 'Start with (0, 6) and (6, 0), then try x = 1, 2, 3. What is y each time?',
    a: `Some points are (0, 6), (1, 5), (2, 4), (3, 3), (4, 2), (5, 1), (6, 0), (7, &minus;1) and (2.5, 3.5). They all lie on one straight line that slopes down as you go right. It crosses the x-axis at (6, 0) and the y-axis at (0, 6). Every point on the line has an x and a y that add up to 6, and every other point does not.`,
  },
};
