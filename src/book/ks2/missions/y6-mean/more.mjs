// "I want to know more" panel for The mean (docs/extension-plan.md). Optional; nothing here is needed to pass the mission.
export const MORE = {
  wonder: `<p>I wonder why people say that the average family has 2.4 children. No family has 2.4 children. The mean is a fair share, worked out from all the numbers. It does not have to be a number that anyone in the group actually has.</p>`,
  ks3: [
    { id: 'y7-averages', why: `you will meet the median, mode and range, as well as the mean.` },
    { id: 'y7-data-charts', why: `you will use averages to compare sets of data.` },
  ],
  everyday: [
    { where: `Sport`, note: `A cricketer&rsquo;s batting average shows the mean number of runs scored each time they bat.` },
    { where: `Weather`, note: `The average temperature for a month is a mean of the temperatures taken each day.` },
  ],
  puzzle: {
    q: `<p>Five friends have these amounts of pocket money, in pounds: 2, 2, 3, 3 and 15. Find the mean. How many of the friends have less than the mean? Is the mean a good way to describe what a typical friend has here?</p>`,
    hint: `<p>Add up all five amounts and share the total between five friends. Then look at each friend&rsquo;s amount and compare it with your mean.</p>`,
    a: `<p>The total is 2 + 2 + 3 + 3 + 15 = 25 pounds. The mean is 25 &divide; 5 = &pound;5.</p><p>Four of the five friends have less than &pound;5. Only one friend has more. The one big amount, &pound;15, pulls the mean up. So in this group the mean is not a good picture of what a typical friend has. It is worth looking at the numbers, as well as the mean.</p>`,
  },
};
