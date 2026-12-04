// "I want to know more" panel for Measure problems (docs/extension-plan.md). Optional; nothing here is needed to pass the mission.
export const MORE = {
  wonder: `<p>I wonder what time it is on the other side of the world. When it is the middle of the day here, it is evening or night in Australia. The Earth turns, so different places see the Sun at different times, and clocks are set to match.</p>`,
  ks3: [
    { id: 'y7-units-measures', why: `you will change between units of time, length, mass and capacity.` },
    { id: 'y8-compound-units', why: `you will meet speed and unit prices, which join money, distance and time together.` },
  ],
  everyday: [
    { where: `Shopping`, note: `To compare a big pack with a small one, you work out the cost of one item in each pack. That is working back to one.` },
    { where: `Travel`, note: `A timetable and a journey time tell you when to leave home. You count on from the leaving time to the arrival time.` },
  ],
  puzzle: {
    q: `<p>Pip has lots of 1p, 2p, 5p and 10p coins. In how many different ways can Pip make exactly 10p? The order of the coins does not matter. For example, 5p + 5p is one way, and ten 1p coins is another.</p>`,
    hint: `<p>Sort your list by the biggest coin used. Count the ways that use a 10p coin, then the ways that use 5p coins, and so on.</p>`,
    a: `<p>There are 11 ways. One way is a single 10p coin. One way is two 5p coins. With exactly one 5p coin, the other 5p is made from 2p and 1p coins: 2p + 2p + 1p, 2p + 1p + 1p + 1p, or five 1p coins. That is 3 ways. With no 5p or 10p coin, the 10p is made from 2p and 1p coins: five 2p; four 2p and two 1p; three 2p and four 1p; two 2p and six 1p; one 2p and eight 1p; or ten 1p. That is 6 ways. In all, 1 + 1 + 3 + 6 = 11.</p>`,
  },
};
