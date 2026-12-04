// "I want to know more" panel for Perimeter (docs/extension-plan.md). Optional; nothing here is needed to pass the mission.
export const MORE = {
  wonder: `<p>I wonder where perimeters hide in the world. A fence goes round a garden. A frame goes round a picture. A ribbon goes round a gift. Each one is a perimeter. The longer the perimeter, the more fence, frame or ribbon you need.</p>`,
  next: {
    'y4-area': `you will measure how much space is inside a shape.`,
    'y4-perimeter': `you will find the perimeter of shapes with more sides.`,
  },
  ks3: [
    { id: 'y7-perimeter-area', why: `you will use formulas for perimeter and area.` },
  ],
  everyday: [
    { where: `Fences`, note: `A farmer works out the perimeter of a field to buy enough fencing.` },
    { where: `Sewing`, note: `Edging goes round the edge of a cushion, so you need to know the perimeter.` },
  ],
  puzzle: {
    q: `<p>Pip has a rectangle that is 6 cm long and 4 cm wide. Its perimeter is 20 cm. Pip cuts a small square, 2 cm by 2 cm, out of one corner. What is the perimeter of the new shape? Then Pip starts again and cuts the same small square out of the middle of a long side, not at a corner. What is the perimeter of that shape?</p>`,
    hint: `<p>Draw each new shape on squared paper. Go round the edge with your finger, write down each straight side as you go, and add them up.</p>`,
    a: `<p>The shape with a corner cut out still has a perimeter of 20 cm. The cut takes away 2 cm from one side and 2 cm from the next side. But the two new edges are 2 cm and 2 cm long, so they put the same amount back. The shape with a cut in the middle of the long side has a perimeter of 24 cm. The cut takes away 2 cm of the long side, but it adds 3 new edges of 2 cm each, which is 6 cm. That is 4 cm more than before, and 20 + 4 = 24.</p>`,
  },
};
