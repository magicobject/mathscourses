// Teacher lesson plans for this unit: the hand-written parts only. The rest is generated from page.html.
// Fields and rules: docs/ks3-lesson-plans-plan.md. Every number here goes through the maths accuracy gate.
export const LESSONS = [
  {
    title: 'Sandbags and balloons',
    skills: [1, 2],
    can: [1, 2, 5],
    hook: {
      ask: 'A balloon floats at height 4. Each sandbag in it pulls it down by 1. You throw 3 sandbags out. Which calculation is that, and where does it float now?',
      options: ['4 − 3, at 1', '4 − (−3), at 7', '4 + (−3), at 1'],
      payoff: '4 − (−3), and it floats at 7. Each sandbag is worth −1. Throwing 3 out takes away −3, and the balloon goes up by 3. That is why subtracting a negative number is the same as adding.',
    },
    activity: {
      title: 'you are the balloon',
      kit: 'a number line from −10 to 10 on the floor or the board',
      steps: [
        'One person is the balloon and stands at 2 on a number line from −10 to 10.',
        'Call a move: put in or take out, then hot-air bags (+1 each) or sandbags (−1 each).',
        'Everyone points up or down, then the balloon moves. Write each move, such as 2 − (−5) = 7.',
      ],
      listen: '"taking out sandbags sends it up". Ask for that sentence before you write 2 − (−5) = 2 + 5.',
    },
    routes: {
      build: [
        { q: '−8 + 11: go 8 steps to 0, then 3 more. Where are you?', a: '3' },
        { q: '6 − (−5): take out 5 sandbags, so go up 5.', a: '11' },
        { q: '1 + (−7): put in 7 sandbags, so go down 7.', a: '−6' },
      ],
      use: [
        { q: 'Work out −9 + 4.', a: '−5' },
        { q: 'Work out −3 − (−10).', a: '7' },
        { q: 'It is −6 °C at dawn and 8 °C at noon. How many degrees did it rise?', a: '14 degrees' },
      ],
      stretch: [
        { q: 'Find both missing numbers: 5 + ? = −4 and 5 − ? = 9.', a: '−9 and −4' },
        { q: 'Use −2, −5 and 4 once each in □ + □ − □. What is the greatest answer?', a: '7, such as 4 + (−2) − (−5)' },
        { q: 'Two numbers add to −16. One is 10 more than the other. Find them.', a: '−3 and −13' },
      ],
    },
    notes: 'Keep the picture going as long as anyone needs it: put in or take out, hot air or sandbags. "Two minuses make a plus" is best avoided, because it goes wrong for −3 − 5. When a calculation crosses zero, stop at zero and count what is left.',
  },
  {
    title: 'Why a minus times a minus is a plus',
    skills: [3, 4],
    can: [3, 4],
    hook: {
      ask: 'You film a friend walking backwards. Then you play the film in reverse. What do you see?',
      options: ['Walking forwards', 'Walking backwards', 'Standing still'],
      payoff: 'Walking forwards. Walking backwards is one minus and playing in reverse is another. Together they cancel. In the same way, (−2) × (−3) = 6.',
      see: { title: 'Why does a minus times a minus make a plus?', path: 'big-ideas/minus-times-minus.html' },
    },
    activity: {
      title: 'film director',
      steps: [
        'One person is the walker. Forward steps are positive and backward steps are negative.',
        'The director calls a walk and a film speed: "Walk −2, play at −3." A minus speed means play in reverse.',
        'Everyone writes the multiplication and its answer. Then the walker acts out what the film shows.',
      ],
      listen: 'same signs give positive and different signs give negative, with a reason from the film or from the pattern on the page.',
    },
    routes: {
      build: [
        { q: '(−8) × 5: 8 × 5 = 40, and the signs are different. Answer?', a: '−40' },
        { q: '(−6) × (−7): 6 × 7 = 42, and the signs are the same. Answer?', a: '42' },
        { q: '−54 ÷ 6: what times 6 makes −54?', a: '−9' },
      ],
      use: [
        { q: 'Work out (−12) × (−4).', a: '48' },
        { q: 'Work out −63 ÷ (−9).', a: '7' },
        { q: 'A diver goes down 4 metres a minute. What is the change in height after 7 minutes?', a: '−28 metres' },
      ],
      stretch: [
        { q: 'Work out (−2) × (−3) × (−4).', a: '−24' },
        { q: 'Two whole numbers multiply to −20 and add to 1. Find them.', a: '5 and −4' },
        { q: '□ ÷ □ = −3, using whole numbers from −20 to 20. How many ways are there?', a: '12: divide by 1 to 6 or by −1 to −6' },
      ],
    },
    notes: 'Use the pattern and the film together. The pattern shows that the rule has to be true, and the film makes it memorable. Ask students to work out the size first and the sign second. Look out for the rule leaking into adding: −3 + (−5) is −8, not 8.',
  },
  {
    title: 'Mixed practice: signs under pressure',
    skills: 'mixed',
    can: [1, 2, 3, 4, 5],
    hook: {
      ask: 'Multiply together all the whole numbers from −5 to 5. What do you get?',
      options: ['A huge positive number', 'A huge negative number', 'Something else'],
      payoff: 'Something else: 0. One of the numbers is 0, and anything times 0 is 0. Leave the 0 out and the answer is −14,400. It is negative because five of the numbers are negative, and five is odd.',
    },
    deeper: {
      q: 'Which numbers multiplied by themselves make 49? Find both. Can you find a number that makes −49 when multiplied by itself? Explain.',
      a: '7 and −7. No number the class knows makes −49: a positive times itself is positive, a negative times itself is positive, and 0 × 0 is 0. Mathematicians later invented new numbers that do.',
    },
    notes: 'Mixing the four operations is where signs go wrong, because students reach for one rule for everything. Ask "which operation is it?" before "which sign?". In question 32, the total of every line is the fact to start from, so make sure question 31 is right first.',
  },
];
