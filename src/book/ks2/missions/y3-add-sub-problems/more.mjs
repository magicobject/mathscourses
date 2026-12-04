// "I want to know more" panel for Add or subtract? Word problems (docs/extension-plan.md). Optional; nothing here is needed to pass the mission.
export const MORE = {
  wonder: `<p>I wonder how a shopkeeper keeps track of what is in the shop. At the start of the day there are some items. Add the new delivery, take away what was sold, and the answer tells you how many are left. Adding and taking away together can follow a number as it goes up and down.</p>`,
  next: {
    'y4-column-add-sub': `you will add and take away bigger numbers, with 4 digits, in columns.`,
  },
  ks3: [
    { id: 'y7-solve-linear', why: `a missing number problem becomes an equation, and you will solve it by doing the opposite.` },
  ],
  everyday: [
    { where: `Savings`, note: `Money goes in and money comes out. Adding and taking away tell you how much is left.` },
    { where: `Games`, note: `You win points and you lose points. Adding and taking away keep your score.` },
  ],
  puzzle: {
    q: `<p>Pip and Dot have 500 stickers between them. Pip has 100 more stickers than Dot. How many stickers does each of them have?</p>`,
    hint: `<p>Imagine that Pip gives back the extra stickers. What would you know about the two piles then?</p>`,
    a: `<p>If Pip gave back the extra 100, the two piles would be the same size, and there would be 500 &minus; 100 = 400 stickers in all. Share 400 equally into two piles to make 200 each. So Dot has 200 stickers, and Pip has 200 + 100 = 300. Check: 200 + 300 = 500, and 300 is 100 more than 200.</p>`,
  },
};
