// "I want to know more" panel for Common factors, common multiples, primes (docs/extension-plan.md). Optional; nothing here is needed to pass the mission.
export const MORE = {
  wonder: `<p>I wonder whether prime numbers come in pairs, like 11 and 13, or 17 and 19. These pairs are only 2 apart. Nobody has yet been able to show whether there are pairs like this for ever, so it is still an open puzzle.</p>`,
  next: {
    'y6-fractions-simplify': `use common factors to make fractions simpler.`,
  },
  ks3: [
    { id: 'y7-factors-primes', why: `you will use prime numbers and factors to break numbers down.` },
  ],
  everyday: [
    { where: `Timetables`, note: `Two buses that leave a station every 10 minutes and every 15 minutes leave together again every 30 minutes, which is a common multiple of 10 and 15.` },
    { where: `Computers`, note: `Prime numbers help to keep messages secret when people send them across the internet.` },
  ],
  puzzle: {
    q: `<p>There are 16 lockers in a row. They are all shut. Child 1 walks past and opens every locker. Child 2 changes every 2nd locker: shut ones are opened and open ones are shut. Child 3 changes every 3rd locker, and so on, up to child 16. Which lockers are open at the end?</p>`,
    hint: `<p>Locker 12 is changed by child 1, child 2, child 3, child 4, child 6 and child 12. How does that match the factors of 12? Try a few other lockers.</p>`,
    a: `<p>Lockers 1, 4, 9 and 16 are open. A locker is changed once for each of its factors. If the number of changes is even, the locker ends shut, and if it is odd, the locker ends open. Factors usually come in pairs, like 2 and 8 for 16. A number has an odd number of factors only when one pair is the same number twice, like 4 &times; 4. That happens for square numbers: 1, 4, 9 and 16.</p>`,
  },
};
