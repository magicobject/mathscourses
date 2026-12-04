// "I want to know more" panel for Multi-step problems (docs/extension-plan.md). Optional; nothing here is needed to pass the mission.
export const MORE = {
  wonder: `<p>I wonder if you can make a hard calculation easy before you start. To work out 25 &times; 36, think that 25 is a quarter of 100. A quarter of 36 is 9, and 9 &times; 100 = 900. A clever idea can save a lot of work.</p>`,
  next: {
    'y6-mental': `you will choose clever ways to do calculations in your head.`,
    'y6-ratio': `you will compare amounts and scale them up and down.`,
  },
  ks3: [
    { id: 'y7-order-ops', why: `you will use the order of operations to solve longer calculations.` },
  ],
  everyday: [
    { where: `Cooking`, note: `A recipe for 4 people has to be scaled up before you can cook for a party.` },
    { where: `Trips`, note: `Working out the cost of a day out means finding the cost for each person and then adding or multiplying.` },
  ],
  puzzle: {
    q: `<p>Pip has 20 coins in a purse. They are all 5p coins and 2p coins, and they are worth 70p in all. How many of each coin does Pip have?</p>`,
    hint: `<p>Pretend that all 20 coins are 2p coins. How much would that be? Now think about how swapping one 2p for a 5p changes the total.</p>`,
    a: `<p>Pip has 10 coins of 5p and 10 coins of 2p. If all 20 coins were 2p, the total would be 20 &times; 2 = 40p. That is 30p too little. Each swap of a 2p for a 5p adds 3p, so we need 30 &divide; 3 = 10 swaps. Check: 10 &times; 5 = 50 and 10 &times; 2 = 20, and 50 + 20 = 70.</p>`,
  },
};
