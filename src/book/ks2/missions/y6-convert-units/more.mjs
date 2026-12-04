// "I want to know more" panel for Converting measures (docs/extension-plan.md). Optional; nothing here is needed to pass the mission.
export const MORE = {
  wonder: `<p>I wonder why the metric system uses 10, 100 and 1000 so much. Historians think it began in France, a couple of hundred years ago. Before that, different towns often had different units, which made trading hard. A system built on tens makes changing units as easy as moving the decimal point.</p>`,
  next: {
    'y6-measure-problems': `you will use converting to solve problems with several steps.`,
  },
  ks3: [
    { id: 'y7-units-measures', why: `you will convert between units with confidence.` },
    { id: 'y8-compound-units', why: `you will meet units made from two others, such as kilometres per hour.` },
  ],
  everyday: [
    { where: `Road signs`, note: `In the UK, road signs show miles. In many other countries they show kilometres.` },
    { where: `Running`, note: `A race might be 5 km, but a runner may also say how many miles that is.` },
  ],
  puzzle: {
    q: `<p>Here are two quick rules: 3 miles is about 5 km, and 5 miles is about 8 km. Use them to find about how many kilometres are in 8 miles, and then in 13 miles. Look at all the numbers you have used. What do you notice?</p>`,
    hint: `<p>Can you split 8 miles into two distances that you already know? Then try to split 13 miles in the same way.</p>`,
    a: `<p>8 miles is 5 miles + 3 miles, so it is about 8 km + 5 km = 13 km. 13 miles is 8 miles + 5 miles, so it is about 13 km + 8 km = 21 km.</p><p>The numbers 3, 5, 8, 13 and 21 each come from adding the two before. This is a handy way to estimate, and it works well for quick checks. It gives close answers, not exact ones.</p>`,
  },
};
