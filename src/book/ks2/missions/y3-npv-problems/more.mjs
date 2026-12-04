// "I want to know more" panel for Number puzzles to 1000 (docs/extension-plan.md). Optional; nothing here is needed to pass the mission.
export const MORE = {
  wonder: `<p>I wonder if you could write a number puzzle for a friend. Pick a secret number first. Then write clues that use hundreds, tens and ones, and words such as more than and less than. A good puzzle writer checks that only one number fits all the clues.</p>`,
  ks3: [
    { id: 'y7-algebra-notation', why: `a secret number in a puzzle is often written as a letter, so a clue can be a short sum.` },
  ],
  everyday: [
    { where: `Treasure hunts`, note: `Each clue cuts down the places to look, until only one place is left.` },
    { where: `Guessing games`, note: `Asking if a number is bigger or smaller than a guess helps you find a secret number.` },
  ],
  puzzle: {
    q: `<p>Pip has 4 big bags with 100 beads in each, and 15 small bags with 10 beads in each. Dot has 5 big bags and 5 small bags, of the same sizes. Who has more beads? Now try again. Pip has 3 big bags and 26 small bags. Dot has 5 big bags and 8 small bags. Who has more beads this time, and how many more?</p>`,
    hint: `<p>Work out how many beads are in all the big bags. Then work out how many are in all the small bags. Add the two.</p>`,
    a: `<p>In the first try, Pip has 400 + 150 = 550 beads and Dot has 500 + 50 = 550 beads. They have the same number, even though they have different bags. In the second try, Pip has 300 + 260 = 560 beads and Dot has 500 + 80 = 580 beads. Dot has more, by 20 beads. A number can be split into hundreds and tens in more than one way, so it is worth working out the whole number before you compare.</p>`,
  },
};
