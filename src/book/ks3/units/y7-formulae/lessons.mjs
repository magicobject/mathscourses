// Teacher lesson plans for this unit: the hand-written parts only. The rest is generated from page.html.
// Fields and rules: docs/ks3-lesson-plans-plan.md. Every number here goes through the maths accuracy gate.
export const LESSONS = [
  {
    title: 'There and back',
    skills: [1, 2],
    can: [1, 2],
    hook: {
      ask: 'You cycle up a long hill at 10 kilometres per hour. You come back down the same road at 30 kilometres per hour. What is your average speed for the whole ride?',
      options: ['15 kilometres per hour', '20 kilometres per hour', '25 kilometres per hour'],
      payoff: '15 kilometres per hour. Say the hill is 30 kilometres long. Going up takes 3 hours and coming down takes 1 hour. That is 60 kilometres in 4 hours, and 60 ÷ 4 = 15. Halfway between 10 and 30 is 20, but you spend three times as long at the slow speed. Any length of hill gives the same answer.',
    },
    activity: {
      title: 'how fast is a stroll?',
      kit: 'a tape measure, a clock that shows seconds, and a calculator for each pair',
      steps: [
        'Mark 6 metres across the room. Three volunteers will cross it: one at a normal walk, one on tiptoe and one at a slow stroll.',
        'Before each one, every pair writes down a guess for the time.',
        'Use the real time in v = d ÷ t to find each speed in metres per second.',
      ],
      listen: 'd is 6 every time, so the longer the time, the lower the speed. A normal walk may take 4 or 5 seconds, which is 1.5 or 1.2 metres per second. 12 seconds is 0.5.',
    },
    routes: {
      build: [
        { q: 'C = 7 + 5t and t = 6. First, 5 × 6 = 30. What is C?', a: '37' },
        { q: 'A = lw, with l = 15 and w = 4. Work out 15 × 4.', a: '60' },
        { q: 'A bus goes 150 km in 3 hours. v = d ÷ t, so work out 150 ÷ 3.', a: '50 km per hour' },
      ],
      use: [
        { q: 'T = 9n − 4. Find T when n = 8.', a: '68' },
        { q: 'A door is 2 m high and 0.8 m wide. Use A = lw to find its area.', a: '1.6 square metres' },
        { q: 'A swimmer covers 50 m in 40 seconds. Find the speed in metres per second.', a: '1.25' },
      ],
      stretch: [
        { q: 'A train goes 90 km in 1 hour 30 minutes. Find its speed in km per hour.', a: '60: use t = 1.5' },
        { q: 'A = lw. The length is doubled and the width is made 3 times as big. What happens to A?', a: 'It is 6 times as big' },
        { q: 'Kim walks 6 km at 4 km per hour. How many minutes does it take?', a: '90 minutes' },
      ],
    },
    notes: 'The slip to expect is adding before multiplying, so that 7 + 5t becomes 12t. Have students write the formula, then the numbers with the times sign put in, then the answer. Units matter: for a speed in kilometres per hour, the time must be in hours, and 1 hour 30 minutes is 1.5 and not 1.3.',
  },
  {
    title: 'Say it, then write it',
    skills: [3, 4],
    can: [3, 4],
    hook: {
      ask: 'A car is going twice as fast as before when the driver puts the brakes on. About how much further does it go before it stops?',
      options: ['The same distance', '2 times as far', '3 times as far', '4 times as far'],
      payoff: 'About 4 times as far. The formula for braking distance has the speed squared in it. See what squaring does: 3² = 9, but 6² = 36, which is 4 times as big. This is one reason why a few kilometres per hour too fast matters so much. At 3 times the speed it would be about 9 times as far.',
    },
    activity: {
      title: 'the secret formula',
      steps: [
        'Write a secret formula for y, such as y = 4x + 3. Use one times and one add or take away.',
        'Your partner gives you a number for x. You give back y. Keep going until they can write the formula.',
        'Swap. Fewest goes wins, and the same number is a draw. Then try one with x² in it.',
      ],
      listen: 'clever players ask for 0 first, because it gives the number on its own. Then 1 shows how much one x adds. For y = 4x + 3, 0 gives 3 and 1 gives 7. Ask for 2 as well, in case there is an x².',
    },
    routes: {
      build: [
        { q: 'A taxi costs £4, then £2 for each km. Fill in the gaps for k km: C = □ + □k.', a: 'C = 4 + 2k' },
        { q: 'P = 2(l + w), with l = 9 and w = 8. First, 9 + 8 = 17. Now double it.', a: '34' },
        { q: 'A = x² and x = 13. Work out 13 × 13.', a: '169' },
      ],
      use: [
        { q: 'A pizza costs £9, plus £1.50 a topping. Write a formula for the cost, C pounds, with n toppings.', a: 'C = 9 + 1.5n' },
        { q: 'R = 3(m − 4). Find R when m = 11.', a: '21' },
        { q: 'S = x² − 5x. Find S when x = 8.', a: '24' },
      ],
      stretch: [
        { q: 'A square table seats 4, one on each side. Join n tables in one long row. Write a formula for the seats, S.', a: 'S = 2n + 2' },
        { q: 'P = 2(l + w). P is 40 and l is 13. Find w.', a: '7' },
        { q: 'Q = x² + x. Which whole number, 1 or more, makes Q = 72?', a: '8' },
      ],
    },
    notes: 'The slip to expect is multiplying a charge that is paid only once, so that £4 and £2 a kilometre becomes 6k. Ask for the cost of 1, then 2, then 3, and watch what changes. With squares, 5² is 5 × 5 and not 5 × 2. Work out a bracket first.',
  },
  {
    title: 'Mixed practice: fact or story?',
    skills: 'mixed',
    can: [1, 2, 3, 4, 5],
    hook: {
      ask: 'Crickets are insects that chirp. Could you use one to find out how warm it is?',
      options: ['Yes, with a formula', 'No, it is only a story'],
      payoff: 'Yes, with a formula. Crickets chirp faster when it is warmer. For one kind, the snowy tree cricket, count the chirps in 14 seconds and add 40. That is roughly the temperature in degrees Fahrenheit: F = n + 40. So 37 chirps means about 77 degrees Fahrenheit, which is the 25 degrees Celsius of question 28.',
    },
    deeper: {
      q: 'An n by n square is made of small square tiles. The tiles round the edge are red. Write a formula for the number of red tiles, R. How many different-looking formulae can your class find?',
      a: 'For n of 2 or more, all of these work: R = 4n − 4, R = 4(n − 1), R = 2n + 2(n − 2) and R = n² − (n − 2)². Each one is a different way of counting. Test them with n = 5: every one gives 16.',
    },
    notes: 'In question 28, multiply by 1.8 before adding 32. For question 29, a table for n = 1, 2, 3 is enough, and then ask why the gap closes by 2 each time. In question 30, 1.8C and 32 must make 2C. So what is missing from 1.8C? The answer is 0.2C, and that must be worth 32.',
  },
];
