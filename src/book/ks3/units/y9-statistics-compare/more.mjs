// "I want to know more" panel for Comparing distributions (docs/extension-plan.md). Optional; nothing here is needed to pass the unit.
export const MORE = {
  deeper: `<p>The word &quot;average&quot; can mean the mean, the median or the mode, and a writer can pick the one that suits the story. Five people in a small firm earn, in thousands of pounds a year, 18, 19, 20, 21 and 122. The total is 200, so the mean is {nb:200 &divide; 5 = 40}. The median is 20. A headline could say that the average pay is &pound;40 thousand, and that is true, but four of the five people earn about half that. Asking which average is used is the first step in reading a statistic.</p>
<p>The range has a weakness as well: it uses only the smallest and largest values, so one extreme value changes it a great deal. At GCSE you meet a spread called the interquartile range, which is much less affected by one extreme value.</p>`,
  next: {
    'y9-ready-gcse': 'a short check of the whole of Years 7 to 9 shows which topics to look at again before the GCSE course.',
  },
  gcse: [
    { id: 'averages', why: 'you will find means and medians from tables, and compare data using an average and a spread.' },
    { id: 'histograms-cumulative-frequency', why: 'you will draw and read charts of grouped data, and use them to estimate the median and the spread.' },
  ],
  subjects: [
    { subject: 'Sport', note: 'Two bowlers can have the same mean score, but one is more consistent. The one whose results are closer together has the smaller spread.' },
    { subject: 'Geography', note: 'Two cities can have the same mean yearly temperature while one has a much bigger range between its hottest and coldest months. Comparing both numbers tells you more than either alone.' },
    { subject: 'Science', note: 'When an experiment is repeated, the mean gives a good estimate and the spread shows how reliable it is. Results that are close together suggest a careful measurement.' },
  ],
  puzzle: {
    q: 'Find five whole numbers that have a median of 5, a mean of 6, a mode of 4 (and no other mode) and a range of 7. How do you know there is only one answer?',
    hint: 'Write the five numbers in order, smallest first. The median is the middle one. A mode needs a value that appears more than once, so decide where the repeated numbers must be.',
    a: 'In order the numbers are a, b, c, d, e, and the median is {nb:c = 5}. The mean is 6, so the total is {nb:5 &times; 6 = 30}. The mode is 4, so 4 must appear at least twice. The numbers before the median are no bigger than 5 and the numbers after it are no smaller, so the two 4s must be a and b. Then {nb:a + b + c = 13}, and {nb:d + e = 17}. The range is 7, so {nb:e = 4 + 7 = 11} and {nb:d = 17 &minus; 11 = 6}. The numbers are 4, 4, 5, 6, 11. Check: the median is 5, the total is 30, the mode is 4 and the range is {nb:11 &minus; 4 = 7}. There is only one answer because each step was forced.',
  },
};
