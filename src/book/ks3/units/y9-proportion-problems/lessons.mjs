// Teacher lesson plans for this unit: the hand-written parts only. The rest is generated from page.html.
// Fields and rules: docs/ks3-lesson-plans-plan.md. Every number here goes through the maths accuracy gate.
export const LESSONS = [
  {
    title: 'There and back again',
    skills: [1, 2],
    can: [1, 2],
    hook: {
      ask: 'Kiosk A gives you 1.20 euros for every £1. Kiosk B, across the road, gives you £1 for every 1.15 euros. You start with £100 and walk to and fro. What happens?',
      options: ['You always lose money', 'You always end with £100', 'You gain every time'],
      payoff: 'You gain every time. At Kiosk A, £100 becomes 100 × 1.20 = 120 euros. At Kiosk B, 120 ÷ 1.15 is about £104.35. That is over £4 for crossing the road! In real life a kiosk pays you less when you change back, so you would lose.',
    },
    activity: {
      title: 'one clue is enough',
      steps: [
        'Secretly choose a ratio, such as 5 : 2, and a size for one part, such as £8. Work out both shares.',
        'Tell your partner the ratio and one share. They find the total.',
        'Swap. This time, give the ratio and the difference between the shares, and nothing else.',
      ],
      listen: '"which parts does this number belong to?" For 5 : 2, a share of £40 is 5 parts, so one part is £8 and the total is 7 × 8 = £56. A difference of £24 is 3 parts, and gives £8 again.',
    },
    routes: {
      build: [
        { q: 'Ann and Raj share money 5 : 3. Ann gets £45, so one part is £9. Find the total.', a: '£72' },
        { q: '£1 buys 1.60 dollars. Divide by 1.60 to change 40 dollars into pounds.', a: '£25' },
        { q: 'Red to green is 2 : 9. There are 28 more green, so 7 parts are 28. How many red?', a: '8' },
      ],
      use: [
        { q: 'Flour to sugar is 7 : 2. There are 350 g of flour. How much sugar?', a: '100 g' },
        { q: '£1 buys 1.30 dollars. Change £220 into dollars.', a: '286 dollars' },
        { q: '£1 buys 180 yen. Change 6300 yen into pounds.', a: '£35' },
      ],
      stretch: [
        { q: 'Jo and Kit share money 3 : 7. Kit gets £24 more than Jo. Find the total.', a: '£60' },
        { q: '£90 buys 99 euros. At the same rate, how many pounds buy 55 euros?', a: '£50' },
        { q: 'A : B is 2 : 3 and B : C is 4 : 5. A gets £16. What does C get?', a: '£30' },
      ],
    },
    notes: 'The slip to expect is treating a share as if it were the total. Ask "is this number one share, both shares or the gap?" and label a bar. For money, ask first "should I have more euros than pounds?" If £1 buys more than 1 euro, pounds to euros must go up.',
  },
  {
    title: 'The bar that shrank',
    skills: [3, 4],
    can: [3, 4],
    hook: {
      ask: 'A chocolate bar stays at the same price, but it is made 20% lighter. What has happened to the price of each gram?',
      options: ['Nothing', 'It is up by 20%', 'It is up by 25%'],
      payoff: 'It is up by 25%. Say the bar was 100 g for £1, which is 1p a gram. Now it is 80 g for £1, and 100 ÷ 80 = 1.25p a gram. The same money buys 4 parts where it bought 5. Any price and any size give the same result.',
    },
    activity: {
      title: 'beat the shop',
      steps: [
        'A shop sells nuts in three packs: 200 g for £1.50, 350 g for £2.45 and 500 g for £3.60. On three, hold up 1, 2 or 3 fingers for the best buy.',
        'Now find the price of 100 g in each. Was your hunch right?',
        'You run the shop. Set a price for a 1 kg pack, so that it is the best buy, but only just.',
      ],
      listen: 'the same unit for every pack. They cost 75p, 70p and 72p for 100 g, so the middle one wins. At 70p for 100 g, 1 kg costs £7, so the answer is £6.99.',
    },
    routes: {
      build: [
        { q: '6 cans cost £2.70: 45p each. 8 cans cost £3.44. Which is the better buy?', a: '8 cans, at 43p each' },
        { q: 'A recipe for 5 uses 400 g of rice. For 8 people, multiply by 8 ÷ 5 = 1.6. How much rice?', a: '640 g' },
        { q: '12 biscuits use 84 g of butter: 7 g each. How much do 20 biscuits use?', a: '140 g' },
      ],
      use: [
        { q: 'Which is the better buy: 400 g for £2.20 or 700 g for £3.71?', a: '700 g: 53p beats 55p for 100 g' },
        { q: 'A recipe for 6 people uses 450 g of potatoes. How much is needed for 10?', a: '750 g' },
        { q: 'Cans are 80p each. An offer is 4 for the price of 3. What does each can cost?', a: '60p' },
      ],
      stretch: [
        { q: '4 people need 200 g flour, 2 eggs, 250 ml milk. You have 500 g, 6 eggs, 500 ml. How many can you feed?', a: '8: the milk runs out first' },
        { q: '300 g of tea costs £2.40. 450 g is a better buy. What is the most it can cost?', a: '£3.59: at £3.60 they match' },
        { q: 'You need 3 shirts. Which is better: 3 for the price of 2, or 30% off each?', a: '3 for 2: you save 1/3, about 33%' },
      ],
    },
    notes: 'The slip to expect is dividing the wrong way, grams by pence, then choosing the smaller answer. Ask for the unit: "pence for 100 g" and the smallest wins. For recipes, one multiplier goes on everything. With a limit, find how many each ingredient could feed, then take the smallest.',
  },
  {
    title: 'One step leads to the next',
    skills: [5],
    can: [5],
    hook: {
      ask: 'If a hen and a half lays an egg and a half in a day and a half, how many eggs do 6 hens lay in 6 days?',
      options: ['6', '24', '36'],
      payoff: '24. Change one thing at a time. One hen and a half lay one egg and a half in 1 1/2 days, so 1 hen lays 1 egg in 1 1/2 days. Then 6 hens lay 6 eggs in 1 1/2 days. 6 days is 4 times as long, so they lay 4 × 6 = 24 eggs.',
    },
    activity: {
      title: 'plan the punch',
      kit: 'a calculator for each pair',
      steps: [
        'Make fruit punch for 30 people, 250 ml each: 3 parts juice to 2 parts lemonade. Juice is £1.20 for a 1 litre bottle. Lemonade is £1.60 for a 2 litre bottle.',
        'In pairs, list the questions you must answer, in order. No sums yet!',
        'Now do the sums. What does it cost? You must buy whole bottles.',
        'Charge 40p a cup. What is the profit?',
      ],
      listen: 'each answer feeding the next. 7.5 litres in all: 4.5 of juice and 3 of lemonade. That is 5 bottles and 2 bottles, so £6.00 + £3.20 = £9.20. The cups bring in £12, so the profit is £2.80.',
    },
    routes: {
      build: [
        { q: '6 litres for 100 km is 21 litres for 350 km. At £1.40 a litre, what does it cost?', a: '£29.40' },
        { q: '£80 goes up by 50% to £120. Then it goes down by 10%. What is it now?', a: '£108' },
        { q: '£70 in the ratio 3 : 4 is £30 and £40. Take 15% off the £40. What is left?', a: '£34' },
      ],
      use: [
        { q: 'A printer prints 24 pages in 3 minutes. How long do 200 pages take?', a: '25 minutes' },
        { q: 'A £18 box of tiles covers 1.5 m². What do tiles for a 6 m by 4 m floor cost?', a: '£288' },
        { q: '£1 buys 1.20 euros. Which is cheaper, £45 or 51 euros? By how much?', a: '51 euros, by £2.50' },
      ],
      stretch: [
        { q: 'A train goes 240 km in 3 hours. Another is 25% faster. How long does it take to go 150 km?', a: '1 1/2 hours' },
        { q: 'A cafe buys 40 cakes for £30. It sells them at £1.20. How many sales give a profit of £9 or more?', a: '33: 32 is just short' },
        { q: 'With 20% off, three shirts cost £36. What did one shirt cost before?', a: '£15' },
      ],
    },
    notes: 'The slip to expect is starting to calculate before there is a plan. Cover the numbers and ask "what is the story?" Then write one line for each step, with words and a unit. At the end, ask whether the answer is sensible: a journey for £3000 or a cake for 2p should stop anyone.',
  },
  {
    title: 'Mixed practice: milk in the tea',
    skills: 'mixed',
    can: [1, 2, 3, 4, 5],
    hook: {
      ask: 'One cup holds 100 ml of milk and another holds 100 ml of tea. Put 10 ml of milk into the tea and stir well. Put 10 ml of that mixture back into the milk. Is there more milk in the tea, or more tea in the milk?',
      options: ['More milk in the tea', 'More tea in the milk', 'Exactly the same'],
      payoff: 'Exactly the same. The mixture is tea to milk in the ratio 100 : 10, which is 10 : 1. So 10 ml of it has 10/11 of 10 ml of tea, about 9.1 ml. It takes about 0.9 ml of milk back, which leaves about 9.1 ml of milk in the tea. Each cup ends with 100 ml, so what left one cup was replaced by the other.',
    },
    deeper: {
      q: 'Jug A has juice and water in the ratio 3 : 1. Jug B has them in the ratio 1 : 3. How much of each makes 1 litre with juice and water in the ratio 2 : 3? Which ratios can you never make?',
      a: '300 ml of A and 700 ml of B. That has 225 + 175 = 400 ml of juice and 600 ml of water, which is 2 : 3. You can never make a drink stronger than A or weaker than B: every mix is at least a quarter juice and at most three quarters.',
    },
    notes: 'In question 32, ask how many parts the 12 new counters fill. In question 33, count the bags first. In question 34, grass is growing while the cows eat. Say each cow eats 1 portion a day: 200 portions go in 20 days, but only 150 in 10 days. What made the other 50?',
  },
];
