// "I want to know more" panel for Direct proportion (docs/extension-plan.md). Optional; nothing here is needed to pass the unit.
export const MORE = {
  deeper: `<p>The {term:constant-of-proportionality|constant} k in y = kx often has units, and they tell you what it means. If 3 kg of apples cost 6 pounds, then k = 6 &divide; 3 = 2 pounds per kilogram. It is the price of 1 kg. On the graph, k is the {term:gradient}.</p>
<p>Many real things are in direct proportion only up to a point. A recipe for 4 people can be doubled for 8, but the baking time usually does not double. Always ask whether the rule still makes sense for the numbers you are using.</p>`,
  next: {
    'y9-inverse-proportion': `sometimes one quantity goes up while the other comes down, such as more workers and less time.`,
  },
  gcse: [
    { id: 'direct-inverse-proportion', why: `inverse proportion, and quantities that are proportional to a square.` },
  ],
  subjects: [
    { subject: `Science`, note: `For a block made of one material, the mass is in direct proportion to the volume. The constant is the {term:density}.` },
    { subject: `Money`, note: `At a given moment, the number of euros you get is in direct proportion to the number of pounds you change. The constant is the exchange rate.` },
    { subject: `Geography`, note: `On a map, a distance on the paper is in direct proportion to the distance on the ground.` },
  ],
  puzzle: {
    q: `Which of these pairs of quantities are in direct proportion? (a) The side of a square and its perimeter. (b) The side of a square and its area. (c) A child's age and height. (d) The number of sheets in a pile of identical paper and the height of the pile. Explain each one. For those that are, what is k?`,
    hint: `Try doubling the first quantity. Does the second one double?`,
    a: `(a) Yes. The perimeter is 4 times the side, so k = 4. (b) No. Doubling the side makes the area 4 times as big, not 2 times. (c) No. A child is not twice as tall at 12 as at 6. (d) Yes. Each sheet adds the same height, so k is the thickness of one sheet. If the pile also had a thick cover, there would be a fixed height to add, and the pair would not be in direct proportion.`,
  },
};
