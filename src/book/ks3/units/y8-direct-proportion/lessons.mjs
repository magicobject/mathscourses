// Teacher lesson plans for this unit: the hand-written parts only. The rest is generated from page.html.
// Fields and rules: docs/ks3-lesson-plans-plan.md. Every number here goes through the maths accuracy gate.
export const LESSONS = [
  {
    title: 'The jar of coins',
    skills: [1, 2],
    can: [1, 2],
    hook: {
      ask: 'A jar is full of 1p and 2p coins, all mixed up. You may weigh the coins, but you may not count them or sort them. Can you find out how much money there is?',
      options: ['No, not with mixed coins', 'Yes, from the weight alone'],
      payoff: 'Yes, from the weight alone. A 1p coin is made to weigh 3.56 g, and a 2p coin 7.12 g, which is exactly double. So every penny of value weighs 3.56 g, whichever coin it is in. Mass is directly proportional to value, and k = 3.56. 712 g of coins is worth 712 ÷ 3.56 = 200 pence, or £2.',
    },
    activity: {
      title: 'keep it going',
      steps: [
        'Think of a secret rule, such as y = 2.5x. Say one pair: "4 goes to 10."',
        'Your partner answers with a new pair from the same rule. Take turns. No one may use the same trick twice running: double, halve, times 10, or add two pairs.',
        'After eight pairs, your partner says what k is. Swap.',
      ],
      listen: 'from 4 → 10, doubling gives 8 → 20 and halving gives 2 → 5. Adding two pairs works too: 4 → 10 and 2 → 5 give 6 → 15. In every pair, y ÷ x is 2.5.',
    },
    routes: {
      build: [
        { q: 'x is 3, 5, 8 and y is 12, 20, 32. Divide each y by its x. Are they in direct proportion?', a: 'Yes: it is 4 each time' },
        { q: 'y is directly proportional to x. y = 33 when x = 6. k = 33 ÷ 6.', a: '5.5' },
        { q: 'k = 7, so y = 7x. Find y when x = 9.', a: '63' },
      ],
      use: [
        { q: 'x is 2, 5, 9 and y is 6, 15, 28. Are they in direct proportion?', a: 'No: 28 ÷ 9 is not 3' },
        { q: 'y is directly proportional to x. y = 52 when x = 8. Find y when x = 3.', a: '19.5' },
        { q: 'y = 1.2x. Find x when y = 30.', a: '25' },
      ],
      stretch: [
        { q: 'This is direct proportion: x is 4, 10, □ and y is 14, □, 49. Fill the gaps.', a: 'x = 14 and y = 35' },
        { q: 'y is directly proportional to x. When x goes up by 3, y goes up by 12. Find y when x = 10.', a: '40' },
        { q: 'y is directly proportional to x. y = 36 when x = 24. Write x in terms of y.', a: 'x = y ÷ 1.5' },
      ],
    },
    notes: 'The slip to expect is looking at the gaps: x went up by 4, so y must too. Ask "what do you multiply x by to get y?" Test every pair in the table, because the first two may fit and the third may not.',
  },
  {
    title: 'Too tall to climb',
    skills: [3, 4],
    can: [3, 4],
    hook: {
      ask: 'You want the height of a tree that is too tall to climb. You have a stick 1 metre long, a tape measure and a sunny day. Can you find it without leaving the ground?',
      options: ['No, you can only guess', 'Yes, but only at noon', 'Yes, whenever there are shadows'],
      payoff: 'Yes, whenever there are shadows. At any one moment, height is directly proportional to shadow on flat ground. Say the stick has a shadow of 0.8 metres. Then k = 1 ÷ 0.8 = 1.25. If the tree’s shadow is 9.6 metres, the tree is 1.25 × 9.6 = 12 metres tall. Measure both shadows at the same time, because k changes as the sun moves.',
      see: { title: 'How tall is that tree?', path: 'big-ideas/height-of-a-tree.html' },
    },
    activity: {
      title: 'tap the graph',
      kit: 'a clock that shows seconds',
      steps: [
        'Tap the desk at a steady speed. Your partner counts the taps in 10 seconds.',
        'Predict the taps in 5 seconds and in 30 seconds. Test the first one.',
        'Sketch taps against time. Now tap faster. How does the line change?',
      ],
      listen: 'no time means no taps, so the line starts at (0, 0). 18 taps in 10 seconds is k = 1.8, which gives 9 and 54. Faster tapping gives a steeper line from the same starting point.',
    },
    routes: {
      build: [
        { q: 'A line goes through (0, 0) and (4, 24). k = 24 ÷ 4. Write the equation.', a: 'y = 6x' },
        { q: '6 metres of rope cost £15, so k = 15 ÷ 6 = 2.5. What do 9 metres cost?', a: '£22.50' },
        { q: 'A printer does 90 pages in 5 minutes, so k = 18. How long do 270 pages take?', a: '15 minutes' },
      ],
      use: [
        { q: 'A line goes through (0, 0) and (8, 20). Write its equation.', a: 'y = 2.5x' },
        { q: '7 kg of apples cost £17.50. What do 4 kg cost?', a: '£10' },
        { q: 'A machine makes 84 toys in 6 hours. How long does it take to make 350?', a: '25 hours' },
      ],
      stretch: [
        { q: 'A line goes through (3, 12) and (5, 20). Is it direct proportion?', a: 'Yes: y = 4x fits both' },
        { q: 'Lines P and Q start at (0, 0). P goes through (2, 9), Q through (3, 13). Which is steeper?', a: 'P: 4.5 against 4.33…' },
        { q: 'A car uses 6 litres every 100 km. Petrol is £1.50 a litre. How far can it go on £36?', a: '400 km' },
      ],
    },
    notes: 'The slip to expect is calling every straight line direct proportion. Put a finger on (0, 0) first. In word problems, write the unit of k in words: pounds for each metre, pages for each minute.',
  },
  {
    title: 'Fixed or free?',
    skills: [5],
    can: [5],
    hook: {
      ask: 'It was 10 °C yesterday and it is 20 °C today. Is it twice as hot?',
      options: ['Yes, 20 is double 10', 'No, it is not'],
      payoff: 'No. Write the same two days in Fahrenheit: 50 °F and 68 °F. Now it does not look double. The rule is F = 1.8C + 32, and the 32 acts like a fixed charge. 0 °C is only where water freezes. It does not mean "no heat". Lengths are different: 20 km is twice 10 km, in miles too, because 0 km is 0 miles.',
    },
    activity: {
      title: 'zero and double',
      steps: [
        'In pairs, write three rules for a cost or a measurement. Make one direct proportion. Give one a fixed amount at the start. Make one that goes up, but not in a straight line.',
        'Swap with another pair. Test each one twice: what is it at zero? If one thing doubles, does the other?',
        'Find the one with a fixed amount. Change it to make it direct proportion.',
      ],
      listen: 'swimming at £4 a visit passes both tests. Skating at £4 an hour plus £3 for skates fails at zero. Take away the £3 and it passes. The area of a square passes the zero test but fails the doubling one, so both tests matter.',
    },
    routes: {
      build: [
        { q: 'Skating is £3 plus £4 an hour: £7 for 1 hour, £11 for 2. Is 11 double 7?', a: 'No, so it is not direct proportion' },
        { q: 'Put x = 0 into y = 9x and into y = 9x + 2. Which one is direct proportion?', a: 'y = 9x: it gives 0' },
        { q: 'A boat costs £12 plus £8 an hour. For 3 hours, 8 × 3 = 24. Now add the £12.', a: '£36' },
      ],
      use: [
        { q: 'A tent costs £18 for 1 day, £30 for 2 and £42 for 3. Is that direct proportion?', a: 'No: £18, £15, then £14 a day' },
        { q: 'A parcel costs £2.50 plus £1.20 per kg. How much is a parcel of 5 kg?', a: '£8.50' },
        { q: 'A van costs £40 a day and nothing else. Is that direct proportion? Write the rule.', a: 'Yes: C = 40d' },
      ],
      stretch: [
        { q: 'A bike costs £26 for 2 hours and £44 for 5 hours. What is the fixed charge?', a: '£14' },
        { q: 'A taxi costs £6 plus £2 per km. For what distance is that exactly £3 for each km?', a: '6 km' },
        { q: 'y = 3x + 6. Show that doubling x never doubles y.', a: 'You get 6x + 6, but double y is 6x + 12' },
      ],
    },
    notes: 'The slip to expect is "they both go up, so it is direct proportion". Ask for the cost at zero. If that is not £0, it is not direct proportion. Then ask what a fixed charge pays for.',
  },
  {
    title: 'Mixed practice: the falling stone',
    skills: 'mixed',
    can: [1, 2, 3, 4, 5],
    hook: {
      ask: 'Drop a stone from a high bridge. In the first second it falls about 5 metres. About how far has it fallen after 3 seconds?',
      options: ['15 metres', '25 metres', '45 metres'],
      payoff: 'About 45 metres. 15 would be right if distance were in direct proportion to time. But the stone gets faster all the way down. After 1, 2 and 3 seconds it has fallen about 5, 20 and 45 metres. Divide by the time and you get 5, 10 and 15, which are not equal. Divide by the time squared, 1, 4 and 9, and you get 5 every time. So the distance is directly proportional to the square of the time.',
    },
    deeper: {
      q: 'y = 3x and z = 2y. Is z directly proportional to x? What about y + z? What about y × z? Test each one by doubling x.',
      a: 'z = 6x, so yes. y + z = 3x + 6x = 9x, so yes. y × z is not. When x = 1 it is 3 × 6 = 18, and when x = 2 it is 6 × 12 = 72. Doubling x makes it 4 times as big. y × z = 18x², so it is directly proportional to x² and not to x.',
    },
    notes: 'In question 32, treat x² as the thing that y is proportional to: work out 3² before you divide. In question 33, find the price of 1 metre in each shop, and give the answer in pence. For question 34, ask what the towels share. They do not have to wait for each other.',
  },
];
