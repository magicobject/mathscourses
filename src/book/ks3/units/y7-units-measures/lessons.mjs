// Teacher lesson plans for this unit: the hand-written parts only. The rest is generated from page.html.
// Fields and rules: docs/ks3-lesson-plans-plan.md. Every number here goes through the maths accuracy gate.
export const LESSONS = [
  {
    title: 'Small units, big numbers',
    skills: [1, 2],
    can: [1, 2, 3],
    hook: {
      ask: 'An ant walks one million millimetres. How far is that?',
      options: ['The length of a bus', 'The length of a football pitch', '1 kilometre', '100 kilometres'],
      payoff: '1 kilometre. There are 1000 millimetres in a metre, so 1,000,000 ÷ 1000 = 1000 metres. That is 1 kilometre, which you could walk in about 12 minutes. A tiny unit gives a huge number, but the distance is the same.',
    },
    activity: {
      title: 'silly units',
      steps: [
        'In pairs, guess the height of the door in metres. Now write the same height in centimetres, millimetres and kilometres.',
        'Write a true fact about something in the room, in a silly unit, such as "my desk is 0.0012 km long".',
        'Swap with another pair. Change their fact into a sensible unit. Could it be true?',
      ],
      listen: 'a door 2 metres high is 200 cm, 2000 mm or 0.002 km. The desk is 1.2 metres long. The size never changes, only the number: the smaller the unit, the bigger the number.',
    },
    routes: {
      build: [
        { q: '6 km to metres: each km is 1000 m, so work out 6 × 1000.', a: '6000 m' },
        { q: '4500 g to kg: a kg is bigger, so divide. 4500 ÷ 1000 = ?', a: '4.5 kg' },
        { q: '£3.08 to pence: 3.08 × 100 = ?', a: '308p' },
      ],
      use: [
        { q: 'Change 0.75 litres to millilitres.', a: '750 ml' },
        { q: 'Change 36 mm to centimetres.', a: '3.6 cm' },
        { q: 'Change 1250 kg to tonnes.', a: '1.25 tonnes' },
      ],
      stretch: [
        { q: 'Put in order, shortest first: 45 cm, 0.4 m, 390 mm, 0.00041 km.', a: '390 mm, 0.4 m, 0.00041 km, 45 cm' },
        { q: 'A length is changed from metres to centimetres. The number goes up by 198. What was the length?', a: '2 m: 200 − 2 = 198' },
        { q: 'How many 35 cm pieces can you cut from 2 m of ribbon? How much is left over?', a: '5 pieces, with 25 cm left' },
      ],
    },
    notes: 'The slip to expect is multiplying when you should divide. Before any sum, ask "will there be more of the new unit, or fewer?" A smaller unit needs more of them, so the number goes up. With money, look out for £6.05 written as 65p, and for a calculator that shows 2.5 when it means £2.50.',
  },
  {
    title: 'Scales and clocks',
    skills: [3, 4],
    can: [4, 5],
    hook: {
      ask: 'At 6 o’clock a clock strikes 6 times. It takes 5 seconds from the first strike to the last. How long does it take to strike 12 times at 12 o’clock?',
      options: ['10 seconds', '11 seconds', '12 seconds'],
      payoff: '11 seconds. Six strikes have only 5 gaps between them, so each gap is 1 second. Twelve strikes have 11 gaps. Doubling 5 to get 10 feels right, but it counts one gap too few. A scale works the same way: count the gaps, not the marks.',
    },
    activity: {
      title: 'read my scale',
      kit: 'a ruler each',
      steps: [
        'Each draw a line 10 cm long. Label its two ends 500 and 600. Mark 2, 4, 5 or 10 equal gaps between them, and draw an arrow at one mark.',
        'Swap. Say what one gap is worth, then read the arrow.',
        'Together, design a scale where one gap is worth 2.5.',
      ],
      listen: 'one gap is the difference between the labels divided by the number of gaps. With 4 gaps, one gap is 100 ÷ 4 = 25. For gaps of 2.5, one way is 0 to 10 with 4 gaps.',
    },
    routes: {
      build: [
        { q: 'There are 4 equal gaps between 60 and 80. Work out 20 ÷ 4. What is one gap worth?', a: '5' },
        { q: '9:35 pm in 24-hour time: it is after noon, so add 12 to the 9.', a: '21:35' },
        { q: '11:45 am to 2:20 pm: 15 minutes, then 120, then 20. Add them.', a: '155 minutes' },
      ],
      use: [
        { q: 'There are 5 equal gaps between 40 and 50. What does the third mark after 40 read?', a: '46' },
        { q: 'Write 16:05 as a 12-hour time.', a: '4:05 pm' },
        { q: 'A match starts at 18:50 and ends at 20:35. How many minutes is that?', a: '105 minutes' },
      ],
      stretch: [
        { q: 'The gaps on a scale are equal. The third mark after 50 reads 62. How many gaps are there from 50 to 70?', a: '5 gaps of 4' },
        { q: 'A bus leaves at 22:50 and takes 6 h 35 min. When does it arrive?', a: '05:25' },
        { q: '12:21 reads the same backwards. How many 24-hour clock times do?', a: '16' },
      ],
    },
    notes: 'On a scale, the slip is counting the marks, or taking every gap as 1. Ask for the value of one gap before anyone reads the arrow. With time, the slip is using a calculator as if an hour had 100 minutes. Jump to the next whole hour first, on a time line.',
  },
  {
    title: 'Mixed practice: can you trust a clock?',
    skills: 'mixed',
    can: [1, 2, 3, 4, 5],
    hook: {
      ask: 'One clock has stopped. Another loses exactly 1 minute every day. Both have ordinary 12-hour faces. Which one shows the right time more often?',
      options: ['The stopped clock', 'The slow clock', 'They are the same'],
      payoff: 'The stopped clock! It is right twice every day. The slow clock is only right again when it has lost a full 12 hours. That is 12 × 60 = 720 minutes, so it takes 720 days, which is nearly 2 years. The slow clock is still more use, because after a week it is only 7 minutes out.',
    },
    deeper: {
      q: 'You have a 3-litre jug, a 5-litre jug and a tap. The jugs have no marks. How can you measure exactly 4 litres? Which other whole numbers of litres can you measure?',
      a: 'Fill the 5 and pour it into the 3. That leaves 2. Empty the 3 and pour the 2 into it. Fill the 5 again and top up the 3, which takes 1. Now 4 litres are left in the 5. Using both jugs, you can measure every whole number from 1 to 8.',
    },
    notes: 'In question 28, find the millilitres for one hour first, then for a day, and change to litres last. In question 29, add up all the minutes before going back from 8:50. Question 30 catches many people, who take 72 minutes off and say 16:48. Ask instead how far the watch moves in one real hour: 72 minutes. How many of those make 6 hours?',
  },
];
