// "I want to know more" panel for Seconds, minutes, days and years (docs/extension-plan.md). Optional; nothing here is needed to pass the mission.
export const MORE = {
  wonder: `<p>I wonder why we need a leap year. The Earth takes a little more than 365 days to go once round the Sun. A leap year adds 1 extra day, 29 February, to keep the calendar in step with the seasons.</p>`,
  next: {
    'y4-convert-units': `you will change between hours, minutes and seconds, and between other units.`,
  },
  everyday: [
    { where: `Holidays`, note: `To count the nights of a holiday, you count the days between two dates.` },
    { where: `Cooking`, note: `A kitchen timer counts minutes and seconds.` },
  ],
  puzzle: {
    q: `<p>Pick any 3 months in a row. They can go over the new year, such as November, December and January. Count the days in them. Use a year that is not a leap year, so February has 28 days. Which 3 months in a row have the fewest days? Which have the most?</p>`,
    hint: `<p>Only one month has fewer than 30 days. The group with the fewest days must include that month. Try the three groups that include it.</p>`,
    a: `<p>The fewest is 89 days, for February, March and April: 28 + 31 + 30 = 89. The other groups with February have 90 days each: December, January and February is 31 + 31 + 28, and January, February and March is 31 + 28 + 31. The most is 92 days. Several groups give 92, such as July, August and September: 31 + 31 + 30 = 92.</p>`,
  },
};
