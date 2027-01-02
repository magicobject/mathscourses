// Teacher lesson plans for this unit: the hand-written parts only. The rest is generated from page.html.
// Fields and rules: docs/ks3-lesson-plans-plan.md. Every number here goes through the maths accuracy gate.
export const LESSONS = [
  {
    title: 'Crack the code',
    skills: [1, 2],
    can: [1, 2],
    hook: {
      ask: 'You find a long secret message in English. Every letter has been swapped for a different one, always in the same way. You do not have the key. Could you still read it?',
      options: ['No, never without the key', 'Yes, by counting letters', 'Only with a computer'],
      payoff: 'Yes, by counting letters. In ordinary English, E usually has the highest relative frequency: about 12 letters in every 100. T and A are common too, and Z is rare. So the commonest letter in a long message is probably E. Short words do the rest. People broke codes like this long before computers.',
      see: { title: 'Secret messages and how to crack them', path: 'big-ideas/secret-messages.html' },
    },
    activity: {
      title: 'letter detectives',
      kit: 'a page of printed English for each pair',
      steps: [
        'Choose any place on your page and mark off 100 letters.',
        'One of you reads the letters out. The other tallies E, T, A and "other".',
        'Write each relative frequency as a decimal. Compare yours with another pair.',
      ],
      listen: 'the four relative frequencies must add up to 1. E is often near 0.12, but pairs will differ, because 100 letters is not many. Ask how to be more sure.',
    },
    routes: {
      build: [
        { q: 'A dice shows a 6 on 7 of 25 rolls. 7/25 = 28/100. Write it as a decimal.', a: '0.28' },
        { q: 'Red 18, blue 15, green 7: 40 spins. Find the relative frequency of red.', a: '18 ÷ 40 = 0.45' },
        { q: '12 of 60 seeds do not grow. 12 ÷ 60 = 0.2. What percentage is that?', a: '20%' },
      ],
      use: [
        { q: 'A pin lands point up 33 times in 75 throws. Find the relative frequency.', a: '0.44' },
        { q: 'A bus is late on 9 of 45 days. Write the relative frequency as a fraction.', a: '1/5' },
        { q: 'Red is 0.15, blue is 0.5 and the rest is green. What is green?', a: '0.35' },
      ],
      stretch: [
        { q: '60 flips gave 12 more heads than tails. Find the relative frequency of heads.', a: '0.6: 36 heads, 24 tails' },
        { q: 'Red has relative frequency exactly 0.35. What is the fewest spins?', a: '20, with 7 reds' },
        { q: '8 of 50 rolls are a 6, which is 0.16. The next 10 are all 6. What is it now?', a: '18 ÷ 60 = 0.3' },
      ],
    },
    notes: 'The slip to expect is giving only the frequency. Ask "out of how many?" every time. Another slip is dividing by the other results: 6 heads and 4 tails is 6 ÷ 10, not 6 ÷ 4. Check that they all add up to 1.',
  },
  {
    title: 'How many is enough?',
    skills: [3, 4],
    can: [3, 4, 5],
    hook: {
      ask: 'A big hospital has 45 births a day. A small one has 15. Say that each baby is equally likely to be a boy or a girl. Which hospital has more days in a year when over 60% of the babies are boys?',
      options: ['The big one', 'The small one', 'About the same'],
      payoff: 'The small one: about 55 days a year, against about 25. With only 15 babies, 10 boys is enough to pass 60%, and that is only two or three more than expected. With 45 you need 28. Small numbers of trials swing about. Large numbers usually stay closer to what you expect.',
    },
    activity: {
      title: 'pool the room',
      kit: 'a coin each',
      steps: [
        'Draw a line from 0 to 1 on the board. Flip your coin 10 times and mark your relative frequency of heads.',
        'Combine with your partner, then with your row. Mark each new answer in another colour.',
        'Combine the whole class. What happens to the marks?',
      ],
      listen: 'single results may be anywhere from about 0.2 to 0.8. The class result should be nearer 0.5, but it need not be exactly 0.5. To combine, add the heads and add the flips.',
    },
    routes: {
      build: [
        { q: '240 rolls of a fair dice: 1/6 × 240 is the expected number of 2s. Find it.', a: '40' },
        { q: '11 reds in 20 spins, then 37 in 80, is 48 in 100. Write it as a decimal.', a: '0.48' },
        { q: 'In 500 flips, expect 250 heads. A coin gives 262. Does it look fair?', a: 'Yes: 262 is close to 250' },
      ],
      use: [
        { q: 'The probability that a plug is faulty is 0.03. How many of 600 would you expect?', a: '18' },
        { q: 'An archer hits 21 times in 30, then 51 in 70. Find the combined relative frequency.', a: '0.72' },
        { q: 'In 180 rolls, a dice shows a 1 on 62 of them. Does it look fair?', a: 'No: about 30 are expected' },
      ],
      stretch: [
        { q: 'Ana gets 0.4 from 10 trials, Ben 0.7 from 90. Is it 0.55 together?', a: 'No: 4 + 63 is 67 in 100, so 0.67' },
        { q: 'A spinner has 8 equal sections. 200 spins give 74 reds. How many are red?', a: 'Probably 3: expect 75' },
        { q: 'You get 10 more heads than expected. Is that odder in 50 flips or in 5000?', a: 'In 50: 0.7, against 0.502' },
      ],
    },
    notes: 'The slip to expect is "expected means it must happen". Say "about" every time. Another is taking the mean of two relative frequencies, which is wrong when the numbers of trials are different. Go back to the counts.',
  },
  {
    title: 'Mixed practice: spot the fake',
    skills: 'mixed',
    can: [1, 2, 3, 4, 5],
    hook: {
      ask: 'A computer picked one of these at random. The other was made up to look random. Which is the fake? List A: HTHHTHTTHTHTHHTTHTHT. List B: HHHHTTTTHTTTTHTTHHHH.',
      options: ['List A', 'List B', 'There is no way to tell'],
      payoff: 'List A. Look at each letter after the first. A fair coin repeats the one before about half the time, so expect 9 or 10 repeats in 19. List B has 13. List A has only 4, a relative frequency of about 0.21. People who fake a list often swap too much. It is a strong clue, not a proof: if you said there was no way to be certain, you were right about that.',
      see: { title: 'Real or made-up coin tosses?', path: 'big-ideas/real-or-made-up.html' },
    },
    deeper: {
      q: '200 pupils are asked if they have ever cheated in a game. First, each flips a coin in secret. Heads: say yes, whatever is true. Tails: tell the truth. 130 say yes. About how many of the 200 have cheated? Why might they answer honestly?',
      a: 'About 60. Expect 100 heads, so about 100 of the yes answers come from the coin. The other 30 come from about 100 people telling the truth: 30%. 30% of 200 is 60. Nobody can tell whether your yes came from you or from the coin, so it is safe to be honest.',
    },
    notes: 'In question 29, add the faulty tablets and add the totals. Do not take the mean of three answers. For question 30, ask "what fraction of her second catch was marked?" Then say that the same fraction of the whole pond should be marked. It is an estimate, so ask what could make it wrong.',
  },
];
