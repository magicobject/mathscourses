// "I want to know more" panel for Fractions that are the same size (docs/extension-plan.md). Optional; nothing here is needed to pass the mission.
export const MORE = {
  wonder: `<p>I wonder how many names one amount can have. Half a pizza is {frac:1/2}. It is also {frac:2/4} and {frac:3/6}. These are different names for the same amount. Only the number of cuts has changed.</p>`,
  next: {
    'y3-fractions-add-sub': `you will add and take away fractions with the same denominator.`,
    'y3-fractions-compare': `you will decide which fraction is bigger.`,
    'y4-equivalent': `you will find more fractions that are the same size.`,
  },
  ks3: [
    { id: 'y7-fractions-equiv', why: `you will use equivalent fractions to work with fractions of every kind.` },
  ],
  everyday: [
    { where: `Clocks`, note: `Quarter past means the minute hand has gone {frac:1/4} of the way round the clock.` },
    { where: `Measuring jugs`, note: `Half a litre and {frac:5/10} of a litre are the same amount.` },
  ],
  puzzle: {
    q: `<p>The 12 numbers on a clock face cut the circle into 12 equal parts. The minute hand starts at the 12 and turns clockwise. When it points at the 3, it has gone {frac:3/12} of the way round. That is the same as {frac:1/4}. Now think about the other numbers from 1 to 11. Which of them can be written as a simpler fraction? Which can only be written as twelfths?</p>`,
    hint: `<p>Write each number as twelfths first. Then look for a way to group the twelfths into equal bigger parts, such as sixths, quarters, thirds or halves.</p>`,
    a: `<p>Written as twelfths, the minute hand has gone {frac:2/12} at the 2, which is {frac:1/6}. At the 4 it is {frac:4/12}, which is {frac:1/3}. At the 6 it is {frac:6/12}, which is {frac:1/2}. At the 8 it is {frac:8/12}, which is {frac:2/3}. At the 9 it is {frac:9/12}, which is {frac:3/4}. At the 10 it is {frac:10/12}, which is {frac:5/6}. The numbers 1, 5, 7 and 11 can only be written as twelfths: {frac:1/12}, {frac:5/12}, {frac:7/12} and {frac:11/12}. No simpler fraction is the same size.</p>`,
  },
};
