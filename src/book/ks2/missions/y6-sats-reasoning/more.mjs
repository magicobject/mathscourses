// "I want to know more" panel for SATs-style reasoning practice (docs/extension-plan.md). Optional; nothing here is needed to pass the mission.
export const MORE = {
  wonder: `<p>I wonder what clever problem-solvers do when a question looks strange. Many of them say the same things. Read it again slowly. Draw a picture. Try a smaller number first. Then look for a pattern. Those tricks work on lots of different puzzles.</p>`,
  next: {
    'y6-ready-secondary': `you will look back at the big ideas and see where they lead.`,
  },
  ks3: [
    { id: 'y7-ready', why: `you will check what you remember before starting Year 7.` },
  ],
  everyday: [
    { where: `Planning a trip`, note: `Working out time, cost and distance together uses the same plan-then-calculate steps.` },
    { where: `Games`, note: `Many puzzle and strategy games need you to think a few steps ahead.` },
  ],
  puzzle: {
    q: `<p>There are 13 children in a room. Explain why at least two of them must have a birthday in the same month. Then think about this: how many children would you need to be sure that at least three of them share a birthday month?</p>`,
    hint: `<p>Try to give every child a different month. What happens when you run out of months?</p>`,
    a: `<p>There are 12 months. If each child had a different month, you could only fit 12 children. The 13th child has to match one of the months already used.</p><p>For three in the same month, think about the worst case. With 24 children, there could be exactly 2 in every month, and no month has 3. The 25th child must make 3 in one month. So 25 children are enough to be sure.</p>`,
  },
};
