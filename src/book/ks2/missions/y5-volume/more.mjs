// "I want to know more" panel for Volume and capacity (docs/extension-plan.md). Optional; nothing here is needed to pass the mission.
export const MORE = {
  wonder: `<p>I wonder what happens to the volume when you double every edge of a cube. A cube with 1 cm edges is 1 cubic centimetre. Make every edge twice as long and you get a cube with 2 cm edges, built from 2 layers of 4 small cubes. That is 8 small cubes, not 2. Doubling the edges does not double the volume.</p>`,
  next: {
    'y6-volume': `you will use a rule to find the volume of a cuboid, without counting every cube.`,
  },
  ks3: [
    { id: 'y8-volume-prisms', why: `you will find the volume of prisms that have other shapes at their ends.` },
  ],
  everyday: [
    { where: `Cooking`, note: `A 500 ml measuring jug holds the same amount as 500 cubes with 1 cm edges.` },
    { where: `Packing`, note: `A removal firm compares the volume of the boxes with the volume of the van, to see how many will fit.` },
  ],
  puzzle: {
    q: `<p>Pip drops a stone into a tank of water. The floor of the tank is 15 cm by 10 cm. The water level rises by 2 cm. What is the volume of the stone, in cubic centimetres? How many millilitres of water would take up the same space?</p>`,
    hint: `<p>The stone pushes the water up. Picture the extra water as a block, and work out how many 1 cm cubes would fit in it.</p>`,
    a: `<p>One layer of water on the floor is 15 &times; 10 = 150 cubic centimetres. The water rose by 2 cm, so the stone pushed up 2 layers: 2 &times; 150 = 300 cubic centimetres. The stone takes up the same space as 300 millilitres of water.</p>`,
  },
};
