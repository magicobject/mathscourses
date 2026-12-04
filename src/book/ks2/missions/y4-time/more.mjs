// "I want to know more" panel for 12-hour and 24-hour clocks (docs/extension-plan.md). Optional; nothing here is needed to pass the mission.
export const MORE = {
  wonder: `<p>I wonder why timetables use the 24-hour clock. A time such as 15:30 can only mean half past three in the afternoon, so nobody needs to add a.m. or p.m. to be sure. That keeps train and bus times short and clear.</p>`,
  next: {
    'y5-time-money': `you will solve problems with time and with money.`,
  },
  ks3: [
    { id: 'y7-units-measures', why: `you will do time calculations in 12-hour and 24-hour clocks, and change between units.` },
  ],
  everyday: [
    { where: `Travel`, note: `Train and plane times are often given in the 24-hour clock, so a train at 18:05 leaves in the evening.` },
    { where: `Gadgets`, note: `Many phones and watches can be switched between the 12-hour clock and the 24-hour clock.` },
  ],
  puzzle: {
    q: `<p>A clock strikes 3 times at 3 o&rsquo;clock. From the start of the first strike to the start of the last strike takes 6 seconds. The gaps between the strikes are all the same length. How long does it take from the start of the first strike to the start of the last strike when the clock strikes 6 times at 6 o&rsquo;clock?</p>`,
    hint: `<p>Draw a dot for each strike. How many gaps are there between 3 dots? How many gaps are there between 6 dots?</p>`,
    a: `<p>Between 3 strikes there are only 2 gaps. The 2 gaps take 6 seconds, so each gap takes 3 seconds. Between 6 strikes there are 5 gaps, and 5 &times; 3 = 15 seconds. The answer is not 12 seconds, because the time depends on the gaps between the strikes and not on the number of strikes.</p>`,
  },
};
