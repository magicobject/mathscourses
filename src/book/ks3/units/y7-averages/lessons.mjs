// Teacher lesson plans for this unit: the hand-written parts only. The rest is generated from page.html.
// Fields and rules: docs/ks3-lesson-plans-plan.md. Every number here goes through the maths accuracy gate.
export const LESSONS = [
  {
    title: 'One number for everyone',
    skills: [1, 2],
    can: [1, 2],
    hook: {
      ask: 'You want an average height for a class of 29, but you have time to measure only one person. Can it be done?',
      options: ['No, measure everyone', 'Yes, measure anyone', 'Yes, if you choose well'],
      payoff: 'Yes, if you choose well. Ask everyone to line up from shortest to tallest, then measure the 15th person. There are 14 people on each side, so that height is the median. The line does the work. Nobody else needs measuring.',
    },
    activity: {
      title: 'secret five',
      steps: [
        'Each write down five whole numbers from 1 to 10 in secret. One number must come up more often than any other.',
        'Tell your partner only the mode, the median and the range.',
        'Find five numbers that fit your partner’s clues. Do they have to be the same as the secret ones?',
      ],
      listen: 'put the median in the middle first, then use the mode, then the range. Different sets can fit the same clues. With mode 4, median 6 and range 5, both 4, 4, 6, 7, 9 and 4, 4, 6, 8, 9 work, so either one counts.',
    },
    routes: {
      build: [
        { q: 'Seven values in order: 2, 4, 4, 7, 9, 10, 13. Find the median, which is the fourth.', a: '7' },
        { q: 'The biggest of 23, 9, 31 and 14 is 31. The smallest is 9. Find the range.', a: '22' },
        { q: 'In order: 3, 6, 10, 15. The two in the middle are 6 and 10. Find the median.', a: '8' },
      ],
      use: [
        { q: 'Find the median of 17, 4, 25, 11, 8, 30.', a: '14' },
        { q: 'Find the range of 6.2, 4.9, 7.5 and 5.8.', a: '2.6' },
        { q: 'Find the mode, median and range of 6, 14, 2, 9, 2, 11, 8.', a: '2, 8 and 12' },
      ],
      stretch: [
        { q: 'These are in order: 4, 9, □, 15. The median is 11. Find the missing number.', a: '13' },
        { q: 'Which number can you add to 5, 6, 12, 16 so that the median does not change?', a: '9' },
        { q: 'Five whole numbers have one mode, 8, a median of 9 and a range of 3. Find them.', a: '8, 8, 9, 10, 11' },
      ],
    },
    notes: 'The slip to expect is taking the middle of an unsorted list. Have students cross off one value from each end of the ordered list until one or two are left. Count the values before and after sorting, as it is easy to lose one. The range is one number, not "from 2 to 14".',
  },
  {
    title: 'When one value shouts',
    skills: [3, 4],
    can: [3, 4, 5],
    hook: {
      ask: 'Nine people on a bus have £10 each. A tenth person gets on with £1,000,000. What is the average amount of money for the ten people now?',
      options: ['£10', 'About £100,000', 'It depends which average'],
      payoff: 'It depends which average. The mean is £1,000,090 ÷ 10 = £100,009. The median is still £10, and so is the mode. The mean shares out all the money, so one huge value pulls it up. Nine of the ten have £10, so £10 is the better picture here.',
    },
    activity: {
      title: 'level the towers',
      kit: 'cubes, counters or coins',
      steps: [
        'In threes, each build a tower of any height. Move cubes until all three are level. If you cannot, say why.',
        'Write down the three starting heights, their total and their mean. What do you notice?',
        'Build three towers with a mean of 5 and one outlier. What is the median?',
      ],
      listen: 'moving cubes never changes the total, so the level height is the mean. If the total is not a multiple of 3, the mean is not a whole number. One answer for the last step is 1, 1 and 13: the mean is 5 but the median is 1.',
    },
    routes: {
      build: [
        { q: '6, 11, 4 and 15 add up to 36. There are four values. Find the mean.', a: '9' },
        { q: 'Five values have a mean of 8, so they total 40. Four of them total 31. Find the fifth.', a: '9' },
        { q: '5, 5, 6, 8 and 41 add up to 65. Find the mean. Which value is the outlier?', a: '13; the outlier is 41' },
      ],
      use: [
        { q: 'Find the mean of 13, 8, 21, 10 and 18.', a: '14' },
        { q: 'Three friends have a mean age of 12. Two are 10 and 11. How old is the third?', a: '15' },
        { q: 'Times in seconds: 14, 13, 15, 16, 52. Find the mean and the median. Which is fairer?', a: '22 and 15: the median' },
      ],
      stretch: [
        { q: 'Six values have a mean of 10. Take one away and the mean is 9. Which went?', a: '15: 60 − 45' },
        { q: 'Four numbers have a mean of 9. Double each one, then add 1. What is the new mean?', a: '19' },
        { q: 'Five different whole numbers above 0 have a mean of 6. What is the biggest one could be?', a: '20, with 1, 2, 3 and 4' },
      ],
    },
    notes: 'The slip to expect is dividing by the wrong number of values, above all when one of them is 0. Count first. For a missing value, go through the total every time: mean × how many. An outlier is not always a mistake. Ask where it came from before leaving it out.',
  },
  {
    title: 'Mixed practice: better than average?',
    skills: 'mixed',
    can: [1, 2, 3, 4, 5],
    hook: {
      ask: 'Ten friends do a quiz. Nine of them say, "I scored more than the average." Can all nine be right?',
      options: ['Yes', 'No, at most five can'],
      payoff: 'Yes, if they use the mean. Say nine friends score 8 and one scores 0. The total is 72, so the mean is 7.2, and all nine beat it. With the median it is impossible: at most five of ten can be above the middle. So always ask which average someone means.',
    },
    deeper: {
      q: 'In May, Kofi scores 20 in his only game. Mia plays 4 games with a mean of 18. In June, Kofi plays 4 games with a mean of 10. Mia scores 8 in her only game. Kofi has the higher mean in both months. Who has the higher mean overall?',
      a: 'Mia. Kofi has 20 + 40 = 60 points in 5 games, a mean of 12. Mia has 72 + 8 = 80 points in 5 games, a mean of 16. Most of Mia’s games were in May, when scores were high. Most of Kofi’s were in June. You cannot just average the averages.',
    },
    notes: 'For questions 20, 21, 28 and 29, turn every mean into a total before doing anything else. The slip in question 28 is taking half way between 7 and 11: there are 5 of one and 3 of the other. In question 30, have students try each score in turn. The score of 7 is equal to the mean, so taking it away changes nothing for A.',
  },
];
