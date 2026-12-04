// "I want to know more" panel for Linear sequences (docs/extension-plan.md). Optional; nothing here is needed to pass the mission.
export const MORE = {
  wonder: `<p>I wonder about a famous pattern: 1, 1, 2, 3, 5, 8, 13, &hellip; Each number is made by adding the two before it. Some flowers have a number of petals that is in this pattern, such as 5 or 8 or 13. It is a sequence that does not go up by the same number each time.</p>`,
  ks3: [
    { id: 'y7-sequences', why: `you will describe sequences and find any term from its position.` },
    { id: 'y8-sequences-nth', why: `you will write a rule for the nth term of a sequence.` },
  ],
  everyday: [
    { where: `Saving`, note: `Putting the same amount in a money box each week makes a sequence that goes up by the same number each time.` },
    { where: `Buses`, note: `If a bus comes every 15 minutes, the times it arrives make a sequence.` },
  ],
  puzzle: {
    q: `<p>Look at the sequence 1, 3, 6, 10, 15, &hellip; It does not go up by the same number each time. Look at the gaps between the terms. What are the next two terms? What is the 10th term?</p>`,
    hint: `<p>Write down the gap between each pair of terms. What do you notice about the gaps?</p>`,
    a: `<p>The gaps are 2, 3, 4, 5, so each gap is 1 bigger than the one before. The next gaps are 6 and 7, so the next two terms are 15 + 6 = 21 and 21 + 7 = 28.</p><p>Carry on: 36, 45, 55. Counting the terms, the 10th term is 55.</p>`,
  },
};
