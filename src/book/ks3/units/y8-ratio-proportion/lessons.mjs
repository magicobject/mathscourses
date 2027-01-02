// Teacher lesson plans for this unit: the hand-written parts only. The rest is generated from page.html.
// Fields and rules: docs/ks3-lesson-plans-plan.md. Every number here goes through the maths accuracy gate.
export const LESSONS = [
  {
    title: 'Cats and mice',
    skills: [1, 2],
    can: [1, 2],
    hook: {
      ask: '5 cats catch 5 mice in 5 minutes. At the same rate, how many cats does it take to catch 100 mice in 100 minutes?',
      options: ['5', '20', '100'],
      payoff: '5. Find out what one cat does. 5 cats catch 5 mice in 5 minutes, so each cat catches 1 mouse in 5 minutes. In 100 minutes one cat catches 20 mice. So 5 cats catch 100. 100 feels right because the three numbers match, but the extra time does all the extra work.',
    },
    activity: {
      title: 'along or across?',
      steps: [
        'Write two equal ratios with whole numbers, such as 6 : 9 = 10 : 15. Hide one number.',
        'Your partner finds it, and says which way was easier: along, from one ratio to the other, or across, inside one ratio.',
        'Swap. Can you make one that is hard along but easy across?',
      ],
      listen: 'in 6 : 9 = 10 : □, going along from 6 to 10 is awkward. Across, 9 is 1.5 times 6, so the missing number is 1.5 × 10 = 15. Both ways multiply. Nobody should be adding 3.',
    },
    routes: {
      build: [
        { q: '4 : 9 = 24 : □. From 4 to 24 is × 6, so work out 9 × 6.', a: '54' },
        { q: '5 pens cost £3.50, so 1 pen costs 70p. How much are 8 pens?', a: '£5.60' },
        { q: 'Is 9 : 6 the same ratio as 24 : 16? Simplify both.', a: 'Yes: both are 3 : 2' },
      ],
      use: [
        { q: '□ : 7 = 32 : 56. Find the missing number.', a: '4' },
        { q: '9 tickets cost £63. How much are 14 tickets?', a: '£98' },
        { q: '8 identical books weigh 6 kg. How much do 12 of them weigh?', a: '9 kg' },
      ],
      stretch: [
        { q: '8 : 14 = 12 : □. Find the missing number.', a: '21' },
        { q: '7 notebooks cost £9.10. What is the most you can buy with £20?', a: '15: they are £1.30 each' },
        { q: '□ : 4 = 9 : □. Both boxes hold the same positive number. What is it?', a: '6' },
      ],
    },
    notes: 'The slip to expect is adding in place of multiplying: 2 : 5 becomes 4 : 7. Draw it as 2 red and 5 blue, then another lot of the same. For the unitary method, write "1 pen costs" in words before any number, so that students divide the right way round.',
  },
  {
    title: 'A baby the size of you',
    skills: [3, 4],
    can: [3, 4],
    hook: {
      ask: 'A new baby is about 50 cm long, and its head is about a quarter of that. Scale the whole baby up until it is 160 cm tall. How tall is its head now?',
      options: ['About 20 cm, like a real one', 'About 30 cm', 'About 40 cm'],
      payoff: 'About 40 cm. The head starts at 12.5 cm. From 50 to 160 is × 3.2, and 12.5 × 3.2 = 40. Scaling keeps the ratio, so the head is still a quarter of the height. Measure yours from chin to crown: it will be about half that. So growing up is not like scaling a recipe. The body grows much more than the head does.',
    },
    activity: {
      title: 'one fact is enough',
      steps: [
        'In secret, write two amounts, such as 12 and 20. Tell your partner their ratio in simplest form, 3 : 5.',
        'Give one more fact: one of the amounts, the total, or the difference. Your partner finds both amounts.',
        'Play three times. Use a different kind of fact each time.',
      ],
      listen: 'the first question is always "how many parts is that?" With 3 : 5, a total of 32 is 8 parts, but a difference of 8 is only 2 parts. Each time one part is 4.',
    },
    routes: {
      build: [
        { q: 'A recipe for 4 uses 180 g of pasta. For 14 people, 14 ÷ 4 = 3.5. Multiply.', a: '630 g' },
        { q: 'Red to blue is 3 : 7. There are 21 red, so one part is 7. How many are blue?', a: '49' },
        { q: 'Ali to Bo is 5 : 9. Bo gets £24 more. That is 4 parts, so one part is £6. Find both.', a: '£30 and £54' },
      ],
      use: [
        { q: 'A recipe for 10 scones uses 350 g of flour. How much is that for 16 scones?', a: '560 g' },
        { q: 'Lemon to water is 2 : 9. There are 60 ml of lemon. How much water is there?', a: '270 ml' },
        { q: 'Adults to children is 4 : 9. There are 35 more children than adults. How many adults?', a: '28' },
      ],
      stretch: [
        { q: 'Oil to vinegar is 5 : 2. You have 200 ml and 90 ml. How much can you mix?', a: '280 ml at most' },
        { q: 'Ann, Ben and Cal share 2 : 3 : 7. Cal gets £40 more than Ann. Find the total.', a: '£96' },
        { q: '600 g of sugar and flour is 1 : 4. How much sugar must you add to make it 1 : 3?', a: '40 g' },
      ],
    },
    notes: 'The slip to expect is treating any number in the question as the total. Draw the bar and write the number over the parts it belongs to: one share, all of them, or only the extra. For recipes, ask "how many times as many people?" and never "how many more?"',
  },
  {
    title: 'The drying cucumbers',
    skills: [5],
    can: [5],
    hook: {
      ask: '100 kg of cucumbers are 99% water. They lie in the sun until they are 98% water. How much do they weigh now?',
      options: ['99 kg', '98 kg', '50 kg'],
      payoff: '50 kg. At the start, 1 kg is solid and 99 kg is water. The sun takes away only water, so there is still 1 kg of solid. Now that 1 kg is 2% of the total, which is 1/50, so the total is 50 kg. Solid to water has gone from 1 : 99 to 1 : 49. A change from 99% to 98% sounds tiny, but half the weight has gone.',
    },
    activity: {
      title: 'three scraps, one family',
      kit: 'scrap paper',
      steps: [
        'In threes, agree a ratio x : y, such as 4 : 5. On separate scraps, write the ratio, x as a fraction of the total, and the rule "y = □x". Make three families.',
        'Add one false scrap that might fool someone. Mix them all up and swap with another table.',
        'Sort the scraps into families. Which one is false, and what slip does it show?',
      ],
      listen: 'for 4 : 5, x is 4/9 of the total and y = 1.25x. The best false scrap is 4/5. It is a true fact about x and y, but it compares x with y and not with the total.',
    },
    routes: {
      build: [
        { q: 'x : y is 5 : 7. That is 12 parts. What fraction of the total is x?', a: '5/12' },
        { q: 'x : y is always 1 : 6, so y is 6 times x. Write that as an equation.', a: 'y = 6x' },
        { q: 'x : y is always 4 : 10. 10 ÷ 4 = 2.5, so y = 2.5x. Find y when x = 6.', a: '15' },
      ],
      use: [
        { q: 'Gold to copper in a ring is 7 : 3. What fraction is copper?', a: '3/10' },
        { q: 'x : y is always 2 : 9. Write y in terms of x.', a: 'y = 4.5x' },
        { q: 'x : y is always 4 : 3. Find y when x = 32.', a: '24' },
      ],
      stretch: [
        { q: 'y = 3.5x. Write x : y with whole numbers, in simplest form.', a: '2 : 7' },
        { q: 'A drink is 1/6 cordial. You double the cordial and add no water. What fraction is cordial now?', a: '2/7' },
        { q: 'x : y is 3 : 5 and x + y = 56. Find y − x.', a: '14' },
      ],
    },
    notes: 'The slip to expect is 2 : 5 giving 2/5 of the total. Ask "where are the other parts?" and draw all 7. For y in terms of x, test the equation with the numbers in the ratio: when x is 2, does y come out as 5?',
  },
  {
    title: 'Mixed practice: who is dancing?',
    skills: 'mixed',
    can: [1, 2, 3, 4, 5],
    hook: {
      ask: 'At a school dance, each couple is one Year 8 and one Year 9. 2/3 of the Year 8s are dancing with 3/4 of the Year 9s. Are there more Year 8s or more Year 9s at the dance?',
      options: ['More Year 8s', 'More Year 9s', 'The same number'],
      payoff: 'More Year 8s. The dancers come in pairs, so the two numbers dancing are equal. Say 6 of each are dancing. 6 is 2/3 of 9, so there are 9 Year 8s. 6 is 3/4 of 8, so there are 8 Year 9s. Any other number of couples gives the same ratio, 9 : 8. A smaller fraction of a bigger group makes the same number.',
    },
    deeper: {
      q: 'Ann, Bo and Cy always run at their own steady speeds. In a 100 metre race Ann beats Bo by 10 metres. Bo beats Cy by 10 metres. By how much does Ann beat Cy? Then Ann starts 10 metres behind the line. Does she tie with Bo?',
      a: '19 metres. Ann to Bo is 100 : 90. Cy runs 90 metres for every 100 of Bo’s, so when Bo has run 90, Cy has run 81. In the second race they do not tie. While Ann runs 110 metres, Bo runs 99. Ann still wins, by 1 metre.',
    },
    notes: 'In question 32, B is in both ratios, so make its two numbers match. In question 33, find how many lots of the recipe each ingredient allows: the smallest decides. For question 34, the difference between the ages never changes, so compare how many parts it is now and later.',
  },
];
