// Teacher lesson plans for this unit: the hand-written parts only. The rest is generated from page.html.
// Fields and rules: docs/ks3-lesson-plans-plan.md. Every number here goes through the maths accuracy gate.
export const LESSONS = [
  {
    title: 'Money that grows while you sleep',
    skills: [1, 2],
    can: [1, 2],
    hook: {
      ask: 'You save some money at 5% simple interest a year and leave it there. How long until you have twice as much as you started with?',
      options: ['10 years', '20 years', 'It depends how much you save'],
      payoff: '20 years, however much you save. To double, you need interest of 100% of what you put in. At 5% a year, that takes 100 ÷ 5 = 20 years. Try it: £100 earns £5 a year, and £5 × 20 = £100. £3000 earns £150 a year, and £150 × 20 = £3000.',
    },
    activity: {
      title: 'same £90',
      kit: 'a calculator for each pair',
      steps: [
        'Choose an amount, a rate of simple interest and a number of years that earn exactly £90 in total.',
        'Change two of your three numbers so that it still earns £90.',
        'Find as many ways as you can. What is the quickest way to make a new one?',
      ],
      listen: '£500 at 6% for 3 years works, and so does £1000 at 3% for 3 years. Halve one number and double another, and the interest stays the same.',
    },
    routes: {
      build: [
        { q: '£300 at 4% simple interest earns £12 a year. How much in 5 years?', a: '£60' },
        { q: '£700 at 3% simple interest earns £21 a year. What is in the account after 2 years?', a: '£742' },
        { q: 'A £70 coat, plus 20% VAT: 10% is £7. What is the price with VAT?', a: '£84' },
      ],
      use: [
        { q: '£250 is saved at 6% simple interest for 3 years. How much interest?', a: '£45' },
        { q: 'A phone is £240 before VAT at 20%. What is the price with VAT?', a: '£288' },
        { q: 'A game costs £66 with VAT at 20%. What was it before VAT?', a: '£55' },
      ],
      stretch: [
        { q: '£480 grows to £552 in 3 years at simple interest. What is the rate?', a: '5%: £24 a year' },
        { q: '£350 is saved at 4% simple interest. How long until it has earned £70?', a: '5 years' },
        { q: 'VAT at 20% adds £9 to a price. What is the price with VAT?', a: '£54' },
      ],
    },
    notes: 'The slip to expect is taking 20% off to remove VAT. Test it: £50 with VAT is £60, but 20% off £60 is £48. Divide by 1.2 instead. For interest, ask "is that the interest, or all the money in the account?" The questions swap between the two.',
  },
  {
    title: 'The trader who bought it back',
    skills: [3, 4],
    can: [3, 4],
    hook: {
      ask: 'Zara buys a bike for £60 and sells it for £70. Then she buys it back for £80 and sells it again for £90. How much profit has she made?',
      options: ['Nothing', '£10', '£20', '£30'],
      payoff: '£20. Add up what went out: £60 + £80 = £140. Add up what came in: £70 + £90 = £160. The profit is £160 − £140 = £20. £10 is tempting, because buying back at £80 feels like losing £10. But it is two separate deals, and each one made £10.',
    },
    activity: {
      title: 'haggle',
      kit: 'a calculator for each pair',
      steps: [
        'One of you is a trader. A rug cost you £40, and you add 50% to set your price. What is it?',
        'Your customer asks for 10% off. Do you still make a profit? How much?',
        'What is the biggest whole-number percentage you can take off without making a loss?',
      ],
      listen: 'the price is £60. With 10% off it is £54, a profit of £14. The biggest discount is 33%, which gives £40.20. 34% gives £39.60, a loss. It is not 50%, because the discount is a percentage of £60 and the profit was a percentage of £40.',
    },
    routes: {
      build: [
        { q: '£45 with 20% off: you pay 80%, so multiply by 0.8.', a: '£36' },
        { q: 'Pay is £14 an hour, with a 5% rise. 5% of £14 is 70p. What is the new pay?', a: '£14.70 an hour' },
        { q: 'Bought for £30, sold for £39: the profit is £9. What percentage of £30 is that?', a: '30%' },
      ],
      use: [
        { q: 'A £140 chair has 35% off. What is the sale price?', a: '£91' },
        { q: 'A phone is bought for £75 and sold for £60. What is the percentage loss?', a: '20%' },
        { q: 'A hat costs a shop £16. It is sold at a 75% profit. What is the selling price?', a: '£28' },
      ],
      stretch: [
        { q: 'After 15% off, a bag costs £68. What was the full price?', a: '£80' },
        { q: 'A shop buys a box of 12 mugs for £30 and sells them for £3.50 each. What is the percentage profit?', a: '40%' },
        { q: 'Two bikes sell for £120 each: one at a 20% profit, one at a 20% loss. Profit or loss overall?', a: '£10 loss: they cost £100 and £150' },
      ],
    },
    notes: 'The slip to expect is dividing by the selling price. Percentage profit is always out of what was paid, the cost price. Ask "how much did the shop spend?" and write that as 100%. For a discount, ask "what percentage do you still pay?"',
  },
  {
    title: 'Is big always best?',
    skills: [5],
    can: [5],
    hook: {
      ask: 'For £10 you can have two square pizzas that are 20 cm wide, or one square pizza that is 30 cm wide. Which gives you more pizza?',
      options: ['Two 20 cm pizzas', 'One 30 cm pizza', 'They are the same'],
      payoff: 'One 30 cm pizza. Its area is 30 × 30 = 900 square centimetres. The small ones are 20 × 20 = 400 each, so two make only 800. For the same £10, more pizza is the better buy. Add up the widths and you get 40 against 30, but you do not eat the width.',
    },
    activity: {
      title: 'hide the bargain',
      kit: 'a calculator for each pair',
      steps: [
        'In pairs, invent three packs of the same thing, in different sizes. Choose the prices so that the best buy is hard to spot.',
        'Swap with another pair. Guess the best buy in ten seconds. Then work it out and put all three in order.',
        'Tell them how you did it. Whose prices fooled the most people?',
      ],
      listen: 'everyone compares the same amount: one item, or 100 g. For example, 4 for £3.40, 6 for £5.04 and 10 for £8.60 are 85p, 84p and 86p each, so the middle pack wins. If two packs tie, change one price by a few pence.',
    },
    routes: {
      build: [
        { q: '6 eggs cost £1.50 and 10 cost £2.40. Find the price of one egg in each box.', a: '25p and 24p' },
        { q: '800 g costs £3.60. Divide by 8 to find the price of 100 g.', a: '45p' },
        { q: '3 pens for £2.10 is 70p each. Is 5 for £3.25 better?', a: 'Yes: 65p each' },
      ],
      use: [
        { q: 'Which is the better buy: 300 g for £2.10 or 500 g for £3.40?', a: '500 g: 68p beats 70p for 100 g' },
        { q: 'A 1.5 kg bag costs £4.20. What is the price of 1 kg?', a: '£2.80' },
        { q: 'Tickets are £6.75 each, or 4 for £26. How much does the offer save on 4?', a: '£1' },
      ],
      stretch: [
        { q: '750 ml costs £1.80. What must 2 litres cost to be the better buy?', a: 'Less than £4.80' },
        { q: '"Buy one, get one half price." What percentage is that off two?', a: '25%' },
        { q: 'A 400 g pack shrinks to 250 g. The price stays the same. What is the rise in price per gram?', a: '60%, as 400 ÷ 250 = 1.6' },
      ],
    },
    notes: 'The slip to expect is mixing units: pounds with pence, or grams with kilograms. Write the units in every line. Some students find grams per pound instead. That works too, but then the greater number wins. The best buy is only best if you can use it all.',
  },
  {
    title: 'Mixed practice: the stolen £50',
    skills: 'mixed',
    can: [1, 2, 3, 4, 5],
    hook: {
      ask: 'A thief steals a £50 note from a till. Later he comes back, buys £30 of food with the same note, and gets £20 change. How much has the shop lost?',
      options: ['£20', '£50', '£70', '£100'],
      payoff: '£50. When he buys the food, the stolen note goes back into the till. What has left the shop for good is £30 of food and £20 in change. Buying the food was an ordinary sale: only the theft was a loss. If you said a little less, because the food cost the shop less than £30, that is good thinking too.',
    },
    deeper: {
      q: 'Ash saves £500 at 4% simple interest. Bea saves £400 at 6% simple interest. After how many years will they have the same amount? How much will each have?',
      a: '25 years. Ash gets £20 a year and Bea gets £24, so Bea catches up by £4 a year. She starts £100 behind, and 100 ÷ 4 = 25. Ash has 500 + 500 and Bea has 400 + 600, so each has £1000.',
    },
    notes: 'In question 32, find what percentage of the start Jo has after 8 years. In question 33, keep a list with two columns, money out and money in. In question 34, find how many bottles you really pay for each time, and compare that with 67% of the full price.',
  },
];
