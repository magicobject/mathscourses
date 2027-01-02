// Teacher lesson plans for this unit: the hand-written parts only. The rest is generated from page.html.
// Fields and rules: docs/ks3-lesson-plans-plan.md. Every number here goes through the maths accuracy gate.
export const LESSONS = [
  {
    title: 'How steep is that story?',
    skills: [1, 2],
    can: [1, 2],
    hook: {
      ask: 'Two runners go the same way along a straight path, each at a steady speed. On a distance–time graph, their two lines cross after 10 minutes. What is the same for both at that moment?',
      options: ['Their speed', 'Their place on the path', 'Both speed and place'],
      payoff: 'Their place on the path. The lines cross where both runners have the same time and the same distance from the start. Speed is the gradient, and lines that cross have different gradients. The runner with the steeper line is faster, and is overtaking.',
    },
    activity: {
      title: 'walk my graph',
      steps: [
        'One person walks from the left wall slowly, stops, then walks quickly back. Everyone sketches distance from that wall against time.',
        'Compare sketches. Where is the line steepest? Where is it flat? Where does it go down?',
        'In pairs, sketch a new graph and ask another pair to walk it.',
      ],
      listen: 'steeper means faster, flat means standing still, and down means coming back. Nobody can walk a line that goes straight up.',
    },
    routes: {
      build: [
        { q: 'A tank goes from 10 to 45 litres in 5 minutes. Rise 35, run 5. Find the rate.', a: '7 litres per minute' },
        { q: 'Hire costs £14 for 2 hours, £20 for 4 and £26 for 6. That is £6 for 2 hours. Find the rate.', a: '£3 per hour' },
        { q: 'The y-axis is in grams and the x-axis is in days. Give the units of the gradient.', a: 'Grams per day' },
      ],
      use: [
        { q: 'At a steady speed, a boat is 30 km out after 1 hour and 96 km after 4. Find its speed.', a: '22 km per hour' },
        { q: 'A tank holds 80 litres at 3 minutes and 44 at 12 minutes. Find the rate of change.', a: '−4 litres per minute' },
        { q: 'x = 1, 2, 4, 7 and y = 5, 9, 17, 29. Is the rate of change constant?', a: 'Yes: it is always 4' },
      ],
      stretch: [
        { q: 'A candle loses 1.5 cm an hour. It is 16 cm after 3 hours. How tall is it at 0 and at 7 hours?', a: '20.5 cm and 10 cm' },
        { q: 'x = 2, 5, 9 and y = 11, □, 39. The rate is constant. Fill the gap.', a: '23: the rate is 4' },
        { q: 'P starts at noon, Q at 2 pm. Both have gone 120 km by 6 pm. How much faster is Q?', a: '10 km per hour' },
      ],
    },
    notes: 'The slip to expect is dividing one reading by the other, in place of the change in each. Ask "how much did it change, and in how long?" In a table, look at the gaps in both rows. Insist on two units every time.',
  },
  {
    title: 'Between two cameras',
    skills: [3, 4],
    can: [3, 4],
    hook: {
      ask: 'Two cameras stand 6 km apart on a road with a limit of 80 km per hour. A car passes each camera at 75 km per hour, 4 minutes apart. Did it break the limit?',
      options: ['No', 'Yes', 'You cannot tell'],
      payoff: 'Yes. 6 km in 4 minutes is 1.5 km each minute, which is 1.5 × 60 = 90 km per hour on average. To average 90, it must have gone at 90 or more at some moment. Slowing down for the cameras does not help.',
    },
    activity: {
      title: 'write against the clock',
      kit: 'a clock that shows seconds',
      steps: [
        'One writes 1, 2, 3 and so on, as fast as they can, for 30 seconds. The other calls "mark!" at 10 and 20 seconds, and the writer draws a line.',
        'Count the numbers in each part. Find the rate per second each time, then for all 30 seconds.',
        'Is the whole rate the mean of the three? Would it be if the times were not equal?',
      ],
      listen: 'counts of 15, 13 and 11 give 1.5, 1.3 and 1.1 a second. The whole is 39 ÷ 30 = 1.3, the mean, because the times are equal.',
    },
    routes: {
      build: [
        { q: '7 kg of sand costs £9.10. Divide by 7. What is the price for 1 kg?', a: '£1.30' },
        { q: 'A ball goes from 5 m at 2 s to 29 m at 8 s: 24 m in 6 s. Find its average speed.', a: '4 m per second' },
        { q: '10 km in 1 hour, then 26 km in 2 hours: 36 km in 3 hours. What is the average speed?', a: '12 km per hour' },
      ],
      use: [
        { q: 'Which is better value: 6 m of rope for £8.40 or 9 m for £12.15?', a: '9 m: £1.35 beats £1.40 a metre' },
        { q: 'A village had 4200 people. 12 years later it had 5100. Find the average growth per year.', a: '75 people per year' },
        { q: 'A bus goes 45 km in 1 hour, then 15 km in half an hour. Find its average speed.', a: '40 km per hour' },
      ],
      stretch: [
        { q: 'Liv runs 6 km at 12 km per hour, then 6 km at 6 km per hour. Find her average speed.', a: '8 km per hour: 12 km in 1 1/2 hours' },
        { q: 'A car averages 60 km per hour for 3 hours. It does 50 km in the first. Find its average for the rest.', a: '65 km per hour' },
        { q: 'Make up a two-part trip, at 40 and then 60 km per hour, that averages 50.', a: 'For example, 1 hour at each: 100 km in 2 hours' },
      ],
    },
    notes: 'The slip to expect is adding the speeds and halving. Ask two questions only: "how far in total?" and "how long in total?" For prices, say the unit before dividing: pounds for 1 kg, or kilograms for £1.',
  },
  {
    title: 'Mixed practice: can you catch up?',
    skills: 'mixed',
    can: [1, 2, 3, 4],
    hook: {
      ask: 'You want to average 60 km per hour over a 2 km hill. You drive the first kilometre, going up, at 30 km per hour. How fast must you drive the second?',
      options: ['90 km per hour', '120 km per hour', 'It cannot be done'],
      payoff: 'It cannot be done. At 60 km per hour, 2 km takes 2 minutes. At 30 km per hour, the first kilometre takes 2 minutes all by itself. All the time has gone and there is still 1 km to drive! At 90 km per hour for the second kilometre, your average would be only 45.',
    },
    deeper: {
      q: 'A ball has rolled 2t² metres after t seconds. How fast is it going at exactly 3 seconds? Find its average speed from 3 to 4 seconds, then 3 to 3.5, then 3 to 3.1. What do you think?',
      a: 'The averages are 14, 13 and 12.2 metres per second. From 3 to 3.01 seconds it is 12.02. As the gap gets smaller they close in on 12, so its speed at 3 seconds is 12 metres per second. One reading alone gives no speed: you need a tiny change.',
    },
    notes: 'In question 27, try equal times, then unequal times. In question 28, think about what both taps do in 1 minute. In question 29, find each time first. In question 30, do not follow the swallow: ask how long the cyclists take to meet, and what the swallow does all that time.',
  },
];
