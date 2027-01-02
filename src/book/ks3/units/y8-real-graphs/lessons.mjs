// Teacher lesson plans for this unit: the hand-written parts only. The rest is generated from page.html.
// Fields and rules: docs/ks3-lesson-plans-plan.md. Every number here goes through the maths accuracy gate.
export const LESSONS = [
  {
    title: 'Read it off the line',
    skills: [1, 2],
    can: [1, 2],
    hook: {
      ask: 'A train is 1 km long. It goes at a steady 60 km per hour through a tunnel that is also 1 km long. How long is it from the moment the front goes in until the back comes out?',
      options: ['1 minute', '1 minute and a half', '2 minutes'],
      payoff: '2 minutes. 60 km per hour is 1 km every minute. After 1 minute the front is coming out, but the back is only just going in. The back needs 1 more minute. On a distance–time graph, the front and the back are two parallel lines, because they have the same speed, and one is always 1 km behind the other.',
    },
    activity: {
      title: 'pens and hands',
      kit: 'squared paper and a ruler',
      steps: [
        'Measure two things in the room twice: once in hand-widths, once in pen-lengths.',
        'Plot hands across and pens up. Draw a straight line from (0, 0) that fits your points.',
        'Measure a third thing in hands only. Read its length in pens from your line, then check.',
      ],
      listen: 'the line starts at (0, 0), because nothing long is 0 in any unit. Twice as many hands is twice as many pens. Points a little off the line are measuring slips.',
    },
    routes: {
      build: [
        { q: '10 inches is about 25 cm. 40 inches is 4 lots of 10, so work out 4 × 25.', a: 'About 100 cm' },
        { q: 'A distance–time line joins (0, 0) to (3 hours, 45 km). The speed is 45 ÷ 3.', a: '15 km per hour' },
        { q: 'A line joins (0, 0) to (5 hours, 35 km), so 7 km each hour. How far in 3 hours?', a: '21 km' },
      ],
      use: [
        { q: 'In weight, 11 pounds is about 5 kg. How many kilograms is 44 pounds?', a: 'About 20 kg' },
        { q: 'A distance–time line joins (0, 0) to (4 hours, 50 km). Find the speed.', a: '12.5 km per hour' },
        { q: 'A train goes at a steady 80 km per hour. How high is its line at 2.5 hours?', a: '200 km' },
      ],
      stretch: [
        { q: '5 miles is about 8 km. Which is faster, 50 miles per hour or 75 km per hour?', a: '50 miles per hour: it is about 80 km per hour' },
        { q: 'In hours and km, Ali’s line joins (0, 0) to (2, 18), and Bea’s (0, 0) to (3, 24). Who is faster?', a: 'Ali: 9 against 8 km per hour' },
        { q: 'Pia runs at 12 km per hour. Quin starts 10 km ahead at 7 km per hour. When do they meet?', a: 'After 2 hours, at 24 km' },
      ],
    },
    notes: 'The slip to expect is adding in place of multiplying: 5 miles is 8 km, so 10 miles must be 13. On distance–time graphs, ask "how far in each hour?" and not "how high is the end?"',
  },
  {
    title: 'The corner in the graph',
    skills: [3, 4],
    can: [3, 4],
    hook: {
      ask: 'In one country there is no tax on the first £12,000 you earn. You pay 20p of every £1 above that. Sam earns exactly £12,000. His boss offers him £100 more. Would he take home less than before?',
      options: ['Yes, he now has to pay tax', 'No, he takes home more', 'It comes out the same'],
      payoff: 'No, he takes home more. Only the extra £100 is taxed. He pays £20 and keeps £80. Plot what he takes home against what he earns. Up to £12,000 the line goes up £1 for each £1. Then it turns a corner and goes up 80p for each £1. It never goes down.',
    },
    activity: {
      title: 'walk my graph',
      kit: 'paper and a clear stretch of floor',
      steps: [
        'In secret, sketch a journey graph with three stages. It shows distance from the wall over 12 seconds.',
        'Show it to your partner. They walk it while you count the seconds aloud.',
        'Swap. This time walk first, and your partner draws what they see.',
      ],
      listen: 'flat means stand still. Steeper means walk faster. A line going down means walk back to the wall, not downhill. Walk sideways and the line is flat.',
    },
    routes: {
      build: [
        { q: 'Out: 36 km in 3 hours. Back: 2 hours. Work out 36 ÷ 3 and 36 ÷ 2.', a: '12 and 18 km per hour' },
        { q: 'A line joins (0, 0), (2, 14), (3, 14), (4, 0), in hours and km. How long is the flat piece, the stop?', a: '1 hour, from 2 to 3' },
        { q: 'A bike costs £5 an hour for 3 hours, then £3 an hour. 5 hours: 15, then 2 × 3.', a: '£21' },
      ],
      use: [
        { q: 'A line joins (0, 0), (2, 40), (3, 40), (7, 0), in hours and km. Find the speed back.', a: '10 km per hour' },
        { q: 'A taxi costs £3 per km for 4 km, then £2 per km. What does 9 km cost?', a: '£22' },
        { q: 'Jo walks 6 km in 2 hours, rests 30 minutes, and walks back at 4 km per hour. Total time?', a: '4 hours' },
      ],
      stretch: [
        { q: 'A ride joins (0, 0), (1, 20), (2, 20), (4, 0), in hours and km. When is it 10 km from home?', a: '0.5 hours and 3 hours' },
        { q: 'Parking is £2 an hour for 3 hours, then less. 7 hours cost £10. What is the new price?', a: '£1 an hour' },
        { q: 'A cost line joins (0, 5), (4, 5), (10, 17), in hours and £. Tell its story.', a: '£5 for up to 4 hours, then £2 an hour' },
      ],
    },
    notes: 'The slip to expect is seeing the graph as a picture, so that a line going up is a hill. After a corner, work out only the extra part.',
  },
  {
    title: 'Mixed practice: the impossible graph',
    skills: 'mixed',
    can: [1, 2, 3, 4],
    hook: {
      ask: 'You are out for the day. Somebody draws a graph of your distance from home against time, for just one hour of it. Which of these could it never look like?',
      options: ['A flat line', 'A zigzag', 'A circle'],
      payoff: 'A circle. Pick a time in the middle and go straight up the graph. You meet the circle twice, so you would be at two distances from home at the same moment. A flat line is easy: you stay the same distance from home. A zigzag is going away, coming back, and going away again. Each piece leans, because every journey takes some time.',
    },
    deeper: {
      q: 'A ferry leaves each of two ports every hour, on the hour. Each crossing takes 3 hours. You sail at 12:00. How many ferries coming the other way do you meet at sea? Draw the graph to check.',
      a: '5 at sea: the ones that left at 10:00, 11:00, 12:00, 13:00 and 14:00. You meet one every half hour, from 12:30 to 14:30. One more arrives just as you leave, and another leaves just as you arrive. On the graph your line goes up, theirs go down, and you count the crossings.',
    },
    notes: 'In question 28, work out the last stage by itself: how far, and in how many hours? For question 29, make a table with a row for each cyclist and remember the late start. In question 30, imagine both days happening at once, with two walkers on one path. Could they avoid each other? The opening question is close to the puzzle in "I want to know more" on the unit page, so keep that closed until the end.',
  },
];
