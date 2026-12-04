// "I want to know more" panel for Length, mass and capacity (docs/extension-plan.md). Optional; nothing here is needed to pass the mission.
export const MORE = {
  wonder: `<p>I wonder why we have so many units. A tiny bug is measured in millimetres. A long road is measured in kilometres. A ruler would be a poor way to measure the road. We pick the unit that fits.</p>`,
  next: {
    'y3-perimeter': `you will measure the distance around a shape.`,
    'y4-convert-units': `you will change one unit into another, such as metres into centimetres.`,
  },
  ks3: [
    { id: 'y7-units-measures', why: `you will change between many units and choose the best one to use.` },
  ],
  everyday: [
    { where: `Cooking`, note: `A recipe uses grams for flour and millilitres for milk.` },
    { where: `Shopping`, note: `Milk comes in litres, and a bag of sugar is weighed in kilograms.` },
  ],
  puzzle: {
    q: `<p>Pip has three weights: 1 kg, 2 kg and 4 kg. Pip puts some of them together on a scale to make a mass. Which whole numbers of kilograms from 1 to 10 can Pip make? Which ones are too heavy to make?</p>`,
    hint: `<p>Start with one weight at a time, then pairs, then all three together. Write down every total you can make.</p>`,
    a: `<p>Pip can make 1, 2, 3, 4, 5, 6 and 7 kg. The 1 kg and 2 kg weights make 3 kg. The 1 kg and 4 kg weights make 5 kg. The 2 kg and 4 kg weights make 6 kg. All three together make 7 kg. Pip cannot make 8, 9 or 10 kg, because all three weights together weigh only 7 kg.</p>`,
  },
};
