// Teacher lesson plans for this unit: the hand-written parts only. The rest is generated from page.html.
// Fields and rules: docs/ks3-lesson-plans-plan.md. Every number here goes through the maths accuracy gate.
export const LESSONS = [
  {
    title: 'True for both at once',
    skills: [1, 2],
    can: [1, 2, 3],
    hook: {
      ask: 'Ella walks up a mountain path from 8 am to 6 pm. Next day she walks down the same path, also from 8 am to 6 pm. Is there a place she passes at the same time on both days?',
      options: ['Yes, there must be', 'Only if she keeps a steady speed', 'No, it would be pure luck'],
      payoff: 'Yes, there must be. Draw both days on one graph, with time across and height up. One line goes from low to high. The other goes from high to low. They have to cross, even if she stops for lunch, and the crossing point fits both days: same time, same place. Or imagine two walkers on one day, one going up and one coming down.',
    },
    activity: {
      title: 'read my mind',
      steps: [
        'Each choose two secret whole numbers from 1 to 20. Tell your partner only the total. How many pairs could it be?',
        'Now tell them the difference too. They name your numbers and check both facts.',
        'Swap. Then look for a total and a difference that no two whole numbers can have.',
      ],
      listen: 'one fact leaves many pairs, and the second leaves one. A total of 15 has seven pairs, but only 9 and 6 have a difference of 3. A total of 10 with a difference of 3 is impossible: it needs 6.5 and 3.5.',
    },
    routes: {
      build: [
        { q: 'Does x = 8, y = 3 fit both x + y = 11 and x − y = 4? Try each one.', a: 'No: 8 − 3 = 5, not 4' },
        { q: 'y = 2x + 3 and y = x + 9 cross where x = 6. Put 6 into one of them to find y.', a: 'y = 15' },
        { q: 'y = x + 5 and y = 13 − x cross at (4, 9). Write the solution.', a: 'x = 4, y = 9' },
      ],
      use: [
        { q: 'Which pair fits x + y = 14 and x − y = 6: 9 and 5, 10 and 4, or 11 and 3?', a: 'x = 10, y = 4' },
        { q: 'Is (−2, 5) the crossing point of 2x + y = 1 and y − x = 7?', a: 'Yes: it fits both' },
        { q: 'y = 4x − 1 and y = x + 8 cross where x = 3. Find y.', a: 'y = 11' },
      ],
      stretch: [
        { q: 'Write two equations with the solution x = 5, y = −2.', a: 'For example, x + y = 3 and x − y = 7' },
        { q: 'y = 3x − 4 and y = □x + 2 cross where x = 6. What is the missing number?', a: '2: both give y = 14' },
        { q: 'x and y are whole numbers, 1 or more. How many pairs fit 2x + y = 12? Which also fits x − y = 3?', a: '5 pairs. Only x = 5, y = 2' },
      ],
    },
    notes: 'The slip to expect is stopping when one equation works. Use two ticks: one for each equation. For a crossing point, write x = and y = before the numbers, so that the order cannot slip.',
  },
  {
    title: 'Tables, tea and tickets',
    skills: [3, 4],
    can: [4, 5],
    hook: {
      ask: 'A tall thin candle is 30 cm high and burns down 6 cm an hour. A short fat one is 20 cm high and burns down 2 cm an hour. You light both together. When are they the same height?',
      options: ['After 2 1/2 hours', 'After 5 hours', 'Never: the tall one stays taller'],
      payoff: 'After 2 1/2 hours. After x hours the heights are y = 30 − 6x and y = 20 − 2x. A table gives 18 and 16 at x = 2, then 12 and 14 at x = 3. The taller one has become the shorter one, so the lines cross in between. At x = 2.5 both are 15 cm.',
    },
    activity: {
      title: 'secret café prices',
      steps: [
        'In pairs, choose secret prices for a tea and a cake, in whole pounds. Write two different orders and the total for each.',
        'Swap with another pair. Write two equations, find both prices and check them.',
        'Can you write two different orders that do not give enough information?',
      ],
      listen: 'comparing the orders. If 2 teas and 1 cake cost £8, and 3 teas and 1 cake cost £10, the extra £2 is one tea. An order that is exactly double the other, such as 4 teas and 2 cakes for £16, says nothing new.',
    },
    routes: {
      build: [
        { q: 'y = x + 4 and y = 16 − x. At x = 5: 9 and 11. At x = 7: 11 and 9. Solve them.', a: 'x = 6, y = 10' },
        { q: 't + c = 7 and 2t + c = 9. The second has one more t. What is t?', a: 't = 2' },
        { q: 'y = 6x + 1 and y = 6x − 4 have equal gradients. Do they cross?', a: 'No: they are parallel' },
      ],
      use: [
        { q: 'Solve y = 3x and y = 20 − x, using a table.', a: 'x = 5, y = 15' },
        { q: 'Solve y = 4x − 3 and y = x + 6, using a table.', a: 'x = 3, y = 9' },
        { q: '1 adult and 3 children pay £17. 1 adult and 1 child pay £11. What is each price?', a: 'Adult £8, child £3' },
      ],
      stretch: [
        { q: 'y = □x + 3 never crosses y = 4x − 1. What is the missing number?', a: '4: the lines are parallel' },
        { q: 'Tom is 3 times as old as Ivy. In 10 years he will be twice as old. How old are they now?', a: 'Ivy 10, Tom 30' },
        { q: '3 pens and 2 pads cost £12. 2 pens and 3 pads cost £13. What do 1 pen and 1 pad cost?', a: '£5: add the orders, then divide by 5' },
      ],
    },
    notes: 'In a table, watch which line is higher. When they change places, the crossing is in between, not always at a whole number. In word problems, t is the price of a tea in pounds, not "teas". Check the answer in the story, not only in the equations.',
  },
  {
    title: 'Mixed practice: two clues are enough',
    skills: 'mixed',
    can: [1, 2, 3, 4, 5],
    hook: {
      ask: 'Ana says to Ben, "Give me one of your marbles and we have the same." Ben says, "No, give me one of yours and I have twice as many as you." How many marbles are there altogether?',
      options: ['8', '12', '18'],
      payoff: '12. The first clue says that Ben has 2 more than Ana. Say Ana has x and Ben has y. The clues are y − 1 = x + 1 and y + 1 = 2(x − 1), or y = x + 2 and y = 2x − 3. A table shows that both give 7 when x = 5. Check: 6 and 6 after the first swap, or 4 and 8 after the second. One clue leaves endless answers. Two clues leave one.',
    },
    deeper: {
      q: 'The lines y = 2x + 1 and y = mx + 7 cross where x is a whole number. m is a whole number too, and both can be negative. Find every possible m.',
      a: 'Where they cross, 2x + 1 = mx + 7, so x(2 − m) = 6. That makes 2 − m a factor of 6, positive or negative. So m is 1, 0, −1 or −4, with x = 6, 3, 2 or 1, or m is 3, 4, 5 or 8, with x = −6, −3, −2 or −1. If m = 2, the lines are parallel.',
    },
    notes: 'In question 28, adding the equations makes the two y terms cancel. In question 29, write one rule for each plan first, then make a table. Question 30 opens up if you add the equations, then subtract them, and look for a common factor. In question 31, add all three totals: every coin is then counted twice.',
  },
];
