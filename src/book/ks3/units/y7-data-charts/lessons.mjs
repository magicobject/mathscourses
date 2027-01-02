// Teacher lesson plans for this unit: the hand-written parts only. The rest is generated from page.html.
// Fields and rules: docs/ks3-lesson-plans-plan.md. Every number here goes through the maths accuracy gate.
export const LESSONS = [
  {
    title: 'Count it, then draw it',
    skills: [1, 2],
    can: [1, 2],
    hook: {
      ask: 'A shop sold twice as many games in June as in May. Its poster shows this with two square boxes. The June box is twice as wide and twice as tall as the May box. Is the poster fair?',
      options: ['Yes, June is twice May', 'No, June looks too big', 'No, June looks too small'],
      payoff: 'No, June looks too big. Four of the May boxes fit inside the June box, so it looks like four times the sales. That is why a pictogram uses symbols that are all the same size. Twice the sales needs twice as many.',
    },
    activity: {
      title: 'the great vowel race',
      kit: 'a book for each pair',
      steps: [
        'Everyone predicts: which of a, e, i, o and u comes up most in a page of writing?',
        'One of you reads out every vowel in three lines. The other keeps a tally chart in groups of five.',
        'Write the frequencies. Join with another pair, add your tables together, and find the new total.',
      ],
      listen: 'e usually wins, but a short piece can surprise you. To join two tables, add the frequencies row by row. The new total should be the sum of the two old totals, which makes a good check.',
    },
    routes: {
      build: [
        { q: 'A tally has 4 groups of five and 2 single marks. Work out 4 × 5 + 2.', a: '22' },
        { q: 'A pictogram symbol stands for 10. A row has 5 and a half symbols. Work out 5.5 × 10.', a: '55' },
        { q: 'A bar ends halfway between gridlines at 40 and 60. Half the gap is 10. What is its value?', a: '50' },
      ],
      use: [
        { q: 'A survey counts 18 cars, 7 vans, 4 buses and 12 bikes. How many in all?', a: '41' },
        { q: 'Gridlines go up in 8s. A bar reaches the sixth line above 0. What is its value?', a: '48' },
        { q: 'In a pictogram, 5 symbols show 60 people. How many do 3 and a half symbols show?', a: '42' },
      ],
      stretch: [
        { q: 'Blue is twice red. Green is red plus 6. All three total 30. Find each.', a: 'Red 6, blue 12, green 12' },
        { q: 'A pictogram shows 12, 18 and 30 in whole symbols. What is the most one is worth?', a: '6' },
        { q: 'Bars are 3 and 5 gridlines tall. One shows 14 more. Find both values.', a: '21 and 35' },
      ],
    },
    notes: 'The slip to expect is reading every gridline as 1. Ask "what is one gap worth?" before any value is read. In a pictogram the key does the same job. Insist on the fifth tally line across the other four.',
  },
  {
    title: 'Slices and stories',
    skills: [3, 4],
    can: [3, 4, 5],
    hook: {
      ask: 'A line graph shows the depth of water in a bath. It climbs steadily, jumps up in a second, then stays flat for 20 minutes. What made it jump?',
      options: ['The taps were turned up', 'Someone got in', 'The plug was pulled out'],
      payoff: 'Someone got in. The water had to rise round them, so the depth went up at once. Faster taps would make the line steeper, but it could not jump. No plug means it falls. Flat does not mean empty: it means no change, so someone is having a soak.',
    },
    activity: {
      title: 'human pie chart',
      kit: 'string or rulers, if you have them',
      steps: [
        'Everyone names a favourite season. Stand in one big circle, with each season together.',
        'Mark a line from the centre to each place where one season ends and the next begins.',
        'How many degrees is one person worth? Work out the angle for your own group.',
      ],
      listen: 'one person is 360° divided by the number in the circle: 12° for 30 people or 15° for 24. For 28 it is about 12.9°, so round only at the end. The group angles should add up to 360°.',
    },
    routes: {
      build: [
        { q: '40 pupils are in a pie chart, so one is 9°. What angle shows 7 pupils?', a: '63°' },
        { q: '20 people are in a pie chart, so one is 18°. How many people are in 144°?', a: '8: 144 ÷ 18' },
        { q: 'A line graph shows 14°C at noon and 9°C at 6 pm. Work out 14 − 9.', a: 'A fall of 5°C' },
      ],
      use: [
        { q: '11 out of 72 people chose tea. What is the angle for tea on a pie chart?', a: '55°' },
        { q: 'A pie chart shows 120 people. One sector is 75°. How many people is that?', a: '25' },
        { q: 'Which chart suits a plant’s height each week? And the number of books of five types?', a: 'Line graph; bar chart or pictogram' },
      ],
      stretch: [
        { q: 'A sector of 70° stands for 35 people. How many are in the whole pie?', a: '180' },
        { q: 'A pie chart has three sectors. A is twice B. C is three times A. Find the angles.', a: 'A 80°, B 40°, C 240°' },
        { q: 'Hourly depths are 5, 9, 12 and 14 cm. The pattern goes on. What is the deepest?', a: '15 cm: rises of 4, 3, 2, 1, 0' },
      ],
    },
    notes: 'The slip to expect is using the number of people as the angle. Ask "what is one person worth?" first. For line graphs, ask for the story before any number: up, down or no change, and where is it steepest?',
  },
  {
    title: 'Mixed practice: which chart can show it?',
    skills: 'mixed',
    can: [1, 2, 3, 4, 5],
    hook: {
      ask: 'In a survey, 60% of pupils say they like football, 50% like swimming and 40% like tennis. Which chart could show this?',
      options: ['A pie chart', 'A bar chart', 'Neither: the numbers must be wrong'],
      payoff: 'A bar chart. The percentages add up to 150%, but nothing is wrong: pupils could choose more than one sport. A pie chart shows one whole shared out, so its parts must add up to 100%. Bars have no such rule.',
    },
    deeper: {
      q: 'For which class sizes from 20 to 36 is each pupil worth a whole number of degrees? In a class of 32, could every angle in a pie chart still be a whole number?',
      a: '20, 24, 30 and 36: these divide into 360. In a class of 32 each pupil is 11.25°, and 4 pupils make 45°. So the angles are whole numbers only when every group is a multiple of 4, such as 8, 12 and 12. That gives 90°, 135° and 135°.',
    },
    notes: 'In question 27, ask how many people each pie chart shows: the angle is a share, not a number. Question 29 needs the angle for one pupil in each class first. For question 30, write each sector as a fraction in its simplest form. The number of people must be a multiple of every denominator.',
  },
];
