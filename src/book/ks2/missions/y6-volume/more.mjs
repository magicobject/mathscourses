// "I want to know more" panel for Volume of cuboids (docs/extension-plan.md). Optional; nothing here is needed to pass the mission.
export const MORE = {
  wonder: `<p>I wonder how much water a cube can hold. A cube with sides of 10 cm holds exactly 1 litre. That is how a shape you can measure with a ruler is linked to the litres on a drinks bottle.</p>`,
  ks3: [
    { id: 'y8-volume-prisms', why: `you will find the volume of prisms, not only boxes.` },
    { id: 'y8-area-volume-units', why: `you will change between units such as cm&sup3; and m&sup3;.` },
  ],
  everyday: [
    { where: `Fish tanks`, note: `The volume of a tank tells you how much water it holds.` },
    { where: `Delivery vans`, note: `Drivers pack boxes so that the volume of the van is used well.` },
  ],
  puzzle: {
    q: `<p>A box is 4 cm long, 3 cm wide and 2 cm high. How many 1 cm cubes fill it? Can you find two other boxes, with whole-number sides, that hold exactly the same number of cubes? Which of your boxes would need the least card to make?</p>`,
    hint: `<p>Work out 4 &times; 3 &times; 2 first. Then look for three whole numbers that multiply to the same answer.</p>`,
    a: `<p>4 &times; 3 &times; 2 = 24, so 24 cubes fill it. Other boxes that hold 24 cubes include 6 by 2 by 2, 4 by 6 by 1, 3 by 8 by 1 and 2 by 12 by 1.</p><p>To find the card, add up the areas of the six faces. The 4 by 3 by 2 box needs 2 &times; (12 + 8 + 6) = 52 square centimetres. The 2 by 12 by 1 box needs 2 &times; (24 + 12 + 2) = 76 square centimetres. Boxes that are closer to a cube need less card for the same volume.</p>`,
  },
};
