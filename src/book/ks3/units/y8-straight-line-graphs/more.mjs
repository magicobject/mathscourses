// "I want to know more" panel for Straight-line graphs (docs/extension-plan.md). Optional; nothing here is needed to pass the unit.
export const MORE = {
  deeper: `<p>Why is the graph straight? Look at the table for y = 4x &minus; 1. When x is 0, 1, 2 and 3, y is &minus;1, 3, 7 and 11. Every time x goes up by 1, y goes up by the same amount, 4. Equal steps along give equal steps up, and that is what makes a straight line. If the steps up changed, the graph would bend.</p>
<p>A {term:linear-function} can be drawn for every number x, including fractions and negative numbers. The line goes on for ever in both directions. We draw only the piece we need.</p>`,
  next: {
    'y8-gradient-intercept': `the amount y goes up for each step along gets a name and a number, the {term:gradient}.`,
    'y8-direct-proportion': `a line that starts at the {term:origin} shows two quantities that grow together in the same ratio.`,
    'y8-real-graphs': `the same kind of line shows a journey, a price or a conversion.`,
    'y9-simultaneous': `the point where two lines cross is the one pair of values that fits both equations.`,
  },
  gcse: [
    { id: 'coordinates-graphs', why: `drawing lines quickly, finding the equation of a line, and spotting lines that never meet.` },
  ],
  subjects: [
    { subject: `Science`, note: `When you hang weights on a spring, the stretch is often in proportion to the weight. The points lie on a straight line, until the spring is stretched too far.` },
    { subject: `Computing`, note: `If a game character moves at a steady speed, its position is a start value plus the speed times the time. Plotted against time, that is a straight line.` },
    { subject: `Everyday life`, note: `A phone plan of 8 pounds a month plus 5 pence a minute gives a cost that is a straight line against minutes used.` },
  ],
  puzzle: {
    q: `Draw these lines on the same axes: y = x, y = 2x, y = 3x and y = &minus;x. What do they have in common, and what is different? Then draw y = x + 1, y = x + 2 and y = x &minus; 3. What do you notice this time? Where would y = 10x go?`,
    hint: `Make a small table of values for each line first. Look at what each line does at x = 0.`,
    a: `The first four lines all pass through the {term:origin}, (0, 0). The number in front of x makes the line steeper: y = 3x is steeper than y = 2x, which is steeper than y = x. The line y = &minus;x slopes downwards. The line y = 10x also passes through the origin and is very steep. The second group are {term:parallel} lines, because each goes up by 1 for every 1 along. They cross the y-axis at 1, 2 and &minus;3, which are the numbers added or taken away.`,
  },
};
