// "I want to know more" panel for Ready for secondary (docs/extension-plan.md). Optional; nothing here is needed to pass the mission.
export const MORE = {
  wonder: `<p>I wonder what maths will feel like in secondary school. You will still add, take away, multiply and divide. But letters will do more and more of the work, and you will start to explain why things are true, as well as finding answers. That is the part many people enjoy most.</p>`,
  ks3: [
    { id: 'y7-algebra-notation', why: `you will learn the short ways to write algebra with letters.` },
    { id: 'y7-powers-roots', why: `you will meet powers and roots, such as squares and cubes, in more detail.` },
  ],
  everyday: [
    { where: `Cooking`, note: `Changing a recipe for more people uses ratio, fractions and measures together.` },
    { where: `Sport`, note: `League tables, times and averages all use the maths you have practised.` },
  ],
  puzzle: {
    q: `<p>How many squares can you find on a 3 by 3 grid? Count the small squares, then the 2 by 2 squares, then the big one. Now predict the total for a 4 by 4 grid, and check.</p>`,
    hint: `<p>On a 3 by 3 grid, a 2 by 2 square can start in 2 places across and 2 places down.</p>`,
    a: `<p>A 3 by 3 grid has 9 small squares, 4 squares of size 2 by 2 and 1 big square: 9 + 4 + 1 = 14. A 4 by 4 grid has 16 + 9 + 4 + 1 = 30. The totals are made by adding square numbers.</p>`,
  },
};
