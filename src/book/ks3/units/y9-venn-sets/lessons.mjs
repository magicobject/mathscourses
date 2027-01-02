// Teacher lesson plans for this unit: the hand-written parts only. The rest is generated from page.html.
// Fields and rules: docs/ks3-lesson-plans-plan.md. Every number here goes through the maths accuracy gate.
export const LESSONS = [
  {
    title: 'Three fish',
    skills: [1, 2],
    can: [1, 2, 5],
    hook: {
      ask: 'Two fathers and two sons go fishing. Each of them catches one fish and keeps it. They bring home three fish in all. Is that possible?',
      options: ['No: that is four people', 'Only if one fish got away', 'Yes, with nothing lost'],
      payoff: 'Yes, with nothing lost. There are only three people: a boy, his father and his grandfather. Draw two circles, for fathers and sons. The grandfather goes in fathers only and the boy in sons only. The boy\'s father is also a son, so he is in the overlap. 2 + 2 counts him twice, so take 1 away.',
    },
    activity: {
      title: 'hands-up Venn',
      steps: [
        'Left hand up if you like olives. Right hand up if you like mushrooms. Where are you in the Venn diagram?',
        'Count all the left hands, all the right hands, and the people with both up.',
        'Work out how many have neither. Then count them to check.',
      ],
      listen: 'left + right − both gives everyone with at least one hand up. The rest of the class have neither. If someone adds only the left and right hands, ask who was counted twice. Play again with two new questions.',
    },
    routes: {
      build: [
        { q: 'Factor pairs of 12 are 1 × 12, 2 × 6 and 3 × 4. List the factors in order.', a: '1, 2, 3, 4, 6, 12' },
        { q: '16 sing, 13 dance and 6 do both. Sing only is 16 − 6 = 10. Find dance only.', a: '7' },
        { q: 'Multiples of 7 below 40 start 7, 14. Finish the list.', a: '21, 28, 35' },
      ],
      use: [
        { q: 'How many square numbers are there from 1 to 150?', a: '12: the last is 144' },
        { q: 'Of 50 people, 31 have a cat, 24 a dog and 9 both. How many have neither?', a: '4' },
        { q: '12 play only tennis, 5 play both, and 14 play badminton. How many play at least one?', a: '26' },
      ],
      stretch: [
        { q: 'Of 30 pupils, 21 like art and 17 music. Find the least and most who could like both.', a: '8 and 17' },
        { q: 'How many numbers from 1 to 20 are neither even nor a multiple of 3?', a: '7: 1, 5, 7, 11, 13, 17, 19' },
        { q: 'Any of Ann, Bo and Cy may come, or nobody. How many guest lists are there?', a: '8' },
      ],
    },
    notes: 'The slip to expect is writing a whole circle total in the "only" part. Fill in the overlap first, every time. Then put a finger round the whole circle and add: does it match the question? Last, check that all four parts add up to everyone.',
  },
  {
    title: 'Rows, columns and a surprise',
    skills: [3, 4],
    can: [3, 4],
    hook: {
      ask: 'This is a made-up illness. 10 people in every 1000 have it. A test gives the right answer for 90% of the people who have it, and for 90% of those who do not. Your test says yes. How likely is it that you have the illness?',
      options: ['About 90%', 'About 50%', 'Less than 10%'],
      payoff: 'Less than 10%. Put 1000 people in a two-way table. Of the 10 who are ill, 9 get a yes. Of the 990 who are well, 99 get a wrong yes. So 108 people get a yes and only 9 of them are ill: 9/108 = 1/12, about 8%. That is why doctors often do a second test.',
    },
    activity: {
      title: 'the table with holes',
      steps: [
        'In secret, make a two-way table with two rows, two columns and all the totals. That is nine numbers.',
        'Copy it with some numbers missing. Leave as few as you dare, but it must still be possible to finish.',
        'Swap and complete. Who left the fewest?',
      ],
      listen: 'four numbers can be enough, such as the four inside the table. They must be well chosen: if three of them fill a whole row, the third adds nothing new. A good solver looks for a line with just one gap.',
    },
    routes: {
      build: [
        { q: 'Of 60 people, 34 are adults, so 26 are children. 11 children swim. How many do not?', a: '15' },
        { q: '18 of 45 students walk. Simplify 18/45 for the chance of picking a walker.', a: '2/5' },
        { q: 'Drama only 8, both 4, music only 9, neither 3: 24 in all. Find the chance of drama.', a: '12/24 = 1/2' },
      ],
      use: [
        { q: 'Of 70 pupils, 38 are girls. 25 play chess: 14 are girls. How many boys do not?', a: '21' },
        { q: 'Of 80, 35 like tea, 50 coffee, 15 both. Find the chance of neither.', a: '1/8' },
        { q: 'Of 36 cars, 9 are red and 4 of those are electric. Find the chance of red, not electric.', a: '5/36' },
      ],
      stretch: [
        { q: 'A only is 0.25, both is 0.15, neither is 0.4. Find the chance of B.', a: '0.35' },
        { q: 'Of 40, half are adults. 10 play golf: 7 are adults. Find the chance of a child who does not.', a: '17/40' },
        { q: 'All 30 in a class like A or B. 22 like A and 17 like B. Find the chance of both.', a: '9/30 = 3/10' },
      ],
    },
    notes: 'The slip to expect is using a row or circle total as the denominator. Ask "who could be picked?" If it is anyone, the denominator is everyone. In a table, look for a row or column with one gap.',
  },
  {
    title: 'Mixed practice: the robot that mends robots',
    skills: 'mixed',
    can: [1, 2, 3, 4, 5],
    hook: {
      ask: 'In a factory, one robot has this rule: "Mend every robot here that does not mend itself, and no others." Who mends that robot?',
      options: ['It mends itself', 'Another robot does', 'The rule cannot be followed'],
      payoff: 'The rule cannot be followed. Make two sets: robots that mend themselves and robots that do not. Every robot is in exactly one. If our robot mends itself, the rule says it must not. If it does not mend itself, the rule says it must. So it fits in neither set. A puzzle like this made mathematicians think again about what a set is allowed to be.',
    },
    deeper: {
      q: 'How many whole numbers from 1 to 100 are multiples of 4 or 6, or both? How many are multiples of exactly one of them? Ravi says the overlap is the multiples of 24. Is he right?',
      a: '33, and 25. There are 25 multiples of 4 and 16 multiples of 6. The overlap is the multiples of 12, and there are 8, so 25 + 16 − 8 = 33. Exactly one: 33 − 8 = 25. Ravi is wrong, because 12 is in both sets. Use the lowest common multiple, not 4 × 6.',
    },
    notes: 'In question 28, 0.6 + 0.5 is more than the 0.9 who like at least one, and the extra is the overlap. In question 29, find the overlap first. For question 30, count the pupils who do not like each fruit: 45%, 25% and 15%. At worst, those are all different people.',
  },
];
