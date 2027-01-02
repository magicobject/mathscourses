// Teacher lesson plans for this unit: the hand-written parts only. The rest is generated from page.html.
// Fields and rules: docs/ks3-lesson-plans-plan.md. Every number here goes through the maths accuracy gate.
export const LESSONS = [
  {
    title: 'Same mix or not?',
    skills: [1, 2],
    can: [1, 2],
    hook: {
      ask: 'Pink paint is made from 2 tins of red and 6 tins of white. You stir in one more tin of each. What happens to the colour?',
      options: ['It gets redder', 'It gets paler', 'It stays the same pink'],
      payoff: 'It gets redder. 2 : 6 simplifies to 1 : 3, so each tin of red had 3 tins of white. Now it is 3 : 7. To keep the same pink, 3 tins of red would need 9 of white. Adding the same amount to both parts changes this mix. Multiplying both parts by the same number never does.',
    },
    activity: {
      title: 'find your family',
      steps: [
        'Secretly choose 1 : 2, 2 : 3 or 3 : 4. Multiply both parts by a number of your choice and write the new ratio large on a whiteboard.',
        'Walk round without talking. Find everyone whose ratio belongs to the same family as yours.',
        'Each family checks its members, then says its name in simplest form.',
      ],
      listen: 'the simplest form is the family name. 12 : 16 and 30 : 40 look different, but both are 3 : 4. Dividing both parts by the same number is the test, not how close the numbers are.',
    },
    routes: {
      build: [
        { q: 'A case holds 5 pens and 9 pencils. Pencils to pens is 9 : ?', a: '9 : 5' },
        { q: '14 : 21: the highest common factor is 7. Divide both parts by 7.', a: '2 : 3' },
        { q: '3 metres to 60 centimetres: 3 metres is 300 centimetres. Simplify 300 : 60.', a: '5 : 1' },
      ],
      use: [
        { q: 'A choir has 16 altos and 28 sopranos. Write altos to sopranos in simplest form.', a: '4 : 7' },
        { q: 'Write 54 : 36 in simplest form.', a: '3 : 2' },
        { q: 'Write 45 minutes to 2 hours in simplest form.', a: '3 : 8' },
      ],
      stretch: [
        { q: '□ : 35 is the same ratio as 18 : 42. Find the missing number.', a: '15: both are 3 : 7' },
        { q: 'A bag has 24 red and 18 blue counters. How many blue must you add to make red to blue 2 : 3?', a: '18, to make 36 blue' },
        { q: 'Write 1/2 : 1/3 with whole numbers, in simplest form.', a: '3 : 2. Multiply both parts by 6' },
      ],
    },
    notes: 'Three slips to expect: the parts in the wrong order, two different units, and stopping before the simplest form. Have students write the words above the numbers, such as "boys : girls". Then ask "does anything still divide both?"',
  },
  {
    title: 'Eight loaves, three people',
    skills: [3, 4],
    can: [3, 4],
    hook: {
      ask: 'Ann has 5 loaves and Ben has 3. A hungry traveller joins them and all three eat equal shares of the 8 loaves. The traveller leaves 8 coins to pay for the food. What is the fair split for Ann and Ben?',
      options: ['4 coins each', '5 for Ann, 3 for Ben', '7 for Ann, 1 for Ben'],
      payoff: '7 for Ann and 1 for Ben. Cut each loaf into 3 pieces: 24 pieces, so 8 each. Ann brought 15 pieces and ate 8, so she gave away 7. Ben brought 9 and ate 8, so he gave away 1. The coins pay for what they gave, and that is 7 : 1. A split of 5 and 3 forgets that Ann and Ben ate too.',
    },
    activity: {
      title: 'hands up, hands down',
      steps: [
        'Twelve students stand in a line. They show hands up to hands down in the ratio 1 : 2.',
        'Now 1 : 3, then 5 : 1. Before they move, everyone else writes how many students will have a hand up, and what fraction of the line that is.',
        'Which ratios can twelve people not show? Find two.',
      ],
      listen: '4, 3 and 10 students with a hand up, which is 1/3, 1/4 and 5/6 of the line. 1 : 4 and 3 : 2 cannot be shown, because 12 does not share into 5 equal parts. In simplest form, the parts must add up to a number that divides 12.',
    },
    routes: {
      build: [
        { q: 'Cats to dogs is 3 : 8. That is 11 parts. What fraction are cats?', a: '3/11' },
        { q: 'Share 50 in the ratio 1 : 4. There are 5 parts, so one part is 10.', a: '10 and 40' },
        { q: 'Share £28 in the ratio 5 : 2. There are 7 parts, so one part is £4.', a: '£20 and £8' },
      ],
      use: [
        { q: 'Circles to squares is 9 : 11. What fraction of the shapes are squares?', a: '11/20' },
        { q: 'Share 96 in the ratio 5 : 7.', a: '40 and 56' },
        { q: 'Share £4.50 in the ratio 1 : 8.', a: '50p and £4' },
      ],
      stretch: [
        { q: '5/14 of a crowd are children. Write the ratio of children to adults.', a: '5 : 9' },
        { q: 'Ama and Jo share some money in the ratio 7 : 4. Ama gets £15 more than Jo. How much do they share?', a: '£55: 3 parts are £15, so one part is £5' },
        { q: 'Boys to girls in a class is 4 : 7. There are between 20 and 35 students. How many could there be?', a: '22 or 33' },
      ],
    },
    notes: 'The slip to expect is using one part of the ratio as the whole, so that 3 : 2 becomes 3/2, or 60 is divided by 3. Draw a bar and count all its boxes every time. Ask for a check at the end: the shares must add up to the amount.',
  },
  {
    title: 'Mixed practice: two bags, one bowl',
    skills: 'mixed',
    can: [1, 2, 3, 4, 5],
    hook: {
      ask: 'Two bags hold the same number of sweets. In one, mints to toffees is 1 : 1. In the other it is 1 : 3. You tip both into one bowl. What is mints to toffees now?',
      options: ['1 : 2', '3 : 5', 'You cannot tell'],
      payoff: '3 : 5. Say each bag holds 8. The first has 4 mints and 4 toffees. The second has 2 mints and 6 toffees. The bowl has 6 mints and 10 toffees, which is 3 : 5. Any equal bags give the same answer. Adding the parts gives 2 : 4, or 1 : 2, but a part in one bag is not the same size as a part in the other.',
    },
    deeper: {
      q: 'Kim is 4 and her brother is 12, so their ages are in the ratio 1 : 3. What will it be in 4 years? When will it be 3 : 4? Will it ever be 1 : 1?',
      a: 'In 4 years they are 8 and 16, so 1 : 2. The gap is always 8 years. In 3 : 4 the gap is 1 part, so a part is 8 years and they are 24 and 32. That is in 20 years. It gets closer and closer to 1 : 1 but never reaches it, because the gap never closes.',
    },
    notes: 'In question 21 the 18 dogs are 6 parts, so find one part first. In question 31, ask which colour runs out first. For question 32, use 10 red and 10 blue counters: move 3 across, mix them, and move any 3 back. Count, then try it again.',
  },
];
