// Teacher lesson plans for this unit: the hand-written parts only. The rest is generated from page.html.
// Fields and rules: docs/ks3-lesson-plans-plan.md. Every number here goes through the maths accuracy gate.
export const LESSONS = [
  {
    title: 'Typical, and how spread out?',
    skills: [1, 2],
    can: [1, 2],
    hook: {
      ask: 'A river has a mean depth of 1 metre. You are 1.5 metres tall and cannot swim. Is it safe to walk across?',
      options: ['Yes: it is only up to your waist', 'No: every river is deeper than that', 'You cannot tell from the mean'],
      payoff: 'You cannot tell from the mean. The depths along your path could be 0.9, 1, 1, 1 and 1.1 metres. They could also be 0.3, 0.4, 0.5, 0.8 and 3 metres. Both have a mean of 1, but the ranges are 0.2 and 2.7. An average needs a measure of spread beside it.',
    },
    activity: {
      title: 'steady hands',
      kit: 'a ruler each',
      steps: [
        'With no ruler, draw five lines that you think are 10 cm long. Do not measure yet.',
        'Measure them to the nearest millimetre. Find the mean and the range.',
        'In pairs, decide: who was closer to 10 cm on average, and who was more consistent?',
      ],
      listen: 'these are two different questions. Lines of 7.9, 8, 8, 8 and 8.1 cm are very consistent, but 2 cm short on average. Push for a full sentence with a reason.',
    },
    routes: {
      build: [
        { q: 'Two teams have mean 24. The ranges are 5 and 13. Which is more consistent?', a: 'The team with range 5' },
        { q: 'Times of 7, 9, 12 and 16 add up to 44. Find the mean and the range.', a: '11 and 9' },
        { q: 'A class is 25 up to 45, with frequency 6. 70 ÷ 2 is the middle. Where is its point?', a: '35 across, 6 up' },
      ],
      use: [
        { q: 'Compare A: 5, 8, 8, 11 with B: 2, 7, 10, 13.', a: 'Both have mean 8. A is more consistent: range 6, not 11' },
        { q: 'Points are at (10, 4), (30, 9) and (50, 7). Which is the modal class?', a: '20 up to 40' },
        { q: 'Runner P: mean 14.2 s, range 0.4 s. Q: mean 13.8 s, range 1.9 s. Compare them.', a: 'Q is faster on average. P is steadier' },
      ],
      stretch: [
        { q: 'Every score in a set is doubled. What happens to the mean and the range?', a: 'Both double' },
        { q: 'Find five numbers with mean 10 and range 12, but a median that is not 10.', a: 'For example, 4, 7, 11, 12, 16' },
        { q: 'Two polygons match, but one is twice as high everywhere. What is the same?', a: 'Estimated mean and spread. It has twice the values' },
      ],
    },
    notes: 'The slip to expect is "the range is bigger, so it is better". Ask "what does that mean for the trains?" A comparison needs two sentences in words from the story: one about the average, one about the spread.',
  },
  {
    title: 'Two posters, one school',
    skills: [3, 4],
    can: [3, 4, 5],
    hook: {
      ask: 'A school\'s attendance went from 96% to 98%. Poster A shows two bars, and the second is twice as tall. Poster B shows two bars that look almost the same. Which poster has changed the numbers?',
      options: ['Poster A', 'Poster B', 'Neither'],
      payoff: 'Neither. Poster A starts its axis at 94%, so the bars are 2 and 4 high. Poster B starts at 0, so they are 96 and 98 high. Every number is true on both, but A makes a small change look huge. Always look at where the axis starts.',
    },
    activity: {
      title: 'spin doctors',
      steps: [
        'Park X had 210 visitors and Park Y had 230. One of you works for Park Y. Draw a bar chart that makes your park look far better. Every number must be true.',
        'The other works for Park X. Draw a chart that makes the parks look the same.',
        'Swap. Write down the trick, if there is one.',
      ],
      listen: 'start the axis at 200 and the bars are 10 and 30 high, so Y looks three times as tall. Start at 0 and they look close, which is fair. Ask "is it a lie if every number is true?"',
    },
    routes: {
      build: [
        { q: 'An axis starts at 40. Bars for 45 and 60 are 5 and 20 high. How many times as tall?', a: '4' },
        { q: '6, 7, 7, 8 and 52 add up to 80. Find the mean and the median.', a: '16 and 7' },
        { q: '12 of 72 people choose tea: 1/6. Find the angle on a pie chart.', a: '60°' },
      ],
      use: [
        { q: 'An axis starts at 70. How many times as tall does 84 look compared with 74?', a: '3.5' },
        { q: 'Ages at a party are 5, 5, 6, 6, 7 and 67. Which average is better, and why?', a: 'Median, 6: the mean is 16' },
        { q: 'A pie chart of 200 people has a slice of 54°. How many people is that?', a: '30' },
      ],
      stretch: [
        { q: 'Bars show 50 and 60. Where must the axis start for 60 to look 3 times as tall?', a: 'At 45: the bars are 5 and 15' },
        { q: 'Nine numbers have mean 10. One more makes the mean 15. What is it?', a: '60' },
        { q: 'Find five numbers with a mean that is twice the median.', a: 'For example, 2, 3, 5, 6, 34' },
      ],
    },
    notes: 'The slip to expect is dividing the values and not the heights drawn. Take the start of the axis off both first. With outliers, students may want to throw the value away. It is a real value unless there is a reason to doubt it, so keep it and choose the median.',
  },
  {
    title: 'Mixed practice: who do you send?',
    skills: 'mixed',
    can: [1, 2, 3, 4, 5],
    hook: {
      ask: 'In a long jump, only your best jump counts. Ana\'s last five were 5.9, 6.0, 6.0, 6.0 and 6.1 m. Bea\'s were 5.2, 5.4, 5.6, 6.3 and 6.5 m. You think it will take 6.4 m to win. Who do you send?',
      options: ['Ana', 'Bea', 'It makes no difference'],
      payoff: 'Bea. Ana has the better mean, 6.0 m against 5.8 m, and the smaller range, 0.2 m against 1.3 m. But nothing Ana has done is near 6.4 m, and Bea has passed it once. Here a big spread helps. If every jump counted, you would send Ana. "Better" depends on the question you are asking.',
    },
    deeper: {
      q: 'Five positive whole numbers have a mean of 8 and a median of 10. What is the biggest their range could be? What is the smallest?',
      a: 'Biggest 17: 1, 1, 10, 10, 18. Smallest 5: 5, 5, 10, 10, 10. The total is 40. The last two numbers must be at least 10 each, so the first two add up to 10 at most. For a big range, make everything except the largest as small as it can be. For a small range, make the two halves as level as you can.',
    },
    notes: 'For question 29, find the total of Instructor B\'s six classes before dividing. In question 28, multiply each class middle by its frequency first. In question 32, work out the percentage for each kind of shot, then the totals. Then ask who took more of the easy shots.',
  },
];
