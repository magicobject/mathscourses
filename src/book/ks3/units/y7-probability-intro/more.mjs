// "I want to know more" panel for Probability: the language and the scale (docs/extension-plan.md). Optional; nothing here is needed to pass the unit.
// History: Pascal and Fermat wrote to each other in 1654 about how to share the prize in an unfinished game of chance.
export const MORE = {
  deeper: `<p>A fair coin has a {term:probability} of {frac:1/2} of landing heads. That does not mean 10 flips give exactly 5 heads. It means that over a very large number of flips, the share of heads usually gets close to a half.</p>
<p>A fair coin has no memory. After five heads in a row, the next flip is still {frac:1/2} heads and {frac:1/2} tails. Thinking that tails is "due" is a common mistake.</p>
<p>The mathematics of chance grew from games. Many historians point to the year 1654, when two French mathematicians, Blaise Pascal and Pierre de Fermat, wrote letters to each other about how to share the prize in a game that stopped before the end.</p>`,
  next: {
    'y8-relative-frequency': 'you can test whether a coin or a spinner is fair by trying it many times and recording what happens.',
    'y8-sample-spaces': 'you will list every {term:outcome} of two events together, and then count the ones you want.',
  },
  gcse: [
    { id: 'probability-basics', why: 'the same scale from 0 to 1, with tree diagrams and Venn diagrams for events that happen together.' },
  ],
  subjects: [
    { subject: 'Weather', note: 'A forecast of "a 30% chance of rain" is a probability written as a percentage.' },
    { subject: 'Biology', note: 'The chance that a feature is passed from parents to a child can be worked out as a probability.' },
    { subject: 'Games', note: 'Board game designers use probability to make dice and card games fair.' },
  ],
  puzzle: {
    q: 'Flip a fair coin three times. Ali says: "Heads, heads, heads is much less likely than heads, tails, heads, because three in a row looks special." Is Ali right? List every possible result of three flips to find out. Then find the probability of getting exactly two heads.',
    hint: 'Write H for heads and T for tails. Start your list with HHH, HHT, and keep going until you have no more.',
    a: 'There are 8 results, and they are all equally likely: HHH, HHT, HTH, HTT, THH, THT, TTH, TTT. HHH and HTH are each 1 out of 8, so Ali is wrong: the two are equally likely. Exactly two heads: HHT, HTH and THH. That is 3 out of 8, which is {frac:3/8}.',
  },
};
