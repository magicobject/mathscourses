// "I want to know more" panel for Averages and range (docs/extension-plan.md). Optional; nothing here is needed to pass the unit.
export const MORE = {
  deeper: `<p>The {term:mean} is a balance point. Put the numbers 2, 3 and 7 on a ruler as equal weights and the ruler balances at 4, which is their mean. The weights below 4 are 2 and 1 away, 3 in all. The weight above 4 is 3 away. The two sides match.</p>
<p>The mean is also a fair share. Start with 2, 3 and 7 counters in three piles. Move counters from the big pile to the small ones until all three piles match. Each pile ends up with 4.</p>
<p>The mean does not have to be a number that can really happen. The mean number of goals in a match might be 2.6, but no match has 2.6 goals.</p>`,
  next: {
    'y8-grouped-data': 'when data is sorted into groups you cannot find the exact mean, but you can estimate it.',
    'y9-statistics-compare': 'you will compare two sets of data using an average and the {term:range} together.',
  },
  gcse: [
    { id: 'averages', why: 'averages from frequency tables, and comparing two sets of data.' },
  ],
  subjects: [
    { subject: 'Science', note: 'Scientists repeat a measurement and take the mean, so that one odd reading matters less.' },
    { subject: 'Geography', note: 'The mean rainfall for each month shows which months of the year are wettest.' },
    { subject: 'PE', note: 'The mean number of points a player scores per game is one way to compare players.' },
  ],
  puzzle: {
    q: 'Find five whole numbers with a mean of 6, a median of 5 and a mode of 4. How many different sets can you find? There must be only one mode: the number 4 must appear more often than any other number.',
    hint: 'The five numbers add up to 30. Write them in order. The middle one is 5. The mode is 4, so 4 appears at least twice.',
    a: 'In order, the middle number is 5. The number 4 must appear at least twice, and it can only do that in the first two places, so the two smallest numbers are both 4. Now 4 + 4 + 5 = 13, so the two biggest numbers add up to 30 &minus; 13 = 17. If the fourth number were 5, then 5 would appear twice, the same as 4, and there would be two modes. So the fourth number is at least 6. The sets are 4, 4, 5, 6, 11 and 4, 4, 5, 7, 10 and 4, 4, 5, 8, 9. That makes 3 sets.',
  },
};
