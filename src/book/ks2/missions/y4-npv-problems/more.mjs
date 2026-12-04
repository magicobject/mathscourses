// "I want to know more" panel for Number puzzles with big numbers (docs/extension-plan.md). Optional; nothing here is needed to pass the mission.
export const MORE = {
  wonder: `<p>I wonder when a rounded number is good enough and when you need the exact number. A sign that says &ldquo;about 5000 people came&rdquo; does not need the exact number. A shop till does.</p>`,
  ks3: [
    { id: 'y7-rounding-estimating', why: `you will round in new ways and check that an answer makes sense.` },
  ],
  everyday: [
    { where: `News`, note: `A news story may say that about 5000 people came to a match, when nobody counted them one by one.` },
    { where: `Shops`, note: `A sign may say &ldquo;nearly 2000 sold&rdquo;. The shop has rounded the real number.` },
  ],
  puzzle: {
    q: `<p>Four friends each have some stickers. Each friend's number of stickers rounds to 300 to the nearest 100. Pip says, &ldquo;Together you have about 1200 stickers.&rdquo; What is the smallest the real total could be? What is the biggest?</p>`,
    hint: `<p>First find the smallest whole number that rounds to 300, and the biggest. Then think about what happens if all four friends have the smallest, or all four have the biggest.</p>`,
    a: `<p>The smallest total is 1000 and the biggest is 1396. The smallest whole number that rounds to 300 is 250, and the biggest is 349. Four friends with 250 each have 4 &times; 250 = 1000. Four friends with 349 each have 4 &times; 349 = 1396. So the real total could be 200 less than 1200, or nearly 200 more.</p>`,
  },
};
