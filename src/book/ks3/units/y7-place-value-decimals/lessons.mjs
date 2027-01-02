// Teacher lesson plans for this unit: the hand-written parts only. The rest is generated from page.html.
// Fields and rules: docs/ks3-lesson-plans-plan.md. Every number here goes through the maths accuracy gate.
export const LESSONS = [
  {
    title: 'What is a digit worth?',
    skills: [1, 2],
    can: [1, 2],
    hook: {
      ask: 'A million seconds is about 11.6 days. How long is a billion seconds?',
      options: ['About 4 months', 'About 3 years', 'About 32 years'],
      payoff: 'About 32 years. A billion is 1000 times a million, so every digit moves three places to the left: 11.6 days becomes 11,600 days. That is nearly 32 years.',
    },
    activity: {
      title: 'human place value',
      kit: 'a chair to stand for the decimal point',
      steps: [
        'Three people stand in a line, each holding a digit. A chair between two of them is the decimal point.',
        'The class calls out × 10, ÷ 100 and so on. The people move. The chair never does.',
        'Put a zero in any empty place, then everyone reads the new number aloud.',
      ],
      listen: 'the digits moved and the point stayed still. If someone says "add a zero", ask them to try it on 2.5 × 10.',
    },
    routes: {
      build: [
        { q: 'In 27.49 the 4 is in the tenths place. What is it worth?', a: '0.4' },
        { q: '6.8 × 100: each digit moves 2 places left. What is the answer?', a: '680' },
        { q: '39 ÷ 10: each digit moves 1 place right. What is the answer?', a: '3.9' },
      ],
      use: [
        { q: 'What is the 5 worth in 18.053?', a: '0.05, which is 5 hundredths' },
        { q: 'Work out 0.72 × 1000.', a: '720' },
        { q: 'Work out 6.4 ÷ 100.', a: '0.064' },
      ],
      stretch: [
        { q: 'In 4.44, the first 4 is worth how many times as much as the last 4?', a: '100 times: 4 and 0.04' },
        { q: '? ÷ 100 × 1000 = 73. Find the missing number.', a: '7.3' },
        { q: 'Write a number with two 7s, where one 7 is worth 1000 times the other.', a: 'Any two 7s three places apart, such as 7.007' },
      ],
    },
    notes: 'The slip to expect is "add a zero". Test it on 2.5 × 10, where 2.50 is no bigger than 2.5. Keep saying that the digits move and the point stays still, and act it out. Students who are secure can do two moves as one: × 10 then ÷ 1000 is the same as ÷ 100.',
  },
  {
    title: 'Which is greater?',
    skills: [3, 4],
    can: [3, 4, 5],
    hook: {
      ask: 'A game goes from version 1.9 to version 1.10. Read those as decimals. Did the number go up or down?',
      options: ['Up', 'Down', 'It stayed the same'],
      payoff: 'Down. As a decimal, 1.10 is the same as 1.1, and 1.1 is less than 1.9. Version numbers are not decimals. The point only keeps two whole numbers apart, and 10 comes after 9.',
    },
    activity: {
      title: 'silent number line',
      steps: [
        'In groups of eight, everyone writes one number from −10 to 10 on a whiteboard. Use decimals and negative numbers, all different.',
        'Without talking, stand in order, smallest on the left.',
        'Now talk. Each pair of neighbours names a number that fits between their two.',
      ],
      listen: '"it is longer, so it is bigger", and negative numbers put in the order of their digits. Ask which is colder, −9 or −4.',
    },
    routes: {
      build: [
        { q: 'Write 0.8 as 0.80. Which is greater, 0.8 or 0.74?', a: '0.8' },
        { q: 'Order 0.52, 0.5 and 0.502, smallest first. Start with 0.520, 0.500, …', a: '0.5, 0.502, 0.52' },
        { q: 'Which is colder, −3 °C or −11 °C?', a: '−11 °C' },
      ],
      use: [
        { q: 'Order 1.07, 1.7 and 1.077, smallest first.', a: '1.07, 1.077, 1.7' },
        { q: 'Write < or > between −12 and −9.', a: '−12 < −9' },
        { q: 'Which is greater, 5/8 or 0.6?', a: '5/8, because it is 0.625' },
      ],
      stretch: [
        { q: 'Order −0.3, −0.35 and −0.305, smallest first.', a: '−0.35, −0.305, −0.3' },
        { q: 'Find a number greater than −1.2 and less than −1.19.', a: 'Any between them, such as −1.195' },
        { q: 'Take two numbers. Swap the sign of both. Is the greater one still greater? Why?', a: 'Never: the line turns round' },
      ],
    },
    notes: 'Give every decimal the same number of places before comparing, so that tenths meet tenths. For negative numbers go back to the line every time: further right is greater. Temperature helps, because "colder" and "less than" point the same way.',
  },
  {
    title: 'Mixed practice: turn it round',
    skills: 'mixed',
    can: [1, 2, 3, 4, 5],
    hook: {
      ask: 'Use each of the digits 1, 2, 3 and 4 once to fill □.□ and □.□. What is the smallest gap you can leave between the two numbers?',
      options: ['0.1', '0.7', '0.9'],
      payoff: '0.7, from 3.1 and 2.4. The ones digits must be next to each other. Then the greater number takes the smallest digit left for its tenths, and the other number takes the greatest.',
    },
    deeper: {
      q: 'A number’s digits move two places to the left. Take away 49.5 and you are back where you started. What was the number? Then make a puzzle like this for a partner.',
      a: '0.5, because 50 − 49.5 = 0.5. Moving two places adds 99 lots of the number. So to make your own, choose a number and take away 99 times it.',
    },
    notes: 'Let students choose their own start, and say that changing route is normal. In "Spot the mistake", ask for two things: where the working goes wrong, and what you would say to that student. Push it! question 31 uses a place value system that is not based on ten. It is hard, and worth a good ten minutes.',
  },
];
