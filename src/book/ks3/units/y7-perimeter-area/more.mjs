// "I want to know more" panel for Perimeter and area (docs/extension-plan.md). Optional; nothing here is needed to pass the unit.
export const MORE = {
  deeper: `<p>Double every length of a shape and its {term:perimeter} doubles, but its {term:area} becomes four times as big. Try a 2 cm by 3 cm rectangle. Its area is 6 square centimetres. Double the lengths and you get 4 cm by 6 cm, with an area of 24 square centimetres, which is 4 &times; 6.</p>
<p>The reason is that area counts squares in two directions. Doubling the length gives twice as many squares along each row, and twice as many rows. Treble every length and the area becomes nine times as big. This works for any flat shape, not only rectangles.</p>`,
  next: {
    'y8-area-circles': 'a circle has no straight sides, but its area is still counted in squares, and a special number, {term:pi|pi}, links it to the {term:radius}.',
    'y8-area-volume-units': 'changing square centimetres into square metres needs the idea above: each length is multiplied by 100, so each area is multiplied by 100 &times; 100.',
  },
  gcse: [
    { id: 'area-perimeter', why: 'the same ideas, with missing lengths to find from an area or a perimeter.' },
  ],
  subjects: [
    { subject: 'Everyday life', note: 'You buy carpet and turf by area, but fencing and skirting board by length. Area is for the first two. Perimeter is for the other two.' },
    { subject: 'Geography', note: 'On a map where 1 cm stands for 2 km, 1 square centimetre stands for 4 square kilometres, not 2.' },
    { subject: 'Biology', note: 'A leaf with a bigger surface area can catch more light.' },
  ],
  puzzle: {
    q: 'Join 4 squares edge to edge to make a shape. Its area is always 4 squares. Find every different shape you can make (turning or flipping a shape does not make a new one). Work out the perimeter of each shape, counting each side of a square as 1. What perimeters do you get? Can you ever get a perimeter of 9?',
    hint: 'Four separate squares have 16 sides in all. What happens to two sides each time two squares are joined along an edge?',
    a: 'There are five different shapes: a straight line of 4, a square, an L, a T and a zigzag. The square has a perimeter of 8. The other four all have a perimeter of 10. Four separate squares have 16 sides in all, and every shared edge hides 2 of them, so the perimeter is 16 &minus; 2 &times; (number of shared edges). That is always an even number, so a perimeter of 9 is impossible.',
  },
};
