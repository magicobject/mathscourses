// "I want to know more" panel for Which fraction is bigger? (docs/extension-plan.md). Optional; nothing here is needed to pass the mission.
export const MORE = {
  wonder: `<p>I wonder if there is a smallest fraction. Think about {frac:1/2}, {frac:1/3}, {frac:1/4}, {frac:1/5} and so on. Each one is smaller than the one before. You can always cut into more pieces, so there is always a smaller one.</p>`,
  ks3: [
    { id: 'y7-fdp', why: `you will compare fractions, decimals and percentages.` },
  ],
  everyday: [
    { where: `Food`, note: `A quarter of a big pizza can be more than a half of a small one.` },
    { where: `Sport`, note: `A team that wins {frac:3/4} of its games has won more than a team that wins {frac:1/2} of its games, if they play the same number.` },
  ],
  puzzle: {
    q: `<p>Pip eats {frac:1/2} of a small cake. Dot eats {frac:1/4} of a big cake. Dot says, &ldquo;I ate more than you.&rdquo; Can Dot be right? Make up a number of slices for each cake to show how.</p>`,
    hint: `<p>Think about slices. How many slices could each cake have? Try a small number for the small cake and a bigger number for the big cake.</p>`,
    a: `<p>Yes, Dot can be right. Say the small cake has 4 slices. Pip ate {frac:1/2} of 4, which is 2 slices. Say the big cake has 12 slices. Dot ate {frac:1/4} of 12, which is 3 slices. 3 is more than 2, so Dot ate more. A fraction tells us how much of its own whole we have. To compare fractions fairly, the wholes must be the same size.</p>`,
  },
};
