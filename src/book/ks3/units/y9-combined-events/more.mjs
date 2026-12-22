// "I want to know more" panel for Combined events (docs/extension-plan.md). Optional; nothing here is needed to pass the unit.
export const MORE = {
  deeper: `<p>Multiplying the probabilities only works when the events are independent, and that is an assumption you should check. A bag holds 3 red counters and 2 blue counters. If you take a counter, put it back and take another, the chance of two reds is {nb:3/5 &times; 3/5 = 9/25}. If you keep the first counter out, the bag has changed. The second chance is {nb:2/4}, so the chance of two reds is {nb:3/5 &times; 2/4 = 3/10}. The two draws are no longer independent.</p>
<p>Real events need the same care. Rain on Monday and rain on Tuesday are not independent, because weather often stays the same for a few days. A model that multiplies their probabilities would give a poor answer, so a mathematician always says what has been assumed.</p>`,
  next: {
    'y9-ready-gcse': 'a short check of the whole of Years 7 to 9 shows which topics to look at again before the GCSE course.',
  },
  gcse: [
    { id: 'probability-basics', why: 'you will use tree diagrams and the rules for &quot;and&quot; and &quot;or&quot; on more complicated problems.' },
    { id: 'conditional-probability', why: 'you will work with tree diagrams where the second chance depends on what happened first, like the counters above.' },
  ],
  subjects: [
    { subject: 'Biology', note: 'A child inherits one copy of a gene from each parent. If both parents carry a hidden version, each passes it on with probability {frac:1/2}. Multiplying gives {frac:1/4} for a child who gets both copies.' },
    { subject: 'Engineering', note: 'A system with two backup power supplies is safer than one. If each fails with probability 0.1 on a day and they are independent, both fail with probability {nb:0.1 &times; 0.1 = 0.01}.' },
    { subject: 'Games', note: 'Board games with dice and cards use combined events. A designer could use probabilities like these to compare the chances of the players.' },
  ],
  puzzle: {
    q: 'Asha and Ben take turns to roll a fair dice, and Asha goes first. The first person to roll a 6 wins. (a) What is the probability that Asha wins on her first roll? (b) What is the probability that Asha wins on her second roll? (c) Is the game fair? Think about how Ben&rsquo;s chance of winning compares with Asha&rsquo;s, then work out the probability that Asha wins.',
    hint: 'For Ben to win, Asha must fail first. After she fails, Ben is in the same position that Asha started in. How does that compare their chances?',
    a: '(a) The probability of a 6 is {frac:1/6}. (b) For Asha to win on her second roll, she must fail, Ben must fail, and then she must roll a 6. That is {nb:5/6 &times; 5/6 &times; 1/6 = 25/216}. (c) Asha fails on her first roll with probability {frac:5/6}. Then Ben is in exactly the position that Asha started in. So {nb:P(Ben wins) = 5/6 &times; P(Asha wins)}. One of them must win, because the game ends with probability 1, so the two chances add up to 1. This gives {nb:P(Asha) + 5/6 &times; P(Asha) = 1}, so {nb:11/6 &times; P(Asha) = 1} and {nb:P(Asha) = 6/11}. That is about 0.55, and Ben has {frac:5/11}. The game is not fair: going first is an advantage.',
  },
};
