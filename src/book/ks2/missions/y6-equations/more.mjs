// "I want to know more" panel for Two unknowns (docs/extension-plan.md). Optional; nothing here is needed to pass the mission.
export const MORE = {
  wonder: `<p>I wonder how a detective works. One clue often fits many different people. A second clue cuts the list down. Two unknowns work like that. One clue gives lots of pairs, and a second clue can pick out the one you want.</p>`,
  next: {
    'y6-sats-reasoning': `you will use your list-making skills to solve longer problems.`,
  },
  ks3: [
    { id: 'y7-solve-linear', why: `you will solve equations step by step.` },
    { id: 'y8-forming-equations', why: `you will turn word problems into equations.` },
  ],
  everyday: [
    { where: `Fencing`, note: `With 20 m of fence, you can make many different rectangles. Each one has two sides that add up to 10 m.` },
    { where: `Shopping`, note: `If you have 10 pounds, you can split it between a drink and a snack in many ways.` },
  ],
  puzzle: {
    q: `<p>Two whole numbers, x and y, are 1 or more and add up to 10. For each pair, work out x &times; y. Which pair gives the biggest answer? What do you notice as the two numbers get closer together?</p>`,
    hint: `<p>List the pairs in order: 1 and 9, 2 and 8, and so on. Work out the product of each pair, and write them in a row.</p>`,
    a: `<p>The pairs and their products are: 1 and 9 make 9, 2 and 8 make 16, 3 and 7 make 21, 4 and 6 make 24, and 5 and 5 make 25. The biggest answer is 25, from 5 and 5.</p><p>For pairs that add to 10, the closer the two numbers are, the bigger the product. A rectangle with sides of 5 m and 5 m, which uses 20 m of fence, covers 25 square metres. A 1 m by 9 m rectangle uses the same fence and covers only 9 square metres.</p>`,
  },
};
