// "I want to know more" panel for Four quadrants (docs/extension-plan.md). Optional; nothing here is needed to pass the mission.
export const MORE = {
  wonder: `<p>I wonder who thought of describing a place with two numbers. There is a story that a French mathematician called Descartes got the idea while watching a fly walk across his ceiling. Nobody is sure the story is true. But it shows how two numbers can tell you exactly where something is.</p>`,
  ks3: [
    { id: 'y7-coordinates', why: `you will plot points and lines in all four quadrants.` },
    { id: 'y8-transformations', why: `you will reflect, rotate and translate shapes.` },
  ],
  everyday: [
    { where: `Maps`, note: `Grid references on a map use numbers and letters to name a square, in the same way as coordinates.` },
    { where: `Games`, note: `Some board games and video games use a grid, so that every square has its own name.` },
  ],
  puzzle: {
    q: `<p>Start with the point (3, 2). Reflect it in the x-axis. Then reflect the new point in the y-axis. Where does it finish? Now try the same two reflections on (&minus;4, 1). What do you notice about the numbers?</p>`,
    hint: `<p>Write down the point after the first reflection before you do the second one. Which of the two numbers changes sign each time?</p>`,
    a: `<p>(3, 2) reflects in the x-axis to (3, &minus;2). Reflecting that in the y-axis gives (&minus;3, &minus;2).</p><p>(&minus;4, 1) reflects in the x-axis to (&minus;4, &minus;1). Reflecting that in the y-axis gives (4, &minus;1).</p><p>Both numbers change sign. The point finishes on the opposite side of the origin, the same distance away from it. The same two reflections do this to any point you try.</p>`,
  },
};
