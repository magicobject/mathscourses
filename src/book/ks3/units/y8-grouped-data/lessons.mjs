// Teacher lesson plans for this unit: the hand-written parts only. The rest is generated from page.html.
// Fields and rules: docs/ks3-lesson-plans-plan.md. Every number here goes through the maths accuracy gate.
export const LESSONS = [
  {
    title: 'A place for every value',
    skills: [1, 2],
    can: [1, 2],
    hook: {
      ask: 'For how long in your life are you exactly 12 years old?',
      options: ['A year', 'A day', 'No time at all: only an instant'],
      payoff: 'No time at all: only an instant. Age is continuous: it grows all the time and passes 12 without stopping. When you say "I am 12", you mean that your age is in the class 12 ≤ age < 13. That class lasts a year. Anyone who chose a year was thinking of the class, as we all do every day.',
    },
    activity: {
      title: 'the silent ten seconds',
      kit: 'a stopwatch for each pair',
      steps: [
        'Close your eyes and say "stop" when you think 10 seconds have passed. Your partner writes the time to a tenth of a second. Swap.',
        'Make a class table on the board: 6 ≤ t < 8, 8 ≤ t < 10, 10 ≤ t < 12 and so on. Tally every time.',
        'Which is the modal class? Where does exactly 10.0 go?',
      ],
      listen: '10.0 goes in 10 ≤ t < 12, because that class includes 10 and the one before stops just short of it. Time is continuous, even though the stopwatch shows only tenths. The table does not tell you who was closest.',
    },
    routes: {
      build: [
        { q: 'You count the texts you send. You measure the minutes. Which is continuous?', a: 'The minutes' },
        { q: 'Which of 15, 19, 20 and 24 are in 15 ≤ x < 20? It stops just before 20.', a: '15 and 19' },
        { q: 'Classes 0 ≤ x < 10, 10 ≤ x < 20 and 20 ≤ x < 30 hold 6, 13, 8. Add 6 + 13. What is it?', a: '19: the values under 20' },
      ],
      use: [
        { q: 'Discrete or continuous: the mass of a cat, and how many kittens it has?', a: 'Continuous, then discrete' },
        { q: 'How many of 3, 10, 6, 15, 9, 10 and 12 are in 10 ≤ x < 15?', a: '3' },
        { q: 'Classes hold 9, 14, 22 and 5. What percentage is in the modal class?', a: '44%' },
      ],
      stretch: [
        { q: 'Three classes hold 30 values. The only modal class holds 11. Find the others.', a: '10 and 9' },
        { q: 'Is the money in a purse discrete or continuous?', a: 'Discrete: it goes up in steps of 1p' },
        { q: 'For whole numbers, 10 ≤ x < 20 means 10 ≤ x ≤ 19. Why not for times?', a: 'A time of 19.5 would have no class' },
      ],
    },
    notes: 'The slip to expect is a value on the edge of two classes. Read the signs out loud: "10 or more, but less than 20". Another is giving the highest frequency as the modal class. Ask "is that a class, or a count?"',
  },
  {
    title: 'How big is your class?',
    skills: [3, 4],
    can: [3, 4],
    hook: {
      ask: 'A tiny school has two classes: one of 10 pupils and one of 30. The head says the mean class size is 20. A visitor asks every pupil "how big is your class?" and finds the mean of the answers. What does she get?',
      options: ['Less than 20', '20', '25'],
      payoff: '25. Ten pupils say 10, and thirty pupils say 30. Value × frequency gives 10 × 10 = 100 and 30 × 30 = 900. That is 1000 ÷ 40 = 25. The head is right as well: (10 + 30) ÷ 2 = 20. The head counts each class once. The visitor counts each pupil once, and more pupils are in the big class.',
    },
    activity: {
      title: 'guess my mean',
      kit: 'a calculator for each pair',
      steps: [
        'In secret, write ten marks from 0 to 29. Tell your partner only how many are in 0 ≤ x < 10, 10 ≤ x < 20 and 20 ≤ x < 30.',
        'Your partner estimates the mean. You work out the true mean.',
        'How far apart are they? Try to choose marks that make the estimate as bad as you can.',
      ],
      listen: 'the estimate is never more than 5 out, because no mark is more than 5 from the middle of its class. Ten marks at the start of their classes, such as 0, 10 and 20, make it exactly 5 too big.',
    },
    routes: {
      build: [
        { q: 'Values 1, 2, 3 occur 4, 5, 1 times. 4 + 10 + 3 = 17. Divide by 10 for the mean.', a: '1.7' },
        { q: 'Value × frequency adds up to 96 for 40 values. Work out 96 ÷ 40.', a: '2.4' },
        { q: 'Middles 5, 15, 25 occur 2, 6, 2 times. 10 + 90 + 50 = 150. Estimate the mean.', a: '15' },
      ],
      use: [
        { q: 'Values 0, 1, 2, 3 have frequencies 3, 8, 6, 3. Find the mean.', a: '1.45' },
        { q: '0 ≤ x < 4 holds 7 and 4 ≤ x < 8 holds 3. Estimate the mean.', a: '3.2' },
        { q: 'Middles 15, 25 and 35 have frequencies 5, 9 and 6. Estimate the mean.', a: '25.5' },
      ],
      stretch: [
        { q: 'Twelve values are all 2 or 5. Their mean is 3. How many 5s are there?', a: '4' },
        { q: 'A table has three 2s, five 3s and some 4s. The mean is exactly 3. How many 4s?', a: '3: they balance the 2s' },
        { q: '20 values have mean 6. Each goes up by 3. Find the new mean and total.', a: 'Mean 9, total 180' },
      ],
    },
    notes: 'The slip to expect is dividing by the number of rows. Ask "how many people are in this table?" first and write it down. Then check that the mean lies between the smallest and largest values. For grouped data, mark the middle of each class before anything else.',
  },
  {
    title: 'What shape is a crowd?',
    skills: [5],
    can: [5],
    hook: {
      ask: 'A class of five-year-olds has a picnic with their parents. Somebody measures how tall everyone is and draws a frequency polygon. What shape is it?',
      options: ['One hill', 'Two hills', 'A flat line'],
      payoff: 'Two hills. One hill is for the children, at around 110 cm. The other is for the adults, at around 170 cm. There is a dip between them, and the mean height is in that dip: a height that hardly anyone there has. The shape tells you what one number cannot.',
    },
    activity: {
      title: 'whose shape is it?',
      steps: [
        'In fours, choose one in secret: marks in a very easy test, marks in a very hard test, waiting times for a bus that comes every 10 minutes, or ages at a babies\' swimming lesson with parents.',
        'Sketch its frequency polygon. Label only the axes, with no words that give it away.',
        'Swap with another group. Which one is it, and how can you tell? Then invent one of your own.',
      ],
      listen: 'easy test: the peak is on the right. Hard test: the peak is on the left. Bus: nearly flat, because people arrive at any time. Swimming: two peaks.',
    },
    routes: {
      build: [
        { q: 'The class 24 ≤ x < 30 has middle (24 + 30) ÷ 2. Where across is its point?', a: '27' },
        { q: 'A frequency polygon has heights 5, 11, 9 and 3. Add them for the number of values.', a: '28' },
        { q: 'Points are at 5, 15 and 25 across. The first class is 0 to 10. What is the last?', a: '20 to 30' },
      ],
      use: [
        { q: 'The class 45 ≤ x < 60 has frequency 8. Where is its point?', a: '52.5 across, 8 up' },
        { q: 'Points are at (4, 6), (12, 13) and (20, 7). Which is the modal class?', a: '8 to 16' },
        { q: 'Bars have heights 12, 18, 6 and 4. What percentage is in the tallest?', a: '45%' },
      ],
      stretch: [
        { q: 'Points are at 7, 21 and 35 across. The classes are equal. What are they?', a: '0 to 14, 14 to 28, 28 to 42' },
        { q: 'A frequency polygon has points (5, 4), (15, 10) and (25, 6). Estimate the mean.', a: '16' },
        { q: 'Two polygons match, but one is 20 further right. What is the same? What changes?', a: 'Same spread. The estimated mean is 20 more' },
      ],
    },
    notes: 'The slip to expect is plotting a point at the start or end of its class. Mark the middles on the axis before plotting anything. To count the values, add the heights of the points, not the numbers along the axis.',
  },
  {
    title: 'Mixed practice: changing groups',
    skills: 'mixed',
    can: [1, 2, 3, 4, 5],
    hook: {
      ask: 'One pupil moves from Group A to Group B. Nobody\'s mark changes. Could the mean mark of both groups go up?',
      options: ['No: if one goes up, the other goes down', 'Yes, it is possible', 'Only if the marks are wrong'],
      payoff: 'Yes, it is possible. Say Group A has 60, 70, 80 and 90, and Group B has 30, 40 and 50. The means are 75 and 40. Move the pupil with 60. Group A now has a mean of 80, and Group B has 30, 40, 50 and 60, a mean of 45. The pupil was below the mean in A but above the mean in B. Nobody did any better!',
    },
    deeper: {
      q: 'A frequency table has the values 1, 2, 3 and 4, with ten values in all. The mean is 2.5. Find three different tables. Can 4 be the only mode?',
      a: 'The total must be 25. For example, the frequencies could be 2, 3, 3, 2, or 1, 4, 4, 1, or 5, 0, 0, 5. Yes, 4 can be the only mode, but in just one way: 3, 3, 0, 4. That is 3 + 6 + 0 + 16 = 25. Counting zeros, there are 18 tables in all.',
    },
    notes: 'In question 34, find each group\'s total first. The mean of the two means is not the answer. In question 36, every 1 is 1.5 below the mean and every 2 is 0.5 below, so balance them. For question 37, put each time as late in its class as it can be: 10 and 20.',
  },
];
