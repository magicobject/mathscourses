// "I want to know more" panel for Adding and subtracting any fractions (docs/extension-plan.md). Optional; nothing here is needed to pass the mission.
export const MORE = {
  wonder: `<p>I wonder whether you can ever finish a cake by eating half of what is left, again and again. Each time you eat a smaller piece. However many times you do it, a little bit of cake always stays on the plate.</p>`,
  ks3: [
    { id: 'y7-fractions-calc', why: `you will add, subtract, multiply and divide fractions, including mixed numbers.` },
  ],
  everyday: [
    { where: `Music`, note: `A semibreve lasts as long as two minims, or four crotchets. Adding the lengths of notes is adding fractions.` },
  ],
  puzzle: {
    q: `<p>Pip eats half of a cake. Then Pip eats half of what is left, then half of what is left again. Pip does this 5 times in all. What fraction of the whole cake has Pip eaten? How much is left?</p>`,
    hint: `<p>Write down the piece Pip eats each time: {frac:1/2}, then {frac:1/4}, and so on. Use a common denominator to add them.</p>`,
    a: `<p>The pieces are {frac:1/2}, {frac:1/4}, {frac:1/8}, {frac:1/16} and {frac:1/32}. Using thirty-seconds, these are {frac:16/32}, {frac:8/32}, {frac:4/32}, {frac:2/32} and {frac:1/32}. They add up to {frac:31/32}. Pip has eaten {frac:31/32} of the cake and {frac:1/32} is left. That is exactly the size of the last piece Pip ate.</p>`,
  },
};
