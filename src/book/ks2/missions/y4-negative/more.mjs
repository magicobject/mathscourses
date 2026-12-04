// "I want to know more" panel for Below zero (docs/extension-plan.md). Optional; nothing here is needed to pass the mission.
export const MORE = {
  wonder: `<p>I wonder if there is a coldest number. There is not. Whatever number below zero you pick, you can always go one lower: &minus;1, &minus;2, &minus;3 and on and on. On the number line, the numbers below zero never end, and neither do the numbers above zero.</p>`,
  next: {
    'y4-npv-problems': `you will solve puzzles that use numbers below zero.`,
    'y5-negative': `you will count and work out gaps across zero with bigger numbers.`,
  },
  ks3: [
    { id: 'y7-negatives-calc', why: `you will add, take away, multiply and divide with numbers below zero.` },
  ],
  everyday: [
    { where: `Weather`, note: `On a cold winter day, the weather report may give a temperature below zero.` },
    { where: `Freezers`, note: `A home freezer is set to about &minus;18 degrees to keep food frozen.` },
    { where: `Games`, note: `Some quiz games take points away for a wrong answer, so a score can drop below zero.` },
  ],
  puzzle: {
    q: `<p>A frog sits on 0 on a number line. It jumps 3 to the right, then 5 to the left, then 3 to the right, then 5 to the left, and keeps going like that. Where is the frog after 10 jumps? After how many jumps does it first land on &minus;6?</p>`,
    hint: `<p>Write down every place the frog lands. After each pair of jumps, how far has the frog moved from where it was before the pair?</p>`,
    a: `<p>The frog lands on 3, &minus;2, 1, &minus;4, &minus;1, &minus;6, &minus;3, &minus;8, &minus;5 and &minus;10. So after 10 jumps it is on &minus;10, and it first lands on &minus;6 after 6 jumps. Each pair of jumps (3 right, then 5 left) moves the frog 2 to the left in all.</p>`,
  },
};
