// "I want to know more" panel for Sample spaces (docs/extension-plan.md). Optional; nothing here is needed to pass the unit.
export const MORE = {
  deeper: `<p>Listing every {term:outcome|outcome} only works fairly when the outcomes are {term:equally-likely|equally likely}. Look at a spinner with 4 equal sections, coloured red, red, red and blue. The outcomes are red and blue, but they are not equally likely: red is 3 times as likely as blue. To count properly, give each of the 4 sections its own name, and the 4 outcomes are equally likely again.</p>
<p>A list also grows quickly. Choose one of 3 drinks and one of 4 snacks and there are 3 &times; 4 = 12 choices. Add a choice of 2 sandwiches and there are 24. Making the full list by hand soon becomes slow, so people count the outcomes without listing them. The list is still the way to check the idea.</p>`,
  next: {
    'y9-venn-sets': 'you will sort outcomes into sets and show them in a diagram to work out probabilities.',
    'y9-combined-events': 'you will work out probabilities for two events together, using tables, grids and the words &quot;and&quot; and &quot;or&quot;.',
  },
  gcse: [
    { id: 'probability-basics', why: 'you will use sample spaces with tree diagrams and Venn diagrams to find probabilities of more than one event.' },
  ],
  subjects: [
    { subject: 'Biology', note: 'A Punnett square is a sample-space grid. It lists the ways two parents can pass on a gene, so you can work out the chance that a child gets a particular pair.' },
    { subject: 'Computing', note: 'The number of possible passwords is the size of a sample space. Each extra letter multiplies the number of outcomes, which makes a long password hard to guess.' },
  ],
  puzzle: {
    q: 'You flip 3 fair coins. Make a list of every outcome, using H for heads and T for tails. How many outcomes are there? Find the probability of getting exactly one head, and the probability of getting exactly two heads. Do you see a pattern in the number of outcomes with 0, 1, 2 and 3 heads?',
    hint: 'List the outcomes in a careful order, for example starting HHH, HHT, HTH, and so on, so you do not miss any.',
    a: 'There are 8 outcomes: HHH, HHT, HTH, HTT, THH, THT, TTH, TTT. Exactly one head happens in 3 of them (HTT, THT, TTH), so the probability is 3/8. Exactly two heads also happens in 3 of them (HHT, HTH, THH), so that probability is also 3/8. The number of outcomes with 0, 1, 2 and 3 heads is 1, 3, 3, 1. The pattern is symmetrical, because swapping every H and T turns a list with 1 head into one with 2 heads.',
  },
};
