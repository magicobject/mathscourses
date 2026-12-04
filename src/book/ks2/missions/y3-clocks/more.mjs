// "I want to know more" panel for Telling the time (docs/extension-plan.md). Optional; nothing here is needed to pass the mission.
export const MORE = {
  wonder: `<p>I wonder what a clock shows at midnight. Both hands point at the 12. They do the same at noon. One is the middle of the night and the other is the middle of the day, so we use a.m. and p.m. to tell them apart.</p>`,
  next: {
    'y3-time-units': `you will learn about seconds, minutes, days and years.`,
    'y4-time': `you will read the 12-hour and 24-hour clocks.`,
  },
  everyday: [
    { where: `Alarm clocks`, note: `An alarm set for 7:30 a.m. rings in the morning, and 7:30 p.m. is in the evening.` },
    { where: `Timetables`, note: `A bus timetable tells you which minute to be at the bus stand.` },
  ],
  puzzle: {
    q: `<p>A digital clock shows 1:01. Read the digits without the colon: 1, 0, 1. They read the same forwards and backwards. How many times between 1:00 and 1:59 show digits that read the same both ways? Then find the only time between 12:00 and 12:59 that does.</p>`,
    hint: `<p>The first digit is 1, so the last digit must be 1 as well. What can the middle digit be?</p>`,
    a: `<p>There are 6 times: 1:01, 1:11, 1:21, 1:31, 1:41 and 1:51. The digits are 1, then a middle digit, then 1. The middle digit can be 0, 1, 2, 3, 4 or 5, because the tens of minutes on a clock is never more than 5. Between 12:00 and 12:59 the digits are 1, 2 and then two more. To read the same backwards, the last digit must be 1 and the third digit must be 2. The only time is 12:21.</p>`,
  },
};
