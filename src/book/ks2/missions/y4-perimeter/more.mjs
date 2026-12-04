// "I want to know more" panel for Perimeter of rectangles and rectilinear shapes (docs/extension-plan.md). Optional; nothing here is needed to pass the mission.
export const MORE = {
  wonder: `<p>I wonder why two gardens next door to each other need less fence than two gardens far apart. When the gardens share a side, that side needs only one fence, not two. The shared side is not part of the outside edge of the two gardens put together.</p>`,
  ks3: [
    { id: 'y7-perimeter-area', why: `you will find perimeters and areas of compound shapes and work out missing lengths.` },
  ],
  everyday: [
    { where: `Fencing`, note: `The perimeter of a field tells a farmer how much fence to buy.` },
    { where: `Picture frames`, note: `A frame goes round the edge of a picture, so its length is the perimeter of the picture.` },
  ],
  puzzle: {
    q: `<p>Pip has two cards that are exactly the same. Each card is 4 cm long and 2 cm wide, so each has a perimeter of 12 cm. Pip puts them together, edge to edge, so that two whole sides touch exactly. Pip can do this in two different ways. What is the perimeter of each new shape? Why is neither of them 24 cm?</p>`,
    hint: `<p>Draw both new shapes. The sides that touch are hidden in the middle. Add up only the sides you can still see round the outside.</p>`,
    a: `<p>The two cards have 12 + 12 = 24 cm of edge between them. Where they touch, one side of each card is hidden, so the hidden length is counted twice. If the 4 cm sides touch, 4 + 4 = 8 cm is hidden, and 24 &minus; 8 = 16 cm is left. That shape is a square, 4 cm by 4 cm, and 4 &times; 4 = 16 checks it. If the 2 cm sides touch, 2 + 2 = 4 cm is hidden, and 24 &minus; 4 = 20 cm is left. That shape is a rectangle, 8 cm by 2 cm, and 8 + 2 + 8 + 2 = 20 checks it. Neither is 24 cm, because some of the edge is hidden inside.</p>`,
  },
};
