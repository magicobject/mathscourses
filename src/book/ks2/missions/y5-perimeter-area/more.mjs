// "I want to know more" panel for Perimeter and area (docs/extension-plan.md). Optional; nothing here is needed to pass the mission.
export const MORE = {
  wonder: `<p>I wonder whether shapes with the same perimeter always have the same area. Think of a loop of string. You can pull it into a long, thin rectangle or a short, fat one. The string stays the same length, but the space inside changes.</p>`,
  next: {
    'y5-volume': `you will find how much space a solid shape takes up, which is like area with extra layers.`,
    'y6-area-shapes': `you will find the area of triangles and parallelograms.`,
  },
  ks3: [
    { id: 'y7-perimeter-area', why: `you will find areas of triangles and other shapes, and use formulae.` },
  ],
  everyday: [
    { where: `Gardening`, note: `Fencing round a garden is a perimeter, and turf for the lawn is an area. They are different measurements for the same garden.` },
    { where: `Decorating`, note: `A decorator uses the area of a wall to work out how much paint to buy, and the perimeter of a room to work out how long a border needs to be.` },
  ],
  puzzle: {
    q: `<p>Imagine a loop of string 16 cm long. You pull it tight into a rectangle whose sides are whole numbers of centimetres. List every rectangle you can make, and work out the area of each one. Which has the biggest area, and what shape is it? Then try a loop of string that is 12 cm long.</p>`,
    hint: `<p>The length and the width add up to half of the perimeter. Make a table with a row for each length.</p>`,
    a: `<p>For 16 cm, the length and width add up to 8 cm. The rectangles are 1 by 7 (area 7), 2 by 6 (area 12), 3 by 5 (area 15) and 4 by 4 (area 16). The biggest area is 16 square centimetres, and it comes from the square. For 12 cm, the length and width add up to 6 cm. The rectangles are 1 by 5 (area 5), 2 by 4 (area 8) and 3 by 3 (area 9). The square gives the biggest area again. In both loops, the nearer the sides are to being equal, the bigger the area.</p>`,
  },
};
