// Teacher lesson plans for this unit: the hand-written parts only. The rest is generated from page.html.
// Fields and rules: docs/ks3-lesson-plans-plan.md. Every number here goes through the maths accuracy gate.
export const LESSONS = [
  {
    title: 'Two feet on a mountain',
    skills: [1, 2],
    can: [1, 2],
    hook: {
      ask: 'It is often said that in the 1850s, surveyors worked out that Mount Everest was exactly 29,000 feet high, but they gave its height as 29,002 feet. Why might they do that?',
      options: ['To make it sound higher', 'So that it did not look rounded', 'The mountain was growing'],
      payoff: 'So that it did not look rounded. People who saw 29,000 would think it was a rough figure, correct to only 2 significant figures. 29,002 looks exact to the last foot. Nobody can be certain the story is true, but the problem is real: you cannot tell by looking whether the zeros in 29,000 were measured.',
    },
    activity: {
      title: 'zoom in',
      steps: [
        'Secretly write a four-digit number. Tell your partner what it is to 1 significant figure. They guess the number.',
        'Now tell them to 2 significant figures, then to 3. They guess again each time.',
        'Put "0.0" in front of the same four digits. Round it to 1, 2 and 3 significant figures. What stays the same?',
      ],
      listen: 'each extra figure gets you about ten times closer. 6283 becomes 6000, 6300, then 6280. 0.06283 becomes 0.06, 0.063, then 0.0628. The digits are the same. The zeros only hold the place.',
    },
    routes: {
      build: [
        { q: '6839 to 2 significant figures: keep 68. The next digit is 3. Fill with zeros.', a: '6800' },
        { q: '0.00273 to 2 significant figures: start at the 2. After 27 comes a 3.', a: '0.0027' },
        { q: '20,470 to 3 significant figures: keep 204. The next digit is 7.', a: '20,500' },
      ],
      use: [
        { q: 'Round 71,382 to 3 significant figures.', a: '71,400' },
        { q: 'Round 0.3048 to 3 significant figures.', a: '0.305' },
        { q: 'Round 0.05961 to 2 significant figures.', a: '0.060: the last 0 counts' },
      ],
      stretch: [
        { q: 'Round 9996 to 1, 2 and 3 significant figures. What do you notice?', a: 'It is 10,000 every time' },
        { q: 'A number is 0.05 to 1 significant figure and 0.048 to 2. What could it be?', a: 'For example, 0.0483' },
        { q: 'How many whole numbers round to 30 to 1 significant figure?', a: 'Ten: 25 to 34' },
      ],
    },
    notes: 'The slip to expect is mixing up significant figures and decimal places. Put a finger on the first digit that is not zero and count from there. Then ask "is the answer still about the same size?" That catches 47 written for 4700.',
  },
  {
    title: 'The 70,000,003-year-old fossil',
    skills: [3, 4],
    can: [3, 4, 5],
    hook: {
      ask: 'A museum guard says: "This fossil is 70 million and 3 years old. They told me it was 70 million years old when I started here, and that was 3 years ago." Is the guard right?',
      options: ['Yes, the adding is right', 'No, 70 million was not exact', 'No, it should be 3 years less'],
      payoff: 'No, 70 million was not exact. To the nearest million, 70 million could be anything from 69.5 million up to, but not including, 70.5 million. That is a gap of a million years, so 3 more make no difference. The answer claims far more than anyone knows.',
    },
    activity: {
      title: 'how sure is your ruler?',
      kit: 'a ruler or tape measure for each pair',
      steps: [
        'One of you measures the width of a desk to the nearest centimetre and writes the error interval.',
        'The other measures it to the nearest millimetre, in centimetres, and writes that error interval.',
        'Does the second measurement fit inside the first interval? How much narrower is the new one?',
      ],
      listen: '60 cm means 59.5 ≤ x < 60.5, and 60.2 cm means 60.15 ≤ x < 60.25, ten times narrower. If someone gets 60 and then 60.5, both can be right: 60.48 rounds to each of them.',
    },
    routes: {
      build: [
        { q: 'x is 14 m, to the nearest metre. Half a step is 0.5 m. Write the interval.', a: '13.5 ≤ x < 14.5' },
        { q: 'x is 370 g, to the nearest 10 g. Half a step is 5 g. Write the interval.', a: '365 ≤ x < 375' },
        { q: '£20 ÷ 3 shows 6.6666… Keep two decimal places.', a: '£6.67' },
      ],
      use: [
        { q: 'x is 0.8 to 1 decimal place. Write the error interval.', a: '0.75 ≤ x < 0.85' },
        { q: 'A minibus holds 16 people. How many are needed for 90 people?', a: '6, as 5 hold only 80' },
        { q: 'x is 4500 to 2 significant figures. Write the error interval.', a: '4450 ≤ x < 4550' },
      ],
      stretch: [
        { q: 'A square’s sides are 7 cm, to the nearest cm. What could its perimeter P be?', a: '26 ≤ P < 30, in cm' },
        { q: 'x is 7.5 to 1 decimal place, and 8 to the nearest 1. What could x be?', a: '7.5 ≤ x < 7.55' },
        { q: '3 m to the nearest m, or 300 cm to the nearest cm: how much wider is the first interval?', a: '100 times: 100 cm wide against 1 cm' },
      ],
    },
    notes: 'The slip to expect is going a whole step each side instead of half a step. Find the halfway points on a number line. The upper limit would round up, so it is not included.',
  },
  {
    title: 'Mixed practice: the survey that adds up to 101',
    skills: 'mixed',
    can: [1, 2, 3, 4, 5],
    hook: {
      ask: 'Every student in a year group picks one favourite sport. The chart says football 36%, netball 35%, tennis 30%. That adds up to 101%. What has happened?',
      options: ['Someone has made a mistake', 'Some students voted twice', 'Perhaps nothing is wrong'],
      payoff: 'Perhaps nothing is wrong. Say there are 200 students: 71 pick football, 69 netball and 60 tennis. That is 35.5%, 34.5% and 30%, which add up to exactly 100%. To the nearest whole number they are 36%, 35% and 30%. Two of them were rounded up, and the two halves made an extra 1%.',
    },
    deeper: {
      q: 'A rectangle is 6 cm by 4 cm, each to the nearest centimetre. 6 × 4 = 24. How far from 24 square centimetres could the real area be?',
      a: 'The smallest sides are 5.5 and 3.5, so the area is at least 19.25. The sides are less than 6.5 and 4.5, so it is less than 29.25. It could be 4.75 too low or nearly 5.25 too high. Half a centimetre on each side matters a lot.',
    },
    notes: 'For questions 20 and 21, write the error interval first and read the answer from it. In question 28, find the smallest x and the smallest y separately. In question 30, try each denominator from 2 upwards: how close can it get to 0.43?',
  },
];
