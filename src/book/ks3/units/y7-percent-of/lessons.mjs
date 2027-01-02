// Teacher lesson plans for this unit: the hand-written parts only. The rest is generated from page.html.
// Fields and rules: docs/ks3-lesson-plans-plan.md. Every number here goes through the maths accuracy gate.
export const LESSONS = [
  {
    title: 'Ten per cent at a time',
    skills: [1, 2],
    can: [1, 2],
    hook: {
      ask: 'Which is more money: 1% of £1,000,000 or 90% of £10,000?',
      options: ['1% of £1,000,000', '90% of £10,000', 'They are the same'],
      payoff: '1% of £1,000,000. It is £1,000,000 ÷ 100 = £10,000. 90% of £10,000 is only £9000. A percentage tells you nothing on its own. Always ask: a percentage of what?',
    },
    activity: {
      title: 'build any percentage',
      kit: 'a calculator for each pair',
      steps: [
        'In pairs, write down 50%, 10%, 5% and 1% of £360. No calculator yet.',
        'One of you names a whole-number percentage, such as 63%. The other builds it from those parts.',
        'Check it on the calculator, then swap. Which percentages are quickest to build?',
      ],
      listen: 'the parts are £180, £36, £18 and £3.60. Good builders also subtract: 99% is all of it take away 1%, which is £356.40.',
    },
    routes: {
      build: [
        { q: '30% of 70: 10% is 7. Now multiply by 3.', a: '21' },
        { q: '15% of 60: 10% is 6 and 5% is 3. Add them.', a: '9' },
        { q: '7% of 500: 7% is 0.07. Use a calculator for 0.07 × 500.', a: '35' },
      ],
      use: [
        { q: 'Find 55% of 240.', a: '132' },
        { q: 'Use a calculator to find 18% of 650.', a: '117' },
        { q: 'Find 2.5% of 80.', a: '2' },
      ],
      stretch: [
        { q: 'Find 99% of 700 in your head.', a: '693: take 7 away from 700' },
        { q: '45% of 80 is 36. Use it to find 90% of 80, 45% of 40 and 4.5% of 80.', a: '72, 18 and 3.6' },
        { q: '□% of 60 is 21. What is the missing number?', a: '35: three lots of 6, then 3' },
      ],
    },
    notes: 'Two slips to expect: finding 20% by dividing by 20, because 10% is dividing by 10, and typing 8% as 0.8. Go back to "out of 100" for both. Ask for an estimate before the calculator is touched, and use 10% as the yardstick.',
  },
  {
    title: 'Is that a fair comparison?',
    skills: [3, 4],
    can: [3, 4],
    hook: {
      ask: 'At Hill School, 90 students walk to school. At Lake School, 120 do. At which school is a bigger share of the students walking?',
      options: ['Hill School', 'Lake School', 'You cannot tell yet'],
      payoff: 'You cannot tell yet. You need to know how many students each school has. Say Hill School has 200 and Lake School has 400. Then it is 90 out of 200, which is 45%, against 120 out of 400, which is 30%. The smaller number is the bigger share.',
    },
    activity: {
      title: 'left side, right side',
      kit: 'a calculator for each pair',
      steps: [
        'Split the room into two groups that are not the same size. Ask everyone: do you like mushrooms?',
        'Count the yes votes in each group. Write each one as a fraction of that group.',
        'Change both to percentages. Which group likes mushrooms more?',
      ],
      listen: 'the whole is the size of that group, not of the class. Comparing only the two yes votes is not fair, because the groups are different sizes. The nearest whole percentage is fine.',
    },
    routes: {
      build: [
        { q: '7 out of 25: 25 × 4 = 100, so work out 7 × 4. What percentage is it?', a: '28%' },
        { q: '24 out of 80: 24 ÷ 80 = 0.3. Now multiply by 100.', a: '30%' },
        { q: '14 out of 20 is 70%. Write 36 out of 50 as a percentage. Which is the better score?', a: '72%, so 36 out of 50' },
      ],
      use: [
        { q: 'What percentage of 75 is 30?', a: '40%' },
        { q: 'Write 54 out of 90 as a percentage.', a: '60%' },
        { q: 'Which is the better score: 19 out of 25 or 37 out of 50?', a: '19 out of 25: 76% beats 74%' },
      ],
      stretch: [
        { q: 'A test has 40 marks. What is the lowest whole-number score that is more than 70%?', a: '29: 28 is exactly 70%' },
        { q: 'Mia gets 60% in a test out of 20 and 90% in a test out of 80. What is her percentage overall?', a: '84%: 12 + 72 marks out of 100' },
        { q: 'A 6 by 6 square is cut out of a 10 by 10 square. What percentage is left?', a: '64%' },
      ],
    },
    notes: 'Ask "what is the whole?" before anything is written down. The slip to expect is dividing the wrong way round, so check that a part smaller than the whole gives less than 100%. When the totals divide into 100, equivalent fractions are quicker than a calculator.',
  },
  {
    title: 'Mixed practice: too good to be true?',
    skills: 'mixed',
    can: [1, 2, 3, 4, 5],
    hook: {
      ask: 'Two shops sell the same £100 coat. Shop A takes 50% off. Shop B takes 30% off, then 20% off the new price. Which shop is cheaper?',
      options: ['Shop A', 'Shop B', 'They are the same'],
      payoff: 'Shop A. Its coat costs £50. Shop B goes from £100 to £70, and then 20% of £70 is only £14, so its coat costs £56. The second percentage is of a smaller amount, so you cannot just add 30% and 20%.',
    },
    deeper: {
      q: 'Start with 80 and add on 25% of it. What percentage of the new number must you take off to get back to 80? Try other starting numbers.',
      a: '20%. 25% of 80 is 20, which makes 100. Then 20 is 20% of 100. It is always 20%, because you are taking off the same amount from a bigger number: one part in five, not one part in four.',
    },
    notes: 'Working backwards is the new step here: in question 22, find 10% first, then build up to 100%. In question 21, 25% is a quarter, so four of them make the whole. Question 30 surprises nearly everyone. The hint is to follow the part that does not change: the 1 kilogram that is not water. "I want to know more" on the unit page hints at the opening question, so keep that closed until the end.',
  },
];
