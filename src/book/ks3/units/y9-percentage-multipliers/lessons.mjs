// Teacher lesson plans for this unit: the hand-written parts only. The rest is generated from page.html.
// Fields and rules: docs/ks3-lesson-plans-plan.md. Every number here goes through the maths accuracy gate.
export const LESSONS = [
  {
    title: 'The price on the torn label',
    skills: [1],
    can: [1],
    hook: {
      ask: 'A shop is closing down. Everything is 90% off. A bike now costs £50. What did it cost before the sale?',
      options: ['£95', '£140', '£500'],
      payoff: '£500. Only 10% of the price is left, and that 10% is £50. So the whole price is £50 ÷ 0.1 = £500. If you said £95, you added 90% of £50. Check it: 90% off £95 leaves only £9.50. The 90% was taken from the old price, not the new one.',
    },
    activity: {
      title: 'sale tag swap',
      kit: 'scrap paper, and a calculator each',
      steps: [
        'Choose a secret price from £20 to £200 and a reduction such as 15% or 40%. Work out the sale price. Write "Now £…, …% off" on the front and the secret price on the back.',
        'Walk round and pair up. Each find the other’s secret price, then check the back. Swap tags and find someone new.',
        'After five minutes, sit down. Which tag was the hardest, and why?',
      ],
      listen: 'first "it must be more than that", then the multiplier for what is left, then a division. For "now £52, 35% off", 65% is left and 52 ÷ 0.65 = 80. Adding 35% of £52 gives £70.20, and the back of the tag will show that it is wrong.',
    },
    routes: {
      build: [
        { q: '10% off, and now £54. So 90% is £54. Work out 54 ÷ 0.9.', a: '£60' },
        { q: '60% off, and now £34. So 40% is £34. Work out 34 ÷ 0.4.', a: '£85' },
        { q: 'A school shrinks by 5% to 380 students. 380 is 95%. How many before?', a: '400' },
      ],
      use: [
        { q: 'A coat has 30% off and now costs £105. What did it cost before?', a: '£150' },
        { q: 'The number of birds on a lake falls by 18% to 205. How many were there?', a: '250' },
        { q: 'A game has 65% off and now costs £14. What did it cost before?', a: '£40' },
      ],
      stretch: [
        { q: '20% off saves you £9. What do you pay?', a: '£36: the full price was £45' },
        { q: 'A price is halved. Then 20% comes off the new price. It is now £36. How much was it at first?', a: '£90' },
        { q: 'n% off £25 leaves exactly £n. What is n?', a: '20: 20% off £25 leaves £20' },
      ],
    },
    notes: 'The slip to expect is adding the same percentage back on. Do not just correct it: make students check by taking the reduction off their answer. A bar split into "gone" and "left" shows that the price you know is the "left" part. Ask "what percentage is this amount?" before any calculating.',
  },
  {
    title: 'Which amount is the 100%?',
    skills: [2, 3],
    can: [2, 3],
    hook: {
      ask: 'A shop sells two bikes for £120 each. On one it makes a 20% profit. On the other it makes a 20% loss. How has it done overall?',
      options: ['It has made money', 'It has lost money', 'It is exactly level'],
      payoff: 'It has lost £10. The profit and the loss are percentages of what the shop paid. The first bike cost 120 ÷ 1.2 = £100, a profit of £20. The second cost 120 ÷ 0.8 = £150, a loss of £30. It paid £250 and got back £240. The two lots of 20% are not equal, because they are of different amounts.',
    },
    activity: {
      title: 'stand up for the original',
      steps: [
        'Listen to each one. Stand if the amount you hear is the 100%. Stay sitting if it is the amount after the change. Hands still, no calculating.',
        'A £40 hat goes up by 15%. After a 20% rise, a ticket is £30. With 20% VAT added, a bill is £54. A £65 bill needs 20% VAT added. Today’s 90 fans are 50% more than last week.',
        'In pairs, make up one of each kind and test another pair.',
      ],
      listen: 'stand, sit, sit, stand, sit. Standing means multiply, and sitting means divide. The three you sit for started at £25, £45 and 60 fans.',
    },
    routes: {
      build: [
        { q: 'A price goes up 10% to £66. The multiplier is 1.1. Work out 66 ÷ 1.1.', a: '£60' },
        { q: 'With 20% VAT added, a bill is £42. Work out 42 ÷ 1.2.', a: '£35' },
        { q: '25% off, and now £90. It was 90 ÷ 0.75 = £120. How much is saved?', a: '£30' },
      ],
      use: [
        { q: 'A rent goes up by 4% to £676 a month. What was it before?', a: '£650' },
        { q: 'With 20% VAT added, a phone costs £186. How much of that is VAT?', a: '£31' },
        { q: 'A game has 40% off and now costs £33. How much is saved?', a: '£22' },
      ],
      stretch: [
        { q: 'A 30% rise adds £48 to a price. What is the new price?', a: '£208' },
        { q: 'A bill has 20% VAT added. What fraction of the final bill is VAT?', a: '1/6: 20 parts out of 120' },
        { q: 'Ann has 25% more money than Ben. Together they have £90. How much has each?', a: 'Ben £40, Ann £50' },
      ],
    },
    notes: 'Underline the words that tell you which amount is the original: "before", "added", "after". The slip to expect is finding 20% of a bill that already has VAT in it. Read the last line of each question again at the end: some want the old price, and some want the change.',
  },
  {
    title: 'Again and again and again',
    skills: [4, 5],
    can: [4, 5],
    hook: {
      ask: 'One bank pays 100% interest once a year, so £1 becomes £2. Another pays 1% a hundred times in the year, on everything in the account. What does £1 become there?',
      options: ['£2.00', 'About £2.70', 'About £100'],
      payoff: 'About £2.70. The multiplier is 1.01, used 100 times, and 1.01^(100) is about 2.70. It beats £2 because each payment earns interest too. What about smaller, faster payments? They help, but less and less: however finely you split the 100%, £1 never grows to £2.72.',
    },
    activity: {
      title: 'race to half',
      kit: 'a calculator for each pair',
      steps: [
        'A van loses the same percentage of its value every year. How many years until it is worth less than half? Write a guess for 10% a year.',
        'Find out: start at 1 and keep multiplying by 0.9.',
        'Share out 5%, 20% and 30% round the room. Guess first, then find the number of years.',
      ],
      listen: 'surprise that 10% a year takes 7 years and not 5. Each year takes 10% of a smaller amount. 5% takes 14 years, 20% takes 4 and 30% takes 2, because 0.7² = 0.49.',
    },
    routes: {
      build: [
        { q: '£3000 falls by 20% a year for 2 years. Work out 3000 × 0.8 × 0.8.', a: '£1920' },
        { q: '40 cells grow by 50% an hour for 3 hours. 1.5³ = 3.375. How many cells?', a: '135' },
        { q: '4% simple interest on £700 is £28 a year. How much interest in 5 years?', a: '£140' },
      ],
      use: [
        { q: 'A £9000 car loses 30% of its value each year. What is it worth after 3 years?', a: '£3087' },
        { q: '£400 earns 6% compound interest for 2 years. What is the total?', a: '£449.44' },
        { q: '£1500 earns 2% simple interest a year. How much interest in 6 years?', a: '£180' },
      ],
      stretch: [
        { q: 'After losing 10% a year for 2 years, a van is worth £9720. What was it worth at first?', a: '£12,000' },
        { q: 'With compound interest, £250 grows to £360 in 2 years. What is the rate?', a: '20%: 360 ÷ 250 = 1.44 = 1.2²' },
        { q: 'A price goes up 50%, then down 50%. What single change is that?', a: 'A fall of 25%: 1.5 × 0.5 = 0.75' },
      ],
    },
    notes: 'This is GCSE work, so it is a bonus. The slip to expect is adding the percentages, so that 20% off twice becomes 40% off. Write each year on its own line once. Then show that a power of the multiplier does it in one go. For simple interest, every year adds the same amount.',
  },
  {
    title: 'Mixed practice: can you save it all?',
    skills: 'mixed',
    can: [1, 2, 3, 4, 5],
    hook: {
      ask: 'Three gadgets each say they cut the fuel a car needs: one by 40%, one by 30% and one by 30%. You fit all three. How much fuel does the car need now?',
      options: ['None at all', 'About 30% of what it did', 'About 50% of what it did'],
      payoff: 'About 30% of what it did, if each gadget does what it says. 40 + 30 + 30 = 100, but each cut is taken from what is left, not from the start. Multiply: 0.6 × 0.7 × 0.7 = 0.294, so it still needs 29.4% of the fuel. However many cuts like this you make, you never get to zero.',
    },
    deeper: {
      q: 'Put a price up by 10%, then take 10% off the new price. Do the same with 20% and with 30%. What single change is each one? Predict 40%, and find a rule.',
      a: 'Falls of 1%, 4% and 9%, because 1.1 × 0.9 = 0.99, 1.2 × 0.8 = 0.96 and 1.3 × 0.7 = 0.91. So 40% gives a fall of 16%. Square the number of tens to get the percentage. It works because (1 + a)(1 − a) = 1 − a². The order does not matter.',
    },
    notes: 'In question 32, go back one step at a time: undo the 10%, then the 20%. In question 33, find both original prices before comparing. In question 34, start at 1 and keep multiplying by 1.07 until you pass 2. For every backwards question, run the answer forwards to check it.',
  },
];
